"use client";

// (it. 1064, Julian: "grade 8, Algebra › Equations, chapter 3 — the one left") Quadratic equations: x² … = 0 has two answers, one or none —
// seen on the curve y = ax² + bx + c, where it meets the x axis. Five tabs: x² = c (a number and its minus), two numbers (factored: a product
// is 0 when a factor is 0), x in both (x(x − b) = 0), the formula (Δ = b² − 4ac), one or none (the curve touches the axis, then lifted
// clear of it). The figure follows the story's parts: the curve drawn (`g`), the answers dropped onto the axis (`r`), lifted (`u`)
import { GraphPoint } from './graphPoint';
import { remK } from '../../math/remK';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { cl, ease } from '../../math/num';

export const QD_TABS = ['x² = c', 'Two numbers', 'x in both', 'The formula', 'One or none'] as const;
export const QD_COL = ['#60a5fa', '#f472b6', '#a78bfa', '#facc15', '#4ade80', '#45d0ff'];
/** ax² + bx + c = 0 (and for "One or none", how far it is lifted: `up`); its answers */
export type QdEx = { k: number; a: number; b: number; c: number; up: number; roots: number[]; p: number; q: number };
export const makeQd = (g: Rng, k: number): QdEx => {
  if (k === 0) { const s = g.int(2, 7); return { k, a: 1, b: 0, c: -s * s, up: 0, roots: [-s, s], p: s, q: 0 }; }
  // (it. 1065, Julian: "many examples") the answers can be negative too: one in three times one of them is
  if (k === 1) { let p = g.int(1, 5) * (g.int(0, 2) === 0 ? -1 : 1); let q = g.int(2, 6); if (q === p || q === -p) q = q + 1; if (p === 0) p = 1; return { k, a: 1, b: -(p + q), c: p * q, up: 0, roots: [Math.min(p, q), Math.max(p, q)], p, q }; }
  if (k === 2) { const b = g.int(2, 6) * (g.int(0, 2) === 0 ? -1 : 1); return { k, a: 1, b: -b, c: 0, up: 0, roots: [Math.min(0, b), Math.max(0, b)], p: b, q: 0 }; }
  // (the two answers at least 1½ apart, so they are seen apart on the axis; Δ at least 9)
  if (k === 3) { const r = g.pick([-3, -2, -1, 1, 2, 3, 4]); const ms = [-5, -3, -1, 1, 3, 5, 7].filter(v => Math.abs(r - v / 2) >= 1.5); const m = g.pick(ms); return { k, a: 2, b: -(2 * r + m), c: r * m, up: 0, roots: [Math.min(r, m / 2), Math.max(r, m / 2)], p: r, q: m }; }
  const b = g.int(1, 4) * (g.int(0, 2) === 0 ? -1 : 1); return { k, a: 1, b: -2 * b, c: b * b, up: g.int(2, 5), roots: [b], p: b, q: 0 };
};
/** (it. 1145) k 5, the hand's own: any a, b and c, solved with the formula; two answers, one or none */
const r2 = (v: number) => Math.round(v * 100) / 100 || 0;
export const drawnQd = ({ a, b, c }: { a: number; b: number; c: number }): QdEx => { const D = r2(b * b - 4 * a * c), s = Math.sqrt(Math.max(0, D)); return { k: 5, a, b, c, up: 0, roots: D < 0 ? [] : D ? [(-b - s) / 2 / a, (-b + s) / 2 / a].sort((x, y) => x - y) : [-b / 2 / a], p: D, q: 0 }; };
/** a number with its places, never as a half */
export const dv = (v: number): string => `${v < 0 && r2(v) ? '−' : ''}${Math.abs(r2(v))}`;
const near = (v: number) => Math.abs(v - r2(v)) > 1e-9;
export const qdExamples = (seed: number): QdEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 10007 + 9); return QD_TABS.map((_, k) => makeQd(g, k)); };
export const fv = (n: number): string => (Math.abs(n - Math.round(n)) < 1e-9 ? (n < 0 ? `−${-Math.round(n)}` : `${Math.round(n)}`) : Math.abs(n * 2 - Math.round(n * 2)) < 1e-9 ? `${n < 0 ? '−' : ''}${Math.abs(Math.round(n * 2))}/2` : `${Math.round(n * 100) / 100}`);
/** x − v, written right for a negative v: x + 2 */
export const xm = (v: number): string => (v < 0 ? `x + ${-v}` : `x − ${v}`);
const par = (v: number): string => (v < 0 ? `(${fv(v)})` : `${v}`);
const term = (a: number, s: string, first: boolean): string => (a === 0 ? '' : `${first ? (a < 0 ? '−' : '') : a < 0 ? ' − ' : ' + '}${Math.abs(a) === 1 && s ? '' : Math.abs(a)}${s}`);
export const eqText = (a: number, b: number, c: number): string => `${term(a, 'x²', true)}${term(b, 'x', false)}${term(c, '', false)} = 0`;
export const fAt = (e: QdEx, x: number, up = 0): number => e.a * x * x + e.b * x + e.c + up;
/** a number said: minus 3 */
export const sn = (v: number): string => (v < 0 ? `minus ${fv(-v).replace('/', ' over ')}` : fv(v).replace('/', ' over '));
/** said with its places: minus 0.41 */
export const sn2 = (v: number): string => dv(v).replace('−', 'minus ');
const sayEq = (a: number, b: number, c: number): string => `${a === 1 ? '' : `${a} `}x squared${b ? ` ${b < 0 ? 'minus' : 'plus'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} `}x` : ''}${c ? ` ${c < 0 ? 'minus' : 'plus'} ${Math.abs(c)}` : ''} equals 0`;
export function qdText(e: QdEx): { q: string; steps: { k: string; s: string }[]; ans: string; say: { q: string; ans: string } } {
  const { b, c, p, q } = e, r = e.roots;
  if (e.k === 5) {
    const { a } = e, D = p, s = Math.sqrt(Math.max(0, D)), t = 4 * a * c, br = (v: number) => (v < 0 ? `(${dv(v)})` : dv(v)), is = (v: number) => (near(v) ? '≈' : '='), abc = { k: 'a, b, c', s: `a = ${dv(a)},  b = ${dv(b)},  c = ${dv(c)}` }, delta = { k: 'Δ = b² − 4ac', s: `Δ = ${dv(b * b)} − ${br(t)} = ${dv(D)}` }, say = { q: sayEq(a, b, c), ans: '' };
    if (D < 0) return { q: eqText(a, b, c), steps: [abc, delta, { k: 'Δ < 0', s: 'no square root' }], ans: 'no answer', say: { ...say, ans: 'there is no answer' } };
    if (!D) return { q: eqText(a, b, c), steps: [abc, delta, { k: 'x = −b / 2a', s: `x = ${dv(-b)} / ${br(2 * a)}` }], ans: `x ${is(r[0])} ${dv(r[0])}`, say: { ...say, ans: `x is ${sn2(r[0])}, only` } };
    return { q: eqText(a, b, c), steps: [abc, delta, { k: '√Δ', s: `√${dv(D)} ${is(s)} ${dv(s)}` }, { k: 'x = (−b ± √Δ) / 2a', s: `x = (${dv(-b)} ± ${dv(s)}) / ${br(2 * a)}` }], ans: `x ${is(r[1])} ${dv(r[1])}  or  x ${is(r[0])} ${dv(r[0])}`, say: { ...say, ans: `x is ${near(r[1]) ? 'about ' : ''}${sn2(r[1])}, or x is ${near(r[0]) ? 'about ' : ''}${sn2(r[0])}` } };
  }
  if (e.k === 0) return { q: `x² = ${-c}`, steps: [{ k: `Squared, it makes ${-c}`, s: `${p} · ${p} = ${-c},  (−${p}) · (−${p}) = ${-c}` }, { k: 'The square root', s: `x = ±√${-c} = ±${p}` }], ans: `x = ${p}  or  x = −${p}`, say: { q: `x squared equals ${-c}`, ans: `x is ${p}, or x is minus ${p}` } };
  if (e.k === 1) return { q: eqText(1, b, c), steps: [{ k: 'Two numbers', s: `${par(p)} + ${q} = ${fv(p + q)},  ${par(p)} · ${q} = ${fv(p * q)}` }, { k: 'As a product', s: `(${xm(r[0])})(${xm(r[1])}) = 0` }, { k: 'A factor is 0', s: `${xm(r[0])} = 0  or  ${xm(r[1])} = 0` }], ans: `x = ${fv(r[0])}  or  x = ${fv(r[1])}`, say: { q: sayEq(1, b, c), ans: `x is ${sn(r[0])}, or x is ${sn(r[1])}` } };
  if (e.k === 2) return { q: eqText(1, b, 0), steps: [{ k: 'x in both', s: `x(${xm(p)}) = 0` }, { k: 'A factor is 0', s: `x = 0  or  ${xm(p)} = 0` }], ans: `x = 0  or  x = ${fv(p)}`, say: { q: sayEq(1, b, 0), ans: `x is 0, or x is ${sn(p)}` } };
  if (e.k === 3) {
    const D = b * b - 4 * e.a * c, s = Math.sqrt(D);
    return { q: eqText(e.a, b, c), steps: [{ k: 'a, b, c', s: `a = ${e.a},  b = ${fv(b)},  c = ${c}` }, { k: 'Δ = b² − 4ac', s: `Δ = ${b * b} − ${par(4 * e.a * c)} = ${D}` }, { k: '√Δ', s: `√${D} = ${s}` }, { k: 'x = (−b ± √Δ) / 2a', s: `x = (${fv(-b)} ± ${s}) / ${2 * e.a}` }], ans: `x = ${fv(r[1])}  or  x = ${fv(r[0])}`, say: { q: sayEq(e.a, b, c), ans: `x is ${fv(r[1]).replace('/', ' over ')}, or x is ${fv(r[0]).replace('/', ' over ')}` } };
  }
  return { q: eqText(1, b, c), steps: [{ k: 'A square', s: `(${xm(p)})² = 0` }, { k: 'Δ = 0', s: `one answer: x = ${fv(p)}` }, { k: `Lifted by ${e.up}`, s: `${eqText(1, b, c + e.up)}:  Δ = ${b * b - 4 * (c + e.up)} < 0` }], ans: `x = ${fv(p)};  lifted: no answer`, say: { q: sayEq(1, b, c), ans: `x is ${sn(p)}, only` } };
}
export const QD_REST: string[][] = [['g', 'r'], ['g', 'r'], ['g', 'r'], ['g', 'r'], ['g', 'r', 'u'], ['g', 'r']];

// (it. 1065, Julian: "zoom in and out on the graphs, as on Slope & Lines") the window can be zoomed: the keys + / − / ↺ in its corner, two
// fingers pinching, a trackpad's pinch (ctrl + wheel); zoomed in, a finger or the mouse moves it. Explaining, it glides in on the answers as
// they are dropped (`zf`) and back out (`zb`)
const ZK = 'grid place-items-center h-8 w-8 rounded-full border border-[#3b6a8a] text-[#e0f2fe] font-black text-[1.05rem] leading-none cursor-pointer bg-[radial-gradient(circle_at_38%_30%,#4f8db5_0%,#2b5e80_48%,#183a52_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_3px_0_#0f2536,0_5px_6px_rgba(0,0,0,.45)] active:translate-y-[2px] active:shadow-[inset_0_2px_4px_rgba(0,0,0,.45),0_1px_0_#0f2536] transition-[transform,box-shadow] duration-100';
export function ParaFig({ e, p, w, h, x, ball = true, zk = true }: { e: QdEx; p: Record<string, number>; w: number; h: number; x: number; ball?: boolean; zk?: boolean }): ReactElement {
  const G = ease(cl(p.g ?? 0)), R = cl(p.r ?? 0), U = ease(cl(p.u ?? 0)), up = e.up * U, r = e.roots, vx = -e.b / (2 * e.a);
  const [zm, setZm] = useState({ z: 1, dx: 0, dy: 0 });
  useEffect(() => { setZm({ z: 1, dx: 0, dy: 0 }); }, [e]);
  // (the whole window: the answers and the bottom of the curve with room round them, 0 always in it)
  const xs = [...r, vx, 0], lo0 = Math.floor(Math.min(...xs) - 2), hi0 = Math.ceil(Math.max(...xs) + 2);
  const vy = fAt(e, vx), ends = Math.max(fAt(e, lo0), fAt(e, hi0)), ylo0 = Math.min(-1, e.a < 0 ? Math.min(vy - 3, Math.min(fAt(e, lo0), fAt(e, hi0)) * 0.75) : vy - 1), yhi0 = e.a < 0 ? Math.max(3, vy + 2) : Math.max(ends, vy + 3, 3, (e.up ? e.up + 2 : 0)) * (r.length ? 0.75 : 1);
  const fsz = Math.max(11, Math.min(17 * remK(), h * 0.05)), padL = fsz * 1.6, padB = fsz * 1.8, PW = w - padL - 10, PH = h - padB - 8;
  // (the answers seen close: the window round them, the same shape as the picture)
  const mid = r.length ? r : [vx], fx0 = Math.min(...mid) - 1.4, fx1 = Math.max(...mid) + 1.4, fyr = ((fx1 - fx0) * PH) / PW;
  const F = ease(cl(p.zf ?? 0)) * (1 - ease(cl(p.zb ?? 0)));
  const mixv = (a0: number, a1: number) => a0 + (a1 - a0) * F;
  let lo = mixv(lo0, fx0), hi = mixv(hi0, fx1), ylo = mixv(ylo0, -fyr * 0.4), yhi = mixv(yhi0, fyr * 0.6);
  // (zoomed about the answers on the axis: they stay where they are while all round them grows)
  { const px = (Math.min(...mid) + Math.max(...mid)) / 2, py = 0, cx = px + ((lo + hi) / 2 - px) / zm.z + zm.dx, cy = py + ((ylo + yhi) / 2 - py) / zm.z + zm.dy, hw = (hi - lo) / 2 / zm.z, hh = (yhi - ylo) / 2 / zm.z; lo = cx - hw; hi = cx + hw; ylo = cy - hh; yhi = cy + hh; }
  const sx = PW / (hi - lo), sy = PH / (yhi - ylo), X = (v: number) => padL + (v - lo) * sx, Y = (v: number) => 8 + (yhi - v) * sy;
  const pts: string[] = []; const n = 160, gEnd = lo + (hi - lo) * G;
  for (let i = 0; i <= n; i++) { const xv = lo + ((hi - lo) * i) / n; if (xv > gEnd + 1e-9) break; const yv = fAt(e, xv, up); if (yv <= yhi + (yhi - ylo)) pts.push(`${X(xv).toFixed(1)},${Y(Math.max(ylo - (yhi - ylo), yv)).toFixed(1)}`); }
  // (the numbers on the axis: every ½, 1, 2 or 5 — as close as the room allows)
  const step = [0.5, 1, 2, 5, 10].find(st => st * sx >= fsz * (st < 1 ? 3.6 : 2.3)) ?? 10;
  const ticks = Array.from({ length: Math.floor(hi / step) - Math.ceil(lo / step) + 1 }, (_, i) => (Math.ceil(lo / step) + i) * step), yv = fAt(e, x, up), on = Math.abs(yv) < 1e-9;
  const col = QD_COL[e.k], Y0 = Math.max(8, Math.min(8 + PH, Y(0)));
  // (the hand's own that never meets the axis: the words inside the curve, where it is already wider than they are; no such place: fewer words)
  const no = ['no answer: it never meets the axis', 'no answer'].map(t => { const half = (t.length * 0.3 * fsz * 1.05 + fsz) / sx, y = Y(vy + e.a * half * half); return { t, half: half * sx, y: e.a > 0 ? y - fsz * 0.5 : y + fsz * 1.2 }; }).find((q, i) => i || (q.y > fsz * 1.4 && q.y < PH && X(vx) - q.half > padL && X(vx) + q.half < padL + PW - 34))!;
  // (an answer's words beside it, where the curve is not — opened up, between the two, one higher when they have little room there; opened down, outside)
  const apart = r.length > 1 ? X(r[1]) - X(r[0]) : 0, side = (i: number): number => (r.length < 2 ? 0 : e.a < 0 ? (i ? 1 : -1) : apart > fsz * 5.4 ? (i ? -1 : 1) : 0);
  // the hands: two fingers pinch, one drags (zoomed in); a trackpad's pinch
  const box = useRef<HTMLDivElement>(null), live = useRef({ zm, sx, sy });
  live.current = { zm, sx, sy };
  useEffect(() => {
    const el = box.current; if (!el) return;
    const P = new Map<number, [number, number]>(); let d0 = 0, z0 = 1, last: [number, number] | null = null;
    const zoomAt = (k: number) => setZm(o => { const z = Math.max(1, Math.min(6, o.z * k)); return z === 1 ? { z: 1, dx: 0, dy: 0 } : { ...o, z }; });
    const wheel = (ev: WheelEvent) => { if (!ev.ctrlKey) return; ev.preventDefault(); zoomAt(Math.exp(-ev.deltaY * 0.01)); };
    const down = (ev: PointerEvent) => { if ((ev.target as HTMLElement).closest('[data-qd-zk]')) return; P.set(ev.pointerId, [ev.clientX, ev.clientY]); last = [ev.clientX, ev.clientY]; if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = live.current.zm.z; } };
    const move = (ev: PointerEvent) => {
      if (!P.has(ev.pointerId)) return; P.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (P.size === 2 && d0) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); setZm(o => { const z = Math.max(1, Math.min(6, (z0 * d) / d0)); return z === 1 ? { z: 1, dx: 0, dy: 0 } : { ...o, z }; }); return; }
      if (P.size === 1 && last && live.current.zm.z > 1) { const ddx = ev.clientX - last[0], ddy = ev.clientY - last[1]; last = [ev.clientX, ev.clientY]; setZm(o => ({ ...o, dx: o.dx - ddx / live.current.sx, dy: o.dy + ddy / live.current.sy })); }
    };
    const up2 = (ev: PointerEvent) => { P.delete(ev.pointerId); if (P.size < 2) d0 = 0; last = P.size === 1 ? [...P.values()][0] : null; };
    el.addEventListener('wheel', wheel, { passive: false }); el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up2); el.addEventListener('pointercancel', up2);
    return () => { el.removeEventListener('wheel', wheel); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up2); el.removeEventListener('pointercancel', up2); };
  }, []);
  const k = (f: number) => setZm(o => { const z = Math.max(1, Math.min(6, o.z * f)); return z === 1 ? { z: 1, dx: 0, dy: 0 } : { ...o, z }; });
  return (
    <div ref={box} className="relative select-none" style={{ width: w, height: h, touchAction: zm.z > 1 ? 'none' : 'pan-y' }}>
    <svg data-qd-fig viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-hidden" role="img" aria-label="the curve and where it meets the x axis">
      <defs><clipPath id={`qdc${e.k}`}><rect x={padL - 2} y={2} width={PW + 12} height={PH + 8} /></clipPath></defs>
      {/* the axes (kept at the window's edge when 0 is out of it) */}
      <line x1={X(lo)} x2={X(hi)} y1={Y0} y2={Y0} stroke="#94a3b8" strokeWidth={1.5} />
      {X(0) >= padL && X(0) <= padL + PW && <line x1={X(0)} x2={X(0)} y1={Y(yhi)} y2={Y(ylo)} stroke="#475569" strokeWidth={1.5} />}
      {ticks.map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={Y0 - 4} y2={Y0 + 4} stroke="#94a3b8" strokeWidth={t ? 1.2 : 2} />{<text x={X(t)} y={Y0 + fsz * 1.35} textAnchor="middle" fontSize={fsz * 0.85} fill="#94a3b8" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 700 }}>{fv(t)}</text>}</g>)}
      <text x={X(hi) - 4} y={Y0 - 8} textAnchor="end" fontSize={fsz} fill="#cbd5e1" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic' }}>x</text>
      {/* the curve */}
      <g clipPath={`url(#qdc${e.k})`}>
      {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 2.5px ${col})` }} />}
      {/* the answers: dropped onto the axis, one after the other (gone again when lifted clear) */}
      {r.map((v, i) => { const t = cl(R * r.length - i), o = ease(t) * (1 - U); if (o <= 0.01) return null; const yy = Y(0) - (1 - ease(t)) * fsz * 3, close = r.length > 1 && Math.abs(X(r[1]) - X(r[0])) < fsz * 5, ly = yy - fsz * (i === 1 && (close || (side(1) < 0 && apart < fsz * 10.2)) ? 2.3 : 1.05);
        return <g key={i} opacity={o}><GraphPoint x={X(v)} y={yy} r={fsz * 0.3} c="#ffd23f" beat={t >= 1} /><text x={X(v) + side(i) * fsz * 0.8} y={ly} textAnchor={side(i) > 0 ? 'start' : side(i) < 0 ? 'end' : 'middle'} fontSize={fsz * 1.05} fontWeight={900} fill="#fde68a" style={{ fontFamily: 'Inter, system-ui, sans-serif', paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 3 }}>x {e.k === 5 && near(v) ? '≈' : '='} {e.k === 5 ? dv(v) : fv(v)}</text></g>; })}
      {(U > 0.5 || (!r.length && R > 0)) && <text x={X(vx)} y={r.length ? Y(fAt(e, vx, up)) - fsz * 1.2 : no.y} textAnchor="middle" fontSize={fsz * 1.05} fontWeight={900} fill="#fca5a5" opacity={r.length ? cl((U - 0.5) / 0.5) : R} style={{ fontFamily: 'Inter, system-ui, sans-serif', paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 3 }}>{r.length ? 'no answer: it never meets the axis' : no.t}</text>}
      {/* the x tried: a ball on the curve, its height dropped to the axis */}
      {ball && G >= 1 && <g>
        <line x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(yv)} stroke="#e2e8f0" strokeWidth={1.4} strokeDasharray="4 4" opacity={0.7} />
        <circle cx={X(x)} cy={Y(yv)} r={fsz * 0.38} fill={on ? '#4ade80' : '#f8fafc'} stroke="#0b0f14" strokeWidth={2} />
      </g>}
      </g>
    </svg>
    {zk && <div data-qd-zk className="absolute top-1 right-1 flex flex-col gap-1.5"><button type="button" aria-label="Zoom in" className={ZK} onClick={() => k(1.5)}>+</button><button type="button" aria-label="Zoom out" className={ZK} onClick={() => k(1 / 1.5)}>−</button>{zm.z > 1 && <button type="button" aria-label="The whole curve" className={`${ZK} text-[0.85rem]`} onClick={() => setZm({ z: 1, dx: 0, dy: 0 })}>↺</button>}</div>}
    </div>
  );
}
