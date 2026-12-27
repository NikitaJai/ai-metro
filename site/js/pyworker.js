// Runs the person's Python and SQL away from the page, so a slow program can never freeze the app.
let py = null, ready = null;
const say = (id, o) => postMessage({ id, ...o });
async function boot() {
  const { loadPyodide } = await import('../py/pyodide.mjs');
  py = await loadPyodide({ indexURL: new URL('../py/', import.meta.url).href });
  await py.runPythonAsync(`
import sys, io, json, ast, traceback
def _clean(tb):
    lines = tb.strip().split("\\n")
    last = lines[-1]
    where = [l for l in lines if 'File "<you>"' in l]
    n = where[-1].split("line ")[1].split(",")[0] if where else ""
    return (f"Line {n}: " if n else "") + last
def _go(src, tests, setup):
    out = io.StringIO(); old = sys.stdout, sys.stderr; sys.stdout = sys.stderr = out
    ns = {"__name__": "__main__"}; res = {"out": "", "err": "", "tests": []}
    try:
        if setup: exec(compile(setup, "<setup>", "exec"), ns)
        tree = ast.parse(src, "<you>"); last = None
        if tree.body and isinstance(tree.body[-1], ast.Expr): last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, "<you>", "exec"), ns)
        if last is not None:
            v = eval(compile(last, "<you>", "eval"), ns)
            if v is not None: print(v if not isinstance(v, str) else repr(v))
    except BaseException:
        res["err"] = _clean(traceback.format_exc())
    if not res["err"]:
        for name, code in tests:
            shown = out.tell()
            try:
                ns["_out"] = out.getvalue()
                ok = bool(eval(compile(code, "<test>", "eval"), ns)); why = ""
            except BaseException as e: ok, why = False, f"{type(e).__name__}: {e}"
            out.seek(shown); out.truncate()
            res["tests"].append([name, ok, why])
    sys.stdout, sys.stderr = old
    t = out.getvalue(); res["out"] = t if len(t) < 6000 else t[:6000] + "\\n... (more, not shown)"
    return json.dumps(res)
def _sql(src, setup, want, ordered):
    import sqlite3
    res = {"err": "", "cols": [], "rows": [], "tests": []}
    def run(q):
        db = sqlite3.connect(":memory:", isolation_level=None); db.executescript(setup); cur = None
        for part in [p for p in q.split(";") if p.strip()]: cur = db.execute(part)
        rows = cur.fetchall() if cur and cur.description else []
        return [c[0] for c in cur.description] if cur and cur.description else [], rows
    try:
        res["cols"], rows = run(src); res["rows"] = rows[:50]
        if want:
            w = run(want)[1]; f = lambda rs: [tuple(round(v, 6) if isinstance(v, float) else v for v in r) for r in rs]
            a, b = f(rows), f(w)
            if not ordered: a, b = sorted(a, key=repr), sorted(b, key=repr)
            res["tests"] = [["Right number of rows", len(a) == len(b), "" if len(a) == len(b) else f"you have {len(a)}, it should be {len(b)}"], ["The rows are right", a == b, ""]]
    except Exception as e: res["err"] = str(e)
    return json.dumps(res)
`);
}
onmessage = async ({ data: d }) => {
  try {
    ready ||= boot(); await ready;
    if (d.need?.length) { say(d.id, { step: 'Loading ' + d.need.join(' and ') }); await py.loadPackage(d.need, { messageCallback() {}, errorCallback() {} }); }
    say(d.id, { step: 'run' });
    const f = py.globals.get(d.sql ? '_sql' : '_go');
    const r = d.sql ? f(d.src, d.setup || '', d.want || '', !!d.ordered) : f(d.src, py.toPy(d.tests || []), d.setup || '');
    say(d.id, { done: JSON.parse(r) });
  } catch (e) { ready = py ? ready : null; say(d.id, { fail: String(e?.message || e).slice(0, 300) }); }
};
