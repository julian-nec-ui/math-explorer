// (it. 1185, Julian: "a scroll exactly as on the tests' difficulty, lit in the middle, in the colour of the window") the bar on the paper's right edge: the same
// rod as on the back of a level's card (testing/reel/edgeBar.ts, .ebar), for a paper that is drawn, not scrolled by the browser (pad.ts)
import type { Page } from './padKinds';

export type PaperBar = { show: (p: Page) => void; place: () => void };
export function paperBar(bar: HTMLElement, paper: HTMLElement, to: (top: number) => void): PaperBar {
  const knob = bar.firstElementChild as HTMLElement; let p: Page = { long: 1, seen: 1, top: 0 }, hold = null as { y: number; top: number } | null;
  const over = (): number => p.long - p.seen, way = (): number => Math.max(1, bar.clientHeight - knob.offsetHeight);
  const look = (): void => { bar.classList.toggle('has', over() > 4); const d = window.devicePixelRatio || 1; knob.style.transform = `translateY(${Math.round(way() * Math.min(1, p.top / Math.max(1, over())) * d) / d}px)`; };
  bar.addEventListener('pointerdown', e => {
    e.preventDefault(); const k = knob.getBoundingClientRect(); if (e.clientY < k.top || e.clientY > k.bottom) to(((e.clientY - bar.getBoundingClientRect().top - k.height / 2) / way()) * over());
    hold = { y: e.clientY, top: p.top }; bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', e => { if (hold) to(hold.top + ((e.clientY - hold.y) / way()) * over()); });
  const drop = (): void => { hold = null; }; bar.addEventListener('pointerup', drop); bar.addEventListener('pointercancel', drop);
  return {
    show: q => { p = q; look(); },
    // (its middle on the paper's edge line)
    place: () => { bar.style.left = `${paper.offsetLeft + paper.offsetWidth - 0.5}px`; bar.style.top = `calc(${paper.offsetTop}px + 1rem)`; bar.style.height = `calc(${paper.offsetHeight}px - 2rem)`; look(); },
  };
}
