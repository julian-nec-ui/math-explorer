"use client";

// (it. 991, Julian — mock-up "the bullet") the export's progress: a bright bullet shoots from the left to the new end, a small
// flash where it lands, and the bar is coloured up to there; then it rests.
// (it. 1127, Julian: too quick at first, one on top of another) not one for every page any more: they start once two pages are made
// (`ready`), each goes calmly — the longer the way, the longer it takes, so always about the same speed — and rests a moment; the
// next takes all the pages made meanwhile. `onFull`: the bar has come to its end (the file is saved then)
import { useEffect, useRef, useState, type ReactElement } from 'react';

const REST = 240, SETTLE = 300; // (ms: between two bullets; the bar's own growth as one lands, globals.css .mx-pdf-fill)
const FIRST = 8; // (% — a shorter way would only blink at the bar's edge: 60 pages, two of them made)
/** the bar may start: two pages made; of a short export (4 pages at most) all of them — one calm pulse to its end, about a second, says
 *  that it was made (Julian: over too quickly, it isn't noticed) */
export const barReady = (done: number, pages: number): boolean => done >= (pages <= 4 ? pages : 2);
const flight = (pct: number) => 600 + 4 * pct;
/** the longest a bar can still take to its end (a bullet on its way, its rest, the last one): for who waits for it */
export const FULL_MS = 2 * flight(100) + REST + SETTLE + 200;

export function PdfProgress({ pct, ready = true, onFull }: { pct: number; ready?: boolean; onFull?: () => void }): ReactElement {
  const track = useRef<HTMLDivElement>(null), bullet = useRef<HTMLSpanElement>(null), flash = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  const now = useRef({ pct, onFull });
  const busy = useRef(false), landed = useRef(0), timer = useRef(0), anim = useRef<Animation | null>(null);
  const go = useRef(() => {});
  go.current = () => {
    const tr = track.current, b = bullet.current, f = flash.current, to = now.current.pct;
    if (busy.current || !tr || !b || !f || to <= landed.current || to < FIRST) return;
    busy.current = true;
    const x = (tr.clientWidth * to) / 100;
    const a = b.animate([{ transform: 'translateX(-34px)', opacity: 0 }, { opacity: 1, offset: 0.18 }, { transform: `translateX(${Math.max(0, x - 30)}px)`, opacity: 1 }],
      { duration: flight(to), easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    anim.current = a;
    a.onfinish = () => {
      landed.current = to;
      setShown(to);
      f.style.left = `${x}px`;
      f.animate([{ opacity: 1, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 520, easing: 'ease-out' });
      b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
      timer.current = window.setTimeout(() => {
        busy.current = false;
        if (to >= 100) now.current.onFull?.(); else go.current();
      }, to >= 100 ? SETTLE : REST);
    };
  };
  useEffect(() => { now.current = { pct, onFull }; if (ready) go.current(); }, [pct, ready, onFull]);
  useEffect(() => () => { window.clearTimeout(timer.current); anim.current?.cancel(); busy.current = false; }, []);
  return (
    <div ref={track} className="mx-pdf-track relative">
      <div className="mx-pdf-fill" style={{ width: `${shown}%` }} />
      <span ref={bullet} aria-hidden="true" className="mx-pdf-bullet" />
      <span ref={flash} aria-hidden="true" className="mx-pdf-flash" />
    </div>
  );
}
