// (it. 1240, Julian) Write it: a division, as it is written in the 3rd and the 4th grade: 12 ÷ 3 = 4, or the long one: 3, an arc and a line over 12, and the answer over
// the line; what is left over after an R: 13 ÷ 4 = 3 R 1. Here only what stands where; the digits of each number are read as everywhere (sums.ts)
import { boxOf, cloud, lenOf, mine, signs, type Box, type Guess, type Line } from './reader';
import { group, lineOf, most, near, paren, readSum, units, type Ink, type Said, type Sign, type Stroke, type Sum } from './sums';

/** what a division has more than a sum */
export type Div = { /** the arc and the line of a long one: its strokes, its corner and how far it goes */ long: { ids: number[]; x: number; y: number; r: number; b: number } | null; /** the child's own: how many times, and what is left over */ q: bigint | null; r: bigint | null; /** the right ones */ is: { q: bigint; r: bigint } | null; /** the child worked it out under the number: those lines are no part of it */ work: number[]; /** a long one: the number that is missing */ need?: 'inside' | 'front' };

const keyOf = (l: { id: number }[]): string => l.map(s => s.id).join('.');
const inkFrom = (s: Stroke): Ink => ({ ...s, b: boxOf([s.p]), l: s.p.length > 1 && lenOf(s.p) > 6 ? lineOf(s.p) : null });
const sign = (s: string, g: Ink[], more: Partial<Sign> = {}): Sign => ({ s, near: [s], alts: [s], d: 0.02, sure: true, ids: g.map(x => x.id), strokes: g.map(x => x.p), b: boxOf(g.map(x => x.p)), ...more });

// ——— the signs ———
/** a short lying line, a point over it and one under it (one is enough); the points may be small rings */
const divides = (ink: Ink[], S: number, fixed: Said): Ink[] | null => {
  const named = ink.find(s => fixed[String(s.id)] === '÷'), dot = (m: Ink): boolean => Math.max(m.b.w, m.b.h) < 0.26 * S;
  let best = null as { g: Ink[]; c: number } | null;
  for (const f of ink.filter(s => s === named || (s.l?.k === 'bar' && s.b.w > 0.2 * S && s.b.w < 1.4 * S))) {
    const to = (dir: -1 | 1): Ink | undefined => ink.filter(m => m !== f && dot(m) && Math.abs(m.b.cx - f.b.cx) < 0.42 * f.b.w && (m.b.cy - f.b.cy) * dir > 0.05 * S && (m.b.cy - f.b.cy) * dir < 0.62 * S).sort((a, b) => Math.abs(a.b.cy - f.b.cy) - Math.abs(b.b.cy - f.b.cy))[0], up = to(-1), low = to(1);
    if (!up && !low && f !== named) continue; const g = [f, up, low].filter((s): s is Ink => !!s), c = f === named ? 3 : g.length; if (!best || c > best.c) best = { g, c };
  }
  return best && best.g;
};
/** does this line stand like the arc of a long division: from its top to its foot, straight, or bent one way */
const stands = (p: Line): { top: number[]; foot: number[] } | null => {
  const c = cloud([p], 24), a = c[0], z = c[23], [top, foot] = a[1] <= z[1] ? [a, z] : [z, a], h = foot[1] - top[1], w = Math.abs(foot[0] - top[0]); if (h < 1 || w > 1.35 * h || h < 0.5 * lenOf(p)) return null;
  const l = lineOf(p); if (l ? l.k === 'bar' : !paren(p) && lenOf(p) > 1.14 * Math.hypot(h, w)) return null; return { top, foot };
};
const lies = (p: Line): { x: number; y: number; r: number } | null => { const b = boxOf([p]), c = cloud([p], 20), [a, z] = c[0][0] <= c[19][0] ? [c[0], c[19]] : [c[19], c[0]]; return b.w > 2.6 * b.h && b.w > 0.9 * lenOf(p) * 0.94 && Math.abs(z[1] - a[1]) < 0.3 * b.w ? { x: a[0], y: a[1], r: z[0] } : null; };
type Bracket = { g: Ink[]; /** where the arc is at a height */ at: (y: number) => number; x: number; y: number; r: number; b: number };
/** the arc and the line of a long division: the line begins where the arc does, and a number stands under it (or it is clearly long) */
const bracket = (ink: Ink[], S: number): Bracket | null => {
  let best = null as (Bracket & { c: number }) | null;
  const look = (g: Ink[], arc: Line, bar: Line): void => {
    const a = stands(arc), l = lies(bar); if (!a || !l) return; const w = l.r - l.x, h = a.foot[1] - a.top[1], d = Math.hypot(a.top[0] - l.x, a.top[1] - l.y); if (h < 0.55 * S || h > 3.4 * S || w < 0.6 * S || d > 0.42 * S) return;
    const y = Math.min(l.y, a.top[1]), x = (a.top[0] + l.x) / 2, c24 = cloud([arc], 24), at = (v: number): number => c24.reduce((m, q) => (Math.abs(q[1] - v) < Math.abs(m[1] - v) ? q : m))[0];
    const under = ink.filter(s => !g.includes(s) && s.b.h > 0.35 * S && s.b.cy > y && s.b.y > y - 0.25 * S && s.b.y < a.foot[1] - 0.1 * h && s.b.cx > at(s.b.cy) && s.b.cx < l.r + 0.1 * S); if (!under.length && w < 1.05 * S) return;
    const c = d / S - w / S - under.length; if (!best || c < best.c) best = { g, at, x, y, r: l.r, b: a.foot[1], c };
  };
  for (const s of ink) for (const t of ink) if (s !== t && s.b.h > 0.5 * S && t.b.w > 0.55 * S) look([s, t], s.p, t.p);
  // (in one line: from the foot of the arc up and along, or the other way)
  for (const s of ink) if (s.b.w > 0.7 * S && s.b.h > 0.55 * S) { const c = cloud([s.p], 40); for (let k = 6; k < 34; k++) { const one = c.slice(0, k + 1), two = c.slice(k); if (Math.hypot(one[0][0] - two[two.length - 1][0], one[0][1] - two[two.length - 1][1]) < 0.5 * S) break; look([s], one, two); look([s], two, one); } }
  return best;
};

// ——— the numbers ———
/** only digits stand here: what looks like another sign is the digit nearest to it, and is asked about */
const number = (strokes: Stroke[], fixed: Said): Sign[] => {
  if (!strokes.length) return []; const read = readSum(strokes, fixed, true), got: Sign[] = [];
  // (a line over, in or under a digit is the digit's: the roof of a 3, the foot of a 1)
  for (const t of read.items) { const by = t.s === '−' && !fixed[t.ids.join('.')] ? read.items.filter(n => /\d/.test(n.s) && n.strokes.length < 3 && t.b.cx > n.b.x - 0.16 * read.S && t.b.cx < n.b.r + 0.16 * read.S && t.b.cy > n.b.y - 0.3 * read.S && t.b.cy < n.b.b + 0.3 * read.S).sort((a, b) => Math.abs(a.b.cx - t.b.cx) - Math.abs(b.b.cx - t.b.cx))[0] : undefined; if (!by) { got.push(t); continue; } const both = [...by.ids.map((id, i) => ({ id, p: by.strokes[i] })), ...t.ids.map((id, i) => ({ id, p: t.strokes[i] }))].sort((a, b) => a.id - b.id); Object.assign(by, { ids: both.map(s => s.id), strokes: both.map(s => s.p), b: boxOf(both.map(s => s.p)) }); }
  const l = got.map((t): Sign => {
    if (/\d/.test(t.s)) { const only = t.near.filter(n => /\d/.test(n)); return !t.sure && only.length < 2 ? { ...t, near: only, sure: t.d < 0.115 || t.sure } : { ...t, near: only }; }
    const g = signs(t.strokes, '0123456789').map(x => x.s); return fixed[t.ids.join('.')] ? { ...t, sure: false, near: [g[0] ?? '1', g[1] ?? '7'] } : { ...t, s: g[0] ?? '1', near: [g[0] ?? '1', g[1] ?? '7'], alts: g, sure: false };
  });
  // (a number doesn't begin with 0)
  if (l.length > 1 && l[0].s === '0' && !fixed[l[0].ids.join('.')]) { l[0].sure = false; l[0].near = ['0', ...l[0].alts.filter(a => a !== '0' && /\d/.test(a))].slice(0, 2); } return l;
};
const valueOf = (l: Sign[]): bigint | null => (l.length ? BigInt(l.map(t => t.s).join('')) : null);
// (looked at once: a stroke never changes)
const known = new Map<string, Guess[]>(), may = (g: Ink[]): Guess[] => { const key = `${keyOf(g)}:${mine.length}`; let l = known.get(key); if (!l) { if (known.size > 2000) known.clear(); known.set(key, (l = signs(g.map(s => s.p), 'R0123456789'))); } return l; };
/** the answer: its digits, then R and what is left over */
const answer = (ink: Ink[], S: number, fixed: Said): { q: Sign[]; mark: Sign | null; r: Sign[] } => {
  const l = [...ink].sort((a, b) => a.b.cx - b.b.cx); let best = null as { g: Ink[]; d: number; o: number; c: number } | null;
  for (let i = 0; i < l.length; i++) for (let n = 1; n <= 3 && i + n <= l.length; n++) {
    const g = l.slice(i, i + n), key = keyOf([...g].sort((a, b) => a.id - b.id)), said = fixed[keyOf(g)] ?? fixed[key]; if (said && said !== 'R') continue; const b = boxOf(g.map(s => s.p));
    if (said === 'R') { best = { g, d: 0, o: 1, c: -9 }; break; } if (b.w > 1.5 * S || b.h < 0.3 * S || b.h > 1.9 * S || b.w < 0.25 * b.h || !g.every((s, k) => n === 1 || g.some((t, c) => c !== k && near(s.p, t.p) < 0.22 * S))) continue;
    // (an R has a line that stands, at its left: nothing else is looked at)
    const legs = g.filter(s => s.l && s.l.k !== 'bar'); if (n === 1 ? g[0].l : !legs.some(s => s.b.h > 0.38 * b.h && s.b.cx < b.cx)) continue;
    const all = may([...g].sort((a, b) => a.id - b.id)), R = all.find(x => x.s === 'R'), o = all.find(x => x.s !== 'R')?.d ?? 0.3; if (!R || R.d > 0.13 || R.d > o - 0.004) continue; const c = R.d - o * 0.5 - 0.03 * n; if (!best || c < best.c) best = { g, d: R.d, o, c };
  }
  if (!best) return { q: number(l, fixed), mark: null, r: [] };
  // (its own standing line goes with it, and is no 1 before it)
  { const { g } = best, b = boxOf(g.map(s => s.p)), leg = g.some(s => s.l && s.l.k !== 'bar' && s.b.h > 0.38 * b.h && s.b.cx < b.cx - 0.12 * b.w) ? null : l.find(s => !g.includes(s) && s.l && s.l.k !== 'bar' && s.b.h > 0.38 * b.h && s.b.cx < b.cx && s.b.r > b.x - 0.1 * S && !fixed[String(s.id)]); if (leg) best = { ...best, g: [...g, leg] }; }
  const { g, d, o } = best, b = boxOf(g.map(s => s.p)), by = [...g].sort((a, c) => a.id - c.id), digit = signs(by.map(s => s.p), '0123456789')[0]?.s ?? '8', rest = l.filter(s => !g.includes(s));
  return { q: number(rest.filter(s => s.b.cx < b.cx), fixed), mark: sign('R', by, { near: ['R', digit], alts: ['R', digit], d, sure: d === 0 || o - d > 0.02 }), r: number(rest.filter(s => s.b.cx >= b.cx), fixed) };
};

const EMPTY: Sum = { rows: [], items: [], S: 0, rule: null, eq: false, column: false, state: 'empty', toks: [], sum: null, given: null, mine: [], same: [] };
/** does `a` come before `b` when the page is read: in an upper row, or to its left */
const before = (a: Box, b: Box, S: number): boolean => { const m = (a.h < 0.35 * S ? 0.66 : 0.3) * S, /* (the foot of a 1, the roof of a 5) */ y = b.y - m, z = b.b + m, row = (a.cy > y && a.cy < z) || Math.min(a.b, z) - Math.max(a.y, y) > 0.25 * S; return row ? a.cx < b.cx : a.cy < b.cy; };
export const readDiv = (strokes: Stroke[], fixed: Said = {}): Sum => {
  const ink = strokes.map(inkFrom), S = most(ink.filter(s => s.l?.k !== 'bar' && Math.max(s.b.w, s.b.h) > 8).map(s => Math.max(s.b.h, s.b.w * 0.7))) || most(ink.map(s => s.b.w)) || 1, tiny = (s: Ink): boolean => s.p.length < 2 || lenOf(s.p) <= 6, body = ink.filter(s => !tiny(s));
  const arc = bracket(body, S), made = (a: Sign[], b: Sign[], op: Sign, same: Sign[], own: ReturnType<typeof answer>, more: Partial<Div>): Sum => {
    const ans = [...own.q, ...(own.mark ? [own.mark] : []), ...own.r], items = [...a, op, ...b, ...same, ...ans], n = valueOf(a), m = valueOf(b), ok = n !== null && m !== null, is = ok && m !== BigInt(0) ? { q: n / m, r: n % m } : null, q = valueOf(own.q), r = valueOf(own.r);
    const height = most([...a, ...b, ...own.q].map(t => Math.max(t.b.h, t.b.w * 0.7))) || S, half = !!own.mark && (q === null || r === null), good = !!is && q === is.q && (r ?? BigInt(0)) === is.r;
    return { rows: [items], items, S: height, rule: null, eq: !!same.length || (!!more.long && ok), column: false, state: !ok ? (n === null && m === null ? 'one' : 'more') : half ? 'more' : 'ok', toks: [...(n !== null ? [{ n: String(n), by: a }] : []), { o: '÷', by: [op] }, ...(m !== null ? [{ n: String(m), by: b }] : [])], sum: is && !half ? is.q : null, given: q === null || half ? null : good ? q : is && q === is.q ? BigInt(-1) : q, mine: ans, same, div: { long: null, q, r, is, work: [], ...more }, stray: ink.filter(s => tiny(s) && !items.some(t => t.ids.includes(s.id))).map(s => s.id) };
  };
  if (arc) {
    const rest = body.filter(s => !arc.g.includes(s)), mid = (arc.y + arc.b) / 2, over = (s: Ink): boolean => s.b.cy < arc.y + (s.b.cx > arc.r ? 0.35 * S : 0) && s.b.cx > arc.x - 0.9 * S && !(s.b.cx < arc.x && s.b.b > mid), /* (an = after it says nothing here) */ equal = units(rest.filter(s => !over(s) && s.b.cx > arc.r - 0.1 * S), S, '').filter(u => u.s === '=').flatMap(u => u.g), all = rest.filter(s => !equal.includes(s)), up: Ink[] = [], inside: Ink[] = [], front: Ink[] = [], work: Ink[] = [], flat = (s: Ink): boolean => s.l?.k === 'bar';
    const place = (s: Ink): Ink[] => (over(s) ? up : s.b.cx > arc.at(s.b.cy) ? (s.b.y < arc.b - 0.12 * (arc.b - arc.y) ? inside : work) : s.b.y < arc.b + 0.1 * S ? front : work); all.filter(s => !flat(s)).forEach(s => place(s).push(s));
    // (a lying line goes with what it touches: the roof of a 5, even over the line, the tail of a 2)
    all.filter(flat).forEach(s => { const by = all.filter(f => !flat(f)).map(f => ({ f, d: near(f.p, s.p) })).filter(x => x.d < 0.32 * S && Math.min(x.f.b.r, s.b.r) - Math.max(x.f.b.x, s.b.x) > 0.3 * Math.min(s.b.w, x.f.b.w)).sort((x, y) => x.d - y.d)[0]; (by ? [up, inside, front, work].find(l => l.includes(by.f))! : place(s)).push(s); });
    const inOrder = (l: Ink[]): Ink[] => all.filter(s => l.includes(s)), a = number(inOrder(inside), fixed), b = number(inOrder(front), fixed);
    return made(a, b, sign('÷', arc.g, { long: true }), [], answer(inOrder(up), S, fixed), { long: { ids: arc.g.map(s => s.id), x: arc.x, y: arc.y, r: arc.r, b: arc.b }, work: [...work, ...equal].map(s => s.id), ...(a.length ? (b.length ? {} : { need: 'front' as const }) : { need: 'inside' as const }) });
  }
  const g = divides(ink, S, fixed);
  if (g) {
    const op = boxOf(g.map(s => s.p)), rest = body.filter(s => !g.includes(s)), after = rest.filter(s => !before(s.b, op, S)), a = number(rest.filter(s => !after.includes(s)), fixed);
    const two = units(after, S, '').filter(u => u.s === '=' && !fixed[keyOf(u.g)]?.match(/\d/)).sort((x, y) => (before(x.b, y.b, S) ? -1 : 1))[0]?.g ?? after.filter(s => (fixed[String(s.id)] ?? (s.b.w > 0.3 * S && s.b.w > 0.6 * s.b.h && !s.l && group([{ s: null, g: [s], b: s.b }], S)?.[0].s)) === '=').slice(0, 1), e = two.length ? boxOf(two.map(s => s.p)) : null, /** (the first line of an = that is not finished) */ half = e ? undefined : after.find(s => s.l?.k === 'bar' && !fixed[String(s.id)] && after.length > 1 && after.every(o => o === s || o.b.r < s.b.x + 0.1 * S)), left = after.filter(s => !two.includes(s) && s !== half);
    return made(a, number(e ? left.filter(s => before(s.b, e, S)) : left, fixed), sign('÷', g, { near: ['÷', '−'] }), e ? [sign('=', two)] : [], e ? answer(left.filter(s => !before(s.b, e, S)), S, fixed) : { q: [], mark: null, r: [] }, {});
  }
  // no sign of a division yet: what is there is shown. A line without its points is asked about; a + or a × is not what we need here
  const r = readSum(body, fixed, true); if (!body.length) return { ...EMPTY, stray: ink.map(s => s.id) }; const t = r.items.find(t => t.s === '−' && !fixed[t.ids.join('.')]); if (t) { t.s = '÷'; t.near = ['÷', '−']; t.alts = ['÷', '−', '1']; t.sure = false; }
  return { ...r, rule: null, column: false, sum: null, given: null, mine: [], state: r.items.some(t => /[+×−]/.test(t.s)) ? 'op' : r.state === 'ok' ? 'op' : r.state, stray: ink.filter(tiny).map(s => s.id) };
};
