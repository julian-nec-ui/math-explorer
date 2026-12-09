// math-explorer — layout / behaviour checks for Claude (it. 330). Not part of the app.
// Load in Julian's Chrome tab (http://localhost:3000) with javascript_tool: paste this file's text and run it once per
// page load (location.reload() forgets it). Every check opens the app in a test iframe #tf of a given size, so Julian's
// own page is untouched. Long jobs: start with `.then(r => window.R = r)` and poll — a call over 45 s freezes CDP.
// Before tests: save Julian's storage with T.save(); after: T.restore() (voice, test history, lessons progress).
// SIZES: the 9 screens every change is checked on.
(() => {
  const T = (window.T = {});
  T.SIZES = [[495, 1100], [536, 1160], [917, 516], [1160, 536], [1280, 800], [1280, 900], [1056, 1408], [1456, 828], [1920, 1080]];
  T.PHONES = [[495, 1100], [536, 1160], [917, 516]];
  const sleep = (T.sleep = ms => new Promise(r => setTimeout(r, ms)));
  // ——— storage ———
  const KEYS = ['math-explorer-voice', 'math-explorer-voice-only', 'math-explorer-test-history', 'math-explorer-prob-history', 'math-explorer-prob-unfinished', 'math-explorer-lessons', 'math-explorer-step-help-seen'];
  T.save = () => { if (!sessionStorage.mxSaved) { sessionStorage.mxSaved = JSON.stringify(Object.fromEntries(KEYS.map(k => [k, localStorage.getItem(k)]))); } return 'saved'; };
  T.restore = () => {
    document.querySelector('#tf')?.remove();
    const s = JSON.parse(sessionStorage.mxSaved || '{}');
    for (const k of KEYS) { if (!(k in s)) continue; if (s[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, s[k]); }
    localStorage.removeItem('math-explorer-test-unfinished');
    delete sessionStorage.mxSaved;
    return 'restored';
  };
  // ——— the iframe ———
  T.open = async (w, h, page = '/explorer') => {
    // (it. 500) a real phone / tablet has a 16px root font, Julian's Chrome 22px. Media queries use the BROWSER's font
    // (setting the page's own font doesn't change them), so a 16px device of w×h CSS px is the same layout as a
    // w·22/16 × h·22/16 window here: T.root16 = true opens that (phones and the upright iPad: w < 1000 or h < 500)
    const k = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
    if (T.root16 && (w < 1000 || h < 500)) { w = Math.round(w * k); h = Math.round(h * k); }
    document.querySelector('#tf')?.remove();
    const f = document.createElement('iframe'); f.id = 'tf'; f.src = page + '?t=' + Date.now(); // (it. 516: the app is at /explorer; '/' is the start page)
    f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;border:0;z-index:99999;background:#000`;
    document.body.appendChild(f);
    await new Promise(r => (f.onload = r)); await sleep(2500);
    T.D = f.contentDocument; T.W = f.contentWindow;
    // (it. 500) T.root16: see T.open's start — the viewport is scaled, not the font
    return f;
  };
  const D = () => T.D, W = () => T.W;
  const R = (T.R = e => e.getBoundingClientRect());
  T.rect = e => { const r = R(e); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); };
  T.ov = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  T.btn = re => [...D().querySelectorAll('button')].find(b => re.test(b.textContent.trim()) && R(b).width > 0);
  // in view: inside the window and every scrolling box around it
  T.inView = el => {
    const r = R(el), vh = W().innerHeight, vw = W().innerWidth; let top = 0, bottom = vh;
    for (let sc = el.parentElement; sc; sc = sc.parentElement) { const cs = getComputedStyle(sc); if (/auto|scroll|hidden/.test(cs.overflowY) && sc.scrollHeight > sc.clientHeight + 2) { const s = R(sc); top = Math.max(top, s.top); bottom = Math.min(bottom, s.bottom); } }
    return r.top >= top - 1 && r.bottom <= bottom + 1 && r.left >= -1 && r.right <= vw + 1;
  };
  // ——— the mode switch (a real click on its third: .click() alone moves to the NEXT part) ———
  T.mode = async (m, wait = 2100) => {
    const fx = { learning: 0.16, lessons: 0.5, testing: 0.84 }[m];
    const sw = D().querySelector('[role=switch][aria-label*="mode"]'); const r = R(sw);
    sw.dispatchEvent(new (W().MouseEvent)('click', { bubbles: true, clientX: r.left + r.width * fx, clientY: r.top + r.height / 2, detail: 1 }));
    await sleep(wait);
  };
  T.tab = async (op, wait = 1800) => { const b = D().querySelector(`nav[aria-label=Operations] button[data-op=${op}]`); if (b.getAttribute('aria-pressed') !== 'true') { b.click(); await sleep(wait); } };
  // ——— snap: where the page's main boxes are (for the reference table in NOTES §L) ———
  T.snap = () => {
    const q = s => D().querySelector(s);
    const out = {};
    for (const [k, s] of [['frame', '[data-test-frame]'], ['switch', '[role=switch][aria-label*="mode"]'], ['tabs', 'nav[aria-label=Operations]'], ['title', 'h1']]) { const e = q(s); if (e) out[k] = T.rect(e); }
    const fr = q('[data-test-frame]');
    const bad = [];
    if (fr) for (const k of ['switch', 'tabs', 'title']) { const e = q({ switch: '[role=switch][aria-label*="mode"]', tabs: 'nav[aria-label=Operations]', title: 'h1' }[k]); if (e && T.ov(R(fr), R(e))) bad.push('frame/' + k); }
    if (T.ov(R(q('nav[aria-label=Operations]')), R(q('[role=switch][aria-label*="mode"]')))) bad.push('switch/tabs');
    out.bad = bad.join(' ') || 'ok';
    out.docH = D().documentElement.scrollHeight; out.docW = D().documentElement.scrollWidth;
    return out;
  };
  // frames of Lessons and Testing for every operation (must be the SAME place and size)
  T.frames = async (w, h, ops = ['addition', 'subtraction', 'multiplication', 'division', 'fractions']) => {
    await T.open(w, h); const out = [];
    for (const op of ops) {
      await T.tab(op); await T.mode('testing'); const t = T.snap(); await T.mode('learning'); await T.mode('lessons'); const l = T.snap(); await T.mode('learning');
      out.push(`${op.slice(0, 4)} T ${t.frame} ${t.bad} | L ${l.frame} ${l.bad}${t.frame === l.frame ? ' SAME' : ' DIFF'}`);
    }
    return `${w}x${h}\n` + out.join('\n');
  };
  // the frame's animation when the operation changes (translate px / opacity every 170ms)
  T.anim = async (w, h) => {
    await T.open(w, h); const out = []; const fr = () => D().querySelector('[data-test-frame]');
    const sample = async label => { const rs = []; for (let k = 0; k < 4; k++) { await sleep(170); const f = fr(); if (!f) { rs.push('none'); continue; } const cs = getComputedStyle(f); rs.push(Math.round(parseFloat(cs.translate) || 0) + '/' + (+cs.opacity).toFixed(2)); } out.push(label + ': ' + rs.join(' ')); await sleep(900); };
    await T.mode('lessons', 30); await sample('enter lessons');
    await T.tab('subtraction', 0); await sample('→sub'); await T.tab('addition', 0); await sample('→add');
    await T.mode('testing', 30); await sample('enter testing'); await T.tab('division', 0); await sample('→div');
    return `${w}x${h}\n` + out.join('\n') + `\nscrollW ${D().documentElement.scrollWidth}`;
  };
  // ——— lessons ———
  T.lessonsOf = async op => { await T.mode('lessons'); if (op && op !== 'addition') await T.tab(op); };
  // Learn pages + Show me balloon of one lesson (id: a1…a10, s1…s8)
  T.lesson = async (w, h, id) => {
    await T.open(w, h); await T.lessonsOf({ s: 'subtraction', m: 'multiplication', d: 'division', f: 'fractions' }[id[0]] ?? 'addition');
    const card = D().querySelector(`[data-lesson-card=${id}]`); card.scrollIntoView({ block: 'nearest' }); card.click(); await sleep(1300);
    const out = [];
    for (let p = 0; p < 9; p++) {
      await sleep(1100);
      const bal = D().querySelector('[data-lesson-balloon]'), nx = D().querySelector('[data-lesson-next-page]'), pv = D().querySelector('[data-lesson-prev]'), pic = D().querySelector('[data-lesson-pic]');
      if (!bal) break;
      const bad = [];
      if (!T.inView(bal)) bad.push('balloon out'); if (!T.inView(nx)) bad.push('next out');
      if (T.ov(R(bal), R(nx)) || T.ov(R(bal), R(pv)) || T.ov(R(pic), R(bal))) bad.push('overlap');
      if (pic.scrollWidth > pic.clientWidth + 2) bad.push(`pic too wide ${pic.scrollWidth}>${pic.clientWidth}`);
      out.push('p' + p + (bad.length ? ' ' + bad.join(';') : ' ok'));
      if (/Show me/i.test(nx.textContent)) { nx.click(); break; }
      if (/lesson|All/i.test(nx.textContent)) break;
      nx.click();
    }
    await sleep(2600);
    const play = D().querySelector('[data-demo-play]');
    if (play) {
      play.click();
      for (let k = 0; k < 7; k++) { await sleep(2600); const b = D().querySelector('[data-demo-balloon]'), sg = D().querySelector('[data-demo-signed]'); if (b && !T.inView(b)) out.push('demo balloon out s' + k); if (sg && b && T.ov(R(sg), R(b))) out.push('signed over balloon'); }
    }
    return `${w}x${h} ${id}: ` + out.join(' | ');
  };
  // Try it solved by itself, one wrong answer on purpose at the start; checks at every step
  T.solve = async (w, h, id) => {
    await T.open(w, h); await T.lessonsOf({ s: 'subtraction', m: 'multiplication', d: 'division', f: 'fractions' }[id[0]] ?? 'addition');
    const c = D().querySelector(`[data-lesson-card=${id}]`); c.scrollIntoView({ block: 'nearest' }); c.click(); await sleep(1000);
    [...D().querySelectorAll('[data-lesson-tab]')].find(b => b.dataset.lessonTab === 'Try it').click(); await sleep(1200);
    const bad = new Set(); let steps = 0, wrongDone = false;
    for (let n = 0; n < 70; n++) {
      await sleep(600);
      const kp = D().querySelector('[data-try-keypad],[data-try-choices]'), bal = D().querySelector('[data-try-balloon]'), nxt = D().querySelector('[data-try-next]'), fin = D().querySelector('[data-try-on]'), board = D().querySelector('[data-try-board]');
      if (bal && !T.inView(bal)) bad.add('balloon out'); if (board && bal && T.ov(R(board), R(bal))) bad.add('board over balloon');
      if (board && board.parentElement.scrollWidth > board.parentElement.clientWidth + 2) bad.add('board too wide');
      if (fin) { if (!T.inView(fin)) bad.add('finish out'); return `${w}x${h} ${id}: steps=${steps} ${[...bad].join(';') || 'ok'}`; }
      if (nxt) { if (!T.inView(nxt)) bad.add('next out'); nxt.click(); continue; }
      if (!kp) continue;
      if (!T.inView(kp)) bad.add('keys out'); if (T.ov(R(kp), R(bal))) bad.add('keys over balloon');
      const e = +kp.dataset.expect, bs = [...kp.querySelectorAll('button')], right = kp.hasAttribute('data-try-choices') ? bs[e] : bs.find(b => b.textContent === String(e));
      if (!wrongDone) { wrongDone = true; bs.find(b => b !== right).click(); await sleep(700); if (!/Not quite/.test(D().querySelector('[data-try-balloon]').textContent)) bad.add('no wrong msg'); }
      right.click(); steps++;
    }
    return `${w}x${h} ${id}: TIMEOUT steps=${steps} ${[...bad].join(';')}`;
  };
  // How to use in Lessons, stop by stop (Next pressed after each check)
  T.tour = async (w, h, op = 'addition') => {
    await T.open(w, h); await T.lessonsOf(op); T.btn(/How to use/i).click();
    const out = []; let last = '', n = 0;
    for (let k = 0; k < 120 && n < 10; k++) {
      await sleep(400);
      const t = D().querySelector('[data-say-text]'), txt = t ? t.textContent.slice(0, 22) : '';
      if (!txt || txt === last) continue;
      last = txt; n++; await sleep(2600);
      const r = R(t.closest('[role=status]') || t), bar = D().querySelector('[role=group][aria-label="How to use"]'), br = bar && R(bar);
      const bad = [];
      if (r.top < 0 || r.bottom > W().innerHeight || r.left < 0 || r.right > W().innerWidth) bad.push('balloon off');
      if (br && T.ov(r, br)) bad.push('under bar');
      out.push(n + (bad.length ? ' !' + bad.join(';') : ' ok'));
      if (n < 10) [...bar.querySelectorAll('button')].find(b => /Next/i.test(b.textContent))?.click();
    }
    await sleep(1500); [...(D().querySelector('[role=group][aria-label="How to use"]')?.querySelectorAll('button') ?? [])].find(b => /Next|Done|Finish/i.test(b.textContent))?.click(); await sleep(2500);
    return `${w}x${h} tour: ${out.join(' ')} end: list=${!!D().querySelector('[data-lesson-card]')}`;
  };
  // (it. 494, audit) Learning's explanation of one operation, step by step with Next (after a short live start): at each
  // step the balloon in view, not over the board's digits / cells / the times table, not under the player bar; no
  // sideways scroll. Returns the problems found, with the step's words
  T.learn = async (w, h, op, steps = 30) => {
    await T.open(w, h); await T.tab(op); await sleep(800);
    const ex = [...D().querySelectorAll('button')].find(b => /Explain to Me/.test(b.textContent) && R(b).width > 0); if (!ex) return `${w}x${h} ${op}: no Explain`;
    ex.click(); await sleep(4500);
    const bad = new Map(); let n = 0, lastTxt = '';
    for (let k = 0; k < steps; k++) {
      const bal = D().querySelector('[role=status]'); const txt = (D().querySelector('[data-say-text]')?.textContent || '').slice(0, 50);
      if (bal && txt !== lastTxt) {
        lastTxt = txt; n++;
        const r = R(bal), probs = [];
        if (!T.inView(bal)) probs.push('balloon out');
        const bar = D().querySelector('[role="group"][aria-label="Step controls"]:not([aria-hidden])'); if (bar && R(bar).height && T.ov(r, R(bar))) probs.push('under bar');
        const hits = [...D().querySelectorAll('[data-op-digit], .rounded-md.border-2, [data-opline], [data-times] .tt-k, [data-keep-clear]')].filter(e => { const q = R(e); const pop = e.closest('.tt-pop') || (e.matches('[data-times]') ? e.querySelector('.tt-pop') : null); return q.width && q.height && !bal.contains(e) && !(pop && !pop.classList.contains('tt-open')) && T.ov(r, q); });
        if (hits.length) probs.push('covers ' + hits.length);
        const st = D().querySelector('[data-add-strip]'); if (st && !T.inView(st)) probs.push('strip out');
        if (D().documentElement.scrollWidth > W().innerWidth + 1) probs.push('sideways ' + (D().documentElement.scrollWidth - W().innerWidth));
        for (const p of probs) if (!bad.has(p)) bad.set(p, txt);
      }
      const nx = [...D().querySelectorAll('button')].find(b => /^(Next|»|NEXT)/i.test(b.textContent.trim().replace(/\s+/g, ' ')) && !b.disabled && R(b).width > 0);
      if (!nx) { if ([...D().querySelectorAll('button')].some(b => /Explain to Me/.test(b.textContent) && R(b).width > 0) && k > 2) break; await sleep(1200); continue; }
      nx.click(); await sleep(1700);
    }
    return `${w}x${h} ${op}: ${n} steps ` + (bad.size ? [...bad].map(([p, t]) => `!${p} @"${t}"`).join(' ') : 'ok');
  };
  // (it. 504, Julian's rule: at most ~4–5 s of speech with nothing new on the screen) one operation's explanation, run
  // live with the voice off (the app then waits ~420 ms a word — about the voice's pace): the times at which the balloon's
  // words change and at which anything else on the page changes (board, times table, strip — not the balloon, not the
  // steps window). Returns the stretches longer than `limit` ms with words but no change on screen, with those words.
  // `digits`: the operands' digit count first (multiplication / division: 2)
  T.pace = async (w, h, op, { limit = 5000, digits = 1, maxMs = 240000 } = {}) => {
    await T.open(w, h); await T.tab(op); await sleep(800);
    for (let d = 1; d < digits; d++) for (const n of ['N1', 'N2']) { const e = D().querySelector(`[aria-label^="${n} Digits"]`); if (!e) continue; e.focus(); e.dispatchEvent(new (W().KeyboardEvent)('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })); await sleep(500); }
    const ex = T.btn(/Explain to Me/); if (!ex) return `${w}x${h} ${op}: no Explain`;
    const t0 = performance.now(), ev = [];
    const skip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || !!e.closest('[role=status], [data-steps-box], [role="group"][aria-label="Step controls"]'); };
    // (a hidden span's data-w is rewritten ~40 times a second — a measurement, not a change on screen)
    let lastVis = -1000;
    const mo = new (W().MutationObserver)(ms => { if (ms.some(m => m.attributeName !== 'data-w' && !skip(m.target))) { const t = performance.now() - t0; if (t - lastVis > 120) { ev.push({ t, k: 'vis' }); lastVis = t; } } });
    mo.observe(D().body, { subtree: true, childList: true, attributes: true, characterData: true });
    ex.click(); await sleep(300);
    let last = '';
    while (performance.now() - t0 < maxMs) {
      const txt = D().querySelector('[data-say-text]')?.textContent || '';
      if (txt !== last) { ev.push({ t: performance.now() - t0, k: 'say', s: txt.startsWith(last) && last ? txt.slice(last.length) : txt }); last = txt; }
      // (moves made by CSS transitions / el.animate change no DOM: running, finite animations outside the balloon count too)
      const moving = D().getAnimations().some(a => { const tg = a.effect?.target; if (a.playState !== 'running' || !tg || skip(tg)) return false; const it = a.effect.getComputedTiming().iterations; return it !== Infinity; });
      if (moving) { const t = performance.now() - t0; if (t - lastVis > 120) { ev.push({ t, k: 'vis' }); lastVis = t; } }
      if (performance.now() - t0 > 3000 && T.btn(/Explain to Me/)) break;
      await sleep(100);
    }
    mo.disconnect();
    // the stretches: from each new words to the next change on screen after them
    const out = [];
    for (let i = 0; i < ev.length; i++) {
      if (ev[i].k !== 'say' || !ev[i].s.trim()) continue;
      const nextVis = ev.slice(i + 1).find(e => e.k === 'vis' && e.t > ev[i].t + 150);
      const gap = (nextVis ? nextVis.t : performance.now() - t0) - ev[i].t;
      if (gap > limit) out.push(`${(gap / 1000).toFixed(1)}s "${ev[i].s.trim().slice(0, 90)}"`);
    }
    return `${w}x${h} ${op}${digits > 1 ? ' ' + digits + 'd' : ''}: ${((performance.now() - t0) / 1000).toFixed(0)}s, ${ev.filter(e => e.k === 'say').length} texts` + (out.length ? '\n  ' + out.join('\n  ') : ' ok');
  };
  // run a list of jobs one after another in the background: T.run([() => T.frames(1456, 828), …]); poll T.out / T.done
  T.run = jobs => { T.out = []; T.done = false; (async () => { for (const j of jobs) { try { T.out.push(await j()); } catch (e) { T.out.push('ERR ' + e.message); } } T.done = true; })(); return 'started ' + jobs.length; };
  T.poll = async (ms = 40000, from = 0) => { await sleep(ms); return (T.done ? 'DONE\n' : '') + T.out.slice(from).join('\n'); };
  return 'T loaded';
})();
