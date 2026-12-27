// node useShared.cjs <spec.json> — takes identical one-line helpers out of many files and imports them from one place.
// spec: [{ from: 'components/x.ts', name: 'gcd', line: '<regexp of the whole line>', files?: [..], as?: { "<name in the file>": … } , put?: '<line to leave instead>' }]
// Only a line that matches WHOLE is taken; anything else is left and reported.
const fs = require('fs'), path = require('path'), ts = require(process.cwd() + '/node_modules/typescript');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.tsx?$/.test(e.name) ? [d + '/' + e.name] : []);
const all = [...walk('components'), ...walk('lib')];
for (const s of JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))) {
  const re = new RegExp('^\\s*' + s.line + '$'), done = [];
  for (const f of s.files ?? all) { if (f === s.from) continue; let t = fs.readFileSync(f, 'utf8'); const L = t.split('\n'), at = L.findIndex(l => re.test(l)); if (at < 0) continue; if (L.filter(l => re.test(l)).length > 1) { console.log('  twice in', f); }
    const m = L[at].match(re), local = m[1], put = s.put ? L[at].match(/^\s*/)[0] + s.put.replace(/\$(\d)/g, (_, i) => m[i]) : null; L.splice(at, 1, ...(put === null ? [] : [put])); t = L.join('\n');
    const src = ts.createSourceFile(f, t, 99, true, f.endsWith('x') ? 4 : 3), imps = src.statements.filter(ts.isImportDeclaration);
    let to = path.relative(path.dirname(f), s.from).replace(/\.tsx?$/, ''); if (!to.startsWith('.')) to = './' + to; const nm = local && local !== s.name ? `${s.name} as ${local}` : s.name;
    const same = imps.find(i => i.moduleSpecifier.text === to && i.importClause?.namedBindings?.elements && !i.importClause.isTypeOnly);
    if (same) { const e = same.importClause.namedBindings.elements; if (!e.some(x => x.getText() === nm)) { const p = e.end; const tail = e.hasTrailingComma ? ` ${nm},` : `, ${nm}`; const q = e.hasTrailingComma ? p : e[e.length - 1].end; t = t.slice(0, q) + tail + t.slice(q); } }
    else { const at0 = src.statements[0].getStart(), p = imps.length ? imps[imps.length - 1].end : at0, l = `import { ${nm} } from '${to}';`; t = t.slice(0, p) + (imps.length ? '\n' + l : l + '\n\n') + t.slice(p); }
    fs.writeFileSync(f, t); done.push(path.basename(f)); }
  console.log(`${s.name}: ${done.length}  ${done.join(' ')}`);
}
