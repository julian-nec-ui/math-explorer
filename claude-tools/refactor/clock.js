// runs before any code of the page: a fixed Math.random, a clock moved by hand, every timer / frame / observer on it
(() => { if (window.ZZ) return;
  const N = { raf: requestAnimationFrame.bind(window), ri: Date }; const F = 40; let now = 1000, id = 1e6, seq = 0; const q = new Map(), log = [];
  const add = (f, at, every) => { const i = ++id; q.set(i, { f, at, every, s: ++seq }); return i; };
  window.setTimeout = (f, ms = 0, ...a) => (log.push(`${now} wait ${ms}`), 0) || add(() => typeof f === 'function' && f(...a), now + Math.max(1, +ms || 0));
  window.setInterval = (f, ms = 0, ...a) => (log.push(`${now} every ${ms}`), 0) || add(() => f(...a), now + Math.max(4, +ms || 0), Math.max(4, +ms || 0));
  window.clearTimeout = window.clearInterval = i => { q.delete(i); };
  window.requestAnimationFrame = f => add(() => f(now), (Math.floor(now / F) + 1) * F); window.cancelAnimationFrame = i => { q.delete(i); };
  window.requestIdleCallback = f => add(() => f({ didTimeout: false, timeRemaining: () => 10 }), now + 1); window.cancelIdleCallback = i => { q.delete(i); };
  Performance.prototype.now = () => now; const D0 = 1.7e12, D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D0 + now); } static now() { return D0 + now; } };
  let s = 7; window.ZZseed = n => { s = n | 0; }; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const h = x => { let a = 5381; for (let i = 0; i < x.length; i++) a = (a * 33 ^ x.charCodeAt(i)) >>> 0; return a.toString(36); };
  const ob = Element.prototype.getAnimations; const oa = Element.prototype.animate;
  // an animation of the page: written down (what, how long), its end told by our clock, its look left at the clock's time
  Element.prototype.animate = function (k, o) { log.push(`${now} animate ${this.tagName}.${String(this.className?.baseVal ?? this.className).slice(0, 40)} ${JSON.stringify(k)} ${JSON.stringify(o)}`); return oa.call(this, k, o); };
  // CSS transitions / animations and element.animate: all moved to our clock at every step (document.timeline is the browser's own)
  const born = new WeakMap(); window.ZZanim = () => { for (const a of document.getAnimations()) { if (!born.has(a)) { born.set(a, now - 0); a.pause(); a.currentTime = 0; } else if (a.playState === 'paused') { const t = now - born.get(a), e = a.effect?.getComputedTiming().endTime ?? 0; if (t >= e) { a.currentTime = e; a.finish(); } else a.currentTime = t; } }
    // <animate> inside a drawing keeps a clock of its own, one a picture
    const seen = new Set(); for (const e of document.querySelectorAll('animate, animateTransform, animateMotion, set')) { let g = e.ownerSVGElement; while (g?.ownerSVGElement) g = g.ownerSVGElement; if (!g || seen.has(g)) continue; seen.add(g); if (!born.has(g)) { born.set(g, now); g.pauseAnimations(); } g.setCurrentTime((now - born.get(g)) / 1000); } };
  try { window.speechSynthesis.speak = u => { log.push(`${now} speak ${u.text}`); add(() => u.onstart?.(new Event('start')), now + 1); add(() => u.onend?.(new Event('end')), now + 60 * u.text.length); }; window.speechSynthesis.cancel = () => { }; } catch { }
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  const tick = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const flush = async () => { for (let i = 0; i < 5; i++) { await tick(); ZZanim(); } await new Promise(r => N.raf(r)); for (let i = 0; i < 3; i++) { await tick(); ZZanim(); } };
  // the page has loaded: let it settle before the clock starts, whatever the machine's speed
  const settle = async () => { for (let i = 0; i < 12; i++) await flush(); log.length = 0; last = ''; snap(); };
  let last = ''; const full = []; const html = () => document.getElementById('root').innerHTML + [...document.body.children].filter(e => e.id !== 'root' && e.tagName !== 'SCRIPT').map(e => e.outerHTML).join('');
  const snap = () => { const x = html(), d = h(x); if (d !== last) { last = d; log.push(`${now} dom ${d}`); if (window.ZZkeep) full.push([log.length - 1, x]); } };
  const go = async ms => { document.body.style.opacity = '0'; const end = now + ms; for (;;) { let n = null, k = 0; for (const [i, t] of q) if (t.at <= end && (!n || t.at < n.at || (t.at === n.at && t.s < n.s))) { n = t; k = i; } if (!n) break; now = Math.max(now, n.at);
      // everything due at this moment runs together, as in one frame of the browser
      const due = [...q].filter(([, t]) => t.at <= now).sort((a, b) => a[1].at - b[1].at || a[1].s - b[1].s); for (const [i, t] of due) { if (!q.has(i)) continue; if (t.every) { t.at = now + t.every; t.s = ++seq; } else q.delete(i); try { t.f(); } catch (e) { log.push(`${now} ERR ${e.message}`); } }
      for (let i = 0, a = last, b; i < 6; i++, a = b) { await flush(); b = h(html()); if (a === b) break; } snap(); } now = end; document.body.style.opacity = ''; return now; };
  window.addEventListener('error', e => log.push(`${now} ERR ${e.message}`));
  window.ZZ = { go, settle, flush, snap, log, full, h, html, now: () => now };
})();
