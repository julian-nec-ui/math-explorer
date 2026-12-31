// (it. 1211) Write it: an equation read from the paper. Its signs are found as a sum's are (sums.ts: `units`, `group`), with the letters among them; what may follow
// what is an equation's: a number before a letter, one = on a line. Each row is an equation of its own: the first one, and what the child makes of it
import { boxOf, lenOf, SURE, type Guess, type Line } from './reader';
import { group, lineOf, mid, most, near, over, units, withLetters, type Ink, type Said, type Sign, type Stroke, type Sum, type Tok, type Unit } from './sums';
import type { Eq, Side } from './eqSolve';

export type EqRow = { signs: Sign[]; toks: Tok[]; /** its two sides, when they hold together */ eq: Eq | null; /** what is missing */ lacks: 'letter' | 'equals' | 'more' | 'close' | 'sense' | null; l: Sign[]; e: Sign | null; r: Sign[] };
export type EqSum = Sum & { eqs: EqRow[]; /** x, or y */ letter: string; /** both of them: that is not one equation's */ two: boolean };
const EMPTY = { rows: [], items: [], S: 0, rule: null, eq: false, column: false, state: 'empty' as const, toks: [], sum: null, given: null, mine: [], same: [], eqs: [], letter: 'x', two: false };

const kind = (s: string): string => (/\d/.test(s) ? 'D' : /[xy]/.test(s) ? 'V' : s === '=' ? 'E' : s === '(' ? 'P' : s === ')' ? 'C' : 'O');
type Way = { c: number; k: string; /** a parenthesis is open */ in: boolean; eq: boolean; v: boolean; n: number; last: string; l: { g: Ink[]; k: Guess[]; s: string; d: number; said?: string }[] };
// what may follow what (0 = usual, more = strange)
const step = (z: Way, s: string): number => {
  const k = kind(s);
  // (it. 1212: a ( where something may begin, or after its number; a ) only when one is open)
  if (k === 'P') return z.in ? 0.2 : z.k === 'V' ? 0.14 : z.k === 'C' ? 0.16 : z.k === 'D' ? 0 : 0.004; if (k === 'C') return !z.in ? 0.2 : z.k === 'D' || z.k === 'V' ? 0 : 0.1;
  if (k === 'V') return z.k === 'V' ? 0.2 : z.k === 'C' ? 0.12 : 0; if (k === 'E') return (z.in ? 0.12 : 0) + (z.eq ? 0.16 : z.k === 'D' || z.k === 'V' || z.k === 'C' ? 0 : 0.1);
  if (k === 'O') return z.k === 'D' || z.k === 'V' || z.k === 'C' ? 0 : z.k === 'P' ? (s === '−' ? 0.012 : 0.09) : s === '−' ? (z.k === 'O' ? 0.07 : 0.012) : 0.09;
  return z.k === 'V' || z.k === 'C' ? 0.11 : z.last === '0' && z.n === 1 ? 0.012 : 0;
};
const cut = (q: Unit[], S: number, fixed: Said): Sign[] => {
  const best: Way[][] = [[{ c: 0, l: [], k: '', in: false, eq: false, v: false, n: 0, last: '' }]];
  for (let i = 1; i <= q.length; i++) { const here: Record<string, Way> = {};
    for (let n = 1; n <= Math.min(3, i); n++) { const u = q.slice(i - n, i), from = best[i - n], g = u.flatMap(x => x.g); if (!from?.length || g.length > 3) continue;
      const bar = u.find(x => x.s === '−'), loose = bar && u.some(x => x !== bar && over(x.b, bar.b) > 0.4 * bar.b.w) ? 0.34 : 0.17;
      if (n > 1) { if (u.some(x => x.s && x.s !== '−')) { if (n > 2 || !(bar && u.some(x => x.dev !== undefined && x.s === 'x' && over(x.b, bar.b) > 0.6 * bar.b.w && Math.abs(x.b.cy - bar.b.cy) < 0.25 * x.b.h))) continue; } const w = boxOf(g.map(s => s.p)); if (w.w > 1.5 * S || w.h > 1.9 * S || !g.every((s, a) => g.some((t, c) => c !== a && near(s.p, t.p) < loose * S))) continue; }
      const said = fixed[g.map(s => s.id).join('.')], k = said ? [{ s: said, d: 0 }] : n === 2 && g.length === 3 && u.some(x => x.dev !== undefined) ? [{ s: 'x', d: 0.03 }] : group(u, S); if (!k) continue;
      for (const z of from) for (const x of k.slice(0, 5)) { const c = z.c + x.d + 0.035 + step(z, x.s), kk = kind(x.s), eq = z.eq || kk === 'E', v = z.v || kk === 'V', inn = kk === 'P' || (z.in && kk !== 'C' && kk !== 'E'), key = kk + eq + v + inn + (kk === 'D' && x.s === '0' && z.k !== 'D' ? 0 : ''); if (!here[key] || c < here[key].c) here[key] = { c, k: kk, in: inn, eq, v, n: kk === 'D' ? (z.k === 'D' ? z.n + 1 : 1) : 0, last: x.s, l: [...z.l, { g, k, s: x.s, d: x.d, said }] }; } }
    best[i] = Object.values(here); }
  const end = (best[q.length] ?? []).map(z => ({ ...z, c: z.c + (z.k !== 'O' ? 0 : z.eq ? 0.06 : 0.02) + (z.v ? 0 : 0.05) + (z.in ? (z.eq ? 0.05 : 0.02) : 0) })).sort((a, b) => a.c - b.c)[0];
  const out = (end?.l ?? []).map(({ g, k, s, d, said }) => { const o = k.filter(x => x.s !== s)[0], close = [s, ...k.filter(x => x.s !== s && x.d < d + 0.035).map(x => x.s)].slice(0, 3); return { s, near: close.length > 1 ? close : [s, ...k.filter(x => x.s !== s).map(x => x.s), s === '+' ? 'x' : '+'].slice(0, 2), alts: [s, ...k.map(x => x.s).filter(x => x !== s)], d, sure: !!said || (d < (o ? 0.115 : 0.17) && (!o || o.d - d >= SURE)), ids: g.map(x => x.id), strokes: g.map(x => x.p), b: boxOf(g.map(x => x.p)) }; });
  // (it. 1212) a 1 that could be a parenthesis, or the other way round: its pair tells. Nothing is asked when only one of the two makes sense
  const P = /[()]/, even = out.filter(t => t.s === '(').length === out.filter(t => t.s === ')').length, could = (t: Sign, s: string): boolean => (t.s === s && !even) || (!P.test(t.s) && end?.l.find(z => z.g[0].id === t.ids[0])?.k.some(x => x.s === s && x.d < Math.min(0.075, t.d + 0.035)) === true), paired = out.some(t => t.s === '(') && out.some(t => t.s === ')');
  for (const t of out) { if (t.sure || t.d >= 0.115) continue; const near = (end?.l.find(z => z.g[0].id === t.ids[0])?.k ?? []).filter(x => x.s !== t.s && x.d < t.d + SURE).map(x => x.s); if (P.test(t.s) ? paired && near.every(s => s === '1') : near.length > 0 && near.every(s => P.test(s) && !out.some(o => o !== t && could(o, s === '(' ? ')' : '(')))) t.sure = true; }
  // … and with no pair, a sign that looks more like ( than like anything else, where one can be: it is only not closed yet
  if (!out.some(t => P.test(t.s))) for (const [i, t] of out.entries()) {
    const x = end?.l[i].k.find(z => z.s === '('); if (!x || end?.l[i].said || !/\d/.test(t.s) || x.d > 0.115 || !/[\dxy−]/.test(out[i + 1]?.s ?? '') || !out.slice(i + 1).some(z => /[+−]/.test(z.s)) || /[xy]/.test(out[i - 1]?.s ?? '')) continue;
    if (t.s === '1' ? !t.sure && x.d < 0.075 && x.d + 0.012 < t.d : x.d + 0.012 < t.d) { out[i] = { ...t, s: '(', d: x.d, sure: true, near: ['(', t.s], alts: ['(', ...t.alts.filter(z => z !== '(')] }; break; }
    if (t.s !== '1' && t.d > 0.05 && x.d < t.d + 0.03) { out[i] = { ...t, sure: false, near: [t.s, '('] }; break; }
  }
  return out;
};
// numbers and signs out of a row's signs
const toksOf = (l: Sign[]): Tok[] => { const out: Tok[] = []; l.forEach((t, i) => { const p = out[out.length - 1]; if (/\d/.test(t.s) && p?.n !== undefined && /\d/.test(l[i - 1].s)) { p.n += t.s; p.by.push(t); } else out.push(/\d/.test(t.s) ? { n: t.s, by: [t] } : { o: t.s, by: [t] }); }); return out; };
/** a side: numbers, letters, + and − between them, (it. 1212) parentheses with a number before them or none; null when it does not hold together; `end`: it ends with a
 *  sign, more is to come; `shut`: its parenthesis is not closed yet */
const sideOf = (l: Tok[]): { side: Side | null; end: boolean; shut?: boolean } => {
  const side: Side = []; let sg = 1, open = true, first = true;
  for (let i = 0; i < l.length; i++) { const t = l[i];
    if (t.o === '+' || t.o === '−') { if (open && !(first && t.o === '−')) return { side: null, end: false }; sg = t.o === '−' ? -1 : 1; open = true; first = false; continue; }
    if (open && (t.o === '(' || (t.n !== undefined && l[i + 1]?.o === '('))) {
      const k = t.n !== undefined ? Number(t.n) : 1, from = i + (t.n !== undefined ? 2 : 1), to = l.findIndex((z, j) => j >= from && z.o === ')'), m = sideOf(to < 0 ? l.slice(from) : l.slice(from, to)); if (t.n?.[0] === '0') return { side: null, end: false };
      if (to < 0) return { side: null, end: !!m.side || m.end || from >= l.length, shut: !!m.side }; if (!m.side || m.side.some(z => z.in)) return { side: null, end: false };
      side.push({ n: sg * k, x: false, in: m.side }); i = to; open = false; first = false; sg = 1; continue;
    }
    if (!open) return { side: null, end: false };
    if (t.n !== undefined) { const x = /[xy]/.test(l[i + 1]?.o ?? ''); if (t.n.length > 1 && t.n[0] === '0') return { side: null, end: false }; side.push({ n: sg * Number(t.n), x }); if (x) i++; } else if (/[xy]/.test(t.o ?? '')) side.push({ n: sg, x: true }); else return { side: null, end: false };
    open = false; first = false; sg = 1; }
  return { side: open ? null : side, end: open };
};
const rowOf = (signs: Sign[]): EqRow => {
  const at = signs.findIndex(t => t.s === '='), toks = toksOf(signs), k = toks.findIndex(t => t.o === '='), l = at < 0 ? signs : signs.slice(0, at), r = at < 0 ? [] : signs.slice(at + 1), A = sideOf(k < 0 ? toks : toks.slice(0, k)), B = k < 0 ? null : sideOf(toks.slice(k + 1)), letter = signs.some(t => /[xy]/.test(t.s));
  const lacks = !A.side && !A.end ? 'sense' : A.shut || B?.shut ? 'close' : at < 0 ? (A.end ? 'more' : letter ? 'equals' : 'letter') : !A.side ? 'sense' : !r.length || (B && !B.side && B.end) ? 'more' : !B?.side ? 'sense' : !letter ? 'letter' : null;
  return { signs, toks, l, e: at < 0 ? null : signs[at], r, lacks, eq: lacks || !A.side || !B?.side ? null : { l: A.side, r: B.side } };
};
/** what is written, row by row */
export const readEq = (strokes: Stroke[], fixed: Said = {}): EqSum => {
  withLetters(true); try {
    const all = strokes.filter(s => s.p.length > 1 && lenOf(s.p) > 6).map((s): Ink => ({ ...s, b: boxOf([s.p]), l: lineOf(s.p) })); if (!all.length) return EMPTY;
    const flat = (s: Ink) => s.l?.k === 'bar', S0 = most(all.filter(s => !flat(s)).map(s => Math.max(s.b.h, s.b.w * 0.7))) || mid(all.map(s => s.b.w)), us = units(all, S0, ''), big = (u: Unit) => u.s === null || u.s === '8' || u.s === 'x', tall = us.filter(big), S = most(tall.map(u => Math.max(u.b.h, u.b.w * 0.7))) || S0;
    // the rows, by the tall signs; the small ones (+ − =) go to the nearest
    const rows: { y: number; b: number; l: Unit[] }[] = [];
    [...tall].sort((a, b) => b.b.h - a.b.h).forEach(u => { const c = rows.map(r => ({ r, o: (Math.min(r.b, u.b.b) - Math.max(r.y, u.b.y)) / Math.min(Math.max(u.b.h, 1), r.b - r.y) })).filter(x => x.o > 0.35).sort((a, b) => b.o - a.o)[0]; if (c) { const { r } = c; r.l.push(u); const h = r.l.filter(v => v.b.h > 0.6 * S); if (h.length) { r.y = mid(h.map(v => v.b.y)); r.b = mid(h.map(v => v.b.b)); } } else rows.push({ y: u.b.y, b: u.b.b, l: [u] }); });
    // (signs written in two parts, a ring and its leg, make no two rows: together they are hardly taller than one)
    rows.sort((x, y) => x.y - y.y); for (let i = rows.length - 1; i > 0; i--) { const a = rows[i - 1], c = rows[i]; if (Math.max(a.b, c.b) - Math.min(a.y, c.y) < 1.4 * S) { a.l.push(...c.l); a.b = Math.max(a.b, c.b); a.y = Math.min(a.y, c.y); rows.splice(i, 1); } }
    // (a small piece that touches a sign of another row belongs there: the stem of a 4, the tail of a y)
    for (let i = rows.length - 1; i >= 0; i--) { const r = rows[i]; if (rows.length < 2 || r.l.length > 1 || r.l[0].s) continue; const o = rows.find(o => o !== r && o.l.some(v => v.g.some(s => near(s.p, r.l[0].g[0].p) < 0.14 * S) && Math.max(v.b.b, r.l[0].b.b) - Math.min(v.b.y, r.l[0].b.y) < 1.7 * S)); if (o) { o.l.push(r.l[0]); rows.splice(i, 1); } }
    us.filter(u => !tall.includes(u)).forEach(u => { const c = rows.map(r => ({ r, d: u.b.cy < r.y ? r.y - u.b.cy : u.b.cy > r.b ? u.b.cy - r.b : Math.abs(u.b.cy - (r.y + r.b) / 2) * 0.01 })).sort((a, b) => a.d - b.d)[0]; if (c && (c.d < 0.5 * S || rows.length === 1)) c.r.l.push(u); else rows.push({ y: u.b.cy - S / 2, b: u.b.cy + S / 2, l: [u] }); });
    rows.sort((a, b) => a.y - b.y);
    const read = (l: Unit[]) => cut([...l].sort((a, b) => a.b.cx - b.b.cx), S, fixed), lines: Sign[][] = [];
    // an equation that goes on in the next row (after a sign, or before its =) is one
    for (const r of rows) { const t = read(r.l), p = lines[lines.length - 1]; if (!t.length) continue; const has = (l: Sign[]) => l.some(s => s.s === '='); if (p && !(has(p) && has(t)) && (/[+−=]/.test(p[p.length - 1].s) || (/[+=]/.test(t[0].s)))) p.push(...t); else lines.push(t); }
    const eqs = lines.map(rowOf), items = lines.flat(), letters = new Set(items.filter(t => /[xy]/.test(t.s)).map(t => t.s)), letter = letters.has('y') && !letters.has('x') ? 'y' : 'x', two = letters.size > 1;
    // what is missing: in the last row; a row that makes no sense, wherever it is
    const last = eqs[eqs.length - 1], bad = eqs.find(e => e.lacks === 'sense') ?? eqs.slice(0, -1).find(e => e.lacks), lacks = bad ? 'sense' : last.lacks, eq = !!last.e;
    // (a + at the very end, after the =: it may be a 4)
    { const t = last.r[last.r.length - 1]; if (t && t.s === '+' && !fixed[t.ids.join('.')]) t.sure = false; }
    // (it does not hold together: the least sure sign of it is asked about, never guessed)
    if (bad) { const t = [...bad.signs].filter(t => !fixed[t.ids.join('.')]).sort((a, b) => (b.d - (b.sure ? 1 : 0)) - (a.d - (a.sure ? 1 : 0)))[0]; if (t && t.d > 0.03) t.sure = false; }
    return { rows: lines, items, S, rule: null, eq, column: false, state: lacks === 'sense' ? 'odd' : lacks === 'letter' ? 'letter' : lacks === 'more' ? 'more' : lacks === 'close' ? 'close' : 'ok', toks: eqs.flatMap(e => e.toks), sum: null, given: eqs.length > 1 ? BigInt(0) : null, mine: [], same: [], eqs, letter, two };
  } finally { withLetters(false); }
};
/** one sign alone, on a clean page */
export const readOne = (ink: Line[]): { s: string; near: string[]; sure: boolean } => {
  const r = readEq(ink.map((p, i) => ({ id: -1 - i, p }))), t = r.items.length === 1 ? r.items[0] : null; return t ? { s: t.s, near: t.near, sure: t.sure } : { s: 'x', near: ['x', '+'], sure: false };
};
