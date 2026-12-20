"use client";

// (it. 949, Julian — mock-up "Systems of Equations board", 8500b80b) Systems of two linear equations, grade 8 (8.EE.8):
// the system's numbers (random, whole solution on the graph; now and then parallel lines or the same line), the two
// equations as 3D cards (line 1 gold, line 2 teal), the graph with both lines and the crossing point (a pink ball).
// Used by the board, the lessons and the test
import { type ReactElement, type ReactNode } from 'react';
import { type Rng } from '../../testing/model/probModel';

export const SY_A = '#f2b84b', SY_B = '#3cc4b4', SY_P = '#f472b6';
export type Sys = { m1: number; b1: number; m2: number; b2: number; kind: 'one' | 'none' | 'many'; x: number; y: number; k?: number };
export const n = (v: number): string => (v < 0 ? `−${-v}` : String(v));
export const co = (m: number): string => (m === 1 ? '' : m === -1 ? '−' : n(m));
export const tail = (b: number): string => (b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`);
export const eqText = (m: number, b: number): string => `y = ${co(m)}x${tail(b)}`;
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
    <span className={`block rounded-2xl text-center text-white ${tiny ? 'px-2 py-1 text-[0.78rem] whitespace-nowrap' : small ? 'px-3 py-1.5 text-[1.05rem]' : 'px-4 py-2.5 text-[1.4rem]'}`}
      style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic', fontWeight: 700, textShadow: '0 2px 0 rgba(0,0,0,.5)', background: `linear-gradient(180deg,${pal[0]},${pal[1]})`, border: `1px solid ${pal[2]}`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.25),0 2px 0 ${pal[3]},0 4px 0 ${pal[4]},0 6px 0 ${pal[5]},0 8px 0 ${pal[6]},0 16px 22px rgba(0,0,0,.55)`,
        opacity: on ? 1 : 0, transform: on ? 'none' : 'perspective(700px) rotateY(-80deg) translateX(-40px)', transition: 'transform .9s cubic-bezier(.2,1,.3,1), opacity .5s' }}>
      {label && <span className="block not-italic font-black text-[0.6rem] tracking-[0.16em] text-white/60" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{label}</span>}
      {children}
    </span>
  );
}

// the graph: x −1 … 7 (wider when the solution is), y −4 … 12; line 1, line 2 (drawn in), the crossing point
export function SGraph({ s, st = 3, label = true, id = 'sg' }: { s: Sys; st?: number; label?: boolean; id?: string }): ReactElement {
  const xl = Math.min(-1, s.x - 1), xh = Math.max(7, s.x + 1), yl = Math.min(-4, s.y - 2), yh = Math.max(12, s.y + 2);
  const W = 420, H = 380, L = 34, T = 10, R = W - 10, B = H - 28;
  const X = (x: number) => L + ((x - xl) / (xh - xl)) * (R - L), Y = (y: number) => B - ((y - yl) / (yh - yl)) * (B - T);
  const xs: number[] = [], ys: number[] = [];
  for (let x = xl; x <= xh; x++) xs.push(x);
  for (let y = yl; y <= yh; y++) ys.push(y);
  const line = (m: number, b: number, c: string, on: boolean, w: number) => (
    <line clipPath={`url(#${id}c)`} x1={X(xl)} y1={Y(m * xl + b)} x2={X(xh)} y2={Y(m * xh + b)} stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1"
      style={{ strokeDashoffset: on ? 0 : 1, transition: 'stroke-dashoffset 1.3s ease', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))' }} />
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }} role="img" aria-label={`the lines ${eqText(s.m1, s.b1)} and ${eq2Text(s)}`}>
      <defs>
        <clipPath id={`${id}c`}><rect x={L} y={T} width={R - L} height={B - T} rx={10} /></clipPath>
        <radialGradient id={`${id}p`} cx=".35" cy=".3"><stop offset="0" stopColor="#ffd6ec" /><stop offset=".55" stopColor={SY_P} /><stop offset="1" stopColor="#9d174d" /></radialGradient>
      </defs>
      <rect x={L} y={T} width={R - L} height={B - T} rx={10} fill="#0d151b" stroke="#22333b" />
      {xs.map(x => <g key={`x${x}`}><line x1={X(x)} x2={X(x)} y1={T} y2={B} stroke={x ? '#1c2a33' : '#3b4a56'} /><text x={X(x)} y={B + 16} textAnchor="middle" fontSize={11} fontWeight={700} fill="#94a3b8">{n(x)}</text></g>)}
      {ys.map(y => <g key={`y${y}`}><line y1={Y(y)} y2={Y(y)} x1={L} x2={R} stroke={y ? '#1c2a33' : '#3b4a56'} />{y % 2 === 0 && <text x={L - 6} y={Y(y) + 4} textAnchor="end" fontSize={11} fontWeight={700} fill="#94a3b8">{n(y)}</text>}</g>)}
      {line(s.m1, s.b1, SY_A, st >= 1, s.kind === 'many' ? 9 : 4)}
      {line(s.m2, s.b2, SY_B, st >= 2, 4)}
      {s.kind === 'one' && (
        <g style={{ opacity: st >= 3 ? 1 : 0, transition: 'opacity .5s' }}>
          <circle cx={X(s.x)} cy={Y(s.y) + 2} r={10} fill="#000" opacity={0.5} />
          <circle cx={X(s.x)} cy={Y(s.y)} r={9} fill={`url(#${id}p)`} stroke="#500724"><animate attributeName="r" values="9;12;9" dur="1.6s" repeatCount="indefinite" /></circle>
          {label && <text x={X(s.x) + 14} y={Y(s.y) - 12} fontSize={15} fontWeight={800} fill="#fbcfe8" stroke="#0b0f14" strokeWidth={4} paintOrder="stroke">({n(s.x)}, {n(s.y)})</text>}
        </g>
      )}
    </svg>
  );
}
