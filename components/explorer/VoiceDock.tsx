"use client";

// (it. 997, Julian) the voice's box on a board where the teacher's wand points: it stays in one place — the screen's
// bottom-right corner, or wherever it was dragged (remembered) —, folds towards its bottom-right corner into a small
// square, and opens again. A press that moves drags it; only a still click works a button

import { useEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { barsTop } from './balloonPlace';

const KEY = 'math-explorer-voice-dock';
interface At { r: number; b: number }
const read = (): At | null => { try { const a = JSON.parse(localStorage.getItem(KEY) ?? 'null') as At | null; return a && Number.isFinite(a.r) && Number.isFinite(a.b) ? a : null; } catch { return null; } };

export function VoiceDock({ dockRef, boxRef, small, corner, onEnter, children }: { dockRef: RefObject<HTMLDivElement | null>; boxRef: RefObject<HTMLDivElement | null>; small: boolean; corner: ReactNode; onEnter: () => void; children: ReactNode }): ReactElement {
  const [at, setAt] = useState<At | null>(read);
  const [, setTick] = useState(0);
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
      const h = dockRef.current?.offsetHeight ?? 0;
      document.body.style.paddingBottom = window.matchMedia('(max-width: 63.99rem), (max-height: 37.49rem)').matches ? `${h + 40}px` : was;
    };
    const id = window.setInterval(room, 500);
    room();
    return () => { window.clearInterval(id); document.body.style.paddingBottom = was; };
  }, [dockRef]);
  const size = dockRef.current?.getBoundingClientRect();
  const bars = barsTop();
  const floor = Number.isFinite(bars) && bars > window.innerHeight / 2 ? window.innerHeight - bars + 8 : 10;
  // (never dragged: the bottom-right corner; a phone held sideways — the formulas are on the right there —: bottom-left,
  // under the buttons)
  const sideways = window.innerHeight < 500 && window.innerWidth > window.innerHeight;
  // (it. 1003, Julian: "inside the board's window") a wide screen, never dragged: in the board's bottom-right corner
  const card = !sideways && window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)').matches ? document.querySelector('[data-say-wand] [data-vo-board]')?.getBoundingClientRect() : undefined;
  const r = Math.max(6, Math.min(at?.r ?? (sideways ? window.innerWidth : card ? window.innerWidth - card.right + 10 : 14), window.innerWidth - (size?.width ?? 60) - 14));
  const b = Math.max(floor, Math.min(at?.b ?? (card ? Math.max(14, window.innerHeight - card.bottom + 10) : 14), window.innerHeight - (size?.height ?? 60) - 14));
  const drag = useRef<{ x: number; y: number; r: number; b: number; moved: boolean; id: number } | null>(null);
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
      setAt({ r: d.r - dx, b: d.b - dy });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (drag.current?.moved) setAt(a => { try { if (a) localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* storage unavailable */ } return a; });
      drag.current = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  return createPortal(
    <div ref={dockRef} data-voice-dock data-no-swipe onPointerDown={down} onMouseEnter={onEnter}
      onClickCapture={e => { if (dragged.current) { dragged.current = false; e.preventDefault(); e.stopPropagation(); } }}
      className="fixed z-[60] touch-none select-none cursor-grab active:cursor-grabbing animate-say-in" style={{ right: r, bottom: b, transformOrigin: '100% 100%', transition: at ? undefined : 'right .4s ease, bottom .4s ease' }}>
      <div ref={boxRef} data-explain-box role="status" aria-live="polite"
        className={`relative w-fit max-w-[min(26rem,calc(100vw-1.5rem))] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] ${small ? 'p-1.5' : 'px-2.5 pt-3 pb-2'} font-semibold text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}>
        {children}
      </div>
      <span className="absolute -top-3 -left-3 z-10 rounded-full bg-[#14232c] shadow-[0_2px_6px_rgba(0,0,0,0.5)]">{corner}</span>
    </div>,
    document.body,
  );
}
