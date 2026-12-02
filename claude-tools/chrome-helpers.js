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

// ---------------------------------------------------------------------------------------------------------------
// (Julian, 2 Dec 2026, it. 288) OVERLAP / VISIBILITY AUDIT — run it before reporting ANY change that shows, moves or
// animates something (balloons, captions, menus, bars, dialogs, hands, frames…). It lists, for the window `W` (Julian's
// tab or a test iframe's contentWindow):
//   - every floating thing (balloon, tour bar, menu, caption pill, dialog) that covers a control, a digit cell, a sign,
//     another floating thing, or the tour's lit area (the "hole") — with the size of the overlap in px;
//   - every floating thing that is off the screen, cut by its edge, or under the tour bar.
// It is a sampler: call it at the moments that matter (each stop of the tour, each step of an animation, the end
// state), or use mxAuditFor(W, ms) to sample every 150 ms and collect the distinct findings. An empty list = clean.
// Covering something dimmed outside the tour's hole may be acceptable — but say so, don't skip it.
function mxOverlaps(W = window) {
  const D = W.document, vw = W.innerWidth, vh = W.innerHeight;
  const opacity = e => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) o *= +W.getComputedStyle(n).opacity; return o; };
  // (the part of an element really on view: cut by every box above it that clips — e.g. a long menu's far items)
  const vrect = e => { const r0 = e.getBoundingClientRect(); let l = r0.left, t = r0.top, rr = r0.right, b = r0.bottom; for (let n = e.parentElement; n && n !== D.body; n = n.parentElement) { const s = W.getComputedStyle(n); if (/(auto|scroll|hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) { const c = n.getBoundingClientRect(); l = Math.max(l, c.left); t = Math.max(t, c.top); rr = Math.min(rr, c.right); b = Math.min(b, c.bottom); } } return { left: l, top: t, right: rr, bottom: b, width: Math.max(0, rr - l), height: Math.max(0, b - t) }; };
  const vis = e => { const s = W.getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || e.getAttribute('aria-hidden') === 'true') return false; const r = vrect(e); return r.width > 1 && r.height > 1 && opacity(e) > 0.1; };
  const name = e => (e.getAttribute('aria-label') || e.getAttribute('role') || e.dataset.variant || e.tagName.toLowerCase()) + (e.textContent ? ` "${e.textContent.trim().slice(0, 18)}"` : '');
  const bar = D.querySelector('[role="group"][aria-label="How to use"]');
  const floats = [...D.querySelectorAll('[data-panel] > div.absolute.z-40 > [role="status"], [role="group"][aria-label="How to use"], [role="menu"], [aria-live="polite"].rounded-full, [role="dialog"], [role="alertdialog"]')].filter(vis);
  const things = [...D.querySelectorAll('button, [role="switch"], [role="spinbutton"], [data-variant], [data-op-icon], [data-opline], [data-drum-real]')].filter(vis);
  const hole = [...D.querySelectorAll('[data-panel] > div.pointer-events-none.rounded-xl.border-2')].find(vis);
  const cut = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 2 && h > 2 ? `${Math.round(w)}×${Math.round(h)}` : null; };
  const out = [];
  for (const f of floats) {
    const a = f.getBoundingClientRect();
    if (a.left < -1 || a.top < -1 || a.right > vw + 1 || a.bottom > vh + 1) out.push(`OFF-SCREEN ${name(f)} [${Math.round(a.left)},${Math.round(a.top)}–${Math.round(a.right)},${Math.round(a.bottom)}] in ${vw}×${vh}`);
    if (bar && f !== bar && !bar.contains(f)) { const c = cut(a, bar.getBoundingClientRect()); if (c) out.push(`UNDER TOUR BAR ${name(f)} (${c})`); }
    if (hole && !f.closest('[role="group"]')) { const c = cut(a, hole.getBoundingClientRect()); if (c) out.push(`COVERS LIT AREA ${name(f)} (${c})`); }
    for (const t of things) { if (f.contains(t) || t.contains(f)) continue; const c = cut(a, vrect(t)); if (c) out.push(`${name(f)} COVERS ${name(t)} (${c})`); }
    for (const g of floats) { if (g === f || f.contains(g) || g.contains(f) || g === bar) continue; const c = cut(a, vrect(g)); if (c) out.push(`${name(f)} OVER ${name(g)} (${c})`); }
  }
  return out;
}
// Samples mxOverlaps every 150 ms for `ms` and returns the distinct findings with the first time each was seen
async function mxAuditFor(W = window, ms = 20000) {
  const seen = new Map(), t0 = performance.now();
  while (performance.now() - t0 < ms) {
    for (const m of mxOverlaps(W)) if (!seen.has(m)) seen.set(m, Math.round(performance.now() - t0));
    await new Promise(r => setTimeout(r, 150));
  }
  return [...seen].map(([m, t]) => `${t}ms ${m}`);
}
