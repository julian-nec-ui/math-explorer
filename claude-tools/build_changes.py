"""The 'math-explorer changes' page: files changed since the previous iteration (tree), a GitHub-style diff of the chosen
file (3 lines of context, collapsed gaps, old / new line numbers; 'Tot fișierul' shows the whole file with the same marks),
and the real app below (iframe srcdoc). usage: build_changes.py <prev dir> <cur dir> <app.html> <out.html> <title>"""
import sys, os, json, difflib, html

prev, cur, app, out, title = sys.argv[1:6]
changed = []
for root, _, fs in os.walk(cur):
    for f in fs:
        p = os.path.relpath(os.path.join(root, f), cur)
        if not p.startswith(('components/', 'app/', 'lib/')) or not p.endswith(('.ts', '.tsx', '.css')):
            continue
        a = os.path.join(prev, p)
        new = open(os.path.join(cur, p)).read()
        old = open(a).read() if os.path.exists(a) else None
        if old != new:
            changed.append((p, old, new))
changed.sort()

def rows_for(old, new, ctx):
    a = (old or '').split('\n') if old is not None else []
    b = new.split('\n')
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    full = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1): full.append(['c', i1 + k + 1, j1 + k + 1, b[j1 + k]])
        else:
            for k in range(i1, i2): full.append(['d', k + 1, None, a[k]])
            for k in range(j1, j2): full.append(['a', None, k + 1, b[k]])
    if ctx is None:
        return full
    keep = [False] * len(full)
    for i, r in enumerate(full):
        if r[0] != 'c':
            for j in range(max(0, i - 3), min(len(full), i + 4)): keep[j] = True
    hunks, i = [], 0
    while i < len(full):
        if not keep[i]: i += 1; continue
        j = i
        while j < len(full) and keep[j]: j += 1
        seg = full[i:j]
        o = [r[1] for r in seg if r[1]]; n = [r[2] for r in seg if r[2]]
        os_, ns = (o[0] if o else 0), (n[0] if n else 0)
        hunks.append(['h', None, None, f'@@ -{os_},{len(o)} +{ns},{len(n)} @@'])
        hunks += seg
        i = j
    return hunks

files = []
for p, old, new in changed:
    files.append({'path': p, 'status': 'A' if old is None else 'M', 'diff': rows_for(old, new, 3), 'full': rows_for(old, new, None)})
data = json.dumps({'title': title, 'files': files}, ensure_ascii=False).replace('</', '<\\/')
appsrc = html.escape(open(app).read(), quote=True)

page = """<!DOCTYPE html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>math-explorer changes</title>
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#1e1e1e;color:#ccc;font:13px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.app{display:grid;grid-template-columns:270px minmax(0,1fr);height:100vh;width:100vw;overflow:hidden}
.side{background:#252526;border-right:1px solid #333;overflow:auto;padding:8px 0}
.side h2{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#999;margin:4px 14px 8px}
.side .it{font-size:12px;color:#8fb6d8;margin:0 14px 10px}
.row{display:flex;align-items:center;gap:6px;padding:2px 8px;cursor:pointer;white-space:nowrap}
.row:hover{background:#2a2d2e}.row.sel{background:#37373d}
.dir{color:#ccc;cursor:default}.dir:hover{background:none}
.f.M .nm{color:#f14c4c}.f.A .nm{color:#73c991}
.st{margin-left:auto;font-size:10px;font-weight:700}.f.M .st{color:#f14c4c}.f.A .st{color:#73c991}
.cp{border:0;background:none;color:#888;cursor:pointer;padding:0 2px;font-size:12px}.cp:hover{color:#fff}
.main{display:grid;grid-template-rows:var(--top,55%) 6px minmax(0,1fr);grid-template-columns:minmax(0,1fr);min-width:0;min-height:0;overflow:hidden}
.code{display:flex;flex-direction:column;min-height:0;min-width:0}
.bar{display:flex;align-items:center;gap:10px;background:#2d2d2d;border-bottom:1px solid #333;padding:6px 12px}
.bar .p{color:#fff;font-weight:600}.bar .sum{color:#999;font-size:12px}
.bar button{margin-left:auto;background:#3a3d41;color:#ddd;border:1px solid #555;border-radius:4px;padding:3px 10px;cursor:pointer}
.bar button.on{background:#0e639c;border-color:#0e639c;color:#fff}
.scroll{overflow:auto;flex:1;min-height:0}
table{border-collapse:collapse;width:100%;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}
td{padding:0 8px;white-space:pre;vertical-align:top}
td.n{color:#6e7681;text-align:right;width:1%;user-select:none;padding:0 6px}
td.s{width:1%;user-select:none;padding:0 4px}
tr.a td{background:rgba(46,160,67,.18)}tr.a td.s{color:#3fb950}tr.a td.n{background:rgba(46,160,67,.28)}
tr.d td{background:rgba(248,81,73,.16)}tr.d td.s{color:#f85149}tr.d td.n{background:rgba(248,81,73,.26)}
tr.h td{background:#1f2a3a;color:#8fb6d8;padding:3px 8px}
.split{background:#333;cursor:row-resize}.split:hover{background:#0e639c}
.run{display:flex;flex-direction:column;min-height:0;min-width:0;background:#111}
.run .bar a{margin-left:auto;color:#4fc1ff}
.stage{position:relative;flex:1;min-height:0;overflow:hidden;background:#09090b}
/* the app as it is at the size of the whole window (Julian), scaled down whole into the pane and centred in it */
iframe{border:0;position:absolute;left:0;top:0;width:1440px;height:900px;transform-origin:0 0;background:#09090b}
.empty{padding:20px;color:#888}
</style></head><body>
<div class="app">
  <div class="side"><h2>Fișiere schimbate</h2><div class="it" id="it"></div><div id="tree"></div></div>
  <div class="main" id="main">
    <div class="code"><div class="bar"><span class="p" id="path"></span><span class="sum" id="sum"></span><button id="all">Tot fișierul</button></div><div class="scroll"><table id="tbl"></table></div></div>
    <div class="split" id="split"></div>
    <div class="run"><div class="bar"><span class="sum">Aplicația reală, cu modificările din această iterație</span><a href="#" id="sep">deschide separat ↗</a></div><div class="stage" id="stage"><iframe id="appf" srcdoc="__APP__"></iframe></div></div>
  </div>
</div>
<script>
const D = __DATA__;
document.getElementById('it').textContent = D.title;
let cur = 0, whole = false;
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function tree() {
  const root = {};
  D.files.forEach((f, i) => { let n = root; const parts = f.path.split('/'); parts.slice(0,-1).forEach(p => n = (n[p] = n[p] || {})); n[parts.at(-1)] = i; });
  const t = document.getElementById('tree'); t.innerHTML = '';
  const walk = (n, depth) => Object.keys(n).sort((a,b) => (typeof n[a] === 'number') - (typeof n[b] === 'number') || a.localeCompare(b)).forEach(k => {
    const v = n[k], r = document.createElement('div');
    r.style.paddingLeft = (10 + depth * 14) + 'px';
    if (typeof v === 'number') {
      const f = D.files[v];
      r.className = 'row f ' + f.status + (v === cur ? ' sel' : '');
      r.innerHTML = '<span class="nm">' + esc(k) + '</span><span class="st">' + f.status + '</span><button class="cp" title="Copiază fișierul">⧉</button>';
      r.onclick = e => { if (e.target.classList.contains('cp')) { navigator.clipboard.writeText(f.full.filter(x => x[0] !== 'd').map(x => x[3]).join('\\n')); e.target.textContent = '✓'; setTimeout(() => e.target.textContent = '⧉', 900); return; } cur = v; render(); };
      t.appendChild(r);
    } else { r.className = 'row dir'; r.textContent = '▾ ' + k; t.appendChild(r); walk(v, depth + 1); }
  });
  walk(root, 0);
}
function render() {
  tree();
  const f = D.files[cur];
  if (!f) { document.getElementById('tbl').innerHTML = '<tr><td class="empty">Nimic schimbat.</td></tr>'; return; }
  document.getElementById('path').textContent = f.path;
  const add = f.full.filter(r => r[0] === 'a').length, del = f.full.filter(r => r[0] === 'd').length;
  document.getElementById('sum').textContent = '+' + add + '  −' + del;
  document.getElementById('all').classList.toggle('on', whole);
  const rows = whole ? f.full : f.diff;
  document.getElementById('tbl').innerHTML = rows.map(r => r[0] === 'h'
    ? '<tr class="h"><td colspan="4">' + esc(r[3]) + '</td></tr>'
    : '<tr class="' + r[0] + '"><td class="n">' + (r[1] ?? '') + '</td><td class="n">' + (r[2] ?? '') + '</td><td class="s">' + (r[0] === 'a' ? '+' : r[0] === 'd' ? '−' : ' ') + '</td><td>' + esc(r[3]) + '</td></tr>').join('');
}
document.getElementById('all').onclick = () => { whole = !whole; render(); };
document.getElementById('sep').onclick = e => { e.preventDefault(); window.open(URL.createObjectURL(new Blob([document.getElementById('appf').srcdoc], { type: 'text/html' }))); };
const main = document.getElementById('main');
// The app whole in its pane: scaled to fit (and centred), again whenever the pane changes size
const stage = document.getElementById('stage'), appf = document.getElementById('appf');
const fitApp = () => {
  const W = stage.clientWidth, H = stage.clientHeight;
  if (!W || !H) return;
  // (the window's size; at least a desktop's, so the app keeps its desktop layout)
  const lw = Math.max(1280, innerWidth), lh = Math.max(720, innerHeight);
  const k = Math.min(W / lw, H / lh);
  appf.style.width = lw + 'px'; appf.style.height = lh + 'px';
  appf.style.transform = 'translate(' + (W - lw * k) / 2 + 'px,' + (H - lh * k) / 2 + 'px) scale(' + k + ')';
};
addEventListener('resize', fitApp);
new ResizeObserver(fitApp).observe(stage); fitApp();
document.getElementById('split').onpointerdown = e => {
  const r = main.getBoundingClientRect(); const fr = document.getElementById('appf'); fr.style.pointerEvents = 'none';
  const mv = ev => main.style.setProperty('--top', Math.min(90, Math.max(10, (ev.clientY - r.top) / r.height * 100)) + '%');
  const up = () => { fr.style.pointerEvents = ''; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
};
render();
</script></body></html>
"""
page = page.replace('__DATA__', data).replace('__APP__', appsrc)
open(out, 'w').write(page)
print(len(files), 'files', len(page) // 1024, 'KB')
