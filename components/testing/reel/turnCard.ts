// (it. 1161, Julian: "that lovely turn, in 3D, in relief") the level's card turns over: thick, its edge lit (ui/rim.ts), all one piece. At rest there is no 3D
// at all: the front, or the back, lies flat in its place.
// (it. 1165, Julian: "flipped round the X axis, not sideways; then a Z plane, from several sides; at random, so it is not boring") it goes over its top or its bottom
// edge, straight or with a corner first, or sideways as before ("keep the one there is now too"), never the same way twice in a row
import { slabsOf } from '../../ui/rim';

const MS = 950, STEPS = 48;
const ease = (u: number) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2, x = 3 * (1 - m) * (1 - m) * m * 0.45 + 3 * (1 - m) * m * m * 0.25 + m * m * m; if (x < u) a = m; else b = m; } const m = (a + b) / 2; return 3 * (1 - m) * (1 - m) * m * 0.05 + 3 * (1 - m) * m * m + m * m * m; }; // cubic-bezier(0.45, 0.05, 0.25, 1), Explore's

// `up` 1: the top edge comes to the front and down; -1: the bottom edge comes up. `lean`: which corner goes first (0: none)
// `round` y: sideways, to the right (1) or to the left (-1)
const WAYS = [1, -1].flatMap(up => [...[0, 1, -1].map(lean => ({ round: 'x', up, lean })), { round: 'y', up, lean: 0 }]);
let last = -1;
const pick = () => { let i = Math.floor(Math.random() * (last < 0 ? WAYS.length : WAYS.length - 1)); if (last >= 0 && i >= last) i++; last = i; return WAYS[i]; };

// how far back it has to go so that no corner of it leaves its own place on the screen (`P` the perspective, `cx`, `cy` its middle from the eye's line)
function backBy(poses: { a: number; z: number; y: number; side: number }[], W: number, H: number, T: number, P: number, cx: number, cy: number): number {
  const w = W / 2 + 3, h = H / 2 + 3, r = Math.PI / 180;
  const fits = (K: number) => poses.every(({ a, z, y, side }) => {
    const [ca, sa, cz, sz, cy1, sy1] = [Math.cos(a * r), Math.sin(a * r), Math.cos(z * r), Math.sin(z * r), Math.cos(y * r), Math.sin(y * r)];
    return [-1, 1].every(i => [-1, 1].every(j => [-1, 1].every(k => {
      const px = i * W / 2, py = j * H / 2, pz = k * T / 2, y1 = py * ca - pz * sa, z1 = py * sa + pz * ca, x2 = px * cy1 + z1 * sy1, z2 = z1 * cy1 - px * sy1, X = x2 * cz - y1 * sz, Y = x2 * sz + y1 * cz, Z = z2 - T / 2 - K * side;
      if (Z > P * 0.8) return false;
      const s = P / (P - Z); return Math.abs((X + cx) * s - cx) <= w && Math.abs((Y + cy) * s - cy) <= h;
    })));
  });
  let lo = 0, hi = (W + H) * 2; if (fits(0)) return 0; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; } return hi;
}

/** Turns `front` over to `back` (`on`), or back again; both lie in the same place in a 3D space. `done` when it lies flat */
export function turnCard(front: HTMLElement, back: HTMLElement, on: boolean, done: () => void): () => void {
  const W = front.offsetWidth, H = front.offsetHeight, rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const { round, up, lean } = pick(), flat = round === 'y';
  const T = Math.max(1, Math.min(2.1, W / rem * 0.05)) * rem, R = parseFloat(getComputedStyle(front).borderTopLeftRadius) || 16;
  const rim = document.createElement('div'); rim.className = 'rim'; rim.setAttribute('aria-hidden', 'true');
  rim.style.cssText = `top:${front.style.top};width:${W}px;height:${H}px`; rim.style.setProperty('--c', front.style.getPropertyValue('--c'));
  // (over its top or its bottom: both are lit alike, whichever comes to the front; sideways the light is from above, as it was)
  rim.innerHTML = slabsOf(W, H, T, R, 8).map(b => `<i style="width:${b.l.toFixed(2)}px;height:${T.toFixed(2)}px;--lit:${(flat ? b.lit : 0.72 + 0.32 * Math.abs(Math.cos(b.th))).toFixed(3)};transform:translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px) rotateZ(${b.th.toFixed(4)}rad) rotateX(90deg)"></i>`).join('');
  front.before(rim);
  const both = [front, back], dims = both.map(e => { const d = document.createElement('div'); d.className = 'dim'; e.append(d); return d; });
  both.forEach(e => { e.style.visibility = ''; e.classList.add('spin'); });
  const most = Math.min(19, Math.asin(Math.min(1, 0.62 * H / W)) * 180 / Math.PI), room = front.offsetParent as HTMLElement | null, eye = room?.closest<HTMLElement>('.well');
  const poses = Array.from({ length: STEPS + 1 }, (_, i) => { const t = ease(i / STEPS) * 180, a = on ? t : 180 - t, side = Math.sin(t * Math.PI / 180); const by = up * (on ? a : -a); return flat ? { a: 0, z: 0, y: by, side } : { a: -by, z: lean * most * side, y: -lean * up * 11 * side, side }; });
  const f = front.getBoundingClientRect(), e = eye?.getBoundingClientRect(), P = (eye && parseFloat(getComputedStyle(eye).perspective)) || 1500;
  const K = flat ? W / 2 : backBy(poses, W, H, T, P, e ? f.left + W / 2 - e.left - e.width * 0.5 : 0, e ? f.top + H / 2 - e.top - e.height * 0.52 : 0);
  const at = poses.map(({ a, z, y, side }) => ({ side, m: `translateZ(${(-T / 2 - K * side).toFixed(2)}px) rotateZ(${z.toFixed(3)}deg) rotateY(${y.toFixed(3)}deg) rotateX(${a.toFixed(3)}deg)` }));
  const half = flat ? 'rotateY' : 'rotateX';
  const o: KeyframeAnimationOptions = { duration: MS, easing: 'linear', fill: 'both' };
  const all = [front.animate(at.map(k => ({ transform: `${k.m} ${half}(0deg) translateZ(${T / 2}px)` })), o), back.animate(at.map(k => ({ transform: `${k.m} ${half}(180deg) translateZ(${T / 2}px)` })), o), rim.animate(at.map(k => ({ transform: k.m })), o),
    ...dims.map(d => d.animate(at.map(k => ({ opacity: String((k.side * 0.62).toFixed(3)) })), o))];
  let over = false;
  const end = () => { if (over) return; over = true; all.forEach(a => a.cancel()); rim.remove(); dims.forEach(d => d.remove()); both.forEach(e => e.classList.remove('spin')); done(); };
  all[0].onfinish = end;
  return end;
}
