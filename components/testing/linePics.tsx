"use client";

// (it. 703, Julian) Slope & Lines' lesson pictures: one small graph — the axes and their numbers, the grid, lines that
// draw themselves, points that pop in, b on the y-axis, a staircase (1 right, m up), the run and rise between two
// points, dashed guides to the axes — and its labels, each in the first free spot around what it names (clear of the
// lines, the points, the axes' numbers and each other), so no text ever lies over the graph. Every part has a `delay`
// (s): the picture builds up in the order the words speak of it.
import { type ReactElement, type ReactNode } from 'react';

// the colours: the same as on the Learning board (LinesBoard C)
export const LC = { m: '#22d3ee', b: '#f472b6', run: '#fbbf24', line: '#a78bfa', pt: '#e5e7eb', p1: '#4ade80', p2: '#fb923c', chk: '#fde68a', axis: '#aab3bc', grid: '#26303c', tick: '#cbd5e1', neg: '#f87171' };
export const Mb = ({ children }: { children: ReactNode }) => <b style={{ color: LC.m }}>{children}</b>;
export const Bb = ({ children }: { children: ReactNode }) => <b style={{ color: LC.b }}>{children}</b>;
export const Rb = ({ children }: { children: ReactNode }) => <b style={{ color: LC.run }}>{children}</b>;
export const Lb = ({ children }: { children: ReactNode }) => <b style={{ color: LC.line }}>{children}</b>;
export const Xv = () => <i style={{ fontFamily: 'Georgia, serif' }}>x</i>;
export const Yv = () => <i style={{ fontFamily: 'Georgia, serif' }}>y</i>;
// y = mx + b, its parts in their colours (m and b may be given as text: "1/2", "−2")
export const Eq = ({ m, b, big = false }: { m?: ReactNode; b?: ReactNode; big?: boolean }) => (
  <span className={`font-black whitespace-nowrap ${big ? 'text-[1.6rem]' : 'text-[1.25rem]'} text-zinc-100`} style={{ fontFamily: 'ui-sans-serif, system-ui' }}>
    <Yv /> = {m === undefined ? <Mb>m</Mb> : m === 1 || m === '1' ? null : <Mb>{m}</Mb>}<Xv />{b === undefined ? <> + <Bb>b</Bb></> : b === 0 || b === '0' ? null : typeof b === 'number' && b < 0 ? <> − <Bb>{-b}</Bb></> : <> + <Bb>{b}</Bb></>}
  </span>
);

// (it. 752, Julian) a label's fraction ("m = 1/2") as the numerator over the denominator with a bar, in the label's own
// text (tspans: up, back and down, then the bar between them); the rest of the label as it is
const fracSvg = (t: string, s: number): ReactNode => {
  const m = /^(.*?)(\d+)\/(\d+)(.*)$/.exec(t);
  if (!m) return t;
  const f = s * 0.66, adv = f * 0.6;
  return <>{m[1]}<tspan fontSize={f} dy={-s * 0.42}>{m[2]}</tspan><tspan fontSize={f} dx={-adv} dy={s * 0.74}>{m[3]}</tspan><tspan fontSize={f} dx={-adv * 1.05} dy={-s * 0.4} strokeWidth={0}>–</tspan><tspan dy={s * 0.08}>{m[4]}</tspan></>;
};

export type GLine = { m: number; b: number; c?: string; dash?: boolean; label?: string; delay?: number; width?: number; vertical?: number };
export type GPt = { x: number; y: number; c?: string; label?: string; delay?: number; r?: number };
export type Props = {
  xMax?: number; yMax?: number; yMin?: number; lines?: GLine[]; pts?: GPt[];
  stairs?: { m: number; b: number; n: number; delay?: number; step?: number };
  tri?: { x1: number; x2: number; m: number; b: number; delay?: number };
  bMark?: { b: number; delay?: number };
  guides?: { x: number; y: number; c?: string; delay?: number }[];
  xLabel?: string; yLabel?: string;
};

const W = 340, H = 270, L = 44, R = 16, T = 14, B = 28;
const CSS = `
.lp-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:lp-draw .9s cubic-bezier(.45,0,.25,1) forwards}
@keyframes lp-draw{to{stroke-dashoffset:0}}
.lp-pop{transform-box:fill-box;transform-origin:center;opacity:0;animation:lp-pop .45s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes lp-pop{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}
.lp-fade{opacity:0;animation:lp-fade .5s ease forwards}
@keyframes lp-fade{to{opacity:1}}
@media (prefers-reduced-motion: reduce){.lp-draw,.lp-pop,.lp-fade{animation-duration:.01s}}
`;
type Box = { x1: number; y1: number; x2: number; y2: number };
const hit = (a: Box, b: Box) => !(a.x2 < b.x1 || b.x2 < a.x1 || a.y2 < b.y1 || b.y2 < a.y1);
const step = (n: number) => (n <= 12 ? 1 : n <= 24 ? 2 : n <= 60 ? 5 : 10);

export function LineGraph({ xMax = 10, yMax = 20, yMin = 0, lines = [], pts = [], stairs, tri, bMark, guides = [], xLabel = 'x', yLabel = 'y' }: Props): ReactElement {
  const sx = (x: number) => L + (x * (W - L - R)) / xMax;
  const sy = (y: number) => H - B - ((y - yMin) * (H - B - T)) / (yMax - yMin);
  const obst: Box[] = [
    { x1: 0, y1: sy(yMin) - 2, x2: W, y2: H }, // the x-axis and its numbers
    { x1: 0, y1: 0, x2: L + 2, y2: H }, // the y-axis and its numbers
  ];
  const seg = (x1: number, y1: number, x2: number, y2: number, pad = 3) => {
    const n = Math.max(2, Math.ceil(Math.hypot(sx(x2) - sx(x1), sy(y2) - sy(y1)) / 4));
    for (let i = 0; i <= n; i++) { const px = sx(x1) + ((sx(x2) - sx(x1)) * i) / n, py = sy(y1) + ((sy(y2) - sy(y1)) * i) / n; obst.push({ x1: px - pad, y1: py - pad, x2: px + pad, y2: py + pad }); }
  };
  const dot = (x: number, y: number, r: number) => obst.push({ x1: sx(x) - r - 3, y1: sy(y) - r - 3, x2: sx(x) + r + 3, y2: sy(y) + r + 3 });
  // a label in the first free spot around (px, py) (screen units)
  const labels: { x: number; y: number; t: string; c: string; d: number; s: number }[] = [];
  const place = (px: number, py: number, t: string, c: string, d: number, s = 12.5) => {
    const w = t.length * s * 0.58 + 4, h = s + 2;
    const tries: [number, number][] = [[8, -8], [8, h + 4], [-w - 8, -8], [-w - 8, h + 4], [10, h / 2], [-w - 10, h / 2], [-w / 2, -12], [-w / 2, h + 10],
      [14, -18], [14, h + 14], [-w - 14, -18], [-w - 14, h + 14], [22, h / 2], [-w - 22, h / 2], [-w / 2, -24], [-w / 2, h + 22], [30, -12], [-w - 30, -12]];
    // (then farther out, all round, before giving up)
    for (const rr of [36, 48, 60]) for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; tries.push([Math.cos(a) * rr - w / 2, Math.sin(a) * rr + h / 2]); }
    for (const [dx, dy] of tries) {
      const r = { x1: px + dx - 1, y1: py + dy - h + 1, x2: px + dx + w + 1, y2: py + dy + 3 };
      if (r.x1 < L + 3 || r.x2 > W - 2 || r.y1 < 2 || r.y2 > sy(yMin) - 3) continue;
      if (obst.some(o => hit(r, o))) continue;
      obst.push(r);
      labels.push({ x: px + dx, y: py + dy, t, c, d, s });
      return;
    }
    miss.push(t);
  };
  const miss: string[] = [];
  // where a line is inside the box (x from … to …)
  const span = (m: number, b: number): [number, number] => {
    let a = 0, z = xMax;
    if (m > 0) { a = Math.max(a, (yMin - b) / m); z = Math.min(z, (yMax - b) / m); }
    else if (m < 0) { a = Math.max(a, (yMax - b) / m); z = Math.min(z, (yMin - b) / m); }
    return [a, z];
  };
  // the things drawn first become obstacles, then the labels are placed
  for (const l of lines) { if (l.vertical !== undefined) seg(l.vertical, yMin, l.vertical, yMax); else { const [a, z] = span(l.m, l.b); if (z > a) seg(a, l.b + l.m * a, z, l.b + l.m * z); } }
  if (stairs) for (let k = 0; k < stairs.n; k++) { const y0 = stairs.b + stairs.m * k; seg(k, y0, k + 1, y0); seg(k + 1, y0, k + 1, y0 + stairs.m); dot(k + 1, y0 + stairs.m, 4); }
  if (tri) { const y1 = tri.b + tri.m * tri.x1, y2 = tri.b + tri.m * tri.x2; seg(tri.x1, y1, tri.x2, y1); seg(tri.x2, y1, tri.x2, y2); dot(tri.x1, y1, 5); dot(tri.x2, y2, 5); }
  for (const gd of guides) { seg(gd.x, 0, gd.x, gd.y, 2); seg(0, gd.y, gd.x, gd.y, 2); }
  for (const p of pts) dot(p.x, p.y, p.r ?? 5);
  if (bMark) dot(0, bMark.b, 6);
  // labels: b first, then the points, the staircase, the triangle, the lines' names
  // (b's label: left of the y-axis, in place of the numbers there — as on the Learning board; it always has room)
  for (const p of pts) if (p.label) place(sx(p.x), sy(p.y), p.label, p.c ?? LC.pt, (p.delay ?? 0) + 0.25);
  if (stairs) {
    const st = stairs.step ?? 1.1;
    place(sx(0.5), sy(stairs.b) + 4, '1', LC.run, (stairs.delay ?? 0) + 0.3, 12);
    place(sx(1), sy(stairs.b + stairs.m / 2) + 4, String(stairs.m), LC.m, (stairs.delay ?? 0) + st / 2 + 0.3, 12);
  }
  if (tri) {
    const y1 = tri.b + tri.m * tri.x1, y2 = tri.b + tri.m * tri.x2, d = tri.delay ?? 0;
    place(sx((tri.x1 + tri.x2) / 2), sy(y1) + 4, `run = ${tri.x2 - tri.x1}`, LC.run, d + 0.5, 12);
    place(sx(tri.x2), sy((y1 + y2) / 2) + 4, `rise = ${+(y2 - y1).toFixed(2)}`, LC.m, d + 1.3, 12);
  }
  for (const l of lines) if (l.label) {
    if (l.vertical !== undefined) { place(sx(l.vertical), sy(yMin + (yMax - yMin) * 0.8), l.label, l.c ?? LC.line, (l.delay ?? 0) + 0.8); continue; }
    const [a, z] = span(l.m, l.b), xl = a + (z - a) * 0.72;
    place(sx(xl), sy(l.b + l.m * xl), l.label, l.c ?? LC.line, (l.delay ?? 0) + 0.8);
  }
  const sxS = step(xMax), syS = step(yMax - yMin);
  const xs = Array.from({ length: Math.floor(xMax / sxS) + 1 }, (_, i) => i * sxS);
  const ys = Array.from({ length: Math.floor((yMax - yMin) / syS) + 1 }, (_, i) => yMin + i * syS);
  const dl = (s: number) => ({ animationDelay: `${s}s` });
  return (
    <svg data-miss={miss.join('|') || undefined} viewBox={`0 0 ${W} ${H}`} className="w-[min(22rem,88vw)] h-auto overflow-visible" role="img" aria-label="A graph">
      <style>{CSS}</style>
      {/* the grid and the axes, their numbers */}
      {xs.map(x => <line key={`gx${x}`} x1={sx(x)} y1={sy(yMin)} x2={sx(x)} y2={sy(yMax)} stroke={LC.grid} strokeWidth={1} />)}
      {ys.map(y => <line key={`gy${y}`} x1={sx(0)} y1={sy(y)} x2={sx(xMax)} y2={sy(y)} stroke={LC.grid} strokeWidth={1} />)}
      <line x1={sx(0)} y1={sy(yMin)} x2={sx(xMax) + 8} y2={sy(yMin)} stroke={LC.axis} strokeWidth={2} />
      <line x1={sx(0)} y1={sy(yMin)} x2={sx(0)} y2={sy(yMax) - 8} stroke={LC.axis} strokeWidth={2} />
      <text x={sx(xMax) + 6} y={sy(yMin) - 6} fill={LC.tick} fontSize={14} fontStyle="italic" fontWeight={700} fontFamily="Georgia, serif">{xLabel}</text>
      <text x={sx(0) + 6} y={sy(yMax) - 2} fill={LC.tick} fontSize={14} fontStyle="italic" fontWeight={700} fontFamily="Georgia, serif">{yLabel}</text>
      <g fill={LC.tick} fontSize={10.5} fontWeight={700} fontFamily="ui-sans-serif, system-ui">
        {xs.filter(x => x > 0).map(x => <text key={`tx${x}`} x={sx(x)} y={sy(yMin) + 15} textAnchor="middle">{x}</text>)}
        {ys.filter(y => !bMark || Math.abs(y - bMark.b) >= syS * 0.75).map(y => <text key={`ty${y}`} x={sx(0) - 6} y={sy(y) + 3.5} textAnchor="end">{y}</text>)}
      </g>
      {/* dashed guides from a point to the axes */}
      {guides.map((gd, i) => (
        <g key={`gd${i}`} className="lp-fade" style={dl(gd.delay ?? 0)} stroke={gd.c ?? LC.chk} strokeWidth={1.5} strokeDasharray="4 3">
          <line x1={sx(gd.x)} y1={sy(Math.max(yMin, 0))} x2={sx(gd.x)} y2={sy(gd.y)} /><line x1={sx(0)} y1={sy(gd.y)} x2={sx(gd.x)} y2={sy(gd.y)} />
        </g>
      ))}
      {/* the lines, each drawing itself */}
      {lines.map((l, i) => {
        if (l.vertical !== undefined) return <line key={`l${i}`} className="lp-draw" pathLength={1} style={dl(l.delay ?? 0)} x1={sx(l.vertical)} y1={sy(yMin)} x2={sx(l.vertical)} y2={sy(yMax)} stroke={l.c ?? LC.line} strokeWidth={l.width ?? 3} strokeLinecap="round" />;
        const [a, z] = span(l.m, l.b);
        if (z <= a) return null;
        const ln = <line className="lp-draw" pathLength={1} style={dl(l.delay ?? 0)} x1={sx(a)} y1={sy(l.b + l.m * a)} x2={sx(z)} y2={sy(l.b + l.m * z)} stroke={l.c ?? LC.line} strokeWidth={l.width ?? 3} strokeLinecap="round" />;
        // (a dashed line: drawn, then dashed — a mask can't dash it while it draws, so it fades in instead)
        return l.dash ? <line key={`l${i}`} className="lp-fade" style={dl(l.delay ?? 0)} x1={sx(a)} y1={sy(l.b + l.m * a)} x2={sx(z)} y2={sy(l.b + l.m * z)} stroke={l.c ?? LC.line} strokeWidth={l.width ?? 2.6} strokeDasharray="8 5" strokeLinecap="round" /> : <g key={`l${i}`}>{ln}</g>;
      })}
      {/* the staircase: 1 to the right, m up, a point at each step */}
      {stairs && Array.from({ length: stairs.n }, (_, k) => {
        const y0 = stairs.b + stairs.m * k, st = stairs.step ?? 1.1, d = (stairs.delay ?? 0) + k * st;
        return (
          <g key={`s${k}`}>
            <line className="lp-draw" pathLength={1} style={dl(d)} x1={sx(k)} y1={sy(y0)} x2={sx(k + 1)} y2={sy(y0)} stroke={LC.run} strokeWidth={2.6} strokeLinecap="round" />
            <line className="lp-draw" pathLength={1} style={dl(d + st / 2)} x1={sx(k + 1)} y1={sy(y0)} x2={sx(k + 1)} y2={sy(y0 + stairs.m)} stroke={LC.m} strokeWidth={2.6} strokeLinecap="round" />
            <circle className="lp-pop" style={dl(d + st * 0.9)} cx={sx(k + 1)} cy={sy(y0 + stairs.m)} r={4} fill={LC.pt} />
          </g>
        );
      })}
      {/* run and rise between two points */}
      {tri && (() => {
        const y1 = tri.b + tri.m * tri.x1, y2 = tri.b + tri.m * tri.x2, d = tri.delay ?? 0;
        return (
          <g>
            <line className="lp-draw" pathLength={1} style={dl(d + 0.2)} x1={sx(tri.x1)} y1={sy(y1)} x2={sx(tri.x2)} y2={sy(y1)} stroke={LC.run} strokeWidth={2.8} strokeLinecap="round" />
            <line className="lp-draw" pathLength={1} style={dl(d + 1)} x1={sx(tri.x2)} y1={sy(y1)} x2={sx(tri.x2)} y2={sy(y2)} stroke={LC.m} strokeWidth={2.8} strokeLinecap="round" />
            <circle className="lp-pop" style={dl(d)} cx={sx(tri.x1)} cy={sy(y1)} r={5} fill={LC.p1} />
            <circle className="lp-pop" style={dl(d)} cx={sx(tri.x2)} cy={sy(y2)} r={5} fill={LC.p2} />
          </g>
        );
      })()}
      {pts.map((p, i) => <circle key={`p${i}`} className="lp-pop" style={dl(p.delay ?? 0)} cx={sx(p.x)} cy={sy(p.y)} r={p.r ?? 5} fill={p.c ?? LC.pt} stroke="#0b0e13" strokeWidth={1.2} />)}
      {bMark && <circle className="lp-pop" style={dl(bMark.delay ?? 0)} cx={sx(0)} cy={sy(bMark.b)} r={6} fill={LC.b} stroke="#0b0e13" strokeWidth={1.2} />}
      {bMark && <text className="lp-fade" style={dl((bMark.delay ?? 0) + 0.3)} x={sx(0) - 9} y={sy(bMark.b) + 4.5} textAnchor="end" fill={LC.b} fontSize={12.5} fontWeight={900} fontFamily="ui-sans-serif, system-ui">b={bMark.b}</text>}
      {/* the labels, each where nothing else is */}
      {labels.map((l, i) => (
        <text key={`t${i}`} className="lp-fade" style={dl(l.d)} x={l.x} y={l.y} fill={l.c} fontSize={l.s} fontWeight={800} fontFamily="ui-sans-serif, system-ui" paintOrder="stroke" stroke="#0b0e13" strokeWidth={3} strokeLinejoin="round">{fracSvg(l.t, l.s)}</text>
      ))}
    </svg>
  );
}

// a table of x and y (`hi`: rows lit; `diff`: the "+m" between rows, in m's colour)
export function XYTable({ rows, hi, diff, delay = 0 }: { rows: [number, number][]; hi?: number[]; diff?: boolean; delay?: number }): ReactElement {
  return (
    <div className="flex items-stretch gap-2">
      <table className="border-separate border-spacing-0 text-[1.05rem] font-black text-center" style={{ fontFamily: 'ui-sans-serif, system-ui' }}>
        <thead><tr><th className="px-4 py-1.5 rounded-tl-lg bg-zinc-800 text-zinc-200 italic" style={{ fontFamily: 'Georgia, serif' }}>x</th><th className="px-4 py-1.5 rounded-tr-lg bg-zinc-800 text-zinc-200 italic" style={{ fontFamily: 'Georgia, serif' }}>y</th></tr></thead>
        <tbody>{rows.map(([x, y], i) => (
          <tr key={i} className="lp-row" style={{ opacity: 0, animation: `lp-fade .45s ease ${delay + i * 0.35}s forwards` }}>
            <td className="px-4 py-1 border-t border-zinc-700 bg-zinc-900 text-zinc-100" style={hi?.includes(i) ? { color: LC.chk } : undefined}>{x}</td>
            <td className="px-4 py-1 border-t border-zinc-700 bg-zinc-900" style={{ color: i === 0 && x === 0 ? LC.b : hi?.includes(i) ? LC.chk : '#f4f4f5' }}>{y}</td>
          </tr>
        ))}</tbody>
      </table>
      {diff && (
        <div className="flex flex-col pt-[2.1rem]">
          {rows.slice(1).map(([, y], i) => <span key={i} className="h-[2.05rem] flex items-center text-[0.95rem] font-black" style={{ color: LC.m, opacity: 0, animation: `lp-fade .45s ease ${delay + rows.length * 0.35 + i * 0.3}s forwards` }}>+{y - rows[i][1]}</span>)}
        </div>
      )}
      <style>{'@keyframes lp-fade{to{opacity:1}}'}</style>
    </div>
  );
}
