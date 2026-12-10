"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { LAND_FIT, usePhoneEdge, usePhoneSide } from '../../math/shared';
import { EXPR_GAP } from './model';

// (it. 559) the fractions board's fit (its zoom, and how it glides to a new one), moved unchanged from FractionBoard.tsx

const MD_QUERY = '(min-width: 48rem)';
// tablet / desktop (wide and tall enough for the fixed-height panel, see `desk` in globals.css)
const DESK_QUERY = '(min-width: 48rem) and (min-height: 37.5rem)';
const subscribeDesk = (cb: () => void) => {
  const q = window.matchMedia(DESK_QUERY);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
const subscribeMd = (cb: () => void) => {
  const q = window.matchMedia(MD_QUERY);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
let lastFit = 1;
export const FIT_MS = 600;

export function useFractionFit({ availableWidth, availableHeight, compact }: { availableWidth?: number; availableHeight?: number; compact: boolean }): {
  contentRef: RefObject<HTMLDivElement | null>; fit: number; mdUp: boolean; deskRoom: number | null; deskNudge: number; edge: number;
} {
  // Fit: when the row of the calculations is wider than the board area, everything shrinks evenly (CSS zoom: digits,
  // signs, lines, chips, brackets) until it fits, down to 40%. Measured
  // after every render, at the natural size (the measured widths divided by the current zoom)
  const contentRef = useRef<HTMLDivElement>(null);
  // (the board is made anew for every new problem: it starts at the last scale, so it doesn't jump)
  const [fit, setFitState] = useState(() => lastFit);
  // A new scale is reached gently (Julian: slower), over FIT_MS, frame by frame (CSS zoom itself can't be animated);
  // the measurements use the scale drawn at that moment, so the target stays the same while it glides
  const fitAnim = useRef<{ target: number; raf: number }>({ target: lastFit, raf: 0 });
  const fitNow = useRef(fit);
  fitNow.current = fit;
  const setFit = (f: number) => {
    const a = fitAnim.current;
    if (Math.abs(a.target - f) < 0.01) return;
    a.target = f;
    lastFit = f;
    cancelAnimationFrame(a.raf);
    const from = fitNow.current, t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / FIT_MS), e = 1 - Math.pow(1 - k, 3);
      setFitState(from + (f - from) * e);
      if (k < 1) a.raf = requestAnimationFrame(step);
    };
    a.raf = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(fitAnim.current.raf), []);
  // From md up (Julian): the fractions' digit-count drums start 10px after the controls column's buttons, as in the
  // other operations (leftRoom: the room to where the N1 / N2 tags would start, 71 board px after the drums; it. 437 / 440: +15 — the room the other boards now count is 10px gap + 56); the drums
  // stay put (place and size: their own zoom undoes the board's, see drumZoom); the numbers grow to the right, and the
  // board only shrinks when it would reach the steps window (3px before it), as in addition / subtraction
  // (read at once, not after the first paint: the board is made anew for every new problem, and one frame without the
  // margin made the fractions jump left and back)
  const mdUp = useSyncExternalStore(subscribeMd, () => window.matchMedia(MD_QUERY).matches, () => false);
  // (it. 501) from md up: the room on screen for the row — it wraps there (see [data-chain])
  const [deskRoom, setDeskRoom] = useState<number | null>(null);
  // (kept only when it moves by 1px or more: the measuring effect below runs after every render)
  const noteRoom = (r: number) => setDeskRoom(p => (p !== null && Math.abs(p - r) < 1 ? p : r));
  // Tablet / desktop (Julian): the whole fractions board (drums, brackets, digits) 15px further right (px to the left)
  const deskNudge = useSyncExternalStore(subscribeDesk, () => window.matchMedia(DESK_QUERY).matches, () => false) ? -15 : 0;
  // a phone: the drums in line with the Explain to Me box's left edge (the frame's 8px and the drums' own 4.5px taken
  // back, plus the column's edge, see usePhoneEdge)
  const edge = usePhoneEdge();
  // held sideways but narrower than md (Julian): bigger than upright, up to LAND_FIT (see usePhoneSide)
  const side = usePhoneSide();
  useLayoutEffect(() => {
    const el = contentRef.current, row = el?.querySelector<HTMLElement>('[data-expr]');
    if (!el || !row || !availableWidth) return;
    // (it. 501: the calculations sit in their own box [data-chain] — counted one by one, as on one row)
    const chain = row.querySelector<HTMLElement>(':scope > [data-chain]');
    const items = [...row.children].flatMap(c => (c === chain ? [...c.children] : [c])) as HTMLElement[];
    // the drums' column: the same size on screen at any zoom
    const dW = el.querySelector<HTMLElement>('[data-fracdrums]')?.getBoundingClientRect().width ?? 0;
    const S = items.reduce((w, c) => w + c.getBoundingClientRect().width, 0);
    const rest = (S - dW) / fit + EXPR_GAP * Math.max(0, items.length - 1);
    const area = el.closest('.steps-scroll')?.getBoundingClientRect();
    const start = el.parentElement?.getBoundingClientRect().left ?? 0;
    const margin = parseFloat(getComputedStyle(el).marginLeft) * fit || 0;
    // the room on screen: up to 3px before the steps window (the board area's right edge); else as before
    const room = mdUp && area ? area.right - 3 - start - margin : (availableWidth - 16);
    // (down to 40%, not MIN_FIT: on a phone 12 digits must still fit, drums included, or the drums went off the screen —
    // Julian; the drums themselves shrink much less, see drumZoom)
    // (it. 501, Julian) from md up not below 60%: past that the calculations wrap onto a second row instead — but not
    // on a short screen (a phone held sideways): there a second row has no room under it, so it shrinks as before
    const low = window.matchMedia('(max-height: 37.49rem)').matches;
    const next = Math.max(mdUp && !low ? 0.6 : 0.4, Math.min(side ? LAND_FIT : 1, (room - dW) / Math.max(1, rest * 1.01)));
    if (mdUp) noteRoom(room);
    // A phone: also as tall as the room above the open steps window (Julian: nothing runs under it), down to 40%
    // (less the frame's 16px under it, pb-4 in FramedBoard)
    const hNat = el.getBoundingClientRect().height / fit;
    // (and a phone held sideways, Julian: short, so the fractions must fit its height too)
    const sideways = mdUp && low;
    // (held sideways but narrower than md, Julian: bigger than upright there, at least 115% of their normal size — the
    // page scrolls to show them)
    const hFit = availableHeight && hNat ? Math.max(side ? 1.15 : 0.4, (availableHeight - 20) / hNat) : 0;
    // Held sideways, once the LCM is found (Julian): both fractions together on one screen — the fractions' row as tall
    // as the room between the screen's top and the steps window (`compact`, see showFractions)
    const exprNat = row.getBoundingClientRect().height / fit;
    const stepsH = document.querySelector<HTMLElement>('div.sticky.bottom-0')?.offsetHeight ?? 0;
    const cFit = compact && (side || sideways) && exprNat ? Math.max(0.4, (window.innerHeight - stepsH - 40) / exprNat) : Infinity;
    setFit(Math.min((!mdUp || sideways) && hFit ? Math.min(next, hFit) : next, cFit));
  });
  return { contentRef, fit, mdUp, deskRoom, deskNudge, edge };
}
