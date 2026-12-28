"use client";

// (it. 997, Julian) the voice's box on a board where the teacher's wand points: it stays in one place — the screen's
// bottom-right corner, or wherever it was dragged (remembered) —, folds towards its bottom-right corner into a small
// square, and opens again. A press that moves drags it; only a still click works a button

import { useEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { barsTop } from './balloonPlace';
import { stuckArea, stuckBottom } from './stickFig';

// (it. 1025) a lesson's box keeps a place of its own
const KEY = 'math-explorer-voice-dock', LESSON_KEY = 'math-explorer-lesson-dock';
interface At { r: number; b: number }
// (it. 1010) a phone held upright: the page has room under it for the box, so the bars stand above the box, not under it
const upright = () => window.matchMedia('(max-width: 47.99rem) and (orientation: portrait)').matches;
const read = (key: string): At | null => { try { const a = JSON.parse(localStorage.getItem(key) ?? 'null') as At | null; return a && Number.isFinite(a.r) && Number.isFinite(a.b) ? a : null; } catch { return null; } };

export function VoiceDock({ dockRef, boxRef, small, corner, onEnter, children, lesson = false }: { lesson?: boolean; dockRef: RefObject<HTMLDivElement | null>; boxRef: RefObject<HTMLDivElement | null>; small: boolean; corner: ReactNode; onEnter: () => void; children: ReactNode }): ReactElement {
  const [at, setAt] = useState<At | null>(() => read(lesson ? LESSON_KEY : KEY));
  const [, setTick] = useState(0);
  const drag = useRef<{ x: number; y: number; r: number; b: number; moved: boolean; id: number } | null>(null);
  // (kept on the screen and above the bars at its bottom)
  useEffect(() => {
    const again = () => setTick(t => t + 1);
    const id = window.setInterval(again, 600);
    window.addEventListener('resize', again);
    return () => { window.clearInterval(id); window.removeEventListener('resize', again); };
  }, []);
  // (a phone: the box stands over the board's lower part — the page gets that much room under it, so every line can be
  // scrolled up clear of it)
  useEffect(() => {
    const was = document.body.style.paddingBottom;
    const room = () => {
      if (drag.current) return; // (it. 1009) never while the box is carried: the page would shift under the finger
      const h = dockRef.current?.offsetHeight ?? 0;
      // (it. 1023) a tablet held upright, the figure staying at the top of the board's own area: the room is made in there
      // (the page scrolling too took the figure off the screen)
      // (it. 1025: a lesson says where)
      const inside = document.querySelector<HTMLElement>('[data-dock-room]') ?? stuckArea()?.querySelector<HTMLElement>('[data-say-wand]');
      // (it. 1027: from the box's top: over the bars it stands higher, and the last line could not get clear of it)
      const area = stuckArea()?.getBoundingClientRect(), dt = dockRef.current?.getBoundingClientRect().top;
      const up = area && dt && !inside?.hasAttribute('data-dock-room') ? Math.min(area.bottom - dt, h + 160) : 0;
      if (inside) { inside.style.paddingBottom = `${Math.round(Math.max(h, up)) + 40}px`; document.body.style.paddingBottom = was; return; }
      document.body.style.paddingBottom = window.matchMedia('(max-width: 63.99rem), (max-height: 37.49rem)').matches ? `${h + 40}px` : was;
    };
    const id = window.setInterval(room, 500);
    room();
    // (it. 1009, Julian) a finger on the box moves the box only, never the page (Summary's list still scrolls)
    const el = dockRef.current;
    const still = (e: TouchEvent) => { if (e.cancelable && !(e.target as Element).closest('.mx-summary, [role="menu"]')) e.preventDefault(); };
    el?.addEventListener('touchmove', still, { passive: false });
    return () => { window.clearInterval(id); el?.removeEventListener('touchmove', still); document.body.style.paddingBottom = was; };
  }, [dockRef]);
  // (it. 1010) the explanation over, the bars come (« Prev, Next »): the page goes to its end, where the last lines, the
  // bars and the box all show, one under the other
  const hasBars = Number.isFinite(barsTop());
  const had = useRef(hasBars);
  useEffect(() => {
    const came = hasBars && !had.current;
    had.current = hasBars;
    // (it. 1024, Julian: "it scrolls down to the very bottom, which covers the explanation") not with a figure that stays at
    // the top: there the page's end leaves the last lines — and the answer — behind it; WandPointer sets the page
    if (!came || stuckBottom() || !upright() || dockRef.current?.hasAttribute('data-placed') || drag.current) return;
    const id = window.setTimeout(() => {
      document.body.dataset.pageHeld = String(performance.now() + 6000); // (the wand, done, does not pull it back)
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }, 700);
    return () => window.clearTimeout(id);
  }, [hasBars, dockRef]);
  // (it. 1011, Julian) a wide screen: once a written line reaches down to the box in the board's right corner, the box
  // goes to the left corner, under the shape — once, and stays there (asked at every look, it went to and fro)
  // (it. 1030) first only down, to the window's foot, still on the right: to the left it stands over a big figure
  const [left, setLeft] = useState(false), [foot, setFoot] = useState(false);
  useEffect(() => {
    if (left) return;
    const born = performance.now(); // (the lines of before the start are still going)
    const id = window.setInterval(() => {
      const c = document.querySelector('[data-say-wand] [data-vo-board]')?.getBoundingClientRect(), d = dockRef.current;
      if (!c || !d || performance.now() - born < 1500 || d.hasAttribute('data-placed')) return;
      const at0 = c.bottom - 10 - d.offsetHeight, at1 = window.innerHeight - 10 - d.offsetHeight, top = foot ? Math.max(at0, at1) : at0, from = c.right - 10 - d.offsetWidth;
      if ([...document.querySelectorAll('[data-say-wand] [data-vo-num] > *')].some(l => { const q = l.getBoundingClientRect(); return q.height > 0 && q.bottom > top - 6 && q.right > from && Number(getComputedStyle(l).opacity) > 0.05; })) { if (!foot && at1 > at0 + 16) setFoot(true); else setLeft(true); }
    }, 200);
    return () => window.clearInterval(id);
  }, [left, foot, dockRef]);
  const size = dockRef.current?.getBoundingClientRect();
  const bars = barsTop();
  // (it. 1009, Julian) put somewhere by hand, it goes anywhere on the screen, over the bars too; only a box never
  // moved keeps above them — and only bars that are on the screen count (one below it pushed the box off the screen)
  // (it. 1077) at the window's foot beside the bar, not over it: on an upright tablet it lay over Next
  const barR = document.querySelector('[role="group"][aria-label="Step controls"]:not([aria-hidden])')?.getBoundingClientRect();
  const beside = !barR || !size || barR.right < window.innerWidth - size.width - 16;
  const floor = at ? 6 : foot && !left && beside ? 10 : upright() ? 10 : bars > window.innerHeight / 2 && bars < window.innerHeight ? window.innerHeight - bars + 8 : 10;
  // (never dragged: the bottom-right corner. (it. 1142, Julian) a phone held sideways too: its window goes to the left while it
  // explains, the room beside it, on the right, is this box's)
  const sideways = !lesson && window.innerHeight < 500 && window.innerWidth > window.innerHeight;
  // (it. 1003, Julian: "inside the board's window") a wide screen, never dragged: in the board's bottom-right corner
  // (it. 1023: not under a figure that stays at the top — there the lines pass, the box stands at the window's foot)
  const card = !sideways && !stuckArea() && window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)').matches ? document.querySelector('[data-say-wand] [data-vo-board]')?.getBoundingClientRect() : undefined;
  // (it. 1027) in the left corner, but over the shape itself (a low window): further left, out over the page's empty side, only
  // as far as it takes to leave the shape free
  let aside = 0;
  if (left && card && size) {
    let sl = Infinity, sb = 0;
    document.querySelectorAll('[data-say-wand] [data-wand-zone="figure"] svg :is(polygon, polyline, path, ellipse, circle, text)').forEach(e => { if ((e as SVGElement).style.filter || e.closest('defs')) return; const q = e.getBoundingClientRect(); if (q.width && Number(getComputedStyle(e).opacity) > 0.05) { sl = Math.min(sl, q.left); sb = Math.max(sb, q.bottom); } });
    if (sb > card.bottom - 10 - size.height) aside = Math.max(0, Math.min(card.left + 10 - 8, card.left + 10 + size.width - (sl - 8)));
  }
  const r = Math.max(6, Math.min(at?.r ?? (left && card ? window.innerWidth - card.left - 10 - (size?.width ?? 60) + aside : card ? window.innerWidth - card.right + 10 : 14), window.innerWidth - (size?.width ?? 60) - (aside ? 8 : 14)));
  const b = Math.max(floor, Math.min(at?.b ?? (foot && !left ? 10 : card ? Math.max(14, window.innerHeight - card.bottom + 10) : 14), window.innerHeight - (size?.height ?? 60) - 14));
  const dragged = useRef(false);
  const down = (e: React.PointerEvent) => {
    dragged.current = false;
    if (e.button !== 0 || (e.target as Element).closest('[role="menu"], .mx-summary')) return;
    drag.current = { x: e.clientX, y: e.clientY, r, b, moved: false, id: e.pointerId };
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d || ev.pointerId !== d.id) return;
      const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      dragged.current = true;
      document.body.dataset.pageHeld = String(performance.now() + 1500); // (no page follows the wand meanwhile)
      setAt({ r: d.r - dx, b: d.b - dy });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (drag.current?.moved) setAt(a => { try { if (a) localStorage.setItem(lesson ? LESSON_KEY : KEY, JSON.stringify(a)); } catch { /* storage unavailable */ } return a; });
      drag.current = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  return createPortal(
    <div ref={dockRef} data-voice-dock data-placed={at ? '' : undefined} data-no-swipe onPointerDown={down} onMouseEnter={onEnter}
      onClickCapture={e => { if (dragged.current) { dragged.current = false; e.preventDefault(); e.stopPropagation(); } }}
      className="fixed z-[61] touch-none select-none cursor-grab active:cursor-grabbing animate-say-in" style={{ right: r, bottom: b, transformOrigin: '100% 100%', transition: at ? undefined : 'right .4s ease, bottom .4s ease' }}>
      <div ref={boxRef} data-explain-box role="status" aria-live="polite"
        className={`relative w-fit max-w-[min(26rem,calc(100vw-1.5rem))] up:max-w-[calc(100vw-2.25rem)] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] ${small ? 'p-1.5' : 'px-2.5 pt-3 pb-2'} font-semibold text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}>
        {children}
      </div>
      <span className="absolute -top-3 -left-3 z-10 rounded-full bg-[#14232c] shadow-[0_2px_6px_rgba(0,0,0,0.5)]">{corner}</span>
    </div>,
    document.body,
  );
}
