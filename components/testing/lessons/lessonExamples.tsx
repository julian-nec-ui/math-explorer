"use client";

import { type Work } from './work';
import type { ProbKind } from '../model/probModel';
import { type ReactNode } from 'react';
import { fracCalc, makeExamples, makeQuestion, resultOf, showNum, showOperand, smallFromBig, type Group, type Level, type Question } from '../model/additionModel';
export const rnd = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));
export const fmtS = (v: number): string => (v < 0 ? `−${Math.abs(v)}` : String(v));
// (it. 321) the examples of the lessons with a minus: a and b without their signs, the column work they need, and the
// addition as written. kinds: 'nb' a minus on the bigger number, first (−27 + 15 → −12); 'pb' a minus on the smaller,
// second (27 + (−15) → 12); 'nn' both with a minus (−27 + (−15) → −42)
export const neg = (t: string) => `−${t}`;
export function signedExample(kind: 'nb' | 'pb' | 'nn', g: Group, fl: Level | undefined, used: Set<string>): Question {
  if (kind === 'nn') {
    const q = makeExamples([{ g, fl }])[0];
    const A = showOperand(q, 'a'), B = showOperand(q, 'b');
    return { ...q, op: 'add', sx: `${neg(A)} + (${neg(B)})`, sr: neg(showNum(q, resultOf(q))), sn: 'ab', sneg: true };
  }
  let q = makeQuestion(g, used, fl, 'sub');
  for (let i = 0; i < 200 && resultOf(q) === 0; i++) q = makeQuestion(g, used, fl, 'sub');
  const A = showOperand(q, 'a'), B = showOperand(q, 'b'), R = showNum(q, resultOf(q));
  return kind === 'nb' ? { ...q, sx: `${neg(A)} + ${B}`, sr: neg(R), sn: 'a', sneg: true } : { ...q, sx: `${A} + (${neg(B)})`, sr: R, sn: 'b', sneg: false };
}

// (it. 324) the subtraction lessons' examples: whole / decimal numbers, the top one bigger — as Show me how picks them
// (a borrow that matters: taking the smaller digit from the bigger would give a wrong answer)
export function subExamples(list: { g: Group; fl?: Level }[]): Question[] {
  const used = new Set<string>();
  return list.map(({ g, fl }) => {
    let q = makeQuestion(g, used, fl, 'sub');
    for (let i = 0; i < 300; i++) {
      const p = 10 ** (Math.max(String(q.a).length, String(q.b).length) - 1);
      const ok = resultOf(q) > 0 && (g.carry ? smallFromBig(q.a, q.b) !== resultOf(q) : g.digits === 1 || Math.floor(q.a / p) > Math.floor(q.b / p));
      if (ok) break;
      q = makeQuestion(g, used, fl, 'sub');
    }
    return q;
  });
}
// (it. 324) subtraction with a minus, written as the addition of the opposite (`sv`): 'sb' small − big (27 − 74 =
// 27 + (−74) → −47), 'nn' a negative minus a positive (−27 − 15 = −27 + (−15) → −42), 'mn' minus a negative (−74 − (−61)
// = −74 + 61 → −13)
export function signedSubExample(kind: 'sb' | 'nn' | 'mn', g: Group, fl: Level | undefined, used: Set<string>): Question {
  if (kind === 'nn') {
    const q = makeExamples([{ g, fl }])[0];
    const A = showOperand(q, 'a'), B = showOperand(q, 'b');
    return { ...q, op: 'add', sx: `${neg(A)} − ${B}`, sv: `${neg(A)} + (${neg(B)})`, sr: neg(showNum(q, resultOf(q))), sn: 'ab', sneg: true };
  }
  let q = makeQuestion(g, used, fl, 'sub');
  for (let i = 0; i < 200 && resultOf(q) === 0; i++) q = makeQuestion(g, used, fl, 'sub');
  const A = showOperand(q, 'a'), B = showOperand(q, 'b'), R = showNum(q, resultOf(q));
  return kind === 'sb'
    ? { ...q, sx: `${B} − ${A}`, sv: `${B} + (${neg(A)})`, sr: neg(R), sn: 'b', sneg: true }
    : { ...q, sx: `${neg(A)} − (${neg(B)})`, sv: `${neg(A)} + ${B}`, sr: neg(R), sn: 'a', sneg: true };
}

// ——— the lessons ———
// (it. 1025) `work`: written under the picture (work.tsx); no `pic`: the picture before stays; `keep`: another picture,
// but the lines stay; `fresh`: a new example, nothing kept
export type Page = { text: ReactNode; pic?: ReactNode; work?: Work[]; keep?: boolean; fresh?: boolean };
export type LessonDef = { id: string; part: 'basic' | 'advanced'; title: string; sub: string; pages?: () => Page[]; examples?: { g: Group; fl?: Level; dm?: boolean; sg?: boolean; inner?: 'left' | 'clean'; improper?: boolean }[]; signed?: { kind: 'nb' | 'pb' | 'nn'; g: Group; fl?: Level }[]; subSigned?: { kind: 'sb' | 'nn' | 'mn'; g: Group; fl?: Level }[]; op?: 'sub' | 'mul' | 'div' | 'frac'; mulX?: MulKind[]; soon?: boolean; noTry?: boolean; prob?: ProbKind[]; plv?: number; line?: string[]; pv?: string[]; mt?: string[]; ef?: string[]; th?: string[]; ra?: string[]; pp?: string[]; py?: string[]; fn?: string[]; eq?: string[]; sy?: string[]; vo?: string[]; ar?: string[]; iv?: string[]; un?: string[]; iq?: string[]; g8?: string[] };
// (`line`, it. 704: a Slope & Lines lesson's Show me / Try it — questions of these kinds, see lineModel)
// (`pv`, it. 824: a Place value lesson's Show me / Try it — questions of these kinds, see pvModel)
// (`prob`, it. 368: a Probability lesson's Show me / Try it — worked examples and exercises of these kinds, see probModel)
// (`noTry`, it. 337: Learn and Show me only — Try it can't do this kind yet, e.g. multiplying by 2 digits)
export const g = (digits: number, carry: boolean): Group => ({ digits, carry });
export const pad = (x: string, n: number) => x.padStart(n, ' ');
export const sumNoCarry = (d: number): [number, number] => {
  let a = 0, b = 0;
  for (let k = 0; k < d; k++) { const x = rnd(k === d - 1 ? 1 : 0, 8), y = rnd(k === d - 1 ? 1 : 0, Math.max(k === d - 1 ? 1 : 0, 9 - x - (k === d - 1 ? 1 : 0))); a += x * 10 ** k; b += y * 10 ** k; }
  return [a, b];
};
// the carries of a + b, as a row over the columns ("1" over the column that gets it)
export const carryRow = (a: number, b: number, w: number): string => {
  let c = 0, out = '';
  for (let k = 0; k < w; k++) { const s = Math.floor(a / 10 ** k) % 10 + Math.floor(b / 10 ** k) % 10 + c; c = s >= 10 ? 1 : 0; out = (c && k + 1 < w ? '1' : ' ') + out; }
  return out.padStart(w, ' ');
};
// ——— (it. 324, Julian) the subtraction lessons, in the same way: Basic (taking away, 2 digits without and with
// borrowing, 3 digits — a 0 that lends too — big numbers), Advanced (decimals, numbers with a minus, decimals with + / −)
export const borrowPair = (): [number, number] => { let a = 0, b = 0; do { a = rnd(31, 92); b = rnd(12, a - 10); } while ((a % 10) >= (b % 10) || Math.floor(a / 10) - 1 < Math.floor(b / 10)); return [a, b]; };

// ——— (it. 337, Julian) the multiplication lessons' examples: as the test makes them (makeQuestion 'mul'); with carry,
// chosen so a carry comes in before the last digit too (forgetting it gives a wrong answer)
export function mulExamples(list: { g: Group }[]): Question[] {
  const used = new Set<string>();
  return list.map(({ g }) => {
    let q = makeQuestion(g, used, undefined, 'mul');
    for (let i = 0; i < 300; i++) {
      if (!g.carry || g.digits === 1 || (g.bd ?? 1) > 1) break;
      // (a carry out of a digit that isn't the last one)
      let c = 0, inner = false;
      const s = String(q.a);
      for (let k = s.length - 1; k > 0; k--) { c = Math.floor((Number(s[k]) * q.b + c) / 10); if (c) inner = true; }
      if (inner) break;
      q = makeQuestion(g, used, undefined, 'mul');
    }
    return q;
  });
}
export const gm = (digits: number, carry: boolean, bd = 1): Group => ({ digits, carry, bd });
// (it. 487) m8 / m9: × 1 digit, worked without the point / the signs (the board shows the plain numbers); the question
// as written in `sx`, its answer in `sr`. 'd1' one decimal × a digit, no carry; 'd1c' with carry; 'd2' 0.u × 0.v;
// 'na' −a × b; 'nb' a × (−b); 'nn' −a × (−b)
export type MulKind = 'd1' | 'd1c' | 'd2' | 'na' | 'nb' | 'nn';
export function mulSpecialExamples(kinds: MulKind[]): Question[] {
  const used = new Set<string>();
  return kinds.map((k, i) => {
    if (k === 'd2') {
      let u = rnd(2, 9), v = rnd(2, 9);
      for (let t = 0; t < 50 && used.has(`0.${u}x0.${v}`); t++) { u = rnd(2, 9); v = rnd(2, 9); }
      used.add(`0.${u}x0.${v}`);
      return { ...gm(1, u * v >= 10), a: u, b: v, op: 'mul', sx: `0.${u} × 0.${v}`, sr: showNum({ da: 2 }, u * v), pt: [1, 1] };
    }
    const q = mulExamples([{ g: gm(2, k === 'd1c' || (k !== 'd1' && i % 2 === 1)) }])[0];
    const P = String(q.a * q.b);
    if (k === 'd1' || k === 'd1c') return { ...q, sx: `${showNum({ da: 1 }, q.a)} × ${q.b}`, sr: showNum({ da: 1 }, q.a * q.b), pt: [1, 0] };
    return { ...q, sx: k === 'na' ? `−${q.a} × ${q.b}` : k === 'nb' ? `${q.a} × (−${q.b})` : `−${q.a} × (−${q.b})`, sr: k === 'nn' ? P : `−${P}`, sn: k === 'na' ? 'a' : k === 'nb' ? 'b' : 'ab' };
  });
}

// ——— (it. 338, Julian) division and fractions: the examples as the test makes them (`dm`: going on after the point;
// `sg`: fractions with a sign)
// (`inner`, it. 339: a 2-digit division done in two steps — 'left' its tens leave something, "bring down the next
// digit" really happens; 'clean' they leave nothing)
export function opExamples(list: { g: Group; dm?: boolean; sg?: boolean; inner?: 'left' | 'clean'; improper?: boolean }[], op: 'div' | 'frac'): Question[] {
  const used = new Set<string>();
  return list.map(({ g, dm, sg, inner, improper }) => {
    let q = makeQuestion(g, used, undefined, op, !!dm, !!sg);
    // (`improper`, it. 358: an answer of more than one whole)
    for (let i = 0; improper && i < 300; i++) { const [rn, rd] = fracCalc(q.fr ?? [1, 2, 1, 4], q.fop ?? 'add', q.fs); if (Math.abs(rn) > rd) break; q = makeQuestion(g, used, undefined, op, !!dm, !!sg); }
    for (let i = 0; inner && i < 300; i++) { const t = Math.floor(q.a / 10); if (t >= q.b && (inner === 'left' ? t % q.b !== 0 : t % q.b === 0)) break; q = makeQuestion(g, used, undefined, op, !!dm, !!sg); }
    return q;
  });
}
export const gd = (digits: number, carry: boolean, table = false): Group => ({ digits, carry, bd: 1, ...(table ? { table } : {}) });
export const gf = (fk: NonNullable<Group['fk']>, fop: NonNullable<Group['fop']>): Group => ({ digits: 1, carry: fop === 'sub', fk, fop });

// (it. 840) a lesson's Show me examples, new random ones each time (in the lesson; Try it takes 3 of them; its PDF)
export function lessonQuestions(def: LessonDef): Question[] {
  if (def.signed) { const used = new Set<string>(); return def.signed.map(x => signedExample(x.kind, x.g, x.fl, used)); }
  if (def.subSigned) { const used = new Set<string>(); return def.subSigned.map(x => signedSubExample(x.kind, x.g, x.fl, used)); }
  if (def.op === 'sub') return def.examples ? subExamples(def.examples) : [];
  if (def.mulX) return mulSpecialExamples(def.mulX);
  if (def.op === 'mul') return def.examples ? mulExamples(def.examples) : [];
  if (def.op === 'div' || def.op === 'frac') return def.examples ? opExamples(def.examples, def.op) : [];
  return def.examples ? makeExamples(def.examples) : [];
}
