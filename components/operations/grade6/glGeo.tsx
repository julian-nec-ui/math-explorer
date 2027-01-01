"use client";

// (it. 1237, Julian: the American plan, step 2) GCF & LCM, grade 6 (6.NS.4): a number laid out in equal rows, two lists of factors, two who jump along a line, a tree down to the
// primes, the primes in two circles, one factor pulled out of a sum. The first number is blue, the second one warm, what both have in common gold, the answer green: the same in
// the picture, in the sentence (NlEl) and in the lines. Every number of a picture's state glides to its place (useGlide). Used by the board, the lessons and the tests
import type { ReactElement } from 'react';
import { pw } from '../../math/power';
import { useGlide } from '../grade7/tiGeo';
import { T } from './bxGeo';
import { Frame, HI_C, LO_C, OK_C, Z_C, cl, fsOf, mixN, soft } from './nlGeo';

/** the subject's */
export const GL_C = '#b9c58d';
export const gcfOf = (a: number, b: number): number => (b ? gcfOf(b, a % b) : a), lcmOf = (a: number, b: number): number => (a / gcfOf(a, b)) * b;
export const factorsOf = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
/** 12: [1, 12], [2, 6], [3, 4] */
export const pairsOf = (n: number): [number, number][] => factorsOf(n).filter(d => d * d <= n).map(d => [d, n / d]);
export const primesOf = (n: number): number[] => { const o: number[] = []; let m = n; for (let p = 2; m > 1; p++) while (m % p === 0) { o.push(p); m /= p; } return o; };
export const isPrime = (n: number): boolean => n > 1 && primesOf(n).length === 1;
/** the primes both have, the ones only the first one has, only the second one */
export const shareOf = (a: number, b: number): { both: number[]; left: number[]; right: number[] } => { const A = primesOf(a), right = primesOf(b), both: number[] = [], left: number[] = []; for (const p of A) { const i = right.indexOf(p); if (i >= 0) { both.push(p); right.splice(i, 1); } else left.push(p); } return { both, left, right }; };
/** 36 → 2² · 3² */
export const pows = (n: number): string => { const v = primesOf(n); return [...new Set(v)].map(p => { const k = v.filter(x => x === p).length; return k > 1 ? pw(p, k) : `${p}`; }).join(' · '); };
export const prod = (v: readonly number[]): number => v.reduce((a, b) => a * b, 1);

const Chip = ({ x, y, r, t, c, o = 1, big = 0 }: { x: number; y: number; r: number; t: string; c: string; o?: number; /** 0 … 1: it stands out */ big?: number }): ReactElement | null => { if (o < 0.01) return null; const k = r * (1 + 0.12 * big), f = Math.min(r * 1.02, (r * 2.9) / Math.max(1.6, t.length)); return <g opacity={o}><circle cx={x} cy={y} r={k} fill="#101821" /><circle cx={x} cy={y} r={k} fill={c} fillOpacity={0.2 + 0.16 * big} stroke={c} strokeWidth={2.4 + big} /><T x={x} y={y + f * 0.36} f={f} c={c} t={t} /></g>; };

// ════════ 1. a number in equal rows ════════
/** `n`: the squares are there; `r`: in so many rows; `got`: so many pairs of factors are found */
export type RowsLook = { n?: number; r?: number; got?: number };
export function RowsFig({ n, s, w, h }: { n: number; s: RowsLook; w: number; h: number }): ReactElement {
  const r = s.r ?? 1, q = Math.floor(n / r), left = n - q * r, f = fsOf(h), P = pairsOf(n), F = factorsOf(n), y1 = h * 0.72, cols = q + (left ? 1.4 : 0), u = Math.min((w * 0.8) / cols, (y1 - f * 1.9) / r, 36), W = q * u, x0 = (w - cols * u) / 2, y0 = f * 1.5 + (y1 - f * 1.5 - r * u) / 2, at = Array.from({ length: n }, (_, i): [number, number] => (i < q * r ? [x0 + (i % q) * u, y0 + Math.floor(i / q) * u] : [x0 + (q + 0.4) * u, y0 + (i - q * r) * u]));
  const G = useGlide({ n: s.n ?? 0, got: (s.got ?? 0) / 8, u: u / 40, tx: (x0 + W / 2) / w, ty: (y0 - 7) / h, sx: (x0 - 9) / w, sy: (y0 + (r * u) / 2) / h, ...Object.fromEntries(at.flatMap(([x, y], i) => [[`x${i}`, x / w], [`y${i}`, y / h]])) }, 1100) as Record<string, number>, U = G.u * 40, cr = Math.min((w * 0.94) / (F.length * 2.3), h * 0.085, 21), cx = (i: number): number => w / 2 + (i - (F.length - 1) / 2) * cr * 2.3;
  return <Frame w={w} h={h} label={`${n} squares in ${r} rows of ${q}${left ? `, ${left} left over` : ''}; the factors of ${n}: ${F.join(', ')}`}>
    {at.map((_, i) => { const o = soft(cl(G.n * n * 1.02 - i)), over = i >= q * r; return o < 0.01 ? null : <rect key={i} x={G[`x${i}`] * w + 1.4} y={G[`y${i}`] * h + 1.4 - (1 - o) * 14} width={U - 2.8} height={U - 2.8} rx={Math.min(5, U * 0.15)} fill={over ? HI_C : LO_C} fillOpacity={0.34} stroke={over ? HI_C : LO_C} strokeWidth={1.8} opacity={o} />; })}
    <g opacity={cl(G.n * 3 - 2)}><T x={G.tx * w} y={G.ty * h} f={f} c={left ? '#dbe4ee' : OK_C} t={`${q}`} /><T x={G.sx * w} y={G.sy * h + f * 0.36} f={f} c={left ? '#dbe4ee' : OK_C} t={`${r}`} a="end" />{left > 0 && <T x={Math.min(x0 + (q + 0.4) * u + u / 2, w - f * 3.2)} y={y0 + Math.max(left, r) * u + f * 1.05} f={f * 0.95} c={HI_C} t={`${left} left over`} />}</g>
    {F.map((d, i) => { const k = P.findIndex(p => p.includes(d)), o = cl(G.got * 8 - k), now = s.r !== undefined && (d === r || (!left && d === q)); return <g key={d}><circle cx={cx(i)} cy={h * 0.89} r={cr} fill="none" stroke="#3a4a5c" strokeWidth={1.6} strokeDasharray="4 4" opacity={(1 - o) * cl(G.n * 3 - 2)} /><Chip x={cx(i)} y={h * 0.89} r={cr} t={`${d}`} c={now ? OK_C : Z_C} o={o} big={now ? 1 : 0} /></g>; })}
  </Frame>;
}

// ════════ 2. two lists of factors ════════
/** `a`, `b`: the factors of each; `com`: the ones in both lists; `best`: the greatest of them; `at`: a number that is tried */
export type ListsLook = { a?: number; b?: number; com?: number; best?: number; at?: number };
export function ListsFig({ a, b, s, w, h }: { a: number; b: number; s: ListsLook; w: number; h: number }): ReactElement {
  const A = factorsOf(a), B = factorsOf(b), all = [...new Set([...A, ...B])].sort((x, y) => x - y), g = gcfOf(a, b), G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, com: s.com ?? 0, best: s.best ?? 0 }, 1500), f = fsOf(h), left = Math.max(`${a}`.length, `${b}`.length) * f * 0.75 + 20, step = (w - left - 6) / all.length, r = Math.min(step * 0.44, h * 0.1, 23), X = (d: number): number => left + (all.indexOf(d) + 0.5) * step, ya = h * 0.27, yb = h * 0.66;
  const row = (v: number[], y: number, c: string, o: number, n: number): ReactElement => <g><T x={left - 14} y={y + f * 0.42} f={f * 1.2} c={c} t={`${n}`} a="end" o={cl(0.35 + o * 3)} />{v.map((d, i) => { const both = a % d === 0 && b % d === 0, top = d === g, k = cl(o * v.length * 1.02 - i), lit = both ? G.com : 0, tried = s.at === d; return <Chip key={d} x={X(d)} y={y - (1 - soft(k)) * 14} r={r} t={`${d}`} c={tried || (top && G.best > 0.5) ? OK_C : lit > 0.5 ? Z_C : c} o={soft(k) * (both ? 1 : 1 - 0.62 * G.com)} big={tried || top ? Math.max(tried ? 1 : 0, G.best) : 0} />; })}</g>;
  return <Frame w={w} h={h} label={`the factors of ${a}: ${A.join(', ')}; of ${b}: ${B.join(', ')}; the greatest in both is ${g}`}>
    {all.filter(d => a % d === 0 && b % d === 0).map((d, i, v) => { const o = cl(G.com * v.length * 1.02 - i), top = d === g; return <line key={d} x1={X(d)} x2={X(d)} y1={ya + r + 3} y2={mixN(ya + r + 3, yb - r - 3, soft(o))} stroke={top && G.best > 0.5 ? OK_C : Z_C} strokeWidth={top && G.best > 0.5 ? 4 : 2.4} strokeLinecap="round" opacity={o * 0.85} />; })}
    {row(A, ya, LO_C, G.a, a)}{row(B, yb, HI_C, G.b, b)}
    <T x={cl(X(g), f * 5, w - f * 5)} y={h * 0.95} f={f * 1.1} c={OK_C} t={`the greatest: ${g}`} o={G.best} />
  </Frame>;
}

// ════════ 3. two who jump ════════
/** `a`, `b`: how far each has jumped; `meet`: where both land; `v`: the second one's jumps are of another length */
export type JumpLook = { a?: number; b?: number; meet?: number; v?: number };
export function JumpsFig({ a, b: b0, s, w, h }: { a: number; b: number; s: JumpLook; w: number; h: number }): ReactElement {
  const b = s.v ?? b0, L = lcmOf(a, b), M = L * 2 <= 40 ? L * 2 : L, G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, meet: s.meet ?? 0 }, 2100), f = fsOf(h), left = f * 2.1, u = (w - left - f * 1.1) / M, X = (v: number): number => left + v * u, y1 = h * 0.33, y2 = h * 0.8;
  const lane = (d: number, y: number, c: string, t: number): ReactElement => { const n = M / d, up = Math.min(d * u * 0.5, h * 0.19), nf = cl(f * 0.86, 11.5, 17), every = Math.max(1, Math.ceil((`${M}`.length * nf * 0.62 + 7) / (d * u))); return <g><line x1={X(0) - 4} x2={X(M) + 6} y1={y} y2={y} stroke="#8fa0b3" strokeWidth={2.4} strokeLinecap="round" /><T x={left - 13} y={y + f * 0.36} f={f * 1.15} c={c} t={`${d}`} a="end" />
    {Array.from({ length: n }, (_, i) => { const o = cl(t * n * 1.02 - i), x0 = X(i * d), x1 = X((i + 1) * d), v = (i + 1) * d, both = v % L === 0, lit = both && G.meet > 0.5, show = both || ((i + 1) % every === 0 && Math.abs(Math.round(v / L) * L - v) * u > `${M}`.length * nf * 0.62 + 6); return <g key={i}><path d={`M${x0} ${y - 2} Q${(x0 + x1) / 2} ${y - 2 - up * 2} ${x1} ${y - 2}`} fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - soft(o)} opacity={o > 0.01 ? 0.95 : 0} /><circle cx={x1} cy={y} r={lit ? 6.5 : 4} fill={lit ? (v === L ? OK_C : Z_C) : c} opacity={cl(o * 3 - 2)} />{show && <T x={x1} y={y + 9 + nf} f={lit ? nf * 1.15 : nf} c={lit ? (v === L ? OK_C : Z_C) : c} t={`${v}`} o={cl(o * 3 - 2)} />}</g>; })}</g>; };
  return <Frame w={w} h={h} label={`jumps of ${a} and jumps of ${b}: both land on ${L} first`}>
    {Array.from({ length: M / L }, (_, i) => (i + 1) * L).map(v => <line key={v} x1={X(v)} x2={X(v)} y1={y1 + f * 1.55} y2={mixN(y1 + f * 1.55, y2 - 9, soft(G.meet))} stroke={v === L ? OK_C : Z_C} strokeWidth={v === L ? 3.4 : 2.4} strokeDasharray="6 5" strokeLinecap="round" opacity={cl(G.meet * 3)} />)}
    {lane(a, y1, LO_C, G.a)}{lane(b, y2, HI_C, G.b)}
  </Frame>;
}

// ════════ 4. down to the primes ════════
export type Twig = { n: number; kids?: readonly [Twig, Twig] };
/** split into two factors as equal as can be, again and again */
export const treeOf = (n: number): Twig => { const p = pairsOf(n).slice(1).at(-1); return p ? { n, kids: [treeOf(p[0]), treeOf(p[1])] } : { n }; };
type Spot = { n: number; x: number; d: number; from?: [number, number]; leaf: boolean };
const spotsOf = (t: Twig): { spots: Spot[]; leaves: number; deep: number } => { let at = 0, deep = 0; const spots: Spot[] = []; const go = (q: Twig, d: number): number => { deep = Math.max(deep, d); if (!q.kids) { const x = at++; spots.push({ n: q.n, x, d, leaf: true }); return x; } const a = go(q.kids[0], d + 1), b = go(q.kids[1], d + 1), x = (a + b) / 2; for (const s of spots) if (s.d === d + 1 && !s.from && (s.x === a || s.x === b)) s.from = [x, d]; spots.push({ n: q.n, x, d, leaf: false }); return x; }; go(t, 0); return { spots, leaves: at, deep }; };
/** `k`: so many times it was split (0: only the number); `lit`: the primes shine */
export type TreeLook = { k?: number; lit?: number };
export function TreeFig({ n, s, w, h }: { n: number; s: TreeLook; w: number; h: number }): ReactElement {
  const { spots, leaves, deep } = spotsOf(treeOf(n)), G = useGlide({ k: (s.k ?? 0) / 6, lit: s.lit ?? 0 }, 1300), K = G.k * 6, f = fsOf(h), r = Math.min(h / (deep + 1) * 0.34, (w * 0.86) / leaves * 0.36, 30), step = Math.min((w * 0.92 - 2 * r) / Math.max(1, leaves - 1), r * 4.2), x0 = w / 2 - ((leaves - 1) * step) / 2, gap = (h - 2 * r * 1.2 - 4) / Math.max(1, deep), X = (x: number): number => x0 + x * step, Y = (d: number): number => r * 1.2 + 2 + d * Math.min(gap, r * 3.1) + Math.max(0, gap - r * 3.1) * deep * 0.3;
  return <Frame w={w} h={h} label={`${n} = ${primesOf(n).join(' · ')}`}>
    {spots.map((q, i) => { const o = cl(K - q.d + 1); return q.from && o > 0.01 ? <line key={`l${i}`} x1={X(q.from[0])} y1={Y(q.from[1]) + r} x2={mixN(X(q.from[0]), X(q.x), soft(o))} y2={mixN(Y(q.from[1]) + r, Y(q.d) - r, soft(o))} stroke="#7f91a5" strokeWidth={2.4} strokeLinecap="round" /> : null; })}
    {spots.map((q, i) => { const o = q.d ? cl((K - q.d + 1) * 2 - 1) : 1; return <Chip key={i} x={X(q.x)} y={Y(q.d)} r={r} t={`${q.n}`} c={q.leaf ? (G.lit > 0.5 ? OK_C : Z_C) : LO_C} o={o * (q.leaf ? 1 : 1 - 0.45 * G.lit)} big={q.leaf ? G.lit : 0} />; })}
    {spots.length === 1 && <T x={w / 2} y={h * 0.8} f={f} c={OK_C} t="a prime number" o={G.lit} />}
  </Frame>;
}

// ════════ 5. the primes in two circles ════════
/** `a`, `b`: the primes of each, in its own circle; `mid`: what both have goes into the middle; `gcf`: the middle shines; `lcm`: all of them */
export type RingsLook = { a?: number; b?: number; mid?: number; gcf?: number; lcm?: number };
export function RingsFig({ a, b, s, w, h }: { a: number; b: number; s: RingsLook; w: number; h: number }): ReactElement {
  const { both, left, right } = shareOf(a, b), G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, mid: s.mid ?? 0, gcf: s.gcf ?? 0, lcm: s.lcm ?? 0 }, 1500), f = fsOf(h), H = h - f * 2.7, R = Math.min(H / 2, w * 0.29), cy = f * 1.25 + R, dx = R * 0.56, cx = w / 2, r = Math.min(R * 0.19, 21), g = prod(both), L = lcmOf(a, b), t = soft(G.mid);
  /** the k-th of m, in a small heap around (x, cy) */
  const heap = (k: number, m: number, x: number): [number, number] => { const two = m > 3, rows = two ? Math.ceil(m / 2) : m, row = two ? Math.floor(k / 2) : k, last = two && m % 2 === 1 && k === m - 1; return [x + (two && !last ? (k % 2 ? 1 : -1) * r * 1.12 : 0), cy + (row - (rows - 1) / 2) * r * 2.3]; };
  const xl = cx - dx - R * 0.42, xr = cx + dx + R * 0.42, A = [...left, ...both], B = [...right, ...both], show = (p: number, k: number, all: number[], own: number[], x: number, c: string, o: number, side: number): ReactElement => { const shared = k >= own.length, [x0, y0] = heap(k, all.length, x), [x1, y1] = shared ? heap(k - own.length, both.length, cx) : heap(k, own.length, x), on = cl(o * all.length * 1.02 - k), lit = shared ? Math.max(G.gcf, G.lcm) : G.lcm, hid = shared && side && t > 0.985; return <Chip key={`${side}${k}`} x={mixN(x0, x1, t)} y={mixN(y0, y1, t) - Math.sin(Math.PI * (shared ? t : 0)) * r} r={r} t={`${p}`} c={lit > 0.5 ? OK_C : shared && t > 0.5 ? Z_C : c} o={hid ? 0 : soft(on) * (shared ? 1 : 1 - 0.55 * G.gcf * (1 - G.lcm))} big={lit} />; };
  return <Frame w={w} h={h} label={`the primes of ${a}: ${primesOf(a).join(', ')}; of ${b}: ${primesOf(b).join(', ')}; in both: ${both.join(', ') || 'none'}`}>
    <circle cx={cx - dx} cy={cy} r={R} fill={LO_C} fillOpacity={0.09 + 0.08 * G.lcm} stroke={LO_C} strokeWidth={2.6} /><circle cx={cx + dx} cy={cy} r={R} fill={HI_C} fillOpacity={0.09 + 0.08 * G.lcm} stroke={HI_C} strokeWidth={2.6} />
    {G.gcf > 0.01 && (() => { const k = Math.sqrt(R * R - dx * dx); return <path d={`M${cx} ${cy - k} A${R} ${R} 0 0 1 ${cx} ${cy + k} A${R} ${R} 0 0 1 ${cx} ${cy - k}Z`} fill={OK_C} opacity={0.24 * G.gcf * (1 - 0.6 * G.lcm)} />; })()}
    <T x={cx - dx - R * 0.5} y={f * 0.92} f={f * 1.15} c={LO_C} t={`${a}`} /><T x={cx + dx + R * 0.5} y={f * 0.92} f={f * 1.15} c={HI_C} t={`${b}`} />
    {B.map((p, k) => show(p, k, B, right, xr, HI_C, G.b, 1))}{A.map((p, k) => show(p, k, A, left, xl, LO_C, G.a, 0))}
    <T x={cx} y={h - f * 0.28} f={f * 1.08} c={OK_C} t={G.lcm > 0.5 ? `all of them: ${[...left, ...both, ...right].join(' · ')} = ${L}` : `the middle: ${both.join(' · ')}${both.length > 1 ? ` = ${g}` : ''}`} o={G.lcm > 0.5 ? cl(G.lcm * 2 - 1) : G.gcf} />
  </Frame>;
}

// ════════ 6. pulled out of a sum ════════
/** `one`, `two`: the two parts; `cut`: in squares, as high as the factor; `join`: pushed together; `v`: another factor is pulled out */
export type PullLook = { one?: number; two?: number; cut?: number; join?: number; v?: number };
export function PullFig({ a, b, s, w, h }: { a: number; b: number; s: PullLook; w: number; h: number }): ReactElement {
  const g = gcfOf(a, b), d = s.v ?? g, p = a / d, q = b / d, G = useGlide({ one: s.one ?? 0, two: s.two ?? 0, cut: s.cut ?? 0, join: s.join ?? 0, p: p / 60, q: q / 60, d: d / 20 }, 1300), f = fsOf(h), pad = f * 2.2, hp = G.p * 60, hq = G.q * 60, hd = G.d * 20, gap = f * 1.8 * (1 - soft(G.join)), u = Math.min((w - pad * 2 - f * 1.8) / (p + q), (h - f * 3.4) / d, 40), U = u, W = (hp + hq) * U + gap, x0 = (w - W) / 2 + f * 0.4, H = hd * U, y0 = f * 1.5 + (h - f * 3.4 - H) / 2, good = d === g;
  const part = (x: number, k: number, n: number, real: number, c: string, o: number): ReactElement => <g opacity={o}><rect x={x} y={y0} width={k * U} height={H} rx={Math.min(6, H * 0.2)} fill={c} fillOpacity={0.26} stroke={c} strokeWidth={2.8} />
    {U > 5 && <g opacity={G.cut * 0.75}>{Array.from({ length: Math.max(0, Math.round(real) - 1) }, (_, i) => <line key={`v${i}`} x1={x + (i + 1) * U} x2={x + (i + 1) * U} y1={y0 + 2} y2={y0 + H - 2} stroke="#101821" strokeWidth={1.8} />)}{Array.from({ length: d - 1 }, (_, i) => <line key={`h${i}`} x1={x + 2} x2={x + k * U - 2} y1={y0 + (i + 1) * U} y2={y0 + (i + 1) * U} stroke="#101821" strokeWidth={1.8} />)}</g>}
    <T x={x + (k * U) / 2} y={y0 - 8} f={f} c={c} t={`${real}`} o={G.cut} /><T x={x + (k * U) / 2} y={y0 + H + 6 + f * 0.9} f={f * 1.1} c={c} t={`${n}`} /></g>;
  return <Frame w={w} h={h} label={`${a} + ${b} = ${d} · (${p} + ${q})`}>
    {part(x0, hp, a, p, LO_C, G.one)}{part(x0 + hp * U + gap, hq, b, q, HI_C, G.two)}<T x={x0 + hp * U + gap / 2} y={y0 + H / 2 + f * 0.36} f={f * 1.2} c="#cbd7e3" t="+" o={G.two * (1 - G.join)} />
    <T x={x0 - 11} y={y0 + H / 2 + f * 0.4} f={f * 1.15} c={good ? OK_C : Z_C} t={`${d}`} a="end" o={G.cut} />
  </Frame>;
}
