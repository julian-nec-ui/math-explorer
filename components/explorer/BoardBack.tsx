"use client";

// (it. 1032, Julian: "a back button under the window, aligned with the board, at a distance that rests the eye") a tablet, a laptop, a
// desktop — never a phone: under the board's card, its right edge on the card's, a raised bevelled key with an arrow: Back, and
// under the word where it goes (the grade). It goes to the Roadmap, to the chapter it came from (askRoadmap: something running
// asks first). Away while explaining. It follows the card as the area scrolls; under the screen's edge it waits there
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { askRoadmap } from './roadmapBack';
import { gradeSuffix, useGrade } from '../roadmap/grades';

const DESK = '(min-width: 48rem) and (min-height: 37.5rem)';
export function BoardBack({ view, on }: { view: { current: HTMLElement | null }; on: boolean }): ReactElement | null {
  const grade = useGrade();
  const ref = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ r: number; t: number } | null>(null);
  useEffect(() => {
    if (!on) { setAt(null); return; }
    let raf = 0, last = '';
    const look = () => {
      raf = requestAnimationFrame(look);
      const v = view.current, b = ref.current;
      if (!v || !window.matchMedia(DESK).matches) { if (last) { last = ''; setAt(null); } return; }
      // (a board on one card: the card; the older boards (grades 1–7), without one: all that is drawn on them, together)
      const card = v.querySelector<HTMLElement>('[data-vo-board]'), root = card ? null : v.querySelector<HTMLElement>('[data-say-left]') ?? (v.firstElementChild as HTMLElement | null);
      if (!card && !root) return;
      let c: { right: number; bottom: number };
      if (card) c = card.getBoundingClientRect();
      else {
        let right = 0, bottom = 0;
        root!.querySelectorAll<HTMLElement>(':scope > *, :scope > * > *').forEach(e => { const q = e.getBoundingClientRect(); if (q.width > 2 && q.height > 2) { right = Math.max(right, q.right); bottom = Math.max(bottom, q.bottom); } });
        if (!bottom) return;
        c = { right, bottom: bottom - 14 };
      }
      // (below the card's raised edge and its shadow: 30 px, then the key)
      const a = v.getBoundingClientRect(), h = b?.offsetHeight || 46;
      const t = Math.round(c.bottom + 30), r = Math.round(window.innerWidth - c.right);
      const key = t + h > Math.min(window.innerHeight, a.bottom + 64) || t < a.top ? 'x' : `${r}:${t}`;
      if (key === last) return;
      last = key;
      setAt(key === 'x' ? null : { r, t });
    };
    raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, [on, view]);
  if (!on) return null;
  const to = grade ? `${grade}${gradeSuffix(grade)} grade` : 'the Roadmap';
  return (
    <button ref={ref} type="button" data-board-back onClick={() => askRoadmap()} aria-label={`Back to ${to}, on the Roadmap`} title={`Back to ${to}`}
      className="mx-board-back fixed z-30 hidden desk:inline-flex"
      style={{ right: at?.r ?? 0, top: at?.t ?? -200, opacity: at ? 1 : 0, pointerEvents: at ? 'auto' : 'none' }}>
      <span aria-hidden="true" className="mx-board-back-arrow">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H6" /><path d="M11.5 5.5 5 12l6.5 6.5" /></svg>
      </span>
      <span className="mx-board-back-word leading-none">Back</span>
    </button>
  );
}
