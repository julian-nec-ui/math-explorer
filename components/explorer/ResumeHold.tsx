"use client";

// (it. 1021, Julian) on every subject (MathExplorer), not in a tour; it was Volume's only.
// (it. 1015, Julian) while Explain to Me runs: the child scrolling (finger, wheel,
// trackpad, keys, our bar) HOLDS everything where it is — voice, words, drawing —, and a green "Resume explanation"
// button comes up on the screen. It takes the page back where the explanation was and goes on from a word back. The
// page's own scrolling (the board following the voice) never holds anything.
// (it. 1142, Julian: "too sensitive: one little slide and it stops") a FINGER holds it only when the child means to go: two slides soon
// one after the other, however short, whichever way, or one long slide (LONG of the screen). A single short one lets it go on
// (it. 1016, Julian) the button has ONE place, whatever scrolls under it: the middle of the screen (it. 1142; it was a little lower),
// or where it was dragged (remembered); always whole on the screen

import { KeyIcon } from '../ui/KeyIcon';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { frameArea, linesPlace, ownScroll } from './stickFig';
import { pauseState, setExplaining, subscribePause } from '../math/timing';

const OWN = '[data-voice-dock], [role="menu"], [data-resume-bubble], [aria-label="Step controls"], input, textarea, select';
const boardBox = () => frameArea() ?? document.querySelector('.steps-scroll[data-enter="f"]');
const canScroll = () => {
  const v = boardBox();
  return document.documentElement.scrollHeight > window.innerHeight + 4 || (!!v && v.scrollHeight > v.clientHeight + 4);
};
const here = () => ({ y: window.scrollY, v: boardBox()?.scrollTop ?? 0 });

const LONG = 0.4; // of the screen's height: the finger's way, or the page's after a flick
const SOON = 2500; // ms from one slide to the next: still "one after the other"

const KEY = 'math-explorer-resume-at';
// (its middle, as a share of the screen: it holds when a phone is turned)
interface Place { x: number; y: number }
const HOME: Place = { x: 0.5, y: 0.5 };
const saved = (): Place | null => { try { const a = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Place | null; return a && Number.isFinite(a.x) && Number.isFinite(a.y) ? a : null; } catch { return null; } };

export function ResumeHold(): ReactElement | null {
  const paused = useSyncExternalStore(subscribePause, () => pauseState.paused, () => false);
  const [going, setGoing] = useState(false);
  const goingRef = useRef(false);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; l: number; t: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  // where the explanation was: taken before the hand moves the page
  const back = useRef<{ y: number; v: number } | null>(null);

  useEffect(() => { setExplaining(true); return () => setExplaining(false); }, []);
  useEffect(() => {
    // (while "Let's resume …" is said the page may be moved again: held again, the place kept is still the explanation's)
    let since = 0;
    const hold = (from: { y: number; v: number }): boolean => {
      if (pauseState.paused && !goingRef.current) return true;
      if (!canScroll()) return false;
      if (!goingRef.current) back.current = from;
      goingRef.current = false;
      setGoing(false);
      window.dispatchEvent(new CustomEvent('mx-say-hold'));
      return pauseState.paused;
    };
    const mine = (t: EventTarget | null) => !(t instanceof Element && t.closest(OWN));
    const wheel = (e: WheelEvent) => { if (performance.now() - since > 400 && Math.abs(e.deltaY) > 2 && !e.ctrlKey && mine(e.target)) hold(here()); };
    // (it. 1020, Julian: "it doesn't stop at once") a finger: the browser tells it takes the finger to move the page with
    // `pointercancel`, at that very moment. The finger's own moves come late then (Chrome on Android: every 200 ms), and
    // of a quick flick none may come: those are the second and the third way to know
    let touch: { x: number; y: number; dx: number; dy: number; from: { y: number; v: number }; slid: boolean } | null = null;
    // (the slide before: where the page stood when it began, when it was let go, which way)
    let last: { from: { y: number; v: number }; end: number; dir: number } | null = null;
    const far = (t: Touch) => { if (!touch) return; touch.dx = t.clientX - touch.x; touch.dy = t.clientY - touch.y; };
    const upright = () => !!touch && Math.abs(touch.dy) >= Math.abs(touch.dx);
    const go = () => { if (last && hold(last.from)) { last = null; touch = null; } };
    const look = () => {
      if (!touch || !upright()) return;
      if (!touch.slid) {
        const again = !!last && Math.abs(performance.now() - last.end) < SOON;
        touch.slid = true;
        last = { from: again ? last!.from : touch.from, end: Infinity, dir: 0 };
        if (again) { go(); return; }
      }
      if (Math.abs(touch.dy) > LONG * window.innerHeight) go();
    };
    const start = (e: TouchEvent) => { const t = e.touches[0]; touch = mine(e.target) && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, dx: 0, dy: 0, from: here(), slid: false } : null; };
    const move = (e: TouchEvent) => { far(e.touches[0]); if (touch && Math.abs(touch.dy) > 8) look(); };
    const slid = (e: PointerEvent) => { if (touch && e.pointerType === 'touch') { touch.dx = e.clientX - touch.x; touch.dy = e.clientY - touch.y; } };
    const taken = (e: PointerEvent) => { if (e.pointerType === 'touch') look(); };
    const end = (e: TouchEvent) => { if (e.changedTouches[0]) far(e.changedTouches[0]); if (touch && Math.abs(touch.dy) > 8) look(); if (touch?.slid && last) { last.end = performance.now(); last.dir = -Math.sign(touch.dy); } touch = null; };
    // (a quick flick: the finger's way is short, the page's long — while it still runs from it, the way the finger sent it)
    const runs = () => {
      if (!last || touch || performance.now() - last.end > 1200) return;
      const h = here();
      if ((h.y - last.from.y + h.v - last.from.v) * last.dir > LONG * window.innerHeight) go();
    };
    const key = (e: KeyboardEvent) => { if (/^(PageUp|PageDown|ArrowUp|ArrowDown|Home|End)$/.test(e.key) && mine(e.target)) hold(here()); };
    const bar = () => hold(here());
    // (paused some other way — the Pause button: the place kept is where it stood)
    const off = subscribePause(() => { if (pauseState.paused) back.current ??= here(); else { if (goingRef.current) settle(); back.current = null; goingRef.current = false; setGoing(false); } });
    const resuming = () => {
      setGoing(true);
      goingRef.current = true;
      since = performance.now();
      const b = back.current;
      if (!b) return;
      document.body.dataset.pageHeld = String(performance.now() + 2500);
      // (it. 1024, Julian) not only back where the page stood: the last thing explained has to be seen — above the voice's
      // box, under the figure that stays
      const own = ownScroll(), p = linesPlace(own ? b.v : b.y);
      window.scrollTo({ top: own ? b.y : p ?? b.y, behavior: 'smooth' });
      boardBox()?.scrollTo({ top: own ? p ?? b.v : b.v, behavior: 'smooth' });
    };
    // (it goes on: looked at once more — the box may have grown, a line may have come)
    const settle = () => {
      const own = ownScroll(), box = own ? boardBox() : null, now = box ? box.scrollTop : window.scrollY, p = linesPlace(now);
      if (p !== null && Math.abs(p - now) > 6) (box ?? window).scrollTo({ top: p, behavior: 'smooth' });
    };
    // (heard first — `capture` —: nothing on the board can keep them)
    const early = { passive: true, capture: true };
    window.addEventListener('wheel', wheel, early);
    window.addEventListener('touchstart', start, early);
    window.addEventListener('touchmove', move, early);
    window.addEventListener('touchend', end, early);
    window.addEventListener('touchcancel', end, early);
    document.addEventListener('scroll', runs, early);
    window.addEventListener('pointermove', slid, early);
    window.addEventListener('pointercancel', taken, early);
    window.addEventListener('keydown', key);
    window.addEventListener('mx-user-scroll', bar);
    window.addEventListener('mx-resuming', resuming);
    return () => {
      off();
      window.removeEventListener('wheel', wheel, early); window.removeEventListener('touchstart', start, early); window.removeEventListener('touchmove', move, early);
      window.removeEventListener('touchend', end, early); window.removeEventListener('touchcancel', end, early); document.removeEventListener('scroll', runs, early); window.removeEventListener('pointermove', slid, early); window.removeEventListener('pointercancel', taken, early);
      window.removeEventListener('keydown', key); window.removeEventListener('mx-user-scroll', bar); window.removeEventListener('mx-resuming', resuming);
    };
  }, []);

  // (on its way back it dissolves, and is gone once the explanation runs)
  const show = paused;
  const fit = (x: number, y: number) => {
    const el = btn.current, W = document.documentElement.clientWidth, H = window.innerHeight;
    return { x: Math.round(Math.max(8, Math.min(x, W - (el?.offsetWidth ?? 190) - 8))), y: Math.round(Math.max(8, Math.min(y, H - (el?.offsetHeight ?? 32) - 8))) };
  };
  useLayoutEffect(() => {
    if (!show) { setAt(null); return; }
    const place = () => {
      const el = btn.current;
      if (!el || drag.current) return;
      const w = el.offsetWidth, h = el.offsetHeight, own = saved(), p = own ?? HOME;
      let q = fit(p.x * document.documentElement.clientWidth - w / 2, p.y * window.innerHeight - h / 2);
      // (never dragged: not over the voice's box — above it, or beside it on a phone held sideways —, nor over the
      // balloon's words: under it, or above it when there is no room)
      const dock = own ? null : document.querySelector('[data-voice-dock]')?.getBoundingClientRect();
      const says = own || dock ? null : document.querySelector('[data-explain-box]')?.getBoundingClientRect();
      const over = (d: DOMRect) => q.x < d.right + 8 && q.x + w > d.left - 8 && q.y < d.bottom + 8 && q.y + h > d.top - 18;
      if (dock && over(dock)) q = window.innerHeight < 500 && dock.left - w - 24 > 0 ? fit(dock.left - w - 16, q.y) : fit(q.x, dock.top - h - 20);
      else if (says && over(says)) q = says.bottom + 14 + h < window.innerHeight - 8 ? fit(q.x, says.bottom + 14) : fit(q.x, says.top - h - 24);
      setAt(q);
    };
    place();
    // (the balloon may still be gliding to its place: once more when it has settled, before the page is moved about)
    const y0 = window.scrollY, late = window.setTimeout(() => { if (Math.abs(window.scrollY - y0) < 4) place(); }, 450);
    window.addEventListener('resize', place);
    return () => { window.clearTimeout(late); window.removeEventListener('resize', place); };
  }, [show]);

  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragged.current = false;
    if (e.button !== 0 || !at) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, l: at.x, t: at.y, id: e.pointerId, moved: false };
  };
  const moveIt = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    d.moved = true;
    dragged.current = true;
    setAt(fit(d.l + dx, d.t + dy));
  };
  const up = () => {
    const el = btn.current;
    if (drag.current?.moved && at && el) {
      try { localStorage.setItem(KEY, JSON.stringify({ x: (at.x + el.offsetWidth / 2) / document.documentElement.clientWidth, y: (at.y + el.offsetHeight / 2) / window.innerHeight })); } catch { /* storage unavailable */ }
    }
    drag.current = null;
  };

  if (!show) return null;
  return createPortal(
    <button ref={btn} type="button" data-resume-bubble data-no-pause data-no-swipe
      onPointerDown={down} onPointerMove={moveIt} onPointerUp={up} onPointerCancel={up}
      onClick={() => { if (dragged.current) { dragged.current = false; return; } window.dispatchEvent(new CustomEvent('mx-say-pause')); }}
      className={`mx-vbtn mxk mxk-re mx-resume-pop fixed z-[62] touch-none select-none ${going ? 'is-out' : ''}`} style={{ left: at?.x ?? 0, top: at?.y ?? 0, visibility: at ? 'visible' : 'hidden', padding: '0 0.85rem' }}>
      <KeyIcon n="play" />
      Resume explanation
    </button>,
    document.body,
  );
}
