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
    const sw = [...d.querySelectorAll('button[role=switch]')][1]; const sr = sw.getBoundingClientRect();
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
  const sw = [...d.querySelectorAll('button[role=switch]')][1]; const sr = sw.getBoundingClientRect();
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
