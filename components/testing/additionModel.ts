// The addition test (Julian): its levels and the questions of each, made at random every time a new test starts.
//
// Beginner: 18 additions of two numbers, in six groups of three, in this order (Julian):
//   1 digit, no carry · 2 digits, no carry · 1 digit, with carry · 2 digits, with carry · 3 digits, no carry ·
//   3 digits, with carry
// "With carry": at least one column carries (a mix: sometimes one column, sometimes all of them).
// Medium (Julian): 4, 5 and 6 digits; Advanced: 7, 8, 9; Pro: 10, 11, 12 — each 3 no carry then 3 with carry, 18 in all.
// Each level has its colour (Julian): Beginner #dbaf57, Medium #b3e798, Advanced #67c936, Pro #0091bd (was #3f7876, #687e7d, #728d8d, #1188d4).

export type Level = 'beginner' | 'medium' | 'advanced' | 'pro';
export const LEVELS: { id: Level; label: string; ready: boolean; color: string }[] = [
  { id: 'beginner', label: 'Beginner', ready: true, color: '#dbaf57' },
  { id: 'medium', label: 'Medium', ready: true, color: '#b3e798' },
  { id: 'advanced', label: 'Advanced', ready: true, color: '#67c936' },
  { id: 'pro', label: 'Pro', ready: true, color: '#0091bd' },
];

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
export const decimalsLabel = (level: Level): string => {
  const [lo, hi] = FLOAT_DECIMALS[level];
  return lo === hi ? `${lo} decimal${lo > 1 ? 's' : ''}` : `${lo}–${hi} decimals`;
};
// (float: the same label — the numbers show their points; "decimals" too made it too long for a phone)
// (it. 303, Julian) the same test for subtraction: `op` 'sub' — "carry" becomes "borrow"
export type Op = 'add' | 'sub' | 'mul' | 'div' | 'frac';
export const groupLabel = (g: Group & { op?: Op; dm?: boolean }, op: Op = 'add', dm = false): string => {
  const sub = (g.op ?? op) === 'sub';
  if ((g.op ?? op) === 'frac') {
    const f = g.fop ?? (g.carry ? 'sub' : 'add');
    if (f === 'mul' || f === 'div') return f === 'mul' ? 'multiplication' : 'division';
    return `${{ same: 'same denominator', multiple: 'one denominator a multiple', coprime: 'different denominators', shared: 'a common factor' }[g.fk ?? 'same']} · ${f === 'sub' ? 'subtraction' : 'addition'}`;
  }
  if ((g.op ?? op) === 'div') {
    const dec = g.dm ?? dm;
    return `${g.table ? 'times table' : `${g.digits} digits : 1 digit`} · ${g.carry ? (dec ? 'with decimals' : 'with remainder') : (dec ? 'exact' : 'no remainder')}`;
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
export type Question = Group & { a: number; b: number; choice?: number[]; da?: number; db?: number; op?: Op; dm?: boolean; fr?: [number, number, number, number]; fs?: [number, number]; sx?: string; sr?: string; sn?: 'a' | 'b' | 'ab'; sneg?: boolean; sv?: string; pt?: [number, number] };
// (it. 487) `pt`: × with decimals (lesson m8) — a and b are worked without their points, `pt` the digits after the point of
// each as written (in `sx`, the answer in `sr`); a × with a minus (m9) is the same, with `sn` instead
// (it. 324, subtraction with a minus) `sv`: the subtraction written as the addition of the opposite (−27 − 15 → −27 + (−15))
export const fopOf = (q: { fop?: FOp; carry?: boolean }): FOp => q.fop ?? (q.carry ? 'sub' : 'add');
// the right result: a + b, or (subtraction) a − b — never negative, a ≥ b
// (division, it. 309) the answer as one number: with a remainder quotient·1000 + remainder (59 : 7 → 8003); with
// decimals the result in thousandths, cut after the 3rd decimal as in Learning (59 : 7 → 8428 = 8.428)
export const DIV_SCALE = 1000;
// (fractions, it. 311) a fraction as one number: numerator·1000 + denominator (5/6 → 5006)
const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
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
export const fracResult = (fr: [number, number, number, number], sub: boolean): [number, number] => fracCalc(fr, sub ? 'sub' : 'add');
const fracSymbol = (f: FOp): string => ({ add: '+', sub: '−', mul: '×', div: ':' }[f]);
export const resultOf = (q: { a: number; b: number; op?: Op; dm?: boolean }): number => (q.op === 'sub' ? q.a - q.b : q.op === 'mul' ? q.a * q.b
  : q.op === 'frac' && (q as Question).fr ? fracVal(...fracCalc((q as Question).fr!, fopOf(q as Question), (q as Question).fs))
  : q.op === 'div' ? (q.dm ? Math.floor((q.a * DIV_SCALE) / q.b) : Math.floor(q.a / q.b) * DIV_SCALE + (q.a % q.b)) : q.a + q.b);
// an answer as the child reads it: "8 r 3", "8.428", "3.5"; the other operations as written (showNum)
export const answerText = (q: Question, v: number, dense = false): string => {
  if (q.op === 'frac') { const [n, d] = fracOf(v); return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; }
  if (q.op !== 'div') return showNum(q, v, dense);
  const w = Math.floor(v / DIV_SCALE), f = v % DIV_SCALE;
  // (no thousands commas: the question on its line has none either)
  const whole = String(w);
  if (!q.dm) return f ? `${whole} r ${f}` : whole;
  return f ? `${whole}.${String(f).padStart(3, '0').replace(/0+$/, '')}` : whole;
};
// (multiplication by 2 digits, it. 308) the two partial rows written under the line: a × the units digit, and a × the
// tens digit with its 0 at the end (47 × 23: 141 and 940), then their sum; they are kept where the carries are kept
export const isMul2 = (q: { op?: Op; b: number }): boolean => q.op === 'mul' && q.b >= 10;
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
export const dropsCarry = (q: Question): boolean => q.carry && !q.choice && q.op !== 'sub' && !isMul2(q);
// how many carry boxes a question has: one above each column a carry can go into, the one past the numbers included
// (none in the groups without carry, none in a multiple-choice test: only the answer is picked)
// (subtraction: no box past the numbers — nothing borrows from there)
// (multiplication by 2 digits: the two partial rows are kept here — 2 entries, none shown as boxes: see markBoxes)
export const carryBoxes = (q: Question): number => (q.op === 'div' || q.op === 'frac' ? 0 : isMul2(q) ? (q.choice ? 0 : 2) : q.carry && !q.choice ? columnsOf(q) - (q.op === 'sub' ? 1 : 0) : 0);
// the carry boxes drawn over the numbers
export const markBoxes = (q: Question): number => (isMul2(q) ? 0 : carryBoxes(q));
export const carryRight = (q: Question, carry: string[] | undefined): boolean => {
  if (isMul2(q)) { if (q.choice) return true; const [p1, p2] = partialsOf(q); return carry?.[0] !== undefined && carry[0] !== '' && Number(carry[0]) === p1 && carry?.[1] !== undefined && carry[1] !== '' && Number(carry[1]) === p2; }
  return carriesOf(q).slice(0, carryBoxes(q)).every((c, k) => Number(carry?.[k] || 0) === c);
};
// (fractions: any equal fraction is right — 10/12 for 5/6)
export const answerRight = (q: Question, value: number | null | undefined): boolean => {
  if (value === null || value === undefined) return false;
  if (q.op === 'frac') { const [n, d] = fracOf(value), [rn, rd] = fracOf(resultOf(q)); return d > 0 && n * rd === rn * d; }
  return value === resultOf(q);
};
export const isRight = (q: Question, value: number | null | undefined, carry: string[] | undefined): boolean =>
  answerRight(q, value) && carryRight(q, carry);
// the question as a line of text: "58 : 7", "1/2 + 1/3"
export const exprText = (q: Question): string => {
  if (q.op === 'frac' && q.fr) {
    const one = (k: 0 | 1) => (q.fs ? `(${q.fs[k] < 0 ? '−' : '+'}${q.fr![k * 2]}/${q.fr![k * 2 + 1]})` : `${q.fr![k * 2]}/${q.fr![k * 2 + 1]}`);
    return `${one(0)} ${fracSymbol(fopOf(q))} ${one(1)}`;
  }
  const sign = q.op === 'sub' ? '−' : q.op === 'mul' ? '×' : q.op === 'div' ? ':' : '+';
  return `${showOperand(q, 'a')} ${sign} ${showOperand(q, 'b')}`;
};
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

const randInt = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));
// a number with exactly `digits` digits (1 digit: 1–9, never 0)
const randNumber = (digits: number): number => (digits === 1 ? randInt(1, 9) : randInt(10 ** (digits - 1), 10 ** digits - 1));

// One question of a group, different from the ones already in `used` (a + b and b + a count as the same)
// two numbers of `digits` digits that carry nowhere: column by column, the two digits add up to 9 at most (the leftmost
// ones never 0) — made directly, since for long numbers a random pair almost always carries somewhere
const noCarryPair = (digits: number): [number, number] => {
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
const floatPair = (g: Group, level: Level): Question => {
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
const subPair = (g: Group): [number, number] => {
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
function makeSub(g: Group, used: Set<string>, level?: Level): Question {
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
const mulPair = (g: Group): [number, number] => {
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
function makeMul(g: Group, used: Set<string>): Question {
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
function makeDiv(g: Group, used: Set<string>, dm: boolean): Question {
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
function makeFrac(g: Group, used: Set<string>, sg = false): Question {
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

// Multiple choice (Julian): 4 answers, 3 of them wrong — wrong the way a child gets it wrong: the carry forgotten,
// a ten or a unit too many or too few, the digits turned round
// (the carry forgotten: each column keeps only its units digit, the leftmost one is written whole — 957 + 167 → 1014)
export const withoutCarry = (a: number, b: number): number => {
  let r = 0, p = 1, x = a, y = b;
  for (; x >= 10 || y >= 10; p *= 10, x = Math.floor(x / 10), y = Math.floor(y / 10)) r += (((x % 10) + (y % 10)) % 10) * p;
  return r + (x + y) * p;
};
const rand = (n: number): number => {
  const c = globalThis.crypto;
  if (c?.getRandomValues) { const u = new Uint32Array(1); const lim = Math.floor(2 ** 32 / n) * n; do c.getRandomValues(u); while (u[0] >= lim); return u[0] % n; }
  return Math.floor(Math.random() * n);
};
const shuffle = <T,>(xs: T[]): T[] => {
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
function subChoices(q: { a: number; b: number; carry: boolean; digits: number; da?: number; db?: number }): number[] {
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
function mulChoices(q: { a: number; b: number; carry: boolean; digits: number }): number[] {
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
function divChoices(q: { a: number; b: number; carry: boolean; dm?: boolean }): number[] {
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
function fracChoices(q: { carry: boolean; fr?: [number, number, number, number]; fop?: FOp; fs?: [number, number] }): number[] {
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
export function makeChoices(q: { a: number; b: number; carry: boolean; digits: number; da?: number; db?: number; op?: Op; dm?: boolean; fr?: [number, number, number, number]; fop?: FOp; fs?: [number, number] }): number[] {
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
// (multiplication, division, fractions, it. 312) one example of each group of the level, chosen to show what matters:
// × 1 digit with carry — a carry out of the last column (it comes down) and one before it; × 2 digits with carry — a
// carry in adding the rows; division — at least 2 digits in the quotient from Medium up, with a remainder that isn't
// tiny; fractions — different denominators whose result can be simplified when it can
function makeDemoMore(level: Level, op: Op, dm: boolean, sg = false): Question[] {
  const used = new Set<string>();
  return groupsOf(level, false, op).map(g => {
    let q = makeQuestion(g, used, undefined, op, dm, sg);
    for (let i = 0; i < 400; i++) {
      let ok = true;
      if (op === 'mul' && !isMul2(q) && g.carry) ok = carriesOf(q)[columnsOf(q) - 1] > 0 && (columnsOf(q) < 2 || carriesOf(q).slice(0, -1).some(Boolean));
      if (op === 'mul' && isMul2(q) && g.carry) { const [p1, p2] = partialsOf(q); ok = hasCarry(p1, p2) && String(q.a * q.b).length <= mul2Widths(q).sum; }
      if (op === 'div') ok = g.table || String(Math.floor(q.a / q.b)).length >= 2;
      // (fractions: the addition one whose result can be simplified, to show that step too)
      if (op === 'frac' && q.fr) { const [n1, d1, n2, d2] = q.fr; const f = fopOf(q), lcm = (d1 * d2) / gcd(d1, d2); ok = f === 'mul' ? gcd(n1 * n2, d1 * d2) > 1 : f === 'div' ? gcd(n1 * d2, d1 * n2) > 1 : (g.fk === 'same' || (d1 !== d2 && Math.max(d1, d2) <= 12)) && (f === 'sub' || fracCalc(q.fr, 'add', q.fs)[1] < lcm); }
      if (ok) break;
      q = makeQuestion(g, used, undefined, op, dm, sg);
    }
    return q;
  });
}
export function makeDemo(level: Level, op: Op = 'add', dm = false, sg = false): Question[] {
  if (op === 'mul' || op === 'div' || op === 'frac') return makeDemoMore(level, op, dm, sg);
  const used = new Set<string>();
  const pick = (g: Group, float: boolean): Question => {
    const mk = () => makeQuestion(g, used, float ? level : undefined, op);
    let q = mk();
    for (let i = 0; i < 400; i++) {
      if (op === 'sub') {
        const gapsOk = !float || level === 'beginner' || q.da !== q.db || !g.carry;
        const showsOk = !g.carry || smallFromBig(q.a, q.b) !== resultOf(q);
        const pointOk = !g.carry || !float || carriesOf(q)[decOf(q) - 1] === 1;
        // (without borrow: no 0 in front of the answer — 186 − 182 = 4 shows little)
        const p = 10 ** (columnsOf(q) - 1);
        const leadOk = g.carry || g.digits === 1 || Math.floor(q.a / p) > Math.floor(q.b / p);
        if (gapsOk && showsOk && pointOk && leadOk) break;
        q = mk();
        continue;
      }
      const gapsOk = !float || level === 'beginner' || q.da !== q.db;
      const lastOk = !g.carry || carriesOf(q)[columnsOf(q) - 1] === 1;
      const pointOk = !g.carry || !float || carriesOf(q)[decOf(q) - 1] === 1;
      // (and a carry before the last column too, when there is more than one: so forgetting it gives a wrong answer)
      const innerOk = !g.carry || columnsOf(q) < 2 || carriesOf(q).slice(0, -1).includes(1);
      if (gapsOk && lastOk && pointOk && innerOk) break;
      q = mk();
    }
    return q;
  };
  return [...groupsOf(level).map(g => pick(g, false)), ...groupsOf(level, true).map(g => pick(g, true))];
}

export function makeTest(level: Level, choice = false, float = false, op: Op = 'add', dm = false, sg = false): Question[] {
  const used = new Set<string>();
  // (multiplication, division: whole numbers for now — their decimal numbers come later, it. 308 / 309)
  const fl = float && op !== 'mul' && op !== 'div' && op !== 'frac';
  return groupsOf(level, fl, op).flatMap(g => Array.from({ length: groupSize(g) }, () => {
    const q = makeQuestion(g, used, fl ? level : undefined, op, dm, sg);
    return choice ? { ...q, choice: makeChoices(q) } : q;
  }));
}

// (it. 316, Lessons) the examples of a lesson: one addition of each group given (`fl`: with decimals, as at that level),
// chosen as Show me how chooses them — with carry, a carry out of the last column and one before it; decimals: a carry
// over the point, and from Medium on two numbers with different decimals (to show the 0s)
export function makeExamples(list: { g: Group; fl?: Level }[]): Question[] {
  const used = new Set<string>();
  return list.map(({ g, fl }) => {
    const mk = () => makeQuestion(g, used, fl);
    let q = mk();
    for (let i = 0; i < 400; i++) {
      const gapsOk = !fl || fl === 'beginner' || q.da !== q.db;
      const lastOk = !g.carry || carriesOf(q)[columnsOf(q) - 1] === 1;
      const pointOk = !g.carry || !fl || carriesOf(q)[decOf(q) - 1] === 1;
      const innerOk = !g.carry || columnsOf(q) < 2 || carriesOf(q).slice(0, -1).includes(1);
      if (gapsOk && lastOk && pointOk && innerOk) break;
      q = mk();
    }
    return q;
  });
}
