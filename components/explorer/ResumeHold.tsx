"use client";

// (it. 1015, Julian) while Explain to Me runs on a board with the teacher's wand: the child scrolling (finger, wheel,
// trackpad, keys, our bar) HOLDS everything where it is — voice, words, drawing —, and a green "Resume explanation"
// button comes up on the screen. It takes the page back where the explanation was and goes on from a word back. The
// page's own scrolling (the board following the voice) never holds anything.
// (it. 1016, Julian) the button has ONE place, whatever scrolls under it: in the middle, a little under half of the screen
// (where a child's thumb reaches), or where it was dragged (remembered); always whole on the screen

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { pauseState, subscribePause } from '../math/timing';

const OWN = '[data-voice-dock], [role="menu"], [data-resume-bubble], [aria-label="Step controls"], input, textarea, select';
const boardBox = () => document.querySelector('.steps-scroll[data-enter="f"]');
const canScroll = () => {
  const v = boardBox();
  return document.documentElement.scrollHeight > window.innerHeight + 4 || (!!v && v.scrollHeight > v.clientHeight + 4);
};
const here = () => ({ y: window.scrollY, v: boardBox()?.scrollTop ?? 0 });

const KEY = 'math-explorer-resume-place';
// (its middle, as a share of the screen: it holds when a phone is turned)
interface Place { x: number; y: number }
const HOME: Place = { x: 0.5, y: 0.58 };
const saved = (): Place | null => { try { const a = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Place | null; return a && Number.isFinite(a.x) && Number.isFinite(a.y) ? a : null; } catch { return null; } };

export function ResumeHold(): ReactElement | null {
  const paused = useSyncExternalStore(subscribePause, () => pauseState.paused, () => false);
  const [going, setGoing] = useState(false);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; l: number; t: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  // where the explanation was: taken before the hand moves the page
  const back = useRef<{ y: number; v: number } | null>(null);

  useEffect(() => {
    const flip = () => window.dispatchEvent(new CustomEvent('mx-say-pause'));
    const hold = (from: { y: number; v: number }) => {
      if (pauseState.paused || !canScroll()) return;
      back.current = from;
      flip();
    };
    const mine = (t: EventTarget | null) => !(t instanceof Element && t.closest(OWN));
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaY) > 2 && !e.ctrlKey && mine(e.target)) hold(here()); };
    let touch: { y: number; from: { y: number; v: number } } | null = null;
    const start = (e: TouchEvent) => { touch = mine(e.target) && e.touches.length === 1 ? { y: e.touches[0].clientY, from: here() } : null; };
    const move = (e: TouchEvent) => { if (touch && Math.abs(e.touches[0].clientY - touch.y) > 12) { hold(touch.from); touch = null; } };
    const key = (e: KeyboardEvent) => { if (/^(PageUp|PageDown|ArrowUp|ArrowDown|Home|End)$/.test(e.key) && mine(e.target)) hold(here()); };
    const bar = () => hold(here());
    // (paused some other way — the Pause button: the place kept is where it stood)
    const off = subscribePause(() => { if (pauseState.paused) back.current ??= here(); else { back.current = null; setGoing(false); } });
    const resuming = () => {
      setGoing(true);
      const b = back.current;
      if (!b) return;
      document.body.dataset.pageHeld = String(performance.now() + 2500);
      window.scrollTo({ top: b.y, behavior: 'smooth' });
      boardBox()?.scrollTo({ top: b.v, behavior: 'smooth' });
    };
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('keydown', key);
    window.addEventListener('mx-user-scroll', bar);
    window.addEventListener('mx-resuming', resuming);
    return () => {
      off();
      window.removeEventListener('wheel', wheel); window.removeEventListener('touchstart', start); window.removeEventListener('touchmove', move);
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
      // (never dragged: not over the voice's box — above it, or beside it on a phone held sideways)
      const d = own ? null : document.querySelector('[data-voice-dock]')?.getBoundingClientRect();
      if (d && q.x < d.right + 8 && q.x + w > d.left - 8 && q.y < d.bottom + 8 && q.y + h > d.top - 18) {
        q = window.innerHeight < 500 && d.right + w + 24 < document.documentElement.clientWidth ? fit(d.right + 16, q.y) : fit(q.x, d.top - h - 20);
      }
      setAt(q);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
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
      className={`mx-vbtn is-resume mx-resume-pop fixed z-[62] touch-none select-none ${going ? 'is-out' : ''}`} style={{ left: at?.x ?? 0, top: at?.y ?? 0, visibility: at ? 'visible' : 'hidden', padding: '0 0.85rem' }}>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>
      Resume explanation
    </button>,
    document.body,
  );
}
