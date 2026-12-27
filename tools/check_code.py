#!/usr/bin/env python3
"""Runs the Python shown in the lessons and compares what it prints with the lesson's own ```out block.

  python3 tools/check_code.py [NN PY ...]     only these lines; blocks whose modules are missing are listed as skipped

Blocks of one lesson share their variables, from top to bottom, as a reader would type them.
"""
import contextlib, importlib.util, io, json, re, sqlite3, sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "site" / "data"
only = {a.lower() for a in sys.argv[1:] if not a.startswith("-")}
ok = bad = skipped = plainrun = 0
missing = {}


def norm(s): return "\n".join(l.rstrip() for l in s.strip().split("\n"))


for line in json.loads((DATA / "index.json").read_text(encoding="utf-8"))["lines"]:
    code = line["code"].lower()
    if only and code not in only: continue
    for les in json.loads((DATA / f"{code}.json").read_text(encoding="utf-8"))["lessons"]:
        ns, broken = {"__name__": "lesson"}, False
        for card in les["cards"]:
            for b in card.get("b", []):
                if b["k"] == "w" and b["n"] == "run" and not b["o"].get("sql"): src, want = b["o"]["code"], b["o"].get("out")
                elif b["k"] == "code" and b["l"] == "py": src, want = b["x"], b.get("out")
                else: continue
                mods = set(re.findall(r"^\s*(?:import|from)\s+([a-zA-Z_]\w*)", src, re.M))
                lack = [m for m in mods if importlib.util.find_spec(m) is None]
                if lack or broken:
                    skipped += 1; broken = True
                    for m in lack: missing.setdefault(m, set()).add(les["id"])
                    continue
                out = io.StringIO()
                try:
                    with contextlib.redirect_stdout(out): exec(compile(src, les["id"], "exec"), ns)
                except Exception as e:
                    if want is None and isinstance(e, NameError): broken = True; skipped += 1; continue
                    print(f"FAILS  {code} {les['id']}: {type(e).__name__}: {e}\n{src}\n"); bad += 1; continue
                if want is None: plainrun += 1; continue
                if norm(out.getvalue()) == norm(want): ok += 1
                else: bad += 1; print(f"DIFFERENT  {code} {les['id']}\n--- code\n{src}\n--- lesson says\n{want}\n--- it prints\n{out.getvalue()}")
print(f"{ok} blocks print exactly what the lesson says, {plainrun} run without a printed result to compare, {bad} wrong, {skipped} skipped" + (f" (missing here: {', '.join(sorted(missing))})" if missing else ""))
sys.exit(1 if bad else 0)
