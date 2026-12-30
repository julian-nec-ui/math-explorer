"use client";

// (it. 1187, Julian: "the table is too far to the right: under the drums; at Explain to Me it goes under Step delay") Multiplication's times table in
// Learning, on a tablet and a computer. It has two places:
//   home: 30px under the line under the numbers, its left edge on Learning's — before an explanation, after New Numbers and Stop
//   beside: a square from Step delay's left edge to Back's right one, level with the numbers — from Explain to Me until the work on the board goes
// It never slides from one to the other: it turns until its edge is towards us, and at the other place the same turn goes on to its end. The next time it turns
// over its other axis; the way back is the same turn, backwards. The board keeps the same room at its right in both (`--tt-room`): its numbers do not move
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { explainHold } from '../math/explain';
import { px } from './ControlsRows';
import { TimesTable } from './TimesTable';

type Place = 'home' | 'beside';
type Seat = { left: number; top: number; s: number; mini: boolean };
/** px under the line */
const UNDER = 30;
/** between the keys (px, TimesTable's); its biggest key (rem); under this (px) a key is too small: the 3 × 3 table */
const GAP = 2, MOST = 3, LEAST = 16;
// (Julian: "13% bigger, down there; and slower")
const BIGGER = 1.13, OUT_MS = 820, IN_MS = 1280;

/** the box it can have there: how wide it wants to be, how far down it may go */
function seatOf(el: HTMLElement, panel: HTMLElement, view: HTMLElement, place: Place): Seat | null {
  const rows = el.closest<HTMLElement>('[data-rows]'), root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; if (!rows) return null;
  const box = rows.getBoundingClientRect(), end = panel.getBoundingClientRect().bottom, rect = (sel: string, in_: ParentNode = document) => { const r = in_.querySelector(sel)?.getBoundingClientRect(); return r?.width ? r : null; };
  const delay = rect('[data-step-delay]', rows), back = rect('[data-back-slot]', rows); if (!delay || !back) return null;
  const room = `${Math.round(view.getBoundingClientRect().right - delay.left + 0.75 * root)}px`; if (panel.style.getPropertyValue('--tt-room') !== room) panel.style.setProperty('--tt-room', room);
  let left = 0, top = 0, side = 0;
  if (place === 'beside') { left = delay.left; top = box.bottom + px('--k-exercise'); side = Math.min(back.right - left, end - 4.75 * root - top); } // (the player's bar stands under it once the explanation is over)
  else {
    const line = rect('[data-opline]', view), learn = rect('[data-mode-row] [role="switch"]'), how = rect('[data-mode-row]'); if (!line || !learn || !how) return null;
    // (as wide as Learning · Lessons · Testing; for a finger, to the end of How to use; not more than beside —, and 13% on top)
    left = learn.left; top = line.bottom + view.scrollTop + UNDER; side = Math.min(BIGGER * Math.min((window.matchMedia('(pointer: coarse)').matches ? how.right : learn.right) - left, back.right - delay.left), end - 0.9 * root - top);
  }
  const key = (side - 12 * GAP) / 11, mini = key < LEAST;
  return { left: left - box.left, top: top - box.top, s: Math.min(mini ? (side - 7 * GAP) / 4.9 : key, MOST * root) / root, mini };
}
const same = (a: Seat | null, b: Seat | null): boolean => !!a && !!b && a.mini === b.mini && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.s - b.s) < 0.002;

export function TimesSeat({ away, disabled, panelRef, viewRef }: { /** the explanation, or what it left on the board */ away: boolean; disabled: boolean; panelRef: RefObject<HTMLDivElement | null>; viewRef: RefObject<HTMLDivElement | null> }): ReactElement {
  const ref = useRef<HTMLDivElement>(null), [place, setPlace] = useState<Place>(away ? 'beside' : 'home'), [seat, setSeat] = useState<Seat | null>(null);
  const measure = useCallback(() => {
    const el = ref.current, panel = panelRef.current, view = viewRef.current, next = el && panel && view ? seatOf(el, panel, view, place) : null;
    if (next) setSeat(p => (same(p, next) ? p : next));
  }, [place, panelRef, viewRef]);
  // measured again when the window, the rows or the line under the numbers change (more digits: the board is drawn smaller, its line goes up)
  useLayoutEffect(() => {
    measure(); const view = viewRef.current, rows = ref.current?.closest('[data-rows]'), ro = new ResizeObserver(measure); let line: Element | null = null;
    [view, rows, document.querySelector('[data-mode-row]')].forEach(e => { if (e) ro.observe(e); });
    const id = window.setInterval(() => { const l = view?.querySelector('[data-opline]') ?? null; if (l !== line) { line = l; if (l) ro.observe(l); } measure(); }, 300);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.clearInterval(id); window.removeEventListener('resize', measure); };
  }, [measure, viewRef]);
  useEffect(() => { const panel = panelRef.current; return () => { panel?.style.removeProperty('--tt-room'); }; }, [panelRef]);

  // ——— the turn ———
  const want: Place = away ? 'beside' : 'home', axis = useRef<'Y' | 'X'>('X'), turned = useRef<{ sign: number } | null>(null);
  useEffect(() => {
    const el = ref.current; if (want === place || !el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPlace(want); return; }
    const sign = want === 'beside' ? 1 : -1; if (sign > 0) axis.current = axis.current === 'Y' ? 'X' : 'Y';
    if (sign > 0) explainHold(OUT_MS + 150); // (the first words wait until it has left: they come where it stood)
    // (as fast at its edge, going, as the rest of the turn begins at the other place)
    const out = el.animate([{ transform: turn(axis.current, 0), opacity: 1, filter: 'blur(0)' }, { transform: turn(axis.current, sign * 68), opacity: 1, filter: 'blur(0)', offset: 68 / 90 }, { transform: turn(axis.current, sign * 90), opacity: 0, filter: 'blur(2px)' }], { duration: OUT_MS, easing: 'cubic-bezier(0.47, 0, 0.745, 0.715)', fill: 'forwards' });
    out.onfinish = () => { turned.current = { sign }; setSeat(null); setPlace(want); };
    return () => { out.onfinish = null; if (!turned.current) out.cancel(); };
  }, [want, place]);
  // (at the other place: the turn goes on from its edge)
  useLayoutEffect(() => {
    const el = ref.current, from = turned.current; if (!seat || !from || !el) return; turned.current = null;
    el.getAnimations().forEach(a => a.cancel());
    el.animate([{ transform: turn(axis.current, from.sign * -90), opacity: 0, filter: 'blur(2px)' }, { transform: turn(axis.current, from.sign * -68), opacity: 1, filter: 'blur(0)', offset: 22 / 90 }, { transform: turn(axis.current, 0), opacity: 1, filter: 'blur(0)' }], { duration: IN_MS, easing: 'cubic-bezier(0.33, 0.45, 0.4, 1)' });
  }, [seat]);
  const size = seat ? `calc(${11 * seat.s}rem + ${12 * GAP}px)` : undefined;
  return <div ref={ref} data-times-seat={place} data-away={away || undefined} className="absolute" style={seat ? { left: seat.left, top: seat.top, width: seat.mini ? undefined : size } : { visibility: 'hidden', left: 0, top: 0 }}>{seat && <TimesTable disabled={disabled} sizeRem={{ s: seat.s, mini: seat.mini }} />}</div>;
}
const turn = (axis: 'X' | 'Y', deg: number): string => `perspective(70rem) rotate${axis}(${deg}deg)`;
