// node cut.cjs <from> <to> "<first comment of the new file>" name name … — moves top-level things (with the comments over them) word for word
// into a new file (or to the end of one that exists), writes the imports on both sides, and keeps old addresses working (re-export) where somebody uses them.
// Nothing is rewritten. It refuses when the moved part would still need something that stays behind (move that too, or first).
const fs = require('fs'), path = require('path'), ts = require(process.cwd() + '/node_modules/typescript');
const [from, to, head, ...names] = process.argv.slice(2), want = new Set(names);
const parse = (f, t = fs.readFileSync(f, 'utf8')) => ts.createSourceFile(f, t, 99, true, f.endsWith('x') ? 4 : 3);
const src = parse(from), text = src.text, isType = s => ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s);
const bind = (n, out = []) => { if (ts.isIdentifier(n)) out.push(n.text); else n.elements?.forEach(e => e.name && bind(e.name, out)); return out; };
const namesOf = s => ts.isVariableStatement(s) ? s.declarationList.declarations.flatMap(d => bind(d.name)) : s.name && !ts.isImportDeclaration(s) ? [s.name.text] : [];
const exported = s => !!ts.getModifiers(s)?.some(m => m.kind === ts.SyntaxKind.ExportKeyword), st = [...src.statements];
const moved = st.filter(s => namesOf(s).some(n => want.has(n))), got = new Set(moved.flatMap(namesOf)); for (const n of want) if (!got.has(n)) throw new Error('not found: ' + n);
const uses = nodes => { const u = new Set(); const v = n => { if (ts.isIdentifier(n)) { const p = n.parent; if (!((ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isJsxAttribute(p) && p.name === n) || (ts.isPropertySignature(p) && p.name === n) || (ts.isQualifiedName(p) && p.right === n) || (ts.isBindingElement(p) && p.propertyName === n))) u.add(n.text); } ts.forEachChild(n, v); }; nodes.forEach(n => ts.forEachChild(n, v)); return u; };
const rest = st.filter(s => !moved.includes(s) && !ts.isImportDeclaration(s)), um = uses(moved), ur = uses(rest);
const back = rest.flatMap(s => namesOf(s).filter(n => um.has(n))); if (back.length) throw new Error('the moved part still needs: ' + [...new Set(back)].join(' '));
const rel = (a, b) => { let r = path.relative(path.dirname(a), b).replace(/\.tsx?$/, ''); return r.startsWith('.') ? r : './' + r; };
// the imports the moved part uses
const re = m => m.startsWith('.') ? rel(to, path.join(path.dirname(from), m)) : m, imps = [];
for (const i of st.filter(ts.isImportDeclaration)) { const c = i.importClause, m = re(i.moduleSpecifier.text); if (!c) continue; const parts = []; if (c.name && um.has(c.name.text)) parts.push(c.name.text); const nb = c.namedBindings;
  if (nb && ts.isNamespaceImport(nb) && um.has(nb.name.text)) parts.push(nb.getText()); if (nb?.elements) { const e = nb.elements.filter(x => um.has(x.name.text)).map(x => x.getText()); if (e.length) parts.push(`{ ${e.join(', ')} }`); }
  if (parts.length) imps.push(`import ${c.isTypeOnly ? 'type ' : ''}${parts.join(', ')} from '${m}';`); }
const endOf = s => { const nl = text.indexOf('\n', s.end); const tail = text.slice(s.end, nl < 0 ? text.length : nl); return /^\s*(\/\/.*)?$/.test(tail) ? (nl < 0 ? text.length : nl) : s.end; };
const startOf = s => { const k = st.indexOf(s); return k ? endOf(st[k - 1]) : s.getFullStart(); };
const body = moved.map((s, i) => { let t = text.slice(startOf(s), endOf(s)); if (!exported(s) && namesOf(s).some(n => ur.has(n))) { const a = s.getStart() - startOf(s); t = t.slice(0, a) + 'export ' + t.slice(a); } return (i && st.indexOf(s) === st.indexOf(moved[i - 1]) + 1 ? t : t.replace(/^\n+/, '\n\n')); }).join('').replace(/^\n+/, '');
const client = /^\s*["']use client["']/.test(text) ? '"use client";\n\n' : '';
if (fs.existsSync(to)) fs.writeFileSync(to, fs.readFileSync(to, 'utf8').replace(/\n*$/, '\n\n') + body + '\n'); else fs.writeFileSync(to, client + head.split('\n').map(l => '// ' + l).join('\n') + '\n' + imps.join('\n') + (imps.length ? '\n\n' : '\n') + body + '\n');
// the old file: what it still uses comes from the new one; what others take from it is passed on
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.tsx?$/.test(e.name) ? [d + '/' + e.name] : []);
const others = new Set(); for (const f of [...walk('components'), ...walk('app'), ...walk('lib')]) { if (path.resolve(f) === path.resolve(from) || path.resolve(f) === path.resolve(to)) continue; for (const s of parse(f).statements) { const m = s.moduleSpecifier?.text; if (!m) continue; const r = m.startsWith('@/') ? path.resolve(m.slice(2)) : path.resolve(path.dirname(f), m); if (r !== path.resolve(from).replace(/\.tsx?$/, '')) continue; (s.importClause?.namedBindings?.elements ?? s.exportClause?.elements ?? []).forEach(e => others.add((e.propertyName ?? e.name).text)); } }
const T = new Set(moved.filter(isType).flatMap(namesOf)), fmt = L => L.map(n => (T.has(n) ? 'type ' : '') + n).join(', '), here = [...got].filter(n => ur.has(n)), pass = [...got].filter(n => others.has(n));
let t = text; for (const s of [...moved].reverse()) t = t.slice(0, startOf(s)) + t.slice(endOf(s));
const lastImp = st.filter(ts.isImportDeclaration).pop(); let at = lastImp ? endOf(lastImp) : 0; const add = (here.length ? `\nimport { ${fmt(here)} } from '${rel(from, to)}';` : '') + (pass.length ? `\nexport { ${fmt(pass)} } from '${rel(from, to)}';` : '');
t = t.slice(0, at) + add + t.slice(at); fs.writeFileSync(from, t.replace(/\n{4,}/g, '\n\n\n'));
console.log(path.basename(from), src.text.split('\n').length, '→', t.split('\n').length, ' + ', path.basename(to), fs.readFileSync(to, 'utf8').split('\n').length, '| let/state moved:', moved.filter(s => ts.isVariableStatement(s) && (s.declarationList.flags & ts.NodeFlags.Let)).flatMap(namesOf).join(' ') || '–', '| passed on:', pass.join(' ') || '–');
