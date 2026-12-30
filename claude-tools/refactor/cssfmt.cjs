// node claude-tools/refactor/cssfmt.cjs <file.css>  (from the project's root): one rule a line, nothing else changed; says no if the rules are not the same afterwards
const fs=require('fs'),path=require('path');const pn=path.resolve('node_modules/.pnpm'),pd=fs.existsSync(pn)?fs.readdirSync(pn).filter(x=>/^postcss@8/.test(x)).sort().pop():null;const postcss=require(pd?path.join(pn,pd,'node_modules/postcss'):path.resolve('node_modules/postcss'));
const f=process.argv[2],src=fs.readFileSync(f,'utf8'),ast=postcss.parse(src);
const flat=n=>n.type==='decl'?`${n.prop}:${n.raws.value?.raw??n.value}${n.important?'!':''}`:n.type==='comment'?`/*${n.text.replace(/\s+/g,' ')}*/`:n.type==='rule'?`${(n.raws.selector?.raw??n.selector).replace(/\s+/g,' ')}{${n.nodes.map(flat).join(';')}}`:n.type==='atrule'?`@${n.name} ${n.params.replace(/\s+/g,' ')}{${(n.nodes??[]).map(flat).join(';')}}`:n.nodes.map(flat).join('\n');
const head=n=>n.type==='rule'?(n.raws.selector?.raw??n.selector).replace(/\s*\n\s*/g,' '):`@${n.name} ${n.raws.params?.raw??n.params}`;
const d=n=>`${n.prop}: ${(n.raws.value?.raw??n.value).trim()}${n.important?' !important':''};`;
const out=(n,ind)=>{const p='  '.repeat(ind);
 if(n.type==='decl')return p+d(n);
 if(n.type==='comment')return p+n.toString();
 if(!n.nodes)return p+n.toString()+';';
 if(n.nodes.every(c=>c.type==='decl')){const one=`${p}${head(n)} { ${n.nodes.map(d).join(' ')} }`;return n.source.start.line!==n.source.end.line&&one.length>400?`${p}${head(n)} {\n${n.nodes.map(c=>p+'  '+d(c)).join('\n')}\n${p}}`:one;}
 // the first things of a group (its own declarations) stay on the line of its name
 const own=[];let i=0;while(i<n.nodes.length&&n.nodes[i].type==='decl')own.push(d(n.nodes[i++]));
 return `${p}${head(n)} {${own.length?' '+own.join(' '):''}\n${n.nodes.slice(i).map(c=>out(c,ind+1)).join('\n')}\n${p}}`;};
let s='';ast.nodes.forEach((n,i)=>{s+=(i&&/\n\s*\n/.test(n.raws.before)?'\n':'')+out(n,0)+'\n'});
if(flat(postcss.parse(s))!==flat(ast)){console.log('NOT THE SAME',f);process.exit(1)}
fs.writeFileSync(f,s);console.log('same',f,src.split('\n').length,'->',s.split('\n').length,'longest',Math.max(...s.split('\n').map(l=>l.length)));
