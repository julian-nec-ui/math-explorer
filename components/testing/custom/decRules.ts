// (it. 1254, Julian: Custom for grade 5) Decimals in the workshop: + − × ÷ with tenths and hundredths, typed as they are written, with a point (`dec`: the keypad has its key, the paper reads it).
// The numbers of a question are kept whole, in ten-thousandths (DEC4: 2.5 → 25000), so nothing is ever lost; customModel.ts makes the question of them. Each operation has six kinds, from
// tenths to what the 5th grade finds hard: lengths that differ, a whole number with no point to be seen, an answer smaller than what we began with
import { DEC4, dec4, resultOf } from '../model/additionModel';
import { rand } from '../model/choices';
import type { Asked, Points, Rule, Spot } from './customRules';

type Op4 = 'add' | 'sub' | 'mul' | 'div';
const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1), pick = (...l: number[]): number => l[rand(l.length)];
/** hundredths → as they are kept */
const H = (n: number): number => n * (DEC4 / 100), T = (n: number): number => n * (DEC4 / 10), W = (n: number): number => n * DEC4;
/** thousandths → as they are kept */
const M = (n: number): number => n * (DEC4 / 1000);
/** how many digits after the point */
export const places = (v: number): number => dec4(v).split('.')[1]?.length ?? 0;
const answer = (op: Op4, a: number, b: number): number => resultOf({ a, b, op, dl: true } as Parameters<typeof resultOf>[0]);
const made = (a: number, b: number, find: Spot = 'sum'): ReturnType<Rule['one']> => [a, b, find];
const whole = (v: number): boolean => v % DEC4 === 0, ten = (v: number): boolean => v === W(10) || v === W(100) || v === W(1000);
/** a digit of a number, from 1 to 9: what it ends in, so 2.50 is never made */
const digit = (): number => from(1, 9);

const say = (op: Op4, { a, b, find }: Asked): { pts: Points; say: string } => {
  const m = find !== 'sum', [p, q] = [places(a), places(b)], D = Math.max(p, q), up = (pts: number, what: string) => ({ pts: Math.min(3, pts + (m ? 1 : 0)) as Points, say: m ? 'a number is missing' : what });
  if (op === 'add' || op === 'sub') {
    const x = a / 10 ** (4 - D), y = b / 10 ** (4 - D); let c = 0, any = false; for (let i = 0, u = x, v = y; i < 6; i++, u = Math.floor(u / 10), v = Math.floor(v / 10)) { c = op === 'sub' ? (u % 10 < (v % 10) + c ? 1 : 0) : u % 10 + (v % 10) + c > 9 ? 1 : 0; if (c) any = true; }
    const lends = op === 'sub' ? 'with borrowing' : 'with a carry';
    if (whole(a) !== whole(b)) return up(op === 'sub' && whole(a) ? 3 : 2, whole(a) && op === 'sub' ? 'from a whole number' : `${dec4(whole(a) ? a : b)} is the same as ${dec4(whole(a) ? a : b)}.0`);
    if (p !== q) return up(3, 'different lengths');
    return up(D > 2 ? 3 : D === 2 || any ? 2 : 1, `${D > 2 ? 'thousandths' : D === 2 ? 'hundredths' : 'tenths'}${any ? `, ${lends}` : ''}`);
  }
  if (op === 'mul') {
    if (ten(a) || ten(b)) return up(1, 'the point moves to the right');
    if (whole(a) || whole(b)) return up(D > 1 ? 2 : 1, 'by a whole number');
    return up(p + q > 2 || (a > W(1) && b > W(1)) ? 3 : 2, `${p + q} decimal places in all`);
  }
  if (ten(b)) return up(1, 'the point moves to the left');
  if (whole(b)) return up(whole(a) ? 3 : places(answer('div', a, b)) > p ? 3 : 2, whole(a) ? 'a decimal comes out' : 'by a whole number');
  return up(q > 1 || p > q ? 3 : 2, q > 2 ? 'by thousandths' : q > 1 ? 'by hundredths' : 'by tenths');
};
const no = (op: Op4) => (a: number, b: number, find: Spot): string => {
  if (op === 'div' && !b) return 'We can’t divide by 0.';
  if (!a || !b) return 'A 0 makes no question here.';
  if (op === 'sub' && a <= b) return a === b ? 'That leaves nothing.' : 'The bigger number goes first.';
  if (op === 'mul') { if (places(a) + places(b) > 4 || a / DEC4 * (b / DEC4) >= 100000) return 'Too long: take a digit off.'; if (whole(a) && whole(b)) return 'Give one a point, like 2.5.'; return ''; }
  if (op === 'div') {
    const r = (a * DEC4) / b; if (!Number.isInteger(r) || (r % 10 && places(a) < 4)) return find === 'sum' ? 'This division never ends.' : 'These two do not fit.';
    return whole(a) && whole(b) && r % DEC4 === 0 ? 'Give one a point, like 7.5.' : r >= W(100000) ? 'Too long: take a digit off.' : '';
  }
  return whole(a) && whole(b) ? 'Give one a point, like 2.5.' : '';
};
const COLUMN = (eg: string, its: string): Rule['look'] => ({ name: 'Shown', say: 'on a line', of: [['column', 'Column', `One number under the other, point under point, with ${its}. Only where the answer is asked`], ['line', 'Line', `The numbers on a line: ${eg} =`]] });
const HINT = (eg: string): Rule['look'] => ({ name: 'Hint', say: 'with a hint', of: [['line', 'Hidden', 'Only the numbers'], ['column', 'Shown', `Under the question, the same with whole numbers: ${eg}`]] });
const base = (op: Op4, sign: Rule['sign'], key: string, eg: string, look: Rule['look'], kinds: Rule['kinds'], one: Rule['one']): Rule => ({
  sign, key, eg, look, kinds, one, dec: true, most: [4, 4], of: (a, b) => answer(op, a, b), total: (a, b) => dec4(answer(op, a, b)), no: no(op), hard: q => say(op, q),
  pack: v => Math.round(Number(v || 0) * DEC4), open: n => dec4(n), start: `Write ${eg} here. The point is a small dot, low.`,
});
const OF: Record<Op4, Rule> = {
  add: base('add', '+', '+', '2.5 + 1.4', COLUMN('2.5 + 1.25', 'the carries'),
    [{ id: 'tenth', say: 'Tenths', eg: '2.4 + 3.5' }, { id: 'carry', say: 'With a carry', eg: '2.7 + 1.5' }, { id: 'hund', say: 'Hundredths', eg: '3.25 + 1.48' }, { id: 'miss', say: 'Missing number', eg: '2.5 + ? = 4' }, { id: 'long', say: 'Different lengths', eg: '2.5 + 1.25' }, { id: 'whole', say: 'A whole number', eg: '4 + 2.75' }],
    k => {
      if (k === 'tenth') { const u = from(1, 7), v = from(1, 8 - u); return made(T(from(1, 5) * 10 + u), T(from(1, 4) * 10 + v)); }
      if (k === 'carry') { const u = from(3, 9), v = from(11 - u, 9); return made(T(from(1, 8) * 10 + u), T(from(1, 8) * 10 + v)); }
      if (k === 'hund') return made(H(from(1, 9) * 100 + from(0, 9) * 10 + digit()), H(from(1, 9) * 100 + from(0, 9) * 10 + digit()));
      if (k === 'long') { const x = T(from(1, 19) * 10 + digit()), y = H(from(1, 9) * 100 + from(0, 9) * 10 + digit()); return rand(2) ? made(x, y) : made(y, x); }
      if (k === 'whole') { const x = W(from(2, 19)), y = rand(2) ? T(from(1, 9) * 10 + digit()) : H(from(1, 9) * 100 + from(0, 9) * 10 + digit()); return rand(2) ? made(x, y) : made(y, x); }
      const a = T(from(1, 6) * 10 + digit()), s = rand(2) ? W(Math.ceil(a / DEC4) + from(0, 4)) : a + T(from(4, 39)); return rand(3) ? made(a, s - a, 'b') : made(s - a, a, 'a');
    }),
  sub: base('sub', '−', '-', '5.8 − 2.3', COLUMN('5.5 − 2.25', 'what is borrowed'),
    [{ id: 'tenth', say: 'Tenths', eg: '5.8 − 2.3' }, { id: 'carry', say: 'With borrowing', eg: '4.2 − 1.7' }, { id: 'hund', say: 'Hundredths', eg: '6.75 − 2.48' }, { id: 'miss', say: 'Missing number', eg: '6 − ? = 2.5' }, { id: 'long', say: 'Different lengths', eg: '5.5 − 2.25' }, { id: 'whole', say: 'From a whole one', eg: '5 − 1.35' }],
    k => {
      if (k === 'tenth') { const u = from(2, 9); return made(T(from(4, 9) * 10 + u), T(from(1, 3) * 10 + from(1, u - 1))); }
      if (k === 'carry') { const u = from(1, 8); return made(T(from(4, 9) * 10 + u), T(from(1, 3) * 10 + from(u + 1, 9))); }
      if (k === 'hund') return made(H(from(5, 9) * 100 + from(0, 9) * 10 + digit()), H(from(1, 4) * 100 + from(0, 9) * 10 + digit()));
      if (k === 'long') return rand(3) ? made(T(from(4, 9) * 10 + digit()), H(from(1, 3) * 100 + from(0, 9) * 10 + digit())) : made(H(from(5, 9) * 100 + from(0, 9) * 10 + digit()), T(from(1, 4) * 10 + digit()));
      if (k === 'whole') return made(W(from(4, 12)), rand(2) ? T(from(1, 3) * 10 + digit()) : H(from(1, 3) * 100 + from(0, 9) * 10 + digit()));
      const a = rand(2) ? W(from(4, 9)) : T(from(4, 9) * 10 + digit()), b = T(from(1, 3) * 10 + digit()); return made(a, b, rand(3) ? 'b' : 'a');
    }),
  mul: base('mul', '×', 'x*×', '2.5 × 4', HINT('25 × 14 = 350'),
    [{ id: 'ten', say: 'By 10 and 100', eg: '3.75 × 10' }, { id: 'whole', say: 'By a whole number', eg: '2.4 × 3' }, { id: 'small', say: 'Less than one', eg: '0.6 × 0.7' }, { id: 'miss', say: 'Missing number', eg: '0.4 × ? = 2.4' }, { id: 'both', say: 'Two decimals', eg: '2.5 × 1.4' }, { id: 'hund', say: 'With hundredths', eg: '1.25 × 0.6' }],
    k => {
      if (k === 'ten') return made(rand(2) ? T(from(1, 19) * 10 + digit()) : H(from(0, 9) * 100 + from(0, 9) * 10 + digit()), W(pick(10, 100)));
      if (k === 'whole') return made(T(from(1, 9) * 10 + digit()), W(from(2, 9)));
      if (k === 'small') return made(T(from(2, 9)), T(from(2, 9)));
      if (k === 'both') return made(T(from(1, 9) * 10 + digit()), T(from(1, 4) * 10 + digit()));
      if (k === 'hund') return made(H(from(1, 3) * 100 + pick(5, 12, 15, 24, 25, 35, 36, 45, 48, 75)), T(from(2, 9)));
      const a = rand(2) ? T(from(2, 9)) : T(from(1, 3) * 10 + digit()), b = W(from(2, 9)); return rand(3) ? made(a, b, 'b') : made(b, a, 'b');
    }),
  div: base('div', '÷', '/÷:', '7.5 ÷ 3', HINT('7.5 ÷ 0.5 is 75 ÷ 5'),
    [{ id: 'ten', say: 'By 10 and 100', eg: '45.6 ÷ 10' }, { id: 'whole', say: 'By a whole number', eg: '7.2 ÷ 3' }, { id: 'tenth', say: 'By tenths', eg: '4.8 ÷ 0.6' }, { id: 'miss', say: 'Missing number', eg: '7.2 ÷ ? = 2.4' }, { id: 'out', say: 'A decimal comes out', eg: '7 ÷ 4' }, { id: 'hund', say: 'By hundredths', eg: '3.75 ÷ 0.25' }],
    k => {
      if (k === 'ten') { const t = pick(10, 100); return made(t === 10 ? T(from(1, 89) * 10 + digit()) : T(from(10, 89) * 10 + digit()), W(t)); }
      if (k === 'whole') { const b = from(2, 9), r = from(1, 4) * 10 + digit(); return b * r % 10 ? made(T(b * r), W(b)) : made(T((b === 5 ? 3 : b) * 13), W(b === 5 ? 3 : b)); }
      if (k === 'tenth') { const b = from(2, 9); return made(T(b * from(3, 12)), T(b)); }
      if (k === 'hund') { const b = pick(5, 12, 15, 25, 25, 75); return made(H(b * from(3, 12)), H(b)); }
      if (k === 'out') { const b = pick(2, 4, 5, 8), a = b * from(0, 3) + from(1, b - 1); return made(W(Math.max(a, 1)), W(b)); }
      const b = from(2, 6), r = from(1, 3) * 10 + digit(); return rand(3) ? made(T(b * r), W(b), 'b') : made(T(b * r), T(r), 'a');
    }),
};
/** (it. 1255) the 6th grade: longer decimals, up to thousandths, and dividing by two digits */
const six = (op: Op4, kinds: Rule['kinds'], one: Rule['one']): Rule => ({ ...OF[op], most: [5, 5], places: 3, kinds, one });
const len3 = (lo: number, hi: number): number => M(from(lo, hi) * 1000 + from(0, 9) * 100 + from(0, 9) * 10 + digit()), len2 = (lo: number, hi: number): number => H(from(lo, hi) * 100 + from(0, 9) * 10 + digit()), len1 = (lo: number, hi: number): number => T(from(lo, hi) * 10 + digit());
const SIX: Record<Op4, Rule> = {
  add: six('add', [{ id: 'hund', say: 'Hundredths', eg: '12.75 + 8.48' }, { id: 'thou', say: 'Thousandths', eg: '3.125 + 2.648' }, { id: 'long', say: 'Different lengths', eg: '12.75 + 8.125' }, { id: 'miss', say: 'Missing number', eg: '4.25 + ? = 10' }, { id: 'whole', say: 'A whole number', eg: '25 + 3.125' }, { id: 'small', say: 'Less than one', eg: '0.75 + 0.625' }],
    k => {
      if (k === 'hund') return made(len2(10, 89), len2(1, 89)); if (k === 'thou') return made(len3(1, 19), len3(1, 19));
      if (k === 'long') { const x = rand(2) ? len2(1, 89) : len1(1, 89), y = len3(1, 19); return rand(2) ? made(x, y) : made(y, x); }
      if (k === 'whole') { const x = W(from(3, 90)), y = rand(2) ? len3(1, 19) : len2(1, 89); return rand(2) ? made(x, y) : made(y, x); }
      if (k === 'small') return made(H(from(1, 9) * 10 + digit()), M(from(101, 999)));
      const a = len2(1, 19), s = W(Math.ceil(a / DEC4) + from(1, 20)); return rand(3) ? made(a, s - a, 'b') : made(s - a, a, 'a');
    }),
  sub: six('sub', [{ id: 'hund', say: 'Hundredths', eg: '62.75 − 8.48' }, { id: 'thou', say: 'Thousandths', eg: '9.125 − 2.648' }, { id: 'long', say: 'Different lengths', eg: '12.5 − 8.125' }, { id: 'miss', say: 'Missing number', eg: '20 − ? = 7.25' }, { id: 'whole', say: 'From a whole one', eg: '25 − 3.125' }, { id: 'small', say: 'Less than one', eg: '0.75 − 0.625' }],
    k => {
      if (k === 'hund') return made(len2(40, 98), len2(1, 39)); if (k === 'thou') return made(len3(10, 29), len3(1, 9));
      if (k === 'long') return rand(3) ? made(len1(12, 89), len3(1, 11)) : made(len3(10, 19), len1(1, 9));
      if (k === 'whole') return made(W(from(20, 90)), rand(2) ? len3(1, 19) : len2(1, 19));
      if (k === 'small') return made(H(from(6, 9) * 10 + digit()), M(from(101, 590)));
      const a = W(from(12, 40)), b = len2(1, 11); return made(a, b, rand(3) ? 'b' : 'a');
    }),
  mul: six('mul', [{ id: 'ten', say: 'By 10, 100, 1000', eg: '3.125 × 100' }, { id: 'whole', say: 'Two-digit whole', eg: '3.25 × 12' }, { id: 'small', say: 'Less than one', eg: '0.25 × 0.6' }, { id: 'miss', say: 'Missing number', eg: '1.25 × ? = 10' }, { id: 'both', say: 'Two decimals', eg: '12.5 × 2.4' }, { id: 'hund', say: 'Hundredths twice', eg: '1.25 × 0.48' }],
    k => {
      if (k === 'ten') return made(rand(2) ? len3(0, 19) : len2(0, 89), W(pick(10, 100, 1000))); if (k === 'whole') return made(len2(1, 9), W(from(11, 29)));
      if (k === 'small') return made(H(from(1, 9) * 10 + digit()), T(from(2, 9))); if (k === 'both') return made(len1(10, 39), len1(1, 9)); if (k === 'hund') return made(len2(1, 9), H(from(1, 9) * 10 + digit()));
      const a = H(pick(25, 75, 125, 150, 175, 225, 250, 325)), b = W(pick(4, 6, 8, 12)); return rand(3) ? made(a, b, 'b') : made(b, a, 'b');
    }),
  div: six('div', [{ id: 'ten', say: 'By 10, 100, 1000', eg: '456.7 ÷ 100' }, { id: 'whole', say: 'Two-digit whole', eg: '86.4 ÷ 12' }, { id: 'tenth', say: 'By tenths', eg: '9.36 ÷ 1.2' }, { id: 'miss', say: 'Missing number', eg: '9.36 ÷ ? = 7.8' }, { id: 'out', say: 'A decimal comes out', eg: '9 ÷ 8' }, { id: 'hund', say: 'By hundredths', eg: '8.1 ÷ 0.36' }],
    k => {
      if (k === 'ten') { const t = pick(10, 100, 1000); return t === 1000 ? made(W(from(11, 989)), W(t)) : t === 100 ? made(len1(10, 989), W(t)) : made(len2(10, 89), W(t)); }
      if (k === 'whole') { const b = from(11, 25), r = from(1, 7) * 10 + digit(); return b * r % 10 ? made(T(b * r), W(b)) : made(T(12 * 72), W(12)); }
      if (k === 'tenth') { const b = pick(12, 14, 15, 16, 18, 24, 25, 32), r = from(1, 8) * 10 + digit(); return made(H(b * r), T(b)); }
      if (k === 'hund') { const b = pick(12, 15, 24, 25, 36, 45, 48, 75), r = pick(4, 6, 8, 12, 15, 25, 32, 45) * 10; return made(M(b * r), H(b)); }
      if (k === 'out') { const b = pick(8, 8, 40, 4, 5, 20, 25), a = b * from(0, 3) + from(1, b - 1); return made(W(a), W(b)); }
      const b = pick(12, 14, 16, 18, 24), r = from(1, 8) * 10 + digit(); return rand(3) ? made(H(b * r), T(b), 'b') : made(H(b * r), T(r), 'a');
    }),
};
export const decRule = (op: string, grade: number | null = 5): Rule => (grade === 6 ? SIX : OF)[op as Op4] ?? OF.add;
/** the same with whole numbers, to think from: 2.5 × 1.4 → « 25 × 14 = 350 »; 7.5 ÷ 0.5 → « 75 ÷ 5 » */
export const hintOf = (op: string, a: number, b: number): string => {
  const p = places(a), q = places(b); if (op === 'mul') { const x = Math.round((a / DEC4) * 10 ** p), y = Math.round((b / DEC4) * 10 ** q); return `${x} × ${y} = ${(x * y).toLocaleString('en-US')}`; }
  const m = Math.max(q, 0) || p; const x = (a / DEC4) * 10 ** m, y = (b / DEC4) * 10 ** m; return q ? `${dec4(Math.round(x * DEC4))} ÷ ${dec4(Math.round(y * DEC4))}` : p ? `${Math.round(x)} ÷ ${Math.round(b / DEC4)} = ${dec4(Math.round(((a / DEC4) * 10 ** p * DEC4) / (b / DEC4)))}` : `${dec4(a)}.00 ÷ ${dec4(b)}`;
};
