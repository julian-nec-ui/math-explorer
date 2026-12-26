"use client";

// (it. 1092, Julian: "it turns non-stop, a child no longer knows where he is; it must stop — the last one in the middle; one swipe, one
// shape, however hard; past the last it goes a little and comes back, calmly, to say: this is the last") how a row with two ends is moved,
// the shapes' (ShapeCarousel) and the pyramid's bases (PyrCarousel): a trackpad's sideways swipe, a finger or the mouse, and the bounce
import { useEffect, useRef, type RefObject } from 'react';

// drawn where there is nothing more: it gives way less and less, 38px at most
export const rubber = (x: number): number => Math.sign(x) * 38 * (1 - Math.exp(-Math.abs(x) / 90));

// back to its place, swinging a little (only past an end; a shape that comes to the middle just settles there). `from`: where the finger
// let it go; 0: from its place — it goes out `far` first
export function bounce(row: HTMLElement | null, from: number, far = 0): void {
  if (!row) return;
  const d = from || far, at = (x: number) => `translateX(${x.toFixed(1)}px)`, ease = 'cubic-bezier(.45,0,.55,1)';
  row.getAnimations().forEach(a => a.cancel());
  const back = [{ transform: at(d), easing: ease }, { transform: at(-d * 0.36), easing: ease }, { transform: at(d * 0.13), easing: ease }, { transform: at(0) }];
  row.animate(from ? back : [{ transform: at(0), easing: 'cubic-bezier(.2,.7,.4,1)' }, ...back], { duration: from ? 760 : 940 });
}

// a trackpad (two fingers sideways): one step a swipe, at once — what it still sends after the fingers are lifted is not a second one; a
// new push is (it slows down, then grows again), so quick swipes one after another each count. The first events, too small to say which way
// it goes, are kept from the page: let through, Chrome takes the whole swipe for itself (the page before)
export function useSideSwipe(box: RefObject<HTMLElement | null>, step: (dir: -1 | 1) => void, off = false): void {
  const live = useRef({ step, off });
  live.current = { step, off };
  useEffect(() => {
    const el = box.current; if (!el) return;
    let axis = '', last = 0, tx = 0, ty = 0, acc = 0, was = 0, rise = 0, peak = 0, went = 0, fell = false;
    const anew = () => { acc = 0; rise = 0; peak = 0; went = 0; fell = false; };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const now = e.timeStamp, k = e.deltaMode === 1 ? 30 : 1, d = e.deltaX * k, size = Math.abs(d);
      // (a pause: the swipe before is over. A short one just after a step may be only the page, busy drawing the new shape: then a new swipe
      // is told by its growing again, as below)
      const rest = now - last;
      if (rest > (went ? 450 : 160)) { axis = ''; tx = ty = was = 0; anew(); } else if (rest > 160 && size < was * 0.5) fell = true;
      last = now;
      if (!axis) {
        tx += size; ty += Math.abs(e.deltaY) * k;
        if (tx + ty >= 4) axis = tx > ty ? 'x' : 'y';
      }
      if (axis === 'y') return;
      e.preventDefault();
      if (live.current.off) return;
      if (went) {
        peak = Math.max(peak, size);
        if (size < peak * 0.6) fell = true;
        rise = size > was * 1.15 + 3 ? rise + 1 : 0;
        if ((fell && rise > 1) || (size > 3 && Math.sign(d) === -went)) anew();
      }
      was = size;
      if (went) return;
      acc += d;
      if (Math.abs(acc) > 22) { went = acc > 0 ? 1 : -1; peak = size; live.current.step(went as -1 | 1); }
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [box]);
}
