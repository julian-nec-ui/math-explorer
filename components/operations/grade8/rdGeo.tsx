"use client";

// (it. 1068, Julian: "grade 8, Algebra — the radicals; colours a little duller, metallic, harmonious") Square roots, on areas: the root of a
// number is the side of a square with that area. Seven cases on the card carousel — a square of tiles; a square cut into smaller ones
// (√12 = 2√3); the reverse, to compare; like roots counted as chips; times (a rectangle cut into equal squares) and divided by (how many
// fit); no root on the bottom; and its other half. Every figure follows the story's parts (`p`, 0 … 1), as FracFig / TileFig
import { remK } from '../../math/remK';
import { type ReactElement, type ReactNode } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { LtT } from './ltGeo';

export const RD_TABS = ['Side of a square', 'Take it out', 'Put it in', 'Like roots', 'Times, divided', 'No root below', 'The other half'] as const;
/** steel, sage, bronze, pewter, teal, dusty rose, copper */
export const RD_COL = ['#86a3c3', '#8fb09a', '#c2a679', '#a59cc4', '#7fb0b0', '#c096a6', '#c4957a'];
const GOLD = '#d9c08a';
/** k: the case; a, b, c, d: its numbers; v: its second way (like roots: take out first; divided by) */
export type RdEx = { k: number; a: number; b: number; c: number; d: number; v: number };
const FREE = [2, 3, 5, 6, 7];
export const makeRd = (g: Rng, k: number, v = 0, lv = 1): RdEx => {
  const hi = lv >= 2 ? 1 : 0, e = (a: number, b: number, c = 0, d = 0, w = 0): RdEx => ({ k, a, b, c, d, v: w });
  if (k === 0) { const a = g.int(lv ? 3 : 2, 9); return e(a, a * a + g.int(1, 2 * a)); }
  if (k === 1) return e(g.int(2, 4 + hi), g.pick(FREE));
  // (two areas not the same, not too far apart: both squares stay big)
  if (k === 2) { for (;;) { const a = g.int(2, 4 + hi), c = g.int(2, 4 + hi), b = g.pick(FREE), d = g.pick(FREE), r = (a * a * b) / (c * c * d); if (a !== c && b !== d && r !== 1 && r > 0.4 && r < 2.5) return e(a, b, c, d); } }
  if (k === 3) { const a = g.int(2, 4 + hi); let c = g.int(2, 4 + hi); if (c === a) c = a === 2 ? 3 : a - 1; return e(a, g.pick(FREE), c, 0, v); }
  if (k === 4) { if (v) return e(g.int(3, 5 + hi), g.pick(FREE), 0, 0, 1); const a = g.int(1, 2 + hi); return e(a, g.pick(FREE), g.int(a + 1, 4), 0, 0); }
  if (k === 5) return e(g.int(2, 6 + hi), g.pick(FREE));
  return e(g.pick([3, 5, 6, 7]), 0);
};
// (every case has its own draw: the second way of one does not change the others)
export const rdExamples = (seed: number, v: number[] = []): RdEx[] => RD_TABS.map((_, k) => makeRd(rngOf(Math.max(1, Math.round(seed)) * 7681 + 5 + k * 97), k, v[k] ?? 0));

// ——— the words ———
export type RSeg = [string, string] | string;
const co = (n: number, b: number) => (n === 1 ? `√${b}` : `${n}√${b}`);
export type RdText = { q: RSeg[]; steps: { k: string; s: RSeg[] }[]; ans: RSeg[]; full: RSeg[]; more?: { k: string; s: RSeg[] }; say: { q: string; ans: string } };
export function rdText(e: RdEx): RdText {
  const { a, b, c, d } = e, root = (n: number) => `the square root of ${n}`;
  const eq = (q: RSeg[], ans: RSeg[]): RSeg[] => [...q, '=', ...ans];
  switch (e.k) {
    case 0: { const n = a * a, sq = b === n; return { q: [`√${n}`], steps: [{ k: 'A number, times itself', s: [`${a} · ${a} = ${n}`] }], ans: [`${a}`], full: [`√${n} = ${a}`], ...(sq ? {} : { more: { k: `And √${b}`, s: [`${a} < √${b} < ${a + 1}`] } }), say: { q: root(n), ans: `${a}` } }; }
    case 1: { const n = a * a * b; return { q: [`√${n}`], steps: [{ k: 'A square number in it', s: [`√(${a * a} · ${b})`] }, { k: 'Two roots', s: [`√${a * a} · √${b}`] }], ans: [co(a, b)], full: [`√${n} = ${co(a, b)}`], say: { q: root(n), ans: `${a} root ${b}` } }; }
    case 2: { const A = a * a * b, C = c * c * d, s = A > C ? '>' : '<'; return { q: [`${co(a, b)} ? ${co(c, d)}`], steps: [{ k: `Put ${a} in`, s: [`√(${a * a} · ${b}) = √${A}`] }, { k: `Put ${c} in`, s: [`√(${c * c} · ${d}) = √${C}`] }], ans: [`√${A} ${s} √${C}`], full: [`${co(a, b)} ${s} ${co(c, d)}`], say: { q: `${a} root ${b} or ${c} root ${d}`, ans: A > C ? `${a} root ${b} is bigger` : `${c} root ${d} is bigger` } }; }
    case 3: { const s = { k: 'The same root', s: [`(${a} + ${c})√${b}`] }; return { q: e.v ? [`√${a * a * b} + √${c * c * b}`] : [`${co(a, b)} + ${co(c, b)}`], steps: e.v ? [{ k: 'Take out first', s: [`${co(a, b)} + ${co(c, b)}`] }, s] : [s], ans: [co(a + c, b)], full: eq(e.v ? [`√${a * a * b} + √${c * c * b}`] : [`${co(a, b)} + ${co(c, b)}`], [co(a + c, b)]), more: { k: 'Not alike', s: [`√${b} + √${b === 2 ? 3 : 2}`, 'stays as it is'] }, say: { q: e.v ? `${root(a * a * b)}, plus ${root(c * c * b)}` : `${a} root ${b}, plus ${c} root ${b}`, ans: `${a + c} root ${b}` } }; }
    case 4: {
      if (e.v) { const n = a * a * b; return { q: [`√${n} ÷ √${b}`], steps: [{ k: 'One root', s: [`√(${n} ÷ ${b})`] }, { k: 'A square number', s: [`√${a * a}`] }], ans: [`${a}`], full: [`√${n} ÷ √${b} = ${a}`], say: { q: `${root(n)}, divided by ${root(b)}`, ans: `${a}` } }; }
      const p = a * a * b, r = c * c * b, n = a * c * b; return { q: [`√${p} · √${r}`], steps: [{ k: 'One root', s: [`√(${p} · ${r})`] }, { k: 'A square number', s: [`√${p * r}`] }], ans: [`${n}`], full: [`√${p} · √${r} = ${n}`], say: { q: `${root(p)}, times ${root(r)}`, ans: `${n}` } };
    }
    case 5: { const t = a * b, q: RSeg[] = [[`${t}`, `√${b}`]]; return { q, steps: [{ k: `Times √${b}, top and bottom`, s: [[`${t} · √${b}`, `√${b} · √${b}`]] }, { k: 'The root is gone', s: [[`${t}√${b}`, `${b}`]] }], ans: [co(a, b)], full: eq(q, [co(a, b)]), say: { q: `${t} over ${root(b)}`, ans: `${a} root ${b}` } }; }
    default: { const q: RSeg[] = [['1', `√${a} − 1`]], ans: RSeg[] = a === 2 ? ['√2 + 1'] : [[`√${a} + 1`, `${a - 1}`]]; return { q, steps: [{ k: `Times (√${a} + 1)`, s: [[`√${a} + 1`, `(√${a} − 1)(√${a} + 1)`]] }, { k: 'Two squares', s: [[`√${a} + 1`, `${a} − 1`]] }], ans, full: eq(q, ans), say: { q: `1 over, root ${a} minus 1`, ans: a === 2 ? 'root 2 plus 1' : `root ${a} plus 1, over ${a - 1}` } }; }
  }
}
/** both sides as decimals, for the check */
export function rdCheck(e: RdEx): { k: string; s: string; say: string } {
  const { a, b, c, d } = e, f = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? `${Math.round(v)}` : v.toFixed(2)), R = Math.sqrt;
  const two = (x: string, v: number, y: string, w: number) => ({ k: 'Check', s: `${x} ≈ ${f(v)}, ${y} ≈ ${f(w)}`, say: `about ${f(v)}, and about ${f(w)}` });
  switch (e.k) {
    case 0: return { k: 'Check', s: `√${b} ≈ ${f(R(b))}`, say: `about ${f(R(b))}` };
    case 1: return two(`√${a * a * b}`, R(a * a * b), co(a, b), a * R(b));
    case 2: return two(co(a, b), a * R(b), co(c, d), c * R(d));
    case 3: return { k: 'Check', s: `${f(a * R(b))} + ${f(c * R(b))} ≈ ${f((a + c) * R(b))}`, say: `about ${f((a + c) * R(b))}` };
    case 4: { const x = e.v ? R(a * a * b) : a * R(b), y = e.v ? R(b) : c * R(b); return { k: 'Check', s: `${f(x)} ${e.v ? '÷' : '·'} ${f(y)} ≈ ${e.v ? a : a * b * c}`, say: `about ${e.v ? a : a * b * c}` }; }
    case 5: return { k: 'Check', s: `${a * b} ÷ ${f(R(b))} ≈ ${f(a * R(b))}`, say: `about ${f(a * R(b))}` };
    default: return { k: 'Check', s: `1 ÷ ${f(R(a) - 1)} ≈ ${f(1 / (R(a) - 1))}`, say: `about ${f(1 / (R(a) - 1))}` };
  }
}
// a line: words and fractions, every root with its bar over all that is under it (LtT)
export function RdSeg({ s }: { s: RSeg[] }): ReactElement {
  return <span className="inline-flex items-center gap-[0.35em] whitespace-nowrap align-middle">{s.map((g, i): ReactNode => typeof g !== 'string'
    ? <span key={i} data-wand-unit className="inline-flex flex-col items-center leading-none text-[0.9em] my-[0.22em]"><span className="border-b-2 border-current px-[0.25em] pb-[4px] text-slate-300"><LtT s={g[0]} /></span><span className="px-[0.25em] pt-[5px]"><LtT s={g[1]} /></span></span>
    : /^[+−·÷=]$/.test(g) ? <span key={i} data-wand-op className="text-slate-400">{g}</span> : /^[a-z ]+$/.test(g) ? <span key={i} className="text-slate-300">{g}</span> : <span key={i}><LtT s={g} /></span>)}</span>;
}
/** the parts of a case, in their order (one run at rest, as the story does) */
export const rdKeys = (e: RdEx): string[] => (e.k === 0 ? (e.b === e.a * e.a ? ['g', 's'] : ['g', 's', 'b']) : e.k === 1 ? ['g', 's', 'r'] : e.k === 2 ? ['g', 'h', 'w'] : e.k === 3 ? (e.v ? ['t', 'g', 'n'] : ['g', 'n']) : e.k === 4 ? ['g', 'n'] : ['k', 'm', 'r']);

// ——— the drawing ———
const cl = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/** two colours mixed (t of the second) — worked out here, so a PDF's picture has it too */
const mix = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
const INK = '#0d131b', FONT = 'Inter, system-ui, sans-serif';

// a word of the figure, its root drawn (hook, climb, a bar over all that is under it): every character has its own place, so the bar fits
const CW = (ch: string) => (/\d/.test(ch) ? 0.62 : /[()]/.test(ch) ? 0.36 : ch === ' ' ? 0.24 : ch === '.' || ch === '·' ? 0.32 : ch === '²' ? 0.4 : 0.64);
type Pt = { rad: boolean; s: string };
const split = (s: string): Pt[] => { const out: Pt[] = []; let r = s; for (let m = r.match(/√(\([^()]*\)|\d+)/); m && m.index !== undefined; m = r.match(/√(\([^()]*\)|\d+)/)) { if (m.index) out.push({ rad: false, s: r.slice(0, m.index) }); out.push({ rad: true, s: m[1].startsWith('(') ? m[1].slice(1, -1) : m[1] }); r = r.slice(m.index + m[0].length); } if (r) out.push({ rad: false, s: r }); return out; };
const plain = (s: string) => [...s].reduce((w, ch) => w + CW(ch), 0);
export const tw = (s: string): number => split(s).reduce((w, q) => w + plain(q.s) + (q.rad ? 0.72 : 0), 0);
export function SvT({ s, x, y, fs, c = '#eef2f7', o = 1, halo = false }: { s: string; x: number; y: number; fs: number; c?: string; o?: number; halo?: boolean }): ReactElement | null {
  if (o <= 0.01) return null;
  let q = x - (tw(s) * fs) / 2;
  const els: ReactElement[] = [];
  const put = (t: string, k: string) => { [...t].forEach((ch, i) => { const w = CW(ch) * fs; if (ch !== ' ') els.push(<text key={`${k}-${i}`} x={(q + w / 2).toFixed(1)} y={(y + fs * 0.36).toFixed(1)} textAnchor="middle" fontSize={fs.toFixed(1)} fontWeight={800} fill={c} style={{ fontFamily: FONT, ...(halo ? { paintOrder: 'stroke', stroke: INK, strokeWidth: 3 } : {}) }}>{ch}</text>); q += w; }); };
  split(s).forEach((g, i) => {
    if (!g.rad) { put(g.s, `p${i}`); return; }
    const x0 = q, inW = plain(g.s) * fs, P = (u: number, v: number) => `${(x0 + u * fs).toFixed(1)} ${(y + v * fs).toFixed(1)}`, d = `M${P(0.04, 0.06)} L${P(0.15, -0.03)} L${P(0.31, 0.42)} L${P(0.54, -0.54)} L${(x0 + 0.68 * fs + inW).toFixed(1)} ${(y - 0.54 * fs).toFixed(1)}`;
    if (halo) els.push(<path key={`h${i}`} d={d} fill="none" stroke={INK} strokeWidth={fs * 0.09 + 3} strokeLinejoin="round" strokeLinecap="round" />);
    els.push(<path key={`r${i}`} d={d} fill="none" stroke={c} strokeWidth={Math.max(1.3, fs * 0.09)} strokeLinejoin="round" strokeLinecap="round" />);
    q += 0.62 * fs; put(g.s, `r${i}`); q += 0.1 * fs;
  });
  return <g opacity={o}>{els}</g>;
}
// a metal plate: a soft shadow, the body, its upper half a little lighter, a thin lit edge on top and a dark one below
function Metal({ x, y, w, h, c, r = 4, o = 1, lit = 0, sh = true }: { x: number; y: number; w: number; h: number; c: string; r?: number; o?: number; lit?: number; sh?: boolean }): ReactElement | null {
  if (o <= 0.01 || w <= 0.5 || h <= 0.5) return null;
  const R = Math.min(r, w / 3, h / 3), body = mix(mix(c, INK, 0.45), c, lit * 0.45), n = (v: number) => v.toFixed(1);
  return (
    <g opacity={o}>
      {sh && <rect x={n(x)} y={n(y + 3)} width={n(w)} height={n(h)} rx={n(R)} fill="#000" opacity={0.35} />}
      <rect x={n(x)} y={n(y)} width={n(w)} height={n(h)} rx={n(R)} fill={body} stroke={mix(c, '#ffffff', 0.12 + lit * 0.3)} strokeWidth={w < 16 ? 0.8 : 1.3} />
      {(h > 44 ? [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84] : [0.46]).map((v, i, A) => <rect key={i} x={n(x + 1)} y={n(y + 1)} width={n(w - 2)} height={n((h - 2) * v)} rx={n(R * 0.8)} fill="#ffffff" opacity={A.length > 1 ? 0.024 : 0.1} />)}
      {h > 14 && <line x1={n(x + R)} x2={n(x + w - R)} y1={n(y + 1.6)} y2={n(y + 1.6)} stroke="#ffffff" strokeWidth={1} opacity={0.3} />}
      {h > 14 && <line x1={n(x + R)} x2={n(x + w - R)} y1={n(y + h - 1.6)} y2={n(y + h - 1.6)} stroke="#000000" strokeWidth={1.4} opacity={0.3} />}
    </g>
  );
}
// a measure: a thin line with its two ends, its word beside it (over / under a level one, left of an upright one)
function Dim({ a, b, at, s, fs, side, c = '#cbd5e1', o = 1 }: { a: number; b: number; at: number; s: string; fs: number; side: 'top' | 'bottom' | 'left'; c?: string; o?: number }): ReactElement | null {
  if (o <= 0.01) return null;
  const up = side === 'left', k = 4, mid = (a + b) / 2, L = (x1: number, y1: number, x2: number, y2: number) => `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  return (
    <g opacity={o}>
      <path d={up ? L(at, a, at, b) + L(at - k, a, at + k, a) + L(at - k, b, at + k, b) : L(a, at, b, at) + L(a, at - k, a, at + k) + L(b, at - k, b, at + k)} stroke={c} strokeWidth={1.4} opacity={0.75} fill="none" strokeLinecap="round" />
      {up ? <SvT s={s} x={at - 7 - (tw(s) * fs) / 2} y={mid} fs={fs} c={c} /> : <SvT s={s} x={mid} y={side === 'top' ? at - fs * 0.86 : at + Math.max(fs * 0.95, fs * 0.5 + 6)} fs={fs} c={c} />}
    </g>
  );
}

// (`p.q`: a question's picture — no room kept for what comes later under it)
export function RdFig({ e, p, w, h }: { e: RdEx; p: Record<string, number>; w: number; h: number }): ReactElement {
  const E = (k: string) => ease(cl(p[k] ?? 0)), fs = Math.max(13, Math.min(26 * remK(), Math.min(w * 0.05, h * 0.075))), c = RD_COL[e.k];
  const body = e.k === 0 ? tiles(e, p, w, h, fs, c) : e.k === 1 ? cut(e, E, p, w, h, fs, c) : e.k === 2 ? compare(e, E, w, h, fs, c) : e.k === 3 ? chips(e, p, E, w, h, fs, c) : e.k === 4 ? (e.v ? fits(e, p, w, h, fs, c) : rect(e, E, p, w, h, fs, c)) : bottoms(e, E, p, w, h, c);
  return <svg data-rd-fig viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-visible" role="img" aria-label="square roots">{body}</svg>;
}
// 0 · a × a unit tiles, row by row; the side; then the tiles past the square, not enough for the next one
function tiles(e: RdEx, p: Record<string, number>, w: number, h: number, fs: number, c: string): ReactNode {
  const { a, b } = e, n = a * a, more = b - n, top = fs * 2.1, bot = fs * 2, u = Math.min((w - fs * 4.4) / (a + 1), (h - top - bot) / (a + 1)), G = (a + 1) * u, x0 = (w - G) / 2 + fs * 0.7, y0 = top + (h - top - bot - G) / 2;
  const g = cl(p.g ?? 0), s = ease(cl(p.s ?? 0)), q = cl(p.b ?? 0), gap = Math.max(1, u * 0.06);
  const ring: [number, number][] = [...Array.from({ length: a }, (_, i): [number, number] => [i, a]), ...Array.from({ length: a + 1 }, (_, i): [number, number] => [a, i])];
  return <>
    {more > 0 && q > 0 && ring.map(([r, k], i) => <rect key={`o${i}`} x={(x0 + k * u + gap).toFixed(1)} y={(y0 + r * u + gap).toFixed(1)} width={(u - 2 * gap).toFixed(1)} height={(u - 2 * gap).toFixed(1)} rx={3} fill="none" stroke="#64748b" strokeWidth={1.1} strokeDasharray="3 3" opacity={cl(q * 3) * 0.7} />)}
    {Array.from({ length: n }, (_, i) => { const r = Math.floor(i / a), k = i % a, o = cl((g * (n + a) - i) / a), z = 0.6 + 0.4 * o; return <Metal key={i} x={x0 + k * u + gap / 2 + (u * (1 - z)) / 2} y={y0 + r * u + gap / 2 + (u * (1 - z)) / 2} w={(u - gap) * z} h={(u - gap) * z} c={c} o={o} sh={u > 20} />; })}
    {ring.slice(0, more).map(([r, k], i) => { const o = cl((q * (more + 2) - i) / 2); return <Metal key={`m${i}`} x={x0 + k * u + gap / 2 + (1 - o) * u} y={y0 + r * u + gap / 2} w={u - gap} h={u - gap} c={GOLD} o={o} sh={u > 20} />; })}
    <Dim a={x0} b={x0 + a * u} at={y0 - fs * 0.5} s={`${a}`} fs={fs} side="top" c="#e2e8f0" o={s} />
    <Dim a={y0} b={y0 + a * u} at={x0 - fs * 0.5} s={`${a}`} fs={fs} side="left" c="#e2e8f0" o={s} />
    <SvT s={`√${n} = ${a}`} x={x0 + G / 2} y={y0 + G + fs * 1.1} fs={fs} c={mix(c, '#ffffff', 0.45)} o={s * (1 - cl(q * 4))} />
    {more > 0 && <SvT s={`${a} < √${b} < ${a + 1}`} x={x0 + G / 2} y={y0 + G + fs * 1.1} fs={fs} c={GOLD} o={cl((q - 0.5) * 3)} />}
  </>;
}
// 1 · a square of area a²b, cut into a × a squares of area b: its side is a roots of b
function cut(e: RdEx, E: (k: string) => number, p: Record<string, number>, w: number, h: number, fs: number, c: string): ReactNode {
  const { a, b } = e, top = fs * 2.1, bot = fs * (p.q ? 0.8 : 4.1), S = Math.min(w - fs * 2, h - top - bot), x0 = (w - S) / 2, y0 = top + (h - top - bot - S) / 2, g = E('g'), s = E('s'), r = E('r'), C = S / a, gap = Math.max(2, S * 0.018) * g, small = Math.min(fs * 1.25, C * 0.42);
  return <>
    <Metal x={x0} y={y0} w={S} h={S} c={c} o={1 - cl(g * 4)} />
    {g > 0 && Array.from({ length: a * a }, (_, i) => <Metal key={i} x={x0 + (i % a) * C + gap / 2} y={y0 + Math.floor(i / a) * C + gap / 2} w={C - gap} h={C - gap} c={c} o={cl(g * 4)} />)}
    <SvT s={`${a * a * b}`} x={w / 2} y={y0 + S / 2} fs={Math.min(S * 0.2, fs * 2.4)} o={1 - cl(g * 2.5)} />
    {Array.from({ length: a * a }, (_, i) => <SvT key={`t${i}`} s={`${b}`} x={x0 + ((i % a) + 0.5) * C} y={y0 + (Math.floor(i / a) + 0.5) * C} fs={small} o={cl((g - 0.5) * 2.4)} />)}
    <Dim a={x0} b={x0 + S} at={y0 - fs * 0.5} s={`√${a * a * b}`} fs={fs} side="top" c="#e2e8f0" />
    {Array.from({ length: a }, (_, i) => <Dim key={`d${i}`} a={x0 + i * C + 2} b={x0 + (i + 1) * C - 2} at={y0 + S + fs * 0.55} s={`√${b}`} fs={Math.min(fs, C * 0.42)} side="bottom" c={mix(c, '#ffffff', 0.4)} o={cl(s * (a + 1) - i)} />)}
    <Dim a={x0} b={x0 + S} at={y0 + S + fs * 2.35} s={`${a}√${b}`} fs={fs * 1.1} side="bottom" c={GOLD} o={r} />
  </>;
}
// 2 · two squares, each of a × a small ones; closed up, their whole areas: the bigger area has the longer side
function compare(e: RdEx, E: (k: string) => number, w: number, h: number, fs: number, c: string): ReactNode {
  const { a, b, c: a2, d: b2 } = e, A = [a * a * b, a2 * a2 * b2], R = A.map(Math.sqrt), top = fs * 2.1 + 6, bot = fs * 2.2 + 6, mid = fs * 2.6, k = Math.min((w - mid - 24) / (R[0] + R[1]), (h - top - bot) / Math.max(...R)), W = k * (R[0] + R[1]) + mid, base = top + (h - top - bot + k * Math.max(...R)) / 2, win = A[0] > A[1] ? 0 : 1, z = E('w');
  const one = (i: number, x0: number, n: number, q: number, g: number, col: string) => {
    const S = R[i] * k, C = S / n, y0 = base - S, gap = Math.max(2, S * 0.02), lit = i === win ? z : 0;
    return <g key={i}>
      {i === win && z > 0 && <rect x={x0 - 5} y={y0 - 5} width={S + 10} height={S + 10} rx={9} fill="none" stroke={GOLD} strokeWidth={2.6} opacity={z} />}
      <Metal x={x0} y={y0} w={S} h={S} c={col} o={cl((g - 0.35) * 3)} lit={lit} />
      {g < 0.95 && Array.from({ length: n * n }, (_, j) => <Metal key={j} x={x0 + (j % n) * C + (gap * (1 - g)) / 2} y={y0 + Math.floor(j / n) * C + (gap * (1 - g)) / 2} w={C - gap * (1 - g)} h={C - gap * (1 - g)} c={col} o={1 - cl((g - 0.6) * 3)} />)}
      {g < 0.6 && Array.from({ length: n * n }, (_, j) => <SvT key={`t${j}`} s={`${q}`} x={x0 + ((j % n) + 0.5) * C} y={y0 + (Math.floor(j / n) + 0.5) * C} fs={Math.min(fs * 1.1, C * 0.46)} o={1 - cl(g * 2.5)} />)}
      <SvT s={`${A[i]}`} x={x0 + S / 2} y={y0 + S / 2} fs={Math.min(S * 0.26, fs * 2)} o={cl((g - 0.55) * 2.6)} />
      <Dim a={x0} b={x0 + S} at={y0 - fs * 0.55 - 6} s={`√${A[i]}`} fs={fs} side="top" c="#e2e8f0" o={cl((g - 0.55) * 2.6)} />
      <Dim a={x0} b={x0 + S} at={base + fs * 0.6 + 6} s={`${n}√${q}`} fs={fs} side="bottom" c={mix(col, '#ffffff', 0.4)} />
    </g>;
  };
  const x0 = (w - W) / 2, sx = x0 + R[0] * k + mid / 2, sy = base - (Math.min(...R) * k) / 2;
  return <>
    {one(0, x0, a, b, E('g'), c)}
    {one(1, x0 + R[0] * k + mid, a2, b2, E('h'), RD_COL[0])}
    <SvT s="?" x={sx} y={sy} fs={fs * 1.6} c="#94a3b8" o={1 - cl(z * 3)} />
    <SvT s={win ? '<' : '>'} x={sx} y={sy} fs={fs * 1.9} c={GOLD} o={cl((z - 0.4) * 2)} />
  </>;
}
// 3 · chips, each one √b: (taken out of the bigger roots first,) they slide together and are counted
function chips(e: RdEx, p: Record<string, number>, E: (k: string) => number, w: number, h: number, fs: number, c: string): ReactNode {
  const { a, b, c: a2 } = e, n = a + a2, CWd = 1.35, G = 0.2, step = CWd + G, plus = 1.5, L0 = n * step - G + plus, u = Math.min((w - 16) / L0, h / 4.6, 74 * remK()), H = 1.3 * u, y = h * 0.46, X0 = (w - L0 * u) / 2, X1 = (w - (n * step - G) * u) / 2;
  const t = e.v ? E('t') : 1, g = E('g'), num = cl(p.n ?? 0), wide = (m: number) => (m * step - G) * u, c2 = RD_COL[0];
  const start = (i: number) => X0 + (i * step + (i >= a ? plus : 0)) * u, end = (i: number) => X1 + i * step * u;
  return <>
    {e.v > 0 && t < 1 && [[0, a, a * a * b, c], [a, a2, a2 * a2 * b, c2]].map(([i, m, v, col]) => <g key={`w${i}`} opacity={1 - cl(t * 2.2)}><Metal x={start(i as number)} y={y - H / 2} w={wide(m as number)} h={H} c={col as string} r={8} /><SvT s={`√${v}`} x={start(i as number) + wide(m as number) / 2} y={y} fs={u * 0.62} /></g>)}
    {Array.from({ length: n }, (_, i) => { const x = start(i) + (end(i) - start(i)) * g, o = e.v ? cl((t - 0.25) * 2) : 1, cn = cl((num * n - i) / 0.9); return <g key={i} opacity={o}><Metal x={x} y={y - H / 2} w={CWd * u} h={H} c={i < a ? c : c2} r={8} lit={cn * 0.5} /><SvT s={`√${b}`} x={x + (CWd * u) / 2} y={y} fs={u * 0.56} />{cn > 0 && <SvT s={`${i + 1}`} x={x + (CWd * u) / 2} y={y + H / 2 + fs * 0.95} fs={fs * 0.9} c={GOLD} o={cn} />}</g>; })}
    <SvT s="+" x={X0 + (a * step - G + plus / 2 + G / 2) * u} y={y} fs={u * 0.9} c="#94a3b8" o={1 - cl(g * 2.5)} />
    <Dim a={X1} b={X1 + (n * step - G) * u} at={y - H / 2 - fs * 0.6} s={`${n}√${b}`} fs={fs * 1.3} side="top" c={GOLD} o={cl((num - 0.75) * 4)} />
  </>;
}
// 4 · times: a rectangle, its sides the two roots, is a whole number of equal squares: count their areas
function rect(e: RdEx, E: (k: string) => number, p: Record<string, number>, w: number, h: number, fs: number, c: string): ReactNode {
  const { a, b, c: m } = e, top = fs * 2.1, bot = fs * (p.q ? 0.8 : 2.2), left = fs * (tw(`√${a * a * b}`) + 1.2), C = Math.min((w - left - fs * 1.2) / m, (h - top - bot) / a, 190), W = C * m, H = C * a, x0 = left + (w - left - fs * 0.6 - W) / 2 - (w > 500 ? left * 0.25 : 0), y0 = top + (h - top - bot - H) / 2, g = E('g'), n = cl(p.n ?? 0), gap = Math.max(2, C * 0.04) * g, tot = a * m;
  return <>
    <Metal x={x0} y={y0} w={W} h={H} c={c} o={1 - cl(g * 4)} />
    {g > 0 && Array.from({ length: tot }, (_, i) => <Metal key={i} x={x0 + (i % m) * C + gap / 2} y={y0 + Math.floor(i / m) * C + gap / 2} w={C - gap} h={C - gap} c={c} o={cl(g * 4)} lit={cl(n * tot - i) * 0.6} />)}
    {Array.from({ length: tot }, (_, i) => <SvT key={`t${i}`} s={`${b}`} x={x0 + ((i % m) + 0.5) * C} y={y0 + (Math.floor(i / m) + 0.5) * C} fs={Math.min(C * 0.36, fs * 1.8)} o={cl((g - 0.5) * 2.4)} />)}
    <Dim a={x0} b={x0 + W} at={y0 - fs * 0.5} s={`√${m * m * b}`} fs={fs} side="top" c="#e2e8f0" />
    <Dim a={y0} b={y0 + H} at={x0 - fs * 0.5} s={`√${a * a * b}`} fs={fs} side="left" c="#e2e8f0" />
    <SvT s={`${tot} · ${b} = ${tot * b}`} x={x0 + W / 2} y={y0 + H + fs * 1.25} fs={fs * 1.15} c={GOLD} o={cl((n - 0.6) * 2.5)} />
  </>;
}
// 4 (v) · divided by: how many √b fit along the longer root
function fits(e: RdEx, p: Record<string, number>, w: number, h: number, fs: number, c: string): ReactNode {
  const { a, b } = e, W = Math.min(w - 20, 860), C = W / a, bh = Math.min(h * 0.2, 74), x0 = (w - W) / 2, all = fs * 2 + bh * 2 + fs * 3.2, y0 = (h - all) / 2 + fs * 2, y1 = y0 + bh + fs * 0.7, g = cl(p.g ?? 0), n = cl(p.n ?? 0);
  return <>
    <Dim a={x0} b={x0 + W} at={y0 - fs * 0.5} s={`√${a * a * b}`} fs={fs} side="top" c="#e2e8f0" />
    <Metal x={x0} y={y0} w={W} h={bh} c={RD_COL[0]} r={7} />
    {Array.from({ length: a }, (_, i) => { const o = p.q && i === 0 ? 1 : cl((g * (a + 1) - i) / 1.4), q = ease(o); return <g key={i}><Metal x={x0 + i * C + 1.5} y={y1 + (1 - q) * bh * 0.7} w={C - 3} h={bh} c={c} r={7} o={o} lit={cl(n * a - i) * 0.5} /><SvT s={`√${b}`} x={x0 + (i + 0.5) * C} y={y1 + bh / 2 + (1 - q) * bh * 0.7} fs={Math.min(fs * 1.2, C * 0.42)} o={o} /><SvT s={`${i + 1}`} x={x0 + (i + 0.5) * C} y={y1 + bh + fs * 1.05} fs={fs * 1.05} c={GOLD} o={cl(n * a - i)} /></g>; })}
  </>;
}
// 5, 6 · a fraction of chips: multiplied top and bottom by the same, the bottom becomes a plain number
type It = { t: 'chip' | 'bar'; s: string; at: [number, number]; w: number; path?: [string, [number, number], number?][]; ap?: string; vz?: string; c?: string };
const chW = (s: string) => tw(s) * 0.78 + 0.62, GP = 0.22, NY = -0.92, DY = 0.92;
const span = (ss: string[]) => ss.reduce((v, s) => v + chW(s) + GP, 0) - GP;
const rowAt = (ss: string[], y: number): [number, number][] => { let x = -span(ss) / 2; return ss.map(s => { const q: [number, number] = [x + chW(s) / 2, y]; x += chW(s) + GP; return q; }); };
function items(e: RdEx): It[] {
  const { a, b } = e, chip = (s: string, at: [number, number], more: Partial<It> = {}): It => ({ t: 'chip', s, at, w: chW(s), ...more }), bw = (n: string[], d: string[]) => Math.max(span(n), span(d)) + 0.5, one = (s: string, y: number) => rowAt([s], y)[0], NEW = RD_COL[0];
  if (e.k === 5) {
    const t = `${a * b}`, r = `√${b}`, N = rowAt([t, r], NY), D = rowAt([r, r], DY), F = rowAt([`${a}`, r], 0);
    return [chip(t, one(t, NY), { path: [['k', N[0]]], vz: 'r' }), chip(r, N[1], { ap: 'k', c: NEW, path: [['r', F[1]]] }), chip(r, one(r, DY), { path: [['k', D[0]]], vz: 'm' }), chip(r, D[1], { ap: 'k', c: NEW, vz: 'm' }), chip(`${b}`, one(`${b}`, DY), { ap: 'm', vz: 'r', c: GOLD }), chip(`${a}`, F[0], { ap: 'r', c: GOLD }),
      { t: 'bar', s: '', at: [0, 0], w: bw([t], [r]), path: [['k', [0, 0], bw([t, r], [r, r])], ['m', [0, 0], bw([t, r], [`${b}`])]], vz: 'r' }];
  }
  const P = `√${a} + 1`, Q = `√${a} − 1`, N = rowAt(['1', P], NY), D = rowAt([Q, P], DY), m = `${a} − 1`, z = `${a - 1}`;
  return [chip('1', one('1', NY), { path: [['k', N[0]]], vz: 'm' }), chip(P, N[1], { ap: 'k', c: NEW, path: [['m', one(P, NY)], ...(a === 2 ? [['r', [0, 0]] as [string, [number, number]]] : [])] }), chip(Q, one(Q, DY), { path: [['k', D[0]]], vz: 'm' }), chip(P, D[1], { ap: 'k', c: NEW, vz: 'm' }), chip(m, one(m, DY), { ap: 'm', vz: 'r', c: GOLD }), ...(a === 2 ? [] : [chip(z, one(z, DY), { ap: 'r', c: GOLD })]),
    { t: 'bar', s: '', at: [0, 0], w: bw(['1'], [Q]), path: [['k', [0, 0], bw(['1', P], [Q, P])], ['m', [0, 0], bw([P], [m])]], ...(a === 2 ? { vz: 'r' } : {}) }];
}
function bottoms(e: RdEx, E: (k: string) => number, p: Record<string, number>, w: number, h: number, c: string): ReactNode {
  const I = items(e), R = Math.max(...I.map(it => Math.max(it.w, ...(it.path ?? []).map(q => q[2] ?? 0), ...[it.at, ...(it.path ?? []).map(q => q[1])].map(q => 2 * Math.abs(q[0]) + it.w)))), u = Math.min((w - 16) / R, h / 4.3, 62 * remK()), cx = w / 2, cy = h / 2;
  return I.map((it, i) => {
    let q = it.at, bw = it.w;
    (it.path ?? []).forEach(([k, to, ww]) => { const v = E(k); q = [q[0] + (to[0] - q[0]) * v, q[1] + (to[1] - q[1]) * v]; if (ww !== undefined) bw += (ww - bw) * v; });
    const ap = it.ap ? cl(((p[it.ap] ?? 0) - 0.4) / 0.4) : 1, vz = it.vz ? cl((p[it.vz] ?? 0) / 0.5) : 0, o = ap * (1 - vz);
    if (o <= 0.01) return null;
    const x = cx + q[0] * u, y = cy + q[1] * u, cw = it.w * u, ch = u * 1.3;
    if (it.t === 'bar') return <line key={i} x1={(cx - (bw * u) / 2).toFixed(1)} x2={(cx + (bw * u) / 2).toFixed(1)} y1={cy} y2={cy} stroke="#dbe3ec" strokeWidth={Math.max(2, u * 0.08)} strokeLinecap="round" opacity={o} />;
    return <g key={i} opacity={o}><Metal x={x - cw / 2} y={y - ch / 2} w={cw} h={ch} c={it.c ?? c} r={9} /><SvT s={it.s} x={x} y={y} fs={u * 0.74} /></g>;
  });
}

/** a card's little picture, drawn in the card's colour */
export function RdIcon({ k }: { k: number }): ReactElement {
  const sq = (x: number, y: number, s: number, o = 0.4) => <rect key={`${x}-${y}`} x={x} y={y} width={s} height={s} rx={1.4} fill="currentColor" fillOpacity={o} strokeWidth={1.2} />;
  const rad = (x: number, y: number, s: number, bar: number) => <path d={`M${x} ${y + s * 0.6}l${s * 0.14} ${-s * 0.1}l${s * 0.2} ${s * 0.46}l${s * 0.26} ${-s * 0.96}h${bar}`} strokeWidth={2} />;
  const grid = (x: number, y: number, n: number, m: number, s: number) => Array.from({ length: n * m }, (_, i) => sq(x + (i % m) * (s + 1.4), y + Math.floor(i / m) * (s + 1.4), s));
  return <svg width={46} height={30} viewBox="0 0 46 30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {k === 0 ? grid(10.5, 2.5, 3, 3, 7.4) : k === 1 ? <>{sq(2, 6, 17, 0.25)}<path d="M22 14.5h4m-1.6-2.4 2.4 2.4-2.4 2.4" />{grid(29.5, 7, 2, 2, 7)}</> : k === 2 ? <>{sq(2, 4, 22, 0.35)}{sq(29, 10, 16, 0.25)}</>
      : k === 3 ? <>{[2, 11, 20, 29, 38].map(x => <rect key={x} x={x} y={8} width={6.6} height={14} rx={2} fill="currentColor" fillOpacity={x < 20 ? 0.45 : 0.2} strokeWidth={1.2} />)}</> : k === 4 ? grid(7, 5, 2, 3, 9.4)
      : k === 5 ? <><path d="M10 15h26" /><path d="M20 3.5h6v7h-6z" fill="currentColor" fillOpacity={0.35} strokeWidth={1.2} /><path d="M20 19.5h6v7h-6z" fill="currentColor" fillOpacity={0.35} strokeWidth={1.2} /></>
      : <>{rad(5, 5, 14, 9)}<path d="M29 15h11M34.5 9.5v11" strokeWidth={2.4} /></>}
  </svg>;
}
