// (it. 1152, Julian) how many questions, by a swipe: left and right ANYWHERE in the window (up and down turns the levels: drum.ts), one finger on a
// phone or a tablet, two on a trackpad: one swipe, one number, to the right the bigger one. On the numbers themselves, and on the level's name
// beside them, the light also stays under the finger (or the mouse) as far as it goes, and up and down works too. A press still picks a number
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { onePush } from './onePush';

export function useCountSlide(seg: RefObject<HTMLDivElement | null>, on: boolean, at: number, last: number, pick: (k: number) => void): void {
  const now = useRef({ at, pick }), held = useRef(false);
  useEffect(() => { now.current = { at, pick }; });
  const put = (p: number) => seg.current?.style.setProperty('--at', String(p));
  // (the hand has it: the light stays under it, whatever number is lit meanwhile)
  useLayoutEffect(() => { if (!held.current) put(at); }, [at]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = seg.current, root = el?.closest<HTMLElement>('.mxdr'), box = root?.closest<HTMLElement>('.steps-scroll') ?? root; if (!el || !box || !on) return;
    const near = (e: Event) => !!(e.target as HTMLElement).closest('.qs, .now');
    type Hand = { x: number; y: number; id: number; from: number; near: boolean; way: '' | 'x' | 'y'; p: number; t: number; v: number };
    let h = null as Hand | null;
    const to = (k: number) => { const n = Math.max(0, Math.min(last, k)); if (n !== now.current.at) { now.current.at = n; now.current.pick(n); } return n; };
    const down = (e: PointerEvent) => { if (e.button || !e.isPrimary) return; const k = now.current.at; h = { x: e.clientX, y: e.clientY, id: e.pointerId, from: k, near: near(e), way: '', p: k, t: performance.now(), v: 0 }; };
    const move = (e: PointerEvent) => {
      if (!h || e.pointerId !== h.id) return;
      const dx = e.clientX - h.x, dy = e.clientY - h.y;
      if (!h.way) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
        h.way = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (h.way === 'y' && !h.near) { h = null; return; }
        el.setPointerCapture(h.id); held.current = true; el.classList.add('held');
      }
      // on the numbers: the light under the finger; elsewhere: one swipe, one number
      const one = h.near ? el.querySelector<HTMLElement>('.th')?.offsetWidth || 50 : 110, lo = h.near ? 0 : Math.max(0, h.from - 1), hi = h.near ? last : Math.min(last, h.from + 1), n = performance.now();
      let p = h.from + (h.way === 'x' ? dx : dy) / one;
      // past the ends it gives a little
      if (p < lo) p = lo - 0.12 * (1 - Math.exp((p - lo) * 2)); if (p > hi) p = hi + 0.12 * (1 - Math.exp((hi - p) * 2));
      h.v = (p - h.p) / Math.max(1, n - h.t); h.p = p; h.t = n; put(p); to(Math.round(p));
    };
    const lift = (e: PointerEvent) => {
      if (!h || e.pointerId !== h.id) return; const d = h; h = null; if (!d.way) return;
      held.current = false; el.classList.remove('held');
      // (a short or a quick swipe goes to the next number that way, even if the light didn't get there)
      const off = d.p - d.from, quick = performance.now() - d.t < 80 && Math.abs(d.v) > 0.0025 && Math.sign(d.v) === Math.sign(off), far = Math.abs(off) > (d.near ? 0.5 : 0.28);
      put(to(e.type === 'pointercancel' ? d.from : Math.round(d.p) !== d.from ? Math.round(d.p) : quick || far ? d.from + Math.sign(off) : d.from));
      // (a swipe that began on a key doesn't press it)
      const no = (c: Event) => { c.preventDefault(); c.stopPropagation(); }; window.addEventListener('click', no, true); window.setTimeout(() => window.removeEventListener('click', no, true), 60);
    };
    const push = onePush(d => { to(now.current.at + d); }, true), wheel = (e: WheelEvent) => { if (near(e) || Math.abs(e.deltaX) > Math.abs(e.deltaY)) push(e); };
    box.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', lift); window.addEventListener('pointercancel', lift); box.addEventListener('wheel', wheel, { passive: false });
    return () => { box.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', lift); window.removeEventListener('pointercancel', lift); box.removeEventListener('wheel', wheel); };
  }, [last, on]); // eslint-disable-line react-hooks/exhaustive-deps
}
