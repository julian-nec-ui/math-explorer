// (it. 1241, Julian: "a custom test, on order: a parent or a tutor makes it for this lesson, with more questions or fewer, easier or harder, another time") what such a
// test is made of, and how it becomes the questions of the ordinary test (../useAdditionTest.ts). Begun with Addition in the 1st grade
import { hasBorrow, hasCarry, hasMulCarry, makeChoices, type Find, type Question } from '../model/additionModel';
import { rand } from '../model/choices';
import { gcd } from '../../math/num';
import { hintOf, places } from './decRules';
import { thinkOf } from './negRules';
import type { COp, Look, Points, Rule, Spot } from './customRules';

export type { COp, Points };
/** one question: both its numbers are always known here; `find`: the one that the student doesn't see (`sum`: the answer, in every operation) */
export type CustomItem = { id: string; a: number; b: number; find: Spot; pts: Points; /** (it. 1250) its kind, where a subject has more than one (placeRules.tsx); made from a seed (moneyRules.tsx): its few words in the list */ k?: string; say?: string; /** (it. 1252, fractions) the bottom number of both */ d?: number; /** (it. 1253) the second one's own */ e?: number };
/** no time; for the whole test; for each question, one after the other, with no way back */
export type CustomTime = { how: 'none' | 'all' | 'each'; secs: number };
export type CustomTest = {
  v: 1; id: string; name: string; op: COp; grade: number | null; at: number; items: CustomItem[]; time: CustomTime;
  /** the student writes the answer, or picks it from four */ answer: 'write' | 'choice';
  /** 7 + 5 = on one line, or one number under the other, with its carries or what it borrows (only where the answer is asked); the subject's own way (`look` in customRules.ts) */ view: Look;
  /** in another order every time */ mix: boolean;
};
export const MOST_ITEMS = 40, MOST_DIGITS = 3, EACH = { min: 5, max: 180, by: 5, first: 20 }, WHOLE = { min: 30, max: 3600, by: 30 };

let n = 0;
export const newId = (): string => `${Date.now().toString(36)}${(n++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
export const emptyTest = (op: COp, grade: number | null, name = '', view: Look = 'line'): CustomTest => ({ v: 1, id: newId(), name, op, grade, at: Date.now(), items: [], time: { how: 'none', secs: EACH.first }, answer: 'write', view, mix: false });

// ——— questions made for the grown-up, a few at a time: the kinds of each operation are in customRules.ts ———
const key = (i: Pick<CustomItem, 'a' | 'b' | 'find' | 'k' | 'say' | 'd' | 'e'>): string => `${i.say ?? `${i.a},${i.b}${i.d ? `/${i.d},${i.e ?? ''}` : ''}`}:${i.find}${i.k ?? ''}`;
/** `count` of a kind, none that is there already (as long as there are others) */
export const fill = (rule: Rule, k: string, count: number, have: readonly CustomItem[]): CustomItem[] => {
  const { one, hard } = rule, seen = new Set(have.map(key)), out: CustomItem[] = [];
  for (let i = 0; i < count; i++) { const next = () => { const [a, b, find, kind, say, d, e] = one(k); return { a, b, find, ...(kind ? { k: kind } : {}), ...(say ? { say } : {}), ...(d !== undefined ? { d } : {}), ...(e ? { e } : {}) }; }; let q = next(); for (let j = 0; j < 60 && seen.has(key(q)); j++) q = next(); seen.add(key(q)); out.push({ id: newId(), ...q, pts: hard(q).pts }); }
  return out;
};

// ——— the test ———
export const pointsOf = (t: Pick<CustomTest, 'items'>): number => t.items.reduce((s, i) => s + i.pts, 0);
const shuffled = <T,>(l: readonly T[]): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = rand(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** one of them as the ordinary test knows it. A division and a fraction whose answer is asked have their own boxes there: no `find` */
const asked = (t: CustomTest, { a, b, find: spot, pts, k, d = 2, e }: Omit<CustomItem, 'id'>): Question => {
  const find = spot as Find, sum = find === 'sum', // (the ? on a bottom: only where the test is not an operation's, equalTest.ts)
    column = t.view === 'column' && sum, len = (n: number) => String(n).length, digits = Math.max(len(a), len(b));
  // (it. 1254, grade 5) decimals: on a line, in ten-thousandths; + and − in a column as the ordinary test keeps them, on one footing (325 and 148 hundredths)
  if ((t.grade === 5 || t.grade === 6) && (t.op === 'add' || t.op === 'sub' || t.op === 'mul' || t.op === 'div')) {
    const own = t.op !== 'add' ? { op: t.op } : {}, sums = t.op === 'add' || t.op === 'sub';
    if (!sums || !column) return { a, b, pts, digits: 2, carry: false, dl: true, find, ...own, ...(!sums && column ? { hint: hintOf(t.op, a, b) } : {}) };
    const da = places(a), db = places(b), by = 10 ** (4 - Math.max(da, db)), x = a / by, y = b / by;
    return { a: x, b: y, da, db, pts, digits: Math.max(len(x), len(y)), carry: t.op === 'sub' ? hasBorrow(x, y) : hasCarry(x, y), ...own };
  }
  // (it. 1256, grade 7) numbers below zero: always on one line
  if (t.grade === 7 && (t.op === 'add' || t.op === 'sub' || t.op === 'mul' || t.op === 'div')) return { a, b, pts, digits: 1, carry: false, ng: true, find, ...(t.op !== 'add' ? { op: t.op } : {}), ...(t.view === 'column' && sum ? { hint: thinkOf(t.op, a, b) } : {}) };
  if (t.op === 'frac' && e && (a < 0 || b < 0)) return { ...asked(t, { a: Math.abs(a), b: Math.abs(b), find, pts, k, d, e }), bars: undefined, fs: [a < 0 ? -1 : 1, b < 0 ? -1 : 1], ...(t.view === 'column' ? {} : { sh: true }) };
  if (t.op === 'frac' && e) { const fk = d === e ? 'same' : d % e === 0 || e % d === 0 ? 'multiple' : gcd(d, e) > 1 ? 'shared' : 'coprime', fop = k === 'sub' || k === 'mul' || k === 'div' ? k : 'add'; return { a, b, pts, op: 'frac', digits: 1, carry: k === 'sub', fop, fk, fr: [a, d, b, e], ...(t.view === 'column' && t.grade !== 7 ? { bars: true } : {}), ...(sum ? {} : { find }) }; }
  if (t.op === 'mul') { const [x, y] = column && len(b) > len(a) ? [b, a] : [a, b]; return { a: x, b: y, pts, op: 'mul', digits: len(x), bd: len(y), carry: hasMulCarry(x, y), ...(column && (y < 10 || y % 10) ? {} : { find }) }; } // (in a column the longer one goes on top; 47 × 30 stays on a line: its first row would be a 0)
  if (t.op === 'div') return { a, b, pts, op: 'div', digits: len(a), bd: len(b), carry: a % b > 0, table: b < 11 && a <= 10 * b + 9 && len(a) < 3, ...(column ? { long: true } : {}), ...(sum ? {} : { find }) };
  if (t.op === 'frac') return { a, b, pts, op: 'frac', digits: 1, carry: k === 'sub', fop: k === 'sub' ? 'sub' : 'add', fk: 'same', same: true, fr: [a, d, b, d], ...(t.view === 'column' ? { bars: true } : {}), ...(sum ? {} : { find }) };
  return { a, b, pts, digits, carry: t.op === 'sub' ? hasBorrow(a, b) : hasCarry(a, b), ...(t.op === 'sub' ? { op: t.op } : {}), ...(column ? {} : { find }) };
};
export const toQuestions = (t: CustomTest): Question[] => (t.mix ? shuffled(t.items) : t.items).map(({ a, b, find, pts, k, d, e }) => {
  const q = asked(t, { a, b, find, pts, k, d, e });
  return t.answer === 'choice' ? { ...q, choice: makeChoices(q) } : q;
});
/** 90 → « 1:30 »; « 45 seconds » */
export const clock = (secs: number): string => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
export const timeSay = (t: CustomTime): string => (t.how === 'none' ? 'No time limit' : t.how === 'all' ? `${clock(t.secs)} for all of it` : `${t.secs} seconds each`);
