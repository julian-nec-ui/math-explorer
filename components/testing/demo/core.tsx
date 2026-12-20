"use client";

import { type ReactNode } from 'react';
import { decOf, type Question } from '../model/additionModel';
export type DemoStep = { text: ReactNode; dur: number; target: 'band' | 'zero' | 'point' | 'check' | 'column' | 'pane'; pane?: Pane; focus?: string; band?: number; zeros: number; cells: string[]; carry: string[]; pop?: string[]; press?: boolean; wrong?: boolean; drop?: boolean; carryUp?: number; marks: string[]; err?: boolean; signedDone?: boolean;
  // (it. 484, Julian) multiplication: the times table beside the column shows c (top) × r (left) from this step on; `look`:
  // the step that says so ("Let's look in the multiplication table") — the answer is awaited there
  tt?: { c: number; r: number; look?: boolean } };
export const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions', 'trillions'];
export const DECIMALS = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'];
export const placeName = (q: Question, k: number): string => { const p = k - decOf(q); return p >= 0 ? (PLACES[p] ?? 'next column') : (DECIMALS[-p - 1] ?? 'next column'); };
// the digit of a number of the question in column k (on the question's footing: a missing decimal is a 0 there), or
// null past its first digit
export const digitAt = (n: number, k: number): number | null => { const s = String(n); return k < s.length ? Number(s[s.length - 1 - k]) : null; };
// what the demo says the first time only, and where it shows a mistake (Julian): the first example with carry of the
// whole numbers and the first of the decimals — written without the carry, checked, wrong, why, then done right
export type DemoCtx = { first: boolean; firstCarry: boolean; firstFloat: boolean; firstGaps: boolean; mistake: boolean };
// ——— (it. 312, Julian) Show me how for multiplication, division and fractions ———
// Multiplication by one digit plays on the column, as addition (the band, the carries going up, the last one coming
// down). Multiplication by two digits, division and fractions play on their own board (`pane`): what is written so far,
// and the balloon's pointer under what a step speaks of (`focus`, a selector in the board)
export type Pane = { p1?: string[]; p2?: string[]; sum?: string[]; qd?: string[]; rem?: string; dd?: string[]; dz?: number; rows?: DivRow[]; work?: number; an?: string; ad?: string; asg?: string; wr?: ReactNode[] };
export type DivRow = { t: string; col: number; line?: number; minus?: boolean };
// the steps of a board (pane) — the step's own copy of the board
export const paneStep = (x: { text: ReactNode; dur: number; focus?: string; pop?: string[]; press?: boolean; tt?: DemoStep['tt'] }, pane: Pane): DemoStep => ({
  target: x.press ? 'check' : 'pane', text: x.text, dur: Math.round(x.dur * 1.6) + 300, focus: x.focus, pop: x.pop, press: x.press, ...(x.tt ? { tt: x.tt } : {}),
  zeros: 0, cells: [], carry: [], marks: [],
  pane: { ...pane, wr: pane.wr && [...pane.wr], p1: pane.p1 && [...pane.p1], p2: pane.p2 && [...pane.p2], sum: pane.sum && [...pane.sum], qd: pane.qd && [...pane.qd], dd: pane.dd && [...pane.dd], rows: pane.rows && pane.rows.map(r => ({ ...r })) },
});
