// (it. 1161, Julian) a choice of two on the level's card is a slider: a press on either word, the knob taken with the mouse or a finger, two fingers
// left and right on a trackpad. `--v` (0 … 1) is where the knob stands (reel.css `.sw`). Up and down over it still turns the drum
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { noClick, onePush } from './onePush';

export function useSwitch(box: RefObject<HTMLDivElement | null>, at: number, pick: (k: 0 | 1) => void): void {
  const now = useRef({ at, pick }), held = useRef(false);
  useEffect(() => { now.current = { at, pick }; });
  const put = (p: number) => box.current?.style.setProperty('--v', String(Math.round(p * 1000) / 1000));
  // (the hand has it: the knob stays under it, whichever word is lit meanwhile)
  useLayoutEffect(() => { if (!held.current) put(at); }, [at]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = box.current; if (!el) return;
    let h = null as { x: number; y: number; id: number; from: number; on: boolean; p: number; t: number; v: number } | null;
    const to = (k: number) => { const n = k > 0 ? 1 : 0; if (n !== now.current.at) { now.current.at = n; now.current.pick(n); } return n; };
    const down = (e: PointerEvent) => { if (e.button || !e.isPrimary) return; const k = now.current.at; h = { x: e.clientX, y: e.clientY, id: e.pointerId, from: k, on: false, p: k, t: performance.now(), v: 0 }; };
    const move = (e: PointerEvent) => {
      if (!h || e.pointerId !== h.id) return;
      const dx = e.clientX - h.x, dy = e.clientY - h.y;
      if (!h.on) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return; if (Math.abs(dy) >= Math.abs(dx)) { h = null; return; } h.on = true; held.current = true; el.setPointerCapture(h.id); el.classList.add('held'); }
      // (at the ends it gives a little)
      const give = (x: number) => 0.05 * (1 - Math.exp(-x * 4)), n = performance.now(); let p = h.from + dx / (el.clientWidth / 2);
      if (p < 0) p = -give(-p); if (p > 1) p = 1 + give(p - 1);
      h.v = (p - h.p) / Math.max(1, n - h.t); h.p = p; h.t = n; put(p); to(Math.round(p));
    };
    const lift = (e: PointerEvent) => {
      if (!h || e.pointerId !== h.id) return; const d = h; h = null; if (!d.on) return;
      held.current = false; el.classList.remove('held');
      const off = d.p - d.from, quick = performance.now() - d.t < 80 && Math.abs(d.v) > 0.002 && Math.sign(d.v) === Math.sign(off);
      put(to(e.type === 'pointercancel' ? d.from : quick || Math.abs(off) > 0.35 ? d.from + Math.sign(off) : d.from));
      noClick();
    };
    const push = onePush(d => { to(d); }, true), wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.stopPropagation(); push(e); };
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', lift); window.addEventListener('pointercancel', lift); el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', lift); window.removeEventListener('pointercancel', lift); el.removeEventListener('wheel', wheel); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
