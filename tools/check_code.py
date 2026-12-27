#!/usr/bin/env python3
"""Runs the Python shown in the lessons and compares what it prints with the lesson's own ```out block.

  python3 tools/check_code.py [NN PY ...]     only these lines; blocks whose modules are missing are listed as skipped

Blocks of one lesson share their variables, from top to bottom, as a reader would type them.
After them come a few questions to the code (ASK), and then the starting code of the projects (PROJECTS).
"""
import contextlib, importlib.util, io, json, os, re, sqlite3, sys, tempfile
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "site" / "data"
only = {a.lower() for a in sys.argv[1:] if not a.startswith("-")}
ok = bad = skipped = plainrun = 0
missing = {}
os.chdir(tempfile.mkdtemp())            # some lessons save files

# lesson id -> does the program really do what the lesson claims?
ASK = {"fastapi": """
from fastapi.testclient import TestClient
c = TestClient(app)
r = c.post("/predict", json={"size": 62.5, "rooms": 2}); assert r.status_code == 200 and set(r.json()) == {"price"}, r.text
r = c.post("/predict", json={"size": "big", "rooms": 2}); assert r.status_code == 422 and "size" in r.text, r.text
assert c.get("/docs").status_code == 200
"""}
PROJECTS = {
    "rag": """
docs = {"park": "rules-12", "window": "rules-31"}
assert recall_at_k(questions, lambda text, k: [{"id": v} for w, v in docs.items() if w in text][:k]) == 1.0
assert recall_at_k(questions, lambda text, k: [{"id": "rules-12"}]) == 0.5
""",
    "agent": """
script = [{"type": "tool", "tool": "add", "input": {"a": 1, "b": "x"}}, {"type": "tool", "tool": "add", "input": {"a": 1, "b": 2}}, {"type": "answer", "text": "3"}]
seen = []
assert run_agent("1 + 2?", {"add": lambda a, b: a + b}, lambda m, t: seen.append(len(m)) or script[len(seen) - 1]) == "3" and seen == [1, 3, 5]
assert run_agent("?", {}, lambda m, t: {"type": "tool", "tool": "no", "input": {}}, max_rounds=3).startswith("stopped")
""",
    "tab": """
import numpy as np, pandas as pd
rng = np.random.default_rng(0); n = 400
X = pd.DataFrame({"km": rng.uniform(1, 20, n), "rain": rng.integers(0, 2, n), "area": rng.choice(["north", "south", "old town"], n)}); X.loc[::17, "km"] = np.nan
y = 6 + 2.4 * X["km"].fillna(8) + 7 * X["rain"] + rng.normal(0, 2, n)
compare(X, y, ["area"])
""",
    "eye": """
x = torch.randn(4, 3, 224, 224); out = model(x); assert out.shape == (4, 6)
loss_fn(out, torch.tensor([0, 1, 2, 3])).backward(); optimizer.step()
assert model.fc.weight.grad is not None and model.conv1.weight.grad is None
""",
    "gpt": """
torch.manual_seed(0); h = Head(16, 8); x = torch.randn(2, 5, 16); a = h(x); assert a.shape == (2, 5, 8)
x2 = x.clone(); x2[:, 4] += 9; b = h(x2); assert torch.allclose(a[:, :4], b[:, :4]) and not torch.allclose(a[:, 4], b[:, 4])       # nobody sees the future
""",
    "care": """
assert gate({"mae": 2.5, "p95_ms": 10}, {"mae": 2.4, "p95_ms": 10})[0] is False and gate({"mae": 2, "p95_ms": 900}, {"mae": 2.4, "p95_ms": 10})[0] is False
""",
    "test": "assert 0 < low < d < high",
}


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
        if les["id"] in ASK and not broken:
            try: exec(compile(ASK[les["id"]], les["id"], "exec"), ns); print(f"{les['id']}: does what the lesson claims")
            except Exception as e: bad += 1; print(f"NOT AS CLAIMED  {les['id']}: {type(e).__name__}: {e}")
if not only:
    for p in json.loads((DATA / "job.json").read_text(encoding="utf-8"))["projects"]:
        if "code" not in p: continue
        code = p["code"] + "\n" + PROJECTS.get(p["id"], "raise Exception('no question to this code')"); lack = [m for m in set(re.findall(r"^\s*(?:import|from)\s+([a-zA-Z_]\w*)", code, re.M)) if importlib.util.find_spec(m) is None]
        if lack: skipped += 1; [missing.setdefault(m, set()).add("project " + p["id"]) for m in lack]; continue
        out = io.StringIO()
        try:
            with contextlib.redirect_stdout(out): exec(compile(code, p["id"], "exec"), {"__name__": "project"})
            print(f"project {p['id']}: right", " / ".join(out.getvalue().strip().splitlines()))
        except Exception as e: bad += 1; print(f"PROJECT {p['id']} FAILS: {type(e).__name__}: {e}")
print(f"{ok} blocks print exactly what the lesson says, {plainrun} run without a printed result to compare, {bad} wrong, {skipped} skipped" + (f" (missing here: {', '.join(sorted(missing))})" if missing else ""))
sys.exit(1 if bad else 0)
