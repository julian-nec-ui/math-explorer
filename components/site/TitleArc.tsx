"use client";

// (it. 693, Julian) Two letters of the title with a bent stroke, so they answer each other: the "h" of Math (its tall
// stem) and the "p" of Explorer (its stem, the tail a touch longer — it. 689–692) bow gently inward like ")", their
// ends where they were, the same thickness; at each stroke's foot a bar in #0c9892, the same on both, just above where
// the 3D edge starts. The letter is redrawn in an SVG (the font's own glyph, the straight stroke's outer part masked
// away, an arc band drawn instead) in the title's gradient, lined up with the h1's; the h1's filter gives it the same
// depth and shadows. Where the stroke is depends on the font, so it's measured (a canvas scan of a big glyph), on any
// computer or phone; until then (and without JS) the plain letter shows.
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// the title's gradient (site.css .site-title), stretched ×1.3 so it goes on past the bottom, a touch darker
const STOPS: [number, string][] = [[0, '#b6e5ea'], [0.22, '#6cc5cf'], [0.48, '#0e9cac'], [0.5, '#085c67'], [0.72, '#0896a6'], [1, '#0c4550'], [1.3, '#0a3d47']];
// (it. 696, Julian) the 3D edge under the bent strokes: #b30047 (was #ff0066 in 694–695, #0c9892 in 693), shaded top to
// bottom for depth (a light line along the top, darker below), a touch shorter (4 px of the 5)
const CAP = '#b30047';
const CAP_H = 4;
// the title's 3D edge, 1 px a step down (site.css .site-title-in's stacked drop-shadows)
const EDGE = ['#0a8795', '#096d78', '#0b545e', '#0b414a', '#03252a'];

type Geo = { x: number; y: number; w: number; h: number; base: number; fs: number; font: string; weight: string; L: number; sw: number; top: number; bot: number; oy: number; hh: number };

// (it. 794) the pink bar's drop at one speed for h and p, landing together at CAP_LAND (see the bar below)
const CAP_SPEED = 0.7 / 1.2, CAP_LAND = 2.45; // font sizes per second; seconds from the page's start
const capTiming = (drop: number, fs: number) => {
  const d = Math.min(CAP_LAND, Math.abs(drop) / fs / CAP_SPEED);
  return { animationDuration: `${d.toFixed(3)}s`, animationDelay: `${(CAP_LAND - d).toFixed(3)}s` };
};

export function TitleArc({ ch, arc, ext = 0 }: { ch: 'h' | 'p'; arc: number; ext?: number }): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  const [g, setG] = useState<Geo | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const id = useId().replace(/:/g, '');
  useLayoutEffect(() => {
    const span = ref.current;
    const h1 = span?.closest<HTMLElement>('.site-title');
    const inner = span?.closest<HTMLElement>('.site-title-in');
    if (!span || !h1 || !inner) return;
    setHost(h1);
    const measure = () => {
      const cs = getComputedStyle(span), fs = parseFloat(cs.fontSize), S = 200;
      const c = document.createElement('canvas');
      c.width = 400; c.height = 400;
      const x = c.getContext('2d', { willReadFrequently: true });
      if (!x || !fs) return;
      x.font = `${cs.fontWeight} ${S}px ${cs.fontFamily}`;
      x.fillText(ch, 50, 200);
      const mt = x.measureText(ch);
      const desc = ch === 'p' ? mt.actualBoundingBoxDescent : 0;
      // the stroke's left and right edges: a row through it where nothing else of the letter is (below the bowl / above the arch)
      const rowY = Math.round(ch === 'p' ? 200 + desc * 0.7 : 200 - mt.actualBoundingBoxAscent * 0.85);
      const row = x.getImageData(0, rowY, 400, 1).data;
      let l = -1, r = -1;
      for (let i = 0; i < 400; i++) if (row[i * 4 + 3] > 128) { if (l < 0) l = i; r = i; }
      if (l < 0) return;
      // its top: the first inked pixel down its middle
      const col = x.getImageData(Math.round((l + r) / 2), 0, 1, 400).data;
      let ty = 0;
      for (let y = 0; y < 400; y++) if (col[y * 4 + 3] > 128) { ty = y; break; }
      const m = document.createElement('i');
      m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      span.appendChild(m);
      const sr = span.getBoundingClientRect();
      const base = m.getBoundingClientRect().top - sr.top;
      m.remove();
      const hr = h1.getBoundingClientRect(), ir = inner.getBoundingClientRect(), k = fs / S;
      setG({
        x: sr.left - hr.left, y: sr.top - hr.top, w: sr.width, h: sr.height, base, fs, font: cs.fontFamily, weight: cs.fontWeight,
        L: (l - 50) * k, sw: (r - l + 1) * k, top: base + (ty - 200) * k + fs * 0.004,
        bot: ch === 'p' ? base + desc * k + ext * fs : base,
        oy: sr.top - ir.top, hh: ir.height - parseFloat(getComputedStyle(inner).paddingBottom),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [ch, ext]);
  let svg: ReactNode = null;
  if (g) {
    const { L, sw, top, bot } = g, R = L + sw, b = sw * arc;
    const rad = (((bot - top) / 2) ** 2 + b * b) / (2 * b);
    const shape = (fill: string) => <>
      <text x="0" y={g.base} fontFamily={g.font} fontWeight={g.weight} fontSize={g.fs} fill={fill} mask={`url(#${id}m)`}>{ch}</text>
      <path d={`M${L} ${top} A${rad} ${rad} 0 0 1 ${L} ${bot} L${R} ${bot} A${rad} ${rad} 0 0 0 ${R} ${top} Z`} fill={fill} />
    </>;
    svg = (
      <svg className="site-title-arc-svg" style={{ left: g.x, top: g.y }} width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1={-g.oy} x2="0" y2={-g.oy + g.hh * 1.3}>
            {STOPS.map(([o, c]) => <stop key={o} offset={o / 1.3} stopColor={c} />)}
          </linearGradient>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff5c93" /><stop offset=".22" stopColor="#e0306f" /><stop offset=".55" stopColor={CAP} /><stop offset="1" stopColor="#5c0024" />
          </linearGradient>
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-50} y={-50} width={g.w + 100} height={g.h + 100}>
            <rect x={-50} y={-50} width={g.w + 100} height={g.h + 100} fill="#fff" />
            <rect x={L - 2} y={top - 1} width={b + 2.5} height={bot - top + 3} fill="#000" />
          </mask>
        </defs>
        {/* the 3D edge: the letter 5 times, 1 px a step down, deepest first — and pink under the bent stroke's foot */}
        {[...EDGE.keys()].reverse().map(i => <g key={i} transform={`translate(0 ${i + 1})`}>{shape(EDGE[i])}</g>)}
        {shape(`url(#${id}g)`)}
        {/* (it. 789, Julian) the pink bar comes down the stroke from its top and settles at its foot, with a small bounce
            (site.css .site-title-cap) — drawn over the letter now, so it is seen sliding down it */}
        {/* (it. 794, Julian: both bars at the same speed, and both at the foot at the same time) the time is the drop over one
            speed for both letters (0.7 font sizes in 1.2 s — the same easing), and each starts so it lands at 2.45 s: a
            shorter stroke starts a little later */}
        <rect className="site-title-cap" x={L} y={bot} width={sw} height={CAP_H} fill={`url(#${id}c)`}
          style={{ '--drop': `${(top - bot).toFixed(1)}px`, ...capTiming(bot - top, g.fs) } as CSSProperties} />
      </svg>
    );
  }
  return (
    <>
      <span ref={ref} className="site-title-arc">
        <span style={g ? { visibility: 'hidden' } : undefined}>{ch}</span>
      </span>
      {host && svg && createPortal(svg, host)}
    </>
  );
}
