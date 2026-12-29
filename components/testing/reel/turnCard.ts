// (it. 1161, Julian: "that lovely turn, in 3D, in relief, round its axis, as at Explore") the level's card turns over: it goes back a little as it turns, so that it
// stays in the window, thick, its edge lit from above (ui/rim.ts). At rest there is no 3D at all: the front, or the back, lies flat in its place
import { slabsOf } from '../../ui/rim';

const MS = 950, STEPS = 48;
const ease = (u: number) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2, x = 3 * (1 - m) * (1 - m) * m * 0.45 + 3 * (1 - m) * m * m * 0.25 + m * m * m; if (x < u) a = m; else b = m; } const m = (a + b) / 2; return 3 * (1 - m) * (1 - m) * m * 0.05 + 3 * (1 - m) * m * m + m * m * m; }; // cubic-bezier(0.45, 0.05, 0.25, 1), Explore's

/** Turns `front` over to `back` (`on`), or back again; both lie in the same place in a 3D space. `done` when it lies flat */
export function turnCard(front: HTMLElement, back: HTMLElement, on: boolean, done: () => void): () => void {
  const W = front.offsetWidth, H = front.offsetHeight, rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const T = Math.max(1, Math.min(2.1, W / rem * 0.05)) * rem, R = parseFloat(getComputedStyle(front).borderTopLeftRadius) || 16;
  const rim = document.createElement('div'); rim.className = 'rim'; rim.setAttribute('aria-hidden', 'true');
  rim.style.cssText = `top:${front.style.top};width:${W}px;height:${H}px`; rim.style.setProperty('--c', front.style.getPropertyValue('--c'));
  rim.innerHTML = slabsOf(W, H, T, R, 8).map(b => `<i style="width:${b.l.toFixed(2)}px;height:${T.toFixed(2)}px;--lit:${b.lit.toFixed(3)};transform:translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px) rotateZ(${b.th.toFixed(4)}rad) rotateX(90deg)"></i>`).join('');
  front.before(rim);
  const both = [front, back], dims = both.map(e => { const d = document.createElement('div'); d.className = 'dim'; e.append(d); return d; });
  both.forEach(e => { e.style.visibility = ''; e.classList.add('spin'); });
  const at = Array.from({ length: STEPS + 1 }, (_, i) => { const t = ease(i / STEPS) * 180, a = on ? t : 180 - t, side = Math.sin(a * Math.PI / 180); return { side, m: `translateZ(${(-T / 2 - W * 0.5 * side).toFixed(2)}px) rotateY(${a.toFixed(3)}deg)` }; });
  const o: KeyframeAnimationOptions = { duration: MS, easing: 'linear', fill: 'both' };
  const all = [front.animate(at.map(k => ({ transform: `${k.m} rotateY(0deg) translateZ(${T / 2}px)` })), o), back.animate(at.map(k => ({ transform: `${k.m} rotateY(180deg) translateZ(${T / 2}px)` })), o), rim.animate(at.map(k => ({ transform: k.m })), o),
    ...dims.map(d => d.animate(at.map(k => ({ opacity: String((k.side * 0.62).toFixed(3)) })), o))];
  let over = false;
  const end = () => { if (over) return; over = true; all.forEach(a => a.cancel()); rim.remove(); dims.forEach(d => d.remove()); both.forEach(e => e.classList.remove('spin')); done(); };
  all[0].onfinish = end;
  return end;
}
