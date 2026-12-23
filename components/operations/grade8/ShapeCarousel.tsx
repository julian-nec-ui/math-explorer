"use client";

// (it. 1057, Julian: "the shapes on their buttons are many now — make them a carousel: a nice arrow left and right, a
// finger or the mouse can slide it, as we did before; a computer, a laptop, a tablet (upright or sideways) see 5 at a
// time, a phone 3, smaller; the one picked comes to the middle") the shape tabs on a round carousel: the row goes on
// past the last shape to the first; the picked tab in the middle, its neighbours on both sides, the rest past the edges
// (they fade out there). Drawn by a finger or the mouse it follows; let go, the tab nearest the middle is picked. A
// trackpad's sideways swipe: one shape per swipe. While explaining, the others slide out to their sides and fade, the
// arrows too — the picked one alone in the middle (as the tabs did, it. 960)
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';

const Arrow = ({ dir, onClick, small, off }: { dir: -1 | 1; onClick: () => void; small: boolean; off: boolean }) => (
  <button type="button" data-vo-arrow={dir} onClick={onClick} disabled={off} aria-label={dir < 0 ? 'Shape before' : 'Next shape'} tabIndex={off ? -1 : 0}
    className={`relative z-10 flex-none ${small ? 'h-7 w-7' : 'h-9 w-9'} grid place-items-center rounded-full border border-[#3b6a8a] text-[#e0f2fe] bg-[radial-gradient(circle_at_38%_30%,#4f8db5_0%,#2b5e80_48%,#183a52_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_3px_0_#0f2536,0_5px_0_#070f17,0_7px_6px_rgba(0,0,0,.45)] transition-[transform,box-shadow,opacity,filter] duration-150 ease-out hover:brightness-110 active:translate-y-[3px] active:shadow-[inset_0_2px_4px_rgba(0,0,0,.45),0_1px_0_#0f2536,0_2px_2px_rgba(0,0,0,.4)] ${off ? 'opacity-0 pointer-events-none' : 'cursor-pointer'}`}
    style={{ transition: 'transform .15s ease-out, box-shadow .15s ease-out, opacity .9s ease, filter .15s' }}>
    <svg viewBox="0 0 24 24" className={small ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true"><path d={dir < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);

// `order`: the tabs' indexes as the row shows them; `cur`: the picked tab (an index); `render(i, on)`: the tab itself;
// `show`: how many tabs are seen whole (5, or 3 on a phone); `gone`: explaining — the others out to their sides
export function ShapeCarousel({ order, cur, onPick, render, show, gone, locked, small, gap, sizeKey }: {
  order: number[]; cur: number; onPick: (i: number) => void; render: (i: number, on: boolean) => ReactElement;
  show: number; gone: boolean; locked: boolean; small: boolean; gap: number; sizeKey: string;
}): ReactElement {
  const n = order.length, at = Math.max(0, order.indexOf(cur));
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  // (each tab's width, measured; a first guess from its words until then)
  const [ws, setWs] = useState<number[]>(() => order.map(() => 90));
  const [hh, setHh] = useState(34);
  useLayoutEffect(() => {
    const m = itemRefs.current.map(el => (el?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 90);
    const h = Math.max(...itemRefs.current.map(el => (el?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 30));
    setWs(o => (o.length === m.length && o.every((v, i) => Math.abs(v - m[i]) < 0.5) ? o : m));
    setHh(o => (Math.abs(o - h) < 0.5 ? o : h));
  // (measured again when the words' size changes)
  }, [sizeKey, n]);
  // where each tab's middle is, along the row, with tab `c` (a place in `order`) in the middle; the row goes round: each
  // tab is put on the side it is nearer to
  const ring = ws.reduce((s, v) => s + v + gap, 0);
  const layout = (c: number): number[] => {
    const x = new Array<number>(n).fill(0);
    let p = 0;
    for (let k = 1; k <= Math.floor(n / 2); k++) { const a = (c + k - 1) % n, b = (c + k) % n; p += ws[a] / 2 + gap + ws[b] / 2; x[b] = p; }
    p = 0;
    for (let k = 1; k <= Math.ceil(n / 2) - 1; k++) { const a = (c - k + 1 + n) % n, b = (c - k + n) % n; p -= ws[a] / 2 + gap + ws[b] / 2; x[b] = p; }
    return x;
  };
  // the track: wide enough for `show` tabs whole, whichever is in the middle (the widest such group)
  let half = 0;
  for (let c = 0; c < n; c++) {
    const x = layout(c), side = Math.floor(show / 2);
    for (let k = -side; k <= side; k++) { const j = (c + k + n) % n; half = Math.max(half, Math.abs(x[j]) + ws[j] / 2); }
  }
  const trackW = Math.ceil(2 * half + 6);
  // (drawn: `vc` the tab in the middle for the moment, `dx` how far the row has gone from it)
  const [drag, setDrag] = useState<{ vc: number; dx: number } | null>(null);
  const dr = useRef<{ x0: number; id: number; moved: boolean; vc: number; base: number } | null>(null);
  // (all of them seen at once — Areas of solids' five —: the row stands still, the picked one lit where it is)
  const fixed = n <= show;
  const centre = fixed && !gone ? Math.floor(n / 2) : drag ? drag.vc : at, shift = drag && !fixed ? drag.dx : 0;
  const X = layout(centre);
  // (a tab that goes round from one end to the other jumps there, unseen — no glide across the row)
  const last = useRef<number[]>([]);
  const jump = X.map((x, i) => last.current[i] !== undefined && Math.abs(x - last.current[i]) > ring / 2);
  useEffect(() => { last.current = X; });
  const pickAt = (c: number) => { const i = order[(c + n) % n]; if (i !== cur) onPick(i); };
  const move = (clientX: number) => {
    const d = dr.current; if (!d) return;
    let vc = d.vc, dx = clientX - d.x0 + d.base;
    // (past halfway to a neighbour: that one is the middle now — the row can be drawn on and on)
    for (let guard = 0; guard < n; guard++) {
      const x = layout(vc), r = (vc + 1) % n, l = (vc - 1 + n) % n;
      if (Math.abs(x[r] + dx) < Math.abs(dx)) { dx += x[r]; vc = r; d.base += x[r]; } else if (Math.abs(x[l] + dx) < Math.abs(dx)) { dx += x[l]; vc = l; d.base += x[l]; } else break;
    }
    d.vc = vc;
    setDrag({ vc, dx });
  };
  const end = (e: React.PointerEvent) => {
    const d = dr.current; if (!d || d.id !== e.pointerId) return;
    dr.current = null;
    if (!d.moved) { setDrag(null); return; }
    // (a short quick flick still turns one shape)
    const dx = drag?.dx ?? 0, vc = drag?.vc ?? at;
    setDrag(null);
    if (vc !== at) pickAt(vc); else if (Math.abs(dx) > 26) pickAt(vc + (dx < 0 ? 1 : -1));
  };
  // a trackpad's sideways swipe: one shape, then a short rest
  const box = useRef<HTMLDivElement>(null);
  const wheel = useRef({ acc: 0, t: 0, lock: 0 });
  const live = useRef({ at, locked, pickAt });
  live.current = { at, locked, pickAt };
  useEffect(() => {
    const el = box.current; if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || live.current.locked) return;
      e.preventDefault();
      const w = wheel.current, now = performance.now();
      if (now < w.lock) return;
      if (now - w.t > 200) w.acc = 0;
      w.t = now; w.acc += e.deltaX;
      if (Math.abs(w.acc) > 40) { live.current.pickAt(live.current.at + (w.acc > 0 ? 1 : -1)); w.acc = 0; w.lock = now + 450; }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);
  const fade = small ? 22 : 30, room = hh + (small ? 26 : 30);
  const T = 'transform 700ms cubic-bezier(.25,.8,.25,1), opacity 600ms ease';
  return (
    <div ref={box} data-vo-carousel data-no-swipe className="flex items-start justify-center gap-1.5 mb-2 select-none max-w-full" style={{ touchAction: 'pan-y' }}>
      <div className="flex items-center" style={{ height: hh + 10 }}><Arrow dir={-1} small={small} off={gone || locked} onClick={() => pickAt(at - 1)} /></div>
      <div data-vo-track className={`relative min-w-0 ${locked ? '' : 'cursor-grab active:cursor-grabbing'}`}
        style={{ width: trackW, maxWidth: '100%', height: room, overflow: 'hidden', paddingTop: 5, perspective: 600, maskImage: `linear-gradient(90deg, transparent 0, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent 100%)`, WebkitMaskImage: `linear-gradient(90deg, transparent 0, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent 100%)` }}
        onPointerDown={e => { if (locked || fixed || e.button > 0) return; dr.current = { x0: e.clientX, id: e.pointerId, moved: false, vc: at, base: 0 }; }}
        onPointerMove={e => { const d = dr.current; if (!d || d.id !== e.pointerId) return; if (!d.moved && Math.abs(e.clientX - d.x0) > 6) { d.moved = true; d.x0 = e.clientX; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* (no such pointer) */ } } if (d.moved) move(e.clientX); }}
        onPointerUp={end} onPointerCancel={end}
        onClickCapture={e => { if (drag || dr.current?.moved) { e.stopPropagation(); e.preventDefault(); } }}>
        {order.map((ti, j) => {
          const on = ti === cur, x = X[j] + shift, a = Math.abs(x);
          // (seen whole inside the track; fading out at its edges; past them, gone)
          const inside = trackW / 2 - ws[j] / 2, op = gone && !on ? 0 : Math.max(0, Math.min(1, (inside + ws[j] * 0.55 - a) / (ws[j] * 0.55)));
          const out = gone && !on ? Math.sign(x || 1) * 70 : 0;
          return (
            <div key={ti} ref={el => { itemRefs.current[j] = el; }} data-vo-seen={op > 0.5 ? '' : undefined} className="absolute top-[5px] left-1/2 whitespace-nowrap"
              style={{ transform: `translateX(${Math.round(x + out - ws[j] / 2)}px)`, opacity: op, transition: drag || jump[j] ? 'opacity 300ms ease' : T, pointerEvents: op < 0.5 || gone ? 'none' : undefined, zIndex: on ? 2 : 1, transformStyle: 'preserve-3d' }}>
              {render(ti, on)}
            </div>
          );
        })}
      </div>
      <div className="flex items-center" style={{ height: hh + 10 }}><Arrow dir={1} small={small} off={gone || locked} onClick={() => pickAt(at + 1)} /></div>
    </div>
  );
}
