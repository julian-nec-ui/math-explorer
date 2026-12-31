// (it. 1201) « Take it apart »: a piece laid flat on the paper, in its real proportions — a right triangle, a side unrolled (a rectangle, a slice, a ring's slice),
// one face
import { type ReactElement } from 'react';
import { type TriSpec } from './TriFly';
import { type Flat } from './solidPieces';
import { RIGHT, soft } from './volGeo';

const W = 250, H = 160, f = (x: number) => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? `${Math.round(x * 100) / 100}` : x.toFixed(2)), eq = (x: number) => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? '=' : '≈');
const T = ({ x, y, c, a = 'middle', children }: { x: number; y: number; c: string; a?: 'start' | 'middle' | 'end'; children: string }) => <text x={x} y={y} fill={c} textAnchor={a} dominantBaseline="middle">{children}</text>;
const RA = ({ x, y, z = 11 }: { x: number; y: number; z?: number }) => <><rect x={x} y={y - z} width={z} height={z} fill={RIGHT} fillOpacity={0.22} /><path d={`M${x} ${y - z}h${z}v${z}`} fill="none" stroke={RIGHT} strokeWidth={1.3} /></>;

/** `u`: how far a side has come off the solid so far (1: all of it) */
export function FlatPiece({ tri, flat, c, u = 1, out = false }: { tri?: TriSpec; flat?: Flat; c: string; u?: number; out?: boolean }): ReactElement {
  let body: ReactElement;
  if (tri) {
    const [c0, c1, c2] = tri.cols, bb = tri.bb * soft(tri.hh / tri.bb, 0.6) ** -1 * (tri.hh / tri.bb), k = Math.min(118 / tri.hh, 140 / bb), w = bb * k, h = tri.hh * k, x = (W - w) / 2 + 14, y = (H - 24 + h) / 2 + 4;
    body = <>
      <path data-tri={`${x} ${y - h} ${y} ${x + w}`} d={`M${x} ${y - h}V${y}H${x + w}Z`} fill="#5eead4" fillOpacity={0.09} /><RA x={x} y={y} />
      <path d={`M${x} ${y - h}V${y}`} stroke={c0} strokeWidth={2.2} strokeLinecap="square" /><path d={`M${x} ${y}H${x + w}`} stroke={c1} strokeWidth={2.2} strokeLinecap="square" /><path d={`M${x} ${y - h}L${x + w} ${y}`} stroke={c2} strokeWidth={2.4} />
      <T x={x - 7} y={y - h / 2} c={c0} a="end">{`${tri.labels[0]} ${eq(tri.hh)} ${f(tri.hh)}`}</T><T x={x + w / 2} y={y + 15} c={c1}>{`${tri.labels[1]} ${eq(tri.bb)} ${f(tri.bb)}`}</T><T x={x + w / 2 + 9} y={y - h / 2 - 9} c={c2} a="start">{tri.labels[2]}</T>
    </>;
  } else if (flat?.kind === 'rect') {
    const k = Math.min(190 / flat.w, 106 / flat.h), w1 = flat.w * k, w = Math.max(1, w1 * u), h = Math.max(22, flat.h * k), x = (W - w1) / 2 + 12, y = (H - 24 + h) / 2 + 2;
    body = <><rect x={x} y={y - h} width={w} height={h} fill={c} fillOpacity={0.22} stroke={c} strokeWidth={2.2} strokeLinejoin="miter" /><T x={x + w / 2} y={y + 15} c="#4ff07f">{flat.a}</T><T x={x - 7} y={y - h / 2} c="#c4a5ff" a="end">{flat.s}</T></>;
  } else if (flat && flat.kind !== 'face') {
    // a cone's side: a slice of a circle s wide; a cut cone's: the same with its tip off
    const g = flat.h, q = flat.w2 ?? 0, L = (flat.w * g) / (flat.w - q), l = L - g, an1 = Math.min(Math.PI * 1.9, (2 * Math.PI * flat.w) / L), an = Math.max(0.02, an1 * u), a0 = Math.PI / 2 - an / 2, b0 = Math.PI / 2 - an1 / 2, P = (r: number, a: number) => [r * Math.cos(a), r * Math.sin(a)];
    const pts = [...Array(41)].flatMap((_, i) => [P(L, b0 + (an1 * i) / 40), P(l, b0 + (an1 * i) / 40)]), x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])), wide = an1 > Math.PI, cx = W / 2 - (wide ? 0 : 17), k = Math.min((wide ? 170 : 136) / (x1 - x0), 112 / (y1 - y0)); // (its slant's letter keeps its room at the right)
    const X = (p: number[]) => `${(cx + (p[0] - (x0 + x1) / 2) * k).toFixed(1)} ${(H / 2 - 6 + (p[1] - (y0 + y1) / 2) * k).toFixed(1)}`, big = an > Math.PI ? 1 : 0, A = P(L, a0), B = P(L, a0 + an), C = P(l, a0 + an), D = P(l, a0), arc = (r: number, s: number, to: number[]) => `A${(r * k).toFixed(1)} ${(r * k).toFixed(1)} 0 ${big} ${s} ${X(to)}`;
    const sx = (p: number[]) => cx + (p[0] - (x0 + x1) / 2) * k, sy = (p: number[]) => H / 2 - 6 + (p[1] - (y0 + y1) / 2) * k;
    const m = P((L + l) / 2, a0).map((v, i) => (i ? H / 2 - 6 + (v - (y0 + y1) / 2) * k : cx + (v - (x0 + x1) / 2) * k)), yb = H / 2 - 6 + (y1 - (y0 + y1) / 2) * k, yt = H / 2 - 6 + (l - (y0 + y1) / 2) * k;
    body = <>
      <path d={`M${X(A)}${arc(L, 1, B)}L${X(C)}${l > 0.01 ? arc(l, 0, D) : ''}Z`} fill={c} fillOpacity={0.2} />
      <path d={`M${X(A)}${arc(L, 1, B)}`} fill="none" stroke={q ? '#ff9a3d' : '#4ff07f'} strokeWidth={2.3} />{l > 0.01 && <path d={`M${X(D)}${arc(l, 1, C)}`} fill="none" stroke="#4ff07f" strokeWidth={2.3} />}
      <path d={`M${X(A)}L${X(D)}M${X(B)}L${X(C)}`} stroke={c} strokeWidth={2.3} />
      <T x={cx} y={yb + 14} c={q ? '#ff9a3d' : '#4ff07f'}>{flat.a}</T>{q > 0 && l * k > 9 && <T x={cx} y={yt - (l * k > 26 ? 12 : -14)} c="#4ff07f">{flat.b!}</T>}<T x={big ? sx(A) + 6 : m[0] + 9} y={big ? sy(A) - 9 : m[1] - 9} c={c} a="start">{flat.s}</T>
    </>;
  } else {
    // one face: its slanted height straight up on its side
    const q = flat!, t = q.w2 ?? 0, k = Math.min(150 / q.w, 108 / q.h), w = q.w * k * Math.max(0.01, u), tw = t * k * u, h = q.h * k, cx = W / 2, y = (H - 24 + h) / 2 + 2;
    body = <><path d={`M${cx - w / 2} ${y}H${cx + w / 2}L${cx + tw / 2} ${y - h}H${cx - tw / 2}Z`} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={2.2} strokeLinejoin="miter" /><path d={`M${cx} ${y}V${y - h}`} stroke={c} strokeWidth={1.9} strokeDasharray="6 4" /><RA x={cx} y={y} z={9} /><T x={cx} y={y + 15} c="#fff">{q.a}</T>{t > 0 && <T x={cx} y={y - h - 10} c="#fff">{q.b!}</T>}<T x={cx + 8} y={y - h * 0.45} c={c} a="start">{q.s}</T>{q.times! > 1 && <T x={W - 4} y={14} c={c} a="end">{`× ${q.times}`}</T>}</>;
  }
  return <svg viewBox={`0 0 ${W} ${H}`} className="sv-flat" style={{ opacity: out ? 0 : 1 }} aria-hidden="true" shapeRendering="geometricPrecision">{body}</svg>;
}
