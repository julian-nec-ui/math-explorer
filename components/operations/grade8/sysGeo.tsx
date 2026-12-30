"use client";

// (it. 949, Julian — mock-up "Systems of Equations board", 8500b80b) Systems of two linear equations, grade 8 (8.EE.8):
// the system's numbers (random, whole solution on the graph; now and then parallel lines or the same line), the two
// equations as 3D cards (line 1 gold, line 2 teal), the graph with both lines and the crossing point (a pink ball).
// Used by the board, the lessons and the test
import { GraphPoint, MEET } from './graphPoint';
import { BOTH, TwiceBar, TwiceDefs, TwiceLegend, corner, legendSize } from './twice';
import { type ReactElement, type ReactNode } from 'react';
import { type Rng } from '../../testing/model/probModel';
import { thin } from './fnGeo';

export const SY_A = '#f2b84b', SY_B = '#3cc4b4', SY_P = '#f472b6';
export type Sys = { m1: number; b1: number; m2: number; b2: number; kind: 'one' | 'none' | 'many'; x: number; y: number; k?: number; /** its x, its y are rounded */ near?: [x: boolean, y: boolean] };
const r2 = (v: number) => Math.round(v * 100) / 100 || 0;
/** (it. 1145) the hand's own two lines */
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
// the graph: x −1 … 7 (wider when the solution is), y −4 … 12 (lower when the lines are); line 1, line 2 (drawn in), the crossing point
// (it. 1030) `pr`: line 1, line 2, the crossing point moved by the story (0 … 1); `at`: an x tried, a plumb line with both y's
export function SGraph({ s, st = 3, label = true, id = 'sg', W = 420, H = 380, fs = 11, pr, at }: { s: Sys; st?: number; label?: boolean; id?: string; W?: number; H?: number; fs?: number; pr?: [number, number, number]; at?: number }): ReactElement {
  const xl = Math.min(-1, Math.floor(s.x - 1)), xh = Math.max(7, Math.ceil(s.x + 1)), low = s.kind === 'one' ? s.y - 1 : Math.min(...[[s.m1, s.b1], [s.m2, s.b2]].flatMap(([m, b]) => [b, b + m * (Math.abs(m) < 3 ? 2 : 1)]));
  // (it. 1198) two lines that never meet, or the same one: where they start and where they go is always on the graph (−x − 6 was all under it)
  const yl = Math.min(-4, Math.floor(low - 1)), yh = yl < -4 && s.kind !== 'one' ? Math.max(4, Math.ceil(Math.max(s.b1, s.b2) + 2)) : Math.max(12, Math.ceil(s.y + 2));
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
  // (the same line twice: `twice.tsx`; the legend stands in the corner the line stays out of)
  const f3 = fs * 1.08, twin = s.kind === 'many' && (label || at !== undefined), lg = legendSize(f3);
  const spot = (): [number, number] => corner([L, T, R, B], lg.w, lg.h, f3 * 0.8, q => Y(s.m1 * (xl + ((q - L) / (R - L)) * (xh - xl)) + s.b1), X(0), Y(0), BOTH.w * 0.75 * t);
  const late = (i: 0 | 1) => (pr ? Math.max(0, Math.min(1, (pr[i] - 0.7) * 3.4)) : 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }} role="img" aria-label={`the lines ${eqText(s.m1, s.b1)} and ${eq2Text(s)}`}>
      <defs>
        <clipPath id={`${id}c`}><rect x={L} y={T} width={R - L} height={B - T} rx={10} /></clipPath>
        {s.kind === 'many' && <TwiceDefs id={id} t={t} />}
      </defs>
      <rect x={L} y={T} width={R - L} height={B - T} rx={10} fill="#0d151b" stroke="#22333b" />
      {xs.map(x => <g key={`x${x}`}><line x1={X(x)} x2={X(x)} y1={T} y2={B} stroke={x ? '#1c2a33' : '#3b4a56'} /><text x={X(x)} y={B + 5 + fs} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#94a3b8">{n(x)}</text></g>)}
      {ys.map(y => <g key={`y${y}`}><line y1={Y(y)} y2={Y(y)} x1={L} x2={R} stroke={y ? '#1c2a33' : '#3b4a56'} />{y % 2 === 0 && <text x={L - 6} y={Y(y) + 4} textAnchor="end" fontSize={fs} fontWeight={700} fill="#94a3b8">{n(y)}</text>}</g>)}
      {s.kind === 'many' ? <g clipPath={`url(#${id}c)`}><TwiceBar id={id} from={[X(xl), Y(s.m1 * xl + s.b1)]} to={[X(xh), Y(s.m1 * xh + s.b1)]} t={t} go={pr && [pr[0], pr[1]]} seen={[st >= 1, st >= 2]} /></g> : <>{line(s.m1, s.b1, SY_A, st >= 1, 4, pr?.[0])}{line(s.m2, s.b2, SY_B, st >= 2, 4, pr?.[1])}</>}
      {at !== undefined && <g fontSize={fs * 1.25} fontWeight={800} stroke="#0b0f14" strokeWidth={4} paintOrder="stroke">
        <line x1={X(at)} x2={X(at)} y1={T} y2={B} stroke="#e2e8f0" strokeWidth={1.8 * t} strokeDasharray="5 5" />
        {([[s.m1 * at + s.b1, '#ffe7a8', SY_A], [s.m2 * at + s.b2, '#b8f5ea', SY_B]] as const).map(([y, l, c], i) => y >= yl && y <= yh && <circle key={i} cx={X(at)} cy={Y(y)} r={(i ? 5.5 : 8) * t} fill={i ? c : l} stroke="#0b0f14" strokeWidth={2} />)}
      </g>}
      {twin && <TwiceLegend id={id} f={f3} at={spot()} o={[late(0), late(1)]} />}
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
// (its two equations, one under the other: lessons and tests)
export const SysCards = ({ s }: { s: Sys }) => <span className="inline-flex flex-col gap-2 min-w-[9.6rem]"><SysCard label="LINE 1" c="a" small>{eqText(s.m1, s.b1)}</SysCard><SysCard label="LINE 2" c="b" small>{eq2Text(s)}</SysCard></span>;
