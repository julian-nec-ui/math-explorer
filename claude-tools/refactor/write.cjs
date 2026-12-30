// Write it, on the net's own clock: written, asked, answered, a wrong answer, the sheet, « ? »; the page and the paper (canvas) at every step. node write.cjs file out w h touch font
const {open}=require('./run2.cjs'),fs=require('fs'),crypto=require('crypto');const [file,out,w,h,touch,font,op='addition']=process.argv.slice(2);const md=x=>crypto.createHash('md5').update(x).digest('hex').slice(0,12);
const seg=(...p)=>{const o=[];for(let k=0;k+1<p.length;k++)for(let i=0;i<=10;i++)o.push([p[k][0]+(p[k+1][0]-p[k][0])*i/10,p[k][1]+(p[k+1][1]-p[k][1])*i/10]);return o};
const one=[seg([2,0],[0,100])],oneA=[seg([0,16],[46,0],[30,102])],plus=[seg([6,40],[62,60]),seg([44,18],[24,86])],minus=[seg([4,50],[60,52])],eq=[seg([0,40],[56,30]),seg([6,58],[50,66])],seven=[seg([0,4],[62,0],[24,104])],four=[seg([34,2],[0,66],[80,56]),seg([52,30],[62,112])];
const at=(l,x)=>l.map(s=>s.map(q=>[q[0]+x,q[1]]));
(async()=>{const o=await open(file,{w:+w,h:+h,touch:touch==='1',font:+font}),p=await o.page(op,op==='addition'?1:1),R=[];
await p.evaluate(async()=>{await ZZ.settle();await ZZ.go(3000)});
const go=ms=>p.evaluate(ms=>ZZ.go(ms),ms);
const see=async n=>{const r=await p.evaluate(()=>{let s='';for(const e of document.querySelectorAll('[data-write-board], [data-write-board] *')){const r=e.getBoundingClientRect(),c=getComputedStyle(e);s+=e.tagName+[r.x,r.y,r.width,r.height].map(v=>v.toFixed(2))+[...c].map(k=>c.getPropertyValue(k)).join(';')+'\n'}const b=document.querySelector('[data-write-board]');return{look:s,html:b?b.outerHTML:'none',cv:[...document.querySelectorAll('[data-write-board] canvas')].map(c=>c.toDataURL()).join('|'),n:b?b.querySelectorAll('*').length:0}});R.push([n,md(r.look),md(r.html),md(r.cv),r.n,md(await p.screenshot())])};
const click=async s=>{const ok=await p.evaluate(async s=>{const e=[...document.querySelectorAll(s)].find(e=>e.getClientRects().length);if(!e||e.disabled)return 'no '+s;e.click();await ZZ.flush();return 'ok'},s);if(ok!=='ok')R.push([ok])};
const draw=async S=>{const r=await p.evaluate(()=>{const b=document.querySelector('.wr-cv').getBoundingClientRect();return[b.left,b.top,b.width,b.height]});const k=Math.min((r[2]-30)/480,(r[3]-20)/125,1.6),ox=r[0]+12,oy=r[1]+8;for(const s of S){await p.mouse.move(ox+s[0][0]*k,oy+s[0][1]*k);await p.mouse.down();for(const q of s)await p.mouse.move(ox+q[0]*k,oy+q[1]*k);await p.mouse.up()}await go(400)};
const sign=op==='addition'?plus:minus;
await click('[data-write-key]');await go(1000);await see('open');await go(7000);await see('hello');
await draw([...at(four,0),...at(sign,96),...at(one,190),...at(eq,250)]);await see('wrote');await go(1800);await see('idle');
await click('[data-wr-star]');for(let i=0;i<14;i++){await go(700);await see('says'+i)}
await click('[data-wr-star]');await go(500);await see('next');
await draw([...at(four,0),...at(sign,96),...at(one,190),...at(eq,250),...at(seven,330)]);await see('wrong');await click('[data-wr-star]');for(let i=0;i<20;i++){await go(600);await see('judge'+i)}
await click('.wr-left button:first-child');await go(300);await see('undo');await click('.wr-left button:last-child');await go(300);await see('clear');
await draw([...at(four,0),...at(sign,96),...at(oneA,190),...at(eq,270)]);await click('[data-wr-star]');await go(900);await see('ask');await click('[data-wr-pencil]');await go(900);await see('sheet');
const s=await p.evaluate(()=>{const e=document.querySelector('.wr-sheet');if(!e)return null;const b=e.getBoundingClientRect();return[b.left,b.top,b.width,b.height]});if(s){await p.mouse.move(s[0]+s[2]/2,s[1]+s[3]*0.3);await p.mouse.down();for(let i=0;i<=10;i++)await p.mouse.move(s[0]+s[2]/2,s[1]+s[3]*(0.3+0.035*i));await p.mouse.up();await go(300);await see('inked');await click('.wr-ok')}
for(let i=0;i<8;i++){await go(700);await see('after'+i)}
await click('.wr-wipe');await click('[data-wr-star]');await go(300);await draw([...at(four,0),...at(sign,96)]);await click('.wr-chip');await go(900);await see('pick');await click('.wr-pick button:nth-child(3)');await go(500);await see('picked');
for(let q=1;q<5;q++){await click('[data-wr-help]');await go(200);if(q>1)await click('.wr-nav button:nth-child('+q+')');for(let i=0;i<9;i++){await go(1500);await see('show'+q+'-'+i)}await click('[data-wr-help]');await go(300)}
await click('.wr-x');await go(500);await see('closed');await click('[data-write-key]');await go(1200);await draw([...at(four,0),...at(sign,96),...at(one,190),...at(eq,250)]);await click('[data-wr-star]');await go(12000);await see('again');await click('.wr-why');await go(1500);await see('explains');R.push(['page',md(await p.evaluate(()=>ZZ.html()))]);
fs.writeFileSync(out,JSON.stringify(R));console.log(R.length,'moments',R.filter(r=>/^no/.test(r[0])).map(r=>r[0]).join(','));await o.b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
