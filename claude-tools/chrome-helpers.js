// Helpers pasted into Julian's Chrome tab on http://localhost:3000 (javascript_tool) to test inside an iframe of a
// given size. The tab reloads when a file changes (HMR), so keep the sources in sessionStorage and re-eval them:
//   sessionStorage.openStepSrc = `<the openStep source below>`; window.openStep = eval(sessionStorage.openStepSrc);
// Every javascript_tool call must finish in < 45 s (split long runs; or start them in the background and read a
// window.LOG array later).

// openStep(W, H, level = 'Pro', step = true, dw = 600): loads the app in a W×H iframe, goes to Testing, picks the
// level, opens Show me how and (step = true) switches to Step by step. window.D = the iframe's document.
window.openStep = async (W, H, lvl = 'Pro', step = true, dw = 600) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  document.body.innerHTML = '<iframe id=f src="/" style="width:' + W + 'px;height:' + H + 'px;border:0"></iframe>';
  await w(4500);
  const d = document.getElementById('f').contentDocument; window.D = d;
  const b = d.querySelector('button[role=switch]'); const r = b.getBoundingClientRect();
  b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: r.right - 5, clientY: r.top + 5 }));
  await w(2500);
  [...d.querySelectorAll('[aria-label=Level] button')].find(x => x.textContent.startsWith(lvl)).click();
  await w(200);
  [...d.querySelectorAll('button')].find(x => x.textContent.trim() === 'Show me how').click();
  await w(800);
  if (step) {
    const sw = d.querySelector('[data-test-frame] button[role=switch]'); const sr = sw.getBoundingClientRect();
    sw.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: sr.right - 5, clientY: sr.top + 5 }));
    await w(dw);
  }
  return 'ovX ' + (d.documentElement.scrollWidth > W);
};

// check(W, H): the responsive check of Show me how (it. 196) — balloon + X inside the frame, no overlapping buttons,
// ? dialog on screen, switch inside, Running badge inside, no horizontal overflow. Returns "WxH: OK" or the problems.
// (A page scrolled up can give a false "X out": the X's top < 0.)
window.check = async (W, H) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  await openStep(W, H, 'Pro', false);
  const d = D; const fr = d.querySelector('[data-test-frame]'); const F = fr.getBoundingClientRect();
  await w(3800);
  const iss = [];
  const b = fr.querySelector('[role=status].absolute');
  if (!b) iss.push('no balloon'); else {
    const r = b.getBoundingClientRect(); const x = b.querySelector('button[aria-label=Close]').getBoundingClientRect();
    if (r.left < F.left - 1 || r.right > F.right + 1) iss.push('balloon out');
    if (x.right > F.right + 1 || x.top < 0) iss.push('X out');
  }
  const btns = [...fr.querySelectorAll('button')].filter(x => x.offsetParent && !x.closest('[role=status]') && x.getBoundingClientRect().width > 0);
  const R = btns.map(x => x.getBoundingClientRect());
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const a = R[i], c = R[j];
    if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) iss.push('overlap');
  }
  fr.querySelector('button[aria-label^=How]').click(); await w(500);
  const dg = d.querySelector('[role=dialog]').getBoundingClientRect(); if (dg.left < 0 || dg.right > W + 1) iss.push('dialog out');
  d.querySelector('[role=dialog] button[aria-label=Close]').click(); await w(300);
  const sw = d.querySelector('[data-test-frame] button[role=switch]'); const sr = sw.getBoundingClientRect();
  if (sr.right > F.right + 1) iss.push('switch out');
  sw.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: sr.right - 5, clientY: sr.top + 5 }));
  await w(1700);
  const bd = d.querySelector('.animate-run-badge');
  if (bd) { const r = bd.getBoundingClientRect(); if (r.left < F.left - 1 || r.right > F.right + 1) iss.push('badge out'); } else iss.push('no badge');
  if (d.documentElement.scrollWidth > W) iss.push('page overflowX');
  return W + 'x' + H + ': ' + (iss.length ? iss.join('; ') : 'OK');
};

// Freeze an animation to look at one frame: D.getAnimations().filter(a => a.animationName === 'demoIn')
//   .forEach(a => { a.pause(); a.currentTime = 200; }) — CSS transitions: a.constructor.name === 'CSSTransition'.
// Play / Pause button: its textContent is 'PausePlay…' (Steady) — find it with includes('Pause') && includes('Play').
// Test history: sessionStorage.savedHist = localStorage['math-explorer-test-history'] before, put back after.

// check2(W, H) (it. 203): check() plus the Play / explanation logic — before Play the explanation is hidden (its
// wrapper's opacity 0) and » is off; after Play it is shown (opacity 1) and inside the frame; » stays off on Autoplay.
window.check2 = async (W, H) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const base = await check(W, H); const iss = [];
  await openStep(W, H, 'Medium', false);
  const d = D; const fr = d.querySelector('[data-test-frame]');
  const wrp = d.querySelector('[data-demo-balloon]').parentElement;
  const op = () => +d.defaultView.getComputedStyle(wrp).opacity;
  if (op() !== 0) iss.push('text visible before Play');
  const pb = fr.querySelector('[data-demo-play]'); const n = fr.querySelector('button[aria-label="Next step"]');
  if (!n.disabled) iss.push('» on before Play');
  pb.click(); await w(1000);
  if (op() < 0.99) iss.push('text not shown after Play');
  const bal = d.querySelector('[data-demo-balloon]').getBoundingClientRect(); const F = fr.getBoundingClientRect();
  if (bal.left < F.left - 1 || bal.right > F.right + 1) iss.push('explanation out');
  if (!n.disabled) iss.push('» on in Autoplay');
  pb.click(); await w(300);
  if (d.documentElement.scrollWidth > W) iss.push('overflowX');
  return base + ' | ' + (iss.length ? iss.join('; ') : 'play/text OK');
};
// The Play button has data-demo-play. Run check2 on all 13 sizes of NOTES §3 after any Show me how change.

// check3(W, H) (it. 205): the write-mode test — Beginner, question 7 (1 digit with carry): types the units digit and
// the last carry; after 2.4 s the carry must have come down (the answer = a + b), Check on, the boxes and Check inside
// the frame, no buttons overlapping, no horizontal overflow. It does NOT press Check (the history stays clean), but
// save / restore the history anyway (sessionStorage.savedHist).
window.check3 = async (W, H) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  document.body.innerHTML = '<iframe id=f src="/" style="width:' + W + 'px;height:' + H + 'px;border:0"></iframe>';
  await w(4500);
  const d = document.getElementById('f').contentDocument; window.D = d;
  const b = d.querySelector('button[role=switch]'); const r = b.getBoundingClientRect();
  b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: r.right - 5, clientY: r.top + 5 }));
  await w(2500);
  [...d.querySelectorAll('[aria-label=Level] button')].find(x => x.textContent.startsWith('Beginner')).click(); await w(200);
  [...d.querySelectorAll('button')].find(x => x.textContent.trim() === 'Start test').click(); await w(1500);
  const fr = d.querySelector('[data-test-frame]'); const F = fr.getBoundingClientRect(); const iss = [];
  [...fr.querySelectorAll('button')].find(x => x.textContent.trim() === '7').click(); await w(300);
  const u = [...fr.querySelectorAll('input')].find(x => x.getAttribute('aria-label')?.endsWith('units'));
  const m = u.getAttribute('aria-label').match(/^([0-9]+) plus ([0-9]+)/); const a = +m[1], bb = +m[2];
  const set = (el, v) => { const s = Object.getOwnPropertyDescriptor(d.defaultView.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new d.defaultView.Event('input', { bubbles: true })); };
  const cells = [...fr.querySelectorAll('input[aria-label*="equals"]')]; const cs = [...fr.querySelectorAll('input[aria-label^="Carry into"]')];
  if (!cs.length) iss.push('no carry box');
  cells[0].focus(); set(cells[0], String((a + bb) % 10)); await w(150);
  if (cs.length) { cs[cs.length - 1].focus(); set(cs[cs.length - 1], '1'); }
  await w(2400);
  const got = cells.map(x => x.value).reverse().join(''); if (got !== String(a + bb)) iss.push('answer ' + got);
  const ck = [...fr.querySelectorAll('button')].find(x => x.textContent.trim() === 'Check'); if (ck.disabled) iss.push('Check off');
  for (const el of [...cells, ...cs, ck]) { const q = el.getBoundingClientRect(); if (q.left < F.left - 1 || q.right > F.right + 1) iss.push('out of frame'); }
  const R = [...fr.querySelectorAll('button')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect());
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const p = R[i], c = R[j]; if (p.left < c.right - 1 && c.left < p.right - 1 && p.top < c.bottom - 1 && c.top < p.bottom - 1) iss.push('overlap'); }
  if (d.documentElement.scrollWidth > W) iss.push('overflowX');
  return W + 'x' + H + ' test: ' + (iss.length ? [...new Set(iss)].join('; ') : 'OK (' + a + '+' + bb + '=' + got + ')');
};
// After a test run: location.reload() — the tab is Julian's own app; leave it on the app, not on a test iframe.
