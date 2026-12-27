"use client";

// (it. 1135, Julian: "nothing says that I have to scroll down") Explore math's cards, turned over: when their words don't fit, a small scroll bar (always the same length) in the
// colour of the card's edge, ON its right edge — the edge's line goes through its middle. It moves with the words, as far as they do (and can be pulled); at their end it is at the foot of the edge;
// with a mouse only while that is over the card (css); nothing where everything fits
import { useEffect, useRef, type PointerEvent, type ReactElement } from 'react';

const faceOf = (track: HTMLElement | null) => track?.parentElement?.previousElementSibling as HTMLElement | null | undefined;

// (Julian: running down the whole edge for a few lines of words, it went much too fast) the bar goes down exactly as far as the words go up: it begins that far
// over the foot of the edge and ends there. Only words longer than the edge make it slower than them, from the very top
const path = (over: number, t: HTMLElement, b: HTMLElement) => { const free = t.clientHeight - b.offsetHeight, way = Math.min(Math.max(0, over), free); return { from: free - way, way }; };

/** stands right after the scrolling face; `on`: the card is turned over */
export function CardScroll({ on }: { on: boolean }): ReactElement {
  const track = useRef<HTMLDivElement>(null), thumb = useRef<HTMLSpanElement>(null), pull = useRef<{ y: number; top: number; per: number } | null>(null);
  useEffect(() => {
    const t = track.current, b = thumb.current, face = faceOf(t);
    if (!t || !b || !face) return;
    const look = () => {
      const over = face.scrollHeight - face.clientHeight, { from, way } = path(over, t, b);
      t.parentElement?.classList.toggle('is-on', on && over > 6);
      b.style.transform = `translateY(${from + way * (over - face.scrollTop < 1 ? 1 : Math.max(0, face.scrollTop / over))}px)`;
    };
    look();
    face.addEventListener('scroll', look, { passive: true });
    const ro = new ResizeObserver(look);
    ro.observe(face);
    return () => { face.removeEventListener('scroll', look); ro.disconnect(); };
  }, [on]);
  // (the whole line takes the mouse, a little wider than it looks: beside the bar a click brings the bar there — it never turns the card back)
  const hold = (e: PointerEvent<HTMLDivElement>) => {
    const face = faceOf(track.current), b = thumb.current;
    if (!face || !b) return;
    e.stopPropagation(); e.preventDefault();
    // (measured on the screen: the card stands a little in perspective)
    const line = e.currentTarget.getBoundingClientRect(), bar = b.getBoundingClientRect(), over = face.scrollHeight - face.clientHeight;
    const z = line.height / e.currentTarget.clientHeight, { from, way } = path(over, e.currentTarget, b), per = over / Math.max(1, way * z);
    if (e.clientY < bar.top || e.clientY > bar.bottom) face.scrollTop = (e.clientY - line.top - from * z - bar.height / 2) * per;
    pull.current = { y: e.clientY, top: face.scrollTop, per };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => { const p = pull.current, face = faceOf(track.current); if (p && face) { e.stopPropagation(); face.scrollTop = p.top + (e.clientY - p.y) * p.per; } };
  const drop = () => { pull.current = null; };
  return (
    <div className="site-car-sb" aria-hidden="true">
      <div ref={track} onPointerDown={hold} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} onClick={e => e.stopPropagation()}><span ref={thumb} /></div>
    </div>
  );
}
