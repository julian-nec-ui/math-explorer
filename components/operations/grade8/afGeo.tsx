"use client";

// (it. 1063, Julian: "grade 8, Algebra › Working with Letters, go on") Algebraic fractions: every top and bottom written as a product of
// chips (factors); a chip on top and the same chip at the bottom go away together (it is 1); adding needs the same bottom (both
// multiplied by what is missing); multiplying joins the two fractions into one; dividing turns the second over first. The figure is a
// row of chips that move at the story's parts (as Like terms' tiles): each item has a start, moves (`path`), comes in (`ap`), goes
// (`vz`), may be struck through (`st`). The numbers from a seed
import { remK } from '../../math/remK';
import { type ReactElement, type ReactNode } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';

export const AF_TABS = ['Simplify', 'Common factor', 'Add', 'Add, other bottoms', 'Multiply', 'Divide'] as const;
export const AF_COL = ['#60a5fa', '#a78bfa', '#4ade80', '#2dd4bf', '#f472b6', '#fb923c'];
export type AfEx = { k: number; a: number; b: number; c: number };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const makeAf = (g: Rng, k: number): AfEx => {
  if (k === 0 || k === 4) return { k, a: 0, b: g.int(2, 6), c: 0 };
  if (k === 1) { for (;;) { const a = g.pick([2, 3, 4, 5, 7]), c = g.pick([2, 3, 4, 5, 7]); if (a !== c && gcd(a, c) === 1) return { k, a, b: g.int(1, 5), c }; } }
  if (k === 2) return { k, a: g.int(1, 6), b: g.int(1, 6), c: 0 };
  // (the answer as simple as it gets: b and c share nothing, so a·c + b and c share nothing)
  if (k === 3) { for (;;) { const c = g.int(2, 4), b = g.int(1, 5); if (gcd(b, c) === 1) return { k, a: g.int(1, 5), b, c }; } }
  for (;;) { const a = g.int(2, 7), b = g.int(2, 7); if (a !== b && gcd(a, b) === 1) return { k, a, b, c: 0 }; }
};
export const afExamples = (seed: number): AfEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 9341 + 1); return AF_TABS.map((_, k) => makeAf(g, k)); };

// ——— the words: a fraction is [top, bottom], an operation a string ———
export type Seg = [string, string] | string;
export function afText(e: AfEx): { q: Seg[]; steps: { k: string; s: Seg[] }[]; ans: Seg[]; say: { q: string; ans: string } } {
  const { a, b, c } = e;
  switch (e.k) {
    case 0: return { q: [[`x² − ${b * b}`, `x − ${b}`]], steps: [{ k: 'Top as a product', s: [[`(x − ${b})(x + ${b})`, `x − ${b}`]] }, { k: 'Same on top and bottom', s: [[`(x + ${b})`, '1']] }], ans: [`x + ${b}`], say: { q: `x squared minus ${b * b}, over x minus ${b}`, ans: `x plus ${b}` } };
    case 1: return { q: [[`${a}x + ${a * b}`, `${c}x + ${c * b}`]], steps: [{ k: 'As products', s: [[`${a}(x + ${b})`, `${c}(x + ${b})`]] }, { k: 'Same on top and bottom', s: [[`${a}`, `${c}`]] }], ans: [[`${a}`, `${c}`]], say: { q: `${a} x plus ${a * b}, over ${c} x plus ${c * b}`, ans: `${a} over ${c}` } };
    case 2: return { q: [[`${a}`, 'x'], '+', [`${b}`, 'x']], steps: [{ k: 'The same bottom', s: [[`${a} + ${b}`, 'x']] }], ans: [[`${a + b}`, 'x']], say: { q: `${a} over x plus ${b} over x`, ans: `${a + b} over x` } };
    case 3: return { q: [[`${a}`, 'x'], '+', [`${b}`, `${c}x`]], steps: [{ k: `Both over ${c}x`, s: [[`${a} · ${c}`, `x · ${c}`], '+', [`${b}`, `${c}x`]] }, { k: 'The same bottom', s: [[`${a * c} + ${b}`, `${c}x`]] }], ans: [[`${a * c + b}`, `${c}x`]], say: { q: `${a} over x plus ${b} over ${c} x`, ans: `${a * c + b} over ${c} x` } };
    case 4: return { q: [[`x + ${b}`, `x − ${b}`], '·', [`x − ${b}`, 'x']], steps: [{ k: 'One fraction', s: [[`(x + ${b})(x − ${b})`, `(x − ${b}) · x`]] }, { k: 'Same on top and bottom', s: [[`x + ${b}`, 'x']] }], ans: [[`x + ${b}`, 'x']], say: { q: `x plus ${b} over x minus ${b}, times x minus ${b} over x`, ans: `x plus ${b}, over x` } };
    default: return { q: [[`${a}`, 'x'], '÷', [`${b}`, 'x²']], steps: [{ k: 'Turn the second over', s: [[`${a}`, 'x'], '·', ['x²', `${b}`]] }, { k: 'One fraction', s: [[`${a} · x · x`, `x · ${b}`]] }], ans: [[`${a}x`, `${b}`]], say: { q: `${a} over x, divided by ${b} over x squared`, ans: `${a} x over ${b}` } };
  }
}
/** both at x (a bottom that is 0: no value) */
export function afAt(e: AfEx, x: number): { qv: number | null; av: number | null } {
  const { a, b, c } = e, d = (n: number, m: number) => (Math.abs(m) < 1e-12 ? null : n / m);
  switch (e.k) {
    case 0: return { qv: d(x * x - b * b, x - b), av: x - b === 0 ? null : x + b };
    case 1: return { qv: d(a * x + a * b, c * x + c * b), av: c * x + c * b === 0 ? null : a / c };
    case 2: return { qv: x ? a / x + b / x : null, av: d(a + b, x) };
    case 3: return { qv: x ? a / x + b / (c * x) : null, av: d(a * c + b, c * x) };
    case 4: return { qv: x && x - b ? ((x + b) / (x - b)) * ((x - b) / x) : null, av: x - b === 0 ? null : d(x + b, x) };
    default: return { qv: x ? a / x / (b / (x * x)) : null, av: x ? (a * x) / b : null };
  }
}
export const fmtV = (v: number | null): string => (v === null ? '—' : Math.abs(v - Math.round(v)) < 1e-9 ? `${Math.round(v)}` : `${Math.round(v * 100) / 100}`);

// a fraction in the lines: top over bottom, the colours of Like terms' words
const serif = { fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic' as const };
export const AfW = ({ s }: { s: string }): ReactElement => {
  const parts = s.match(/x²|\d+|x|[+−·÷=()]|\s+|./g) ?? [];
  return <>{parts.map((t, i) => /^\d+$/.test(t) ? <span key={i} style={{ color: '#f2b84b' }}>{t}</span> : t === 'x' || t === 'x²' ? <i key={i} style={{ color: '#c4b5fd', ...serif }}>{t}</i> : /[+−·÷=]/.test(t) ? <span key={i} data-wand-op className="mx-[0.12em]" style={{ color: '#94a3b8' }}>{t}</span> : <span key={i} style={{ color: '#cbd5e1' }}>{t}</span>)}</>;
};
export function AfSeg({ s }: { s: Seg[] }): ReactElement {
  return <span className="inline-flex items-center gap-[0.35em] whitespace-nowrap align-middle">{s.map((g, i): ReactNode => typeof g === 'string' ? (/^[+−·÷=]$/.test(g) ? <span key={i} data-wand-op className="text-slate-400">{g}</span> : <span key={i}><AfW s={g} /></span>)
    : <span key={i} data-wand-unit className="inline-flex flex-col items-center leading-none text-[0.9em]"><span className="border-b-2 border-current px-[0.2em] pb-[2px] text-slate-300"><AfW s={g[0]} /></span><span className="px-[0.2em] pt-[2px]"><AfW s={g[1]} /></span></span>)}</span>;
}

// ——— the chips' paths ———
type P2 = [number, number];
export type It = { t: 'chip' | 'bar' | 'sign'; s: string; at: P2; w: number; path: [string, P2, number?][]; ap?: string; vz?: string; st?: string; hi?: string };
const CW = (s: string) => s.length * 0.52 + 0.9, GAPC = 0.25, NY = -0.95, DY = 0.95;
// a row of chips centred on cx at height y: their centres
const rowAt = (ss: string[], cx: number, y: number): P2[] => { const w = ss.reduce((u, s) => u + CW(s) + GAPC, 0) - GAPC; let x = cx - w / 2; return ss.map(s => { const c: P2 = [x + CW(s) / 2, y]; x += CW(s) + GAPC; return c; }); };
const wOf = (ss: string[]) => ss.reduce((u, s) => u + CW(s) + GAPC, 0) - GAPC;
const barW = (n: string[], d: string[]) => Math.max(wOf(n), wOf(d)) + 0.5;
export function afItems(e: AfEx): It[] {
  const { a, b, c } = e, I: It[] = [];
  const chip = (s: string, at: P2, more: Partial<It> = {}): It => ({ t: 'chip', s, at, w: CW(s), path: [], ...more });
  const bar = (cx: number, w: number, more: Partial<It> = {}): It => ({ t: 'bar', s: '', at: [cx, 0], w, path: [], ...more });
  const sign = (s: string, cx: number, more: Partial<It> = {}): It => ({ t: 'sign', s, at: [cx, 0], w: 0.8, path: [], ...more });
  if (e.k === 0 || e.k === 1) {
    // a top (and a bottom) written as products (f); the same chip on both goes (c); what is left (r)
    const n0 = e.k === 0 ? [`x² − ${b * b}`] : [`${a}x + ${a * b}`], d0 = e.k === 0 ? [`(x − ${b})`] : [`${c}x + ${c * b}`];
    const n1 = e.k === 0 ? [`(x − ${b})`, `(x + ${b})`] : [`${a}`, `(x + ${b})`], d1 = e.k === 0 ? [`(x − ${b})`] : [`${c}`, `(x + ${b})`];
    const N0 = rowAt(n0, 0, NY), N1 = rowAt(n1, 0, NY), D0 = rowAt(d0, 0, DY), D1 = rowAt(d1, 0, DY);
    I.push(chip(n0[0], N0[0], { vz: 'f' }));
    const dropN = e.k === 0 ? 0 : 1, dropD = e.k === 0 ? 0 : 1;
    n1.forEach((s, i) => I.push(chip(s, N1[i], { ap: 'f', ...(i === dropN ? { st: 'c', vz: 'c', hi: 'c' } : { path: [['r', e.k === 0 ? [0, 0] : [0, NY]]] }) })));
    if (e.k === 0) I.push(chip(d0[0], D0[0], { st: 'c', vz: 'c', hi: 'c' }));
    else { I.push(chip(d0[0], D0[0], { vz: 'f' })); d1.forEach((s, i) => I.push(chip(s, D1[i], { ap: 'f', ...(i === dropD ? { st: 'c', vz: 'c', hi: 'c' } : { path: [['r', [0, DY]]] }) }))); }
    I.push(bar(0, barW(n0, d0), { path: [['f', [0, 0], barW(n1, d1)], ['r', [0, 0], e.k === 0 ? 0.01 : 1.6]], ...(e.k === 0 ? { vz: 'r' } : {}) }));
  } else if (e.k === 2 || e.k === 3) {
    // (3: the first one times c, top and bottom (k); its numbers become one (m)) — the same bottom: one fraction, the tops added (s), one number (r)
    const L = -2.3, R = 2.3, n2 = [`${b}`], d2 = e.k === 2 ? ['x'] : [`${c}x`];
    if (e.k === 3) {
      const nA = rowAt([`${a}`, `· ${c}`], L, NY), dA = rowAt(['x', `· ${c}`], L, DY), n1 = rowAt([`${a * c}`], L, NY), d1 = rowAt([`${c}x`], L, DY);
      I.push(chip(`${a}`, rowAt([`${a}`], L, NY)[0], { path: [['k', nA[0]]], vz: 'm' }), chip(`· ${c}`, nA[1], { ap: 'k', vz: 'm' }), chip('x', rowAt(['x'], L, DY)[0], { path: [['k', dA[0]]], vz: 'm' }), chip(`· ${c}`, dA[1], { ap: 'k', vz: 'm' }));
      const top = chip(`${a * c}`, n1[0], { ap: 'm', path: [['s', [-(CW(`${a * c}`) + 0.9 + CW(`${b}`)) / 2 + CW(`${a * c}`) / 2 + 0.0, NY]], ['r', [0, NY]]], vz: 'r' });
      I.push(top, chip(`${c}x`, d1[0], { ap: 'm', path: [['s', [0, DY]]] }));
      I.push(bar(L, barW([`${a}`, `· ${c}`], ['x', `· ${c}`]), { path: [['m', [L, 0], barW([`${a * c}`], [`${c}x`])], ['s', [0, 0], 0]], vz: 's' }));
    } else {
      I.push(chip(`${a}`, rowAt([`${a}`], L, NY)[0], { path: [['s', [-(CW(`${a}`) + 0.9 + CW(`${b}`)) / 2 + CW(`${a}`) / 2, NY]], ['r', [0, NY]]], vz: 'r' }), chip('x', rowAt(['x'], L, DY)[0], { path: [['s', [0, DY]]] }));
      I.push(bar(L, barW([`${a}`], ['x']), { path: [['s', [0, 0], 0]], vz: 's' }));
    }
    const A = e.k === 2 ? `${a}` : `${a * c}`, tw = CW(A) + 0.9 + CW(`${b}`);
    I.push(sign('+', 0, { vz: 's' }));
    I.push(chip(n2[0], rowAt(n2, R, NY)[0], { path: [['s', [tw / 2 - CW(`${b}`) / 2, NY]], ['r', [0, NY]]], vz: 'r' }), chip(d2[0], rowAt(d2, R, DY)[0], { path: [['s', [0, DY]]], vz: 's' }));
    I.push(sign('+', 0, { ap: 's', vz: 'r', at: [-tw / 2 + CW(A) + 0.45, NY], path: [['r', [0, NY]]] }));
    I.push(bar(R, barW(n2, d2), { path: [['s', [0, 0], tw + 0.5]] }));
    const sum = e.k === 2 ? a + b : a * c + b;
    I.push(chip(`${sum}`, [0, NY], { ap: 'r' }));
  } else if (e.k === 4) {
    // two fractions joined into one (m), the same chip on top and bottom goes (c), what is left closes up (r)
    const L = -2.6, R = 2.6, nJ = rowAt([`(x + ${b})`, `(x − ${b})`], 0, NY), dJ = rowAt([`(x − ${b})`, 'x'], 0, DY);
    I.push(chip(`(x + ${b})`, rowAt([`(x + ${b})`], L, NY)[0], { path: [['m', nJ[0]], ['r', [0, NY]]] }), chip(`(x − ${b})`, rowAt([`(x − ${b})`], L, DY)[0], { path: [['m', dJ[0]]], st: 'c', vz: 'c', hi: 'c' }));
    I.push(chip(`(x − ${b})`, rowAt([`(x − ${b})`], R, NY)[0], { path: [['m', nJ[1]]], st: 'c', vz: 'c', hi: 'c' }), chip('x', rowAt(['x'], R, DY)[0], { path: [['m', dJ[1]], ['r', [0, DY]]] }));
    I.push(sign('·', 0, { vz: 'm' }));
    I.push(bar(L, barW([`(x + ${b})`], [`(x − ${b})`]), { path: [['m', [0, 0], barW([`(x + ${b})`, `(x − ${b})`], [`(x − ${b})`, 'x'])], ['r', [0, 0], barW([`(x + ${b})`], ['x'])]] }));
    I.push(bar(R, barW([`(x − ${b})`], ['x']), { path: [['m', [0, 0], barW([`(x + ${b})`, `(x − ${b})`], [`(x − ${b})`, 'x'])]], vz: 'm' }));
  } else {
    // the second turned over (v: its top goes down, its bottom up, ÷ becomes ·); joined (m); x² is x · x (f); an x goes (c); what is left (r)
    const L = -2.2, R = 2.2, nJ = rowAt([`${a}`, 'x', 'x'], 0, NY), dJ = rowAt(['x', `${b}`], 0, DY);
    I.push(chip(`${a}`, rowAt([`${a}`], L, NY)[0], { path: [['m', nJ[0]], ['r', rowAt([`${a}`, 'x'], 0, NY)[0]]] }), chip('x', rowAt(['x'], L, DY)[0], { path: [['m', dJ[0]]], st: 'c', vz: 'c', hi: 'c' }));
    I.push(chip(`${b}`, rowAt([`${b}`], R, NY)[0], { path: [['v', rowAt([`${b}`], R, DY)[0]], ['m', dJ[1]], ['r', [0, DY]]] }), chip('x²', rowAt(['x²'], R, DY)[0], { path: [['v', rowAt(['x²'], R, NY)[0]], ['m', [(nJ[1][0] + nJ[2][0]) / 2, NY]]], vz: 'f' }));
    I.push(chip('x', nJ[1], { ap: 'f', st: 'c', vz: 'c', hi: 'c' }), chip('x', nJ[2], { ap: 'f', path: [['r', rowAt([`${a}`, 'x'], 0, NY)[1]]] }));
    I.push(sign('÷', 0, { vz: 'v' }), sign('·', 0, { ap: 'v', vz: 'm' }));
    I.push(bar(L, barW([`${a}`], ['x']), { path: [['m', [0, 0], barW([`${a}`, 'x', 'x'], ['x', `${b}`])], ['r', [0, 0], barW([`${a}`, 'x'], [`${b}`])]] }));
    I.push(bar(R, barW([`${b}`], ['x²']), { vz: 'm' }));
  }
  return I;
}
export const AF_REST: string[][] = [['f', 'c', 'r'], ['f', 'c', 'r'], ['s', 'r'], ['k', 'm', 's', 'r'], ['m', 'c', 'r'], ['v', 'm', 'f', 'c', 'r']];

const ease = (v: number) => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
const cl = (v: number) => Math.max(0, Math.min(1, v));
export function FracFig({ e, p, w, h }: { e: AfEx; p: Record<string, number>; w: number; h: number }): ReactElement {
  const I = afItems(e), E = (k?: string) => (k ? ease(cl(p[k] ?? 0)) : 0);
  // (the room: every place of every item)
  let x0 = 1e9, x1 = -1e9;
  I.forEach(it => [it.at, ...it.path.map(q => q[1])].forEach(q => { x0 = Math.min(x0, q[0] - it.w / 2); x1 = Math.max(x1, q[0] + it.w / 2); }));
  const fs = Math.min((w - 16) / (x1 - x0 + 0.6), h / 4.4, 44 * remK()), cx = w / 2 - ((x0 + x1) / 2) * fs, cy = h / 2;
  const X = (v: number) => cx + v * fs, Y = (v: number) => cy + v * fs;
  return (
    <svg data-af-fig viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-visible" role="img" aria-label="algebraic fractions">
      {I.map((it, i) => {
        let q = it.at, bw = it.w;
        it.path.forEach(([k, to, ww]) => { const v = E(k); q = [q[0] + (to[0] - q[0]) * v, q[1] + (to[1] - q[1]) * v]; if (ww !== undefined) bw = bw + (ww - bw) * v; });
        const ap = it.ap ? cl(((p[it.ap] ?? 0) - 0.35) / 0.4) : 1, vz = it.vz ? cl(((p[it.vz] ?? 0) - (it.st ? 0.45 : 0)) / (it.st ? 0.55 : 0.6)) : 0, o = ap * (1 - vz);
        if (o <= 0.01) return null;
        if (it.t === 'bar') return <line key={i} x1={X(q[0] - bw / 2)} x2={X(q[0] + bw / 2)} y1={Y(0)} y2={Y(0)} stroke="#e2e8f0" strokeWidth={Math.max(2, fs * 0.08)} strokeLinecap="round" opacity={o} />;
        if (it.t === 'sign') return <text key={i} x={X(q[0])} y={Y(q[1])} textAnchor="middle" dominantBaseline="middle" fontSize={fs * 1.15} fontWeight={800} fill="#94a3b8" opacity={o} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{it.s}</text>;
        const hi = it.hi ? cl((p[it.hi] ?? 0) / 0.4) : 0, st = it.st ? cl(((p[it.st] ?? 0) - 0.2) / 0.3) : 0, cw = it.w * fs, ch = fs * 1.25;
        const parts = it.s.match(/x²|\d+|x|[+−·()]|\s+|./g) ?? [];
        return (
          <g key={i} opacity={o} transform={`translate(${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)})`}>
            <rect x={-cw / 2} y={-ch / 2 + 3} width={cw} height={ch} rx={ch * 0.3} fill="#000" opacity={0.35} />
            <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={ch * 0.3} fill={hi > 0 ? `color-mix(in srgb, #f87171 ${Math.round(20 + 30 * hi)}%, #1b2330)` : '#1e2836'} stroke={hi > 0 ? '#fca5a5' : '#3b4a5c'} strokeWidth={1.4} />
            <text x={0} y={1} textAnchor="middle" dominantBaseline="middle" fontSize={fs * 0.82} fontWeight={700} style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
              {parts.map((t, j) => <tspan key={j} fill={/^\d+$/.test(t) ? '#f2b84b' : t === 'x' || t === 'x²' ? '#c4b5fd' : '#cbd5e1'} fontStyle={t === 'x' || t === 'x²' ? 'italic' : undefined}>{t}</tspan>)}
            </text>
            {st > 0 && <line x1={-cw / 2 + 3} y1={ch / 2 - 3} x2={-cw / 2 + 3 + (cw - 6) * st} y2={ch / 2 - 3 - (ch - 6) * st} stroke="#f87171" strokeWidth={Math.max(2, fs * 0.09)} strokeLinecap="round" />}
          </g>
        );
      })}
    </svg>
  );
}
