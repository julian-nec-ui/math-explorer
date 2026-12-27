// node dropImports.cjs — takes out of the import lines the names nobody uses any more in that file (only imports, only what tsc reports)
const ts = require(process.cwd() + '/node_modules/typescript'), fs = require('fs'), path = require('path');
const cfg = ts.parseJsonConfigFileContent(ts.readConfigFile('tsconfig.json', ts.sys.readFile).config, ts.sys, process.cwd()), prog = ts.createProgram(cfg.fileNames, { ...cfg.options, incremental: false, noEmit: true });
let n = 0; for (const src of prog.getSourceFiles()) { if (!/\/(components|app|lib)\//.test(src.fileName) || /node_modules/.test(src.fileName)) continue;
  const bad = prog.getSemanticDiagnostics(src).filter(d => d.code === 6133 || d.code === 6192 || d.code === 6198); if (!bad.length) continue; const cut = [];
  for (const i of src.statements.filter(ts.isImportDeclaration)) { const c = i.importClause; if (!c) continue; const hit = x => bad.some(d => d.start >= x.getStart() && d.start < x.end && d.start + d.length <= x.end + 1);
    if (bad.some(d => d.start === i.getStart() && d.length >= i.end - i.getStart() - 1)) { cut.push([i.getStart(), i.end + 1]); n++; continue; }
    const e = c.namedBindings?.elements; if (!e) continue; const keep = e.filter(x => !hit(x)); if (keep.length === e.length) continue; n += e.length - keep.length;
    if (!keep.length && !c.name) { cut.push([i.getStart(), i.end + 1]); continue; }
    if (!keep.length) { cut.push([c.name.end, c.namedBindings.end]); continue; }
    cut.push([e[0].getStart(), e[e.length - 1].end, keep.map(x => x.getText()).join(', ')]); }
  if (!cut.length) continue; let t = src.text; for (const [a, b, r = ''] of cut.sort((p, q) => q[0] - p[0])) t = t.slice(0, a) + r + t.slice(b); fs.writeFileSync(src.fileName, t); console.log(path.relative(process.cwd(), src.fileName)); }
console.log(n, 'names taken out');
