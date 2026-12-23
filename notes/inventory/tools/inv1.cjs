// every lesson of a subject, Learn and Show me, fast voice: nothing over anything, pictures whole, lines visible, all pages reached
const pp=require('/opt/npm-tools/node_modules/puppeteer-core'); const W=ms=>new Promise(r=>setTimeout(r,ms));
const [,,list,size='384x760']=process.argv, port=process.env.PORT||'3311'; const [vw,vh]=size.split('x').map(Number),mob=vw<1000;
const LESF='/home/claude/inv/les_'+(process.env.OUT||'')+'.txt', LES=process.env.LES?process.env.LES.split(',').map(Number):require('fs').existsSync(LESF)?require('fs').readFileSync(LESF,'utf8').trim().split(',').map(Number):null, PARTS=(process.env.PARTS||'learn,show').split(','), SPD=+(process.env.SPD||30);
(async()=>{ const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--touch-events=enabled']});
 for(const it of list.split(',')){ const [op,g]=it.split(':'); const ctx=await b.createBrowserContext(),p=await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',op,e.message.slice(0,200)));
  await p.emulate({viewport:{width:vw,height:vh,deviceScaleFactor:+(process.env.DPR||1),isMobile:mob,hasTouch:mob},userAgent:mob?'Mozilla/5.0 (Linux; Android 15; SM-S948U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'});
  await p.evaluateOnNewDocument((g,spd)=>{ try{delete Navigator.prototype.gpu}catch{} localStorage.setItem('math-explorer-voice','1');localStorage.setItem('math-explorer-voice-only','0'); sessionStorage.setItem('mx-grade',g);
   const voice={name:'Google US English',lang:'en-US',localService:true,default:true,voiceURI:'x'}; let cur=null,q=[],paused=false; class U{constructor(t){this.text=t;}} window.SpeechSynthesisUtterance=U; window.__spoken=[];
   const run=()=>{ if(cur||!q.length)return; const u=cur=q.shift(); __spoken.push(u.text); const ws=[...u.text.matchAll(/\S+/g)]; let i=0; u.onstart?.({}); const step=()=>{ if(cur!==u)return; if(paused){setTimeout(step,30);return} if(i<ws.length){u.onboundary?.({name:'word',charIndex:ws[i].index}); i++; setTimeout(step,spd)} else {cur=null; u.onend?.({}); run();} }; step(); };
   const S={getVoices:()=>[voice],speak:u=>{q.push(u);run()},cancel:()=>{const u=cur;cur=null;q=[]; if(u)setTimeout(()=>u.onend?.({}),0)},pause:()=>{paused=true},resume:()=>{paused=false},get speaking(){return !!cur},get paused(){return paused},pending:false,addEventListener(){},removeEventListener(){}}; Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true}); window.__cur=()=>cur?.text??null; window.__paused=()=>paused;
  },g,SPD);
  await p.goto(`http://localhost:${port}/explorer?op=${op}&grade=${g}`,{waitUntil:'domcontentloaded'}); await W(2500); if(mob)await p.touchscreen.tap(3,vh-150); else await p.mouse.click(3,vh-5);
  const click=async(sel,txt)=>{for(let i=0;i<25;i++){const ok=await p.evaluate((sel,txt)=>{const e=[...document.querySelectorAll(sel)].find(e=>(!txt||new RegExp(txt,'i').test(e.textContent))&&e.getBoundingClientRect().width); if(!e)return false; e.click(); return true},sel,txt); if(ok)return true; await W(200)} console.log('no',sel,txt)};
  await click('[role="switch"][aria-label*="mode"] button, [role="switch"][aria-label*="mode"] span','^Lessons$'); await W(1500); const n=await p.evaluate(()=>document.querySelectorAll('[data-lesson-card][role=button]').length); let ok=0,bad=0;
  for(let li=0;li<n;li++){ if(LES&&!LES.includes(li+1))continue; for(const part of PARTS){
   await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/Back to Lessons/i.test(b.textContent))?.click()); await W(500); await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/^yes$/i.test(b.textContent.trim()))?.click()); await W(900);
   const has=await p.evaluate((li,part)=>{const c=document.querySelectorAll('[data-lesson-card][role=button]')[li]; const e=c?.querySelector(`[data-lesson-go="${part}"]`); e?.click(); return !!e},li,part); if(!has)continue;
   const meas=()=>p.evaluate(()=>{ const q=s=>document.querySelector(s), pic=q('[data-lesson-pic]'); if(!pic)return {no:!q('[data-lesson-intro]')};
     const o=[], R=pic.getBoundingClientRect(), d=q('[data-voice-dock]')?.getBoundingClientRect(), area=pic.closest('.steps-scroll').getBoundingClientRect(), over=(a,b,m=3)=>a.left<b.right-m&&a.right>b.left+m&&a.top<b.bottom-m&&a.bottom>b.top+m;
     if(d&&over(R,d))o.push('box over figure'); if(R.bottom>area.bottom+2)o.push('figure cut by the area'); if(R.top<area.top-2)o.push('figure above the area');
     const inner=pic.firstElementChild?.firstElementChild; const c=inner?inner.getBoundingClientRect():R;
     if(c.left<R.left-2||c.right>R.right+2||c.top<R.top-2||c.bottom>R.bottom+2)o.push('picture past its box');
     const stuck=pic.hasAttribute('data-stick-fig');
     const ls=[...document.querySelectorAll('[data-work-line]')].filter(l=>+getComputedStyle(l).opacity>0.5), l=ls.at(-1); if(l){const r=l.getBoundingClientRect(); if(d&&over(r,d))o.push('box over last line'); if(stuck&&r.top<R.bottom-3)o.push('last line under figure'); if(r.right>area.right+2||r.left<area.left-2)o.push('line too wide'); if(r.bottom>area.bottom+2)o.push('last line below the area')}
     if(document.documentElement.scrollWidth>innerWidth+1)o.push('page wider than screen');
     const nx=q('[data-lesson-next-page]')?.getBoundingClientRect(); if(nx){ if(d&&over(nx,d))o.push('box over Next'); if(nx.bottom>area.bottom+2)o.push('Next below the area'); }
     const T=[...pic.querySelectorAll('svg text')].filter(t=>t.textContent.trim()&&+getComputedStyle(t).opacity>0.3&&getComputedStyle(t).fill!=='transparent').map(t=>[t.textContent.trim(),t.getBoundingClientRect(),t]).filter(([,r])=>r.width);
     T.forEach(([a,r],i)=>T.slice(i+1).forEach(([b,q2])=>{if(over(r,q2,2))o.push('words on words: '+a.slice(0,12)+' × '+b.slice(0,12))}));
     let minF=99, halo=0; T.forEach(([,r,t])=>{const cs=getComputedStyle(t), fs=parseFloat(cs.fontSize)||0, m=t.getScreenCTM(), k=m?Math.hypot(m.a,m.b):1, px=fs*k; if(px>1)minF=Math.min(minF,px); const sw=parseFloat(cs.strokeWidth)||0; if(cs.stroke!=='none'&&fs&&sw/fs>=0.3)halo++;});
     const strokes=[...pic.querySelectorAll('svg line, svg path, svg polyline, svg polygon, svg circle, svg rect')].map(e=>{const cs=getComputedStyle(e); if(cs.stroke==='none'||+cs.opacity<0.2)return 0; const m=e.getScreenCTM(); const k=m?Math.hypot(m.a,m.b):1; return (parseFloat(cs.strokeWidth)||0)*k}).filter(x=>x>0).sort((a,b)=>a-b);
     const dots=(q('[aria-label^="Picture "]')?.getAttribute('aria-label').match(/\d+/g)||[1,1]).map(Number), nb=q('[data-lesson-next-page]'), say=q('[data-voice-dock] [data-say-text]')?.textContent?.trim()??'';
     return {o,pg:dots[0],of:dots[1],fin:nb&&!nb.disabled&&/hint/i.test(nb.className),say,cur:window.__cur(),spokenN:window.__spoken.length,
      room:[R.width,R.height].map(Math.round),drawn:[c.width,c.height].map(Math.round),area:[area.width,area.height].map(Math.round),minF:minF===99?null:+minF.toFixed(1),halo,
      strokeMed:strokes.length?+strokes[strokes.length>>1].toFixed(2):null,strokeMax:strokes.length?+strokes.at(-1).toFixed(2):null}});
   const seen=new Map(); let end=0,max=0; const pages={}; const t0=Date.now();
   // (step by step: each page measured once its picture has come in, then Next)
   let gone=0; for(let k=0;k<60;k++){ const s0=await meas(); if(s0.o)break; if(s0.no&&++gone>12)break; await W(250); }
   await p.evaluate(()=>{const t=document.querySelector('[role="switch"][aria-label^="Autoplay"]'); if(t)t.click();}); await W(400);
   let guard=0;
   while(guard++<30&&Date.now()-t0<(+process.env.TL||60000)){
    await W(+(process.env.SETTLE||2300)); const s=await meas(); if(process.env.DBG)console.log(JSON.stringify(s).slice(0,300)); if(!s.o)break; max=s.of;
    pages[s.pg]={room:s.room,drawn:s.drawn,area:s.area,minF:s.minF,halo:s.halo,strokeMed:s.strokeMed,strokeMax:s.strokeMax};
    for(const x of s.o)seen.set(s.pg+': '+x,3);
    if(process.env.SHOT&&(s.pg===1||s.pg===s.of))await p.screenshot({path:`/home/claude/inv/shot_${op}_${size}_${li+1}_${part}_${s.pg}.jpg`,type:'jpeg',quality:65});
    if(s.pg>=s.of){end=1;break}
    const moved=await p.evaluate(()=>{const b=document.querySelector('[data-lesson-next-page]'); if(!b||b.disabled)return false; b.click(); return true}); if(!moved){await W(800);} }
   if(!max){continue}
   const iss=[...seen].filter(([,c])=>c>=3).map(([x])=>x); if(!end)iss.push('END NOT REACHED');
   const out={size,op,g,les:li+1,part,pages:max,iss,m:pages};
   require('fs').appendFileSync('/home/claude/inv/'+(process.env.OUT||'les')+'.jsonl',JSON.stringify(out)+'\n');
   if(iss.length)bad++; else ok++;
  }}
  console.log(size,op,'ok',ok,'bad',bad); await ctx.close(); }
 await b.close(); process.exit(0)})();
