#!/usr/bin/env python3
"""Turns the plain lesson files in lessons/ into the app's data, and checks every lesson.

  python3 tools/build.py          build everything, print problems
  python3 tools/build.py --quiet  only errors

Needs nothing but Python 3.9+.

How a lesson file looks (see any file in lessons/):

  @line NN | Neural networks | #E3478A | #fff | short tagline | icon
  # slug | Lesson title
  goal What you can do after this lesson.
  ## Card heading            starts a new card
  ---                        starts a new card without a heading
  plain text                 every line is a paragraph of its own; \\| writes a real | inside pictures and exercises
  - text                     a bullet
  > text                     a tip from Bogie, the little train
  !flow a > b > c            a picture; see FIGS
  !say text                  words only for the voice (say what a picture shows)
  !w name {"json":1}         something to play with
  ```py ... ```              code; a ```out ... ``` block after it shows what it prints
  ```trace ... ```           Python the reader steps through line by line (recorded here, while building)
  ```run ... ```             Python the reader can change and run;  ```runsql does the same for SQL
  ?mc ?tf ?fill ?num ?sort ?order ?match     exercises, "= " gives the explanation
  !recap  then - lines       what to remember
  !term Name = meaning       glossary
  !iv Question  then text    interview question and its answer
"""
import hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE, LESSONS = ROOT / "site", ROOT / "lessons"
QUIET = "--quiet" in sys.argv
FIGS = {"flow", "loop", "bars", "vs", "table", "formula", "stack", "nest", "time", "grid", "net", "chat", "plot", "big", "pic"}
EX = {"mc", "tf", "fill", "num", "sort", "order", "match"}
BAR = "\u0001"
errors, warnings = [], []


def err(where, msg): errors.append(f"{where}: {msg}")
def warn(where, msg): warnings.append(f"{where}: {msg}")
def parts(s, sep="|"): return [p.strip() for p in s.split(sep)]


def plain(s):
    """Text without markup."""
    s = re.sub(r"`([^`]*)`", r"\1", s)
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    s = re.sub(r"(?<!\w)\*(.+?)\*(?!\w)", r"\1", s)
    return s.strip()


def smart(s):
    """Straight quotes become curly ones, except inside `code`."""
    out = []
    for n, part in enumerate(s.split("`")):
        if n % 2 == 0:
            part = re.sub(r'(^|[\s(\[/*])"', r"\1“", part).replace('"', "”")
            part = re.sub(r"(^|[\s(\[/*“])'(?=\w)", r"\1‘", part).replace("'", "’")
        out.append(part)
    return "`".join(out)


def smarten(x, key=None):
    """All words of a lesson get nice quotes; code, widget options and ids stay as they are."""
    if isinstance(x, str): return x if key in ("k", "f", "n", "l", "id", "at", "u") else smart(x).replace(BAR, "|")
    if isinstance(x, list): return [smarten(v, key) for v in x]
    if isinstance(x, dict):
        if x.get("k") in ("code", "w"): return x
        return {k: smarten(v, k) for k, v in x.items()}
    return x


def kv(items, where, sep="="):
    out = []
    for it in items:
        if sep not in it:
            err(where, f"expected '{sep}' in '{it}'")
            continue
        # a "=" inside `code` does not count
        at = next((m.start() for m in re.finditer(re.escape(sep), it) if it[:m.start()].count("`") % 2 == 0), None)
        if at is None:
            err(where, f"expected '{sep}' outside of code in '{it}'")
            continue
        out.append([it[:at].strip(), it[at + len(sep):].strip()])
    return out


def figure(kind, arg, where):
    f = {"k": "fig", "f": kind}
    if kind in ("flow", "loop", "nest"):
        f["d"] = parts(arg, " > ")
        if len(f["d"]) < 2: err(where, f"!{kind} needs at least two parts")
    elif kind == "bars":
        p = parts(arg); f["t"] = p[0]; f["d"] = []
        for it in p[1:]:
            if it.startswith("max="): f["max"] = float(it[4:]); continue
            if it.startswith("unit="): f["u"] = it[5:]; continue
            a, _, b = it.rpartition("=")
            try: f["d"].append([a.strip(), float(b)])
            except ValueError: err(where, f"!bars: bad item '{it}'")
    elif kind == "vs":
        f["d"] = []
        for side in parts(arg):
            t, _, rest = side.partition(":")
            f["d"].append([t.strip(), parts(rest, ";")])
        if len(f["d"]) != 2: err(where, "!vs needs two sides")
    elif kind == "table":
        rows = [parts(r, ";") for r in parts(arg)]
        f["d"] = rows
        if len({len(r) for r in rows}) != 1: err(where, f"!table rows differ in length: {[len(r) for r in rows]}")
        if len(rows[0]) > 4: warn(where, "!table with more than 4 columns is hard to read on a phone")
    elif kind == "formula":
        p = parts(arg); f["x"] = p[0]; f["d"] = kv(p[1:], where, ":")
    elif kind == "stack":
        f["d"] = [[a.strip(), b.strip()] for a, _, b in (x.partition(":") for x in parts(arg))]
    elif kind == "time":
        f["d"] = kv(parts(arg), where)
    elif kind == "grid":
        p = parts(arg); f["t"] = p[1] if len(p) > 1 else ""
        f["d"] = [[c for c in r.split()] for r in p[0].split("/")]
    elif kind == "net":
        p = parts(arg); f["d"] = [int(x) for x in p[0].split()]; f["t"] = p[1] if len(p) > 1 else ""
    elif kind == "chat":
        f["d"] = [[a.strip(), b.strip()] for a, _, b in (x.partition(":") for x in parts(arg))]
    elif kind == "plot":
        name, _, rest = arg.partition(" "); f["n"] = name
        if rest.strip(): f["t"] = rest.strip()
    elif kind == "big":
        p = parts(arg); f["x"] = p[0]; f["t"] = p[1] if len(p) > 1 else ""
    elif kind == "pic":
        name, _, rest = arg.partition(" "); f["n"] = name; f["t"] = rest.strip()
    return f


def exercise(kind, arg, where):
    e = {"k": kind}
    if kind == "mc": e["q"] = arg; e["o"] = []; e["a"] = -1
    elif kind == "tf":
        p = parts(arg); e["q"] = p[0]
        if len(p) != 2 or p[1] not in ("yes", "no"): err(where, f"?tf needs '| yes' or '| no': {arg[:50]}")
        e["a"] = 1 if p[-1] == "yes" else 0
    elif kind == "fill":
        p = parts(arg); m = re.search(r"\[(.+?)\]", p[0])
        if not m: err(where, f"?fill needs one [answer]: {arg[:50]}"); return e
        e["q"] = p[0].replace(m.group(0), "____"); e["o"] = [m.group(1)] + p[1:]; e["a"] = 0
        if len(e["o"]) < 2: err(where, "?fill needs wrong options")
    elif kind == "num":
        p = parts(arg)
        if len(p) < 5: err(where, "?num needs question | answer | min | max | step | unit"); return e
        e.update(q=p[0], a=float(p[1]), min=float(p[2]), max=float(p[3]), step=float(p[4]), u=p[5] if len(p) > 5 else "")
        if not e["min"] <= e["a"] <= e["max"]: err(where, f"?num answer outside range: {arg[:50]}")
        k = (e["a"] - e["min"]) / e["step"]
        if abs(k - round(k)) > 1e-6: err(where, f"?num: the slider cannot reach the answer: {arg[:50]}")
        if (e["max"] - e["min"]) / e["step"] > 2000: err(where, f"?num: more than 2000 steps: {arg[:50]}")
    elif kind == "sort":
        p = parts(arg); e["q"] = p[0]; e["b"] = []; e["i"] = []
        for n, side in enumerate(p[1:]):
            t, _, rest = side.partition(":"); e["b"].append(t.strip())
            for it in parts(rest, ";"): e["i"].append([it, n])
        if not 2 <= len(e["b"]) <= 4: err(where, "?sort needs 2 to 4 groups")
        if any(not i[0] for i in e["i"]): err(where, "?sort has an empty item")
        if len({i[0] for i in e["i"]}) != len(e["i"]): err(where, "?sort has the same item twice")
    elif kind == "order":
        p = parts(arg); e["q"] = p[0]; e["i"] = p[1:]
        if len(e["i"]) < 3: err(where, "?order needs at least 3 steps")
        if len(set(e["i"])) != len(e["i"]): err(where, "?order has the same step twice")
    elif kind == "match":
        p = parts(arg); e["q"] = p[0]; e["p"] = kv(p[1:], where)
        if not 3 <= len(e["p"]) <= 6: err(where, "?match needs 3 to 6 pairs")
        for side in (0, 1):
            if len({x[side] for x in e["p"]}) != len(e["p"]): err(where, "?match has the same text twice")
    return e


def trace(src, where, limit=70):
    """Runs a small lesson program and writes down, for every step, the line, the variables and what was printed."""
    import contextlib, io, types
    steps, out, lines = [], io.StringIO(), src.split("\n")
    def show(d):
        r = {}
        for k, v in d.items():
            if k.startswith("_") or isinstance(v, (types.ModuleType, types.FunctionType, type)): continue
            t = repr(v); r[k] = t if len(t) < 90 else t[:87] + "..."
        return r
    def tr(frame, event, arg):
        if frame.f_code.co_filename != "<lesson>": return None
        if event in ("line", "return") and len(steps) < limit:
            inside = "" if frame.f_code.co_name == "<module>" else frame.f_code.co_name
            steps.append([frame.f_lineno if event == "line" else 0, show(frame.f_locals), out.getvalue(), inside])
        return tr
    ns = {"__name__": "__main__"}
    try:
        code = compile(src, "<lesson>", "exec")
        with contextlib.redirect_stdout(out):
            sys.settrace(tr)
            try: exec(code, ns)
            finally: sys.settrace(None)
    except Exception as ex: err(where, f"the trace program fails: {type(ex).__name__}: {ex}"); return {}
    steps = [s for s in steps if s[0] or not s[3]]
    if len(steps) >= limit: err(where, "the trace program has too many steps")
    if any("0x" in v for s in steps for v in s[1].values()): err(where, "the trace shows a memory address, which changes every time")
    return {"code": lines, "steps": steps}


def parse(path):
    line, lessons, cur, card, last = None, [], None, None, None
    text = path.read_text(encoding="utf-8").replace("\\|", BAR)  # \| is a real bar, not a divider
    raw, i = text.split("\n"), 0

    def new_card(h=None):
        nonlocal card
        card = {"b": []}
        if h: card["h"] = h
        cur["cards"].append(card)

    while i < len(raw):
        s = raw[i].rstrip(); i += 1
        where = f"{path.name}:{i}"
        if not s.strip():
            last = None if last and last.get("k") in ("p",) else last
            continue
        if s.startswith("%%"): continue  # a note for whoever edits the lessons
        if s.startswith("@line "):
            p = parts(s[6:])
            line = dict(zip(("code", "name", "color", "on", "tag", "icon"), p)); continue
        if s.startswith("# "):
            slug, _, title = s[2:].partition("|")
            cur = {"id": slug.strip(), "t": title.strip(), "goal": "", "cards": [], "terms": [], "at": where}
            lessons.append(cur); card = last = None; continue
        if cur is None: err(where, "text before the first lesson"); continue
        if s.startswith("goal "): cur["goal"] = s[5:].strip(); continue
        if s.startswith("## "): new_card(s[3:].strip()); last = None; continue
        if s.strip() == "---": new_card(); last = None; continue
        if s.startswith("!term "):
            a, _, b = s[6:].partition("="); cur["terms"].append([a.strip(), b.strip()])
            if not b.strip(): err(where, "!term needs '= meaning'")
            continue
        if s.startswith("?"):
            m = re.match(r"\?(\w+)\s+(.*)", s)
            if not m or m.group(1) not in EX: err(where, f"unknown exercise: {s[:40]}"); continue
            last = exercise(m.group(1), m.group(2), where); last["at"] = where
            cur["cards"].append({"x": last}); card = None; continue
        if last and last.get("k") in EX:
            if s.startswith("= "): last["e"] = s[2:].strip(); last = None; continue
            if last["k"] == "mc" and s[:2] in ("+ ", "- "):
                if s[0] == "+":
                    if last["a"] >= 0: err(where, "two right answers")
                    last["a"] = len(last["o"])
                last["o"].append(s[2:].strip()); continue
            err(where, f"unexpected line inside an exercise: {s[:50]}"); last = None; continue
        if s.startswith("!iv "):
            last = {"k": "iv", "q": s[4:].strip(), "a": []}
            cur["cards"].append({"b": [last]}); card = None; continue
        if last and last.get("k") == "iv" and not s.startswith(("!", "?", "#")):
            last["a"].append(s.strip()); continue
        if s.strip() == "!recap":
            last = {"k": "recap", "x": []}; cur["cards"].append({"b": [last]}); card = None; continue
        if last and last.get("k") == "recap" and s.startswith("- "):
            last["x"].append(s[2:].strip()); continue
        if card is None: new_card()
        b = card["b"]
        if s.startswith("!say "): b.append({"k": "say", "x": s[5:].strip()}); last = None; continue
        if s.startswith("!w "):
            m = re.match(r"!w\s+(\w+)\s*(\{.*\})?\s*$", s)
            if not m: err(where, f"bad widget: {s}"); continue
            w = {"k": "w", "n": m.group(1)}
            if m.group(2):
                try: w["o"] = json.loads(m.group(2))
                except ValueError as ex: err(where, f"widget options: {ex}")
            b.append(w); last = None; continue
        if s.startswith("```"):
            lang, buf = s[3:].strip() or "py", []
            while i < len(raw) and not raw[i].startswith("```"): buf.append(raw[i].rstrip()); i += 1
            i += 1
            if lang == "out" and b and b[-1]["k"] == "code": b[-1]["out"] = "\n".join(buf)
            elif lang == "out" and b and b[-1]["k"] == "w" and b[-1]["n"] == "run": b[-1]["o"]["out"] = "\n".join(buf)
            elif lang == "trace": b.append({"k": "w", "n": "trace", "o": trace("\n".join(buf), where)})
            elif lang in ("run", "runsql"): b.append({"k": "w", "n": "run", "o": {"code": "\n".join(buf), **({"sql": 1} if lang == "runsql" else {})}})
            else: b.append({"k": "code", "l": lang, "x": "\n".join(buf)})
            last = None; continue
        if s.startswith("!"):
            m = re.match(r"!(\w+)\s+(.*)", s)
            if not m or m.group(1) not in FIGS: err(where, f"unknown picture: {s[:40]}"); continue
            b.append(figure(m.group(1), m.group(2), where)); last = None; continue
        if s.startswith("> "): b.append({"k": "tip", "x": s[2:].strip()}); last = None; continue
        if s.startswith("- "):
            if last and last.get("k") == "ul": last["x"].append(s[2:].strip())
            else: last = {"k": "ul", "x": [s[2:].strip()]}; b.append(last)
            continue
        last = {"k": "p", "x": s.strip()}; b.append(last)
    if line is None: err(path.name, "no @line"); line = {"code": "??"}
    line["lessons"] = lessons
    return line


def units(les):
    """What the voice reads, in order: [card, block, item, who, text]. item -1 = the whole block, block -1 = heading."""
    out = []
    for c, card in enumerate(les["cards"]):
        if "x" in card: continue
        if card.get("h"): out.append([c, -1, -1, 0, card["h"]])
        for n, bl in enumerate(card["b"]):
            k = bl["k"]
            if k in ("p", "tip", "say"): out.append([c, n, -1, 0, bl["x"]])
            elif k == "ul": out += [[c, n, j, 0, x] for j, x in enumerate(bl["x"])]
            elif k == "recap": out += [[c, n, j, 0, x] for j, x in enumerate(bl["x"])]
            elif k == "iv":
                out.append([c, n, 0, 1, bl["q"]])
                out += [[c, n, j + 1, 0, x] for j, x in enumerate(bl["a"])]
    return out


def odd_marks(x, where):
    """a ` without its partner means that a line was cut in the wrong place"""
    if isinstance(x, str):
        if x.count("`") % 2: err(where, f"odd number of `: {x[:70]}")
    elif isinstance(x, list): [odd_marks(v, where) for v in x]
    elif isinstance(x, dict) and x.get("k") != "code": [odd_marks(v, where) for k, v in x.items() if k not in ("code", "at")]


def check(line, les, widgets):
    w = f"{les['at']} {les['id']}"
    odd_marks(les["cards"], w); odd_marks(les["terms"], w)
    if not re.fullmatch(r"[a-z0-9-]+", les["id"]): err(w, "the slug may only hold a-z, 0-9 and -")
    if not les["goal"]: err(w, "no goal")
    ex = [c["x"] for c in les["cards"] if "x" in c]
    txt = [c for c in les["cards"] if "b" in c]
    if len(ex) < 3: err(w, f"only {len(ex)} exercises")
    if len(txt) < 5: err(w, f"only {len(txt)} text cards")
    kinds = [b["k"] for c in txt for b in c["b"]]
    if "recap" not in kinds: err(w, "no !recap")
    if "iv" not in kinds: err(w, "no interview question")
    if not les["terms"]: err(w, "no !term")
    if "w" not in kinds and not any(e["k"] in ("sort", "order", "match", "num") for e in ex): err(w, "nothing to play with")
    if len({e["k"] for e in ex}) < 2: warn(w, "all exercises are of one kind")
    for e in ex:
        at = e.pop("at", w)
        if not e.get("e"): err(at, "exercise without an explanation")
        if e["k"] == "mc":
            if e["a"] < 0: err(at, "no right answer")
            if not 2 <= len(e["o"]) <= 5: err(at, f"{len(e['o'])} options")
            if len(set(e["o"])) != len(e["o"]): err(at, "the same option twice")
            o = [len(x) for x in e["o"]]
            if e["a"] >= 0 and len(o) > 2 and o[e["a"]] > 1.9 * max(x for n, x in enumerate(o) if n != e["a"]) and o[e["a"]] > 45:
                warn(at, "the right answer is much longer than the others, which gives it away")
    n = 0
    for c in txt:
        if not c["b"]: err(w, f"empty card '{c.get('h', '')}'")
        words = 0
        for b in c["b"]:
            if b["k"] == "w" and b["n"] not in widgets: err(w, f"unknown widget '{b['n']}'")
            for t in ([b["x"]] if isinstance(b.get("x"), str) else b.get("x", []) if isinstance(b.get("x"), list) else []) + (b.get("a", []) if b["k"] == "iv" else []):
                if b["k"] in ("code",): continue
                if t.count("**") % 2: err(w, f"odd number of **: {t[:60]}")
                if t.count("`") % 2: err(w, f"odd number of `: {t[:60]}")
                if b["k"] == "say": n += len(t.split()); continue
                if b["k"] != "fig": words += len(t.split()); n += len(t.split())
                for sent in re.split(r"(?<=[.!?:])\s", plain(t)):
                    if len(sent.split()) > 32: warn(w, f"long sentence ({len(sent.split())} words): {sent[:70]}…")
        if words > 125 and not any(b["k"] == "iv" for b in c["b"]): warn(w, f"card '{c.get('h', '')}' has {words} words")
        if any(b["k"] in ("fig", "code") for b in c["b"]) and words == 0 and not any(b["k"] == "say" for b in c["b"]):
            warn(w, f"card '{c.get('h', '')}' has a picture but no words for the voice")
    if n < 230: warn(w, f"only {n} words")
    if n > 760: warn(w, f"{n} words is a lot")
    les["words"] = n
    les["min"] = max(3, round(n / 150 + len(ex) * 0.35 + 0.4 * kinds.count("w")))


def widget_files():
    """name -> [file, title]: which file each toy lives in and what it is called"""
    out = {}
    for p in sorted((SITE / "js").glob("w-*.js")):
        s = p.read_text(encoding="utf-8")
        parts = re.split(r"(?m)^export (?:async )?function (\w+)\(", s)
        for name, body in zip(parts[1::2], parts[2::2]):
            if name in out: err(p.name, f"widget '{name}' exists twice")
            m = re.search(r"kit\(host, (?:[^'\n]*? \? '[^'\n]+' : )?'((?:[^'\\\n]|\\.)+)'", body)
            if not m: err(p.name, f"no title found for widget '{name}'")
            out[name] = [p.name, m[1].replace("\\'", "'") if m else name]
    return out


def main():
    widgets = widget_files()
    (SITE / "data").mkdir(parents=True, exist_ok=True)
    (SITE / "data" / "widgets.json").write_text(json.dumps(widgets, separators=(",", ":")), encoding="utf-8")
    files = sorted(LESSONS.glob("*.txt"))
    index, plan, seen, terms, used = [], [], {}, {}, set()
    total_w = 0
    for path in files:
        line = parse(path)
        line["lessons"] = smarten(line["lessons"])
        for les in line["lessons"]:
            if les["id"] in seen: err(les["at"], f"slug '{les['id']}' is already used in {seen[les['id']]}")
            seen[les["id"]] = path.name
            check(line, les, widgets)
            used |= {b["n"] for c in les["cards"] for b in c.get("b", []) if b["k"] == "w"}
            u = units(les)
            les["u"] = [x[:4] for x in u]
            spoken = [[x[3], plain(x[4])] for x in u]
            h = hashlib.sha1(json.dumps(spoken, ensure_ascii=False).encode()).hexdigest()[:10]
            les["vh"] = h
            plan.append({"id": les["id"], "line": line["code"], "name": line["name"], "n": line["lessons"].index(les) + 1, "t": les["t"], "h": h, "cards": [x[0] for x in u], "u": spoken})
            for t in les["terms"]:
                k = t[0].lower()
                if k in terms: warn(les["at"], f"term '{t[0]}' is already explained in {terms[k][2]}")
                else: terms[k] = [t[0], t[1], les["id"]]
            les.pop("at"); total_w += les["words"]
        code = line["code"].lower()
        (SITE / "data" / f"{code}.json").write_text(json.dumps(line, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        index.append({**{k: line.get(k, "") for k in ("code", "name", "color", "on", "tag", "icon")},
                      "lessons": [{"id": l["id"], "t": l["t"], "goal": l["goal"], "min": l["min"],
                                   "x": sum("x" in c for c in l["cards"]), "iv": sum(b["k"] == "iv" for c in l["cards"] for b in c.get("b", [])),
                                   "w": [b["n"] for c in l["cards"] for b in c.get("b", []) if b["k"] == "w"]} for l in line["lessons"]]})
    extra = LESSONS / "extra"
    names = [p.stem for p in sorted(extra.glob("*.json"))] if extra.exists() else []
    for n in names:
        try: d = json.loads((extra / f"{n}.json").read_text(encoding="utf-8"))
        except ValueError as ex: err(f"extra/{n}.json", str(ex)); continue
        (SITE / "data" / f"{n}.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (SITE / "data" / "index.json").write_text(json.dumps({"lines": index, "terms": sorted(terms.values(), key=lambda t: t[0].lower())}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (ROOT / "tools" / "voice-plan.json").write_text(json.dumps(plan, ensure_ascii=False), encoding="utf-8")

    # the service worker: every file of the app, and a version that changes when any of them changes
    skip = {"sw.js", "version.txt"}
    app = [p for p in sorted(SITE.rglob("*")) if p.is_file() and p.name not in skip and not p.name.startswith(".")
           and p.relative_to(SITE).parts[0] not in ("audio", "py")]
    h = hashlib.sha1()
    for p in app: h.update(p.relative_to(SITE).as_posix().encode()); h.update(p.read_bytes())
    ver = h.hexdigest()[:10]
    tpl = (ROOT / "tools" / "sw.template.js")
    if tpl.exists():
        h.update(tpl.read_bytes()); ver = h.hexdigest()[:10]
        lst = ["./"] + [p.relative_to(SITE).as_posix() for p in app if p.name != "index.html"]
        (SITE / "sw.js").write_text(tpl.read_text(encoding="utf-8").replace("/*VER*/", ver).replace("/*FILES*/", json.dumps(lst)), encoding="utf-8")
    (SITE / "version.txt").write_text(ver + "\n", encoding="utf-8")

    unused = set(widgets) - used
    if not QUIET:
        for w in warnings: print("  note ", w)
        if unused: print("  note  widgets no lesson uses:", ", ".join(sorted(unused)))
        n = sum(len(l["lessons"]) for l in index)
        ex = sum(x["x"] for l in index for x in l["lessons"])
        print(f"{len(index)} lines, {n} lessons, {ex} exercises, {len(used)} widgets used, {len(terms)} terms, {total_w} words, version {ver}")
    for e in errors: print("ERROR ", e)
    if errors: sys.exit(f"{len(errors)} errors")


if __name__ == "__main__":
    main()
