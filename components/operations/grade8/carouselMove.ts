"use client";

// (it. 1092, Julian: "it turns non-stop, a child no longer knows where he is; it must stop — the last one in the middle; one swipe, one
// shape, however hard; past the last it goes a little and comes back, calmly, to say: this is the last") how a row with two ends is moved,
// the shapes' (ShapeCarousel) and the pyramid's bases (PyrCarousel): a trackpad's sideways swipe, a finger or the mouse, and the bounce
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from 'react';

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

/** a row of cards with two ends (CardCarousel, PyrCarousel — each draws its own cards): picked one a swipe, following a finger / the mouse,
 *  or by the dots under it, a press or drawn along. `step`: from a card to the next (px). `hold` goes on the row's box, `dots` on the dots */
export function useCardRow(n: number, ix: number, onPick: (i: number) => void, step: number, small: boolean) {
  const go = (i: number) => { const j = Math.max(0, Math.min(n - 1, i)); if (j !== ix) onPick(j); };
  const drag = useRef<{ x: number; id: number; moved: boolean; raw: number } | null>(null);
  // (`dx`: towards the neighbour, hardly further; `pull`: the whole row past its end)
  const [dx, setDx] = useState(0), [pull, setPull] = useState(0);
  const box = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null), drawn = useRef(-1e9);
  const turn = (dir: -1 | 1) => { if (ix + dir < 0 || ix + dir >= n) bounce(row.current, 0, -dir * (small ? 20 : 26)); else go(ix + dir); };
  useSideSwipe(box, turn);
  const move = (raw: number) => {
    const nb = ix + (raw < 0 ? 1 : -1), len = Math.abs(raw);
    if (nb < 0 || nb >= n) { setDx(0); setPull(rubber(raw)); return; }
    setPull(0); setDx(len <= step ? raw : Math.sign(raw) * (step + Math.abs(rubber(len - step)) * 0.4));
  };
  // let go: one on, however far or fast it was drawn; at an end it swings back
  const end = (e: PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    setDx(0); setPull(0);
    if (pull) bounce(row.current, pull); else if (e.type !== 'pointercancel' && Math.abs(d.raw) > 22) go(ix + (d.raw < 0 ? 1 : -1));
    drawn.current = performance.now();
  };
  const dragging = dx !== 0;
  // (the dots drawn under a finger / the mouse: the one under it is picked, the cards follow)
  const onDots = useRef(false);
  const pickDot = (e: PointerEvent) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); go(Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * (n - 1))); };
  const hold = {
    onPointerDown: (e: PointerEvent) => { if ((e.target as HTMLElement).closest('[data-nav], [data-dots]')) return; if (e.button > 0) return; row.current?.getAnimations().forEach(a => a.cancel()); drag.current = { x: e.clientX, id: e.pointerId, moved: false, raw: 0 }; },
    onPointerMove: (e: PointerEvent) => { const d = drag.current; if (!d || d.id !== e.pointerId) return; const m = e.clientX - d.x; if (!d.moved && Math.abs(m) > 6) { d.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* (no such pointer) */ } } if (d.moved) { d.raw = m; move(m); } },
    onPointerUp: end, onPointerCancel: end,
    onClickCapture: (e: MouseEvent) => { if (drag.current?.moved || performance.now() - drawn.current < 80) { e.stopPropagation(); e.preventDefault(); } },
  };
  const dots = {
    onPointerDown: (e: PointerEvent) => { onDots.current = true; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* (no such pointer) */ } pickDot(e); },
    onPointerMove: (e: PointerEvent) => { if (onDots.current) pickDot(e); },
    onPointerUp: () => { onDots.current = false; }, onPointerCancel: () => { onDots.current = false; },
  };
  return { go, dx, pull, dragging, box, row, hold, dots };
}
