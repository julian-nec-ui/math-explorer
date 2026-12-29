// (it. 1151, Julian) The levels' drum (Testing): the page's own small engine, without React. It draws the shields on a drum behind a window
// (each one in 24 strips, bent over an upper and a lower roll), measures the room and chooses the layout, and moves: a hand, two
// fingers on a trackpad, the wheel, the arrows, the ladder of icons. LevelReel.tsx puts it on the page; the looks: reel.css.
// (it. 1153) `dock`: the real numbers and keys, in the foot of the card in front while the drum stands; while it turns every card
// shows a picture of them (`.dk` in the strips), its own colour, 10 questions
import { REEL_ICONS } from './reelIcons';
import type { ReelThing } from './reelWords';
import { noClick, onePush } from './onePush';
import { turnCard } from './turnCard';

export type DrumLevel = { label: string; color: string; icon: string; tag: string; say: string; k: readonly ReelThing[] };
/** what stands on the back of a level's card: a name, a few words, or lines of two parts */
export type Fact = { icon: string; name: string; text?: string; rows?: readonly (readonly [string, string])[] };
export type DrumOptions = { /** the back of each card, if it can be turned over */ about?: (level: number) => readonly Fact[]; root: HTMLElement; dock: HTMLElement; levels: readonly DrumLevel[]; at: number; count: number; elem: boolean; time: string; intro: boolean; onLevel: (n: number) => void };
export type Drum = { count: (n: number) => void; to: (n: number) => void; time: (t: string) => void; fit: () => void; sync: () => void; stop: () => void };

const N = 24; // strips in a shield
// (Julian: "slot machine speed" was too fast; "it ends when the whole window's animation has ended") coming in, the drum turns with the window: the
// same 1.5 s, the same way of starting and stopping (css/lessons.css, animate-test-from-…), at rest in the same instant. TURN: how many shields go by:
// two, so that the names can be read and all four have been seen
const TURN = 2, WINDOW = 1500;
const easeIn = (u: number) => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2, x = 3 * (1 - m) * (1 - m) * m * 0.45 + 3 * (1 - m) * m * m * 0.25 + m * m * m; if (x < u) a = m; else b = m; } const m = (a + b) / 2; return 3 * (1 - m) * m * m + m * m * m; }; // cubic-bezier(0.45, 0, 0.25, 1)
const PHONE = '(max-width: 39.9rem) and (min-height: 30.01rem), (max-width: 39.9rem) and (orientation: portrait)', FLAT = '(max-height: 30rem)', ROOMY = '(min-width: 60rem) and (min-height: 37.5rem)', BIG = '(min-width: 64rem) and (min-height: 46rem)', WIDE = '(min-width: 64rem)';
const is = (q: string) => window.matchMedia(q).matches;
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icon = (n: string, w = 2, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${REEL_ICONS[n] ?? ''}</svg>`;
const SHIELD = '<svg viewBox="0 0 54 60" aria-hidden="true"><path d="M27 2 50 9v21c0 15-11 24-23 28C15 54 4 45 4 30V9z" fill="color-mix(in srgb,var(--c) 17%,#11151c)" stroke="var(--c)" stroke-width="2.600" stroke-linejoin="round"/><path d="M27 7 45.500 12.600V30" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// (Explore's sign: a card's one face, the other, an arrow going round)
const flipKey = (word: string) => `<button type="button" class="mxf" aria-label="${word === 'More' ? 'More about this test: turn the card over' : 'Turn the card back'}"><svg viewBox="0 0 20 16" aria-hidden="true"><rect x="1.500" y="3" width="7" height="10" rx="1.500" fill="none" stroke="currentColor" stroke-width="1.600"/><rect x="11.500" y="3" width="7" height="10" rx="1.500" fill="currentColor" opacity=".55"/><path d="M5 1.600C8 0 12 0 15 1.600M13.400.400 15.300 1.700 13.600 3.200" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${word}</span></button>`;
const div = (cls: string, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const soft = (x: number) => x * x * (3 - 2 * x);
// a place in the layout, not where a coming-in frame draws it
const topOf = (e: HTMLElement | null) => { let y = 0; for (let x = e; x; x = x.offsetParent as HTMLElement | null) y += x.offsetTop; return y; };

export function makeDrum({ root, dock, levels, at, count, elem, time, intro: spin, onLevel, about }: DrumOptions): Drum {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q) as T;
  const stage = $('.stage'), machine = $('.machine'), reel = $('.reel'), rail = $('.rail'), last = levels.length - 1;
  let limit = time;
  // how many questions each card shows: 10, but the one in front, where they are picked
  const shown = levels.map((_, i) => (i === at ? count : 10)), put = (n: number) => String((n - 10) / 5);
  // the numbers and the keys as a picture, for the cards that turn
  const picture = () => dock.innerHTML.replace(/--at:\s*[-\d.]+/, '--at: 0').replace(/--v:\s*([-\d.]+)/g, (_, v) => `--v: ${Math.round(Number(v))}`).replaceAll('sw held', 'sw');
  const face = (l: DrumLevel, i: number, dk: string) => `<div class="hd"><div class="badge">${SHIELD}${icon(l.icon, 2.1, 'ic')}</div><div><div class="ttl">${l.label}<span class="bars">${levels.map((_, b) => `<i class="${b <= i ? 'y' : ''}" style="height:${40 + b * 20}%"></i>`).join('')}</span></div><div class="tag">${esc(l.tag)} · <span class="qn">${shown[i]}</span> questions<span class="opt"> · <span class="tm">${esc(limit)}</span></span></div></div>${about ? flipKey('More') : icon(l.icon, 1.5, 'wm')}</div><p class="say">${esc(l.say)}</p><div class="skills">${l.k.map(k => `<div class="sk">${icon(k[0], 1.9)}<div><b>${esc(k[1])}</b><span>${esc(k[2])}</span><em class="eg">${esc(k[3])}</em></div></div>`).join('')}</div><div class="dk">${dk}</div>`;
  rail.innerHTML = levels.map((l, i) => `<button type="button" class="stop" data-i="${i}" aria-label="${l.label}" title="${l.label}">${icon(l.icon, 2.4)}${icon(l.icon, 2.4, 'ink')}</button>`).join('') + '<i class="disc"></i>';
  const stops = [...rail.querySelectorAll<HTMLElement>('.stop')], disc = rail.querySelector('.disc') as HTMLElement;
  type Card = { strips: HTMLElement[]; solid: HTMLElement; docks: HTMLElement[] };
  type Geo = { H: number; S: number; flat: number; up: number; dn: number; b: number[]; top: number; HH: number };
  type Hand = { x: number; y: number; p: number; id: number; moved: boolean; t: number; ly: number; v: number; rail: number };
  let G: Geo = { H: 1, S: 1, flat: 1, up: 1, dn: 1, b: [], top: 0, HH: 1 }, cards: Card[] = [];
  let to = at, pos = at, vel = 0, lag = at, lagV = 0, intro: number | null = null, raf = 0, then = 0, drag = null as Hand | null, pic = '', late = false;

  // ——— the room there is, and the layout for it ———
  const build = () => {
    const phone = is(PHONE), flat = !phone && is(FLAT), wideRoom = is(ROOMY), tall = window.innerHeight > window.innerWidth, rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const on = (c: string, v: boolean) => root.classList.toggle(c, v), hist = root.querySelector<HTMLElement>('.hist');
    on('elem', elem); on('cmp', phone || flat); on('nol', false); on('noq', false); on('nar', false); on('sg', false); on('xs', false); on('short', false); on('nob', false); on('fold', false); on('more', !!dock.querySelector('.opts')); on('ph', phone); on('fl', flat); on('big', is(BIG)); on('w64', is(WIDE)); on('low', phone && window.innerHeight < 576); on('terse', !phone && !tall && window.innerHeight < 48 * 16);
    const st = stage.clientWidth;
    if (!st) return;
    // as wide as the frame lets it, beside the ladder of icons; three things side by side where each has the room for its example
    const upright = !phone && !flat && tall, free = st - rem * (is(BIG) ? 5 : 4.2);
    // ((it. 1153, Julian) 20% wider than when the words and the keys stood beside it)
    const W = flat ? Math.min(st - rem * 3.4, rem * 52) : Math.min(free, upright ? rem * 50 : Math.max(rem * 49.5, st * 0.67));
    let wide = wideRoom && !upright && W >= rem * 49, rows = !phone && !flat && !wide;
    on('slim', flat ? W < rem * 39 : phone && st < rem * 21.5);
    root.style.setProperty('--W', phone ? '100%' : `${W}px`);
    machine.classList.toggle('wide', wide); machine.classList.toggle('rows', rows);
    // the height: down to the bottom of the frame that scrolls (the last results stand under it)
    const box = root.closest<HTMLElement>('.steps-scroll') ?? document.documentElement, small = phone || flat, g = rem * 0.7;
    const room = Math.min(flat ? window.innerHeight - topOf(stage) - rem * 0.8 : Infinity, topOf(box) + box.clientHeight - parseFloat(getComputedStyle(box).paddingBottom) - topOf(stage) - 2 - (hist && hist.offsetHeight ? hist.offsetHeight + rem * 0.8 : 0));
    house($('.well')); reel.innerHTML = '';
    const w = reel.clientWidth, k = (n: number) => (n < 5 ? 0.54 : n < 6 ? 0.34 : 0.25) * thin;
    let thin = 1, H = 0, up = 0, dn = 0, D = 0, slot = { x: 0, b: 0, w: 0, h: 0 }; pic = picture();
    const whole = () => H + up * 0.93 + dn * 0.95 + g * 1.1 + rem * 0.6, rolls = (n: number) => { up = (H - D) * k(n) * 2 / Math.PI; dn = Math.min(up * 0.5, rem * (n < 4 ? 3 : 1.6)); };
    machine.classList.remove('s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8');
    // (measured apart, on the page itself: the frame may still be coming in, turned or small)
    const lab = div(root.className), bench = div(''), m = div('measure');
    lab.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none'; m.style.width = `${w}px`; lab.append(bench); bench.append(m); document.body.append(lab);
    const zoom = (i: number, f: number) => { machine.style.setProperty(`--f${i}`, String(f)); bench.style.setProperty(`--f${i}`, String(f)); };
    // (the test's own choices on one row: without their names, then each one as a single key)
    bench.className = machine.className; m.innerHTML = `<div class="card">${face(levels[0], 0, pic)}</div>`;
    const top = (q: string) => [...m.querySelectorAll<HTMLElement>(q)].map(e => e.offsetTop), split = (q: string) => new Set(top(q)).size > 1, put1 = (c: string) => { on(c, true); lab.className = root.className; };
    // (measured with the minutes in their place, whether the timer is on or not: `.measure .room`. First beside the two keys, then above them)
    // (by their middles: they are not equally high)
    const rows1 = (q: string) => { const a = [...m.querySelectorAll<HTMLElement>(q)].filter(e => e.offsetHeight).map(e => e.offsetTop + e.offsetHeight / 2); return !a.length || Math.max(...a) - Math.min(...a) < rem * 0.8; };
    const tight = () => !rows1('.opts>.opt2') || !rows1('.qs>.lab, .qs>.seg, .qs>.tmr');
    if (!small && root.classList.contains('more') && tight()) { put1('nol'); if (elem && tight()) put1('noq'); if (tight()) { on('nol', false); on('noq', false); put1('fold'); if (tight()) put1('nol'); if (tight()) put1('noq'); } }
    // (a phone: smaller words, then signs with the chosen one's word under them)
    if (small && !rows1('.opts>.opt2')) { put1('nar'); if (!rows1('.opts>.opt2')) put1('sg'); }
    // (« More »: its sign alone where the word would push the level's name)
    if (small && about) {
      // (by the widest name of the four)
      const tt = m.querySelector<HTMLElement>('.ttl')!, k = m.querySelector('.mxf')!, was = tt.firstChild!.textContent, rg = document.createRange(), near = () => { rg.selectNodeContents(tt); return rg.getBoundingClientRect().right > k.getBoundingClientRect().left - rem * 0.3; };
      tt.firstChild!.textContent = 'Advanced'; if (phone && near()) put1('nob'); if (flat || near()) put1('short'); tt.firstChild!.textContent = was;
    }
    const out = () => { const d = m.querySelector('.dk')!.getBoundingClientRect().right + 1; return [...m.querySelectorAll('.seg, .keys .mxk, .opts .sw')].some(e => e.getBoundingClientRect().right > d); };
    if (small && root.classList.contains('more')) { if (phone && out()) put1('slim'); if (out() || (flat && W < rem * 30)) put1('xs'); }
    if (!phone && !elem && !root.classList.contains('more') && split('.dk>.qs, .dk>.keys') && top('.dk>.keys')[0] > top('.dk>.qs')[0] + rem * 1.5) put1('fold');
    // (only on the smallest phones: s7, the rows of the foot closer; s8, the names of the things go too, so that the keys stay on the screen)
    const most = small ? 8 : 6;
    for (let n = 0; n <= most; n++) {
      if (n) machine.classList.add(`s${n}`);
      bench.className = machine.className; m.innerHTML = '';
      // every shield as high as the highest
      const all = levels.map((l, i) => { const c = div('card', face(l, i, pic)); m.append(c); return c; });
      const dk = all[0].querySelector('.dk')!.getBoundingClientRect(), cb = all[0].getBoundingClientRect(); D = dk.height; slot = { x: dk.left - cb.left, b: cb.bottom - dk.bottom, w: dk.width, h: dk.height };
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
      if (wide && least < 0.86) { wide = false; rows = true; machine.classList.remove('wide'); machine.classList.add('rows'); n = -1; machine.classList.remove('s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'); continue; }
      H = Math.max(...all.map(c => c.offsetHeight));
      // (a little less of the next card, before anything goes from this one)
      thin = 1; rolls(n); if (whole() > room) { thin = 0.62; rolls(n); } if (whole() > room && small && n > 5) { thin = 0.2; rolls(n); }
      if (whole() > room && n < most) continue;
      // (a phone: what is left over goes into the shields, then into the next one's part, so that nothing stands empty under the keys)
      if ((small || upright) && whole() < room) {
        H += Math.min(H * 0.16, Math.max(0, (room - whole()) / (1 + k(n) * 2 / Math.PI * 1.4) - 1)); rolls(n);
        if (small) up += Math.max(0, Math.min((room - whole() - 2) / 0.93, H * 0.54 * 2 / Math.PI - up));
      }
      break;
    }
    lab.remove();
    // (it. 1156) in whole pixels, the card and every strip of it: so the card that turned and the one that stands stand in the same
    // place, and nothing jumps as the drum stops. `b`: where each strip begins
    H = Math.round(H);
    const mid = H / 2 + g * 0.55;
    G = { H, S: H + g, flat: mid, up, dn, b: Array.from({ length: N + 1 }, (_, j) => Math.round(j * H / N)), top: Math.round(up * 0.93 + rem * 0.3 + mid - H / 2), HH: whole() };
    // (a phone sideways: the test's own choices stand up in the card's free corner)
    machine.style.setProperty('--up', `${H - 2 * slot.b - slot.h}px`);
    machine.style.setProperty('--HH', `${G.HH}px`);
    cards = levels.map((l, i) => {
      const strips: Card['strips'] = [], docks: HTMLElement[] = [], html = face(l, i, ''), foot = H - slot.b - slot.h;
      for (let j = 0; j < N; j++) {
        const e = div('strip'), c = div('card', html);
        e.style.height = `${G.b[j + 1] - G.b[j] + 0.7}px`; e.style.display = 'none'; e.inert = true;
        c.style.cssText = `--c:${l.color};height:${H}px;top:${-G.b[j]}px`;
        const d = c.querySelector<HTMLElement>('.dk')!; d.style.height = `${slot.h}px`; if (flat || G.b[j + 1] + 1 > foot - 6) docks.push(d);
        e.append(c); reel.append(e); strips.push(e);
      }
      const solid = div('card solid', html); solid.style.cssText = `display:none;--c:${l.color};height:${H}px;top:${G.top}px`; reel.append(solid); solid.querySelector('.dk')!.remove();
      return { strips, solid, docks };
    });
    dock.style.left = `${reel.offsetLeft + slot.x}px`; dock.style.top = `${G.top + H - slot.b - slot.h}px`; dock.style.width = `${slot.w}px`; dock.style.height = `${slot.h}px`;
    paint();
    shade(); draw();
    // (measured again with its back in front: it stays so)
    if (turned) { over = backOf(to); cards[to].solid.style.visibility = 'hidden'; }
  };

  // ——— the numbers and the keys on the cards that turn ———
  const paint = () => cards.forEach((c, i) => c.docks.forEach(d => { d.innerHTML = pic.replace('--at: 0', `--at: ${put(shown[i])}`); }));
  const sync = () => { const p = picture(); if (p !== pic) { pic = p; paint(); } };
  // a card's number of questions (`run`: its light slides there)
  const tell = (i: number, n: number, run = false) => {
    if (shown[i] === n) return; shown[i] = n; const c = cards[i]; if (!c) return;
    [c.solid, ...c.strips].forEach(e => { const q = e.querySelector<HTMLElement>('.qn'); if (!q) return; q.textContent = String(n); });
    // (the number rolls in once, as it is picked on the card in front. It was a class left on the card: it played again each time the card came back)
    if (i === to && !run) c.solid.querySelector('.qn')?.animate([{ transform: 'translateY(-.75em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: is('(prefers-reduced-motion: reduce)') ? 0 : 500, easing: 'cubic-bezier(.3,.7,.3,1)' });
    c.docks.forEach(d => { d.classList.toggle('run', run); d.querySelector<HTMLElement>('.seg')?.style.setProperty('--at', put(n)); });
  };

  // (Julian) the cards that went out: 10 again, for when they come back. Going up, the old card is gone and nobody sees it; going down, its foot
  // stays in sight above: there the light slides back to 10, as the drum falls into its place
  const forget = () => shown.forEach((n, i) => { if (i !== to && n !== 10) tell(i, 10, true); });

  // ——— the card turned over ———
  // `turned`: its back is in front; `turning`: ends the turn at once; `next`: what waits for it to lie down
  let turned = false, turning = null as null | (() => void), next = null as null | (() => void), over = null as HTMLElement | null;
  const backOf = (i: number) => {
    const l = levels[i], b = div('card back', `<div class="hd"><div><div class="ttl">Good to know</div><div class="tag">${l.label} · ${esc(l.tag)}</div></div>${flipKey('Back')}</div><div class="facts">${about!(i).map(a => `<div class="fa">${icon(a.icon, 1.9)}<div><b>${esc(a.name)}</b>${a.text ? `<span>${esc(a.text)}</span>` : ''}${(a.rows ?? []).map(([x, y]) => `<span class="ro"><b>${esc(x)}</b><i>${esc(y)}</i></span>`).join('')}</div></div>`).join('')}</div>`);
    b.style.cssText = `--c:${l.color};height:${G.H}px;top:${G.top}px`; reel.append(b);
    // (one size of letters for all of it, the biggest that fits)
    const box = b.querySelector<HTMLElement>('.facts')!;
    const over = () => box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1; let f = 1.18;
    do { f -= 0.03; b.style.setProperty('--bf', f.toFixed(2)); } while (f > 0.72 && over());
    // (the smallest phones: not smaller than that; the words go up under the finger)
    if (over()) { b.style.setProperty('--bf', '.8'); box.classList.add('long'); }
    return b;
  };
  const lie = () => {
    const c = cards[to]; turning = null; root.classList.toggle('turned', turned); c.solid.style.visibility = turned ? 'hidden' : '';
    if (!turned) { over?.remove(); over = null; }
    draw(); if (late) { late = false; build(); }
    const f = next; next = null; f?.();
  };
  const turn = (on: boolean, then?: () => void) => {
    if (then) next = then;
    if (turning) return;
    if (on === turned) { const f = next; next = null; f?.(); return; }
    if (!about || drag || intro !== null || Math.abs(pos - to) > 0.001) return;
    const c = cards[to], key = document.activeElement?.closest('.mxf'); turned = on; if (on) { over?.remove(); over = backOf(to); } if (!over) return;
    root.classList.add('turned');
    const land = () => { lie(); if (key) (on ? over : c.solid)?.querySelector<HTMLElement>('.mxf')?.focus({ preventScroll: true }); };
    if (is('(prefers-reduced-motion: reduce)')) { land(); return; }
    turning = turnCard(c.solid, over, on, land); draw();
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
  // (it. 1156, Julian: "the numbers, the keys and the line above them blink as it arrives") the real numbers and keys are put INTO the card that
  // stands, one piece with it, and wait over the drum, unseen, while it turns. Laid over the card they were a layer of their own: faded in
  // apart from it, and a part of a pixel away. (React made them and goes on writing in them; it doesn't mind where in the drum they stand)
  const house = (into: HTMLElement) => {
    if (dock.parentElement === into) return;
    const f = dock.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
    into.append(dock); f?.focus({ preventScroll: true });
  };
  function draw() {
    const mid = G.top + G.H / 2, still = intro === null && !drag && Math.abs(pos - to) * G.S < 0.2 && Math.abs(vel) < 0.01, all = levels.length;
    if (!still) house($('.well'));
    cards.forEach((c, i) => {
      // (coming in, the drum goes round and round: each shield stands at the turn nearest to the window)
      const slot = intro !== null ? i + all * Math.round((pos - i) / all) : i, off = (slot - pos) * G.S, front = still && i === to;
      // (it. 1156, Julian: "the edges glint as the drum arrives") the card that stands comes in softly over the one that turned, which stays under
      // it: the two are drawn a part of a pixel apart, and changed at once every edge and letter gave a start
      if (front !== (c.solid.style.display !== 'none')) { c.solid.style.display = front ? '' : 'none'; if (front) { house(c.solid); c.solid.animate([{ opacity: 0 }, { opacity: 1 }], 200); } }
      c.strips.forEach((e, j) => {
        if (Math.abs(off) > G.H * 1.6 || (i === to && (turned || turning))) { e.style.display = 'none'; return; }
        const [y, z, t] = place(off + G.H / 2 - (G.b[j] + G.b[j + 1]) / 2);
        if (Math.abs(t) > 1.5) { e.style.display = 'none'; return; }
        e.style.display = ''; e.style.transform = `translate3d(0,${mid - y - (G.b[j + 1] - G.b[j]) / 2}px,${z}px) rotateX(${t * 180 / Math.PI}deg)`;
      });
    });
    // (the real keys: over the card in front, there only while it stands; they can be pressed a moment before)
    dock.classList.toggle('off', !still); dock.classList.toggle('far', intro !== null || !!drag?.moved || Math.abs(pos - to) > 0.1);
    if (still) { dock.style.setProperty('--c', levels[to].color); dock.style.setProperty('--lc', levels[to].color); }
    link();
  }
  // what goes with the drum, as if by the same wheel: the light slides on the ladder, its colour turning into the next one's. Always
  // the same way, for all four
  function link() {
    const q = Math.max(-1, Math.min(last, lag)), lo = Math.floor(q), f = q - lo, e = soft(f), mid = lo + e, a = Math.max(0, lo), b = Math.min(last, lo + 1), inn = clamp(1 + q);
    const top = stops[a].offsetTop + (stops[b].offsetTop - stops[a].offsetTop) * e, c = `color-mix(in srgb,${levels[b].color} ${Math.round(e * 100)}%,${levels[a].color})`;
    root.style.setProperty('--lc', c);
    disc.style.opacity = String(inn); disc.style.background = c; disc.style.boxShadow = `0 0 12px color-mix(in srgb,${c} 55%,transparent)`;
    disc.style.transform = `translateY(${top}px) scale(${1 - 0.1 * Math.sin(Math.PI * f)},${1 + 0.28 * Math.sin(Math.PI * f)})`;
    stops.forEach((s, i) => { const n = clamp(Math.abs(mid - i) * 1.7); (s.lastElementChild as HTMLElement).style.opacity = String((1 - n) * inn); (s.firstElementChild as HTMLElement).style.opacity = String(Math.max(n, 1 - inn)); });
  }

  // ——— the moving ———
  // (at rest: what had to be measured again meanwhile)
  const rest = () => { forget(); if (late && !turning) { late = false; build(); } else draw(); };
  function tick(t: number) {
    raf = 0; const dt = Math.min(0.032, Math.max(0, (t - then) / 1000)); then = t;
    if (intro !== null) { const u = Math.max(0, Math.min(1, (t - intro) / WINDOW)); pos = to - TURN * (1 - easeIn(u)); if (u >= 1) { intro = null; pos = lag = to; vel = lagV = 0; rest(); return; } }
    // (the light and the words: a slower wheel behind the drum, calm, never past its place)
    if (intro !== null) { lag = to === 0 ? Math.min(0, pos) : -1 + clamp(pos - to + 1) * (to + 1); lagV = 0; } else for (let i = 0; i < 4; i++) { lagV += (-62 * (lag - pos) - 15.75 * lagV) * dt / 4; lag += lagV * dt / 4; }
    if (drag?.rail) { lag = pos; lagV = 0; }
    const calm = Math.abs(lag - pos) < 0.002 && Math.abs(lagV) < 0.01; if (calm && intro === null) lag = pos;
    if (intro === null && !drag) { // a heavy drum that falls into its notch: it goes a hair past it and comes back
      for (let i = 0; i < 4; i++) { vel += (-120 * (pos - to) - 15 * vel) * dt / 4; pos += vel * dt / 4; }
      if (Math.abs(pos - to) < 0.06) forget();
      if (Math.abs(pos - to) * G.S < 0.03 && Math.abs(vel) < 0.002) { pos = to; vel = 0; if (calm) { lag = pos; rest(); return; } }
    }
    draw(); if (!drag || intro !== null || !calm) go();
  }
  function go() { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick); } }
  // (Julian) another level, whichever way: it comes in with 10 questions. The one that goes out keeps its number while it is seen leaving:
  // `forget` puts it back
  const level = (n: number) => { if (n === to) return; to = n; tell(n, 10); onLevel(n); };
  // (touched while it still comes in: it no longer waits, it falls into place)
  const settle = () => { if (intro === null) return; intro = null; pos -= levels.length * Math.round((pos - to) / levels.length); vel = 0; lag = Math.max(-1, Math.min(last, lag)); go(); };
  const step = (d: number) => { if (turned || turning) { turn(false, () => step(d)); return; } settle(); const n = to + d; if (n < 0 || n > last) { vel += d * 1.5; go(); return; } level(n); go(); };

  let flat = null as { x: number; y: number; id: number; key: boolean; long: boolean } | null;
  // the hand: a finger or the mouse holds the drum; drawn down, the next one comes from above
  const down = (e: PointerEvent) => { if (e.button || (e.target as HTMLElement).closest('.qs')) return;
    // (the back in front: a press turns it back; drawn up or down, the drum turns once it is back)
    if (turned || turning) { if (!(e.target as HTMLElement).closest('.rail')) flat = { x: e.clientX, y: e.clientY, id: e.pointerId, key: !!(e.target as HTMLElement).closest('.mxf'), long: !!(e.target as HTMLElement).closest('.long') }; return; }
    settle();
    // (it. 1157, Julian) on the ladder of icons the hand holds the light: it stays under the finger, up is up, one icon a level. `rail`: how far apart they are
    const rail = (e.target as HTMLElement).closest('.rail') && last > 0 ? (stops[0].offsetTop - stops[last].offsetTop) / last : 0;
    drag = { rail, x: e.clientX, y: e.clientY, p: pos, id: e.pointerId, moved: false, t: performance.now(), ly: e.clientY, v: 0 }; vel = 0; };
  const move = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = e.clientY - drag.y; if (!drag.moved) { const x = Math.abs(e.clientX - drag.x); if (Math.max(Math.abs(d), x) < 5) return; if (x > Math.abs(d)) { drag = null; go(); return; } drag.moved = true; machine.setPointerCapture(drag.id); machine.classList.add('held'); }
    const n = performance.now(); drag.v = (e.clientY - drag.ly) / Math.max(1, n - drag.t); drag.t = n; drag.ly = e.clientY;
    const far = drag.rail ? last : 1, lo = Math.max(0, to - far), hi = Math.min(last, to + far), give = (x: number) => 0.16 * (1 - Math.exp(-x / 0.35)); let p = drag.p + (drag.rail ? -d / drag.rail : d / G.S);
    if (p < lo) p = lo - give(lo - p); if (p > hi) p = hi + give(p - hi);
    pos = p; if (drag.rail) { lag = p; lagV = 0; } draw(); go();
  };
  const lift = (e: PointerEvent) => {
    if (flat && e.pointerId === flat.id) {
      const f = flat, dy = e.clientY - f.y, dx = e.clientX - f.x; flat = null; if (e.type === 'pointercancel' || turning) return;
      if (f.long && Math.abs(dy) > 8) return; if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) { noClick(); step(dy > 0 ? 1 : -1); } else if (!f.key && Math.abs(dx) < 8 && Math.abs(dy) < 8) turn(false);
      return;
    }
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; machine.classList.remove('held'); if (d.moved) noClick();
    if (!d.moved && d.rail) { go(); return; } // (a press: `pick`)
    if (!d.moved) { const y = e.clientY - machine.getBoundingClientRect().top; if (e.type === 'pointerup') { if (y < G.top - 4) step(1); else if (y > G.top + G.H + 4 && y < G.HH) step(-1); } go(); return; }
    // (let go on the ladder: the nearest one; a quick or a short slide, the next one that way)
    if (d.rail) { const n = Math.round(pos), way = Math.sign(pos - to); level(Math.max(0, Math.min(last, n !== to ? n : Math.abs(pos - to) > 0.28 || Math.abs(d.v) > 0.35 ? to + way : to))); go(); return; }
    const m = pos - to; if (Math.abs(m) > 0.16 || Math.abs(d.v) > 0.45) level(Math.max(0, Math.min(last, to + (Math.abs(d.v) > 0.45 ? Math.sign(d.v) : Math.sign(m)))));
    vel = d.v * 1000 / G.S * 0.6; go();
  };
  // two fingers on a trackpad, or a mouse wheel: up, the next one; one push, one shield
  const push = onePush(step), wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) && !(e.target as HTMLElement).closest('.qs, .long')) push(e); }; // (left and right: how many questions, useCountSlide.ts)
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && turned) { e.stopPropagation(); turn(false); return; } if ((e.target as HTMLElement).closest('.dk')) return; const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); step(d); } };
  const pick = (e: Event) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.stop'); if (b) { const n = Number(b.dataset.i); if (turned || turning) { turn(false, () => { level(n); go(); }); return; } settle(); level(n); go(); } };
  const flip = (e: Event) => { if ((e.target as HTMLElement).closest('.mxf')) turn(!turned); };
  machine.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', lift); window.addEventListener('pointercancel', lift);
  machine.addEventListener('wheel', wheel, { passive: false }); machine.addEventListener('keydown', key); rail.addEventListener('click', pick); machine.addEventListener('click', flip);
  // the frame changes size (a phone turned, the window drawn): measured again
  let seen = '', timer = 0;
  const frame = root.closest<HTMLElement>('.steps-scroll') ?? document.body, size = () => `${frame.clientWidth} ${frame.clientHeight} ${window.innerWidth} ${window.innerHeight}`;
  const again = () => { if (size() === seen) return; window.clearTimeout(timer); timer = window.setTimeout(fit, 120); };
  function fit() { seen = size(); if (raf || drag || turning) { late = true; return; } pos = lag = to; vel = lagV = 0; build(); }
  const ro = new ResizeObserver(again); ro.observe(frame); window.addEventListener('resize', again);

  const calm = is('(prefers-reduced-motion: reduce)');
  if (spin && !calm) {
    // (the window may have set off a moment before: the drum joins it where it is; if it already stands, the drum turns by itself)
    const frame = root.closest('[data-test-frame]')?.getAnimations?.().find(a => a.playState === 'running' && Number(a.effect?.getTiming().duration) === WINDOW), ago = Number(frame?.currentTime ?? 0);
    intro = performance.now() - (ago < WINDOW * 0.6 ? ago : 0); pos = to - TURN; lag = -1;
  }
  seen = size(); build(); if (intro !== null) go();
  return {
    count: n => tell(to, n),
    to(n) { if (n === to) return; to = n; go(); },
    time(t) { if (t === limit) return; limit = t; root.querySelectorAll<HTMLElement>('.machine .tm').forEach(e => { e.textContent = t; }); },
    sync,
    fit,
    stop() {
      if (raf) cancelAnimationFrame(raf); window.clearTimeout(timer); ro.disconnect(); window.removeEventListener('resize', again);
      machine.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', lift); window.removeEventListener('pointercancel', lift);
      machine.removeEventListener('wheel', wheel); machine.removeEventListener('keydown', key); rail.removeEventListener('click', pick); machine.removeEventListener('click', flip); next = null; turning?.(); house($('.well')); reel.innerHTML = rail.innerHTML = '';
    },
  };
}
