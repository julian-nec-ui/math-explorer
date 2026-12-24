"use client";

// (it. 1060, Julian: "grade 8, Algebra › Working with Letters, chapter 2") Like terms — with algebra tiles: a bar is one x, a shorter
// bar one y, a small square one 1, a big square one x²; a red one is taken away. Tiles of the same kind are like terms: they slide
// together and are counted; a red and a plain one make zero and vanish; a product is rows of tiles (or, x · x, a square). Seven
// cases, the numbers from a seed. Every tile has a path — a start, then a move at each step of the story (`g`, `h` …), it may come
// in (`ap`) or vanish (`vz`) —, the figure only follows the story's parts. Used by the board (and later the lessons and the test)
import { type ReactElement, type ReactNode } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { Rad } from './pyGeo';

export type Kind = 'x' | 'y' | '1' | 'x2';
export const LT_TABS = ['Add', 'Take away', 'x and numbers', 'Two letters', 'Times', 'x times x', 'Brackets'] as const;
export const LT_COL = ['#a78bfa', '#f87171', '#fbbf24', '#2dd4bf', '#60a5fa', '#f472b6', '#4ade80'];
export const TILE_C: Record<Kind, [string, string]> = { x: ['#a78bfa', '#ddd6fe'], y: ['#2dd4bf', '#99f6e4'], '1': ['#fbbf24', '#fde68a'], x2: ['#60a5fa', '#bfdbfe'] };
export const NEG_C: [string, string] = ['#f87171', '#fecaca'];
/** a case: its numbers (a, b, c, d) and kind 0 … 6 */
export type LtEx = { k: number; a: number; b: number; c: number; d: number };
export const makeLt = (g: Rng, k: number): LtEx => {
  const r = (lo: number, hi: number) => g.int(lo, hi);
  if (k === 0) return { k, a: r(2, 5), b: r(2, 5), c: 0, d: 0 };
  if (k === 1) { const a = r(5, 8); return { k, a, b: r(1, a - 2), c: 0, d: 0 }; }
  if (k === 2) return { k, a: r(1, 4), b: r(1, 4), c: r(1, 4), d: r(1, 4) };
  if (k === 3) return { k, a: r(1, 3), b: r(1, 3), c: r(1, 3), d: r(1, 3) };
  if (k === 4) return { k, a: r(2, 4), b: r(2, 4), c: 0, d: 0 };
  if (k === 5) return { k, a: r(1, 3), b: r(2, 3), c: 0, d: 0 };
  return { k, a: r(2, 4), b: r(1, 3), c: 0, d: 0 };
};
export const ltExamples = (seed: number): LtEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 6151 + 3); return LT_TABS.map((_, k) => makeLt(g, k)); };

// ——— the words: the start, the middle step, the answer ———
const co = (n: number, v: string) => (n === 1 ? v : `${n}${v}`);
export function ltText(e: LtEx): { q: string; mid: string; ans: string; say: { q: string; ans: string } } {
  const { a, b, c, d } = e;
  switch (e.k) {
    case 0: return { q: `${co(a, 'x')} + ${co(b, 'x')}`, mid: `(${a} + ${b})x`, ans: co(a + b, 'x'), say: { q: `${a} x plus ${b} x`, ans: `${a + b} x` } };
    case 1: return { q: `${co(a, 'x')} − ${co(b, 'x')}`, mid: `(${a} − ${b})x`, ans: co(a - b, 'x'), say: { q: `${a} x minus ${b} x`, ans: `${a - b} x` } };
    case 2: return { q: `${co(a, 'x')} + ${c} + ${co(b, 'x')} + ${d}`, mid: `${co(a, 'x')} + ${co(b, 'x')} + ${c} + ${d}`, ans: `${co(a + b, 'x')} + ${c + d}`, say: { q: `${a} x plus ${c} plus ${b} x plus ${d}`, ans: `${a + b} x plus ${c + d}` } };
    case 3: return { q: `${co(a, 'x')} + ${co(b, 'y')} + ${co(c, 'x')} + ${co(d, 'y')}`, mid: `${co(a, 'x')} + ${co(c, 'x')} + ${co(b, 'y')} + ${co(d, 'y')}`, ans: `${co(a + c, 'x')} + ${co(b + d, 'y')}`, say: { q: `${a} x plus ${b} y plus ${c} x plus ${d} y`, ans: `${a + c} x plus ${b + d} y` } };
    case 4: return { q: `${a} · ${co(b, 'x')}`, mid: Array(a).fill(co(b, 'x')).join(' + '), ans: co(a * b, 'x'), say: { q: `${a} times ${b} x`, ans: `${a * b} x` } };
    case 5: return { q: `${co(a, 'x')} · ${co(b, 'x')}`, mid: `${a} · ${b} · x · x`, ans: co(a * b, 'x²'), say: { q: `${a} x times ${b} x`, ans: `${a * b} x squared` } };
    default: return { q: `${a}(x + ${b})`, mid: Array(a).fill(`(x + ${b})`).join(' + '), ans: `${co(a, 'x')} + ${a * b}`, say: { q: `${a} times, x plus ${b}`, ans: `${a} x plus ${a * b}` } };
  }
}
/** the value of the start and of the answer at x (and y) */
export function ltAt(e: LtEx, x: number, y = 3): { q: string; qv: number; ans: string; av: number } {
  const { a, b, c, d } = e, P = (n: number) => (n < 0 ? `(−${-n})` : `${n}`);
  switch (e.k) {
    case 0: return { q: `${a}·${P(x)} + ${b}·${P(x)}`, qv: a * x + b * x, ans: `${a + b}·${P(x)}`, av: (a + b) * x };
    case 1: return { q: `${a}·${P(x)} − ${b}·${P(x)}`, qv: a * x - b * x, ans: `${a - b}·${P(x)}`, av: (a - b) * x };
    case 2: return { q: `${a}·${P(x)} + ${c} + ${b}·${P(x)} + ${d}`, qv: a * x + c + b * x + d, ans: `${a + b}·${P(x)} + ${c + d}`, av: (a + b) * x + c + d };
    case 3: return { q: `${a}·${P(x)} + ${b}·${y} + ${c}·${P(x)} + ${d}·${y}`, qv: a * x + b * y + c * x + d * y, ans: `${a + c}·${P(x)} + ${b + d}·${y}`, av: (a + c) * x + (b + d) * y };
    case 4: return { q: `${a}·${b}·${P(x)}`, qv: a * b * x, ans: `${a * b}·${P(x)}`, av: a * b * x };
    case 5: return { q: `${a}·${P(x)} · ${b}·${P(x)}`, qv: a * x * b * x, ans: `${a * b}·${P(x)}²`, av: a * b * x * x };
    default: return { q: `${a}·(${P(x)} + ${b})`, qv: a * (x + b), ans: `${a}·${P(x)} + ${a * b}`, av: a * x + a * b };
  }
}

// the words in colour: numbers gold, letters in their tiles' colours, the signs grey
const serif = { fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic' as const };
export function LtT({ s }: { s: string }): ReactElement {
  // (it. 1065: a root's bar over all that is under it — a bracket, Δ, a number, x²)
  const m = s.match(/√(\([^()]*\)|Δ|[0-9.]+|x²|[a-zΔ]+)/);
  if (m && m.index !== undefined) { const inner = m[1].startsWith('(') ? m[1].slice(1, -1) : m[1]; return <span className="whitespace-nowrap">{m.index > 0 && <LtT s={s.slice(0, m.index)} />}<Rad><LtT s={inner} /></Rad>{m.index + m[0].length < s.length && <LtT s={s.slice(m.index + m[0].length)} />}</span>; }
  const parts = s.match(/x²|\d+|[xy]|[+−·=()]|\s+|./g) ?? [];
  return <span className="whitespace-nowrap">{parts.map((t, i) => /^\d+$/.test(t) ? <span key={i} style={{ color: '#f2b84b' }}>{t}</span>
    : t === 'x' ? <i key={i} style={{ color: '#c4b5fd', ...serif }}>x</i> : t === 'y' ? <i key={i} style={{ color: '#5eead4', ...serif }}>y</i> : t === 'x²' ? <i key={i} style={{ color: '#93c5fd', ...serif }}>x²</i>
    : /[+−·=]/.test(t) ? <span key={i} data-wand-op className="not-italic mx-[0.12em]" style={{ color: '#94a3b8' }}>{t}</span> : <span key={i} style={{ color: '#cbd5e1' }}>{t}</span>)}</span>;
}

// ——— the tiles' paths ———
type P2 = [number, number];
/** a tile: its kind, red (taken away), where it starts, its moves (at the story's part `key`, to a place), coming in, vanishing,
 * its number when counted (`n` the part that counts, `i` its place in the count), lying (an x on its side) */
export type Tile = { k: Kind; neg?: boolean; s: P2; path: [string, P2][]; d: number; ap?: [string, number]; vz?: string; cnt?: [string, number, number]; rot?: boolean };
export type Mark = { s: string; at: P2; on?: string; off?: string; big?: boolean };
const TD: Record<Kind, P2> = { x: [1, 2.4], y: [1, 1.7], '1': [1, 1], x2: [2.4, 2.4] };
export const tileSize = (k: Kind, rot = false): P2 => (rot ? [TD[k][1], TD[k][0]] : TD[k]);
const G = 0.22, GAP = 1.25;
// a row of tiles standing on y = 0, from x0; their centres
const row = (ks: Kind[], x0: number, base = 0): P2[] => { let x = x0; return ks.map(k => { const [w, h] = TD[k]; const c: P2 = [x + w / 2, base - h / 2]; x += w + G; return c; }); };
const rowW = (ks: Kind[]) => ks.reduce((s, k) => s + TD[k][0] + G, 0) - G;
const rep = <T,>(n: number, v: T): T[] => Array(n).fill(v);
// groups of tiles in a row with a sign between them, centred on 0: each group's centres, and the signs' places
function groups(gs: Kind[][], signs: string[], base = 0): { at: P2[][]; marks: P2[]; w: number } {
  const w = gs.reduce((s, g) => s + rowW(g), 0) + GAP * (gs.length - 1);
  let x = -w / 2; const at: P2[][] = [], marks: P2[] = [];
  gs.forEach((g, i) => { at.push(row(g, x, base)); x += rowW(g); if (i < gs.length - 1) { marks.push([x + GAP / 2, base - 0.7]); x += GAP; } });
  void signs;
  return { at, marks, w };
}
export function ltTiles(e: LtEx, line = false): { tiles: Tile[]; marks: Mark[] } {
  const { a, b, c, d } = e, T: Tile[] = [], M: Mark[] = [];
  const st = (k: Kind, s: P2, path: [string, P2][], dly: number, more: Partial<Tile> = {}): Tile => ({ k, s, path, d: dly, ...more });
  if (e.k === 0 || e.k === 2 || e.k === 3) {
    // the terms in their order, then sorted by kind, counted
    const terms: [Kind, number][] = e.k === 0 ? [['x', a], ['x', b]] : e.k === 2 ? [['x', a], ['1', c], ['x', b], ['1', d]] : [['x', a], ['y', b], ['x', c], ['y', d]];
    const kinds: Kind[] = e.k === 3 ? ['x', 'y'] : e.k === 2 ? ['x', '1'] : ['x'];
    const S = groups(terms.map(([k, n]) => rep(n, k)), []);
    const tot = kinds.map(k => terms.filter(t => t[0] === k).reduce((s, t) => s + t[1], 0)), E = groups(kinds.map((k, i) => rep(tot[i], k)), []);
    const used = kinds.map(() => 0);
    terms.forEach(([k], ti) => S.at[ti].forEach((p, j) => { const gi = kinds.indexOf(k), q = used[gi]++; T.push(st(k, p, [['g', E.at[gi][q]]], (gi * 0.18 + q * 0.03) % 0.5, { cnt: [gi ? 'n2' : 'n', q, tot[gi]] })); void j; }));
    S.marks.forEach(m => M.push({ s: '+', at: m, off: 'g' }));
    E.marks.forEach(m => M.push({ s: '+', at: m, on: 'g' }));
  } else if (e.k === 1) {
    // a plain ones and b red ones: each red one goes onto a plain one, the pair vanishes, the rest come together
    const S = groups([rep(a, 'x'), rep(b, 'x')], []), left = a - b, E = groups([rep(left, 'x')], []);
    S.at[0].forEach((p, i) => { const pair = i >= left; T.push(st('x', p, pair ? [] : [['h', E.at[0][i]]], 0, pair ? { vz: 'z' } : { cnt: ['n', i, left] })); });
    S.at[1].forEach((p, j) => { const to = S.at[0][left + j]; T.push(st('x', p, [['g', [to[0], to[1] - 0.18]]], j * 0.06, { neg: true, vz: 'z' })); });
    M.push({ s: '−', at: S.marks[0], off: 'g' });
  } else if (e.k === 4 && line) {
    // (a wide figure: the copies stand beside it, a + between them — as the words say: bx + bx + …)
    const E = groups(rep(a, rep(b, 'x' as Kind)), []), S0 = groups([rep(b, 'x')], []);
    E.at.forEach((g, r) => g.forEach((p, j) => { const dl = r === 0 ? 0 : ((r - 1) / Math.max(1, a - 1)) * 0.5; T.push(st('x', S0.at[0][j], [['g', p]], dl, { ...(r ? { ap: ['g', dl] as [string, number] } : {}), cnt: ['n', r * b + j, a * b] })); }));
    E.marks.forEach(m => M.push({ s: '+', at: m, on: 'g' }));
    M.push({ s: `× ${a}`, at: [S0.w / 2 + 1.6, -1.2], off: 'g', big: true });
  } else if (e.k === 4) {
    // one row, a times: the copies come down under it
    const w = rowW(rep(b, 'x')), rh = TD.x[1] + 0.35, top = -(a - 1) * rh / 2;
    for (let r = 0; r < a; r++) row(rep(b, 'x'), -w / 2, top + r * rh + TD.x[1] / 2).forEach((p, j) => {
      const p0: P2 = [p[0], top + TD.x[1] / 2 - TD.x[1] / 2];
      T.push(r === 0 ? st('x', [p0[0] - 0.0, p0[1]], [['g', p]], 0, { cnt: ['n', j, a * b] }) : st('x', p0, [['g', p]], (r - 1) / Math.max(1, a - 1) * 0.5, { ap: ['g', (r - 1) / Math.max(1, a - 1) * 0.5], cnt: ['n', r * b + j, a * b] }));
    });
    M.push({ s: `× ${a}`, at: [w / 2 + 1.6, top + TD.x[1] / 2 - TD.x[1] / 2], off: 'g', big: true });
  } else if (e.k === 5) {
    // a bars lying along the top, b standing on the left: the rectangle they frame filled with x² squares
    const S2 = TD.x2[0], g2 = 0.12, W = a * S2 + (a - 1) * g2, H = b * S2 + (b - 1) * g2, ox = -W / 2 + 0.7, oy = -H / 2 + 0.6;
    for (let j = 0; j < a; j++) T.push(st('x', [ox + j * (S2 + g2) + S2 / 2, oy - 0.5 - 0.25], [], 0, { rot: true }));
    for (let i = 0; i < b; i++) T.push(st('x', [ox - 0.5 - 0.25, oy + i * (S2 + g2) + S2 / 2], [], 0));
    for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const q = i * a + j; T.push(st('x2', [ox + j * (S2 + g2) + S2 / 2, oy + i * (S2 + g2) + S2 / 2], [], 0, { ap: ['g', (q / Math.max(1, a * b - 1)) * 0.6], cnt: ['n', q, a * b] })); }
    M.push({ s: `${a}x`, at: [ox + W / 2, oy - 1.9], big: true }, { s: `${b}x`, at: [ox - 2.1, oy + H / 2], big: true });
  } else if (e.k === 6 && line) {
    // (a wide figure: the copies beside it with a + between; then the bars to one group, the small squares to the other)
    const one: Kind[] = ['x', ...rep(b, '1' as Kind)], E = groups(rep(a, one), []), S0 = groups([one], []), F = groups([rep(a, 'x'), rep(a * b, '1')], []);
    E.at.forEach((g, r) => g.forEach((p, j) => { const k = one[j], dl = r === 0 ? 0 : ((r - 1) / Math.max(1, a - 1)) * 0.5; T.push(st(k, S0.at[0][j], [['g', p], ['h', k === 'x' ? F.at[0][r] : F.at[1][r * b + j - 1]]], dl, { ...(r ? { ap: ['g', dl] as [string, number] } : {}), cnt: k === 'x' ? ['n', r, a] : ['n2', r * b + j - 1, a * b] })); }));
    E.marks.forEach(m => M.push({ s: '+', at: m, on: 'g', off: 'h' }));
    F.marks.forEach(m => M.push({ s: '+', at: m, on: 'h' }));
    M.push({ s: `${a} ×`, at: [-S0.w / 2 - 1.9, -0.9], off: 'g', big: true }, { s: '(', at: [-S0.w / 2 - 0.55, -0.9], off: 'g', big: true }, { s: ')', at: [S0.w / 2 + 0.55, -0.9], off: 'g', big: true });
  } else {
    // (x + b), a times: the copies come down; then the bars go left (one row) and the small squares right (a rows of b)
    const one: Kind[] = ['x', ...rep(b, '1' as Kind)], w = rowW(one), rh = TD.x[1] + 0.35, top = -(a - 1) * rh / 2;
    const Wx = rowW(rep(a, 'x')), Wu = b * (1 + G) - G, L0 = -(Wx + GAP + Wu) / 2, ux0 = L0 + Wx + GAP;
    const xAt = (r: number): P2 => [L0 + r * (1 + G) + 0.5, 0];
    const uAt = (i: number): P2 => { const r = Math.floor(i / b), cc = i % b; return [ux0 + 0.5 + cc * (1 + G), top + r * rh + TD.x[1] / 2 - 0.5]; };
    for (let r = 0; r < a; r++) row(one, -w / 2, top + r * rh + TD.x[1] / 2).forEach((p, j) => {
      const k = one[j], p0: P2 = [p[0], top + TD.x[1] / 2 - (k === 'x' ? TD.x[1] / 2 : 0.5)], dl = r === 0 ? 0 : ((r - 1) / Math.max(1, a - 1)) * 0.5;
      T.push(st(k, p0, [['g', p], ['h', k === 'x' ? xAt(r) : uAt(r * b + j - 1)]], dl, { ...(r ? { ap: ['g', dl] as [string, number] } : {}), cnt: k === 'x' ? ['n', r, a] : ['n2', r * b + j - 1, a * b] }));
    });
    const y0 = top + TD.x[1] / 2 - 0.9;
    M.push({ s: `${a} ×`, at: [-w / 2 - 1.9, y0], off: 'g', big: true }, { s: '(', at: [-w / 2 - 0.55, y0], off: 'g', big: true }, { s: ')', at: [w / 2 + 0.55, y0], off: 'g', big: true });
    M.push({ s: '+', at: [L0 + Wx + GAP / 2, 0], on: 'h' });
  }
  return { tiles: T, marks: M };
}
// the order of the parts at rest (one run of them, as the story does)
export const REST: string[][] = [['g', 'n'], ['g', 'z', 'h', 'n'], ['g', 'n', 'n2'], ['g', 'n', 'n2'], ['g', 'n'], ['g', 'n'], ['g', 'h', 'n', 'n2']];

const ease = (v: number) => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
const cl = (v: number) => Math.max(0, Math.min(1, v));
// (the room every place of every tile needs, start to end, and the tile size that fits it)
function fitOf(L: { tiles: Tile[]; marks: Mark[] }, w: number, h: number) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  L.tiles.forEach(t => [t.s, ...t.path.map(q => q[1])].forEach(q => { const [tw, th] = tileSize(t.k, t.rot); x0 = Math.min(x0, q[0] - tw / 2); x1 = Math.max(x1, q[0] + tw / 2); y0 = Math.min(y0, q[1] - th / 2); y1 = Math.max(y1, q[1] + th / 2); }));
  L.marks.forEach(m => { x0 = Math.min(x0, m.at[0] - 1.2); x1 = Math.max(x1, m.at[0] + 1.2); y0 = Math.min(y0, m.at[1] - 0.8); y1 = Math.max(y1, m.at[1] + 0.8); });
  return { x0, x1, y0, y1, u: Math.min((w - 16) / (x1 - x0 + 0.6), (h - 10) / (y1 - y0 + 0.6), 90) };
}
export function TileFig({ e, p, w, h }: { e: LtEx; p: Record<string, number>; w: number; h: number }): ReactElement {
  // (it. 1060, Julian: "use the drawing room well") rows under each other, or side by side — whichever gives the bigger tiles
  const A = ltTiles(e), B = e.k === 4 || e.k === 6 ? ltTiles(e, true) : null, fa = fitOf(A, w, h), fb = B ? fitOf(B, w, h) : null;
  const { tiles, marks } = fb && fb.u > fa.u ? B! : A, { x0, x1, y0, y1, u } = fb && fb.u > fa.u ? fb : fa;
  const cx = w / 2 - ((x0 + x1) / 2) * u, cy = h / 2 - ((y0 + y1) / 2) * u;
  const X = (v: number) => cx + v * u, Y = (v: number) => cy + v * u, fs = Math.max(10, u * 0.5);
  const at = (t: Tile): P2 => { let q = t.s; t.path.forEach(([key, to]) => { const v = ease(cl(((p[key] ?? 0) - t.d) / Math.max(0.3, 1 - t.d))); q = [q[0] + (to[0] - q[0]) * v, q[1] + (to[1] - q[1]) * v]; }); return q; };
  return (
    <svg data-lt-fig viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-visible" role="img" aria-label="algebra tiles">
      {marks.map((m, i) => { const o = (m.on ? cl(((p[m.on] ?? 0) - 0.6) / 0.4) : 1) * (m.off ? 1 - cl((p[m.off] ?? 0) / 0.3) : 1); return o > 0.01 && <text key={`m${i}`} x={X(m.at[0])} y={Y(m.at[1])} textAnchor="middle" dominantBaseline="middle" fontSize={fs * (m.big ? 1.6 : 1.9)} fontWeight={800} fill="#cbd5e1" opacity={o} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{m.s}</text>; })}
      {tiles.map((t, i) => {
        const [tw, th] = tileSize(t.k, t.rot), q = at(t), ap = t.ap ? cl(((p[t.ap[0]] ?? 0) - t.ap[1]) / 0.22) : 1, vz = t.vz ? p[t.vz] ?? 0 : 0, o = ap * (1 - vz);
        if (o <= 0.01) return null;
        const [fc, lc] = t.neg ? NEG_C : TILE_C[t.k], sc = (0.7 + 0.3 * ap) * (1 - 0.5 * vz), W = tw * u * sc - 2, H = th * u * sc - 2;
        const num = t.cnt ? cl(((p[t.cnt[0]] ?? 0) * t.cnt[2] - t.cnt[1]) / 0.9) : 0;
        const lab = t.k === 'x2' ? 'x²' : t.k === '1' ? (t.neg ? '−1' : '1') : t.neg ? `−${t.k}` : t.k;
        return (
          <g key={i} opacity={o} transform={`translate(${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)})`}>
            <rect x={-W / 2} y={-H / 2 + 3} width={W} height={H} rx={Math.min(6, u * 0.14)} fill="#000" opacity={0.35} />
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={Math.min(6, u * 0.14)} fill={`color-mix(in srgb, ${fc} 62%, #0b1018)`} stroke={lc} strokeWidth={1.4} />
            <rect x={-W / 2 + 2} y={-H / 2 + 2} width={W - 4} height={Math.max(2, H * 0.22)} rx={Math.min(4, u * 0.1)} fill="#fff" opacity={0.13} />
            {num < 0.05 && u > 16 && <text x={0} y={1} textAnchor="middle" dominantBaseline="middle" fontSize={Math.min(fs, Math.min(W, H) * 0.62)} fontWeight={800} fill="#f8fafc" style={{ ...(t.k === '1' ? {} : serif), fontFamily: t.k === '1' ? 'Inter, system-ui, sans-serif' : serif.fontFamily }}>{lab}</text>}
            {num >= 0.05 && t.cnt && <text x={0} y={1} textAnchor="middle" dominantBaseline="middle" fontSize={Math.min(fs * 1.05, Math.min(W, H) * 0.66)} fontWeight={900} fill="#fde68a" opacity={num} style={{ fontFamily: 'Inter, system-ui, sans-serif', paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 3 }}>{t.cnt[1] + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
}
/** a card's little picture: the case's tiles, drawn small */
export function LtIcon({ k, c }: { k: number; c: string }): ReactNode {
  const r = (x: number, y: number, w2: number, h2: number, col = c) => <rect key={`${x}-${y}-${w2}`} x={x} y={y} width={w2} height={h2} rx={1.6} fill={`color-mix(in srgb, ${col} 55%, transparent)`} stroke={col} strokeWidth={1.2} />;
  const els: ReactElement[] = k === 0 ? [r(4, 6, 6, 16), r(12, 6, 6, 16), r(24, 6, 6, 16), r(32, 6, 6, 16), r(40, 6, 6, 16)]
    : k === 1 ? [r(6, 6, 6, 16), r(14, 6, 6, 16), r(22, 6, 6, 16), r(32, 6, 6, 16, '#f87171'), r(40, 6, 6, 16, '#f87171')]
    : k === 2 ? [r(4, 6, 6, 16), r(12, 16, 6, 6, '#fbbf24'), r(20, 6, 6, 16), r(28, 16, 6, 6, '#fbbf24'), r(36, 16, 6, 6, '#fbbf24')]
    : k === 3 ? [r(4, 6, 6, 16), r(12, 10, 6, 12, '#2dd4bf'), r(20, 6, 6, 16), r(28, 10, 6, 12, '#2dd4bf'), r(36, 6, 6, 16)]
    : k === 4 ? [r(10, 2, 6, 12), r(18, 2, 6, 12), r(26, 2, 6, 12), r(10, 16, 6, 12), r(18, 16, 6, 12), r(26, 16, 6, 12)]
    : k === 5 ? [r(16, 1, 12, 5), r(30, 1, 12, 5), r(8, 8, 5, 12), r(16, 8, 12, 12, '#60a5fa'), r(30, 8, 12, 12, '#60a5fa')]
    : [r(8, 4, 5, 12), r(15, 10, 6, 6, '#fbbf24'), r(23, 10, 6, 6, '#fbbf24'), r(8, 17, 5, 12), r(15, 23, 6, 6, '#fbbf24'), r(23, 23, 6, 6, '#fbbf24')];
  return <svg width={48} height={30} viewBox="0 0 48 30" aria-hidden="true">{els}</svg>;
}
