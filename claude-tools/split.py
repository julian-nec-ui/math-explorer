import re, sys, os, json
src_path = sys.argv[1]; out_dir = sys.argv[2]
lines = open(src_path).read().split('\n')
# header: imports (lines until first non-import after 'use client')
hdr_end = 0
imports = []
pre_comments = []
for i, l in enumerate(lines):
    if l.startswith('import '):
        imports.append(l); hdr_end = i + 1
    elif l.startswith('"use client"') or l.strip() == '':
        continue
    elif l.startswith('//'):
        if not imports: pre_comments.append(l)
        continue
    else:
        break
body = lines[hdr_end:]
# top-level declaration starts (col 0)
decl_re = re.compile(r'^(export )?(async )?(function|const|let|type|interface|class) ([A-Za-z_$][\w$]*)')
blocks = []  # (name, start, end) indices into body; comments directly above attach to the block
starts = []
for i, l in enumerate(body):
    m = decl_re.match(l)
    if m: starts.append((i, m.group(4)))
for k, (i, name) in enumerate(starts):
    # attach preceding comment lines
    s = i
    while s > 0 and (body[s-1].startswith('//') or body[s-1].startswith('/*') or body[s-1].startswith(' *')):
        s -= 1
    blocks.append([name, s, None])
for k in range(len(blocks)):
    blocks[k][2] = blocks[k+1][1] if k + 1 < len(blocks) else len(body)
pre = body[:blocks[0][1]] if blocks else body
assign = json.load(open(sys.argv[3]))  # name -> file
default = assign.get('*', 'testUi')
files = {}
for name, s, e in blocks:
    f = assign.get(name, default)
    files.setdefault(f, []).append((name, body[s:e]))
names_in = {f: [n for n, _ in bl] for f, bl in files.items()}
owner = {n: f for f, ns in names_in.items() for n in ns}
def exportify(text):
    return [re.sub(r'^(async )?(function|const|let|type|interface|class) ', lambda m: 'export ' + m.group(0), l) if decl_re.match(l) and not l.startswith('export ') else l for l in text]
import_specs = []
for imp in imports:
    m = re.match(r"import (.*) from '([^']+)';", imp)
    spec = m.group(1)
    # (import type { A, B } → { type A, type B })
    if spec.startswith('type {'): spec = '{ ' + ', '.join('type ' + x.strip() for x in spec[6:].strip('{} ').split(',') if x.strip()) + ' }'
    import_specs.append((spec, m.group(2)))
def used(text, ident):
    return re.search(r'(?<![\w$.])' + re.escape(ident) + r'(?![\w$])', text) is not None
report = {}
for f, bl in files.items():
    code_lines = []
    for n, t in bl: code_lines += exportify(t)
    code = '\n'.join(code_lines)
    hdr = ['"use client";', '']
    for spec, mod in import_specs:
        if spec.startswith('{'):
            items = [x.strip() for x in spec.strip('{} ').split(',') if x.strip()]
            keep = [x for x in items if used(code, x.replace('type ', '').split(' as ')[-1])]
            if keep: hdr.append(f"import {{ {', '.join(keep)} }} from '{mod}';")
        else:
            # default (+ named) e.g. SevenSeg, { formatElapsed }
            m = re.match(r'(\w+)(?:, \{(.*)\})?', spec)
            d = m.group(1); named = [x.strip() for x in (m.group(2) or '').split(',') if x.strip()]
            keepd = used(code, d); keepn = [x for x in named if used(code, x)]
            if keepd or keepn:
                parts = ([d] if keepd else []); 
                s2 = (', '.join(parts) + (', ' if parts and keepn else '') + ('{ ' + ', '.join(keepn) + ' }' if keepn else ''))
                hdr.append(f"import {s2} from '{mod}';")
    sib = {}
    for n, o in owner.items():
        if o != f and used(code, n): sib.setdefault(o, []).append(n)
    for o, ns in sorted(sib.items()):
        hdr.append(f"import {{ {', '.join(sorted(ns))} }} from './{o}';")
    report[f] = {k: len(v) for k, v in sib.items()}
    open(os.path.join(out_dir, f + '.tsx'), 'w').write('\n'.join(hdr) + '\n' + ('\n'.join(pre_comments + pre) + '\n' if f == default else '') + code.rstrip() + '\n')
print(json.dumps(report, indent=1))
print({f: len(open(os.path.join(out_dir, f + '.tsx')).read().split('\n')) for f in files})
