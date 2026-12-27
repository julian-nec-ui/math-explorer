// node lift.cjs <file> <component> <line of an effect or a const function in it> [new file] [name] ["first comment"] [ctx parameter's type name]
// Takes the body of an effect (or of a function) out of a component into a function of its own, word for word: whatever it used of the component
// comes in as one object with the same names (so the body does not change). Without [new file]: only says what it would need.
// Module `let`s it uses are reported: they must be passed by hand (a value would be read too early).
const ts = require(process.cwd() + '/node_modules/typescript'), fs = require('fs'), path = require('path');
const [file, comp, lineS, to, name, head, T = 'Ctx'] = process.argv.slice(2);
const cfg = ts.parseJsonConfigFileContent(ts.readConfigFile('tsconfig.json', ts.sys.readFile).config, ts.sys, process.cwd()), prog = ts.createProgram(cfg.fileNames, { ...cfg.options, incremental: false, noEmit: true }), ck = prog.getTypeChecker();
const src = prog.getSourceFile(path.resolve(file)), text = src.text, line = +lineS - 1;
const fn = src.statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === comp), stm = fn.body.statements.find(s => src.getLineAndCharacterOfPosition(s.getStart()).line === line);
if (!stm) throw new Error('no statement of ' + comp + ' starts on that line');
const eff = ts.isExpressionStatement(stm), init = eff ? stm.expression.arguments[0] : stm.declarationList.declarations[0].initializer, plain = !ts.isArrowFunction(init); // (plain: a piece drawn once — `const x = (<g>…</g>)`)
const arrow = init, body = plain ? (ts.isParenthesizedExpression(init) ? init.expression : init) : init.body;
const inComp = d => d.getSourceFile() === src && d.pos >= fn.pos && d.end <= fn.end, inBody = d => d.getSourceFile() === src && d.pos >= arrow.pos && d.end <= arrow.end;
const need = new Map(), mod = new Map(), imps = new Set(), lets = new Set();
const visit = n => { if (ts.isIdentifier(n)) { let s = ck.getSymbolAtLocation(n); if (n.parent && ts.isShorthandPropertyAssignment(n.parent)) s = ck.getShorthandAssignmentValueSymbol(n.parent); const d = s?.declarations?.[0];
    if (d && d.getSourceFile() === src && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n) && !(ts.isJsxAttribute(n.parent) && n.parent.name === n) && !(ts.isBindingElement(n.parent) && n.parent.propertyName === n)) {
      if (ts.isImportSpecifier(d) || ts.isImportClause(d) || ts.isNamespaceImport(d)) imps.add(n.text); else if (inBody(d)) { } else if (inComp(d)) { if (!need.has(n.text)) need.set(n.text, ck.typeToString(ck.getTypeOfSymbolAtLocation(s, n), undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope)); }
      else { mod.set(n.text, 1); const vd = d; if (ts.isVariableDeclaration(vd) && (vd.parent.flags & ts.NodeFlags.Let)) lets.add(n.text); } } } ts.forEachChild(n, visit); };
visit(body);
console.log('from the component:', [...need].map(([k, t]) => `${k}: ${t}`).join('; ')); console.log('of the file:', [...mod.keys()].join(' ') || '–', '| lets:', [...lets].join(' ') || '–');
if (!to) process.exit(0);
if (lets.size) throw new Error('module lets inside: ' + [...lets].join(' '));
const rel = (a, b) => { let r = path.relative(path.dirname(a), b).replace(/\.tsx?$/, ''); return r.startsWith('.') ? r : './' + r; };
const words = new Set([...need.values()].join(' ').match(/\b[A-Za-z_]\w*\b/g)); // (types the object's own types name)
const out = []; for (const i of src.statements.filter(ts.isImportDeclaration)) { const c = i.importClause, m = i.moduleSpecifier.text, e = (c?.namedBindings?.elements ?? []).filter(x => imps.has(x.name.text) || words.has(x.name.text)).map(x => x.getText()); const p = [...(c?.name && imps.has(c.name.text) ? [c.name.text] : []), ...(e.length ? [`{ ${e.join(', ')} }`] : [])]; if (p.length) out.push(`import ${p.join(', ')} from '${m.startsWith('.') ? rel(to, path.join(path.dirname(file), m)) : m}';`); }
const react = [...words].filter(w => ['Dispatch', 'SetStateAction', 'RefObject', 'ReactElement', 'ReactNode'].includes(w)); if (react.length) out.unshift(`import type { ${react.join(', ')} } from 'react';`);
const back = [...mod.keys(), ...[...words].filter(w => src.statements.some(s => (ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) && s.name.text === w))]; if (back.length) out.push(`import { ${[...new Set(back)].join(', ')} } from '${rel(to, file)}'; // TODO: move these out first`);
const params = eff || plain ? '' : arrow.parameters.map(p => p.getText()).join(', '), inner = ts.isBlock(body) ? text.slice(body.getStart() + 1, body.end - 1).replace(/^\n/, '').replace(/\s*$/, '') : plain ? `    return (\n      ${body.getText()}\n    );` : `    return ${body.getText()};`;
const cut2 = inner.split('\n').map(l => l.replace(/^  /, '')).join('\n');
fs.writeFileSync(to, `"use client";\n\n${head.split('\n').map(l => '// ' + l).join('\n')}\n${out.join('\n')}\n\nexport type ${T} = {\n${[...need].map(([k, t]) => `  ${k}: ${t};`).join('\n')}\n};\n\nexport ${arrow.modifiers?.length ? 'async ' : ''}function ${name}({ ${[...need.keys()].join(', ')} }: ${T}${params ? ', ' + params : ''}) {\n${cut2}\n}\n`);
const call = `${name}({ ${[...need.keys()].join(', ')} }${eff || plain ? '' : arrow.parameters.length ? ', ' + arrow.parameters.map(p => p.name.getText()).join(', ') : ''})`;
const t2 = text.slice(0, body.getStart()) + call + text.slice(body.end); const last = src.statements.filter(ts.isImportDeclaration).pop(); fs.writeFileSync(file, t2.slice(0, last.end) + `\nimport { ${name} } from '${rel(file, to)}';` + t2.slice(last.end));
fs.writeFileSync(to, fs.readFileSync(to, 'utf8').replace(/\n *\/\/ [^\n]*\n *\/\/ eslint-disable-next-line react-hooks\/exhaustive-deps\n\}\n$/, '\n}\n').replace(/\n *\/\/ eslint-disable-next-line react-hooks\/exhaustive-deps\n\}\n$/, '\n}\n')); // (the note for the effect's own list stays with nobody: see the call)
console.log(path.basename(file), text.split('\n').length, '→', t2.split('\n').length, '+', path.basename(to), cut2.split('\n').length);
