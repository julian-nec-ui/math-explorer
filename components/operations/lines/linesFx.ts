// (refactor it. 957) pieces of Slope & Lines taken out of LinesBoard.tsx as they were: the value flying from the plaque
// into the equation, the magnifier's glide of the graph's view box, and the view box around a part of the graph
import { useEffect, useRef, useState } from 'react';
import { runClock } from '../../math/timing';
import { SANS, X, Y, W, H, PL, PB } from './linesGeo';

export type VB = [number, number, number, number];

// (it. 637, Julian) Read graph: the value found flying from the plaque into the equation
export const flyValue = (plaque: HTMLElement | null, to: HTMLElement | null, text: string, color: string) => new Promise<void>(done => {
  const vals = plaque?.querySelectorAll<HTMLElement>('[data-val]');
  const from = vals?.[vals.length - 1];
  if (!from || !to) { done(); return; }
  const a = from.getBoundingClientRect(), t = to.getBoundingClientRect();
  const el = document.createElement('div');
  el.textContent = text;
  Object.assign(el.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, color, font: `900 ${getComputedStyle(from).fontSize} ${SANS}`, zIndex: '80', pointerEvents: 'none', whiteSpace: 'nowrap', textShadow: `0 0 12px ${color}99` });
  document.body.appendChild(el);
  const dx = t.left + t.width / 2 - (a.left + a.width / 2), dy = t.top + t.height / 2 - (a.top + a.height / 2);
  const lift = Math.min(90, Math.abs(dx) * 0.25 + 40);
  const anim = el.animate([
    { transform: 'translate(0, 0) scale(1)' },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) scale(1.3)`, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(1)` },
  ], { duration: 1150, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
  // (also ended by a timer: a page in the background may not run the animation)
  let over = false;
  const end = () => { if (over) return; over = true; el.remove(); done(); };
  anim.onfinish = end;
  window.setTimeout(end, 1500);
});

// (it. 632, Julian) the magnifier: the part of the graph shown (its viewBox) glides to the part spoken of
export function useViewBoxGlide(FULL: VB) {
  const [vb, setVb] = useState<VB>(FULL);
  const vbRef = useRef(vb);
  const zoomRef = useRef(false);
  const glideRaf = useRef(0);
  const zoomTo = (to: VB, ms = 900) => {
    if (!zoomRef.current) return;
    cancelAnimationFrame(glideRaf.current);
    const from = vbRef.current.slice() as VB, run = runClock();
    const step = () => {
      const p = Math.min(1, run() / ms), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const now = from.map((a, i) => a + (to[i] - a) * e) as VB;
      vbRef.current = now; setVb(now);
      if (p < 1) glideRaf.current = requestAnimationFrame(step);
    };
    glideRaf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(glideRaf.current), []);
  return { vb, zoomRef, zoomTo };
}

// (it. 655, 730, 742) the view box around a part of the graph (graph units), the svg's shape kept; k = the graph's scale
export const aroundView = (k: number, x1: number, y0: number, y1: number): [number, number, number, number] => {
  const kk = Math.max(0.1, k);
  // (margins in screen px: above the part, under it, and at its right for the points' labels)
  const top = 34 / kk, bot = 30 / kk, right = 70 / kk;
  const bw = Math.max(1, X(x1) - X(0)), bh = Math.max(1, Y(y0) - Y(y1));
  // (it. 742, Julian: held sideways only two units were left in sight) a phone held sideways magnifies at most 3×
  const zMax = typeof window !== 'undefined' && window.innerWidth > window.innerHeight && window.matchMedia('(max-height: 37.49rem)').matches ? 3 : 8;
  let z = Math.max(1, Math.min((W - PL - right) / bw, (H - PB - top - bot) / bh, zMax));
  // (it. 730) nearly the whole graph: the origin kept in its corner — stepping back just enough that the part's top
  // and the x-axis with its numbers are both in sight
  const wantOrigin = y0 <= Math.max(1, (y1 - y0) * 0.35) || z < 1.3;
  if (wantOrigin) z = Math.max(1, Math.min(z, (H - PB - top) / Math.max(1, Y(0) - Y(y1))));
  const vw = W / z, vh = H / z;
  const vx = X(0) - PL / z;
  // the origin in its corner (the x-axis at its place) if the part's top is then in sight; otherwise the part's top
  // just under the top edge
  const vyOrigin = Y(0) + PB / z - vh;
  // (it. 730, Julian) only when the part starts near the x-axis: a line starting high (y = x + 20) is looked at where it
  // is, not from 0 up (the x-axis' rule stays pinned at the bottom with its numbers)
  // (a view of nearly the whole graph keeps the origin too — the x-axis' rule is only pinned when magnified)
  const vy = wantOrigin ? vyOrigin : Y(y1) - top / z;
  return [vx, vy, vw, vh];
};
