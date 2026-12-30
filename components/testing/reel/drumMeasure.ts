// (it. 1181, moved out of drum.ts) the levels' drum: the room there is on this screen, the layout for it (its classes on the page), the size of the letters,
// the height of a shield and of the two rolls
import type { DrumLevel } from './drumKinds';
import { div, is, topOf } from './drumParts';

const PHONE = '(max-width: 39.9rem) and (min-height: 30.01rem), (max-width: 39.9rem) and (orientation: portrait)', FLAT = '(max-height: 30rem)', ROOMY = '(min-width: 60rem) and (min-height: 37.5rem)', BIG = '(min-width: 64rem) and (min-height: 46rem)', WIDE = '(min-width: 64rem)';

/** `face`: a card's html; `clear`: the drum is emptied; `fresh`: the numbers and keys as a picture, taken again */
type From = { root: HTMLElement; stage: HTMLElement; machine: HTMLElement; reel: HTMLElement; dock: HTMLElement; levels: readonly DrumLevel[]; also: readonly DrumLevel[]; elem: boolean; face: (l: DrumLevel, i: number, dk: string) => string; clear: () => void; fresh: () => string };
export type Room = { flat: boolean; H: number; /** the whole window's height */ HH: number; up: number; dn: number; g: number; rem: number; /** where the numbers and keys stand on a card */ slot: { x: number; b: number; w: number; h: number } };
export function measureDrum({ root, stage, machine, reel, dock, levels, also, elem, face, clear, fresh }: From): Room | null {
  const phone = is(PHONE), flat = !phone && is(FLAT), wideRoom = is(ROOMY), tall = window.innerHeight > window.innerWidth, rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const on = (c: string, v: boolean) => root.classList.toggle(c, v), hist = root.querySelector<HTMLElement>('.hist');
  on('elem', elem); on('nar', false); on('sg', false); on('xs', false); on('short', false); on('nob', false); on('brief', false); on('one', dock.querySelectorAll('.opts>.opt2').length === 1); on('fold', false); on('more', !!dock.querySelector('.opts')); on('ph', phone); on('fl', flat); on('big', is(BIG)); on('w64', is(WIDE)); on('low', phone && window.innerHeight < 576); on('terse', !phone && !tall && window.innerHeight < 48 * 16);
  const st = stage.clientWidth;
  if (!st) return null;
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
  clear();
  const w = reel.clientWidth, k = (n: number) => (n < 5 ? 0.54 : n < 6 ? 0.34 : 0.25) * thin;
  let thin = 1, H = 0, up = 0, dn = 0, D = 0, slot = { x: 0, b: 0, w: 0, h: 0 }; const pic = fresh();
  const whole = () => H + up * 0.93 + dn * 0.95 + g * 1.1 + rem * 0.6, rolls = (n: number) => { up = (H - D) * k(n) * 2 / Math.PI; dn = Math.min(up * 0.5, rem * (n < 4 ? 3 : 1.6)); };
  machine.classList.remove('s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8');
  // (measured apart, on the page itself: the frame may still be coming in, turned or small)
  const lab = div(root.className), bench = div(''), m = div('measure');
  lab.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none'; m.style.width = `${w}px`; lab.append(bench); bench.append(m); document.body.append(lab);
  const zoom = (i: number, f: number) => { machine.style.setProperty(`--f${i}`, String(f)); bench.style.setProperty(`--f${i}`, String(f)); };
  // (the test's own choices on one row: without their names, then each one as a single key)
  bench.className = machine.className; m.innerHTML = `<div class="card">${face(levels[0], 0, pic)}</div>`;
  const top = (q: string) => [...m.querySelectorAll<HTMLElement>(q)].map(e => e.offsetTop), split = (q: string) => new Set(top(q)).size > 1, put1 = (c: string) => { on(c, true); lab.className = root.className; };
  // (a wide screen: beside the two keys, with short words, then above the keys. A phone: smaller words, then signs with the chosen one's word under them)
  const out = () => { const d = m.querySelector('.dk')!.getBoundingClientRect().right + 1; return [...m.querySelectorAll('.seg, .keys .mxk, .sw')].some(e => e.getBoundingClientRect().right > d); };
  if (!small && root.classList.contains('more') && out()) { put1('brief'); if (out()) { on('brief', false); put1('fold'); if (out()) put1('brief'); } }
  if (phone && split('.opts>.opt2')) { put1('nar'); if (split('.opts>.opt2')) put1('sg'); }
  if (small) {
    // (by the widest name of the four)
    const tt = m.querySelector<HTMLElement>('.ttl')!, k = m.querySelector('.mxf')!, was = tt.firstChild!.textContent, rg = document.createRange(), near = () => { rg.selectNodeContents(tt); return rg.getBoundingClientRect().right > k.getBoundingClientRect().left - rem * 0.3; };
    tt.firstChild!.textContent = 'Advanced'; if (phone && near()) put1('nob'); if (flat || near()) put1('short'); tt.firstChild!.textContent = was;
  }
  if (small) { if (phone && out()) put1('slim'); if (out() || (flat && W < rem * 30)) put1('xs'); }
  if (!phone && !elem && !root.classList.contains('more') && split('.dk>.qs, .dk>.keys') && top('.dk>.keys')[0] > top('.dk>.qs')[0] + rem * 1.5) put1('fold');
  // (only on the smallest phones: s7, the rows of the foot closer; s8, the names of the things go too, so that the keys stay on the screen)
  const most = small ? 8 : 6;
  for (let n = 0; n <= most; n++) {
    if (n) machine.classList.add(`s${n}`);
    bench.className = machine.className; m.innerHTML = '';
    // every shield as high as the highest
    const all = [...levels, ...also].map((l, i) => { const c = div('card', face(l, i % levels.length, pic)); m.append(c); return c; });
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
  H = Math.round(H);
  return { flat, H, HH: whole(), up, dn, g, rem, slot };
}
