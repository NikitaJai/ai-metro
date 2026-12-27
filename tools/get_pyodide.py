#!/usr/bin/env python3
"""Fetches Pyodide (Python for the browser, MPL-2.0) into site/py/ and checks every file against a fixed fingerprint.
It runs on GitHub's computers while the app is put online, so that the app never loads code from another address."""
import hashlib, json, sys, urllib.request
from pathlib import Path

BASE = "https://cdn.jsdelivr.net/pyodide/v0.29.0/full/"
CORE = {
    "pyodide.mjs": "31afa960fdf68333de6f3f0513bad154495c8fc635a66b7e58ab9cf356a76501",
    "pyodide.asm.js": "f1e70077bd701757b2798fc57f540fe39cf23d36ee5cd7c1a9b3a6f35cf500a7",
    "pyodide.asm.wasm": "615172c6b2f5efe53e41d0201a98eb37c1f3aa7675d11cb06b6079b3a6b2bef5",
    "python_stdlib.zip": "e389fbdc394a00d31ff0624386c9e3e52e04727130ac73597a99c477afe4f1ca",
    "pyodide-lock.json": "701557726114e9a968d2088153414b2f126b8631aa734ed98eaf1797d4e4d087",
}
PACKAGES = ["numpy", "pandas", "sqlite3"]


def get(name, want, out):
    f = out / name
    if not (f.exists() and hashlib.sha256(f.read_bytes()).hexdigest() == want):
        data = urllib.request.urlopen(urllib.request.Request(BASE + name, headers={"User-Agent": "build script"}), timeout=120).read()
        got = hashlib.sha256(data).hexdigest()
        if got != want: sys.exit(f"{name}: the fingerprint is wrong ({got})")
        f.write_bytes(data)
    return f


out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
for name, want in CORE.items(): get(name, want, out)
lock = json.loads((out / "pyodide-lock.json").read_text())["packages"]; need = []
def add(n):
    if n not in need: need.append(n); [add(d) for d in lock[n]["depends"]]
for n in PACKAGES: add(n)
for n in need: get(lock[n]["file_name"], lock[n]["sha256"], out)
print(len(CORE) + len(need), "files,", round(sum(f.stat().st_size for f in out.iterdir()) / 1e6, 1), "MB, all fingerprints right")
