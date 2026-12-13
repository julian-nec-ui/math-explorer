"use client";

// How many digits a number has, turned on a steel drum right next to the number on the board (Julian): left of N1 and
// left of N2 (fractions: left of each fraction, its numerator's drum over its denominator's). The page gives the
// counts through `DigitDrums`; without it (nothing to change) no drum is drawn.
// The board is made anew for every new problem (every digit-count change), and a drum inside it would be made anew
// too, losing what it was doing: the white arrow of the cursor while counting, the wheel / trackpad gesture going on,
// a drag, the keyboard focus (Julian: the arrows stopped working). So the board only keeps a PLACE for each drum
// (`OperandDrum`, same size, moved and scaled with the board), and the real drums live in `DrumLayer`, made once by
// the page and drawn over their places, frame by frame

import { createContext, useContext, useEffect, useRef, useSyncExternalStore, type ReactElement, type RefObject } from 'react';
import { CountDrum } from './Drum';
import type { FracPart } from './types';

export interface DigitDrumsValue {
  value: (part: FracPart) => number;
  max: number;
  // (it. 620) a drum's own range, when not 1 … max (Slope & Lines: the drums are m and b themselves)
  range?: (part: FracPart) => [number, number];
  // (it. 621) px added to the drums' width (Slope & Lines: 3)
  extraW?: number;
  // (it. 645, Julian) a finger sliding over the number turns it (not the page): Slope & Lines' m and b
  swipe?: boolean;
  // (it. 645) how much a touched drum grows on an upright phone (default 1.3 since it. 697, was 1.5; Slope & Lines 1.17)
  grow?: number;
  set: (part: FracPart, v: number) => void;
  disabled: boolean;
  label: (part: FracPart) => string;
  // the drums of the operation shown (n1, n2; fractions: n1, d1, n2, d2)
  parts: FracPart[];
}
export const DigitDrums = createContext<DigitDrumsValue | null>(null);

// A phone (narrower than md, the controls column above the board): the boards start at the area's left edge, so the
// digit-count drums line up with the left edge of the Explain to Me box (Julian), in every operation
const MD_QUERY = '(min-width: 48rem)';
const subscribeMd = (cb: () => void) => {
  const q = window.matchMedia(MD_QUERY);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
// A phone held sideways (Julian): wide enough for md, too short for desk. The boards may grow there (see LAND_FIT)
const LAND_QUERY = '(min-width: 48rem) and (max-height: 37.49rem)';
const subscribeLand = (cb: () => void) => {
  const q = window.matchMedia(LAND_QUERY);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
export const useLand = (): boolean => useSyncExternalStore(subscribeLand, () => window.matchMedia(LAND_QUERY).matches, () => false);
// How much bigger than normal the boards may be drawn on a phone held sideways (room permitting)
export const LAND_FIT = 1.4;
// A phone held sideways but narrower than md (Julian; the controls column stays above the board, as upright): there is
// more room across, so the boards may grow past their upright size too (up to LAND_FIT), as tall as the screen above
// the steps window (the page scrolls to show them)
const SIDE_QUERY = '(max-width: 47.99rem) and (orientation: landscape)';
const subscribeSide = (cb: () => void) => {
  const q = window.matchMedia(SIDE_QUERY);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
export const usePhoneSide = (): boolean => useSyncExternalStore(subscribeSide, () => window.matchMedia(SIDE_QUERY).matches, () => false);
export const usePhone = (): boolean => useSyncExternalStore(subscribeMd, () => !window.matchMedia(MD_QUERY).matches, () => false);
// How far the controls column (and so the Explain to Me box) sits left of the board area on a phone: EDGE_5 — 2px,
// 10px from sm (40rem) up. Nominal px
const SM_QUERY = '(min-width: 40rem)';
const subscribeSm = (cb: () => void) => {
  const q = window.matchMedia(SM_QUERY);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
// Something grown under a finger on a phone (Julian): a drum or a digit made bigger to turn it. While one is, the
// Explain to Me / New Numbers / Stop buttons are off, so a tap meant for a digit can't start anything; they come back a
// moment (400ms) after the last one shrinks back (the tap outside that shrinks it must not press them)
const grown = new Set<string>();
const grownSubs = new Set<() => void>();
let grownLock = false;
let grownTimer = 0;
export const setGrown = (key: string, on: boolean): void => {
  const had = grown.has(key);
  if (on === had) return;
  if (on) grown.add(key); else grown.delete(key);
  window.clearTimeout(grownTimer);
  const set = (v: boolean) => { if (grownLock !== v) { grownLock = v; grownSubs.forEach(f => f()); } };
  if (grown.size > 0) set(true);
  else grownTimer = window.setTimeout(() => set(false), 400);
};
const subscribeGrown = (cb: () => void) => { grownSubs.add(cb); return () => { grownSubs.delete(cb); }; };
export const useGrownLock = (): boolean => useSyncExternalStore(subscribeGrown, () => grownLock, () => false);
export const usePhoneEdge = (): number => useSyncExternalStore(subscribeSm, () => (window.matchMedia(SM_QUERY).matches ? 10 : 2), () => 2);

// When the board shrinks (a phone, or the steps window made wider), the drums shrink much less than the digits
// (Julian): not at all while the board is at 75% or more, then slowly, never below 80%
export const drumScaleFor = (fit: number, phone = false): number => {
  // (a board drawn bigger than normal, on a phone held sideways: the drums grow with it)
  const normal = fit > 1 ? fit : fit >= 0.75 ? 1 : Math.max(0.8, 1 - (0.75 - fit) * 0.8);
  // On a phone (Julian) they start bigger (125%: short numbers are the usual case) and keep that size as long as they
  // can (board at 80% or more), then shrink gently down to the size they have elsewhere
  return phone ? Math.max(normal, fit >= 0.8 ? 1.25 : 1.25 - (0.8 - fit) * 2) : normal;
};
// What the board gives its drums: their own scale over the board's (drawn from their right edge, so they grow to the
// left, away from the N1 / N2 tags). The boards keep room for that (see FitBoard and useAddSubFit)
export const DrumZoom = createContext(1);
// From a board's sign buttons (their left edge) to the drums' left edge: the tag (8px before the buttons, 32px wide),
// 15px, a drum (56px, w-14) — board px, at the drums' normal size
export const DRUM_W = 56;
// (it. 436, Julian: the numbers nearer their drums) 10px between a drum and its N1 / N2 tag (was 15; it. 436: 5 —
// it. 440, Julian: almost touching)
export const DRUM_GAP = 10;
export const DRUM_REACH = 8 + 32 + DRUM_GAP + DRUM_W;
// The drums' extra width to the left when drawn `drumScaleFor(fit)` while the board is drawn `fit` (board px)
export const drumExtra = (drumW: number, fit: number, phone = false): number => drumW * (drumScaleFor(fit, phone) / fit - 1);
// The board's scale, found by trying: the room the drums need depends on the scale itself. `fitFor(extra)` is the
// scale for a board needing `extra` more px on the left
export const solveFit = (drumW: number, fitFor: (extra: number) => number, phone = false): number => {
  let f = fitFor(0);
  if (!drumW) return f;
  for (let i = 0; i < 16; i++) f = fitFor(drumExtra(drumW, f, phone));
  return f;
};

// The drum's place on the board (see above): as big as a count drum (w-14 × h-10), `dy`: moved up (negative) or down
// by that many px, the digits staying where they are; scaled with DrumZoom
export function OperandDrum({ part, dy = 0 }: { part: FracPart; dy?: number }): ReactElement | null {
  const c = useContext(DigitDrums);
  const zoom = useContext(DrumZoom);
  if (!c) return null;
  return (
    <div data-drum data-drumpart={part} aria-hidden="true" className="relative w-14 h-10 shrink-0 pointer-events-none" style={{ ...(c.extraW ? { width: `calc(3.5rem + ${c.extraW}px)` } : {}), ...(dy ? { top: dy } : {}), ...(zoom !== 1 ? { transform: `scale(${zoom})`, transformOrigin: 'right center' } : {}) }} />
  );
}

// The real drums, made once by the page inside the board area (`host`, the area that scrolls), each drawn over its
// place on the board (position and scale read every frame, so it follows the board when it moves, shrinks or scrolls).
// Hidden while its place isn't on the board (e.g. addition while the rewritten problem is shown)
export function DrumLayer({ host }: { host: RefObject<HTMLDivElement | null> }): ReactElement | null {
  const c = useContext(DigitDrums);
  const els = useRef<Partial<Record<FracPart, HTMLDivElement | null>>>({});
  // A phone (Julian): like a digit, a touched drum grows (to 150% here) and goes back 3 s after the last touch, or at once
  // on a touch outside it. `grow`: each drum's extra scale now (eased towards its target every frame)
  const phone = usePhone();
  // (held sideways, Julian: 10% smaller than that, 135%)
  const side = usePhoneSide();
  const grow = useRef<Partial<Record<FracPart, { now: number; target: number; timer: number }>>>({});
  // (Julian) a touched drum grows to 150% of the size it is drawn at, so it is easy to turn
  const touch = (part: FracPart) => {
    const g = grow.current[part] ?? (grow.current[part] = { now: 1, target: 1, timer: 0 });
    // (it. 697, Julian) 130% (was 150%; held sideways 117%, was 135%) — never more than a smaller `grow` (Slope & Lines 1.17)
    g.target = Math.min(side ? 1.17 : 1.3, c?.grow ?? 1.3);
    setGrown(`drum-${part}`, true);
    window.clearTimeout(g.timer);
    g.timer = window.setTimeout(() => { g.target = 1; setGrown(`drum-${part}`, false); }, 3000);
  };
  useEffect(() => {
    if (!phone) return;
    const onDown = (e: PointerEvent) => {
      for (const [part, g] of Object.entries(grow.current)) {
        const el = els.current[part as FracPart];
        if (g && g.target !== 1 && !(el && el.contains(e.target as Node))) { g.target = 1; window.clearTimeout(g.timer); setGrown(`drum-${part}`, false); }
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [phone]);
  useEffect(() => () => Object.entries(grow.current).forEach(([part, g]) => { if (g) { window.clearTimeout(g.timer); setGrown(`drum-${part}`, false); } }), []);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const h = host.current;
      if (h) {
        const hr = h.getBoundingClientRect();
        const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const rects: Partial<Record<string, DOMRect>> = {};
        for (const part of Object.keys(els.current)) {
          const place = h.querySelector<HTMLElement>(`[data-drumpart="${part}"]`);
          if (place) rects[part] = place.getBoundingClientRect();
        }
        for (const [part, el] of Object.entries(els.current)) {
          if (!el) continue;
          const r0 = rects[part];
          if (!r0) { el.style.visibility = 'hidden'; continue; }
          // On a phone (Julian) at least 2px between two drums one above the other (N1 / N2, a fraction's two drums):
          // when the board is drawn so small that they would touch, they are drawn smaller, about their middle (the
          // right edge, next to the tag, stays)
          let r = r0;
          if (phone) {
            let k = 1;
            for (const [other, o] of Object.entries(rects)) {
              if (other === part || !o || o.right <= r0.left || o.left >= r0.right) continue;
              const room = Math.abs((o.top + o.bottom) / 2 - (r0.top + r0.bottom) / 2) - 2;
              if (room > 0 && (r0.height + o.height) / 2 > room) k = Math.min(k, (2 * room) / (r0.height + o.height));
            }
            if (k < 1) r = new DOMRect(r0.right - r0.width * k, r0.top + (r0.height * (1 - k)) / 2, r0.width * k, r0.height * k);
          }
          const scale = r.width / ((DRUM_W / 16) * rootPx);
          const g = grow.current[part as FracPart];
          if (g) g.now += (g.target - g.now) * 0.25;
          const extra = g && Math.abs(g.now - 1) > 0.001 ? g.now : 1;
          // (grown from the middle of its left edge, so it stays whole inside the board area — it starts at the area's
          // left edge on a phone — and only reaches into the gap before N1 / N2; never above the area's top)
          const dx = 0;
          const dy = Math.min((r.height * (extra - 1)) / 2, Math.max(0, r.top - hr.top - 2));
          el.style.visibility = '';
          el.style.zIndex = extra > 1 ? '50' : '';
          el.style.transform = `translate(${r.left - hr.left + h.scrollLeft - dx}px, ${r.top - hr.top + h.scrollTop - dy}px) scale(${scale * extra})`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [host, phone]);
  if (!c) return null;
  return (
    <>
      {c.parts.map(part => {
        const v = c.value(part);
        return (
          <div key={part} data-drum-real ref={el => { els.current[part] = el; }} onPointerDownCapture={phone ? () => touch(part) : undefined} onWheelCapture={phone ? () => touch(part) : undefined} className="absolute left-0 top-0 z-20 origin-top-left" style={{ visibility: 'hidden' }}>
            <CountDrum value={v} min={c.range?.(part)[0] ?? 1} max={c.range?.(part)[1] ?? c.max} onChange={x => c.set(part, x)} color={part.endsWith('1') ? 'cyan' : 'pink'} extraW={c.extraW} swipe={c.swipe} disabled={c.disabled} label={`${c.label(part)}: ${v}`} />
          </div>
        );
      })}
    </>
  );
}
