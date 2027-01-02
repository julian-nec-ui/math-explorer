// shared: a page on a subject, in Custom's workshop
const pp=require('/opt/npm-tools/node_modules/puppeteer-core');const W=ms=>new Promise(r=>setTimeout(r,ms*(+process.env.SLOW||1)));const PORT=process.env.PORT||3210;
const NEG=/^(addition|subtraction|multiplication|division)$/;
exports.W=W;exports.launch=()=>pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
exports.open=async(b,OP,s,{G=process.env.G||'7',pre,voice}={})=>{const [w,h]=s.split('x').map(Number),t=w<1200,p=await b.newPage();p.on('pageerror',e=>console.log('PERR',OP,s,e.message.slice(0,300)));p.on('console',m=>m.type()==='error'&&!/404|favicon|ERR_TUNNEL/.test(m.text())&&console.log('CERR',OP,s,m.text().slice(0,300)));
await p.emulate({viewport:{width:w,height:h,deviceScaleFactor:+(process.env.DPR||1),isMobile:t,hasTouch:t},userAgent:'Mozilla/5.0 Chrome/130'});
await p.evaluateOnNewDocument((G,T)=>{sessionStorage.setItem('mx-grade',G);if(T)sessionStorage.setItem('mx-topic',T);localStorage.setItem('math-explorer-voice','0')},G,NEG.test(OP)?(G==='7'?'negatives':'decimals'):'');if(pre)await p.evaluateOnNewDocument(pre.f,...pre.a);if(voice)await p.evaluateOnNewDocument(voice.f,voice.spd);
await p.goto(`http://localhost:${PORT}/explorer?op=${OP}&grade=${G}${NEG.test(OP)?`&topic=${G==='7'?'negatives':'decimals'}`:''}`,{waitUntil:'domcontentloaded'});
for(let i=0;i<40;i++){await W(250);if(await p.evaluate(()=>[...document.querySelectorAll('[aria-label*="mode (switch"]')].some(e=>e.getBoundingClientRect().width>0)))break}await W(900);
for(let t=0;t<5&&await p.evaluate(()=>document.querySelectorAll('.rail .stop').length<5);t++){const r=await p.evaluate(()=>{const q=[...document.querySelectorAll('[aria-label*="mode (switch"]')].map(e=>e.getBoundingClientRect()).find(q=>q.width>0);return[q.x,q.y+q.height/2,q.width]});await p.mouse.click(r[0]+r[2]*.85,r[1]);await W(2200)}
await p.evaluate(()=>document.querySelectorAll('.rail .stop')[4].click());await W(2600);return p};
exports.shop=async p=>{for(let i=0;i<20;i++){const ok=await p.evaluate(()=>{const e=document.querySelector('.dk.live [data-make]');e?.click();return !!e});if(ok)break;await W(300)}await W(1500)};
exports.tab=(p,t)=>p.evaluate(t=>[...document.querySelectorAll('.cs .mxp')].find(b=>b.innerText.trim().startsWith(t)&&!b.closest('.is-off'))?.click(),t);
exports.side=(p,n)=>p.evaluate(n=>document.querySelectorAll('.cs-pan:not(.is-off) .cs-pen .mxp')[n]?.click(),n);
// keys: "3|4|19": | = the next box
exports.type=async(p,k)=>{const boxes=['a','b','d','e'];let i=0;await p.evaluate(()=>document.querySelector('.cs-eq [data-drop="a"]')?.click());for(const d of k){if(d==='|'){i++;await p.evaluate(x=>document.querySelector(`.cs-eq [data-drop="${x}"]`)?.click(),boxes[i]);await W(40);continue}await p.evaluate(d=>document.querySelector(`.cs-tray:not(.is-off) [data-tile='d:${d}'], .cs-tray:not(.is-off) [data-tile='c:${d}']`)?.click(),d);await W(40)}};
