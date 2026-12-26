"use client";

// (it. 1057, Julian: "the shapes on their buttons are many now — make them a carousel: a nice arrow left and right, a
// finger or the mouse can slide it, as we did before; a computer, a laptop, a tablet (upright or sideways) see 5 at a
// time, a phone 3, smaller; the one picked comes to the middle") the shape tabs on a carousel: the picked tab in the
// middle, its neighbours on both sides, the rest past the edges (they fade out there). (it. 1092, Julian) the row has two
// ends — it went round and round —: the first and the last come to the middle too, their arrow goes grey, and drawn past
// them the row gives way a little and swings back. A finger, the mouse or a trackpad: one shape a swipe (carouselMove).
// While explaining, the others slide out to their sides and fade, the
// arrows too — the picked one alone in the middle (as the tabs did, it. 960)
import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { bounce, rubber, useSideSwipe } from './carouselMove';

// (`off`: away, while explaining; `end`: nothing more that way — grey)
const Arrow = ({ dir, onClick, small, off, end }: { dir: -1 | 1; onClick: () => void; small: boolean; off: boolean; end: boolean }) => (
  <button type="button" data-vo-arrow={dir} onClick={onClick} disabled={off || end} aria-label={dir < 0 ? 'Shape before' : 'Next shape'} tabIndex={off ? -1 : 0}
    className={`relative z-10 flex-none ${small ? 'h-7 w-7' : 'h-9 w-9'} grid place-items-center rounded-full border border-[#3b6a8a] text-[#e0f2fe] bg-[radial-gradient(circle_at_38%_30%,#4f8db5_0%,#2b5e80_48%,#183a52_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_3px_0_#0f2536,0_5px_0_#070f17,0_7px_6px_rgba(0,0,0,.45)] transition-[transform,box-shadow,opacity,filter] duration-150 ease-out hover:brightness-110 active:translate-y-[3px] active:shadow-[inset_0_2px_4px_rgba(0,0,0,.45),0_1px_0_#0f2536,0_2px_2px_rgba(0,0,0,.4)] ${off ? 'opacity-0 pointer-events-none' : end ? 'opacity-35 grayscale pointer-events-none' : 'cursor-pointer'}`}
    style={{ transition: 'transform .15s ease-out, box-shadow .15s ease-out, opacity .9s ease, filter .15s' }}>
    <svg viewBox="0 0 24 24" className={small ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true"><path d={dir < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);

// `order`: the tabs' indexes as the row shows them; `cur`: the picked tab (an index); `render(i, on)`: the tab itself;
// `show`: how many tabs are seen whole (5, or 3 on a phone); `gone`: explaining — the others out to their sides
export function ShapeCarousel({ order, cur, onPick, render, show, gone, locked, small, gap, sizeKey, k = 1 }: {
  order: number[]; cur: number; onPick: (i: number) => void; render: (i: number, on: boolean) => ReactElement;
  show: number; gone: boolean; locked: boolean; small: boolean; gap: number; sizeKey: string; k?: number;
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
  // where each tab's middle is, along the row, with tab `c` (a place in `order`) in the middle
  const layout = (c: number): number[] => {
    const x = new Array<number>(n).fill(0);
    for (let k = c + 1; k < n; k++) x[k] = x[k - 1] + ws[k - 1] / 2 + gap + ws[k] / 2;
    for (let k = c - 1; k >= 0; k--) x[k] = x[k + 1] - ws[k + 1] / 2 - gap - ws[k] / 2;
    return x;
  };
  // the track: wide enough for `show` tabs whole, whichever is in the middle (the widest such group)
  let half = 0;
  for (let c = 0; c < n; c++) {
    const x = layout(c), side = Math.floor(show / 2);
    for (let j = Math.max(0, c - side); j <= Math.min(n - 1, c + side); j++) half = Math.max(half, Math.abs(x[j]) + ws[j] / 2);
  }
  const trackW = Math.ceil(2 * half + 6);
  // (all of them seen at once — Areas of solids' five —: the row stands still, the picked one lit where it is)
  const fixed = n <= show;
  const X = layout(fixed && !gone ? Math.floor(n / 2) : at);
  // drawn: `dx` how far the row has gone towards the neighbour — to it and hardly further —, `pull` the whole row past its end
  const [drag, setDrag] = useState<{ dx: number; pull: number } | null>(null);
  const dr = useRef<{ x0: number; id: number; moved: boolean; raw: number } | null>(null);
  const row = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null);
  const shift = drag?.dx ?? 0;
  const step = (dir: -1 | 1) => { const i = order[at + dir]; if (i === undefined) bounce(row.current, 0, -dir * (small ? 20 : 26)); else onPick(i); };
  useSideSwipe(box, step, locked);
  const move = (clientX: number) => {
    const d = dr.current; if (!d) return;
    d.raw = clientX - d.x0;
    const nb = at + (d.raw < 0 ? 1 : -1);
    if (fixed || nb < 0 || nb >= n) { setDrag({ dx: 0, pull: rubber(d.raw) }); return; }
    const far = Math.abs(X[nb]), len = Math.abs(d.raw);
    setDrag({ dx: len <= far ? d.raw : Math.sign(d.raw) * (far + Math.abs(rubber(len - far)) * 0.4), pull: 0 });
  };
  // let go: one shape on, however far or fast it was drawn; at an end it swings back
  const end = (e: React.PointerEvent) => {
    const d = dr.current; if (!d || d.id !== e.pointerId) return;
    dr.current = null;
    if (!d.moved) return;
    const nb = at + (d.raw < 0 ? 1 : -1), pull = drag?.pull ?? 0, on = nb >= 0 && nb < n;
    setDrag(null);
    if (on && e.type !== 'pointercancel' && Math.abs(d.raw) > 22) onPick(order[nb]);
    if (pull) { if (on) row.current?.animate([{ transform: `translateX(${pull}px)` }, { transform: 'translateX(0)' }], { duration: 420, easing: 'cubic-bezier(.25,.8,.25,1)' }); else bounce(row.current, pull); }
    // (the click that follows a drawn row picks nothing)
    drawn.current = performance.now();
  };
  const drawn = useRef(-1e9);
  // (it. 1095) every shape in sight (Areas of Solids: 5 of 5) = nothing goes past the edges, so no fading there: it took the end of "Example 5 of 5"
  const fade = order.length <= show && !gone ? 0 : small ? 22 : 30 * k, room = hh + (small ? 29 : 11 + 24 * k);
  const T = 'transform 700ms cubic-bezier(.25,.8,.25,1), opacity 600ms ease';
  return (
    <div ref={box} data-vo-carousel data-no-swipe className="flex items-start justify-center gap-1.5 mb-2 select-none max-w-full" style={{ touchAction: 'pan-y' }}>
      <div className="flex items-center" style={{ height: hh + 16 }}><Arrow dir={-1} small={small} off={gone || locked} end={at === 0} onClick={() => step(-1)} /></div>
      <div data-vo-track className={`relative min-w-0 ${locked ? '' : 'cursor-grab active:cursor-grabbing'}`}
        style={{ width: trackW, maxWidth: '100%', height: room, overflow: 'hidden', paddingTop: 8, perspective: 600, maskImage: `linear-gradient(90deg, transparent 0, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent 100%)`, WebkitMaskImage: `linear-gradient(90deg, transparent 0, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent 100%)` }}
        onPointerDown={e => { if (locked || e.button > 0) return; row.current?.getAnimations().forEach(a => a.cancel()); dr.current = { x0: e.clientX, id: e.pointerId, moved: false, raw: 0 }; }}
        onPointerMove={e => { const d = dr.current; if (!d || d.id !== e.pointerId) return; if (!d.moved && Math.abs(e.clientX - d.x0) > 6) { d.moved = true; d.x0 = e.clientX; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* (no such pointer) */ } } if (d.moved) move(e.clientX); }}
        onPointerUp={end} onPointerCancel={end}
        onClickCapture={e => { if (dr.current?.moved || performance.now() - drawn.current < 80) { e.stopPropagation(); e.preventDefault(); } }}>
        {/* (it lies in front of the tabs that lean back: it takes no clicks itself) */}
        <div ref={row} className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d', transform: drag?.pull ? `translateX(${drag.pull.toFixed(1)}px)` : undefined }}>
        {order.map((ti, j) => {
          const on = ti === cur, x = X[j] + shift, a = Math.abs(x);
          // (seen whole inside the track; fading out at its edges; past them, gone)
          const inside = trackW / 2 - ws[j] / 2, op = gone && !on ? 0 : Math.max(0, Math.min(1, (inside + ws[j] * 0.55 - a) / (ws[j] * 0.55)));
          const out = gone && !on ? Math.sign(x || 1) * 70 : 0;
          // (it. 1104: the tab's own frame, like the row, lies in front of a tab that leans back — its upper half took no clicks; only the tab takes them)
          return (
            <div key={ti} ref={el => { itemRefs.current[j] = el; }} data-vo-seen={op > 0.5 ? '' : undefined} className={`absolute top-[8px] left-1/2 whitespace-nowrap pointer-events-none ${op < 0.5 || gone ? '' : '[&>button]:pointer-events-auto'}`}
              style={{ transform: `translateX(${Math.round(x + out - ws[j] / 2)}px)`, opacity: op, transition: drag ? 'opacity 300ms ease' : T, zIndex: on ? 2 : 1, transformStyle: 'preserve-3d' }}>
              {render(ti, on)}
            </div>
          );
        })}
        </div>
      </div>
      <div className="flex items-center" style={{ height: hh + 16 }}><Arrow dir={1} small={small} off={gone || locked} end={at === n - 1} onClick={() => step(1)} /></div>
    </div>
  );
}
