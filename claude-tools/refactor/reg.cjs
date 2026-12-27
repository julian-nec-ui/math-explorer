// runs the app's TS/TSX in node: compiled in memory, '@/' resolved, css ignored, Math.random and the clock fixed
const root=process.env.ROOT||process.cwd();const ts=require(root+'/node_modules/typescript'),fs=require('fs'),path=require('path'),Module=require('module');
const o=Module._resolveFilename;Module._resolveFilename=function(r,p,...a){if(r.startsWith('@/'))r=path.join(root,r.slice(2));if(/^[./]/.test(r)){const b=path.isAbsolute(r)?r:path.join(path.dirname(p.filename),r);for(const e of ['','.ts','.tsx','/index.ts','/index.tsx']){const f=b+e;if(fs.existsSync(f)&&fs.statSync(f).isFile())return f}}return o.call(this,r,p,...a)};
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:1,target:9,jsx:4,esModuleInterop:true}}).outputText,f);
require.extensions['.css']=()=>{};
let s=1;const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};Math.random=rnd;global.seed=n=>{s=n|0};
const T0=1.7e12;Date.now=()=>T0;performance.now=()=>0;
