"use client";

// (it. 1218, Julian: the American plan, step 1) Simplify Expressions, grade 7 (7.EE.1–2): like terms, parentheses, a minus before them, back to parentheses, a price that goes
// up or down. The numbers of a seed, how each form is written, and the pictures: tiles that go to their places by themselves, and a bar in equal parts. Used by the board, the
// lessons and the test. (Grade 8's Like Terms, with x · x, is another subject: grade8/LikeTermsBoard.tsx)
import { useState, type ReactElement } from 'react';
import type { Rng } from '../../testing/model/probModel';
import { fracNodes } from '../../math/inlineFrac';
import { BIG } from '../../testing/picFit';
import { num } from '../grade8/ivGeo';
import { eqEl } from '../grade8/eqGeo';
import './sx.css';

export const SX_C = '#60a5fa', X_C = '#c4b5fd', N_C = '#fde68a', M_C = '#fda4af';
// ——— how it is written ———
export const xs = (n: number): string => (n === 1 ? 'x' : n === -1 ? '−x' : `${num(n)}x`);
export const pm = (n: number, t = `${Math.abs(n)}`): string => (n < 0 ? `− ${t}` : `+ ${t}`);
/** ax + b, short */
export const lin = (a: number, b: number): string => (a === 0 ? num(b) : b === 0 ? xs(a) : `${xs(a)} ${pm(b)}`);
const pmx = (n: number): string => pm(n, xs(Math.abs(n)));
export type Terms = { k: 'terms'; a: number; b: number; c: number; d: number };
export type Paren = { k: 'paren'; r: number; p: number; q: number };
export type Out = { k: 'out'; a: number; r: number; p: number; q: number };
export type Factor = { k: 'factor'; r: number; p: number; q: number };
export type Tiled = Terms | Paren | Out | Factor;
/** the answer: how many x's, and the number */
export const ansOf = (e: Tiled): [number, number] => (e.k === 'terms' ? [e.a + e.c, e.b + e.d] : e.k === 'out' ? [e.a - e.r * e.p, -e.r * e.q] : [e.r * e.p, e.r * e.q]);
/** `at` 0: as it is given; 1: on the way; 2: the answer */
export function sxText(e: Tiled, at = 0): string {
  const [A, B] = ansOf(e), bag = `(${lin(('p' in e ? e.p : 0), ('q' in e ? e.q : 0))})`;
  if (e.k === 'factor') return at === 0 ? lin(A, B) : at === 1 ? `${e.r} · ${xs(e.p)} ${pm(e.q, `${e.r} · ${Math.abs(e.q)}`)}` : `${e.r}${bag}`;
  if (at === 2) return lin(A, B);
  if (e.k === 'terms') return at ? `${xs(e.a)} ${pmx(e.c)} ${pm(e.b)} ${pm(e.d)}` : `${xs(e.a)} ${pm(e.b)} ${pmx(e.c)} ${pm(e.d)}`;
  if (e.k === 'paren') return at ? `${e.r} · ${xs(e.p)} ${pm(e.q, `${e.r} · ${Math.abs(e.q)}`)}` : `${e.r}${bag}`;
  return at ? `${xs(e.a)} ${pmx(-e.r * e.p)} ${pm(-e.r * e.q)}` : `${xs(e.a)} − ${e.r === 1 ? '' : e.r}${bag}`;
}
export const valueAt = (e: Tiled, x: number): number => { const [A, B] = ansOf(e); return A * x + B; };
/** the short form with a number in the place of x: 5 · 2 + 6 */
export const putAt = (e: Tiled, x: number): string => { const [A, B] = ansOf(e), X = x < 0 ? `(${num(x)})` : num(x); return A === 0 ? num(B) : `${A === 1 ? num(x) : `${num(A)} · ${X}`}${B ? ` ${pm(B)}` : ''}`; };

// ——— the numbers ———
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const makePlus = (g: Rng): Terms => ({ k: 'terms', a: g.int(2, 4), b: g.int(1, 5), c: g.int(2, 3), d: g.int(1, 4) });
export function makeLess(g: Rng): Terms { for (;;) { const a = g.int(3, 5), c = -g.int(1, a - 2), b = g.int(1, 4), d = -g.int(1, 5); if (b + d !== 0 && b !== a) return { k: 'terms', a, b, c, d }; } }
export function makeParen(g: Rng): Paren { for (;;) { const r = g.int(2, 4), p = g.int(1, 2), q = g.int(1, p > 1 ? 3 : 4); if (q !== r && p !== r && q !== p) return { k: 'paren', r, p, q }; } }
export function makeOut(g: Rng): Out { for (;;) { const r = g.int(2, 3), a = g.int(r + 1, 6), q = g.int(1, 3) * (g.int(0, 2) ? 1 : -1); if (Math.abs(q) !== r && a - r !== r * Math.abs(q)) return { k: 'out', a, r, p: 1, q }; } }
export function makeFactor(g: Rng): Factor { for (;;) { const r = g.int(2, 4), p = g.int(1, 3), q = g.int(1, 4); if (gcd(p, q) === 1 && p !== q && p * r <= 6 && q * r <= 9) return { k: 'factor', r, p, q }; } }
export type Price = { pc: number; p: number };
export const makePrice = (g: Rng): Price => ({ pc: g.pick([10, 20, 30, -10, -20, -30]), p: g.pick([20, 30, 40, 50, 60, 80]) });
/** 1.2p, 0.7p, p */
export const timesP = (pc: number): string => (pc === 0 ? 'p' : `${num(Math.round(100 + pc) / 100)}p`);
export const upBy = (pc: number): string => `p ${pm(pc, `${Math.abs(pc)}%`)}`;

// ——— the tiles: x is a long one, 1 a small square; red: with a minus ———
const XW = 2.4, G = 0.16, ROW = 1 + G, HIGH = 4;
type Tile = { id: string; x: boolean; /** red from the beginning; red after its parentheses are opened */ n0: boolean; n1: boolean };
type At = { x: number; y: number; o?: number; s?: number };
type Tag = { x: number; t: string; c?: string };
type Scene = { at: Record<string, At>; tags: Tag[]; bags: { x: number; y: number; w: number; o: number }[]; w: number; h: number; red: boolean };
export type SxLook = { st?: number; rw?: number };
const wide = (x: boolean): number => (x ? XW : 1) + G;
const many = (id: string, n: number, x: boolean, flip = false): Tile[] => Array.from({ length: Math.abs(n) }, (_, i) => ({ id: `${id}${i}`, x, n0: n < 0, n1: flip ? n > 0 : n < 0 }));
function tilesOf(e: Tiled): Tile[] {
  if (e.k === 'terms') return [...many('a', e.a, true), ...many('b', e.b, false), ...many('c', e.c, true), ...many('d', e.d, false)];
  if (e.k === 'factor') return [...many('a', e.r * e.p, true), ...many('b', e.r * e.q, false)];
  const rows = Array.from({ length: e.r }, (_, i) => [...many(`p${i}-`, e.p, true, e.k === 'out'), ...many(`q${i}-`, e.q, false, e.k === 'out')]).flat();
  return e.k === 'out' ? [...many('a', e.a, true), ...rows] : rows;
}
/** where every tile stands at stage `st`, from the left, piled up from the floor (y goes up) */
function sceneOf(e: Tiled, { st = 0, rw }: SxLook): Scene {
  const S: Scene = { at: {}, tags: [], bags: [], w: 0, h: 0, red: false }, all = tilesOf(e), [A, B] = ansOf(e); let X = 0;
  const put = (id: string, x: number, r: number, o?: number, s?: number) => { S.at[id] = { x, y: r * ROW, o, s }; S.h = Math.max(S.h, (r + 1) * ROW); };
  const tint = (t: string, x: boolean): string => (t.startsWith('−') ? M_C : x ? X_C : N_C);
  /** a pile, `high` in a column; `back`: filled from the right (the first ones next to what comes after) */
  const pile = (ts: Tile[], tag: string, high = HIGH, back = false, gap = 0.9) => {
    if (!ts.length) return; const cols = Math.ceil(ts.length / high), u = wide(ts[0].x), x0 = X;
    ts.forEach((t, i) => { const c = Math.floor(i / high); put(t.id, x0 + (back ? cols - 1 - c : c) * u + (u - G) / 2, i % high); });
    if (tag) S.tags.push({ x: x0 + (cols * u - G) / 2, t: tag, c: tint(tag, ts[0].x) }); X += cols * u - G + gap;
  };
  const of = (p: string) => all.filter(t => t.id.startsWith(p)), xsOf = all.filter(t => t.x), ones = all.filter(t => !t.x);
  /** like with like: the red ones beside the others, row by row; `gone`: every pair is out; `rest`: what is left closes up */
  const together = (step: 0 | 1 | 2, words: [string, string]) => {
    for (const [ts, tag] of [[xsOf, words[0]], [ones, words[1]]] as const) {
      const plus = ts.filter(t => !t.n1), minus = ts.filter(t => t.n1), m = Math.min(plus.length, minus.length), x0 = X, tall = Math.max(HIGH, m);
      if (!m || step === 2) {
        const left = [...plus.slice(m), ...minus.slice(m)]; if (m) for (const [i, t] of [...plus.slice(0, m), ...minus.slice(0, m)].entries()) put(t.id, x0 + 1, i % m, 0, 0.3);
        pile(left, step === 2 || !m ? tag : '', HIGH, false, 0.9); if (!left.length && step !== 2) X += 0.4; continue;
      }
      pile(plus, '', tall, true, G); const mid = X - G / 2; pile(minus, '', tall, false, 0);
      if (step === 1) for (let i = 0; i < m; i++) { put(plus[i].id, mid, i, 0, 0.3); put(minus[i].id, mid, i, 0, 0.3); }
      S.tags.push({ x: (x0 + X) / 2, t: tag, c: tint('', ts[0].x) }); X += 0.9;
    }
  };
  const bagRow = (r: number, x0: number, p: number, q: number, o: number) => S.bags.push({ x: x0 - 0.2, y: r * ROW, w: p * wide(true) + q * wide(false) - G + 0.4, o });
  const sums: [string, string] = [xs(A), A ? (B ? pm(B) : '') : num(B)];
  if (e.k === 'terms') {
    if (st === 0) { pile(of('a'), xs(e.a), 4); pile(of('b'), pm(e.b), 3); pile(of('c'), pmx(e.c), 4); pile(of('d'), pm(e.d), 3); }
    else together(st === 1 ? 0 : st === 2 ? 1 : 2, st < 3 ? [`${xs(e.a)} ${pmx(e.c)}`, `${pm(e.b)} ${pm(e.d)}`] : sums);
  } else if (e.k === 'paren') {
    const q = Math.abs(e.q), cut = st >= 2 ? 0.9 : 0, pw = e.p * wide(true);
    for (let r = 0; r < e.r; r++) { const y = st ? r : 0, o = st || !r ? 1 : 0; of(`p${r}-`).forEach((t, i) => put(t.id, 0.2 + i * wide(true) + XW / 2, y, o)); of(`q${r}-`).forEach((t, i) => put(t.id, 0.2 + pw + cut + i * wide(false) + 0.5, y, o)); bagRow(y, 0.2, e.p, q, st < 2 ? o : 0); }
    X = 0.4 + pw + q * wide(false) - G + cut + 0.9;
    if (st < 2) S.tags.push({ x: (X - 0.9) / 2, t: st ? `${e.r} times (${lin(e.p, e.q)})` : lin(e.p, e.q), c: '#e2e8f0' });
    else S.tags.push({ x: 0.2 + (pw - G) / 2, t: sums[0], c: X_C }, { x: 0.2 + pw + cut + (q * wide(false) - G) / 2, t: sums[1], c: tint(sums[1], false) });
  } else if (e.k === 'out') {
    if (st < 2) {
      pile(of('a'), xs(e.a), 3, false, 1.1); const q = Math.abs(e.q), x0 = X + 0.2, cut = st ? 0.6 : 0, pw = e.p * wide(true);
      for (let r = 0; r < e.r; r++) { of(`p${r}-`).forEach((t, i) => put(t.id, x0 + i * wide(true) + XW / 2, r)); of(`q${r}-`).forEach((t, i) => put(t.id, x0 + pw + cut + i * wide(false) + 0.5, r)); bagRow(r, x0, e.p, q, st ? 0 : 1); }
      const w = pw + q * wide(false) - G + cut; X = x0 + w + 0.2 + 0.9; S.red = st > 0;
      if (st) S.tags.push({ x: x0 + (pw - G) / 2, t: pmx(-e.r * e.p), c: M_C }, { x: x0 + pw + cut + (q * wide(false) - G) / 2, t: pm(-e.r * e.q), c: tint(pm(-e.r * e.q), false) });
      else S.tags.push({ x: x0 + w / 2, t: `− ${e.r === 1 ? '' : e.r}(${lin(e.p, e.q)})`, c: M_C });
    } else { S.red = true; together(st === 2 ? 0 : st === 3 ? 1 : 2, st < 4 ? [`${xs(e.a)} ${pmx(-e.r * e.p)}`, pm(-e.r * e.q)] : sums); }
  } else {
    const R = rw ?? (st ? e.r : 0);
    if (!R) { pile(of('a'), sums[0], 3); pile(of('b'), sums[1], 3); }
    else {
      const p = Math.floor(A / R), q = Math.floor(B / R), a = of('a'), b = of('b'), fits = p * R === A && q * R === B, w = p * wide(true) + q * wide(false) - G;
      for (let r = 0; r < R; r++) { for (let i = 0; i < p; i++) put(a[r * p + i].id, 0.2 + i * wide(true) + XW / 2, r); for (let i = 0; i < q; i++) put(b[r * q + i].id, 0.2 + p * wide(true) + i * wide(false) + 0.5, r); if (p + q) bagRow(r, 0.2, p, q, fits && (st >= 2 || rw !== undefined) ? 1 : 0); }
      if (p + q) { S.tags.push({ x: 0.2 + w / 2, t: p && q ? `${R} times (${lin(p, q)})` : `${R} rows`, c: fits ? '#86efac' : '#e2e8f0' }); X = 0.4 + w + 0.9; }
      const la = a.slice(R * p), lb = b.slice(R * q), x1 = X; la.forEach((t, i) => put(t.id, x1 + XW / 2, i)); lb.forEach((t, i) => put(t.id, x1 + (la.length ? wide(true) : 0) + Math.floor(i / 4) * ROW + 0.5, i % 4));
      if (la.length + lb.length) { const lw = (la.length ? wide(true) : 0) + Math.ceil(lb.length / 4) * ROW - G; S.tags.push({ x: x1 + lw / 2, t: 'left', c: M_C }); X = x1 + lw + 0.9; for (const t of [...la, ...lb]) S.at[t.id].o = 0.55; }
    }
  }
  S.w = X - 0.9; return S;
}
const STAGES: Record<Tiled['k'], number> = { terms: 4, paren: 3, out: 5, factor: 3 };
/** the tiles glide only once a step is taken: as the picture comes in, a lesson fits it into its room (`zoom`), and they would glide from that */
const useMoved = (key: string): boolean => { const [first] = useState(key); return key !== first; };
/** drawn at the size it is seen; its tiles are as big in every stage */
export function TileFig({ e, s, w, h, rows }: { e: Tiled; s: SxLook; w: number; h: number; /** a slider asks for other rows too: up to this many */ rows?: number }): ReactElement {
  const moved = useMoved(JSON.stringify([e, s])), tiles = tilesOf(e), S = sceneOf(e, s), own = Array.from({ length: STAGES[e.k] }, (_, st) => sceneOf(e, { st })), every = [...own, ...(e.k === 'factor' && rows ? Array.from({ length: rows - 1 }, (_, i) => sceneOf(e, { st: 1, rw: i + 2 })) : [])];
  const W = Math.max(...every.map(q => q.w)), H = Math.max(...every.map(q => q.h)), f0 = Math.max(16, Math.min(26, h * 0.1)), u = Math.min((w - 12) / W, (h - f0 * 2 - 10) / H, 58), left = (w - S.w * u) / 2, floor = (h + Math.max(S.h, ...own.map(q => q.h)) * u - f0 * 1.7) / 2, f = Math.min(f0, u * 0.95), serif = "Georgia, 'Times New Roman', serif";
  const face = (x: boolean, neg: boolean, shown: boolean) => { const fw = (x ? XW : 1) * u - 1; return (
    <g className="sx-face" style={{ transform: `scaleX(${shown ? 1 : 0})`, transitionDelay: shown ? '.34s' : '0s' }}>
      <rect x={-fw / 2} y={-u / 2 + 0.5} width={fw} height={u - 1} rx={u * 0.17} fill={`url(#sx-${x ? 'x' : 'n'}${neg ? 'm' : 'p'})`} stroke="rgba(0,0,0,.45)" strokeWidth={1} />
      <rect x={-fw / 2 + u * 0.12} y={-u / 2 + u * 0.09} width={fw - u * 0.24} height={u * 0.14} rx={u * 0.07} fill="#fff" opacity={0.35} />
      <text y={u * 0.2} textAnchor="middle" fontSize={u * (x ? 0.66 : 0.54)} fontWeight={800} fontStyle={x ? 'italic' : undefined} fontFamily={x ? serif : 'Inter, system-ui, sans-serif'} fill={x || neg ? '#fff' : '#3b2503'}>{`${neg ? '−' : ''}${x ? 'x' : '1'}`}</text>
    </g>
  ); };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className={`sx block mx-auto overflow-visible ${moved ? 'is-on' : ''}`} role="img" aria-label={S.tags.map(t => t.t).join(', ')}>
      <defs>{[['xp', '#c4b5fd', '#7c3aed', '#4c1d95'], ['np', '#ffe7a8', '#f2b84b', '#b07a1a'], ['xm', '#fda4af', '#e11d48', '#881337'], ['nm', '#fda4af', '#e11d48', '#881337']].map(([k, a, b, c]) => <linearGradient key={k} id={`sx-${k}`} x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor={a} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>)}</defs>
      {S.bags.map((b, i) => <rect key={i} className="sx-bag" style={{ transform: `translate(${left + b.x * u}px, ${floor - (b.y + 1 + G * 0.45) * u}px)`, opacity: b.o }} width={b.w * u} height={(1 + G * 0.9) * u} rx={u * 0.3} fill="rgba(96,165,250,.1)" stroke="#7dd3fc" strokeWidth={2} strokeDasharray="6 5" />)}
      {tiles.map((t, i) => { const q = S.at[t.id] ?? { x: 0, y: 0, o: 0 }, neg = S.red ? t.n1 : t.n0; return (
        <g key={t.id} data-sx-tile className="sx-tile" style={{ transform: `translate(${left + q.x * u}px, ${floor - (q.y + 0.5) * u}px) scale(${q.s ?? 1})`, opacity: q.o ?? 1, transitionDelay: `${(i % 8) * 0.03}s` }}>
          {face(t.x, t.n0, neg === t.n0)}{t.n0 !== t.n1 && face(t.x, t.n1, neg !== t.n0)}
        </g>
      ); })}
      {S.tags.map((t, i) => <text key={`${s.st}${s.rw}${i}${t.t}`} className="sx-tag" x={left + t.x * u} y={floor + f * 1.35} textAnchor="middle" fontSize={f} fontWeight={800} fontFamily="Inter, system-ui, sans-serif" fill={t.c}>{t.t}</text>)}
    </svg>
  );
}

// ——— a bar in equal parts: a price, or x ———
/** `n`: the parts of a whole; `a`: how many there are; `b`: how many come, or go (below 0); `most`: the room kept */
export type Bar = { n: number; a: number; b: number; name: string; tags: readonly [string, string, string]; most: number };
/** `cut`: the parts are seen; `add`: the others have come, or gone */
export type BarLook = { cut?: number; add?: number };
export const priceBar = ({ pc }: Price): Bar => ({ n: 10, a: 10, b: pc / 10, name: 'p', tags: ['p is all of it: 100%', 'each part is 10% of p', `${100 + pc}% of p = ${timesP(pc)}`], most: 15 });
export function BarFig({ e, s, w, h }: { e: Bar; s: BarLook; w: number; h: number }): ReactElement {
  const moved = useMoved(JSON.stringify([e, s])), pad = w * 0.03, u = (w - 2 * pad) / e.most, bh = Math.min(h * 0.27, u * 2.4, 86), y = h * 0.4, big = Math.max(15, Math.min(h * 0.1, 25)), cut = s.cut ?? 0, add = s.add ?? 0, id = 'sx-bar', all = e.a + Math.max(e.b, 0), x0 = (w - Math.max(e.n, e.b ? all : e.a) * u) / 2;
  const font = { fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 800 } as const, tag = add ? e.tags[2] : cut ? e.tags[1] : e.tags[0];
  return (
    <div className={`sx relative mx-auto ${moved ? 'is-on' : ''}`} style={{ width: w, height: h }} role="img" aria-label={tag}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-visible">
        <defs>{[['p', '#a5f3fc', '#0891b2', '#164e63'], ['a', '#ffe7a8', '#f2b84b', '#b07a1a'], ['m', '#fda4af', '#e11d48', '#881337']].map(([k, a, b, c]) => <linearGradient key={k} id={`${id}-${k}`} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor={a} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>)}</defs>
        <g className="sx-tile" style={{ transform: `translateX(${x0}px)` }}>
        <path d={`M1 ${y - 9} v-9 H${e.n * u - 1} v9`} fill="none" stroke="#7dd3fc" strokeWidth={2.5} strokeLinejoin="round" />
        <text x={(e.n * u) / 2} y={y - 28} textAnchor="middle" fontSize={big * 1.25} fontStyle="italic" fontWeight={800} fontFamily="Georgia, 'Times New Roman', serif" fill="#7dd3fc">{e.name}</text>
        <rect x={0} y={y - 3} width={e.n * u} height={bh + 6} rx={7} fill="#0f1720" stroke="#3f4c5a" strokeWidth={1.5} />
        {Array.from({ length: all }, (_, i) => { const more = i >= e.a, out = e.b < 0 && i >= e.a + e.b, away = out && add, gap = cut * Math.min(3, u * 0.12); return (
          <g key={i} className="sx-tile" style={{ transform: `translate(${i * u + (more && !add ? Math.min(u, 26) : 0)}px, ${y + (away ? bh * 0.3 : 0)}px)`, opacity: more ? (add ? 1 : 0) : away ? 0.28 : 1, transitionDelay: `${more ? (i - e.a) * 0.08 : out ? (e.a - 1 - i) * 0.08 : 0}s` }}>
            <rect x={gap / 2} width={u - gap} height={bh} rx={cut ? 4 : i === 0 || i === e.a - 1 ? 4 : 0} fill={`url(#${id}-${more ? 'a' : away ? 'm' : 'p'})`} />
          </g>
        ); })}
        <rect className="sx-bag" x={0} y={y} width={e.a * u} height={bh} rx={5} fill={`url(#${id}-p)`} style={{ opacity: cut ? 0 : 1 }} />
        </g>
      </svg>
      <div key={tag} className="sx-tag absolute inset-x-0 text-center font-extrabold whitespace-nowrap" style={{ bottom: h * 0.06, fontSize: big, color: add ? '#86efac' : '#e2e8f0', ...font }}>{fracNodes(tag)}</div>
    </div>
  );
}
/** a lesson's or a question's room */
export const sxRoom = (): { w: number; h: number } => (BIG() ? { w: 470, h: 250 } : { w: 330, h: 210 });
export const SxEl = ({ t }: { t: string }): ReactElement => <>{fracNodes(eqEl(t))}</>;
