// (it. 494, refactor) part of the tests' model, moved out of additionModel.ts unchanged
import { FLOAT_DECIMALS, gcd, fracCalc, hasCarry, hasBorrow, type Level, type Group, type Op, type Question } from '../additionModel';

export const randInt = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));
// a number with exactly `digits` digits (1 digit: 1–9, never 0)
export const randNumber = (digits: number): number => (digits === 1 ? randInt(1, 9) : randInt(10 ** (digits - 1), 10 ** digits - 1));

// One question of a group, different from the ones already in `used` (a + b and b + a count as the same)
// two numbers of `digits` digits that carry nowhere: column by column, the two digits add up to 9 at most (the leftmost
// ones never 0) — made directly, since for long numbers a random pair almost always carries somewhere
export const noCarryPair = (digits: number): [number, number] => {
  let a = 0, b = 0;
  for (let k = digits - 1; k >= 0; k--) {
    const lead = k === digits - 1 && digits > 1;
    const x = lead ? randInt(1, 8) : randInt(0, 9);
    const y = lead ? randInt(1, 9 - x) : randInt(0, 9 - x);
    a = a * 10 + x; b = b * 10 + y;
  }
  return [a, b];
};
// Float (see FLOAT_DECIMALS): each number's digits drawn place by place (p: 0 the units, −1 the tenths, …), its first
// digit and its last decimal never 0 (no 03.4, no 3.40); without carry the two digits of each place they share add up
// to 9 at most, made directly
export const floatPair = (g: Group, level: Level): Question => {
  const [lo, hi] = FLOAT_DECIMALS[level];
  const n = g.digits;
  const da = randInt(lo, Math.min(hi, n - 1));
  const db = level === 'beginner' ? da : randInt(lo, Math.min(hi, n - 1));
  const d = Math.max(da, db);
  const range = (dec: number, p: number): [number, number] | null => {
    const top = n - dec - 1;
    if (p > top || p < -dec) return null;
    return [p === top || p === -dec ? 1 : 0, 9];
  };
  let a = 0, b = 0;
  for (let p = -d; p <= n - Math.min(da, db) - 1; p++) {
    const ra = range(da, p), rb = range(db, p);
    let x = 0, y = 0;
    if (ra && rb && !g.carry) { x = randInt(ra[0], 9 - rb[0]); y = randInt(rb[0], 9 - x); }
    else { if (ra) x = randInt(ra[0], ra[1]); if (rb) y = randInt(rb[0], rb[1]); }
    a += x * 10 ** (p + d); b += y * 10 ** (p + d);
  }
  return { ...g, a, b, da, db };
};
// Subtraction (it. 303): a > b, never a negative result. Both numbers have `digits` digits, except 1 digit with borrow:
// a teen minus one digit (13 − 7), the first subtraction with a borrow a child meets. Without borrow each column's top
// digit is at least the bottom one (made directly). Float: with borrow any decimals (the bigger number first); without
// borrow both the same decimals (else a place only the second number has would always borrow)
export const subPair = (g: Group): [number, number] => {
  if (g.digits === 1) {
    if (g.carry) { const a = randInt(11, 18); return [a, randInt((a % 10) + 1, 9)]; }
    const a = randInt(2, 9); return [a, randInt(1, a - 1)];
  }
  if (g.carry) { const a = randNumber(g.digits), b = randNumber(g.digits); return a >= b ? [a, b] : [b, a]; }
  let a = 0, b = 0;
  for (let k = g.digits - 1; k >= 0; k--) {
    const lead = k === g.digits - 1;
    const x = lead ? randInt(1, 9) : randInt(0, 9);
    const y = lead ? randInt(1, x) : randInt(0, x);
    a = a * 10 + x; b = b * 10 + y;
  }
  return [a, b];
};
export function makeSub(g: Group, used: Set<string>, level?: Level): Question {
  let last: Question = { ...g, a: 2, b: 1, op: 'sub' };
  for (let i = 0; i < 5000; i++) {
    let q: Question;
    if (level) {
      const f = floatPair({ ...g, carry: true }, level);
      let { a, b, da, db } = f;
      if (!g.carry && da !== db) continue;
      if (a < b) { [a, b] = [b, a]; [da, db] = [db, da]; }
      q = { ...g, a, b, da, db, op: 'sub' };
    } else {
      const [a, b] = subPair(g);
      q = { ...g, a, b, op: 'sub' };
    }
    if (q.a <= q.b || hasBorrow(q.a, q.b) !== g.carry) continue;
    last = q;
    const key = `${q.da}:${q.a}-${q.db}:${q.b}`;
    if (used.has(key)) continue;
    used.add(key);
    return q;
  }
  return last;
}
// Multiplication (it. 308): any carry in a row of the work (and, by 2 digits, in adding the two rows) makes it "with carry"
export const hasMulCarry = (a: number, b: number): boolean => {
  const rows = b >= 10 ? [b % 10, Math.floor(b / 10)] : [b];
  for (const y of rows) for (let x = a, c = 0; x > 0; x = Math.floor(x / 10)) { c = Math.floor(((x % 10) * y + c) / 10); if (c) return true; }
  return b >= 10 && hasCarry(a * (b % 10), a * Math.floor(b / 10) * 10);
};
// the second number: 2–9 (1 digit), else 11–99 without a 0 (×10 teaches nothing here); without carry made from small
// digits so a carry-free pair turns up
export const mulPair = (g: Group): [number, number] => {
  const bd = g.bd ?? 1;
  const digit = (lo: number, hi: number) => randInt(lo, hi);
  if (g.carry) {
    const a = g.digits === 1 ? digit(2, 9) : randNumber(g.digits);
    const b = bd === 1 ? digit(2, 9) : digit(1, 9) * 10 + digit(1, 9);
    return [a, b];
  }
  const b = bd === 1 ? (g.digits === 1 ? digit(2, 4) : digit(2, 3)) : digit(1, 2) * 10 + digit(1, 3);
  const top = Math.max(1, Math.floor(9 / (bd === 1 ? b : Math.max(b % 10, Math.floor(b / 10)))));
  let a = 0;
  for (let k = 0; k < g.digits; k++) a = a * 10 + (k === 0 ? digit(g.digits === 1 ? 2 : 1, Math.max(g.digits === 1 ? 2 : 1, top)) : digit(0, top));
  return [a, b];
};
export function makeMul(g: Group, used: Set<string>): Question {
  let last: Question = { ...g, a: 2, b: 2, op: 'mul' };
  for (let i = 0; i < 5000; i++) {
    const [a, b] = mulPair(g);
    // (no 0 at the end of the first number: × 10 teaches nothing here)
    if (a < 2 || a % 10 === 0 || hasMulCarry(a, b) !== g.carry) continue;
    const q: Question = { ...g, a, b, op: 'mul' };
    last = q;
    const key = g.digits === 1 ? `${Math.min(a, b)}x${Math.max(a, b)}` : `${a}x${b}`;
    if (used.has(key)) continue;
    used.add(key);
    return q;
  }
  return last;
}
// Division (it. 309): divisor 2–9; exact or with a remainder 1 … divisor − 1; the dividend with `digits` digits (the
// table: quotient 2–9). With decimals, a remainder means the result goes on after the point
export function makeDiv(g: Group, used: Set<string>, dm: boolean): Question {
  let last: Question = { ...g, a: 4, b: 2, op: 'div', ...(dm ? { dm: true } : {}) };
  for (let i = 0; i < 5000; i++) {
    const b = randInt(2, 9);
    const lo = g.table ? 2 : Math.ceil(10 ** (g.digits - 1) / b), hi = g.table ? 9 : Math.floor((10 ** g.digits - 1) / b);
    if (lo > hi) continue;
    const qt = randInt(lo, hi), r = g.carry ? randInt(1, b - 1) : 0, a = b * qt + r;
    if (!g.table && String(a).length !== g.digits) continue;
    const q: Question = { ...g, a, b, op: 'div', ...(dm ? { dm: true } : {}) };
    last = q;
    const key = `${a}:${b}`;
    if (used.has(key)) continue;
    used.add(key);
    return q;
  }
  return last;
}
// Fractions (it. 311): proper fractions (numerator 1 … denominator − 1); a subtraction never below 0 (the bigger first)
export function makeFrac(g: Group, used: Set<string>, sg = false): Question {
  const fop = g.fop ?? (g.carry ? 'sub' : 'add');
  // (× and : — no common denominator needed: the denominators only grow with the level)
  const DMAX: Record<string, number> = { same: 5, multiple: 7, coprime: 9, shared: 12 };
  const pickD = (): [number, number] => {
    if (fop === 'mul' || fop === 'div') { const m = DMAX[g.fk ?? 'same']; return [randInt(2, m), randInt(2, m)]; }
    switch (g.fk) {
      case 'multiple': { const d1 = randInt(2, 5), k = randInt(2, d1 <= 3 ? 4 : 2); return Math.random() < 0.5 ? [d1, d1 * k] : [d1 * k, d1]; }
      case 'coprime': { for (;;) { const d1 = randInt(2, 9), d2 = randInt(2, 9); if (d1 !== d2 && gcd(d1, d2) === 1) return [d1, d2]; } }
      case 'shared': { for (;;) { const d1 = randInt(4, 12), d2 = randInt(4, 12); if (d1 !== d2 && gcd(d1, d2) > 1 && d1 % d2 && d2 % d1) return [d1, d2]; } }
      default: { const d = randInt(3, 9); return [d, d]; }
    }
  };
  let last: Question = { ...g, a: 1, b: 1, op: 'frac', fr: [1, 2, 1, 4] };
  for (let i = 0; i < 5000; i++) {
    const [d1, d2] = pickD();
    let fr: [number, number, number, number] = [randInt(1, d1 - 1), d1, randInt(1, d2 - 1), d2];
    if (fr[0] * fr[3] === fr[2] * fr[1]) continue; // (two equal fractions: nothing to learn)
    // (each fraction already in its simplest form — no 4/8 — and no whole number for a result: 1/4 + 3/4)
    if (gcd(fr[0], fr[1]) !== 1 || gcd(fr[2], fr[3]) !== 1) continue;
    // (+ / −: each fraction its sign, at least one negative)
    const fs: [number, number] | undefined = sg ? (() => { const a = Math.random() < 0.5 ? -1 : 1, b = Math.random() < 0.5 ? -1 : 1; return a > 0 && b > 0 ? (Math.random() < 0.5 ? [-1, 1] : [1, -1]) : [a, b]; })() : undefined;
    // (positive only: a subtraction never below 0 — the bigger first)
    if (!sg && fop === 'sub' && fr[0] * fr[3] < fr[2] * fr[1]) fr = [fr[2], fr[3], fr[0], fr[1]];
    const [rn, rd] = fracCalc(fr, fop, fs);
    if (rd === 1 || rn === 0) continue; // (no whole number, no 0, for a result)
    const q: Question = { ...g, a: fr[0], b: fr[2], op: 'frac', fr, fop, ...(fs ? { fs } : {}) };
    last = q;
    const key = `${fr.join('/')}${fop}${fs ? fs.join('') : ''}`;
    if (used.has(key)) continue;
    used.add(key);
    return q;
  }
  return last;
}
export function makeQuestion(g: Group, used: Set<string>, level?: Level, op: Op = 'add', dm = false, sg = false): Question {
  if (op === 'frac') return makeFrac(g, used, sg);
  if (op === 'div') return makeDiv(g, used, dm);
  if (op === 'mul') return makeMul(g, used);
  if (op === 'sub') return makeSub(g, used, level);
  if (level) {
    let last = floatPair(g, level);
    for (let i = 0; i < 5000; i++) {
      const q = floatPair(g, level);
      if (hasCarry(q.a, q.b) !== g.carry) continue;
      last = q;
      const key = `${q.da}:${q.a}+${q.db}:${q.b}`;
      if (used.has(key)) continue;
      used.add(key);
      return q;
    }
    return last;
  }
  let last: Question = { ...g, a: 0, b: 0 };
  for (let i = 0; i < 5000; i++) {
    const [a, b] = g.carry || g.digits === 1 ? [randNumber(g.digits), randNumber(g.digits)] : noCarryPair(g.digits);
    if (hasCarry(a, b) !== g.carry) continue;
    last = { ...g, a, b };
    const key = `${Math.min(a, b)}+${Math.max(a, b)}`;
    if (used.has(key)) continue;
    used.add(key);
    return last;
  }
  return last;
}
