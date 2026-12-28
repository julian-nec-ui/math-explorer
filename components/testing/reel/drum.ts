// (it. 1151, Julian) The levels' drum (Testing): the page's own small engine, without React. It draws the shields on a drum behind a window
// (each one in 24 strips, bent over an upper and a lower roll), measures the room and chooses the layout, and moves: a hand, two
// fingers on a trackpad, the wheel, the arrows, the ladder of icons. LevelReel.tsx puts it on the page; the looks: reel.css
import { REEL_ICONS } from './reelIcons';
import type { ReelThing } from './reelWords';
import { onePush } from './onePush';

export type DrumLevel = { label: string; color: string; icon: string; tag: string; say: string; k: readonly ReelThing[] };
export type DrumOptions = { root: HTMLElement; levels: readonly DrumLevel[]; at: number; count: number; elem: boolean; time: string; intro: boolean; onLevel: (n: number) => void };
export type Drum = { count: (n: number) => void; to: (n: number) => void; time: (t: string) => void; fit: () => void; stop: () => void };

const N = 24; // strips in a shield
// (Julian: "slot machine speed" was too fast; "it ends when the whole window's animation has ended") coming in, the drum turns with the window: the
// same 1.5 s, the same way of starting and stopping (css/lessons.css, animate-test-from-…), at rest in the same instant. TURN: how many shields go by:
// two, so that the names can be read and all four have been seen
const TURN = 2, WINDOW = 1500;
const easeIn = (u: number) => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2, x = 3 * (1 - m) * (1 - m) * m * 0.45 + 3 * (1 - m) * m * m * 0.25 + m * m * m; if (x < u) a = m; else b = m; } const m = (a + b) / 2; return 3 * (1 - m) * m * m + m * m * m; }; // cubic-bezier(0.45, 0, 0.25, 1)
const PHONE = '(max-width: 39.9rem) and (min-height: 30.01rem)', FLAT = '(max-height: 30rem)', ROOMY = '(min-width: 60rem) and (min-height: 37.5rem)', BIG = '(min-width: 64rem) and (min-height: 46rem)', WIDE = '(min-width: 64rem)';
const is = (q: string) => window.matchMedia(q).matches;
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icon = (n: string, w = 2, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${REEL_ICONS[n] ?? ''}</svg>`;
const SHIELD = '<svg viewBox="0 0 54 60" aria-hidden="true"><path d="M27 2 50 9v21c0 15-11 24-23 28C15 54 4 45 4 30V9z" fill="color-mix(in srgb,var(--c) 17%,#11151c)" stroke="var(--c)" stroke-width="2.600" stroke-linejoin="round"/><path d="M27 7 45.500 12.600V30" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const div = (cls: string, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const soft = (x: number) => x * x * (3 - 2 * x);
// a place in the layout, not where a coming-in frame draws it
const topOf = (e: HTMLElement | null) => { let y = 0; for (let x = e; x; x = x.offsetParent as HTMLElement | null) y += x.offsetTop; return y; };

export function makeDrum({ root, levels, at, count, elem, time, intro: spin, onLevel }: DrumOptions): Drum {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q) as T;
  const stage = $('.stage'), machine = $('.machine'), reel = $('.reel'), rail = $('.rail'), now = $('.now'), side = $('.side'), last = levels.length - 1;
  let Q = count, limit = time;
  const face = (l: DrumLevel, i: number) => `<div class="hd"><div class="badge">${SHIELD}${icon(l.icon, 2.1, 'ic')}</div><div><div class="ttl">${l.label}</div><div class="tag">${esc(l.tag)}</div></div>${icon(l.icon, 1.5, 'wm')}</div><p class="say">${esc(l.say)}</p><div class="skills">${l.k.map(k => `<div class="sk">${icon(k[0], 1.9)}<div><b>${esc(k[1])}</b><span>${esc(k[2])}</span><em class="eg">${esc(k[3])}</em></div></div>`).join('')}</div><div class="ft"><span class="f"><span class="bars">${levels.map((_, b) => `<i class="${b <= i ? 'y' : ''}" style="height:${40 + b * 20}%"></i>`).join('')}</span><span class="lv">${l.label}</span></span><span class="f">${icon('list', 2.4)}<span><span class="qn">${Q}</span> questions</span></span><span class="f opt">${icon('clock', 2.2)}<span class="tm">${esc(limit)}</span></span></div>`;
  rail.innerHTML = levels.map((l, i) => `<button type="button" class="stop" data-i="${i}" aria-label="${l.label}" title="${l.label}">${icon(l.icon, 2.4)}${icon(l.icon, 2.4, 'ink')}</button>`).join('') + '<i class="disc"></i>';
  now.innerHTML = levels.map(l => `<div><b style="color:${l.color}">${l.label}</b><span><span class="opt tg">${esc(l.tag)} · </span><span class="qn">${Q}</span> questions<span class="opt"> · <span class="tm">${esc(limit)}</span></span></span></div>`).join('');
  const says = [...now.children] as HTMLElement[], stops = [...rail.querySelectorAll<HTMLElement>('.stop')], disc = rail.querySelector('.disc') as HTMLElement;
  type Card = { strips: HTMLElement[]; solid: HTMLElement };
  type Geo = { H: number; S: number; flat: number; up: number; dn: number; h: number; top: number; HH: number };
  type Hand = { x: number; y: number; p: number; id: number; moved: boolean; t: number; ly: number; v: number };
  let G: Geo = { H: 1, S: 1, flat: 1, up: 1, dn: 1, h: 1, top: 0, HH: 1 }, cards: Card[] = [];
  let to = at, pos = at, vel = 0, lag = at, lagV = 0, intro: number | null = null, raf = 0, then = 0, drag = null as Hand | null;

  // ——— the room there is, and the layout for it ———
  const measureSay = () => {
    now.style.minWidth = `${Math.max(...says.map(d => { const k = d.style.cssText; d.style.cssText = 'width:max-content;position:static'; const w = Math.ceil(d.offsetWidth) + 1; d.style.cssText = k; return w; }))}px`;
  };
  const build = () => {
    const phone = is(PHONE), flat = !phone && is(FLAT), wideRoom = is(ROOMY), tall = window.innerHeight > window.innerWidth, rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const on = (c: string, v: boolean) => root.classList.toggle(c, v), has = (c: string) => root.classList.contains(c), hist = side.querySelector<HTMLElement>('.hist');
    on('elem', elem); on('cmp', phone || flat); on('nar', flat && window.innerWidth < 760); on('more', !!side.querySelector('.opts')); on('ph', phone); on('fl', flat); on('big', is(BIG)); on('w64', is(WIDE)); on('low', phone && window.innerHeight < 576); on('has', !!hist); on('terse', !phone && !tall && window.innerHeight < 48 * 16);
    on('under', false); on('one', false); on('tight', false); on('short', false); on('slim', false);
    const st = stage.clientWidth, three = 3 * (st - 1.875 * rem) / 4; // (three of the old levels' keys, as wide as they were)
    if (!st) return;
    measureSay();
    // beside: the drum takes what the words and the keys leave; too little of it: they go under
    const say = side.offsetWidth, left = st - rem * ((is(BIG) ? 3.9 : 3.4) + 2.4) - say;
    let W = 0, wide = false, narrow = false;
    const upright = !phone && !flat && tall;
    if (phone) on('under', true);
    else if (flat) W = Math.min(st - say - rem * 3.9, rem * 42);
    else if (wideRoom && left >= rem * 48) { W = Math.min(left, three); wide = true; }
    // (a tablet held sideways: too narrow for the three things side by side, one under the other then)
    else if (!upright && left >= rem * 31) { W = Math.min(left, rem * 44); narrow = true; }
    else { on('under', true); W = Math.min(st - rem * 6.6, wideRoom ? three * 1.15 : rem * 46); wide = !upright && W >= rem * 48; }
    // (Julian) 20% narrower where the screen is wide, the drum and its keys together in the middle
    if (wide) W = Math.round(W * 0.8);
    // (three things side by side only where each one has the room for its example: so every subject looks the same on a screen)
    if (wide && W < rem * 49) { wide = false; narrow = true; }
    on('tight', !phone && W < rem * 43 && has('under')); on('slim', !phone && W < rem * 39 && has('under'));
    root.style.setProperty('--W', phone ? '100%' : `${W}px`);
    let rows = upright || narrow;
    machine.classList.toggle('wide', wide); machine.classList.toggle('rows', rows);
    on('one', !phone && !upright && has('under') && !elem);
    measureSay();
    // the height: down to the bottom of the frame that scrolls (the last results may stand under it)
    const box = root.closest<HTMLElement>('.steps-scroll') ?? document.documentElement, small = phone || flat, g = rem * 0.7;
    const under = has('under') ? side.offsetHeight - (hist ? hist.offsetHeight + rem * 0.8 : 0) + rem * (phone ? 0.75 : 1.15) : 0;
    const room = topOf(box) + box.clientHeight - parseFloat(getComputedStyle(box).paddingBottom) - topOf(stage) - 2 - under;
    // (the test's own choices: each one as a single key, where they don't fit)
    if (!has('under') && side.offsetHeight > room) on('cmp', true);
    if (!has('under') && hist && side.offsetHeight > room) on('short', true);
    reel.innerHTML = '';
    const w = reel.clientWidth, k = (n: number) => (n < 5 ? 0.54 : n < 6 ? 0.34 : 0.25);
    let H = 0, up = 0, dn = 0;
    const whole = () => H + up * 0.93 + dn * 0.95 + g * 1.1 + rem * 0.6, rolls = (n: number) => { up = H * k(n) * 2 / Math.PI; dn = Math.min(up * 0.5, rem * (n < 4 ? 3 : 1.6)); };
    machine.classList.remove('s1', 's2', 's3', 's4', 's5', 's6');
    // (measured apart, on the page itself: the frame may still be coming in, turned or small)
    const lab = div(root.className), bench = div(''), m = div('measure');
    lab.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none'; m.style.width = `${w}px`; lab.append(bench); bench.append(m); document.body.append(lab);
    const zoom = (i: number, f: number) => { machine.style.setProperty(`--f${i}`, String(f)); bench.style.setProperty(`--f${i}`, String(f)); };
    for (let n = 0; n <= 6; n++) {
      if (n) machine.classList.add(`s${n}`);
      bench.className = machine.className; m.innerHTML = '';
      // every shield as high as the highest
      const all = levels.map((l, i) => { const c = div('card', face(l, i)); m.append(c); return c; });
      // (one size of letters for the four shields, so that every line stays whole)
      let least = 1;
      if (wide) {
        ['.sk b', '.sk span', '.eg', '.say'].forEach((q, i) => {
          let f = 1; zoom(i, 1);
          m.querySelectorAll<HTMLElement>(q).forEach(e => {
            if (!e.getClientRects().length) return;
            const b = e.closest<HTMLElement>('.sk') ?? e.parentElement as HTMLElement, r = document.createRange(); r.selectNodeContents(e);
            const need = r.getBoundingClientRect().width + (i === 2 ? parseFloat(getComputedStyle(e).paddingLeft) * 2 : 0);
            f = Math.min(f, (b.getBoundingClientRect().right - e.getBoundingClientRect().left - parseFloat(getComputedStyle(b).paddingRight)) / need);
          });
          if (i < 2) least = Math.min(least, f);
          zoom(i, Math.max(0.7, Math.floor(f * 98) / 100));
        });
      }
      // (one under the other: the example never touches the words on its left; one size of letters for all of them)
      if (rows) {
        let f = 1; zoom(2, 1);
        m.querySelectorAll<HTMLElement>('.sk').forEach(e => {
          const x = e.querySelector<HTMLElement>('.eg'); if (!x?.getClientRects().length) return;
          const r = document.createRange(), left = x.getBoundingClientRect().left, wide1 = x.getBoundingClientRect().width; let end = 0;
          e.querySelectorAll('b, span').forEach(t => { if (t.getClientRects().length) { r.selectNodeContents(t); end = Math.max(end, r.getBoundingClientRect().right); } });
          f = Math.min(f, (wide1 - Math.max(0, end - left + rem * 0.9)) / wide1);
        });
        zoom(2, f < 1 ? Math.max(0.65, Math.floor(f * 98) / 100) : 1);
      }
      if (wide && least < 0.86) { wide = false; rows = true; machine.classList.remove('wide'); machine.classList.add('rows'); n = -1; machine.classList.remove('s1', 's2', 's3', 's4', 's5', 's6'); continue; }
      H = Math.max(...all.map(c => c.offsetHeight));
      rolls(n);
      if (whole() > room && n < 6) continue;
      // (a phone: what is left over goes into the shields, then into the next one's part, so that nothing stands empty under the keys)
      if ((small || upright) && whole() < room) {
        H += Math.min(H * 0.16, Math.max(0, (room - whole()) / (1 + k(n) * 2 / Math.PI * 1.4) - 1)); rolls(n);
        if (small) up += Math.max(0, Math.min((room - whole() - 2) / 0.93, H * 0.54 * 2 / Math.PI - up));
      }
      break;
    }
    lab.remove();
    const mid = H / 2 + g * 0.55;
    G = { H, S: H + g, flat: mid, up, dn, h: H / N, top: up * 0.93 + rem * 0.3 + mid - H / 2, HH: whole() };
    machine.style.setProperty('--HH', `${G.HH}px`);
    cards = levels.map((l, i) => {
      const strips: Card['strips'] = [], html = face(l, i);
      for (let j = 0; j < N; j++) {
        const e = div('strip'), c = div('card', html);
        e.style.height = `${G.h + 0.7}px`; e.style.display = 'none'; e.setAttribute('aria-hidden', 'true');
        c.style.cssText = `--c:${l.color};height:${H}px;top:${-j * G.h}px`;
        e.append(c); reel.append(e); strips.push(e);
      }
      const solid = div('card solid lit', html); solid.style.cssText = `--c:${l.color};height:${H}px;top:${G.top}px`; reel.append(solid);
      return { strips, solid };
    });
    shade(); draw();
  };

  // ——— the drawing ———
  // where a piece `s` above the middle of the front shield stands: straight up in front, then round the upper or the lower roll
  const place = (s: number): [number, number, number] => {
    const a = Math.abs(s) - G.flat; if (a <= 0) return [s, 0, 0];
    const r = s > 0 ? G.up : G.dn, t = a / r;
    return [Math.sign(s) * (G.flat + r * Math.sin(t)), -r * (1 - Math.cos(t)), Math.sign(s) * t];
  };
  // the light: a sheen where the metal begins to bend, then darker the more it turns away
  const light = (v: number) => { const q = Math.abs(v), sheen = v > 0 ? Math.max(0, 1 - ((q - 0.36) / 0.42) ** 2) * 0.1 : 0, dark = Math.min(0.86, (q / 1.5) ** (v > 0 ? 2.1 : 1.4) * 0.9); return sheen > dark ? `rgba(255,255,255,${(sheen - dark).toFixed(3)})` : `rgba(0,0,0,${(dark - sheen).toFixed(3)})`; };
  // (it depends only on where a piece stands in the window: drawn once, over the whole drum, so that turning it only moves the strips)
  const shade = () => {
    const mid = G.top + G.H / 2, oy = G.HH * 0.52, at = (t: number) => { const r = t > 0 ? G.up : G.dn, a = Math.abs(t), y = mid - Math.sign(t) * (G.flat + r * Math.sin(a)); return oy + (y - oy) * 1500 / (1500 + r * (1 - Math.cos(a))); };
    const ts = Array.from({ length: 13 }, (_, i) => 1.5 - i * 0.125), stop = (t: number) => `${light(t)} ${at(t).toFixed(1)}px`;
    $('.shade').style.background = `linear-gradient(${[...ts.slice(0, 12).map(stop), `transparent ${(mid - G.flat).toFixed(1)}px`, `transparent ${(mid + G.flat).toFixed(1)}px`, ...ts.slice(0, 12).reverse().map(t => stop(-t))].join(',')})`;
  };
  function draw() {
    const mid = G.top + G.H / 2, still = intro === null && !drag && Math.abs(pos - to) < 0.002 && Math.abs(vel) < 0.01, all = levels.length;
    cards.forEach((c, i) => {
      // (coming in, the drum goes round and round: each shield stands at the turn nearest to the window)
      const slot = intro !== null ? i + all * Math.round((pos - i) / all) : i, off = (slot - pos) * G.S, front = still && i === to;
      c.solid.style.display = front ? '' : 'none';
      c.strips.forEach((e, j) => {
        if (front || Math.abs(off) > G.H * 1.6) { e.style.display = 'none'; return; }
        const [y, z, t] = place(off + G.H / 2 - (j + 0.5) * G.h);
        if (Math.abs(t) > 1.5) { e.style.display = 'none'; return; }
        e.style.display = ''; e.style.transform = `translate3d(0,${mid - y - G.h / 2}px,${z}px) rotateX(${t * 180 / Math.PI}deg)`;
      });
    });
    link();
  }
  // what goes with the drum, as if by the same wheel: the light slides on the ladder, its colour turning into the next one's; the level's
  // words roll down with the shields, the old ones out below, the new ones in from above. Always the same way, for all four
  function link() {
    const q = Math.max(-1, Math.min(last, lag)), lo = Math.floor(q), f = q - lo, e = soft(f), mid = lo + e, a = Math.max(0, lo), b = Math.min(last, lo + 1), inn = clamp(1 + q);
    const top = stops[a].offsetTop + (stops[b].offsetTop - stops[a].offsetTop) * e, c = `color-mix(in srgb,${levels[b].color} ${Math.round(e * 100)}%,${levels[a].color})`;
    root.style.setProperty('--lc', c);
    disc.style.opacity = String(inn); disc.style.background = c; disc.style.boxShadow = `0 0 12px color-mix(in srgb,${c} 55%,transparent)`;
    disc.style.transform = `translateY(${top}px) scale(${1 - 0.1 * Math.sin(Math.PI * f)},${1 + 0.28 * Math.sin(Math.PI * f)})`;
    stops.forEach((s, i) => { const n = clamp(Math.abs(mid - i) * 1.7); (s.lastElementChild as HTMLElement).style.opacity = String((1 - n) * inn); (s.firstElementChild as HTMLElement).style.opacity = String(Math.max(n, 1 - inn)); });
    const h = says[0].offsetHeight;
    says.forEach((d, i) => { const o = mid - i; d.style.opacity = String(clamp(1 - Math.abs(o) * 1.35)); d.style.transform = `translateY(${(o * h * 0.95).toFixed(2)}px) scale(${1 - 0.06 * Math.min(1, Math.abs(o))})`; d.style.visibility = Math.abs(o) < 1 ? '' : 'hidden'; });
  }

  // ——— the moving ———
  function tick(t: number) {
    raf = 0; const dt = Math.min(0.032, Math.max(0, (t - then) / 1000)); then = t;
    if (intro !== null) { const u = Math.max(0, Math.min(1, (t - intro) / WINDOW)); pos = to - TURN * (1 - easeIn(u)); if (u >= 1) { intro = null; pos = lag = to; vel = lagV = 0; draw(); return; } }
    // (the light and the words: a slower wheel behind the drum, calm, never past its place)
    if (intro !== null) { lag = to === 0 ? Math.min(0, pos) : -1 + clamp(pos - to + 1) * (to + 1); lagV = 0; } else for (let i = 0; i < 4; i++) { lagV += (-62 * (lag - pos) - 15.75 * lagV) * dt / 4; lag += lagV * dt / 4; }
    const calm = Math.abs(lag - pos) < 0.002 && Math.abs(lagV) < 0.01; if (calm && intro === null) lag = pos;
    if (intro === null && !drag) { // a heavy drum that falls into its notch: it goes a hair past it and comes back
      for (let i = 0; i < 4; i++) { vel += (-120 * (pos - to) - 15 * vel) * dt / 4; pos += vel * dt / 4; }
      if (Math.abs(pos - to) < 0.0012 && Math.abs(vel) < 0.01) { pos = to; vel = 0; if (calm) { lag = pos; draw(); return; } }
    }
    draw(); if (!drag || intro !== null || !calm) go();
  }
  function go() { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick); } }
  const level = (n: number) => { if (n === to) return; to = n; onLevel(n); };
  // (touched while it still comes in: it no longer waits, it falls into place)
  const settle = () => { if (intro === null) return; intro = null; pos -= levels.length * Math.round((pos - to) / levels.length); vel = 0; lag = Math.max(-1, Math.min(last, lag)); go(); };
  const step = (d: number) => { settle(); const n = to + d; if (n < 0 || n > last) { vel += d * 1.5; go(); return; } level(n); go(); };

  // the hand: a finger or the mouse holds the drum; drawn down, the next one comes from above
  const down = (e: PointerEvent) => { if (e.button || (e.target as HTMLElement).closest('.stop')) return; settle(); drag = { x: e.clientX, y: e.clientY, p: pos, id: e.pointerId, moved: false, t: performance.now(), ly: e.clientY, v: 0 }; vel = 0; };
  const move = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = e.clientY - drag.y; if (!drag.moved) { const x = Math.abs(e.clientX - drag.x); if (Math.max(Math.abs(d), x) < 5) return; if (x > Math.abs(d)) { drag = null; go(); return; } drag.moved = true; machine.setPointerCapture(drag.id); machine.classList.add('held'); }
    const n = performance.now(); drag.v = (e.clientY - drag.ly) / Math.max(1, n - drag.t); drag.t = n; drag.ly = e.clientY;
    const lo = Math.max(0, to - 1), hi = Math.min(last, to + 1), give = (x: number) => 0.16 * (1 - Math.exp(-x / 0.35)); let p = drag.p + d / G.S;
    if (p < lo) p = lo - give(lo - p); if (p > hi) p = hi + give(p - hi);
    pos = p; draw(); go();
  };
  const lift = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; machine.classList.remove('held');
    if (!d.moved) { const y = e.clientY - machine.getBoundingClientRect().top; if (e.type === 'pointerup') { if (y < G.top - 4) step(1); else if (y > G.top + G.H + 4 && y < G.HH) step(-1); } go(); return; }
    const m = pos - to; if (Math.abs(m) > 0.16 || Math.abs(d.v) > 0.45) level(Math.max(0, Math.min(last, to + (Math.abs(d.v) > 0.45 ? Math.sign(d.v) : Math.sign(m)))));
    vel = d.v * 1000 / G.S * 0.6; go();
  };
  // two fingers on a trackpad, or a mouse wheel: up, the next one; one push, one shield
  const push = onePush(step), wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) push(e); }; // (left and right: how many questions, useCountSlide.ts)
  const key = (e: KeyboardEvent) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); step(d); } };
  const pick = (e: Event) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.stop'); if (b) { settle(); level(Number(b.dataset.i)); go(); } };
  machine.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', lift); window.addEventListener('pointercancel', lift);
  machine.addEventListener('wheel', wheel, { passive: false }); machine.addEventListener('keydown', key); rail.addEventListener('click', pick);
  // the frame changes size (a phone turned, the window drawn): measured again
  let seen = '', timer = 0;
  const frame = root.closest<HTMLElement>('.steps-scroll') ?? document.body, size = () => `${frame.clientWidth} ${frame.clientHeight} ${window.innerWidth} ${window.innerHeight}`;
  const again = () => { if (size() === seen) return; window.clearTimeout(timer); timer = window.setTimeout(fit, 120); };
  function fit() { seen = size(); if (intro === null) { pos = lag = to; vel = lagV = 0; } build(); }
  const ro = new ResizeObserver(again); ro.observe(frame); window.addEventListener('resize', again);

  const calm = is('(prefers-reduced-motion: reduce)');
  if (spin && !calm) {
    // (the window may have set off a moment before: the drum joins it where it is; if it already stands, the drum turns by itself)
    const frame = root.closest('[data-test-frame]')?.getAnimations?.().find(a => a.playState === 'running' && Number(a.effect?.getTiming().duration) === WINDOW), ago = Number(frame?.currentTime ?? 0);
    intro = performance.now() - (ago < WINDOW * 0.6 ? ago : 0); pos = to - TURN; lag = -1;
  }
  seen = size(); build(); if (intro !== null) go();
  return {
    count(n) { if (n === Q) return; Q = n; root.querySelectorAll<HTMLElement>('.machine .qn, .now .qn').forEach(e => { e.textContent = String(n); e.classList.remove('roll'); void e.offsetWidth; e.classList.add('roll'); }); },
    to(n) { if (n === to) return; to = n; go(); },
    time(t) { if (t === limit) return; limit = t; root.querySelectorAll<HTMLElement>('.machine .tm, .now .tm').forEach(e => { e.textContent = t; }); fit(); },
    fit,
    stop() {
      if (raf) cancelAnimationFrame(raf); window.clearTimeout(timer); ro.disconnect(); window.removeEventListener('resize', again);
      machine.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', lift); window.removeEventListener('pointercancel', lift);
      machine.removeEventListener('wheel', wheel); machine.removeEventListener('keydown', key); rail.removeEventListener('click', pick); reel.innerHTML = rail.innerHTML = now.innerHTML = '';
    },
  };
}
