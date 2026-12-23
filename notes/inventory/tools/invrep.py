#!/usr/bin/env python3
# Inventory report: reads inv/*.jsonl (lessons: tabP, tabL, lap, desk, phone; Explain: exp*) and writes inv/report/index.html
import json, glob, os, statistics as st, html, collections

D = '/home/claude/inv'
OUT = D + '/report'
os.makedirs(OUT, exist_ok=True)
NAMES = {'addition': 'Addition', 'subtraction': 'Subtraction', 'multiplication': 'Multiplication', 'division': 'Division', 'fractions': 'Fractions',
         'probability': 'Probability', 'lines': 'Slope & Lines', 'placevalue': 'Place Value', 'moneytime': 'Money & Time', 'equalfrac': 'Equal Fractions',
         'tenths': 'Tenths & Hundredths', 'ratios': 'Ratios', 'proportions': 'Proportions', 'pythagoras': 'Pythagoras', 'functions': 'Functions',
         'equations': 'Equations', 'systems': 'Systems', 'volume': 'Volume', 'areas': 'Areas of Solids', 'intervals': 'Intervals', 'unions': 'Union & Intersection',
         'inequal': 'Inequalities'}
ORDER = list(NAMES)
SIZES = [('tabP', 'Tabletă în picioare 768×1024'), ('tabL', 'Tabletă culcată 1024×768'), ('lap', 'Laptop 1366×768'), ('desk', 'Desktop 1920×1080'), ('big', 'Monitor 27″ 2560×1440'), ('phone', 'Telefon 390×844 (doar privit)')]


def load(name):
    rows = []
    for f in glob.glob(f'{D}/{name}.jsonl'):
        for l in open(f):
            try: rows.append(json.loads(l))
            except Exception: pass
    return rows


GHOST={'share','gap','whole','circles','side','top','bottom','sides','tip','square','triangle','between','dot','bracket','rectangle','slice','base','nothing','together'}
def ghost(i):
    if 'words on words: ' not in i: return False
    a,b=i.split('words on words: ',1)[1].split(' × ',1)
    return a.strip() in GHOST or b.strip() in GHOST


def kind(i):
    i = i.split(': ', 1)[-1] if ': ' in i and i.split(': ', 1)[0].isdigit() else i
    for k in ['words on words', 'page left while speaking', 'said nothing', 'END NOT REACHED', 'picture past its box', 'figure cut', 'box over', 'line too wide', 'last line', 'Next below', 'page wider', 'figure above']:
        if i.startswith(k) or k in i: return k
    return i[:40]


SEV = {'END NOT REACHED': 3, 'said nothing': 3, 'page left while speaking': 3, 'page wider': 3, 'figure cut': 2, 'picture past its box': 2, 'line too wide': 2,
       'box over': 2, 'words on words': 2, 'last line': 1, 'Next below': 1, 'figure above': 1}
RO = {'END NOT REACHED': 'lecția nu ajunge la capăt', 'said nothing': 'o pagină trece fără să fie spusă', 'page left while speaking': 'pagina se schimbă înainte să se termine propoziția',
      'page wider': 'pagina mai lată decât ecranul', 'figure cut': 'figura tăiată de marginea ferestrei', 'picture past its box': 'desenul iese din cadrul lui',
      'line too wide': 'un rând de calcul iese din fereastră', 'box over': 'cutia vocii acoperă ceva', 'words on words': 'cuvinte suprapuse pe figură',
      'last line': 'ultimul rând ascuns sub figură', 'Next below': 'Next sub marginea ferestrei', 'figure above': 'figura urcată peste margine'}


def fill(rows):
    """median: drawn width / area width, drawn height / area height, drawn area / room area"""
    fw, fh, fr, mf, halo, sm = [], [], [], [], 0, []
    for r in rows:
        for m in r['m'].values():
            if not m: continue
            (dw, dh), (rw, rh), (aw, ah) = m['drawn'], m['room'], m['area']
            if aw and ah: fw.append(dw / aw); fh.append(dh / ah)
            if rw and rh: fr.append(min(1, dw * dh / (rw * rh)))
            if m.get('minF'): mf.append(m['minF'])
            halo += m.get('halo') or 0
            if m.get('strokeMed'): sm.append(m['strokeMed'])
    med = lambda a: round(st.median(a) * 100) if a else None
    return med(fw), med(fh), med(fr), (min(mf) if mf else None), halo, (round(st.median(sm), 1) if sm else None)


def cell(v, lo, hi, pct=True):
    if v is None: return '<td class="n">–</td>'
    c = 'bad' if v < lo else 'mid' if v < hi else 'ok'
    return f'<td class="{c}">{v}{"%" if pct else ""}</td>'


parts = []
summary = collections.Counter()
sev_list = []
for key, label in SIZES:
    rows = load(key)
    if not rows: continue
    by = collections.defaultdict(list)
    for r in rows: by[r['op']].append(r)
    t = [f'<h2>{label}</h2><table><thead><tr><th>Subiect</th><th>Lecții</th><th>Figura / lățime</th><th>Figura / înălțime</th><th>Figura / cadrul ei</th><th>Litera cea mai mică</th><th>Linii (px)</th><th>Probleme</th></tr></thead><tbody>']
    for op in ORDER:
        rs = by.get(op)
        if not rs: continue
        fw, fh, fr, mf, halo, sm = fill(rs)
        iss = collections.Counter()
        for r in rs:
            for i in r['iss']:
                if ghost(i): continue
                k = kind(i); iss[k] += 1; summary[k] += 1
                sev_list.append((SEV.get(k, 1), label, NAMES[op], r['les'], r['part'], i))
        txt = '; '.join(f'{RO.get(k, k)} ×{n}' for k, n in iss.most_common()) or '—'
        t.append(f'<tr><td>{NAMES[op]}</td><td>{len(set((r["les"], r["part"]) for r in rs))}</td>{cell(fw, 45, 65)}{cell(fh, 30, 45)}{cell(fr, 35, 60)}{cell(mf, 11, 13, False)}<td>{sm if sm else "–"}</td><td class="iss">{html.escape(txt)}</td></tr>')
    t.append('</tbody></table>')
    parts.append(''.join(t))

ex = load('exp*')
if ex:
    t = ['<h2>Learning, Explain to Me (vocea și animația)</h2><table><thead><tr><th>Subiect</th><th>Ecran</th><th>Tab</th><th>Până la capăt</th><th>Secunde</th><th>Propoziții tăiate</th><th>Afișate dar nespuse</th><th>Figura ieșită de pe ecran</th><th>Bagheta ascunsă</th></tr></thead><tbody>']
    for r in sorted(ex, key=lambda r: (ORDER.index(r['op']) if r['op'] in ORDER else 99, r['size'], r['tab'])):
        na = r['shown'] == 0
        bad = (not r['end'] and not na) or r['cuts'] or r['silent']
        if not r['end'] and not na: sev_list.append((3, r['size'], NAMES.get(r['op'], r['op']), 'Explain', r['tab'], 'Explain nu ajunge la Done'))
        for c in r['cuts']: sev_list.append((3, r['size'], NAMES.get(r['op'], r['op']), 'Explain', r['tab'], 'propoziție tăiată: ' + c))
        for c in r['silent']: sev_list.append((2, r['size'], NAMES.get(r['op'], r['op']), 'Explain', r['tab'], 'afișată dar nespusă: ' + c))
        t.append(f'<tr class="{"badrow" if bad else ""}"><td>{NAMES.get(r["op"], r["op"])}</td><td>{r["size"]}</td><td>{r["tab"] + 1}</td><td>{"da" if r["end"] else ("— (balonul vechi, nemăsurat)" if na else "NU")}</td><td>{r["secs"]}</td><td class="iss">{html.escape("; ".join(r["cuts"])) or "—"}</td><td class="iss">{html.escape("; ".join(r["silent"])) or "—"}</td><td>{r["out"]}</td><td class="iss">{html.escape("; ".join(r["hidden"])) or "—"}</td></tr>')
    t.append('</tbody></table>')
    parts.append(''.join(t))

sev_list.sort(key=lambda x: (-x[0], x[2]))
top = ''.join(f'<li><b>{"grav" if s == 3 else "mediu" if s == 2 else "mic"}</b> · {html.escape(str(sz))} · {html.escape(str(n))} · lecția {l} {p} · {html.escape(RO.get(kind(i), i) if s else i)} <span class="raw">{html.escape(i)}</span></li>' for s, sz, n, l, p, i in sev_list[:400])
page = f'''<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Inventar ferestre de explicație</title>
<meta name="claude:search" content="Raportul inventarului unei aplicații de matematică pentru copii: pentru fiecare subiect și fiecare ecran, cât din fereastră folosește figura lecției, cât de mici sunt literele și ce probleme apar la voce și animație. Tabele colorate verde, galben, roșu și o listă de probleme ordonată după gravitate.">
<style>
:root{{color-scheme:dark;--bg:#0d1117;--ink:#e6edf3;--mut:#9aa7b4}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 Inter,system-ui,sans-serif}}
main{{max-width:1240px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;line-height:1.1;margin:0 0 8px}}h2{{font-size:20px;margin:30px 0 8px}}p{{color:var(--mut);max-width:75ch}}
.scroll{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;font-size:13.5px}}th,td{{border-bottom:1px solid #253040;padding:6px 8px;text-align:left;vertical-align:top}}th{{color:var(--mut);font-weight:600}}
td.ok{{color:#86efac}}td.mid{{color:#fde68a}}td.bad{{color:#fca5a5;font-weight:700}}td.n{{color:#556}}td.iss{{color:#cbd5e1;font-size:12.5px}}tr.badrow td:first-child{{color:#fca5a5}}
li{{margin:3px 0}}.gal{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:12px}}figure{{margin:0}}figure img{{width:100%;height:auto;border-radius:8px;border:1px solid #253040}}figcaption{{font-size:12px;color:var(--mut)}}.raw{{color:#64748b;font-size:12px}}.legend span{{display:inline-block;margin-right:14px}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important;transition:none!important}}}}
</style></head><body><main>
<h1>Inventar: ferestrele de explicație</h1>
<p>Fiecare lecție (Learn, Show me), fiecare pagină, măsurată pe ecranele de mai jos, cu vocea simulată cuvânt cu cuvânt. „Figura / lățime” = cât din lățimea ferestrei de lecție ocupă desenul; „Figura / cadrul ei” = cât din cadrul rezervat desenului e folosit. Nimic nu a fost schimbat încă.</p>
<p class="legend"><span style="color:#86efac">verde: bine</span><span style="color:#fde68a">galben: se poate mai mare</span><span style="color:#fca5a5">roșu: prea mic sau problemă</span></p>
{open(D+'/summary.html').read()}
<h2>Imagini (lecția 2, ultima pagină)</h2><div class="gal">{''.join(f'<figure><img loading="lazy" src="{p}" alt="{p}"><figcaption>{p[4:-4]}</figcaption></figure>' for p in open(D+'/report/imgs.txt').read().split())}</div>
<h2>Toate problemele, după gravitate</h2><ol>{top or '<li>niciuna</li>'}</ol>
<div class="scroll">{''.join(parts)}</div>
</main></body></html>'''
open(OUT + '/index.html', 'w').write(page)
print('rows', {k: len(load(k)) for k, _ in SIZES}, 'explain', len(ex), 'issues', sum(summary.values()))
