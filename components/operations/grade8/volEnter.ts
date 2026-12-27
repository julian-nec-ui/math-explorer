"use client";

// (refactor step E1, moved from VolumeBoard.tsx as it was) How a solid comes onto the board and the one before leaves it: six ways, never the same
// twice in a row
import type { RefObject } from 'react';
import { easeCubic as ease } from '../../math/num';
import type { Turn } from './volSpace';

// (it. 953, Julian) never the same way twice in a row: not the one this tab had last time, nor the one just played
export const pickFresh = (m: { tab: number[]; prev: number }, tab: number, ways = 3): number => {
  const all = Array.from({ length: ways }, (_, i) => i);
  let ok = all.filter(x => x !== m.tab[tab] && x !== m.prev);
  if (!ok.length) ok = all.filter(x => x !== m.prev);
  const x = ok[Math.floor(Math.random() * ok.length)];
  m.tab[tab] = x; m.prev = x;
  return x;
};

// the figure `b`: a copy of its picture, in `g`, slides away for a moment from where it was
export const slideAway = (b: HTMLElement | null, g: HTMLElement | null, dir: number): void => {
  const pic = b?.firstElementChild?.cloneNode(true) as HTMLElement | undefined, home = g?.parentElement;
  if (!b || !g || !pic || !home) return;
  const r = b.getBoundingClientRect(), o = home.getBoundingClientRect(), k = home.offsetWidth ? o.width / home.offsetWidth : 1;
  [pic, ...pic.querySelectorAll('[data-vo-spin]')].forEach(x => x.removeAttribute('data-vo-spin'));
  Object.assign(g.style, { left: `${(r.left - o.left) / k}px`, top: `${(r.top - o.top) / k}px`, width: `${b.offsetWidth}px`, height: `${b.offsetHeight}px` });
  g.getAnimations().forEach(a => a.cancel());
  g.replaceChildren(pic);
  g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 70}px)` }], { duration: 460, easing: 'cubic-bezier(.4,0,.7,.6)', fill: 'forwards' }).onfinish = () => g.replaceChildren();
};

// (`v`: 0 half a turn in, 1 rise, 2 page-turn, 3 a swing one way and back, 4 the other way and back, 5 a tilt and back) `st`: where it stops
export const comeIn = (v: number, st: Turn, setTurn: (t: Turn) => void, spinIn: RefObject<number>): void => {
  cancelAnimationFrame(spinIn.current);
  if (v === 0) {
    const t0 = performance.now(), D = 1500;
    // (one half turn, in and out smoothly — never more)
    const step = () => { const x = Math.min(1, (performance.now() - t0) / D), e2 = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; setTurn({ ...st, ay: st.ay + Math.PI * (1 - e2) }); if (x < 1) spinIn.current = requestAnimationFrame(step); };
    step();
  } else if (v <= 2) setTurn(st);
  else {
    // (it. 958) the swings and the tilt: the figure turns in its own way and comes back to where it started
    const t0 = performance.now(), D = v === 5 ? 1700 : 1900;
    const SWING = 0.9, TILT = 0.61;
    const step = () => {
      const x = Math.min(1, (performance.now() - t0) / D), e = ease(x);
      let next: Turn = { ...st };
      if (v === 3 || v === 4) next = { ...st, ay: st.ay + (v === 3 ? 1 : -1) * SWING * Math.sin(2 * Math.PI * e) };
      else { const k = Math.sin(Math.PI * e); next = { ax: st.ax + TILT * k, ay: st.ay + 0.3 * k, az: 0.35 * k }; }
      setTurn(next);
      if (x < 1) spinIn.current = requestAnimationFrame(step); else setTurn(st);
    };
    step();
  }
};
