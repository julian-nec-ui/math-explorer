"use client";

// (it. 1096, Julian: "only the text to move, down to the last row; practical and convenient") Volume, Areas of Solids on a small tablet held
// sideways: where the lines are higher than their room, they alone move — the shape, its tabs, the sliders and the buttons stay in their places,
// all in sight. `h` = the height of that room (undefined: the lines fit, nothing to move). `head`: what stands over the first lines (the row of
// the bases) and goes up with them, cut at the same edge. `at`: other lines = from the top again. The lines fade out at the edge past which there
// are more, and a thumb of our own (an iPad hides its own) shows how far they go.
import { useEffect, useLayoutEffect, useRef, type ReactElement, type ReactNode, type RefObject } from 'react';

const FADE = 34;

export function LinesScroll({ h, at, c, head, children }: { h?: number; at: string; c: string; head: RefObject<HTMLDivElement | null>; children: ReactNode }): ReactElement {
  const box = useRef<HTMLDivElement>(null), thumb = useRef<HTMLSpanElement>(null), on = h !== undefined;
  const show = useRef(() => {});
  show.current = () => {
    const b = box.current, t = thumb.current, d = head.current;
    if (!b) return;
    const y = on ? Math.max(0, b.scrollTop) : 0, max = on ? b.scrollHeight - b.clientHeight : 0;
    const up = Math.min(FADE, y), down = Math.max(0, Math.min(FADE, max - y));
    const m = on ? `linear-gradient(180deg, transparent 0, #000 ${up}px, #000 calc(100% - ${down}px), transparent 100%)` : '';
    b.style.maskImage = m; b.style.setProperty('-webkit-mask-image', m);
    if (d) {
      d.style.transform = y ? `translateY(${-y}px)` : '';
      d.style.clipPath = y ? `inset(${y}px -100vw -40px -100vw)` : '';
      d.style.visibility = y && y >= d.offsetHeight ? 'hidden' : '';
    }
    if (t) {
      const H = b.clientHeight, len = Math.max(36, (H * H) / Math.max(1, b.scrollHeight));
      t.style.height = `${len}px`; if (t.parentElement) t.parentElement.style.opacity = max > 2 ? '1' : '0';
      t.style.transform = `translateY(${max > 0 ? (y / max) * (H - len) : 0}px)`;
    }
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
  useEffect(() => { const d = head.current; return () => { if (d) { d.style.transform = ''; d.style.clipPath = ''; d.style.visibility = ''; } }; }, [head]);
  return (
    <div className="relative" style={{ height: h }}>
      <div ref={box} data-vo-scroll={on ? '' : undefined} data-no-swipe={on ? '' : undefined} tabIndex={on ? 0 : undefined} role={on ? 'region' : undefined} aria-label={on ? 'The steps' : undefined}
        onScroll={() => show.current()} className={on ? 'h-full overflow-y-auto overflow-x-hidden overscroll-contain pr-3 pb-1 outline-none' : ''}
        style={on ? { touchAction: 'pan-y', scrollbarWidth: 'none' } : undefined}>
        {children}
      </div>
      {on && <span aria-hidden="true" className="pointer-events-none absolute right-0 inset-y-0 w-[5px] rounded-full bg-white/[0.06]"><span ref={thumb} className="absolute inset-x-0 top-0 rounded-full" style={{ background: `color-mix(in srgb, ${c} 70%, #2a3646)` }} /></span>}
    </div>
  );
}
