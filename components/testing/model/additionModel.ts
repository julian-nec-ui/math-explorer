// The addition test (Julian): its levels and the questions of each, made at random every time a new test starts.
//
// Beginner: 18 additions of two numbers, in six groups of three, in this order (Julian):
//   1 digit, no carry · 2 digits, no carry · 1 digit, with carry · 2 digits, with carry · 3 digits, no carry ·
//   3 digits, with carry
// "With carry": at least one column carries (a mix: sometimes one column, sometimes all of them).
// Medium (Julian): 4, 5 and 6 digits; Advanced: 7, 8, 9; Pro: 10, 11, 12 — each 3 no carry then 3 with carry, 18 in all.
// (it. 1151, Julian) a test has 10 questions now (from middle school up 15 or 20 too), shared out between these groups: sharesOf below; and
// the levels have the same colours in every subject, as in games: green, blue, violet, gold.

import { gcd } from '../../math/num';

export type Level = 'beginner' | 'medium' | 'advanced' | 'pro';
export const LEVELS: { id: Level; label: string; ready: boolean; color: string }[] = [
  { id: 'beginner', label: 'Beginner', ready: true, color: '#4ade80' },
  { id: 'medium', label: 'Medium', ready: true, color: '#38bdf8' },
  { id: 'advanced', label: 'Advanced', ready: true, color: '#a78bfa' },
  { id: 'pro', label: 'Pro', ready: true, color: '#fbbf24' },
];
/** (it. 1241, Julian: "a fifth one over Pro: a test on order, that a parent or a tutor makes") its questions are made by hand (../custom/), none of the groups below */
export type AnyLevel = Level | 'custom';
export const CUSTOM: { id: 'custom'; label: string; ready: boolean; color: string } = { id: 'custom', label: 'Custom', ready: true, color: '#58b7b0' };
export const levelOf = (id: string): { id: AnyLevel; label: string; ready: boolean; color: string } | undefined => (id === CUSTOM.id ? CUSTOM : LEVELS.find(l => l.id === id));

// (multiplication, it. 308) `bd`: the second number's digits (1, or 2 at Advanced / Pro); `n`: how many questions of
// the group (else PER_GROUP)
// (division, it. 309) `carry`: with a remainder (or decimals); `table`: Beginner — the times table backwards
// (fractions, it. 311) `fk`: how the denominators go together — same, one a multiple of the other, nothing in common,
// a common factor; `carry` there means subtraction
// (fractions, it. 313) `fop`: add, subtract, multiply or divide
export type FOp = 'add' | 'sub' | 'mul' | 'div';
export type Group = { digits: number; carry: boolean; bd?: number; n?: number; table?: boolean; fk?: 'same' | 'multiple' | 'coprime' | 'shared'; fop?: FOp };
export const PER_GROUP = 3;
const GROUPS: Record<Level, Group[]> = {
  beginner: [
    { digits: 1, carry: false },
    { digits: 2, carry: false },
    { digits: 1, carry: true },
    { digits: 2, carry: true },
    { digits: 3, carry: false },
    { digits: 3, carry: true },
  ],
  medium: [4, 5, 6].flatMap(digits => [{ digits, carry: false }, { digits, carry: true }]),
  advanced: [7, 8, 9].flatMap(digits => [{ digits, carry: false }, { digits, carry: true }]),
  pro: [10, 11, 12].flatMap(digits => [{ digits, carry: false }, { digits, carry: true }]),
};
// Float (Julian): the same levels and groups with decimal numbers — a 1-digit number becomes 2 digits (3.4); each number
// has `digits` digits in all, of them its decimals: Beginner 1, Medium 1–2, Advanced 2–3, Pro 2–4; from Medium up the
// two numbers can have different decimals (12.5 + 3.27: the point lines up, the shorter one's places stay empty)
export const FLOAT_DECIMALS: Record<Level, [number, number]> = { beginner: [1, 1], medium: [1, 2], advanced: [2, 3], pro: [2, 4] };
// Multiplication (it. 308, Julian): Beginner 1, 2, 3 digits × 1 digit; Medium 4, 5, 6 digits × 1 digit; Advanced 2 × 2
// digits; Pro 3 × 2 digits — 3 without carry, then 3 with carry (Advanced / Pro: 9 and 9)
const MUL_GROUPS: Record<Level, Group[]> = {
  beginner: [1, 2, 3].flatMap(digits => [{ digits, carry: false, bd: 1 }, { digits, carry: true, bd: 1 }]),
  medium: [4, 5, 6].flatMap(digits => [{ digits, carry: false, bd: 1 }, { digits, carry: true, bd: 1 }]),
  advanced: [{ digits: 2, carry: false, bd: 2, n: 9 }, { digits: 2, carry: true, bd: 2, n: 9 }],
  pro: [{ digits: 3, carry: false, bd: 2, n: 9 }, { digits: 3, carry: true, bd: 2, n: 9 }],
};
// Division (it. 309, Julian): Beginner the times table backwards (56 : 7), Medium 2 digits : 1 digit, Advanced 3 : 1,
// Pro 4 : 1 — 9 exact, then 9 with a remainder (or, with DECIMALS, going on after the point)
const DIV_GROUPS: Record<Level, Group[]> = {
  beginner: [{ digits: 2, carry: false, bd: 1, n: 9, table: true }, { digits: 2, carry: true, bd: 1, n: 9, table: true }],
  medium: [{ digits: 2, carry: false, bd: 1, n: 9 }, { digits: 2, carry: true, bd: 1, n: 9 }],
  advanced: [{ digits: 3, carry: false, bd: 1, n: 9 }, { digits: 3, carry: true, bd: 1, n: 9 }],
  pro: [{ digits: 4, carry: false, bd: 1, n: 9 }, { digits: 4, carry: true, bd: 1, n: 9 }],
};
// Fractions (it. 311, Julian): Beginner the same denominator, Medium one a multiple of the other (1/2 + 1/4), Advanced
// nothing in common (1/3 + 1/4), Pro a common factor (1/4 + 1/6) — 9 additions, then 9 subtractions
const FK: Record<Level, Group['fk']> = { beginner: 'same', medium: 'multiple', advanced: 'coprime', pro: 'shared' };
// (it. 313, Julian) and multiplication and division: 5 additions, 5 subtractions, 4 multiplications, 4 divisions
// (it. 360, Julian) the operations grow with the level: Beginner and Medium add and subtract (9 + 9), Advanced adds
// multiplying (6 + 6 + 6), Pro has all four (5 + 5 + 4 + 4) — 18 questions each time
const FOPS: Record<Level, readonly (readonly [FOp, number])[]> = {
  beginner: [['add', 9], ['sub', 9]],
  medium: [['add', 9], ['sub', 9]],
  advanced: [['add', 6], ['sub', 6], ['mul', 6]],
  pro: [['add', 5], ['sub', 5], ['mul', 4], ['div', 4]],
};
const fracGroups = (level: Level): Group[] => FOPS[level].map(([fop, n]) => ({ digits: 1, carry: fop === 'sub', n, fk: FK[level], fop }));
export const groupsOf = (level: Level, float = false, op: Op = 'add'): Group[] => (op === 'frac' ? fracGroups(level) : op === 'div' ? DIV_GROUPS[level] : op === 'mul' ? MUL_GROUPS[level] : float ? GROUPS[level].map(g => ({ ...g, digits: Math.max(2, g.digits) })) : GROUPS[level]);
export const groupSize = (g: Group): number => g.n ?? PER_GROUP;
// (it. 1151, Julian: 10 questions, or 15 / 20 from middle school up) how many of each group in a test of `count`: as the groups' own sizes
// (they make 18), at least one of each, the first ones taking what is left over
export const sharesOf = (gs: readonly Group[], count: number): number[] => {
  const all = gs.reduce((n, g) => n + groupSize(g), 0), out = gs.map(g => Math.max(1, Math.floor((count * groupSize(g)) / all)));
  for (let i = 0, left = count - out.reduce((a, b) => a + b, 0); left > 0; i = (i + 1) % gs.length, left--) out[i]++;
  return out;
};
export const decimalsLabel = (level: Level): string => {
  const [lo, hi] = FLOAT_DECIMALS[level];
  return lo === hi ? `${lo} decimal${lo > 1 ? 's' : ''}` : `${lo}–${hi} decimals`;
};
// (float: the same label — the numbers show their points; "decimals" too made it too long for a phone)
// (it. 303, Julian) the same test for subtraction: `op` 'sub' — "carry" becomes "borrow"
export type Op = 'add' | 'sub' | 'mul' | 'div' | 'frac';
export const groupLabel = (g: Group & { op?: Op; dm?: boolean; find?: Find }, op: Op = 'add', dm = false): string => {
  if (g.find === 'a' || g.find === 'b') return 'The missing number';
  if (g.find) return 'How much is it?';
  const sub = (g.op ?? op) === 'sub';
  if ((g.op ?? op) === 'frac') {
    const f = g.fop ?? (g.carry ? 'sub' : 'add');
    if (f === 'mul' || f === 'div') { const w = f === 'mul' ? 'multiplication' : 'division'; return (g as { pts?: number }).pts ? w[0].toUpperCase() + w.slice(1) : w; }
    if ((g as { pts?: number }).pts) /* (a custom test: its points stand after it) */ return { same: 'Same denominator', multiple: 'One denominator a multiple', coprime: 'Different denominators', shared: 'A common factor' }[g.fk ?? 'same']; return `${{ same: 'same denominator', multiple: 'one denominator a multiple', coprime: 'different denominators', shared: 'a common factor' }[g.fk ?? 'same']} · ${f === 'sub' ? 'subtraction' : 'addition'}`;
  }
  if ((g.op ?? op) === 'div') {
    const dec = g.dm ?? dm;
    return `${g.table ? 'times table' : `${g.digits} digit${g.digits > 1 ? 's' : ''} ÷ ${g.bd ?? 1} digit${(g.bd ?? 1) > 1 ? 's' : ''}`} · ${g.carry ? (dec ? 'with decimals' : 'with remainder') : (dec ? 'exact' : 'no remainder')}`;
  }
  if ((g.op ?? op) === 'mul') { const bd = g.bd ?? 1; return `${g.digits} digit${g.digits > 1 ? 's' : ''} × ${bd} digit${bd > 1 ? 's' : ''} · ${g.carry ? 'with carry' : 'no carry'}`; }
  return `${g.digits} digit${g.digits > 1 ? 's' : ''} · ${g.carry ? (sub ? 'with borrow' : 'with carry') : (sub ? 'no borrow' : 'no carry')}`;
};

// choice (Julian): a multiple-choice test — the four answers to pick from (one right, three wrong), shuffled
// da / db (float): the decimals of each number. Then a and b are kept as whole numbers on the same footing — both
// times 10 to the larger of the two (decOf): 12.5 + 3.27 is 1250 + 327 — so the columns, the carries and the answer work
// as for whole numbers, the point drawn between the columns decOf and decOf − 1
// `dm` (division, it. 309): the result with decimals (up to 3), not with a remainder
// `fr` (fractions): [numerator 1, denominator 1, numerator 2, denominator 2]
// `fs` (fractions with + / −, it. 313): the sign of each fraction
// (it. 321, Lessons: numbers with a minus) `sx`: the addition as written, with its signs (−27 + 15); `sr`: its answer
// (−12); `sn`: which number has the minus ('a' first, 'b' second, 'ab' both) — a and b are then the numbers WITHOUT
// their signs, and `op` the column work they need: both with a minus → add; different signs → subtract (bigger − smaller)
export type Question = Group & { a: number; b: number; choice?: number[]; da?: number; db?: number; op?: Op; dm?: boolean; fr?: [number, number, number, number]; fs?: [number, number]; /** (it. 1256) only a minus is written, a plus is not */ sh?: boolean; sx?: string; sr?: string; sn?: 'a' | 'b' | 'ab'; sneg?: boolean; sv?: string; pt?: [number, number]; /** (it. 1241) a custom test: the question on one line, and which of its three numbers the child finds (7 + ? = 12) */ find?: Find; /** (it. 1252) a custom test: the answer of two fractions stays over their own bottom number (1/8 + 3/8 = 4/8) */ same?: boolean; /** two bars beside them, cut into their equal parts */ bars?: boolean; /** (it. 1254) two decimals on one line, 2.5 × 1.4 = ?: both numbers, the answer and what the student writes are kept in ten-thousandths (DEC4) */ dl?: boolean; /** the same with whole numbers, to think from: 25 × 14 = 350 */ hint?: string; /** (it. 1256) whole numbers below zero too, always on one line (`find` says what is asked) */ ng?: boolean; /** a division in the long way: 84 under its line, the answer over it */ long?: boolean; /** … and how many points it is worth */ pts?: number };
export type Find = 'a' | 'b' | 'sum';
// (it. 487) `pt`: × with decimals (lesson m8) — a and b are worked without their points, `pt` the digits after the point of
// each as written (in `sx`, the answer in `sr`); a × with a minus (m9) is the same, with `sn` instead
// (it. 324, subtraction with a minus) `sv`: the subtraction written as the addition of the opposite (−27 − 15 → −27 + (−15))
export const fopOf = (q: { fop?: FOp; carry?: boolean }): FOp => q.fop ?? (q.carry ? 'sub' : 'add');
// the right result: a + b, or (subtraction) a − b — never negative, a ≥ b
// (division, it. 309) the answer as one number: with a remainder quotient·1000 + remainder (59 : 7 → 8003); with
// decimals the result in thousandths, cut after the 3rd decimal as in Learning (59 : 7 → 8428 = 8.428)
export const DIV_SCALE = 1000;
// (fractions, it. 311) a fraction as one number: numerator·1000 + denominator (5/6 → 5006)
export { gcd };
// (it. 313: a negative fraction is the negative of its number — −5/6 → −5006; the numerator carries the sign)
export const fracOf = (v: number): [number, number] => { const s = v < 0 ? -1 : 1, a = Math.abs(v); return [s * Math.floor(a / DIV_SCALE), a % DIV_SCALE]; };
export const fracVal = (n: number, d: number): number => (n < 0 ? -1 : 1) * (Math.abs(n) * DIV_SCALE + d);
// the result, simplified, its sign on the numerator (fs: the signs of the two fractions)
export const fracCalc = (fr: [number, number, number, number], fop: FOp, fs: [number, number] = [1, 1]): [number, number] => {
  const n1 = fr[0] * fs[0], d1 = fr[1], n2 = fr[2] * fs[1], d2 = fr[3];
  let n = 0, d = 1;
  if (fop === 'add' || fop === 'sub') { n = fop === 'sub' ? n1 * d2 - n2 * d1 : n1 * d2 + n2 * d1; d = d1 * d2; }
  else if (fop === 'mul') { n = n1 * n2; d = d1 * d2; }
  else { n = n1 * d2; d = d1 * n2; }
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};
/** (it. 1252) two fractions with one bottom number: the top of their answer */
export const sameTop = (q: { a: number; b: number; fop?: FOp; carry?: boolean }): number => (fopOf(q) === 'sub' ? q.a - q.b : q.a + q.b);
const fracSymbol = (f: FOp): string => ({ add: '+', sub: '−', mul: '×', div: '÷' }[f]);
/** (it. 1254) a decimal of a question on one line, as it is written */
export const DEC4 = 10000;
export const dec4 = (v: number): string => String(Number((v / DEC4).toFixed(6)));
/** (it. 1256) a number that may be below zero, as it is written; the second one of two in parentheses: 4 − (−7) */
export const below = (v: number): string => (v < 0 ? `−${-v}` : String(v)), behind = (v: number): string => (v < 0 ? `(−${-v})` : String(v));
/** the answer of two fractions, as it is shown: over their one bottom, or made simpler */
export const sumFr = (q: Question): [number, number] => (q.same && q.fr ? [sameTop(q), q.fr[1]] : fracCalc(q.fr!, fopOf(q)));
/** « 3/8 », and a whole number without its 1 underneath */
const frText = (n: number | string, d: number): string => (d === 1 ? String(n) : `${n}/${d}`);
export const resultOf = (q: { a: number; b: number; op?: Op; dm?: boolean; find?: Find }): number => (q.find === 'a' ? q.a : q.find === 'b' ? q.b : (q as Question).ng && q.op === 'div' ? q.a / q.b : (q as Question).dl ? (q.op === 'sub' ? q.a - q.b : q.op === 'mul' ? Math.round((q.a * q.b) / DEC4) : q.op === 'div' ? Math.round((q.a * DEC4) / q.b) : q.a + q.b) : q.op === 'frac' && (q as Question).same ? fracVal(sameTop(q as Question), (q as Question).fr![1]) : q.op === 'sub' ? q.a - q.b : q.op === 'mul' ? q.a * q.b
  : q.op === 'frac' && (q as Question).fr ? fracVal(...fracCalc((q as Question).fr!, fopOf(q as Question), (q as Question).fs))
  : q.op === 'div' ? (q.dm ? Math.floor((q.a * DIV_SCALE) / q.b) : Math.floor(q.a / q.b) * DIV_SCALE + (q.a % q.b)) : q.a + q.b);
// an answer as the child reads it: "8 r 3", "8.428", "3.5"; the other operations as written (showNum)
export const answerText = (q: Question, v: number, dense = false): string => {
  if (q.dl) return dec4(v);
  if (q.ng) return below(v);
  if (q.find === 'a' || q.find === 'b') return String(v); // (one number, whatever stands around it)
  if (q.op === 'frac') { const [n, d] = fracOf(v); return `${n < 0 ? '−' : ''}${frText(Math.abs(n), d)}`; }
  if (q.op !== 'div') return showNum(q, v, dense);
  const w = Math.floor(v / DIV_SCALE), f = v % DIV_SCALE;
  // (no thousands commas: the question on its line has none either)
  const whole = String(w);
  if (!q.dm) return f ? `${whole} r ${f}` : whole;
  return f ? `${whole}.${String(f).padStart(3, '0').replace(/0+$/, '')}` : whole;
};
// (multiplication by 2 digits, it. 308) the two partial rows written under the line: a × the units digit, and a × the
// tens digit with its 0 at the end (47 × 23: 141 and 940), then their sum; they are kept where the carries are kept
export const isMul2 = (q: { op?: Op; b: number; find?: Find }): boolean => q.op === 'mul' && q.b >= 10 && !q.find; // (it. 1252: on one line it has no rows)
export const partialsOf = (q: { a: number; b: number }): [number, number] => [q.a * (q.b % 10), q.a * Math.floor(q.b / 10) * 10];
// the boxes of each row (always as many as the longest can need, so they don't tell the answer's length)
export const mul2Widths = (q: { a: number }): { p1: number; p2: number; sum: number } => { const la = String(q.a).length; return { p1: la + 1, p2: la + 2, sum: la + 2 }; };
export const decOf = (q: { da?: number; db?: number }): number => Math.max(q.da ?? 0, q.db ?? 0);
// a number of the question as written (n: on the question's footing), with its point and (dense) thousands commas
export const showNum = (q: { da?: number; db?: number }, n: number, dense = false): string => {
  const d = decOf(q);
  const s = String(n).padStart(d + 1, '0');
  const whole = s.slice(0, s.length - d);
  const w = dense ? Number(whole).toLocaleString('en-US') : whole;
  return d ? `${w}.${s.slice(s.length - d)}` : w;
};
// one of the two numbers as written, with only its own decimals (12.5, not 12.50)
export const showOperand = (q: Question, which: 'a' | 'b', dense = false): string => {
  const own = (which === 'a' ? q.da : q.db) ?? 0;
  return showNum({ da: own }, (which === 'a' ? q.a : q.b) / 10 ** (decOf(q) - own), dense);
};

// Carry (Julian): in a test with carry the carries are written too, in small boxes above the first number — one above each
// column the carry goes into, from the tens to the longer number's leftmost column (what comes out of that last column
// is written straight into the result, as before). A question is right only when the result AND every carry are right
// (an empty box: no carry). The boxes are there only in the groups with carry; nothing jumps into them by itself — the
// child decides where a carry goes.
export const columnsOf = (q: { a: number; b: number }): number => Math.max(String(q.a).length, String(q.b).length);
// the carry into each column above the units: [into the tens, into the hundreds, …], 0 or 1 — up to the column past
// the numbers (what comes out of the leftmost one)
// (subtraction, it. 303) the borrows instead: [the units borrow from the tens, the tens from the hundreds, …] — box k sits
// over column k + 1, the column lent from, as a carry's box does (the leftmost column never borrows: a ≥ b)
export const carriesOf = (q: { a: number; b: number; op?: Op }): number[] => {
  const out: number[] = [];
  let c = 0;
  const sub = q.op === 'sub';
  // (multiplication by one digit: the carry of each column is the tens of its product — 7 × 8 + 3 = 59: 5)
  if (q.op === 'mul') {
    for (let k = 0, x = q.a; k < columnsOf(q); k++, x = Math.floor(x / 10)) { c = Math.floor(((x % 10) * (q.b % 10) + c) / 10); out.push(c); }
    return out;
  }
  for (let k = 0, x = q.a, y = q.b; k < columnsOf(q); k++, x = Math.floor(x / 10), y = Math.floor(y / 10)) {
    c = sub ? ((x % 10) - (y % 10) - c < 0 ? 1 : 0) : ((x % 10) + (y % 10) + c >= 10 ? 1 : 0);
    out.push(c);
  }
  return out;
};
// The carry out of the leftmost column (Julian): a box for it too, above the column past the numbers (8 + 7: above the
// tens; 83 + 65: above the hundreds) — it counts like the others (83 + 65 carries 1 there). At Check, written there with
// only the columns of the numbers typed in the answer, it turns green and comes down into the result as its first digit
// (8 + 7: 5 typed, 1 above, Check → 15; 83 + 65: 48 typed, 1 above → 148)
export const dropsCarry = (q: Question): boolean => q.carry && !q.find && !q.choice && q.op !== 'sub' && !isMul2(q);
// how many carry boxes a question has: one above each column a carry can go into, the one past the numbers included
// (none in the groups without carry, none in a multiple-choice test: only the answer is picked)
// (subtraction: no box past the numbers — nothing borrows from there)
// (multiplication by 2 digits: the two partial rows are kept here — 2 entries, none shown as boxes: see markBoxes)
export const carryBoxes = (q: Question): number => (q.find || q.op === 'div' || q.op === 'frac' ? 0 : isMul2(q) ? (q.choice ? 0 : 2) : q.carry && !q.choice ? columnsOf(q) - (q.op === 'sub' ? 1 : 0) : 0);
// the carry boxes drawn over the numbers
export const markBoxes = (q: Question): number => (isMul2(q) ? 0 : carryBoxes(q));
export const carryRight = (q: Question, carry: string[] | undefined): boolean => {
  if (isMul2(q)) { if (q.choice) return true; const [p1, p2] = partialsOf(q); return carry?.[0] !== undefined && carry[0] !== '' && Number(carry[0]) === p1 && carry?.[1] !== undefined && carry[1] !== '' && Number(carry[1]) === p2; }
  return carriesOf(q).slice(0, carryBoxes(q)).every((c, k) => Number(carry?.[k] || 0) === c);
};
// (fractions: any equal fraction is right — 10/12 for 5/6)
export const answerRight = (q: Question, value: number | null | undefined): boolean => {
  if (value === null || value === undefined) return false;
  if (q.op === 'frac' && !q.find) { const [n, d] = fracOf(value), [rn, rd] = fracOf(resultOf(q)); return d > 0 && n * rd === rn * d; }
  return value === resultOf(q);
};
export const isRight = (q: Question, value: number | null | undefined, carry: string[] | undefined): boolean =>
  answerRight(q, value) && carryRight(q, carry);
// the question as a line of text: "58 : 7", "1/2 + 1/3"
export const exprText = (q: Question): string => {
  if (q.op === 'frac' && q.fr) {
    const one = (k: 0 | 1) => (q.fs && q.sh ? (q.fs[k] > 0 ? frText(q.fr![k * 2], q.fr![k * 2 + 1]) : k ? `(−${frText(q.fr![2], q.fr![3])})` : `−${frText(q.fr![0], q.fr![1])}`) : q.fs ? `(${q.fs[k] < 0 ? '−' : '+'}${q.fr![k * 2]}/${q.fr![k * 2 + 1]})` : frText(q.fr![k * 2], q.fr![k * 2 + 1]));
    return `${one(0)} ${fracSymbol(fopOf(q))} ${one(1)}`;
  }
  const sign = q.op === 'sub' ? '−' : q.op === 'mul' ? '×' : q.op === 'div' ? ':' : '+';
  return `${showOperand(q, 'a')} ${sign} ${showOperand(q, 'b')}`;
};
/** (it. 1241) the question as it is asked: « 58 + 7 = ? », « 7 + ? = 12 » */
export const lineOf = (q: { a: number; b: number; op?: Op }): { sign: '+' | '−' | '×' | '÷'; r: number } => (q.op === 'sub' ? { sign: '−', r: q.a - q.b } : q.op === 'mul' ? { sign: '×', r: q.a * q.b } : q.op === 'div' ? { sign: '÷', r: Math.floor(q.a / q.b) } : { sign: '+', r: q.a + q.b });
export const askText = (q: Question): string => { if (q.op === 'frac' && q.fr && q.find) return `${frText(q.find === 'a' ? '?' : q.a, q.fr[1])} ${fracSymbol(fopOf(q))} ${frText(q.find === 'b' ? '?' : q.b, q.fr[3])} = ${frText(...sumFr(q))}`;
  if (q.dl) { const { sign } = lineOf(q), [x, y, r] = [q.a, q.b, resultOf({ ...q, find: 'sum' })].map(dec4); return q.find === 'a' ? `? ${sign} ${y} = ${r}` : q.find === 'b' ? `${x} ${sign} ? = ${r}` : `${x} ${sign} ${y} = ?`; }
  if (q.ng) { const { sign, r } = lineOf(q), A = below(q.a), B = behind(q.b); return q.find === 'a' ? `? ${sign} ${B} = ${below(r)}` : q.find === 'b' ? `${A} ${sign} ? = ${below(r)}` : `${A} ${sign} ${B} = ?`; }
  const { sign, r } = lineOf(q); return q.find === 'a' ? `? ${sign} ${q.b} = ${r}` : q.find === 'b' ? `${q.a} ${sign} ? = ${r}` : `${exprText(q)} = ?`; };
// the carries as written, leftmost column first ("1 –")
export const carryText = (q: Question, carry: string[] | undefined): string => isMul2(q) ? `${carry?.[0] || '–'} + ${carry?.[1] || '–'}` :
  Array.from({ length: carryBoxes(q) }, (_, k) => (carry?.[k] && carry[k] !== '0' ? carry[k] : '–')).reverse().join(' ');
export const carryExpectedText = (q: Question): string => isMul2(q) ? partialsOf(q).join(' + ') : carriesOf(q).slice(0, carryBoxes(q)).map(c => (c ? String(c) : '–')).reverse().join(' ');

// Does adding a and b carry in any column?
export const hasCarry = (a: number, b: number): boolean => {
  for (let x = a, y = b; x > 0 || y > 0; x = Math.floor(x / 10), y = Math.floor(y / 10)) {
    if ((x % 10) + (y % 10) >= 10) return true; // (no carry so far, so nothing comes in from the right)
  }
  return false;
};

// Does a − b (a ≥ b) borrow in any column?
export const hasBorrow = (a: number, b: number): boolean => carriesOf({ a, b, op: 'sub' }).some(Boolean);

// (it. 494, refactor) making the questions (model/make), the wrong answers to choose from (model/choices) and the
// tests / demos / lesson examples (model/tests) are in ./model/
export { hasMulCarry, makeQuestion } from './make';
export { withoutCarry, smallFromBig, borrowKept, mulNoCarry, makeChoices } from './choices';
export { makeDemo, makeTest, makeExamples } from './tests';
