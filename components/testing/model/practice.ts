// (it. 1247, Julian: "practice what you missed") after a test: a short one made only of what was missed. Each missed question comes back, and with it others like it (as many digits,
// with a carry or a borrow or without, the same number missing), or the student would only remember the answer seen in the results. Begun in the 1st grade, Addition and Subtraction
import { hasBorrow, hasCarry, type Level, type Op, type Question } from './additionModel';
import { makeChoices, rand } from './choices';
import { makeQuestion, randNumber } from './make';

export const hasPractice = (op: Op, grade: number | null): boolean => (op === 'add' || op === 'sub') && grade === 1;
/** the most questions in one go */
const MOST = 20, SHORT = 12;
const key = (q: { a: number; b: number; op?: Op; find?: string }): string => (q.op === 'sub' ? `${q.a}-${q.b}` : `${Math.min(q.a, q.b)}+${Math.max(q.a, q.b)}`);
// (7 + 2 and 9 + 8 are both of one digit, but not as hard)
const band = (q: { a: number; b: number; op?: Op }): number => { const v = q.op === 'sub' ? q.a : q.a + q.b; return v <= 10 ? 0 : v <= 20 ? 1 : v <= 100 ? 2 : 3; };
const len = (n: number): number => String(n).length;
const mix = <T,>(l: readonly T[]): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = rand(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/** one like it, none that is there already; null: there is no other */
export const likeIt = (q: Question, used: Set<string>, level: Level): Question | null => {
  const plain = bare(q), make = (fl: Level | undefined) => { const seen = new Set<string>(); for (let i = 0; i < 60; i++) { const n = makeQuestion({ digits: q.digits, carry: q.carry }, seen, fl, q.op ?? 'add'); if (!used.has(key(n))) { used.add(key(n)); return n; } } return null; };
  if (q.da !== undefined) return make(level);
  // (long numbers: made column by column, by chance one without a carry hardly ever comes)
  if (!q.find && q.digits > 2 && len(q.a) === len(q.b)) return make(undefined);
  for (let i = 0; i < 3000; i++) {
    const n = { ...plain, a: randNumber(len(q.a)), b: randNumber(len(q.b)) };
    if (q.op === 'sub' ? n.a <= n.b || hasBorrow(n.a, n.b) !== q.carry : hasCarry(n.a, n.b) !== q.carry) continue;
    if (band(n) !== band(q) || used.has(key(n))) continue;
    used.add(key(n)); return n;
  }
  return null;
};
/** (without what belonged to that test: its points, the four answers in their order) */
const bare = (q: Question): Question => { const n = { ...q }; delete n.choice; delete n.pts; return n; };

/** the practice for these missed questions: others like them first and last, themselves in the middle */
export const practiceOf = (missed: readonly Question[], level: Level): Question[] => {
  const own = missed.slice(0, MOST), used = new Set(own.map(key)), n = own.length, each = n === 1 ? 4 : n === 2 ? 2 : 1, more = Math.max(0, n > 2 ? Math.min(n, SHORT - n) : n * each);
  const like: Question[] = []; for (let r = 0; r < each; r++) for (const q of mix(own)) { if (like.length >= more) break; const l = likeIt(q, used, level); if (l) like.push(l); }
  const head = Math.ceil(like.length / 2), all = [...like.slice(0, head), ...mix(own.map(bare)), ...like.slice(head)], pick = !!missed[0]?.choice;
  return all.map(q => (pick ? { ...q, choice: makeChoices(q) } : q));
};
