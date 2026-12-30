// (it. 1184, Julian: "once we know what is multiplied, the animation exactly as Multiplication has it") the digits written on the paper fly to their places on
// the big board, where the same numbers already stand (unseen until they land); then the board's own explanation begins (MathExplorer.tsx)
import type { Flying } from './pad';
import { boxOf } from './reader';

const FLY = 900, STEP = 70, WAIT = 1000, NS = 'http://www.w3.org/2000/svg';
const frame = (): Promise<number> => new Promise(r => requestAnimationFrame(r));

/** `to`: the board's digits, the top number's first; they may still be on their way to their places */
export async function flyDigits(from: Flying[], to: () => HTMLElement[]): Promise<void> {
  if (!from.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let els: HTMLElement[] = [], was = '', still = 0; const t0 = performance.now(), hide = () => els.forEach(e => { e.style.opacity = '0'; });
  while (performance.now() - t0 < WAIT && still < 4) {
    await frame(); els = to(); if (els.length !== from.length) { still = 0; continue; } hide();
    const now = els.map(e => { const r = e.getBoundingClientRect(); return `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}`; }).join(' '); still = now === was ? still + 1 : 0; was = now;
  }
  if (els.length !== from.length) { els.forEach(e => { e.style.opacity = ''; }); return; }
  const sky = document.createElement('div'); sky.setAttribute('data-flying', ''); sky.setAttribute('aria-hidden', 'true'); sky.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden'; document.body.append(sky);
  await Promise.all(from.map(async (f, i) => {
    const b = boxOf(f.lines), r = els[i].getBoundingClientRect(), pad = f.thick, svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.w + 2 * pad} ${b.h + 2 * pad}`); svg.style.cssText = `position:absolute;left:${b.x - pad}px;top:${b.y - pad}px;width:${b.w + 2 * pad}px;height:${b.h + 2 * pad}px;overflow:visible`;
    path.setAttribute('d', f.lines.map(l => 'M' + l.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')).join('')); path.setAttribute('fill', 'none'); path.setAttribute('stroke', '#fff'); path.setAttribute('stroke-width', String(f.thick)); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
    svg.append(path); sky.append(svg);
    // (as tall as the board's own digit, on its middle; a little arch on the way)
    const k = (r.height * 0.6) / Math.max(b.h, b.w * 0.8, 1), dx = r.left + r.width / 2 - b.cx, dy = r.top + r.height / 2 - b.cy, up = -Math.min(60, Math.abs(dx) * 0.12 + 14);
    const go = svg.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 + up}px) scale(${(1 + k) / 2})`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { duration: FLY, delay: 120 + i * STEP, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'both' });
    await go.finished.catch(() => undefined);
    els[i].style.transition = 'opacity 0.22s'; els[i].style.opacity = '1'; await svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished.catch(() => undefined);
  }));
  sky.remove(); els.forEach(e => { e.style.opacity = ''; e.style.transition = ''; });
}
