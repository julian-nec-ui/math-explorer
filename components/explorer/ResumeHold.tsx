"use client";

// (it. 1021, Julian) on every subject (MathExplorer), not in a tour; it was Volume's only.
// (it. 1015, Julian) while Explain to Me runs: the child scrolling (finger, wheel,
// trackpad, keys, our bar) HOLDS everything where it is — voice, words, drawing —, and a green "Resume explanation"
// button comes up on the screen. It takes the page back where the explanation was and goes on from a word back. The
// page's own scrolling (the board following the voice) never holds anything.
// (it. 1142–1143, Julian: "too sensitive") a FINGER holds it only when the child has stopped following. The slides add up: a short one 1, a
// long one (LONG of the screen) 1.5, whichever way; at FULL it holds — three short ones, two long. By the time since the finger was last
// lifted: soon (QUICK; after a long one, whose page still runs, QUICK_LONG) the next one adds; later it adds nothing, the sum stays —
// following along, a slide now and then; after CALM the sum begins again. So does it with every pause and every Resume
// (it. 1016, 1143, Julian) the button has ONE place: the middle of the screen, reckoned once as it comes. It follows nothing, steps aside
// for nothing and can't be dragged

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

const FULL = 3, LONG_ADDS = 0.5; // (over the 1 of any slide)
const LONG = 0.4; // of the screen's height: the finger's way, or the page's after a flick
const QUICK = 1200, QUICK_LONG = 2000, CALM = 2500; // ms

export function ResumeHold(): ReactElement | null {
  const paused = useSyncExternalStore(subscribePause, () => pauseState.paused, () => false);
  const [going, setGoing] = useState(false);
  const goingRef = useRef(false);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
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
    // (the slides so far: their sum, where the page stood when the first began; the last one: from where, when let go, which way, does it add, was it long)
    let row: { sum: number; from: { y: number; v: number }; at: { y: number; v: number }; end: number; dir: number; adds: boolean; far: boolean } | null = null;
    const afresh = () => { row = null; touch = null; };
    const far = (t: Touch) => { if (!touch) return; touch.dx = t.clientX - touch.x; touch.dy = t.clientY - touch.y; };
    const upright = () => !!touch && Math.abs(touch.dy) >= Math.abs(touch.dx);
    const count = () => { if (row && row.sum >= FULL && hold(row.from)) afresh(); };
    const long = () => { if (row && !row.far) { row.far = true; if (row.adds) { row.sum += LONG_ADDS; count(); } } };
    const look = () => {
      if (!touch || !upright()) return;
      // (held already: the child looks round the page, nothing to count)
      if (pauseState.paused && !goingRef.current) { afresh(); return; }
      if (!touch.slid) {
        touch.slid = true;
        const gap = row ? Math.abs(performance.now() - row.end) : Infinity, was = gap < CALM ? row : null;
        const adds = !was || gap < (was.far ? QUICK_LONG : QUICK);
        row = { sum: (was?.sum ?? 0) + (adds ? 1 : 0), from: was?.from ?? touch.from, at: touch.from, end: Infinity, dir: 0, adds, far: false };
        count();
      }
      if (touch && Math.abs(touch.dy) > LONG * window.innerHeight) long();
    };
    const start = (e: TouchEvent) => { const t = e.touches[0]; touch = mine(e.target) && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, dx: 0, dy: 0, from: here(), slid: false } : null; };
    const move = (e: TouchEvent) => { far(e.touches[0]); if (touch && Math.abs(touch.dy) > 8) look(); };
    const slid = (e: PointerEvent) => { if (touch && e.pointerType === 'touch') { touch.dx = e.clientX - touch.x; touch.dy = e.clientY - touch.y; } };
    const taken = (e: PointerEvent) => { if (e.pointerType === 'touch') look(); };
    const end = (e: TouchEvent) => { if (e.changedTouches[0]) far(e.changedTouches[0]); if (touch && Math.abs(touch.dy) > 8) look(); if (touch?.slid && row) { row.end = performance.now(); row.dir = -Math.sign(touch.dy); } touch = null; };
    // (a quick flick: the finger's way is short, the page's long — while it still runs from it, the way the finger sent it)
    const runs = () => {
      if (!row || touch || performance.now() - row.end > 1200) return;
      const h = here();
      if ((h.y - row.at.y + h.v - row.at.v) * row.dir > LONG * window.innerHeight) long();
    };
    const key = (e: KeyboardEvent) => { if (/^(PageUp|PageDown|ArrowUp|ArrowDown|Home|End)$/.test(e.key) && mine(e.target)) hold(here()); };
    // (a finger on our bar: a slide like any other, counted by its touch)
    const bar = (e: Event) => { if (!(e as CustomEvent<{ finger?: boolean } | null>).detail?.finger) hold(here()); };
    // (paused some other way — the Pause button: the place kept is where it stood)
    const off = subscribePause(() => { afresh(); if (pauseState.paused) back.current ??= here(); else { if (goingRef.current) settle(); back.current = null; goingRef.current = false; setGoing(false); } });
    const resuming = () => {
      afresh();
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
  useLayoutEffect(() => {
    if (!show) { setAt(null); return; }
    // (once — and when the screen is turned: a phone's address bar coming and going while the page moves is a `resize` too)
    let w = 0;
    const place = () => {
      const el = btn.current, W = document.documentElement.clientWidth;
      if (!el || W === w) return;
      w = W;
      setAt({ x: Math.round((W - el.offsetWidth) / 2), y: Math.round((window.innerHeight - el.offsetHeight) / 2) });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [show]);

  if (!show) return null;
  return createPortal(
    <button ref={btn} type="button" data-resume-bubble data-no-pause data-no-swipe
      onClick={() => window.dispatchEvent(new CustomEvent('mx-say-pause'))}
      className={`mx-vbtn mxk mxk-re mx-resume-pop fixed z-[62] select-none ${going ? 'is-out' : ''}`} style={{ left: at?.x ?? 0, top: at?.y ?? 0, visibility: at ? 'visible' : 'hidden', padding: '0 0.85rem' }}>
      <KeyIcon n="play" />
      Resume explanation
    </button>,
    document.body,
  );
}
