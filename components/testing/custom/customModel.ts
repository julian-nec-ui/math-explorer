// (it. 1241, Julian: "a custom test, on order: a parent or a tutor makes it for this lesson, with more questions or fewer, easier or harder, another time") what such a
// test is made of, and how it becomes the questions of the ordinary test (../useAdditionTest.ts). Begun with Addition in the 1st grade
import { hasCarry, makeChoices, type Find, type Question } from '../model/additionModel';
import { rand } from '../model/choices';

export type Points = 1 | 2 | 3;
/** one question: both its numbers are always known here; `find`: the one that the child doesn't see */
export type CustomItem = { id: string; a: number; b: number; find: Find; pts: Points };
/** no time; for the whole test; for each question, one after the other, with no way back */
export type CustomTime = { how: 'none' | 'all' | 'each'; secs: number };
export type CustomTest = {
  v: 1; id: string; name: string; op: 'add'; grade: number | null; at: number; items: CustomItem[]; time: CustomTime;
  /** the child writes the answer, or picks it from four */ answer: 'write' | 'choice';
  /** 7 + 5 = on one line, or one number under the other, with its carries (only where the sum is asked) */ view: 'line' | 'column';
  /** in another order every time */ mix: boolean;
};
export const MOST_ITEMS = 40, MOST_DIGITS = 3, EACH = { min: 5, max: 180, by: 5, first: 20 }, WHOLE = { min: 30, max: 3600, by: 30 };

let n = 0;
export const newId = (): string => `${Date.now().toString(36)}${(n++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
export const emptyTest = (grade: number | null, name = ''): CustomTest => ({ v: 1, id: newId(), name, op: 'add', grade, at: Date.now(), items: [], time: { how: 'none', secs: EACH.first }, answer: 'write', view: 'line', mix: false });

/** how hard a question is, and what it asks of the child: the first points it gets, which can be changed */
export const levelOfItem = ({ a, b, find }: Pick<CustomItem, 'a' | 'b' | 'find'>): { pts: Points; say: string } => {
  const s = a + b, carry = hasCarry(a, b), miss = find !== 'sum';
  if (s <= 10) return { pts: miss ? 2 : 1, say: miss ? 'up to 10, a number is missing' : 'up to 10' };
  if (a < 10 && b < 10) return { pts: miss ? 3 : 2, say: miss ? 'over 10, a number is missing' : 'over 10' };
  if (!carry) return { pts: miss ? 3 : a >= 100 || b >= 100 ? 2 : s <= 20 ? 1 : 2, say: miss ? 'a number is missing' : a >= 100 || b >= 100 ? 'hundreds' : s <= 20 ? 'up to 20' : 'tens and ones' };
  return { pts: 3, say: miss ? 'with a carry, a number is missing' : 'with a carry' };
};

// ——— questions made for the grown-up, a few at a time ———
export const KINDS = [
  { id: 'ten', say: 'Up to 10', eg: '4 + 3' }, { id: 'over', say: 'Over 10', eg: '8 + 5' }, { id: 'miss', say: 'Missing number', eg: '7 + ? = 12' },
  { id: 'teen', say: 'Up to 20', eg: '13 + 4' }, { id: 'tens', say: 'Tens and ones', eg: '34 + 25' }, { id: 'carry', say: 'With a carry', eg: '47 + 8' },
] as const;
export type Kind = (typeof KINDS)[number]['id'];
const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1);
const one = (k: Kind): [number, number, Find] => {
  if (k === 'ten') { const s = from(3, 10), a = from(1, s - 1); return [a, s - a, 'sum']; }
  if (k === 'over') { const a = from(2, 9); return [a, from(Math.max(2, 11 - a), 9), 'sum']; }
  if (k === 'miss') { const s = from(5, 18), a = from(Math.max(1, s - 9), Math.min(9, s - 1)); return [a, s - a, rand(3) ? 'b' : 'a']; }
  if (k === 'teen') { const a = from(10, 18), b = from(1, 19 - a); return rand(2) ? [a, b, 'sum'] : [b, a, 'sum']; }
  if (k === 'tens') { const u = from(0, 8), t = from(1, 7); return [t * 10 + u, from(1, 9 - t) * 10 + from(0, 9 - u), 'sum']; }
  const u = from(2, 9), t = from(1, 7), v = from(10 - u, 9); return [t * 10 + u, rand(2) ? v : from(0, 8 - t) * 10 + v, 'sum'];
};
const key = (i: Pick<CustomItem, 'a' | 'b' | 'find'>): string => `${i.a}+${i.b}:${i.find}`;
/** `count` of a kind, none that is there already (as long as there are others) */
export const fill = (k: Kind, count: number, have: readonly CustomItem[]): CustomItem[] => {
  const seen = new Set(have.map(key)), out: CustomItem[] = [];
  for (let i = 0; i < count; i++) { let it = one(k); for (let j = 0; j < 60 && seen.has(key({ a: it[0], b: it[1], find: it[2] })); j++) it = one(k); const q = { a: it[0], b: it[1], find: it[2] }; seen.add(key(q)); out.push({ id: newId(), ...q, pts: levelOfItem(q).pts }); }
  return out;
};

// ——— the test ———
export const pointsOf = (t: Pick<CustomTest, 'items'>): number => t.items.reduce((s, i) => s + i.pts, 0);
const shuffled = <T,>(l: readonly T[]): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = rand(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export const toQuestions = (t: CustomTest): Question[] => (t.mix ? shuffled(t.items) : t.items).map(({ a, b, find, pts }) => {
  const q: Question = { a, b, pts, digits: Math.max(String(a).length, String(b).length), carry: hasCarry(a, b), ...(t.view === 'column' && find === 'sum' ? {} : { find }) };
  return t.answer === 'choice' ? { ...q, choice: makeChoices(q) } : q;
});
/** 90 → « 1:30 »; « 45 seconds » */
export const clock = (secs: number): string => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
export const timeSay = (t: CustomTime): string => (t.how === 'none' ? 'No time limit' : t.how === 'all' ? `${clock(t.secs)} for all of it` : `${t.secs} seconds each`);
