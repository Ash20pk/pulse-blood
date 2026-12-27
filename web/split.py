"""Splits the built module into a shared core and one small file per piece.

A function reached from only one piece's exports goes into that piece's file. Everything else stays in the core.
Usage: split.py BINARYEN_BIN IN.wasm OUT_DIR
"""
import glob, os, re, subprocess, sys, tempfile
tools, src, out = sys.argv[1:]
run = lambda *a: subprocess.run([f'{tools}/{a[0]}', *a[1:]], check=True, capture_output=True, text=True).stdout
# Only what every current browser can read. Newer features make files that Chrome, Safari or Firefox refuse.
SAFE = ['--mvp-features'] + [f'--enable-{f}' for f in ('bulk-memory', 'sign-ext', 'mutable-globals', 'nontrapping-float-to-int', 'multivalue', 'reference-types', 'simd')]
work = tempfile.mkdtemp()
lean = f'{work}/lean.wasm'
run('wasm-opt', '-O3', '-g', *SAFE, src, '-o', lean)
wat = run('wasm-dis', *SAFE, lean)
calls, exports, fixed, now = {}, {}, set(), None
for line in wat.splitlines():
    if line.startswith(' (func $'):
        now = re.match(r' \(func (\$"[^"]*"|\$\S+)', line).group(1).rstrip(')')
        calls[now] = set()
    elif line.startswith(' ('):
        now = None
        m = re.match(r' \(export "([^"]+)" \(func (\$"[^"]*"|[^)]+)\)', line)
        if m: exports[m.group(1)] = m.group(2)
        # Functions held in the table can be called from anywhere, so they stay in the core.
        if line.startswith(' (elem'): fixed |= set(re.findall(r'\$"[^"]*"|\$[^\s()]+', line))
        continue
    if now:
        for m in re.finditer(r'\((?:return_)?call (\$"[^"]*"|\$[^\s()]+)', line): calls[now].add(m.group(1))
        fixed |= set(re.findall(r'\(ref\.func (\$"[^"]*"|\$[^\s()]+)', line))
def reach(roots):
    seen, todo = set(), list(roots)
    while todo:
        f = todo.pop()
        if f in seen or f not in calls: continue
        seen.add(f); todo += calls[f]
    return seen
owners = {}
for name, f in exports.items():
    piece = m.group(1) if (m := re.match(r'(?:open|close|step|words|numbers)_(\w+)$', name)) else ''
    owners.setdefault(piece, set()).add(f)
core = reach(owners.pop('') | (fixed & set(calls)))
parts = {p: reach(r) - core for p, r in owners.items()}
count = {}
for fs in parts.values():
    for f in fs: count[f] = count.get(f, 0) + 1
bare = lambda f: f[2:-1] if f.startswith('$"') else f[1:]
blocks = [[p] + sorted(bare(f) for f in fs if count[f] == 1) for p, fs in parts.items()]
open(f'{work}/manifest', 'w').write('\n\n'.join('\n'.join(b) for b in blocks) + '\n')
for f in glob.glob(f'{out}/*.wasm'): os.remove(f)
os.makedirs(out, exist_ok=True); os.makedirs(f'{work}/o')
run('wasm-split', '--multi-split', *SAFE, '--no-placeholders', '--import-namespace=core', '--manifest', f'{work}/manifest', '--out-prefix', f'{work}/o/', lean, '-o', f'{work}/o/core.wasm')
for f in sorted(glob.glob(f'{work}/o/*.wasm')):
    run('wasm-opt', '-O3', *SAFE, '--strip-debug', '--strip-producers', '--strip-target-features', f, '-o', f'{out}/{os.path.basename(f)}')
