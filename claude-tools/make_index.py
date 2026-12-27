# (it. 956) notes/index.md: one line per iteration — number, title, files it names, where the full text is.
import re, glob, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
rows = []
for f in sorted(glob.glob('notes/history-*.md')) + ['NOTES-CLAUDE.md']:
    txt = open(f, encoding='utf8').read()
    if f == 'NOTES-CLAUDE.md': txt = txt[txt.index('## Journal'):]
    for e in re.split(r'(?m)^(?=### )', txt):
        m = re.match(r'### (?:Itera\S*\s*)?(\d{3,4})[^\n]*', e)
        if not m: continue
        title = re.sub(r'^### (?:Itera\S*\s*)?', '', e.split('\n')[0]).strip()
        files = list(dict.fromkeys(re.findall(r'[\w.-]+\.(?:tsx|ts|css)\b', e)))[:6]
        rows.append((int(m.group(1)), title, files, f))
rows.sort(key=lambda r: -r[0])
out = ['# Index of all iterations (newest first) — made by claude-tools/make_index.py; grep it, then open the file named', '']
out += [f"- {t} — {', '.join(fs) or '–'} — {f}" for n, t, fs, f in rows]
open('notes/index.md', 'w', encoding='utf8').write('\n'.join(out) + '\n')
print(len(rows))
