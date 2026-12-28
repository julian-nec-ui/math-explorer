"use client";

// (it. 949, Julian — mock-up "Systems of Equations board", 8500b80b) Systems of two linear equations, grade 8 (8.EE.8):
// the system's numbers (random, whole solution on the graph; now and then parallel lines or the same line), the two
// equations as 3D cards (line 1 gold, line 2 teal), the graph with both lines and the crossing point (a pink ball).
// Used by the board, the lessons and the test
import { GraphPoint, MEET } from './graphPoint';
import { type ReactElement, type ReactNode } from 'react';
import { type Rng } from '../../testing/model/probModel';
import { thin } from './fnGeo';

export const SY_A = '#f2b84b', SY_B = '#3cc4b4', SY_P = '#f472b6';
export type Sys = { m1: number; b1: number; m2: number; b2: number; kind: 'one' | 'none' | 'many'; x: number; y: number; k?: number; /** its x, its y are rounded */ near?: [x: boolean, y: boolean] };
const r2 = (v: number) => Math.round(v * 100) / 100 || 0;
/** (it. 1145) the hand's own two lines */
/** (it. 1148, Julian: "infinitely many: one line on the other, they cannot be told apart") where both lines lie: metal blue outside, metal orange inside. The
 *  colours go across the line, from one side to the other (`w`, `in`: how wide, beside 4 of a line); black dots along the orange (`dot`).
 *  Line 1 is the orange one with the dots, line 2 the blue one: a legend in the graph's free corner says so (`plain`: the blue as a whole bar there) */
export const BOTH = {
  w: 28.1, in: 8.85, dot: { r: 2, gap: 14, c: '#0a0502' },
  edge: [[0, '#0a3fb8'], [0.07, '#1670ff'], [0.15, '#8cc4ff'], [0.23, '#1670ff'], [0.34, '#0836a0'], [0.66, '#0836a0'], [0.77, '#1670ff'], [0.85, '#6fb2ff'], [0.93, '#1263ea'], [1, '#08309a']],
  heart: [[0, '#c45200'], [0.2, '#ff8000'], [0.4, '#ffd394'], [0.56, '#ff8f14'], [0.82, '#f56f00'], [1, '#a84300']],
  plain: [[0, '#0a3fb8'], [0.25, '#1670ff'], [0.45, '#8cc4ff'], [0.65, '#1670ff'], [1, '#08309a']],
} as const;
/** the legend's place in the graph [l, t, r, b]: the first corner the line y = f(x) (on the screen) stays out of, clear of the axes if it can be */
export const corner = ([l, t, r, b]: [number, number, number, number], w: number, h: number, m: number, f: (x: number) => number, ax: number, ay: number, thick = 0): [number, number] =>
  ([[r - m - w, b - m - h], [r - m - w, t + m], [l + m, t + m], [l + m, b - m - h]] as [number, number][]).map(([x, y], i) => {
    const p = f(x - m), q = f(x + w + m), on = Math.max(p, q) > y - m - thick && Math.min(p, q) < y + h + m + thick;
    return { at: [x, y] as [number, number], bad: (on ? 10 : 0) + (ax > x - 2 && ax < x + w + 2 ? 1 : 0) + (ay > y - 2 && ay < y + h + 2 ? 1 : 0) + i * 0.1 };
  }).reduce((u, v) => (v.bad < u.bad ? v : u)).at;
export const drawnSys = ({ m1, b1, m2, b2 }: { m1: number; b1: number; m2: number; b2: number }): Sys => { const l = { m1, b1, m2, b2 }; if (m1 === m2) return { ...l, kind: b1 === b2 ? 'many' : 'none', x: 0, y: 0 }; const x = (b2 - b1) / (m1 - m2), y = m1 * x + b1; return { ...l, kind: 'one', x: r2(x), y: r2(y), ...(Math.abs(x - r2(x)) > 1e-9 || Math.abs(y - r2(y)) > 1e-9 ? { near: [Math.abs(x - r2(x)) > 1e-9, Math.abs(y - r2(y)) > 1e-9] } : {}) }; };
export const n = (v: number): string => (v < 0 ? `−${-v}` : String(v));
export const co = (m: number): string => (m === 1 ? '' : m === -1 ? '−' : n(m));
export const tail = (b: number): string => (b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`);
export const eqText = (m: number, b: number): string => (m ? `y = ${co(m)}x${tail(b)}` : `y = ${n(b)}`);
// the second equation as written: "same line" is shown multiplied by k (2y = 4x + 8)
export const eq2Text = (s: Sys): string => (s.kind === 'many' && s.k ? `${s.k}y = ${co(s.k * s.m1)}x${tail(s.k * s.b1)}` : eqText(s.m2, s.b2));

export function makeSys(r: Rng, kind: Sys['kind'] = 'one', big = false): Sys {
  if (kind === 'none') { const m = r.int(1, 3) * r.pick([1, -1]), b = r.int(-2, 4); let b2 = b; while (b2 === b || Math.abs(b2) > 8) b2 = b + r.int(2, 5) * r.pick([1, -1]); return { m1: m, b1: b, m2: m, b2, kind, x: 0, y: 0 }; }
  if (kind === 'many') { const m = r.int(1, 2) * r.pick([1, -1]), b = r.int(1, 4); return { m1: m, b1: b, m2: m, b2: b, kind, x: 0, y: 0, k: r.int(2, 3) }; }
  for (;;) {
    const x = r.int(big ? -3 : 1, big ? 6 : 5), y = r.int(big ? -3 : 1, 9), m1 = r.int(-3, 3), m2 = r.int(-3, 3);
    if (!m1 || !m2 || m1 === m2 || Math.abs(y - m1 * x) > 9 || Math.abs(y - m2 * x) > 9) continue;
    return { m1, b1: y - m1 * x, m2, b2: y - m2 * x, kind, x, y };
  }
}

// a 3D card: the equation on a plate with stacked edges
export function SysCard({ label, children, c, on = true, small = false, tiny = false }: { label: string; children: ReactNode; c: 'a' | 'b' | 'p'; on?: boolean; small?: boolean; tiny?: boolean }): ReactElement {
  const pal = { a: ['#6b4a12', '#3a2708', SY_A, '#8a6418', '#6e4f12', '#533b0d', '#2a1d06'], b: ['#155a53', '#0b2f2b', SY_B, '#1f7f75', '#18665e', '#124d47', '#082320'], p: ['#4a1d3a', '#24101c', SY_P, '#7a2d5c', '#5a2044', '#3a1530', '#2a0f20'] }[c];
  return (
    <span data-plate="" className={`${tiny || small ? 'block' : ''} rounded-xl text-center text-white ${tiny ? 'px-2 py-0.5 text-[0.78rem] whitespace-nowrap' : small ? 'px-2.5 py-1 text-[0.98rem] leading-snug' : 'inline-flex items-center gap-[0.6em] px-[0.9rem] py-[0.42rem] text-[1.14rem] leading-tight whitespace-nowrap'}`}
      style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic', fontWeight: 700, textShadow: '0 2px 0 rgba(0,0,0,.5)', background: `linear-gradient(180deg,${pal[0]},${pal[1]})`, border: `1px solid ${pal[2]}`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.25),0 2px 0 ${pal[3]},0 3px 0 ${pal[4]},0 5px 0 ${pal[5]},0 6px 0 ${pal[6]},0 11px 14px rgba(0,0,0,.5)`,
        opacity: on ? 1 : 0, transform: on ? 'none' : 'perspective(700px) rotateY(-80deg) translateX(-40px)', transition: 'transform .9s cubic-bezier(.2,1,.3,1), opacity .5s' }}>
      {label && <span className="block not-italic font-black text-[0.6rem] tracking-[0.12em] text-white/65" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{label}</span>}
      {children}
    </span>
  );
}

// (it. 1146, Julian: "the best places for the words") the middle of a box of half-sizes hw, hh beside a point where two lines cross (their angles on
// the screen): in the corner between them where it can stand nearest, clear of both, inside the graph
export const beside = ([px, py]: [number, number], lines: number[], hw: number, hh: number, off: number, [x0, y0, x1, y1]: [number, number, number, number]): [number, number] => {
  const TAU = 2 * Math.PI, a = lines.flatMap(v => [v, v + Math.PI]).map(v => ((v % TAU) + TAU) % TAU).sort((p, q) => p - q);
  const all = a.map((v, i) => { const w = (((a[(i + 1) % a.length] - v) % TAU) + TAU) % TAU, m = v + w / 2, u = [Math.cos(m), Math.sin(m)], far = Math.max(off + hh, ...[v, v + w].map(q => (hw * Math.abs(Math.sin(q)) + hh * Math.abs(Math.cos(q))) / Math.max(0.05, Math.sin(Math.min(w / 2, Math.PI / 2))))), x = px + u[0] * far, y = py + u[1] * far; return { x, y, cost: far + (x - hw < x0 || x + hw > x1 || y - hh < y0 || y + hh > y1 ? 1e4 : 0) }; });
  const best = all.sort((p, q) => p.cost - q.cost)[0]; return [Math.max(x0 + hw, Math.min(x1 - hw, best.x)), Math.max(y0 + hh, Math.min(y1 - hh, best.y))];
};
// the graph: x −1 … 7 (wider when the solution is), y −4 … 12; line 1, line 2 (drawn in), the crossing point
// (it. 1030) `pr`: line 1, line 2, the crossing point moved by the story (0 … 1); `at`: an x tried, a plumb line with both y's
export function SGraph({ s, st = 3, label = true, id = 'sg', W = 420, H = 380, fs = 11, pr, at }: { s: Sys; st?: number; label?: boolean; id?: string; W?: number; H?: number; fs?: number; pr?: [number, number, number]; at?: number }): ReactElement {
  const xl = Math.min(-1, Math.floor(s.x - 1)), xh = Math.max(7, Math.ceil(s.x + 1)), yl = Math.min(-4, Math.floor(s.y - 2)), yh = Math.max(12, Math.ceil(s.y + 2));
  const L = 23 + fs, T = 10, R = W - 10, B = H - 17 - fs, k = fs / 11, t = thin(k), lit = pr ? pr[2] : st >= 3 ? 1 : 0;
  const X = (x: number) => L + ((x - xl) / (xh - xl)) * (R - L), Y = (y: number) => B - ((y - yl) / (yh - yl)) * (B - T);
  const xs: number[] = [], ys: number[] = [];
  // (the hand's own can cross far away: fewer lines)
  const by = (d: number, most: number) => (d <= most ? 1 : [2, 5, 10, 20, 50, 100].find(q => d / q <= 12) ?? 200), sx = by(xh - xl, 14), sy = by(yh - yl, 24);
  for (let x = Math.ceil(xl / sx) * sx; x <= xh; x += sx) xs.push(x);
  for (let y = Math.ceil(yl / sy) * sy; y <= yh; y += sy) ys.push(y);
  const line = (m: number, b: number, c: string, on: boolean, w: number, v?: number) => (
    <line clipPath={`url(#${id}c)`} x1={X(xl)} y1={Y(m * xl + b)} x2={X(xh)} y2={Y(m * xh + b)} stroke={c} strokeWidth={w * t} opacity={v === 0 ? 0 : 1} strokeLinecap="round" pathLength={1} strokeDasharray="1"
      style={{ strokeDashoffset: v !== undefined ? 1 - v : on ? 0 : 1, transition: v !== undefined ? 'none' : 'stroke-dashoffset 1.3s ease', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))' }} />
  );
  // (the same line twice: line 1, orange with its dots; line 2, blue, comes along it on both its sides)
  const f3 = fs * 1.08, named = s.kind === 'many' && (label || at !== undefined);
  const both = () => {
    const x0 = X(xl), y0 = Y(s.m1 * xl + s.b1), dx = X(xh) - x0, dy = Y(s.m1 * xh + s.b1) - y0, over = BOTH.w * t; // (`over`: past the graph's sides, cut there)
    return <g clipPath={`url(#${id}c)`}><g transform={`translate(${x0} ${y0}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))' }}>
      {([['e', BOTH.w, 1], ['h', BOTH.in, 0], ['d', BOTH.in, 0]] as const).map(([q, w, i]) => <rect key={q} x={-over} y={(-w * t) / 2} width={(Math.hypot(dx, dy) + 2 * over) * (pr?.[i] ?? 1)} height={w * t} fill={`url(#${id}${q})`} style={pr ? undefined : { transformOrigin: `${-over}px 0px`, transform: `scaleX(${st >= i + 1 ? 1 : 0})`, transition: 'transform 1.3s ease' }} />)}
    </g></g>;
  };
  // (the legend: a bit of each line, its name beside it)
  const legend = () => {
    const pad = f3 * 0.7, row = f3 * 1.62, sw = f3 * 2.9, sh = f3 * 0.72, w = pad * 2 + sw + f3 * 0.65 + f3 * 3.05, h = row * 2 + pad * 0.8, [x, y] = corner([L, T, R, B], w, h, f3 * 0.8, q => Y(s.m1 * (xl + ((q - L) / (R - L)) * (xh - xl)) + s.b1), X(0), Y(0), BOTH.w * 0.75 * t);
    return <g transform={`translate(${x} ${y})`} opacity={pr ? Math.max(0, Math.min(1, (pr[0] - 0.75) * 4)) : 1}>
      <rect width={w} height={h} rx={f3 * 0.55} fill="#111b24" stroke="#3b4a56" strokeWidth={1.2} />
      {([['h', 'Line 1', 1], ['p', 'Line 2', pr ? Math.max(0, Math.min(1, (pr[1] - 0.6) * 2.5)) : 1]] as const).map(([q, name, o], i) => { const cy = pad * 0.4 + row * (i + 0.5); return <g key={q} opacity={o}>
        <rect x={pad} y={cy - sh / 2} width={sw} height={sh} rx={sh * 0.18} fill={`url(#${id}${q})`} />{i === 0 && [1, 3, 5, 7].map(d => <circle key={d} cx={pad + (sw * d) / 8} cy={cy} r={sh * 0.2} fill={BOTH.dot.c} />)}
        <text x={pad + sw + f3 * 0.65} y={cy + f3 * 0.36} fontSize={f3} fontWeight={800} fill="#e2e8f0">{name}</text></g>; })}
    </g>;
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }} role="img" aria-label={`the lines ${eqText(s.m1, s.b1)} and ${eq2Text(s)}`}>
      <defs>
        <clipPath id={`${id}c`}><rect x={L} y={T} width={R - L} height={B - T} rx={10} /></clipPath>
        {s.kind === 'many' && <pattern id={`${id}d`} patternUnits="userSpaceOnUse" x={0} y={(-BOTH.in * t) / 2} width={BOTH.dot.gap * t} height={BOTH.in * t}><circle cx={(BOTH.dot.gap * t) / 2} cy={(BOTH.in * t) / 2} r={BOTH.dot.r * t} fill={BOTH.dot.c} /></pattern>}
        {s.kind === 'many' && ([['e', BOTH.edge], ['h', BOTH.heart], ['p', BOTH.plain]] as const).map(([q, c]) => <linearGradient key={q} id={`${id}${q}`} x1="0" y1="0" x2="0" y2="1">{c.map(([o, k2]) => <stop key={o} offset={o} stopColor={k2} />)}</linearGradient>)}
      </defs>
      <rect x={L} y={T} width={R - L} height={B - T} rx={10} fill="#0d151b" stroke="#22333b" />
      {xs.map(x => <g key={`x${x}`}><line x1={X(x)} x2={X(x)} y1={T} y2={B} stroke={x ? '#1c2a33' : '#3b4a56'} /><text x={X(x)} y={B + 5 + fs} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#94a3b8">{n(x)}</text></g>)}
      {ys.map(y => <g key={`y${y}`}><line y1={Y(y)} y2={Y(y)} x1={L} x2={R} stroke={y ? '#1c2a33' : '#3b4a56'} />{y % 2 === 0 && <text x={L - 6} y={Y(y) + 4} textAnchor="end" fontSize={fs} fontWeight={700} fill="#94a3b8">{n(y)}</text>}</g>)}
      {s.kind === 'many' ? both() : <>{line(s.m1, s.b1, SY_A, st >= 1, 4, pr?.[0])}{line(s.m2, s.b2, SY_B, st >= 2, 4, pr?.[1])}</>}
      {at !== undefined && <g fontSize={fs * 1.25} fontWeight={800} stroke="#0b0f14" strokeWidth={4} paintOrder="stroke">
        <line x1={X(at)} x2={X(at)} y1={T} y2={B} stroke="#e2e8f0" strokeWidth={1.8 * t} strokeDasharray="5 5" />
        {([[s.m1 * at + s.b1, '#ffe7a8', SY_A], [s.m2 * at + s.b2, '#b8f5ea', SY_B]] as const).map(([y, l, c], i) => y >= yl && y <= yh && <circle key={i} cx={X(at)} cy={Y(y)} r={(i ? 5.5 : 8) * t} fill={i ? c : l} stroke="#0b0f14" strokeWidth={2} />)}
      </g>}
      {named && legend()}
      {s.kind === 'one' && (
        <g style={{ opacity: lit, transition: pr ? 'none' : 'opacity .5s' }}>
          <GraphPoint x={X(s.x)} y={Y(s.y)} r={6.6 * t} c={MEET} beat />
          {label && (() => { const f2 = fs * 1.2, txt = `${s.near ? '≈ ' : ''}(${n(s.x)}, ${n(s.y)})`, wd = txt.length * f2 * 0.56 + f2 * 0.8, [cx, cy] = beside([X(s.x), Y(s.y)], [s.m1, s.m2].map(m => Math.atan2(Y(m) - Y(0), X(1) - X(0))), wd / 2 + 4, f2 * 0.78 + 4, 13 * t, [L, T, R, B]);
            return <g><rect x={cx - wd / 2} y={cy - f2 * 0.78} width={wd} height={f2 * 1.56} rx={f2 * 0.45} fill="#2a0f20" fillOpacity={0.92} stroke={SY_P} strokeWidth={1.3} /><text x={cx} y={cy + f2 * 0.35} textAnchor="middle" fontSize={f2} fontWeight={800} fill="#fbcfe8">{txt}</text></g>; })()}
        </g>
      )}
    </svg>
  );
}
