const ts=require(process.cwd()+'/node_modules/typescript'),fs=require('fs'),cp=require('child_process'),crypto=require('crypto');
const files=cp.execSync("git ls-files app components lib server | grep -E '\\.tsx?$'").toString().trim().split('\n');
const fns=[],toks={};
const kinds=ts.SyntaxKind;
for(const f of files){const src=fs.readFileSync(f,'utf8');const sf=ts.createSourceFile(f,src,ts.ScriptTarget.Latest,true,f.endsWith('x')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 const line=p=>sf.getLineAndCharacterOfPosition(p).line+1;
 const norm=(n,ren)=>{const m=new Map();let o='';let c=0;const v=x=>{if(x.getChildCount(sf)===0){let t=x.getText(sf);if(!t)return;if(ren&&x.kind===kinds.Identifier){if(!m.has(t))m.set(t,'$'+m.size);t=m.get(t)}o+=t+' ';c++}else x.getChildren(sf).forEach(v)};v(n);return [o,c]};
 const visit=(n,depth,owner)=>{let name=null,body=null;
  if(ts.isFunctionDeclaration(n)&&n.name&&n.body){name=n.name.text;body=n}
  else if(ts.isVariableDeclaration(n)&&n.initializer&&ts.isIdentifier(n.name)){let i=n.initializer;if(ts.isCallExpression(i)&&i.arguments[0])i=i.arguments[0];if(ts.isArrowFunction(i)||ts.isFunctionExpression(i)){name=n.name.text;body=i}}
  if(name){const [a,c]=norm(body,false);const [b]=norm(body,true);let hooks=0,cnt=0;const w=x=>{if(ts.isCallExpression(x)&&/^use[A-Z]/.test(x.expression.getText(sf)))hooks++;cnt++;ts.forEachChild(x,w)};w(body);
   fns.push({f,name,line:line(body.getStart(sf)),lines:line(body.end)-line(body.getStart(sf))+1,bytes:body.end-body.getStart(sf),tok:c,hooks,top:depth===0,owner,h:crypto.createHash('md5').update(a).digest('hex'),hr:crypto.createHash('md5').update(b).digest('hex')});
   ts.forEachChild(n,x=>visit(x,depth+1,name));return}
  ts.forEachChild(n,x=>visit(x,depth,owner))};
 visit(sf,0,null);
}
fs.writeFileSync('/tmp/an/fns.json',JSON.stringify(fns));
console.log('functions',fns.length);
console.log('\nBIGGEST');fns.sort((a,b)=>b.bytes-a.bytes).slice(0,40).forEach(x=>console.log(String(x.lines).padStart(5),String(Math.round(x.bytes/1024)).padStart(4)+'KB','hooks '+String(x.hooks).padStart(3),x.f+':'+x.line,x.name));
const dup=(key,min)=>{const g={};fns.filter(x=>x.tok>=min).forEach(x=>(g[x[key]]??=[]).push(x));return Object.values(g).filter(a=>new Set(a.map(x=>x.f)).size>1).sort((a,b)=>b[0].tok*(b.length-1)-a[0].tok*(a.length-1))};
console.log('\nEXACT DUPLICATES (across files)');dup('h',18).forEach(a=>console.log(a[0].tok+'t x'+a.length,a.map(x=>x.name+'@'+x.f.replace('components/','')+':'+x.line).join('  ')));
const ex=new Set(dup('h',18).flat().map(x=>x.hr));
console.log('\nSAME WITH OTHER NAMES');dup('hr',30).filter(a=>!ex.has(a[0].hr)).slice(0,40).forEach(a=>console.log(a[0].tok+'t x'+a.length,a.map(x=>x.name+'@'+x.f.replace('components/','')+':'+x.line).join('  ')));
