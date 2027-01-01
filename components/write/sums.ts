// (it. 1172) Write it: the page of signs. Which strokes make a sign, which signs a row, what the sum is: on a row (12 + 5 =) or in a column
// (12 over + 5 over a line). Under 95 % sure, `sure` is false and the board asks (`near`: what it may be)
import { boxOf, cloud, lenOf, mine, signs, SURE, type Box, type Guess, type Line } from './reader';
import type { Div } from './divRead';

export type Stroke = { id: number; p: Line };
/** what the child said a sign is, by the ids of its strokes */
export type Said = Record<string, string>;
export type Sign = { s: string; near: string[]; alts: string[]; d: number; sure: boolean; ids: number[]; strokes: Line[]; b: Box; /** (it. 1186) the comma that the child wrote after it: 1,784 */ commas?: Stroke[]; /** (it. 1213) in a fraction (which one of the page), and where in it */ fr?: number; part?: Part; /** (it. 1240) the arc and the line of a long division, read as ÷ */ long?: boolean };
export type Part = 'up' | 'bar' | 'down';
export type Tok = { n?: string; o?: string; /** the signs it is written with */ by: Sign[] };
export type Sum = { rows: Sign[][]; items: Sign[]; /** how tall its digits are */ S: number; rule: Box | null; eq: boolean; /** one number under the other: its line is waited for, not an = */ column: boolean; state: 'empty' | 'one' | 'more' | 'op' | 'odd' | 'ok' | /** (it. 1211) an equation: no x yet; (it. 1212) a parenthesis not closed; (it. 1213) nothing under a fraction's line; (it. 1216) x and y, and only one equation */ 'letter' | 'close' | 'under' | 'second'; toks: Tok[]; sum: bigint | null; /** the answer the child wrote itself */ given: bigint | null; mine: Sign[]; /** its = */ same: Sign[]; /** (it. 1240) a division */ div?: Div; /** points that belong to nothing */ stray?: number[] };
export type Ink = Stroke & { b: Box; l: Straight | null };
export type Unit = { /** (it. 1213) a whole fraction, its line in `g` */ fr?: { up: Sign[]; down: Sign[] }; s: string | null; foot?: boolean; /** (it. 1211) two crossing lines: how far they are from a standing + (degrees) */ dev?: number; g: Ink[]; b: Box };
export type Straight = { a: number[]; b: number[]; L: number; t: number; k: 'bar' | 'stem' | 'slant'; arc?: boolean };
const DEG = 180 / Math.PI;
// the sign that two crossing lines are: + , or × in Multiplication (it. 1184: at any angle, a + too: there is no other sign there). Set by readSum
let CROSS: '+' | '×' = '+';
/** (it. 1211) an equation (eqRead.ts): x and y are signs too, and two crossing lines are a + when they stand, an x when they lean */
let LETTERS = false;
export const withLetters = (on: boolean): void => { LETTERS = on; if (on) CROSS = '+'; };
export const mid = (a: number[]): number => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
export const most = (a: number[]): number => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(b.length * 0.72))] : 0; };
const even = new WeakMap<Line, Line>(), fine = (p: Line): Line => { let c = even.get(p); if (!c) even.set(p, (c = cloud([p], 26))); return c; }; // a quick hand leaves few points
export const near = (a: Line, b: Line): number => { a = fine(a); b = fine(b); let m = 1e9; for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) { const d = Math.hypot(a[i][0] - b[j][0], a[i][1] - b[j][1]); if (d < m) m = d; } return m; };
export const over = (a: Box, b: Box): number => Math.min(a.r, b.r) - Math.max(a.x, b.x);
// a stroke as one straight line, the little hooks at its ends left out: bar (lying), stem (standing), slant (between), or null when it bends
const straight = (p: Line): Straight | null => { const c = cloud([p], 13); return one(c.slice(1, 12)) ?? one(c.slice(0, 10), true) ?? one(c.slice(3), true) ?? bow(c); }; // the last two: a longer hook at one end
const one = (q: Line, hook = false): Straight | null => {
  const a = q[0], b = q[q.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), len = lenOf(q); if (L < 0.86 * len) return null;
  let off = 0; for (const z of q) off = Math.max(off, Math.abs((z[0] - a[0]) * (b[1] - a[1]) - (z[1] - a[1]) * (b[0] - a[0])) / Math.max(L, 1)); if (off > (hook ? 0.06 : 0.17) * L) return null;
  let t = Math.atan2(b[1] - a[1], b[0] - a[0]) * DEG; if (t > 90) t -= 180; if (t <= -90) t += 180; const s = Math.abs(t); return { a, b, L, t, k: s < 38 ? 'bar' : s > (t > 0 ? 58 : 52) ? 'stem' : 'slant' };
};
const bow = (c: Line): Straight | null => { const a = c[1], b = c[11], w = b[0] - a[0], h = Math.max(...c.map(q => q[1])) - Math.min(...c.map(q => q[1])), L = Math.hypot(w, b[1] - a[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]) * DEG; return Math.abs(w) > 1.35 * h && L > 0.8 * lenOf(c.slice(1, 12)) ? { a, b, L, t: Math.abs(t) > 90 ? t - 180 * Math.sign(t) : t, k: 'bar', arc: L < 0.88 * lenOf(c.slice(1, 12)) } : null; }; // `arc`: only a line of an =
const lines = new WeakMap<Line, { l: Straight | null }>();
/** a stroke's straight line, kept: a stroke never changes */
export const lineOf = (p: Line): Straight | null => { let k = lines.get(p); if (!k) lines.set(p, (k = { l: straight(p) })); return k.l; };
const lean = (a: number, b: number): number => { const d = Math.abs(a - b) % 180; return d > 90 ? 180 - d : d; };
// where two straight lines meet, as a part of each (0 … 1 from end to end)
export const meet = (m: Straight, n: Straight): [number, number] | null => { const r = [m.b[0] - m.a[0], m.b[1] - m.a[1]], s = [n.b[0] - n.a[0], n.b[1] - n.a[1]], d = r[0] * s[1] - r[1] * s[0]; if (Math.abs(d) < 1e-6) return null; const w = [n.a[0] - m.a[0], n.a[1] - m.a[1]]; return [(w[0] * s[1] - w[1] * s[0]) / d, (w[0] * r[1] - w[1] * r[0]) / d]; };
// strokes that surely belong together: two lines that cross (+), two lying lines one under the other (=), two rings one on the other (8)
const bond = (a: Ink, b: Ink, S: number): { s: string; q: number; foot?: boolean; dev?: number } | null => {
  const m = a.l, n = b.l;
  if (m && n) {
    if (!m.arc && !n.arc && lean(m.t, n.t) > (LETTERS ? 22 : CROSS === '×' ? 28 : 48) && Math.max(m.L, n.L) < 3.2 * Math.min(m.L, n.L)) { const at = meet(m, n); if (at && at.every(u => u > 0.08 && u < 0.92)) { const st = m.k === 'bar' ? n : m, u = at[m.k === 'bar' ? 1 : 0], foot = st.a[1] < st.b[1] ? u : 1 - u; if (LETTERS) { const [p, r] = [Math.abs(m.t), Math.abs(n.t)].sort((x, y) => x - y), dev = Math.max(p, 90 - r); return { s: dev < 24 ? '+' : 'x', q: Math.abs(at[0] - 0.5) + Math.abs(at[1] - 0.5), dev }; } return { s: CROSS, q: Math.abs(at[0] - 0.5) + Math.abs(at[1] - 0.5), foot: foot > 0.9 }; } }
    const lying = (l: Straight) => l.k !== 'stem' || (l.t > 0 && l.t < 66); // two lines that never cross are =, at any angle, straight or bowed; only when their ends meet may they be a 7
    if (lying(m) && lying(n) && !(m.k === 'stem' && n.k === 'stem') && lean(m.t, n.t) < (near(a.p, b.p) > 0.07 * S ? 64 : m.k === 'bar' && n.k === 'bar' ? 56 : 40) && Math.max(m.L, n.L) < 2.7 * Math.min(m.L, n.L)) { const o = over(a.b, b.b), dy = Math.abs(a.b.cy - b.b.cy); if (o > 0.35 * Math.min(a.b.w, b.b.w) && dy < 1.4 * Math.max(m.L, n.L) && dy < 0.95 * S && dy > 0.03 * S) return { s: '=', q: 0.4 + dy / S }; }
    return null;
  }
  if (!m && !n) { const ring = (s: Ink) => { const p = s.p, z = p[p.length - 1]; return Math.hypot(p[0][0] - z[0], p[0][1] - z[1]) < 0.2 * lenOf(p) && s.b.w > 0.45 * s.b.h; }; if (ring(a) && ring(b) && over(a.b, b.b) > 0.55 * Math.min(a.b.w, b.b.w)) { const [u, d] = a.b.cy < b.b.cy ? [a.b, b.b] : [b.b, a.b]; if (d.y - u.b < 0.24 * u.h && d.y > u.cy && u.h < 0.8 * S + 1 && near(a.p, b.p) < 0.28 * u.h && Math.max(u.h, d.h) < 1.8 * Math.min(u.h, d.h)) return { s: '8', q: 0.3 }; } }
  return null;
};
export const units = (all: Ink[], S: number, not: string): Unit[] => {
  const l: { s: string; q: number; foot?: boolean; dev?: number; g: Ink[] }[] = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const b = bond(all[i], all[j], S); if (b && `${all[i].id}.${all[j].id}` !== not) l.push({ ...b, g: [all[i], all[j]] }); }
  l.sort((a, b) => a.q - b.q); const used = new Set<Ink>(), out: Unit[] = []; for (const b of l) if (!b.g.some(s => used.has(s))) { b.g.forEach(s => used.add(s)); out.push({ s: b.s, foot: b.foot, dev: b.dev, g: b.g, b: boxOf(b.g.map(s => s.p)) }); }
  for (const s of all) if (!used.has(s)) out.push({ s: s.l?.k === 'bar' && !s.l.arc ? '−' : null, g: [s], b: s.b }); return out;
};
/** (it. 1212) one stroke that bends one way, from top to bottom: a parenthesis. How much it bends tells it from a 1; a roof (it goes up first) or a corner at the very
 *  top (a 7) is no parenthesis */
export const paren = (p: Line): { s: '(' | ')'; bend: number; d: number } | null => {
  const c = cloud([p], 30), q = c[0][1] <= c[29][1] ? c : [...c].reverse(), a = q[0], z = q[29], L = Math.hypot(z[0] - a[0], z[1] - a[1]), b = boxOf([q]); if (L < 0.55 * lenOf(p) || b.h < 1.25 * b.w || L < 1) return null;
  let up = 0, r = 0, l = 0, at = 0; q.forEach((e, i) => { if (i) up += Math.max(0, q[i - 1][1] - e[1]); const o = ((e[0] - a[0]) * (z[1] - a[1]) - (e[1] - a[1]) * (z[0] - a[0])) / L; if (o > r) { r = o; if (r > l) at = e[1]; } if (-o > l) { l = -o; if (l > r) at = e[1]; } });
  const big = Math.max(r, l) / L, small = Math.min(r, l) / L, y = (at - b.y) / b.h; if (up > 0.1 * b.h || big < 0.035 || small > 0.3 * big + 0.012 || y < 0.1 || y > 0.95) return null;
  return { s: r > l ? ')' : '(', bend: big, d: 0.022 + Math.max(0, 0.125 - big) * 0.6 + small * 0.4 };
};
const memo = new Map<string, Guess[] | null>();
// one group of strokes: its signs, nearest first
export const group = (us: Unit[], S: number): Guess[] | null => {
  const g = us.flatMap(u => u.g), key = g.map(s => s.id).join('.') + ':' + mine.length + CROSS + (LETTERS ? 'x' : '') + Math.round(S / 8); const known = memo.get(key); if (known !== undefined) return known;
  const p = g.map(s => s.p), b = boxOf(p), l = g.map(s => (s.l?.arc ? null : s.l)), small = b.h < 0.5 * S ? 0.03 : 0, by = (only: string, more = 0): Guess[] => signs(p, only).map(x => ({ s: x.s, d: x.d + more + (/\d/.test(x.s) ? small : 0) })); let out: Guess[] | null;
  const xy = LETTERS ? 'xy' : '';
  if (LETTERS && us.length === 1 && us[0].dev !== undefined) { const v = us[0].dev; out = [{ s: '+', d: 0.015 + Math.max(0, v - 14) * 0.0045 }, { s: 'x', d: 0.015 + Math.max(0, 34 - v) * 0.0045 }, ...by('47y').slice(0, 2).map(x => ({ s: x.s, d: Math.max(x.d, 0.06) }))]; }
  else if (us.length === 1 && us[0].s && us[0].s !== '−') out = us[0].s === '8' ? [{ s: '8', d: 0.02 }] : [{ s: us[0].s, d: 0.015 }, ...(us[0].foot ? [{ s: '1', d: 0.022 }] : []), ...by('0123456789').slice(0, 2).map(x => ({ s: x.s, d: Math.max(x.d, 0.1) }))];
  else if (g.length === 1 && l[0]) { const k = l[0].k, m = by('0123456789').filter(x => x.s !== '1').slice(0, 2).map(x => ({ s: x.s, d: Math.max(x.d, 0.075) })); out = k === 'bar' ? [{ s: '−', d: 0.02 }] : k === 'stem' ? [{ s: '1', d: 0.02 }, ...m] : l[0].t > 0 ? [{ s: '−', d: 0.04 }, { s: '1', d: 0.07 }, ...m] : [{ s: '1', d: 0.045 }, { s: '−', d: 0.07 }, ...m]; }
  else if (l.every(Boolean)) { // straight lines that do not cross: only a 1 with a foot or a 7 in two lines
    const bar = g.find(s => s.l?.k === 'bar'), leg = g.find(s => s.l?.k !== 'bar'); out = null;
    if (g.length === 2 && bar && leg && near(bar.p, leg.p) < 0.16 * S) { const up = (bar.b.cy - leg.b.y) / Math.max(leg.b.h, 1); if (up > 0.86 && bar.b.x < leg.b.cx && bar.b.r > leg.b.cx) out = [{ s: '1', d: 0.05 }]; else if (up < 0.2 && bar.b.cx < leg.b.r - 0.2 * bar.b.w) out = [{ s: '7', d: 0.05 }]; else { const at = meet(bar.l!, leg.l!); if (at && at[0] > 0.2 && at[0] < 0.8 && at[1] > -0.15 && at[1] < 1.15) out = [{ s: CROSS, d: 0.045 }];
      // (it. 1182) a + whose lines do not quite meet: a short leg is no 1; as tall as a digit, and touching, it is asked about
      else if (at && at[0] > 0.2 && at[0] < 0.8 && leg.b.h < 0.65 * S) out = [{ s: CROSS, d: 0.05 }];
      else if (at && at[0] > -0.5 && at[0] < 1.5 && at[1] > 0.2 && at[1] < 0.8) { if (leg.b.h < 0.8 * S) out = [{ s: CROSS, d: 0.05 }]; else if (near(bar.p, leg.p) < 0.06 * S) out = [{ s: CROSS, d: 0.07 }, { s: '1', d: 0.075 }]; } } }
    // (a × whose lines meet near their ends)
    else if (CROSS === '×' && g.length === 2 && lean(l[0]!.t, l[1]!.t) > 28) { const at = meet(l[0]!, l[1]!); if (at && at.every(u => u > -0.12 && u < 1.12)) out = [{ s: CROSS, d: 0.05 }]; }
    if (g.length === 3) out = by('47' + (xy && 'x'), 0.01);
    // (a y in two straight lines: the short one ends on the long one; an x whose lines hardly meet)
    if (LETTERS && g.length === 2) out = [...(out ?? []), ...by('xy47').filter(x => !(out ?? []).some(o => o.s === x.s))];
  } else if (g.length === 2 && l.some(Boolean)) { // a bent line and a straight one: the stem of a 4 or 9 stands at the right, a lying line is the top of a 5 or a 3, the tail of a 2, the bar of a 7 or the foot of a 1
    const s = g[l[0] ? 0 : 1], t = g[l[0] ? 1 : 0], k = s.l!.k, right = s.b.cx > t.b.x + 0.3 * t.b.w; out = by((k === 'bar' ? '12357' : k === 'stem' ? (right ? '49' : '') || '~' : right ? '4579' : '57') + xy); if (!out.length) out = null;
  } else out = by((g.length === 1 ? `0123456789${CROSS}=` : '0123456789') + xy).filter(x => x.s === '=' ? b.h > 0.28 * b.w && lenOf(p[0]) > 2.2 * b.w : x.s !== CROSS || lenOf(p[0]) > 1.7 * Math.max(b.w, b.h));
  // (a line that bends a little: a 1, or a parenthesis)
  if (LETTERS && g.length === 1) { const c = paren(g[0].p); if (c) out = [...(out ?? []).map(x => (x.s === '1' && l[0] ? { s: '1', d: x.d + Math.max(0, c.bend - 0.05) * 0.6 } : x)), { s: c.s, d: c.d }]; }
  if (out) out.sort((x, y) => x.d - y.d); if (memo.size > 4000) memo.clear(); memo.set(key, out); return out;
};
// what may follow what (0 = usual, more = strange). (it. 1182, Julian: "accept every digit until the plus; then all until the equals; then the child's answer; not on the same line") the
// signs cut the sum, not the rows: a digit in the next row goes on with its number
const kind = (s: string): string => (/\d/.test(s) ? 'D' : s === '=' ? 'E' : 'O');
type Way = { c: number; k: string; eq: boolean; op: boolean; n: number; last: string; l: { g: Ink[]; k: Guess[]; s: string; d: number; said?: string; row: number }[] };
const step = (z: Way, s: string): number => { const k = kind(s); if (CROSS === '×') { if (k === 'O' && (z.op || z.eq || s === '−')) return 0.24; if (k === 'E' && !z.op) return 0.2; } /* two numbers: one ×, and no − at all */ if (k === 'O') return z.k === 'D' && !z.eq ? 0 : z.k === '' ? 0.05 : z.k === 'E' && s === '−' ? 0.03 : 0.09; if (k === 'E') return z.eq ? 0.12 : z.k !== 'D' ? 0.1 : z.op ? 0 : 0.05; return z.last === '0' && z.n === 1 ? 0.012 : 0; };
type Cell = { u: Unit; row: number };
// the best way to cut what is written, taken in this order, into signs of one, two or three strokes. `fresh`: a row begins its own number (a column)
const cut = (q: Cell[], S: number, fixed: Said, fresh: (row: number) => boolean, under: (row: number) => boolean): { c: number; l: (Sign & { row: number })[] } => {
  const best: Way[][] = [[{ c: 0, l: [], k: '', eq: false, op: false, n: 0, last: '' }]];
  for (let i = 1; i <= q.length; i++) { const here: Record<string, Way> = {};
    for (let n = 1; n <= Math.min(3, i); n++) { const part = q.slice(i - n, i), u = part.map(x => x.u), from = best[i - n], g = u.flatMap(x => x.g), row = part[0].row; if (!from?.length || g.length > 3) continue;
      const bar = u.find(x => x.s === '−'), loose = bar && (CROSS === '×' || u.some(x => x !== bar && over(x.b, bar.b) > 0.4 * bar.b.w)) ? 0.34 : 0.17; /* (over or under a digit, a line is its roof or its tail; a minus stands beside) */ if (n > 1) { if (part.some(x => x.row !== row) || u.some(x => x.s && x.s !== '−')) continue; const w = boxOf(g.map(s => s.p)); if (w.w > 1.5 * S || w.h > 1.9 * S || !g.every((s, a) => g.some((t, c) => c !== a && near(s.p, t.p) < loose * S))) continue; }
      const said = fixed[g.map(s => s.id).join('.')], k = said ? [{ s: said, d: 0 }] : group(u, S); if (!k) continue;
      for (const z0 of from) { const last = z0.l[z0.l.length - 1], turn = last && last.row !== row, z = turn && under(row) && !under(last.row) ? { ...z0, k: 'E', eq: true, n: 0, last: '' } : turn && fresh(row) ? { ...z0, k: '', n: 0, last: '' } : z0;
        for (const x of k.slice(0, 4)) { const c = z.c + x.d + 0.035 + (z !== z0 && z.k === '' && kind(x.s) === 'O' ? 0 : step(z, x.s)), kk = kind(x.s), eq = z.eq || kk === 'E', op = z.op || kk === 'O', key = kk + eq + op + (kk === 'D' && x.s === '0' && z.k !== 'D' ? 0 : ''); if (!here[key] || c < here[key].c) here[key] = { c, k: kk, eq, op, n: kk === 'D' ? (z.k === 'D' ? z.n + 1 : 1) : 0, last: x.s, l: [...z.l, { g, k, s: x.s, d: x.d, said, row }] }; } } }
    best[i] = Object.values(here); }
  const end = (best[q.length] ?? []).map(z => ({ ...z, c: z.c + (z.k === 'O' ? 0.02 : 0) })).sort((a, b) => a.c - b.c)[0];
  return { c: end?.c ?? 1e9, l: (end?.l ?? []).map(({ g, k, s, d, said, row }) => { const o = k.filter(x => x.s !== s)[0]; const close = [s, ...k.filter(x => x.s !== s && x.d < d + 0.035).map(x => x.s)].slice(0, 3); return { s, near: close.length > 1 ? close : [s, ...k.filter(x => x.s !== s).map(x => x.s)].slice(0, 2), alts: [s, ...k.map(x => x.s).filter(x => x !== s)], d, sure: !!said || (d < 0.115 && (!o || o.d - d >= SURE)), ids: g.map(x => x.id), strokes: g.map(x => x.p), b: boxOf(g.map(x => x.p)), row }; }) };
};
// the order of the hand can be trusted when it never goes back: each sign to the right of the one before, or under it. (it. 1205: after
// a + written lower, between the numbers, the hand goes up again to the next number)
const forward = (l: Sign[], S: number): boolean => l.every((t, i) => { const p = l[i - 1]; return !p || t.b.cy > p.b.cy + 0.4 * S || (t.b.cx > p.b.cx && (t.b.b > p.b.y - 0.1 * S || !/\d/.test(p.s))); });
// `fixed`: what the child said a sign is (by the ids of its strokes)
const read = (written: Stroke[], fixed: Said, not: string): Sum => {
  const strokes = CROSS === '×' ? finished(written) : written, all = strokes.filter(s => s.p.length > 1 && lenOf(s.p) > 6).map(s => ({ ...s, b: boxOf([s.p]), l: lineOf(s.p) })); if (!all.length) return { rows: [], items: [], S: 0, rule: null, eq: false, column: false, state: 'empty', toks: [], sum: null, given: null, mine: [], same: [] };
  const flat = (s: Ink) => s.l?.k === 'bar', high = (l: Ink[]) => l.map(s => Math.max(s.b.h, s.b.w * 0.7)), S0 = most(high(all.filter(s => !flat(s)))) || mid(all.map(s => s.b.w)); let rule = null as Ink | null;
  // the line under a column: long, and nothing below it but the answer
  { const f = all.filter(flat).sort((a, b) => b.b.w - a.b.w)[0]; if (f) { const up = all.filter(s => s !== f && !flat(s) && s.b.cy < f.b.cy && over(s.b, f.b) > -0.3 * S0), two = up.some(a => up.some(b => b.b.h > 0.4 * S0 && a.b.b < b.b.y + 0.3 * Math.min(a.b.h, b.b.h) && a.b.cy < b.b.y)); if (two && f.b.w > 1.08 * S0 && f.b.cy > Math.max(...up.map(s => s.b.b)) - 0.2 * S0 && (CROSS === '×' /* (no − there: its answer may be longer than the line) */ || !all.some(s => s !== f && !flat(s) && s.b.b > f.b.b + 0.7 * S0 && s.b.x > f.b.r))) { const twin = all.find(s => s !== f && flat(s) && bond(s, f, S0)), alike = twin && f.b.w < 1.9 * twin.b.w && !all.some(s => !flat(s) && s.b.x > twin.b.r - 0.2 * S0 && s.b.y < twin.b.cy && s.b.b > twin.b.cy && s.b.b < f.b.cy + 0.2 * S0); if (!twin || (f.b.w > 1.6 * S0 && !alike)) rule = f; } } }
  const us = units(all.filter(s => s !== rule), S0, not), dig = us.filter(u => u.s === null || u.s === '8'), tall = dig.length ? dig : us.filter(u => u.s === CROSS), S = most(tall.map(u => Math.max(u.b.h, u.b.w * 0.7))) || S0, rows: { y: number; b: number; l: Unit[]; more?: Unit[] }[] = [];
  // the rows, by the digits; what stands clearly beside a row, and not under it, is in it
  [...tall].sort((a, b) => b.b.h - a.b.h).forEach(u => { const c = rows.map(r => { const o = Math.min(r.b, u.b.b) - Math.max(r.y, u.b.y), side = r.l.every(v => over(v.b, u.b) < 0.25 * Math.min(v.b.w, u.b.w) + 2); return { r, o: o / Math.min(u.b.h, r.b - r.y), side }; }).filter(x => x.o > 0.4 || (x.side && x.o > 0.12)).sort((a, b) => b.o - a.o)[0]; if (c) { const r = c.r; r.l.push(u); r.y = mid(r.l.map(v => v.b.y)); r.b = mid(r.l.map(v => v.b.b)); } else rows.push({ y: u.b.y, b: u.b.b, l: [u] }); });
  // a small piece that touches a sign of another row belongs there (the stem of a 4)
  for (let i = rows.length - 1; i >= 0; i--) { const r = rows[i]; if (rows.length < 2 || r.l.length > 1 || r.l[0].s) continue; const o = rows.find(o => o !== r && o.l.some(v => v.g.some(s => near(s.p, r.l[0].g[0].p) < 0.14 * S) && Math.max(v.b.b, r.l[0].b.b) - Math.min(v.b.y, r.l[0].b.y) < 1.5 * S)); if (o) { o.l.push(r.l[0]); rows.splice(i, 1); } }
  us.filter(u => !tall.includes(u)).forEach(u => { const c = rows.map(r => ({ r, d: u.b.cy < r.y ? r.y - u.b.cy : u.b.cy > r.b ? u.b.cy - r.b : Math.abs(u.b.cy - (r.y + r.b) / 2) * 0.01 })).sort((a, b) => a.d - b.d)[0]; if (c && (c.d < 0.5 * S || rows.length === 1)) (c.r.more ??= []).push(u); else rows.push({ y: u.b.cy - S / 2, b: u.b.cy + S / 2, l: [u] }); });
  rows.sort((a, b) => a.y - b.y);
  const line = rule ? rule.b.cy : 1e9, cells = rows.flatMap((r, row) => [...r.l, ...(r.more ?? [])].sort((a, b) => a.b.cx - b.b.cx).map((u): Cell => ({ u, row }))), fresh = (row: number) => !!rule && rows[row].l.every(u => u.b.cy < line), below = (row: number) => !!rule && rows[row].l.every(u => u.b.cy > line);
  // read row by row, and in the order it was written: when the hand never went back, that order knows better what follows what
  const byRow = cut(cells, S, fixed, fresh, below), when = new Map(strokes.map((s, i) => [s.id, i])), first = (c: Cell) => Math.min(...c.u.g.map(s => when.get(s.id)!)), byHand = rule ? null : cut([...cells].sort((a, b) => first(a) - first(b)).map(c => ({ ...c, row: 0 })), S, fixed, () => false, () => false);
  let all1 = byRow.l; if (byHand && byHand.l.length && byHand.c < byRow.c + 0.12 && forward(byHand.l, S)) { let row = 0; all1 = byHand.l.map((t, i, l) => { const p = l[i - 1]; if (p && (t.b.cx < p.b.cx || t.b.y > p.b.b)) row++; return { ...t, row }; }); }
  const lines: Sign[][] = []; all1.forEach((t, i) => { if (!i || t.row !== all1[i - 1].row) lines.push([]); lines[lines.length - 1].push(t); });
  // a + written before the first of two numbers in a column is the sum's
  const isOp = (t: Sign) => t.s === CROSS || t.s === '−'; if (lines.length === 2 && lines[0].length > 1 && isOp(lines[0][0]) && !isOp(lines[1][0])) lines[1].unshift(lines[0].shift()!);
  const items = lines.flat(), toks: Tok[] = []; let state: Sum['state'] = 'ok', why = false;
  // (under the line of a column: the answer)
  const under = (l: Sign[]) => l.every(t => t.b.cy > line);
  lines.forEach((l, i) => { if (under(l) && !under(lines[i - 1] ?? l)) toks.push({ o: '=', by: [] }); l.forEach((t, j) => { if (/\d/.test(t.s)) { const p = toks[toks.length - 1]; if (p?.n !== undefined && (j > 0 || !i || !rule || under(l))) { p.n += t.s; p.by.push(t); } else { if (p?.n !== undefined) why = true; toks.push({ n: t.s, by: [t] }); } } else toks.push({ o: t.s, by: [t] }); }); });
  let given: bigint | null = null, mine: Sign[] = []; const at = toks.findIndex(t => t.o === '='); if (at > 0 && at < toks.length - 1) { const z = toks.slice(at + 1); if (z.length === 1 && z[0].n !== undefined) given = BigInt(z[0].n!); else if (z.length === 2 && z[0].o === '−' && z[1].n !== undefined) given = -BigInt(z[1].n!); if (given !== null) { mine = z.flatMap(t => t.by); toks.length = at + 1; } }
  let same: Sign[] = []; while (toks.length && toks[toks.length - 1].o === '=') same = toks.pop()!.by; const eq = items.some(t => t.s === '=') || !!rule, column = !!rule || (lines.length > 1 && lines.every((l, i) => (i ? isOp(l[0]) && l.length > 1 : !l.some(isOp)) && !l.some(t => t.s === '=')));
  for (let i = 0; i < toks.length; i++) if ((i % 2 === 0) !== (toks[i].n !== undefined)) state = 'odd'; const tail = toks.findIndex(t => t.o === '='); if (tail >= 0) state = 'odd'; if (why) state = 'op'; else if (state === 'ok' && toks.length % 2 === 0) state = 'more'; else if (state === 'ok' && toks.length < 3) state = 'one';
  // what does not hold together is asked about, never guessed: no + between the numbers (the sign that may be one), a sign too many, a number that begins with 0
  if (eq) {
    const ask = (t: Sign | undefined, first?: string) => { if (!t || fixed[t.ids.join('.')]) return; t.sure = false; if (first) t.near = [first, t.s]; }, end = items.findIndex(t => t.s === '=');
    if (!items.some(isOp)) { const t = items.slice(1, (end < 0 ? items.length : end) - 1).find(t => t.alts.includes(CROSS) || t.alts.includes('−')); if (t) ask(t, t.alts.includes(CROSS) || CROSS === '×' ? CROSS : '−'); }
    // (in Multiplication a − between the numbers is a × not finished)
    else if (CROSS === '×' && toks.some(t => t.o === '−')) ask(toks.find(t => t.o === '−')!.by[0], CROSS);
    else if (state === 'odd') { const wrong = toks.findIndex((t, i) => (i % 2 === 0) !== (t.n !== undefined)), i = wrong >= 0 ? wrong : toks.findIndex((t, i) => i > tail && t.o !== undefined); // (after the = only a number)
      if (i >= 0) ask([...toks[i].by, ...(toks[i - 1]?.by ?? [])].filter(t => !/\d/.test(t.s)).sort((a, b) => b.d - a.d)[0]); }
    else if (state === 'more') { const t = toks[toks.length - 1]?.by[0]; if (t && t.d > 0.03) ask(t); }
    toks.forEach(t => { if (t.n && t.n.length > 1 && t.n[0] === '0') ask(t.by[0]); });
  }
  let sum: bigint | null = null; if (state === 'ok') { sum = BigInt(toks[0].n!); for (let i = 1; i < toks.length; i += 2) { const n = BigInt(toks[i + 1].n!); if (toks[i].o === '×') sum *= n; else sum += toks[i].o === '+' ? n : -n; } }
  return { rows: lines, items, S, rule: rule && rule.b, eq, column, state, toks, sum, given, mine, same };
};
// a multiplication worked out in a column: under its line the rows, a second line, the answer. Only the answer is looked at: the rows between go
const finished = (strokes: Stroke[]): Stroke[] => {
  const all = strokes.filter(s => s.p.length > 1).map(s => ({ s, b: boxOf([s.p]), l: lineOf(s.p) })), tall = most(all.filter(x => x.l?.k !== 'bar').map(x => x.b.h)), long = all.filter(x => x.l?.k === 'bar' && x.b.w > 1.5 * tall).sort((a, b) => a.b.cy - b.b.cy); if (long.length < 2) return strokes;
  const a = long[0], z = long[long.length - 1], between = all.filter(x => x !== a && x !== z && x.b.cy > a.b.cy && x.b.cy < z.b.cy), under = all.some(x => x.b.cy > z.b.cy);
  if (z.b.cy - a.b.cy < 1.3 * tall || !under || !between.some(x => x.b.h > 0.6 * tall)) return strokes; const gone = new Set([...between, z].map(x => x.s)); return strokes.filter(s => !gone.has(s));
};
// (it. 1186) a comma between the thousands: small, at the foot of a digit, a little to its right, crossing no other small line (a × is no comma). It is no sign of the sum
const commas = (strokes: Stroke[]): Map<Stroke, number> => {
  const out = new Map<Stroke, number>(), all = strokes.filter(s => s.p.length > 1).map(s => ({ s, b: boxOf([s.p]) }));
  for (const { s, b } of all) {
    // (beside each stroke, or beside the whole digit when it is written in two)
    const foot = (id: number, d: Box): { id: number; d: Box } | null => (Math.max(b.w, b.h) < 0.42 * d.h && b.cx > d.r - 0.03 * d.h && b.x > d.r - 0.25 * d.h && b.x < d.r + 0.6 * d.h && b.y > d.y + 0.66 * d.h && b.cy > d.b - 0.2 * d.h && b.y < d.b + 0.3 * d.h && !(b.w > 0.16 * d.h && lineOf(s.p)?.k === 'bar') ? { id, d } : null);
    if (!all.some(d => d.s !== s && d.b.cx < b.cx && Math.max(b.w, b.h) < 0.6 * Math.max(d.b.w, d.b.h))) continue;
    if (all.some(e => e.s !== s && b.cx > e.b.x && b.cx < e.b.r - 0.04 * e.b.w && e.b.cy < b.y && near(e.s.p, s.p) < 0.14 * Math.max(e.b.h, e.b.w))) continue; // (it hangs from a line over it: the stem of a 4)
    if (all.some(e => e.s !== s && b.x < e.b.r && b.r > e.b.x && b.y < e.b.b - 0.3 * e.b.h && b.y > e.b.y + 0.3 * e.b.h && near(e.s.p, s.p) < 0.08 * e.b.h)) continue;
    const by = all.filter(d => d.s !== s && d.b.cx < b.cx && d.b.b > b.y - 2 * d.b.h && d.b.y < b.b).flatMap(d => {
      const with2 = all.find(e => e !== d && e.s !== s && over(e.b, d.b) > 0.4 * Math.min(e.b.w, d.b.w) && near(e.s.p, d.s.p) < 0.12 * Math.max(d.b.h, e.b.h)), two = with2 && boxOf([d.s.p, with2.s.p]);
      return [foot(d.s.id, d.b), two && two.h < 2.4 * Math.max(d.b.h, with2.b.h) ? foot(d.s.id, two) : null].flatMap(x => (x ? [x] : []));
    }).sort((p, q) => q.d.r - p.d.r)[0];
    if (by && !all.some(d => d.s !== s && Math.max(d.b.w, d.b.h) < 0.6 * by.d.h && b.y < d.b.b && d.b.x > by.d.x && near(d.s.p, s.p) < 0.03 * by.d.h && d.b.cx > by.d.r)) out.set(s, by.id);
  } return out;
};
/** (it. 1240) the number in which a sign of the child's answer stands: 3 R 1 has two */
export const runOf = (l: Sign[], t: Sign): Sign[] => { const i = l.indexOf(t); if (i < 0 || !/\d/.test(t.s)) return []; let a = i, b = i; while (a > 0 && /\d/.test(l[a - 1].s)) a--; while (b < l.length - 1 && /\d/.test(l[b + 1].s)) b++; return l.slice(a, b + 1); };
/** a sign's strokes, its comma too */
export const inkOf = (t: Sign): number[] => [...t.ids, ...(t.commas ?? []).map(c => c.id)];
/** which of a number's digits a comma follows: 1,784 */
export const thousands = (n: number, i: number): boolean => i < n - 1 && (n - 1 - i) % 3 === 0;
export const readSum = (written: Stroke[], fixed: Said = {}, times = false): Sum => {
  const c = commas(written), r = readSigns(c.size ? written.filter(s => !c.has(s)) : written, fixed, times);
  c.forEach((id, s) => { const t = r.items.find(t => t.ids.includes(id)); if (t && /\d/.test(t.s)) (t.commas ??= []).push(s); }); return r;
};
/** what is written. Two = in a sum: one of them is a − and a line of the sign beside it; read again with those two apart */
const readSigns = (strokes: Stroke[], fixed: Said, times: boolean): Sum => {
  CROSS = times ? '×' : '+'; const r = read(strokes, fixed, ''), same = r.items.filter(t => t.s === '=' && t.ids.length === 2 && !fixed[t.ids.join('.')]); if (r.items.filter(t => t.s === '=').length < 2) return r;
  for (const t of same) { const z = read(strokes, fixed, t.ids.join('.')), y = z.state === 'ok' ? z : read(strokes, fixed, [...t.ids].reverse().join('.')); if (y.state === 'ok' && y.eq) return y; } return r;
};
