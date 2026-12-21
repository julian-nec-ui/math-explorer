"use client";

// (it. 991, Julian — mock-up "the bullet") the export's progress: no light sweeping on and on through the bar any more —
// at every page done a bright bullet shoots from the left to the new end, a small flash where it lands, and the bar is
// coloured up to there; then it rests until the next page
import { useEffect, useRef, useState, type ReactElement } from 'react';

export function PdfProgress({ pct }: { pct: number }): ReactElement {
  const track = useRef<HTMLDivElement>(null), bullet = useRef<HTMLSpanElement>(null), flash = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  const anim = useRef<Animation | null>(null);
  const last = useRef(0);
  useEffect(() => {
    const tr = track.current, b = bullet.current, f = flash.current;
    if (!tr || !b || !f) return;
    if (pct <= 0) { anim.current?.cancel(); anim.current = null; setShown(0); last.current = 0; return; }
    // (a page done before the last bullet landed: that one's colour put in at once, the new bullet goes)
    if (anim.current) { anim.current.cancel(); setShown(last.current); }
    last.current = pct;
    const x = (tr.clientWidth * pct) / 100;
    const a = b.animate([{ transform: 'translateX(-34px)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translateX(${Math.max(0, x - 30)}px)`, opacity: 1 }],
      { duration: 380, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
    anim.current = a;
    a.onfinish = () => {
      anim.current = null;
      setShown(pct);
      f.style.left = `${x}px`;
      f.animate([{ opacity: 1, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 420, easing: 'ease-out' });
      b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    };
  }, [pct]);
  return (
    <div ref={track} className="mx-pdf-track relative">
      <div className="mx-pdf-fill" style={{ width: `${shown}%` }} />
      <span ref={bullet} aria-hidden="true" className="mx-pdf-bullet" />
      <span ref={flash} aria-hidden="true" className="mx-pdf-flash" />
    </div>
  );
}
