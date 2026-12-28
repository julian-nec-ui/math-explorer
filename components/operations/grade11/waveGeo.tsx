// (it. 1144) Sine & Cosine as waves, grade 11 (HSF.TF.5): a point goes round a circle; how high it is, drawn along, makes the wave. The figure follows the story's
// parts: x1 … x4 the four quarters of the way round, h the height's mark, w one wave's length
import type { ReactElement } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { cl, ease } from '../../math/num';
import { remK } from '../../math/remK';

export const WV_TABS = ['Sine', 'Cosine', 'Faster waves', 'Moved up'] as const;
export const WV_COL = ['#c3a8ff', '#5eead4', '#fbbf24', '#f472b6'];
export const WV_X = '#fbbf24', WV_H = '#22d3ee', WV_W = '#f472b6';
/** y = A sin wx + up (`cos`: cosine) */
export type WvEx = { k: number; A: number; w: number; up: number; cos: boolean };
/** 0 sine, 1 cosine, 2 faster, 3 moved up */
export const makeWv = (g: Rng, k: number, lv = 1): WvEx => (k < 2 ? { k, A: g.int(1, lv > 1 ? 4 : 3), w: 1, up: 0, cos: k === 1 } : k === 2 ? { k, A: g.int(1, 2), w: g.int(2, 3), up: 0, cos: g.int(0, 2) === 0 } : { k, A: g.int(1, 2), w: 1, up: g.int(1, lv > 1 ? 3 : 2), cos: g.int(0, 2) === 0 });
export const wvExamples = (seed: number): WvEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 4211 + 3); return WV_TABS.map((_, k) => makeWv(g, k)); };
export const wvAt = (e: WvEx, x: number): number => e.A * (e.cos ? Math.cos(e.w * x) : Math.sin(e.w * x)) + e.up;
export const wvEq = (e: WvEx): string => `y = ${e.A === 1 ? '' : `${e.A} `}${e.cos ? 'cos' : 'sin'} ${e.w === 1 ? 'x' : `${e.w}x`}${e.up ? ` + ${e.up}` : ''}`;
export const LONG = (w: number): string => (w === 1 ? '2π' : w === 2 ? 'π' : '2π/3');
export const PI_X = (i: number): string => ['0', 'π/6', 'π/3', 'π/2', '2π/3', '5π/6', 'π', '7π/6', '4π/3', '3π/2', '5π/3', '11π/6', '2π'][i] ?? '';
export const n2 = (v: number): string => { const r = Math.round(v * 100) / 100; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−'); };
export const WV_REST = ['x1', 'x2', 'x3', 'x4', 'h', 'w'];

export function WaveFig({ e, p, w, h, at, id = 'wv' }: { e: WvEx; p: Record<string, number>; w: number; h: number; at?: number; id?: string }): ReactElement {
  const P = (n: string) => cl(p[n] ?? 0), fs = Math.max(12, Math.min(17 * remK(), h * 0.055)), top = e.up + e.A, low = Math.min(0, e.up - e.A), pad = fs * 1.5, mark = fs * 2.2;
  // the circle at the left, the wave at the right, on the same heights
  const gone = at ?? ((['x1', 'x2', 'x3', 'x4'] as const).reduce((s, n) => s + P(n), 0) / 4) * 2 * Math.PI, uy = Math.min((h - pad - mark - fs * 2.6) / (top - low + 0.4), (w * 0.32) / (2 * e.A)), R = e.A * uy, cx = pad * 0.6 + R + fs * 0.6, X0 = cx + R + fs * 3.2, X1 = w - fs * 2.2, Y0 = pad + (top + 0.2) * uy + fs * 0.4 + Math.max(0, h - pad - mark - fs * 2.6 - (top - low + 0.4) * uy) * 0.38, mid = Y0 - e.up * uy, ux = (X1 - X0) / (2 * Math.PI);
  const X = (x: number) => X0 + x * ux, Y = (y: number) => Y0 - y * uy, lw = Math.max(2, Math.min(3.3, fs * 0.154)), y = wvAt(e, gone), ang = e.w * gone + (e.cos ? Math.PI / 2 : 0), px = cx + R * Math.cos(ang), py = mid - R * Math.sin(ang), col = WV_COL[e.k];
  const path = (to: number) => Array.from({ length: 121 }, (_, i) => { const x = (to * i) / 120; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(wvAt(e, x)).toFixed(1)}`; }).join('');
  const ys = Array.from({ length: top - low + 1 }, (_, i) => low + i), H = ease(P('h')), W = ease(P('w')), len = (2 * Math.PI) / e.w, foot = Y(low) + fs * 1.9, on = at !== undefined || (gone > 0 && gone < 2 * Math.PI - 1e-6);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" role="img" aria-label={`the wave ${wvEq(e)}`} style={{ display: 'block', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <defs><radialGradient id={`${id}b`} cx=".35" cy=".3"><stop offset="0" stopColor="#fff3c9" /><stop offset=".5" stopColor={WV_X} /><stop offset="1" stopColor="#9c6a12" /></radialGradient></defs>
      {/* the paper: a line for every whole height, one for every quarter of the way; the numbers outside it */}
      {ys.map(v => <g key={v}><line x1={X0} x2={X1} y1={Y(v)} y2={Y(v)} stroke={v ? '#24323f' : '#5b6b7b'} strokeWidth={v ? 1 : 1.6} /><text x={X0 - fs * 0.55} y={Y(v) + fs * 0.35} textAnchor="end" fontSize={fs} fontWeight={700} fill="#b9c5d1">{n2(v)}</text></g>)}
      {[1, 2, 3, 4].map(i => <g key={i}><line x1={X((i * Math.PI) / 2)} x2={X((i * Math.PI) / 2)} y1={Y(top)} y2={Y(low)} stroke="#24323f" /><text x={X((i * Math.PI) / 2)} y={foot} textAnchor="middle" fontSize={fs} fontWeight={700} fill={WV_X}>{PI_X(i * 3)}</text></g>)}
      <line x1={X0} x2={X0} y1={Y(top) - fs * 0.6} y2={Y(low)} stroke="#5b6b7b" strokeWidth={1.6} />
      {/* the circle, and the point that goes round it */}
      <circle cx={cx} cy={mid} r={R} fill="#0d151b" stroke="#4a6072" strokeWidth={lw * 0.8} /><line x1={cx - R} x2={cx + R} y1={mid} y2={mid} stroke="#2f4354" strokeWidth={1.2} /><circle cx={cx} cy={mid} r={lw * 0.7} fill="#8aa0b4" />
      <line x1={cx} y1={mid} x2={px} y2={py} stroke="#8aa0b4" strokeWidth={lw * 0.7} strokeLinecap="round" /><line x1={px} y1={mid} x2={px} y2={py} stroke={col} strokeWidth={lw} strokeLinecap="round" />
      {/* (not through the numbers beside the axis) */}
      {on && <path d={`M${px} ${py}H${Math.max(px, X0 - fs * 2.2)}M${X0} ${py}H${X(gone)}`} fill="none" stroke={col} strokeWidth={1.6} strokeDasharray="4 6" opacity={0.75} />}
      <circle cx={px} cy={py} r={fs * 0.34} fill={`url(#${id}b)`} />
      <path d={path(at !== undefined ? 2 * Math.PI : gone)} fill="none" stroke={col} strokeWidth={lw * 1.15} strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))' }} />
      {on && <><line x1={X(gone)} y1={mid} x2={X(gone)} y2={Y(y)} stroke={col} strokeWidth={lw * 0.8} opacity={0.8} /><circle cx={X(gone)} cy={Y(y)} r={fs * 0.34} fill={`url(#${id}b)`} /></>}
      {/* its height, at the right of the graph; one wave's length, under it: both outside the grid */}
      {H > 0 && <g opacity={H}><path d={`M${X1 + fs * 0.35} ${mid}h${fs * 0.7}M${X1 + fs * 0.35} ${Y(top)}h${fs * 0.7}M${X1 + fs * 0.7} ${mid}V${mid - (mid - Y(top)) * H}`} stroke={WV_H} strokeWidth={lw * 0.7} fill="none" /><text x={X1 + fs * 1.25} y={(mid + Y(top)) / 2 + fs * 0.35} fontSize={fs} fontWeight={800} fill={WV_H}>{e.A}</text></g>}
      {W > 0 && <g opacity={W}><path d={`M${X0} ${foot + fs * 0.7}v${fs * 0.7}M${X(len * W)} ${foot + fs * 0.7}v${fs * 0.7}M${X0} ${foot + fs * 1.05}H${X(len * W)}`} stroke={WV_W} strokeWidth={lw * 0.7} fill="none" /><text x={(X0 + X(len)) / 2} y={foot + fs * 2.35} textAnchor="middle" fontSize={fs} fontWeight={800} fill={WV_W}>one wave: {LONG(e.w)}</text></g>}
    </svg>
  );
}
