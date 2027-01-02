// (it. 494, refactor) part of the tests' model, moved out of additionModel.ts unchanged
import { type Find, fopOf, DEC4, DIV_SCALE, gcd, fracOf, fracVal, fracCalc, hasBorrow, resultOf, decOf, type FOp, type Op } from './additionModel';

// Multiple choice (Julian): 4 answers, 3 of them wrong — wrong the way a child gets it wrong: the carry forgotten,
// a ten or a unit too many or too few, the digits turned round
// (the carry forgotten: each column keeps only its units digit, the leftmost one is written whole — 957 + 167 → 1014)
export const withoutCarry = (a: number, b: number): number => {
  let r = 0, p = 1, x = a, y = b;
  for (; x >= 10 || y >= 10; p *= 10, x = Math.floor(x / 10), y = Math.floor(y / 10)) r += (((x % 10) + (y % 10)) % 10) * p;
  return r + (x + y) * p;
};
export const rand = (n: number): number => {
  const c = globalThis.crypto;
  if (c?.getRandomValues) { const u = new Uint32Array(1); const lim = Math.floor(2 ** 32 / n) * n; do c.getRandomValues(u); while (u[0] >= lim); return u[0] % n; }
  return Math.floor(Math.random() * n);
};
export const shuffle = <T,>(xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
// (subtraction) the borrow forgotten: in each column the smaller digit taken from the bigger one (52 − 37 → 25)
export const smallFromBig = (a: number, b: number): number => {
  let r = 0, p = 1;
  for (let x = a, y = b; x > 0 || y > 0; p *= 10, x = Math.floor(x / 10), y = Math.floor(y / 10)) r += Math.abs((x % 10) - (y % 10)) * p;
  return r;
};
// (subtraction) borrowed, but the column lent from not made 1 smaller (52 − 37 → 25: 12 − 7 = 5, then 5 − 3 = 2, not 4 − 3)
export const borrowKept = (a: number, b: number): number => {
  let r = 0, p = 1;
  for (let x = a, y = b; x > 0 || y > 0; p *= 10, x = Math.floor(x / 10), y = Math.floor(y / 10)) {
    const t = x % 10, u = y % 10;
    r += (t >= u ? t - u : t + 10 - u) * p;
  }
  return r;
};
export function subChoices(q: { a: number; b: number; carry: boolean; digits: number; da?: number; db?: number }): number[] {
  const s = q.a - q.b;
  const float = q.da !== undefined;
  const d = decOf(q);
  const unaligned = float && q.da !== q.db ? Math.abs(q.a / 10 ** (d - (q.da ?? 0)) - q.b / 10 ** (d - (q.db ?? 0))) : null;
  const len = String(s).length;
  const ok = (v: number) => v >= 0 && v !== s && (q.carry || String(v).length === len);
  const first = q.carry ? [smallFromBig(q.a, q.b), borrowKept(q.a, q.b)] : [];
  if (unaligned !== null && unaligned > 0 && unaligned !== s) first.unshift(unaligned);
  const near = q.digits === 1 && !q.carry
    ? [s + 1, s - 1, s + 2, s - 2, s + 3]
    : [s + 10, s - 10, s + 1, s - 1, s + 2, s - 2, s + 11, s - 9];
  if (q.digits >= 2) near.push(s + 100, s - 100);
  const wrong: number[] = [];
  for (const v of [...first.filter(v => ok(v) || v === unaligned), ...shuffle(near.filter(ok))]) if (!wrong.includes(v) && wrong.length < 3) wrong.push(v);
  for (let k = 3; wrong.length < 3 && k < 10 ** (len + 1); k++) for (const v of [s + k, s - k]) if (wrong.length < 3 && v >= 0 && v !== s && !wrong.includes(v)) wrong.push(v);
  return shuffle([s, ...wrong]);
}
// (multiplication) the carries forgotten: each column keeps only the units of its product, the leftmost whole (47 × 3 → 1221)
export const mulNoCarry = (a: number, b: number): number => {
  let r = 0, p = 1, x = a;
  for (; x >= 10; p *= 10, x = Math.floor(x / 10)) r += (((x % 10) * b) % 10) * p;
  return r + x * b * p;
};
export function mulChoices(q: { a: number; b: number; carry: boolean; digits: number }): number[] {
  const s = q.a * q.b, len = String(s).length;
  const two = q.b >= 10;
  const ok = (v: number) => v > 0 && v !== s && (q.carry || String(v).length === len);
  const first = two
    ? [q.a * (q.b % 10) + q.a * Math.floor(q.b / 10), ...(q.carry ? [s + 10, s - 10] : [])] // (the second row not moved left)
    : [...(q.carry ? [mulNoCarry(q.a, q.b)] : []), q.a * (q.b + 1), q.a * (q.b - 1)];
  const near = [s + 10, s - 10, s + 1, s - 1, s + 2, s - 2, s + 100, s - 100, ...(two ? [s + q.a, s - q.a] : [])];
  const wrong: number[] = [];
  for (const v of [...first.filter(ok), ...shuffle(near.filter(ok))]) if (!wrong.includes(v) && wrong.length < 3) wrong.push(v);
  for (let k = 3; wrong.length < 3 && k < 10 ** (len + 1); k++) for (const v of [s + k, s - k]) if (wrong.length < 3 && v > 0 && v !== s && !wrong.includes(v)) wrong.push(v);
  return shuffle([s, ...wrong]);
}
// (division) wrong the way a child gets it wrong: one too many / too few times, the remainder forgotten, a remainder as
// big as the divisor or more (one time too few), a 0 in the quotient left out (412 : 4 → 13); with decimals one whole
// too many / few, the point in the wrong place, a decimal off by one
export function divChoices(q: { a: number; b: number; carry: boolean; dm?: boolean }): number[] {
  const s = resultOf({ ...q, op: 'div' }), S = DIV_SCALE;
  const qt = Math.floor(q.a / q.b), r = q.a % q.b;
  const dropZero = (n: number) => Number(String(n).replace(/0/g, '') || '0');
  const cands = q.dm
    ? [s + S, s - S, Math.floor(s / 10), s * 10, s + 1, s - 1, s + 100, s - 100, dropZero(qt) * S + (s % S)]
    : [(qt + 1) * S + r, (qt - 1) * S + r, ...(r ? [qt * S] : [qt * S + 1]), (qt - 1) * S + r + q.b, dropZero(qt) * S + r, qt * S + ((r + 1) % q.b), (qt + 2) * S + r];
  const ok = (v: number) => v > 0 && v !== s && (q.dm || v % S < 1000) && Math.floor(v / S) >= 1;
  const wrong: number[] = [];
  for (const v of [...cands.slice(0, 4).filter(ok), ...shuffle(cands.slice(4).filter(ok))]) if (!wrong.includes(v) && wrong.length < 3) wrong.push(v);
  for (let k = 1; wrong.length < 3 && k < 50; k++) for (const v of [s + k * S, s - k * S]) if (wrong.length < 3 && ok(v) && !wrong.includes(v)) wrong.push(v);
  return shuffle([s, ...shuffle(wrong).slice(0, 3)]);
}
// (fractions) the numerators added and the denominators added (1/2 + 1/3 → 2/5), one fraction not amplified to the
// common denominator, the denominators multiplied but the numerators only added, one more / less on top — all
// simplified, none equal to the right one
export function fracChoices(q: { carry: boolean; fr?: [number, number, number, number]; fop?: FOp; fs?: [number, number] }): number[] {
  const fr = q.fr ?? [1, 2, 1, 4], fop = fopOf(q), fs = q.fs ?? [1, 1];
  const [rn, rd] = fracCalc(fr, fop, q.fs);
  const n1 = fr[0] * fs[0], d1 = fr[1], n2 = fr[2] * fs[1], d2 = fr[3];
  const L = (d1 * d2) / gcd(d1, d2);
  const simp = (n: number, d: number): number | null => { if (n === 0 || d <= 0) return null; const g = gcd(n, d); return fracVal(n / g, d / g); };
  const op = (x: number, y: number) => (fop === 'sub' ? x - y : x + y);
  const cands: (number | null)[] = fop === 'mul'
    // (×: across — top × bottom; the denominators kept; the tops added)
    ? [simp(n1 * d2, d1 * n2), simp(n1 * n2, L), simp(n1 + n2, d1 * d2), simp(n1 * n2, d1 + d2)]
    : fop === 'div'
      // (:: straight across without turning the second one round; the first one turned instead)
      ? [simp(n1 * n2, d1 * d2), simp(d1 * n2, n1 * d2), simp(n1 * d1, n2 * d2), simp(n1, d1 * n2)]
      : [simp(op(n1, n2), d1 === d2 ? d1 + d2 : op(d1, d2)), simp(op(n1 * (L / d1), n2), L), simp(op(n1, n2 * (L / d2)), L), simp(op(n1, n2), L), simp(op(n1, n2), d1 * d2)];
  // (+ / −: the sign wrong — the right size with the other sign — first)
  if (q.fs) cands.unshift(simp(-rn, rd));
  cands.push(simp(rn + 1, rd), simp(rn - 1, rd), simp(rn, rd + 1), simp(rn * 2 + 1, rd * 2));
  const s = fracVal(rn, rd);
  const same = (v: number) => { const [n, d] = fracOf(v); return n * rd === rn * d; };
  const wrong: number[] = [];
  for (const v of cands) if (v !== null && !same(v) && !wrong.includes(v) && wrong.length < 3 && fracOf(v)[1] > 1 && (q.fs || v > 0)) wrong.push(v);
  for (let k = 2; wrong.length < 3 && k < 30; k++) { const v = simp(rn * k + 1, rd * k); if (v !== null && !same(v) && !wrong.includes(v)) wrong.push(v); }
  return shuffle([s, ...wrong]);
}
/** (it. 1241) a custom test's question on one line: the right number and three near it (7 + ? = 12: 5, and the 19 of adding all that is seen) */
const nearChoices = (q: { a: number; b: number; find?: Find; op?: Op }): number[] => {
  // (× ÷: 6 × ? = 42 with the 6 taken away, 36; ? ÷ 7 = 8 with the two added, 15. Fractions: the tops in sight added)
  // (− : 42 − 17 with the smaller digit from the bigger, 35; 12 − ? = 5 with both numbers seen added, 17; ? − 5 = 7 with one taken from the other, 2)
  const r = resultOf(q), tens = r >= 10 ? [r + 10, r - 10] : [], all = q.op === 'mul' ? [Math.abs(q.a * q.b - (q.find === 'a' ? q.b : q.a)), r + 1, r - 1, r + 2, r - 2] : q.op === 'div' ? (q.find === 'a' ? [q.b + q.a / q.b, r + q.b, r - q.b, r + 1, r - 1] : [q.a - q.a / q.b, r + 1, r - 1, r + 2, r - 2]) : q.op === 'frac' ? [(q as { fop?: FOp }).fop === 'sub' ? (q.find === 'a' ? Math.abs(q.a - 2 * q.b) : 2 * q.a - q.b) : q.a + q.b + (q.find === 'a' ? q.b : q.a), r + 1, r - 1, r + 2, r - 2] : q.op === 'sub' ? [q.find === 'sum' ? (hasBorrow(q.a, q.b) ? smallFromBig(q.a, q.b) : r + 1) : q.find === 'b' ? q.a + (q.a - q.b) : Math.abs(q.a - 2 * q.b), r + 1, r - 1, r + 2, r - 2, ...tens] : q.find === 'sum' ? [withoutCarry(q.a, q.b), r + 1, r - 1, r + 2, ...tens] : [q.a + q.b + (q.find === 'a' ? q.b : q.a), r + 1, r - 1, r + 2, r - 2, ...tens], wrong: number[] = [];
  for (const v of [all[0], ...shuffle(all.slice(1)), r + 3, r + 4, r + 5]) if (v >= (q.op === 'frac' ? 1 : 0) && v !== r && !wrong.includes(v) && wrong.length < 3) wrong.push(v);
  return shuffle([r, ...wrong]);
};
/** (it. 1254) two decimals: the point one place off, the digits put together as if the points did not count (2.5 + 1.25 = 1.5), one step too many or too few. None equal to the right one */
const decChoices = (q: { a: number; b: number; find?: Find; op?: Op }): number[] => {
  const r = resultOf({ ...q, dl: true } as Parameters<typeof resultOf>[0]), step = [1000, 100, 10, 1].map(p => p * 10).find(p => r % p === 0) ?? 1, places = (v: number) => String(v / DEC4).split('.')[1]?.length ?? 0, D = Math.max(places(q.a), places(q.b));
  const raw = (v: number) => Math.round((v / DEC4) * 10 ** places(v)), blind = q.find !== 'sum' ? (q.op === 'sub' || q.op === 'div' ? q.a + q.b : Math.abs(q.a - q.b)) : q.op === 'sub' ? (Math.abs(raw(q.a) - raw(q.b)) * DEC4) / 10 ** D : q.op === 'add' || !q.op ? ((raw(q.a) + raw(q.b)) * DEC4) / 10 ** D : 0;
  const times = q.op === 'mul' || q.op === 'div', wrong: number[] = [], l = times ? [r * 10, r / 10, r * 100, r + step, r - step] : [blind, ...shuffle([r + step, r - step, r + 10 * step, r - 10 * step]), r * 10, r + 2 * step];
  for (const v of [...l, r + 3 * step, r + 4 * step, r + 5 * step]) if (v > 0 && Number.isInteger(v) && v !== r && !wrong.includes(v) && wrong.length < 3) wrong.push(v);
  return shuffle([r, ...wrong]);
};
/** (it. 1252) two fractions with one bottom number: the bottoms added, too (1/5 + 2/5 = 3/10), a top too many or too few, the other sign; none equal to the right one */
const sameChoices = (q: { a: number; b: number; carry: boolean; fr?: [number, number, number, number]; fop?: FOp }): number[] => {
  const d = q.fr?.[1] ?? 2, minus = fopOf(q) === 'sub', t = minus ? q.a - q.b : q.a + q.b, other = minus ? q.a + q.b : Math.abs(q.a - q.b), l: [number, number][] = [[t, 2 * d], ...shuffle<[number, number]>([[t + 1, d], [t - 1, d], [other, d]]), [t + 2, d], [t + 3, d]], wrong: number[] = [];
  for (const [n, m] of l) { const v = fracVal(n, m); if (n > 0 && n * d !== t * m && !wrong.some(w => { const [x, y] = fracOf(w); return x * m === n * y; }) && wrong.length < 3) wrong.push(v); }
  return shuffle([fracVal(t, d), ...wrong]);
};
/** (it. 1256) numbers below zero: the other sign, the signs not looked at (−7 + 4 = 11, 4 − (−7) = −3), one too many */
const negChoices = (q: { a: number; b: number; find?: Find; op?: Op }): number[] => {
  const r = resultOf({ ...q, ng: true } as Parameters<typeof resultOf>[0]), { a, b } = q, x = Math.abs(a), y = Math.abs(b), wrong: number[] = [], sum = q.find === 'sum';
  const l = [-r, ...(sum && (q.op === 'add' || !q.op) ? [x + y, a - b, -(x + y)] : sum && q.op === 'sub' ? [a + b, -(a + b), x + y] : sum ? [] : [a + b, a - b]), ...shuffle([r + 1, r - 1, -r + 1, -r - 1]), r + 2, r - 2, r + 3];
  for (const v of l) if (v !== r && !wrong.includes(v) && wrong.length < 3) wrong.push(v === 0 ? 0 : v);
  return shuffle([r, ...new Set(wrong)]);
};
export function makeChoices(q: { ng?: boolean; find?: Find; same?: boolean; dl?: boolean; a: number; b: number; carry: boolean; digits: number; da?: number; db?: number; op?: Op; dm?: boolean; fr?: [number, number, number, number]; fop?: FOp; fs?: [number, number] }): number[] {
  if (q.dl) return decChoices(q);
  if (q.ng) return negChoices(q);
  if (q.find === 'a' || q.find === 'b' || (q.find && (q.op ?? 'add') !== 'mul')) return nearChoices(q);
  if (q.same) return sameChoices(q);
  if (q.op === 'frac') return fracChoices(q);
  if (q.op === 'div') return divChoices(q);
  if (q.op === 'mul') return mulChoices(q);
  if (q.op === 'sub') return subChoices(q);
  const s = q.a + q.b;
  const float = q.da !== undefined;
  const d = decOf(q);
  // (float, different decimals) the point not lined up: the digits added as written, right-aligned (12.5 + 3.27 → 4.52)
  const unaligned = float && q.da !== q.db ? q.a / 10 ** (d - (q.da ?? 0)) + q.b / 10 ** (d - (q.db ?? 0)) : null;
  // (Julian) without carry the wrong answers have as many digits as the right one: 3 + 2 → only 1–9, two 2-digit
  // numbers → only 2-digit answers (no carry, so nothing can spill into one more digit)
  const len = String(s).length;
  const ok = (v: number) => v > 0 && v !== s && (q.carry || String(v).length === len);
  const first = q.carry ? [withoutCarry(q.a, q.b)] : [];
  if (unaligned !== null && unaligned > 0 && unaligned !== s) first.unshift(unaligned);
  // (small sums without carry: only the close ones — 16 for 4 + 2 would be too easy to rule out)
  const near = q.digits === 1 && !q.carry
    ? [s + 1, s - 1, s + 2, s - 2, s + 3]
    : [s + 10, s - 10, s + 1, s - 1, s + 2, s - 2, s + 11, s - 9, ...(s % 10 !== 0 && !float ? [Number(String(s).split('').reverse().join(''))] : [])]; // (turned round only without a 0 at the end: 860 → 68 would be too easy)
  if (q.digits >= 2) near.push(s + 100, s - 100);
  const wrong: number[] = [];
  for (const v of [...first.filter(v => ok(v) || v === unaligned), ...shuffle(near.filter(ok))]) if (!wrong.includes(v) && wrong.length < 3) wrong.push(v);
  for (let d = 3; wrong.length < 3 && d < 10 ** len; d++) for (const v of [s + d, s - d]) if (wrong.length < 3 && ok(v) && !wrong.includes(v)) wrong.push(v);
  // (Julian) the right answer anywhere, the first place too: a fair shuffle (Fisher–Yates), each order as likely —
  // from the browser's crypto random numbers when there are any
  return shuffle([s, ...wrong]);
}

// Show me how (Julian): the additions of the animated demo of a level — one of each of its groups, first with whole
// numbers, then the same groups with decimals. With decimals, from Medium up, two numbers with different decimals (to
// show the 0s); with carry, a carry out of the last column (to show it coming down) and, with decimals, one over the
// point (from the tenths into the units)
// (subtraction, it. 307: with borrow, one where the mistake — the smaller digit from the bigger — gives a wrong answer;
// with decimals, a borrow over the point, from the units into the tenths)
