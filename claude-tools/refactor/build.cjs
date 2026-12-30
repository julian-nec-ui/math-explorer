// The whole app (every page but /flow) in ONE html file, from any copy of the source, without Next and without a server:
//   node build.cjs <root of the source> <out.html> [root of node_modules]
// Used to compare the app before and after a refactor step (see check.sh). next/* are small stand-ins; the pages are real.
const fs = require('fs'), path = require('path');
const [ROOT, OUT, NMR = ROOT] = process.argv.slice(2).map(p => path.resolve(p));
const NM = path.join(NMR, 'node_modules'), PN = path.join(NM, '.pnpm'), ts = require(path.join(NM, 'typescript'));
const pn = (re, sub) => !fs.existsSync(PN) ? path.join(NM, sub) : path.join(PN, fs.readdirSync(PN).filter(d => re.test(d)).sort().pop(), 'node_modules', sub);
const LIB = {
  'react': pn(/^react@/, 'react/cjs/react.production.js'), 'react/jsx-runtime': pn(/^react@/, 'react/cjs/react-jsx-runtime.production.js'),
  'react-dom': pn(/^react-dom@/, 'react-dom/cjs/react-dom.production.js'), 'react-dom/client': pn(/^react-dom@/, 'react-dom/cjs/react-dom-client.production.js'),
  'scheduler': pn(/^scheduler@/, 'scheduler/cjs/scheduler.production.js'),
};
const NAV = `var R=require('react'),subs=new Set();function ping(){subs.forEach(function(f){f()})}
var sub=function(f){subs.add(f);return function(){subs.delete(f)}};if(!window.__zzpop){window.__zzpop=1;window.addEventListener('popstate',ping)}
var go=function(m){return function(u){history[m](null,'',u);(window.__zzNav=window.__zzNav||[]).push(u);setTimeout(ping,0)}};
var router={push:go('pushState'),replace:go('replaceState'),prefetch:function(){},back:function(){history.back()},forward:function(){history.forward()},refresh:function(){}};
exports.useRouter=function(){return router};exports.usePathname=function(){return R.useSyncExternalStore(sub,function(){return location.pathname},function(){return '/'})};
exports.useSearchParams=function(){R.useSyncExternalStore(sub,function(){return location.search},function(){return ''});return new URLSearchParams(location.search)};`;
const STUB = {
  'next/navigation': NAV,
  'next/link': `var R=require('react'),N=require('next/navigation');exports.__esModule=true;exports.default=R.forwardRef(function(p,ref){var q=Object.assign({},p),r=N.useRouter();delete q.prefetch;delete q.replace;delete q.scroll;q.ref=ref;var c=p.onClick;q.onClick=function(e){if(c)c(e);if(!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&(!p.target||p.target==='_self')&&/^\\//.test(p.href)){e.preventDefault();r.push(p.href)}};return R.createElement('a',q)});`,
  'next/dynamic': `var R=require('react');exports.__esModule=true;exports.default=function(f){var L=R.lazy(function(){return f().then(function(m){return m.default?m:{default:m}})});return function(p){return R.createElement(R.Suspense,{fallback:null},R.createElement(L,p))}};`,
  'lib/api': `exports.api={get:function(){return Promise.reject(new Error('no api'))},post:function(){return Promise.reject(new Error('no api'))}};`,
};
const find = b => ['', '.tsx', '.ts', '/index.tsx', '/index.ts', '.js'].map(e => b + e).find(f => fs.existsSync(f) && fs.statSync(f).isFile());
const mods = {}, css = [], srcs = [];
const add = (id, code, res) => { const deps = {}; mods[id] = { code, deps }; for (const m of code.matchAll(/require\((["'])([^"']+)\1\)/g)) if (!deps[m[2]]) deps[m[2]] = res(m[2]); };
const pkg = r => { if (LIB[r]) { if (!mods[r]) add(r, fs.readFileSync(LIB[r], 'utf8'), pkg); return r; } if (STUB[r]) { if (!mods[r]) add(r, STUB[r], pkg); return r; }
  if (r === 'html-to-image' || r.startsWith(NM + '/html-to-image')) { const f = r === 'html-to-image' ? path.join(NM, 'html-to-image/lib/index.js') : r; if (!mods[f]) add(f, fs.readFileSync(f, 'utf8'), q => pkg(q.startsWith('.') ? find(path.join(path.dirname(f), q)) ?? path.join(path.dirname(f), q + '.js') : q)); return f; }
  throw new Error('package not handled: ' + r); };
const src = f => {
  const id = path.relative(ROOT, f).replace(/\.tsx?$/, ''); if (mods[id]) return id;
  if (STUB[id]) { add(id, STUB[id], pkg); return id; }
  const res = r => { if (!/^[./]|^@\//.test(r)) return pkg(r); const b = r.startsWith('@/') ? path.join(ROOT, r.slice(2)) : path.join(path.dirname(f), r), g = find(b); if (!g) throw new Error(f + ' needs ' + r);
    if (/\.css$/.test(g)) { if (!css.includes(g)) css.push(g); mods[g] = { code: '', deps: {} }; return g; }
    if (/\.webp$/.test(g)) { mods[g] = { code: `exports.__esModule=true;exports.default={src:"data:image/webp;base64,${fs.readFileSync(g).toString('base64')}",width:672,height:80}`, deps: {} }; return g; }
    if (/\.js$/.test(g)) { if (!mods[g]) add(g, fs.readFileSync(g, 'utf8'), pkg); return g; }
    return src(g); };
  const t = fs.readFileSync(f, 'utf8'); srcs.push(t);
  add(id, ts.transpileModule(t, { fileName: f, compilerOptions: { module: 1, target: 9, jsx: 4, esModuleInterop: true, isolatedModules: true } }).outputText, res);
  return id;
};
const pages = {}, walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'flow') walk(p); } else if (e.name === 'page.tsx') pages['/' + path.relative(path.join(ROOT, 'app'), d).split('/').filter(x => x && !/^\(/.test(x)).join('/')] = { id: src(p), site: /\(site\)/.test(d) }; });
walk(path.join(ROOT, 'app'));
const shell = src(find(path.join(ROOT, 'components/site/SiteShell'))), guard = src(find(path.join(ROOT, 'components/FrameGuard'))), hint = src(find(path.join(ROOT, 'components/explorer/PageScrollHint')));
const bundle = `(function(){var process={env:{NODE_ENV:'production'}};var defs={\n${Object.entries(mods).map(([i, m]) => `${JSON.stringify(i)}:[function(module,exports,require){${m.code}\n},${JSON.stringify(m.deps)}]`).join(',\n')}};
var cache={};function load(i){if(cache[i])return cache[i].exports;var d=defs[i];if(!d)throw new Error('no module '+i);var m={exports:{}};cache[i]=m;d[0].call(m.exports,m,m.exports,function(r){return load(d[1][r]||r)});return m.exports}
window.__zzload=load;var R=load('react'),N=load('next/navigation'),P=${JSON.stringify(pages)},S=load(${JSON.stringify(shell)}).SiteShell,h=R.createElement;
function App(){var p=N.usePathname(),g=P[p.replace(/(.)\\/$/,'$1')]||P['/'],C=h(load(g.id).default,{key:p});return h(R.Fragment,null,h(load(${JSON.stringify(guard)}).FrameGuard),g.site?h(S,null,C):C,h(load(${JSON.stringify(hint)}).PageScrollHint))}
load('react-dom/client').createRoot(document.getElementById('root')).render(h(App));})();`;
(async () => {
  const tw = require(pn(/^tailwindcss@/, 'tailwindcss/dist/lib.js')), TD = pn(/^tailwindcss@/, 'tailwindcss');
  const c = await tw.compile(fs.readFileSync(path.join(ROOT, 'app/globals.css'), 'utf8'), { base: '/', loadModule: async () => { throw new Error('no plugins') }, loadStylesheet: async i => { const f = i === 'tailwindcss' ? TD + '/index.css' : /^\.\/css\//.test(i) ? path.join(ROOT, 'app', i) : path.join(TD, i.replace(/^\.\//, '')); return { path: f, base: TD, content: fs.readFileSync(f, 'utf8') }; } });
  const cand = new Set(); srcs.forEach(t => t.split(/[\s"'`]+/).forEach(w => { if (w && w.length < 300) cand.add(w.replace(/^\$\{|\}$/g, '')); }));
  const style = c.build([...cand].sort()) + css.map(f => '\n' + fs.readFileSync(f, 'utf8')).join('');
  fs.writeFileSync(OUT, `<!DOCTYPE html><html lang="en" data-ownscroll=""><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Math Explorer</title><style>${style.replace(/<\/style/g, '')}</style></head><body class="antialiased"><div id="root" style="display:contents"></div><script>${bundle.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}</script></body></html>`);
  console.log('ok', Object.keys(mods).length, 'modules', Object.keys(pages).join(' '), (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB, css files', css.map(f => path.basename(f)).join(' '));
})();
