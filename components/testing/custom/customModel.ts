// (it. 1241, Julian: "a custom test, on order: a parent or a tutor makes it for this lesson, with more questions or fewer, easier or harder, another time") what such a
// test is made of, and how it becomes the questions of the ordinary test (../useAdditionTest.ts). Begun with Addition in the 1st grade
import { hasBorrow, hasCarry, makeChoices, type Find, type Question } from '../model/additionModel';
import { rand } from '../model/choices';
import type { COp, Look, Points, Rule } from './customRules';

export type { COp, Points };
/** one question: both its numbers are always known here; `find`: the one that the student doesn't see (`sum`: the answer, in every operation) */
export type CustomItem = { id: string; a: number; b: number; find: Find; pts: Points; /** (it. 1250) its kind, where a subject has more than one (placeRules.tsx); made from a seed (moneyRules.tsx): its few words in the list */ k?: string; say?: string };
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
export const emptyTest = (op: COp, grade: number | null, name = ''): CustomTest => ({ v: 1, id: newId(), name, op, grade, at: Date.now(), items: [], time: { how: 'none', secs: EACH.first }, answer: 'write', view: 'line', mix: false });

// ——— questions made for the grown-up, a few at a time: the kinds of each operation are in customRules.ts ———
const key = (i: Pick<CustomItem, 'a' | 'b' | 'find' | 'k' | 'say'>): string => `${i.say ?? `${i.a},${i.b}`}:${i.find}${i.k ?? ''}`;
/** `count` of a kind, none that is there already (as long as there are others) */
export const fill = (rule: Rule, k: string, count: number, have: readonly CustomItem[]): CustomItem[] => {
  const { one, hard } = rule, seen = new Set(have.map(key)), out: CustomItem[] = [];
  for (let i = 0; i < count; i++) { const next = () => { const [a, b, find, kind, say] = one(k); return { a, b, find, ...(kind ? { k: kind } : {}), ...(say ? { say } : {}) }; }; let q = next(); for (let j = 0; j < 60 && seen.has(key(q)); j++) q = next(); seen.add(key(q)); out.push({ id: newId(), ...q, pts: hard(q).pts }); }
  return out;
};

// ——— the test ———
export const pointsOf = (t: Pick<CustomTest, 'items'>): number => t.items.reduce((s, i) => s + i.pts, 0);
const shuffled = <T,>(l: readonly T[]): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = rand(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export const toQuestions = (t: CustomTest): Question[] => (t.mix ? shuffled(t.items) : t.items).map(({ a, b, find, pts }) => {
  const q: Question = { a, b, pts, digits: Math.max(String(a).length, String(b).length), carry: t.op === 'sub' ? hasBorrow(a, b) : hasCarry(a, b), ...(t.op === 'sub' ? { op: t.op } : {}), ...(t.view === 'column' && find === 'sum' ? {} : { find }) };
  return t.answer === 'choice' ? { ...q, choice: makeChoices(q) } : q;
});
/** 90 → « 1:30 »; « 45 seconds » */
export const clock = (secs: number): string => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
export const timeSay = (t: CustomTime): string => (t.how === 'none' ? 'No time limit' : t.how === 'all' ? `${clock(t.secs)} for all of it` : `${t.secs} seconds each`);
