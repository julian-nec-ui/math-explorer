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

export type Group = { digits: number; carry: boolean };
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
export const groupsOf = (level: Level): Group[] => GROUPS[level];
export const groupLabel = (g: Group): string => `${g.digits} digit${g.digits > 1 ? 's' : ''} · ${g.carry ? 'with carry' : 'no carry'}`;

// choice (Julian): a multiple-choice test — the four answers to pick from (one right, three wrong), shuffled
export type Question = Group & { a: number; b: number; choice?: number[] };

// Carry (Julian): in a test with carry the carries are written too, in small boxes above the first number — one above each
// column the carry goes into, from the tens to the longer number's leftmost column (what comes out of that last column
// is written straight into the result, as before). A question is right only when the result AND every carry are right
// (an empty box: no carry). The boxes are there only in the groups with carry; nothing jumps into them by itself — the
// child decides where a carry goes.
export const columnsOf = (q: { a: number; b: number }): number => Math.max(String(q.a).length, String(q.b).length);
// the carry into each column above the units: [into the tens, into the hundreds, …], 0 or 1 — up to the column past
// the numbers (what comes out of the leftmost one)
export const carriesOf = (q: { a: number; b: number }): number[] => {
  const out: number[] = [];
  let c = 0;
  for (let k = 0, x = q.a, y = q.b; k < columnsOf(q); k++, x = Math.floor(x / 10), y = Math.floor(y / 10)) {
    c = (x % 10) + (y % 10) + c >= 10 ? 1 : 0;
    out.push(c);
  }
  return out;
};
// The carry out of the leftmost column (Julian): a box for it too, above the column past the numbers (8 + 7: above the
// tens; 83 + 65: above the hundreds) — it counts like the others (83 + 65 carries 1 there). At Check, written there with
// only the columns of the numbers typed in the answer, it turns green and comes down into the result as its first digit
// (8 + 7: 5 typed, 1 above, Check → 15; 83 + 65: 48 typed, 1 above → 148)
export const dropsCarry = (q: Question): boolean => q.carry && !q.choice;
// how many carry boxes a question has: one above each column a carry can go into, the one past the numbers included
// (none in the groups without carry, none in a multiple-choice test: only the answer is picked)
export const carryBoxes = (q: Question): number => (q.carry && !q.choice ? columnsOf(q) : 0);
export const carryRight = (q: Question, carry: string[] | undefined): boolean =>
  carriesOf(q).slice(0, carryBoxes(q)).every((c, k) => Number(carry?.[k] || 0) === c);
export const isRight = (q: Question, value: number | null | undefined, carry: string[] | undefined): boolean =>
  value !== null && value !== undefined && value === q.a + q.b && carryRight(q, carry);
// the carries as written, leftmost column first ("1 –")
export const carryText = (q: Question, carry: string[] | undefined): string =>
  Array.from({ length: carryBoxes(q) }, (_, k) => (carry?.[k] && carry[k] !== '0' ? carry[k] : '–')).reverse().join(' ');
export const carryExpectedText = (q: Question): string => carriesOf(q).slice(0, carryBoxes(q)).map(c => (c ? '1' : '–')).reverse().join(' ');

// Does adding a and b carry in any column?
export const hasCarry = (a: number, b: number): boolean => {
  for (let x = a, y = b; x > 0 || y > 0; x = Math.floor(x / 10), y = Math.floor(y / 10)) {
    if ((x % 10) + (y % 10) >= 10) return true; // (no carry so far, so nothing comes in from the right)
  }
  return false;
};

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
export function makeQuestion(g: Group, used: Set<string>): Question {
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
const withoutCarry = (a: number, b: number): number => {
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
export function makeChoices(q: { a: number; b: number; carry: boolean; digits: number }): number[] {
  const s = q.a + q.b;
  // (Julian) without carry the wrong answers have as many digits as the right one: 3 + 2 → only 1–9, two 2-digit
  // numbers → only 2-digit answers (no carry, so nothing can spill into one more digit)
  const len = String(s).length;
  const ok = (v: number) => v > 0 && v !== s && (q.carry || String(v).length === len);
  const first = q.carry ? [withoutCarry(q.a, q.b)] : [];
  // (small sums without carry: only the close ones — 16 for 4 + 2 would be too easy to rule out)
  const near = q.digits === 1 && !q.carry
    ? [s + 1, s - 1, s + 2, s - 2, s + 3]
    : [s + 10, s - 10, s + 1, s - 1, s + 2, s - 2, s + 11, s - 9, ...(s % 10 !== 0 ? [Number(String(s).split('').reverse().join(''))] : [])]; // (turned round only without a 0 at the end: 860 → 68 would be too easy)
  if (q.digits >= 2) near.push(s + 100, s - 100);
  const wrong: number[] = [];
  for (const v of [...first.filter(ok), ...shuffle(near.filter(ok))]) if (!wrong.includes(v) && wrong.length < 3) wrong.push(v);
  for (let d = 3; wrong.length < 3 && d < 10 ** len; d++) for (const v of [s + d, s - d]) if (wrong.length < 3 && ok(v) && !wrong.includes(v)) wrong.push(v);
  // (Julian) the right answer anywhere, the first place too: a fair shuffle (Fisher–Yates), each order as likely —
  // from the browser's crypto random numbers when there are any
  return shuffle([s, ...wrong]);
}

export function makeTest(level: Level, choice = false): Question[] {
  const used = new Set<string>();
  return groupsOf(level).flatMap(g => Array.from({ length: PER_GROUP }, () => {
    const q = makeQuestion(g, used);
    return choice ? { ...q, choice: makeChoices(q) } : q;
  }));
}
