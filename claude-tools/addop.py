#!/usr/bin/env python3
# (it. 1060–1061) a new op in every list of the app: python3 addop.py ROOT OP Label Short Icon Color BoardName "Units sub name" "comment"
# — after the last op added, anchored on 'inequal' (every new op goes right after it). Run once per op
import sys, re
root, op, label, short, icon, color, board, subname, comment = sys.argv[1:10]
P = lambda f: f"{root}/{f}"
q = f"'{op}'"
def sub(f, fn):
    s = open(P(f)).read(); t = fn(s)
    if t == s: raise SystemExit(f"nothing changed in {f}")
    open(P(f), 'w').write(t)
def cmp(s):
    # x === 'inequal'  →  x === 'inequal' || x === 'op'   (and !== with &&), for activeOp, problem.activeOp, op
    return re.sub(r"((?:problem\.)?activeOp|\bop) (===|!==) 'inequal'", lambda m: f"{m[1]} {m[2]} 'inequal' {'&&' if m[2] == '!==' else '||'} {m[1]} {m[2]} {q}", s)
arr = lambda s: s.replace("'unions', 'inequal'", f"'unions', 'inequal', {q}")
sub('components/math/types.ts', lambda s: s.replace("| 'inequal'", f"| 'inequal' | {q}", 1))
sub('components/MathExplorer.tsx', lambda s: cmp(arr(s)))
sub('components/explorer/useProblem.ts', lambda s: cmp(s.replace("inequal: { n1: 3, n2: 1 },", f"inequal: {{ n1: 3, n2: 1 }}, {op}: {{ n1: 3, n2: 1 }},").replace("inequal: 'integer',", f"inequal: 'integer', {op}: 'integer',")))
sub('components/explorer/ControlsColumn.tsx', lambda s: cmp(arr(s)))
sub('components/explorer/tours/shared.ts', lambda s: s.replace("inequal: 'Inequalities'", f"inequal: 'Inequalities', {op}: '{label}'", 1))
sub('components/operations/registry.tsx', lambda s: s
    .replace("  InequalBoard: () => import('./grade8/InequalBoard'),", f"  InequalBoard: () => import('./grade8/InequalBoard'),\n  {board}: () => import('./grade8/{board}'),")
    .replace("const InequalBoard = lazy(B.InequalBoard);", f"const InequalBoard = lazy(B.InequalBoard);\nconst {board} = lazy(B.{board});")
    .replace("inequal: 'InequalBoard'", f"inequal: 'InequalBoard', {op}: '{board}'")
    .replace("    board: c => <InequalBoard key={`inequal-${c.boardKey}`} {...props(c)} /> },",
             "    board: c => <InequalBoard key={`inequal-${c.boardKey}`} {...props(c)} /> },\n" + f"  // {comment}\n  {{ id: {q}, label: '{label}', short: '{short}', icon: '{icon}', color: '{color}', category: 'algebra', framed: true,\n    board: c => <{board} key={{`{op}-${{c.boardKey}}`}} {{...props(c)}} /> }},"))
sub('components/roadmap/grades.ts', arr)
def units(s):
    m = re.search(r"\['[^']*', '" + re.escape(subname) + r"', '[^']*', '[^']*'\]", s)
    if not m: raise SystemExit('units sub not found')
    return s[:m.end() - 1] + f", {q}]" + s[m.end():]
sub('components/roadmap/units.ts', units)
print('ok')
