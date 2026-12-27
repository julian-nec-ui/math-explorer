// node splitcss.cjs <file.css> <folder> name:firstLine … — cuts a css file in parts, in the same order (the order decides who wins). app/globals.css (Tailwind reads it) keeps
// its head and @imports the parts; any other file is gone, <folder>/index.ts imports the parts one after another — NOT by @import: a css file with @import goes through Tailwind,
// which would rewrite its rules. Refuses a cut inside a rule or a comment; the parts put together = the file, letter by letter
const fs = require('fs'), path = require('path'), [file, dir, ...cuts] = process.argv.slice(2), L = fs.readFileSync(file, 'utf8').split('\n'), TW = '@import "tailwindcss";';
const P = cuts.map(c => { const [n, a] = c.split(':'); return { n, a: +a }; }); let depth = 0, inc = false; const open = [];
L.forEach((l, k) => { open[k] = depth > 0 || inc; for (let j = 0; j < l.length;) { if (inc) { const e = l.indexOf('*/', j); if (e < 0) break; inc = false; j = e + 2; continue; } if (l.startsWith('/*', j)) { inc = true; j += 2; continue; } if (l[j] === '{') depth++; else if (l[j] === '}') depth--; j++; } });
for (const p of P) if (open[p.a - 1]) throw new Error(p.n + ': line ' + p.a + ' is inside a rule: ' + L[p.a - 1]);
const tw = L.includes(TW), head = L.slice(0, P[0].a - 1), parts = P.map((p, i) => L.slice(p.a - 1, i + 1 < P.length ? P[i + 1].a - 1 : L.length)); if (!tw && P[0].a !== 1) throw new Error('the first part begins at line 1');
if ([...head, ...parts.flat()].join('\n') !== L.join('\n')) throw new Error('not the same');
fs.mkdirSync(dir, { recursive: true }); parts.forEach((p, i) => fs.writeFileSync(path.join(dir, P[i].n + '.css'), p.join('\n').replace(/\n*$/, '\n')));
const why = 'by subject; the order decides who wins: a new file goes where its rules belong';
if (tw) { const r = './' + path.relative(path.dirname(file), dir); fs.writeFileSync(file, head.join('\n').trimEnd().replace(TW, `${TW}\n/* the app's rules, ${why} */\n${P.map(p => `@import "${r}/${p.n}.css";`).join('\n')}`) + '\n'); }
else { fs.writeFileSync(path.join(dir, 'index.ts'), `// ${path.basename(file)}, ${why}\n${P.map(p => `import './${p.n}.css';`).join('\n')}\n`); fs.unlinkSync(file); }
