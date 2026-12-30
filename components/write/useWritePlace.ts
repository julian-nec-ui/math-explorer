// (it. 1181, moved out of WriteBoard.tsx) where Write it's window stands: the whole screen on a phone and a tablet, on a computer where the exercise is
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { remK } from '../math/remK';

type Place = { l: number; t: number; w: number; h: number; way: 'up' | 'side' | 'tab' | 'desk' };
type Box = RefObject<HTMLDivElement | null>;
export function useWritePlace(panelRef: Box, viewRef: Box, desk: boolean, finger: boolean): Place | null {
  const [at, setAt] = useState<Place | null>(null);
  const whole = !desk || finger;
  useLayoutEffect(() => {
    const place = () => {
      const p = panelRef.current; if (!p) return;
      const pr = p.getBoundingClientRect(), x0 = pr.left + p.clientLeft, y0 = pr.top + p.clientTop, W = window.innerWidth, H = window.innerHeight; let to: Place;
      if (whole) to = { l: -x0, t: -y0, w: W, h: H, way: desk ? 'tab' : W > H ? 'side' : 'up' };
      else {
        const k = remK() * 16, a = viewRef.current?.getBoundingClientRect(); if (!a) return;
        // (it. 1176, Julian: "it covers the keys above: unacceptable") always under the page's rows of keys, whole
        const rows = p.querySelector('[data-rows]')?.getBoundingClientRect().bottom ?? 0;
        const gap = 0.1875 * k, left = Math.max(pr.left + gap, a.left - k), top = Math.max(a.top - 0.5 * k, rows + 0.625 * k);
        to = { l: left - x0, t: top - y0, w: Math.min(pr.right, W) - gap - left, h: Math.max(22 * k, Math.min(pr.bottom, H) - gap - top), way: 'desk' };
      }
      setAt(o => (o && o.way === to.way && Math.abs(o.l - to.l) + Math.abs(o.t - to.t) + Math.abs(o.w - to.w) + Math.abs(o.h - to.h) < 2 ? o : to));
    };
    place();
    const later = [120, 700].map(ms => window.setTimeout(place, ms));
    window.addEventListener('resize', place); window.addEventListener('scroll', place);
    return () => { later.forEach(window.clearTimeout); window.removeEventListener('resize', place); window.removeEventListener('scroll', place); };
  }, [desk, whole, panelRef, viewRef]);
  // (the page under it stands still, and is found where it was)
  useEffect(() => { if (!whole) return; const r = document.documentElement, was = r.style.overflow; r.style.overflow = 'hidden'; return () => { r.style.overflow = was; }; }, [whole]);
  return at;
}
