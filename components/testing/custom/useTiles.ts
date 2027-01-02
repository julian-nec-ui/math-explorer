// (it. 1241, Julian: "drag and drop: drag 7, plus something") the custom test's workshop: what can be taken with the finger or the mouse, `data-tile`, and the places it
// can be put down, `data-drop`. A copy of it follows the hand; put down nowhere, it goes back. A press without a drag stays a press
import { useEffect, useRef, type RefObject } from 'react';
import { noClick } from '../reel/onePush';

type Does = { /** put down on a place */ drop: (tile: string, place: string) => boolean; /** let go over nothing */ out?: (tile: string) => void; /** a row of the list, over another one: before it or after it */ over?: (tile: string, row: string, after: boolean) => void };
const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function useTiles(root: RefObject<HTMLElement | null>, does: Does): void {
  const now = useRef(does);
  useEffect(() => { now.current = does; });
  useEffect(() => {
    const el = root.current; if (!el) return;
    let h = null as { id: number; x: number; y: number; from: HTMLElement; tile: string; copy: HTMLElement | null; dx: number; dy: number; lit: HTMLElement | null; px: number; py: number } | null, raf = 0;
    const light = (to: HTMLElement | null) => { if (!h || h.lit === to) return; h.lit?.classList.remove('is-over'); to?.classList.add('is-over'); h.lit = to; };
    const at = (x: number, y: number) => (document.elementsFromPoint(x, y).find(n => el.contains(n)) ?? null) as HTMLElement | null; // (the guide's veil may lie over it)
    const down = (e: PointerEvent) => {
      const from = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]'); if (!from || h || e.button || !el.contains(from)) return;
      const r = (from.closest<HTMLElement>('[data-whole]') ?? from).getBoundingClientRect(); h = { id: e.pointerId, x: e.clientX, y: e.clientY, from, tile: from.dataset.tile!, copy: null, dx: e.clientX - r.left, dy: e.clientY - r.top, lit: null, px: e.clientX, py: e.clientY };
    };
    const begin = () => {
      if (!h) return; const src = h.from.closest<HTMLElement>('[data-whole]') ?? h.from, r = src.getBoundingClientRect(), c = src.cloneNode(true) as HTMLElement;
      // (it. 1244: the keys are wide now) a wide key goes along as a small square, under the finger: whole, it hid the box it was taken to
      const wide = !h.tile.startsWith('row:') && r.width > r.height * 1.3, s = Math.max(r.height, 38), [x, y, w, t] = wide ? [h.x - s / 2, h.y - s / 2, s, s] : [r.left, r.top, r.width, r.height];
      c.removeAttribute('data-tile'); c.classList.add('cs-copy'); if (src.closest('[data-tone]')) c.dataset.tone = 'new'; c.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${w}px;height:${t}px;margin:0;z-index:95;pointer-events:none;--c:${getComputedStyle(src).getPropertyValue('--c')}`;
      document.body.append(c); h.copy = c; src.classList.add('is-away'); document.documentElement.classList.add('cs-dragging');
    };
    // (near the list's upper or lower edge the list goes along)
    const roll = () => {
      raf = 0; if (!h?.copy || !h.tile.startsWith('row:')) return; const box = el.querySelector<HTMLElement>('[data-roll]'); if (!box) return; const r = box.getBoundingClientRect(), up = r.top + 34 - h.py, low = h.py - r.bottom + 34;
      if (box.scrollHeight > box.clientHeight && (up > 0 || low > 0)) { box.scrollTop += up > 0 ? -Math.min(9, up / 3) : Math.min(9, low / 3); raf = requestAnimationFrame(roll); }
    };
    const move = (e: PointerEvent) => {
      if (!h || e.pointerId !== h.id) return; h.px = e.clientX; h.py = e.clientY;
      if (!h.copy) { if (Math.hypot(e.clientX - h.x, e.clientY - h.y) < 6) return; begin(); }
      h.copy!.style.transform = `translate(${e.clientX - h.x}px, ${e.clientY - h.y}px)`; const on = at(e.clientX, e.clientY);
      if (h.tile.startsWith('row:')) { const row = on?.closest<HTMLElement>('[data-row]'); if (row) { const r = row.getBoundingClientRect(); now.current.over?.(h.tile, row.dataset.row!, e.clientY > r.top + r.height / 2); } if (!raf) raf = requestAnimationFrame(roll); return; }
      light(on?.closest<HTMLElement>('[data-drop]') ?? null);
    };
    const up = (e: PointerEvent) => {
      if (!h || e.pointerId !== h.id) return; const d = h; const place = d.lit?.dataset.drop; light(null); h = null; cancelAnimationFrame(raf); raf = 0; if (!d.copy) return; noClick();
      const src = d.from.closest<HTMLElement>('[data-whole]') ?? d.from, copy = d.copy, end = () => { copy.remove(); src.classList.remove('is-away'); }; document.documentElement.classList.remove('cs-dragging');
      const row = d.tile.startsWith('row:'), took = e.type !== 'pointercancel' && !row && !!place && now.current.drop(d.tile, place);
      if (took) { end(); return; } if (!row && e.type !== 'pointercancel' && !place) { if (d.tile.startsWith('in:')) { now.current.out?.(d.tile); end(); return; } }
      const r = src.getBoundingClientRect(), c = copy.getBoundingClientRect(); if (calm() || !src.isConnected) { end(); return; }
      const was = copy.style.transform; copy.animate([{ transform: was }, { transform: `${was} translate(${r.left - c.left + (r.width - c.width) / 2}px, ${r.top - c.top + (r.height - c.height) / 2}px)` }], { duration: 240, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'forwards' }).finished.then(end, end);
    };
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { h?.copy?.remove(); document.documentElement.classList.remove('cs-dragging'); cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }, [root]);
}
