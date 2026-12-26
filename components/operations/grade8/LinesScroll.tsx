"use client";

// (it. 1096, Julian: "only the text to move, down to the last row; practical and convenient") Volume, Areas of Solids: where the lines are higher
// than their room, they alone move — the shape, its tabs, the bases, what is written beside them, the sliders and the buttons stay in their
// places, all in sight. `h` = the height of that room (undefined: the lines fit, nothing to move). `at`: other lines = from the top again.
// (it. 1103, Julian: "show that it scrolls, and leave it there: when it hides a child no longer knows"; "a pipe in relief, metal, matt, with
// small holes, as the big window's, in the colour of the 3D border, 25px high, to be drawn with the mouse") `Pipe`: always there while the lines
// have more to show; the lines fade out at the edge past which there is more
import { useEffect, useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react';

const FADE = 26, PIPE = 28;
// (it. 1104, Julian: "the holes finer, a little smaller") round, chequered, a thin lit edge under each
const FINE = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="4">'
  + [[1, 1], [5, 1], [3, 3], [7, 3]].map(([x, y]) => `<circle cx="${x}" cy="${y + 0.4}" r=".62" fill="#ffd9e0" fill-opacity=".3"/><circle cx="${x}" cy="${y}" r=".62" fill="#12060a"/>`).join('')
  + '</svg>')}")`;

// `max` (a phone): as high as the lines, up to that; at its end the finger moves the page on
export function LinesScroll({ h, max: top, at, children }: { h?: number; max?: number; at: string; children: ReactNode }): ReactElement {
  const box = useRef<HTMLDivElement>(null), pipe = useRef<HTMLSpanElement>(null), rail = useRef<HTMLSpanElement>(null), on = h !== undefined || top !== undefined;
  const drag = useRef<{ y: number; s: number } | null>(null);
  const show = useRef(() => {});
  show.current = () => {
    const b = box.current, t = pipe.current;
    if (!b) return;
    const y = on ? Math.max(0, b.scrollTop) : 0, max = on ? b.scrollHeight - b.clientHeight : 0;
    const up = Math.min(FADE, y), down = Math.max(0, Math.min(FADE, max - y));
    const m = on && max > 2 ? `linear-gradient(180deg, transparent 0, #000 ${up}px, #000 calc(100% - ${down}px), transparent 100%)` : '';
    b.style.maskImage = m; b.style.setProperty('-webkit-mask-image', m);
    if (rail.current) rail.current.style.visibility = max > 2 ? '' : 'hidden';
    if (t) t.style.transform = `translateY(${max > 0 ? (Math.min(1, y / max) * (b.clientHeight - PIPE)).toFixed(1) : 0}px)`;
  };
  // (other lines: from the top)
  useLayoutEffect(() => { if (box.current) box.current.scrollTop = 0; }, [at]);
  useLayoutEffect(() => { show.current(); });
  // (the lines come in turning: what they take is counted again as they settle)
  useEffect(() => {
    const b = box.current; if (!b || !on) return;
    const ro = new ResizeObserver(() => show.current());
    ro.observe(b); [...b.children].forEach(x => ro.observe(x));
    return () => ro.disconnect();
  }, [on, at]);
  const move = (y: number) => { const d = drag.current, b = box.current; if (d && b) b.scrollTop = d.s + ((y - d.y) * (b.scrollHeight - b.clientHeight)) / Math.max(1, b.clientHeight - PIPE); };
  return (
    <div className="relative" style={{ height: h }}>
      <div ref={box} data-vo-scroll={on ? '' : undefined} data-no-swipe={on ? '' : undefined} tabIndex={on ? 0 : undefined} role={on ? 'region' : undefined} aria-label={on ? 'The steps' : undefined}
        onScroll={() => show.current()} className={on ? `overflow-y-auto overflow-x-hidden pb-1 outline-none ${top ? 'pl-3 pr-5' : 'h-full overscroll-contain pr-6'}` : ''}
        style={on ? { touchAction: 'pan-y', scrollbarWidth: 'none', maxHeight: top } : undefined}>
        {children}
      </div>
      {on && (
        <span ref={rail} aria-hidden="true" data-vo-pipe className="absolute right-0 inset-y-0 w-3">
          {/* (the groove it runs in) */}
          <i className="absolute inset-y-0 left-1/2 -ml-[2px] w-1 rounded-full bg-black/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.7),0_0_0_1px_rgba(155,58,76,0.22)]" />
          <span ref={pipe} className="absolute top-0 inset-x-0 rounded-full"
            style={{ height: PIPE, touchAction: 'none', background: 'linear-gradient(90deg, #541d2b, #9b3a4c 38%, #843042 62%, #3d1520)', boxShadow: '0 0 0 1px rgba(0,0,0,0.5), 0 2px 5px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,214,222,0.28), inset 0 -1px 0 rgba(0,0,0,0.45)' }}
            onPointerDown={e => { e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { y: e.clientY, s: box.current?.scrollTop ?? 0 }; }}
            onPointerMove={e => move(e.clientY)} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
            <i className="absolute inset-x-0 inset-y-[5px]" style={{ backgroundImage: FINE, backgroundRepeat: 'repeat-y', backgroundPosition: 'center top' }} />
            {/* (a wider, unseen grip for a finger) */}
            <i className="absolute -inset-y-2 -left-3 -right-2" />
          </span>
        </span>
      )}
    </div>
  );
}
