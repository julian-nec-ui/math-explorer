"use client";

// (it. 1137, Julian: "on a phone and a tablet the keys that turn the shape stand under all the sums: one has to scroll to find them; … the sums only when
// it explains, in the window we had, with its scroll, and they stay until New Numbers") Volume, Areas of Solids on a finger's screen: at rest the shape
// and what moves it, no sums; Explain to Me opens this window — what is under it glides down — and the lines come in it one by one, the newest always in
// sight; New Numbers / Stop close it and the keys glide back up. A computer is as it was
import { useEffect, useLayoutEffect, useRef, type ReactElement, type ReactNode, type RefObject } from 'react';
import { pauseState, seek } from '../../math/timing';
import { ownArea } from '../../explorer/stickFig';
import { LinesScroll } from './LinesScroll';

/** a phone, a tablet: a finger, not a mouse */
export const isHand = (): boolean => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
const EASE = 'cubic-bezier(.45,0,.25,1)', OPEN_MS = 1000;
/** the voice's box stands at the screen's foot: the window ends over it */
export const VOICE_ROOM = 190;
// what the window was as the board went (New Numbers, Stop make it again): it closes from there
const last: { h: number; lines: HTMLElement | null } = { h: 0, lines: null };
export const wasOpen = (): number => last.h;

/** `h`: how high it is; `glide`: it opens (not when « makes the board again in the middle); `mark`: changes with every new line */
export function CalcWindow({ h, glide, mark, at, children }: { h: number; glide: boolean; mark: string; at: string; children: ReactNode }): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const b = box.current;
    if (!b) return;
    if (glide && !seek.active) {
      b.animate([{ height: '0px', opacity: 0 }, { height: `${h * 0.55}px`, opacity: 0.35, offset: 0.5 }, { height: `${h}px`, opacity: 1 }], { duration: OPEN_MS, easing: EASE });
      // (the shape, this window and the voice's box under it: all on the screen, the page glides only as far as that takes)
      const area = ownArea(), fig = b.closest('[data-vo-board]')?.querySelector('[data-wand-zone="figure"]');
      if (fig) {
        const roof = area ? area.getBoundingClientRect().top : 0, floor = area ? Math.min(area.getBoundingClientRect().bottom, window.innerHeight) : window.innerHeight;
        const by = Math.min(b.getBoundingClientRect().top + h + VOICE_ROOM - floor, fig.getBoundingClientRect().top - roof - 8);
        document.body.dataset.pageHeld = String(performance.now() + OPEN_MS + 400);
        if (by > 4) {
          const sc = area ?? document.documentElement; let t = 0, was = 0, now0 = performance.now();
          const step = (now: number) => { if (!b.isConnected) return; if (!pauseState.paused) t += now - now0; now0 = now; const x = Math.min(1, t / OPEN_MS), y = Math.round(by * x * x * (3 - 2 * x)); if (y !== was) sc.scrollBy({ top: y - was, behavior: 'instant' }); was = y; if (x < 1) requestAnimationFrame(step); };
          requestAnimationFrame(step);
        }
      }
    }
    return () => { last.h = h; last.lines = b.firstElementChild?.cloneNode(true) as HTMLElement | null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // the newest line in sight: the window follows it down while it comes (its triangle takes its room little by little); a finger on it ends that
  useEffect(() => {
    const s = box.current?.querySelector<HTMLElement>('[data-vo-scroll]');
    if (!s) return;
    let raf = 0;
    const t0 = performance.now(), end = () => cancelAnimationFrame(raf);
    const step = () => {
      const left = s.scrollHeight - s.clientHeight - s.scrollTop;
      if (seek.active) s.scrollTop = s.scrollHeight; else if (left > 0.5) s.scrollTop += Math.max(1, left * 0.09);
      if (performance.now() - t0 < 2600) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    s.addEventListener('pointerdown', end); s.addEventListener('wheel', end, { passive: true });
    return () => { end(); s.removeEventListener('pointerdown', end); s.removeEventListener('wheel', end); };
  }, [mark]);
  return <div ref={box} data-vo-calc data-follow-hold className="w-full overflow-hidden" style={{ height: h, ['--win' as string]: `${h}px` }}><LinesScroll max={h} at={at}>{children}</LinesScroll></div>;
}

/** the board at rest again after an explanation: the lines fade, what stood under the window glides up, the card with it */
export function useCloseCalc(on: boolean, card: RefObject<HTMLElement | null>, keys: RefObject<HTMLElement | null>, grows: boolean): void {
  useLayoutEffect(() => {
    const h = last.h, old = last.lines, k = keys.current, c = card.current;
    last.h = 0; last.lines = null;
    if (!on || !h || !k || !c || seek.active) return;
    const T = { duration: 900, easing: EASE }, H = c.offsetHeight, ghost = document.createElement('div');
    k.animate([{ translate: `0 ${h}px` }, { translate: `0 ${h}px`, offset: 0.12 }, { translate: '0 0' }], T);
    if (grows) c.animate([{ height: `${H + h}px` }, { height: `${H}px` }], T);
    if (old) {
      ghost.setAttribute('aria-hidden', 'true');
      ghost.style.cssText = `position:absolute;left:0;right:0;top:0;height:${h}px;overflow:hidden;pointer-events:none`;
      old.querySelectorAll('[data-vo-line]').forEach(x => x.removeAttribute('data-vo-line'));
      ghost.appendChild(old); k.before(ghost);
      const p = k.parentElement!, was = p.style.position; if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
      ghost.style.top = `${k.offsetTop}px`;
      ghost.animate([{ opacity: 0.9, height: `${h}px` }, { opacity: 0, height: `${h * 0.8}px` }], { duration: 300, easing: 'ease-out', fill: 'forwards' }).finished.then(() => { ghost.remove(); p.style.position = was; }, () => ghost.remove());
    }
    return () => ghost.remove();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
