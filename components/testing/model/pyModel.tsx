"use client";

// (it. 943) Pythagoras' questions (grade 8, 8.G.6–8) for Show me, Try it and the test (probTry, `make = makePy`). From
// easy to tough: a square's area; a square root; a² + b²; the hypotenuse; a leg; right triangle or not; a ladder; the
// distance between two points on a grid
import { type ReactElement, type ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { Rad } from '../../operations/grade8/pyGeo';
import { AC, BC, CC, PyEq, PyGrid, PyLadder, PySquare, PyTri } from '../pics/pyPics';

export type PyKind = 'square' | 'root' | 'sumSq' | 'findC' | 'findLeg' | 'isRight' | 'ladder' | 'distance';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#ef7d6d]/[0.2] shadow-[inset_0_-0.14em_0_rgba(239,125,109,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const YES = 'Yes, a right triangle', NO = 'No, not a right triangle';
const BASE: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
// a Pythagorean triple: easy ones first (3·4·5 and its doubles), then bigger
const triple = (r: Rng, lv: number): [number, number, number] => {
  const [a, b, c] = lv < 1 ? BASE[0] : lv < 2 ? r.pick([BASE[0], BASE[1]]) : r.pick(BASE);
  const m = lv < 1 ? r.int(1, 2) : lv < 3 ? r.int(1, 3) : r.int(1, 4);
  const t: [number, number, number] = [a * m, b * m, c * m];
  return r.int(0, 1) ? t : [t[1], t[0], t[2]];
};

export function makePy(kind: PyKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'square': {
      const n = r.int(2, lv < 1 ? 9 : 15);
      return { kind, ask: <>A square has sides of <AC>{n}</AC>. <Hl>How many little squares fill it?</Hl></>,
        pic: <PySquare n={n} />,
        ans: { t: 'num', v: n * n }, answer: `${n} × ${n} = ${n * n}`,
        steps: [{ text: <>A square is side times side: {n} × {n} = <Ok>{n * n}</Ok>. We write it <AC>{n}²</AC>.</>, pic: <PyEq><AC>{n}²</AC> = {n * n}</PyEq> }] };
    }
    case 'root': {
      const n = r.int(lv < 1 ? 2 : 4, lv < 1 ? 10 : 20);
      return { kind, ask: <><Hl>What is <Rad>{n * n}</Rad>?</Hl></>,
        pic: <PyEq><CC>c²</CC> = {n * n}</PyEq>,
        ans: { t: 'num', v: n }, answer: `${n} × ${n} = ${n * n}`,
        steps: [{ text: <>Which number times itself is {n * n}? {n} × {n} = {n * n}, so <Rad>{n * n}</Rad> = <Ok>{n}</Ok>.</>, pic: <PyEq><CC>c</CC> = <Rad>{n * n}</Rad> = {n}</PyEq> }] };
    }
    case 'sumSq': {
      const [a, b, c] = triple(r, lv);
      return { kind, ask: <>The legs are <AC>{a}</AC> and <BC>{b}</BC>. <Hl>What is a² + b²?</Hl></>,
        pic: <PyTri a={a} b={b} c="c" />,
        ans: { t: 'num', v: c * c }, answer: `${a * a} + ${b * b} = ${c * c}`,
        steps: [{ text: <><AC>{a}²</AC> = {a * a}, <BC>{b}²</BC> = {b * b}; {a * a} + {b * b} = <Ok>{c * c}</Ok>.</>, pic: <PyEq><AC>{a * a}</AC> + <BC>{b * b}</BC> = <CC>{c * c}</CC></PyEq> }] };
    }
    case 'findC': {
      const [a, b, c] = triple(r, lv);
      return { kind, ask: <>A right triangle has legs <AC>{a}</AC> and <BC>{b}</BC>. <Hl>How long is the hypotenuse?</Hl></>,
        pic: <PyTri a={a} b={b} c="?" />,
        ans: { t: 'num', v: c }, answer: `√(${a * a} + ${b * b}) = √${c * c} = ${c}`,
        steps: [
          { text: <>a² + b²: {a * a} + {b * b} = <CC>{c * c}</CC>. That is c².</>, pic: <PyEq><AC>{a}²</AC> + <BC>{b}²</BC> = <CC>{c * c}</CC></PyEq> },
          { text: <>c = <Rad>{c * c}</Rad> = <Ok>{c}</Ok>.</>, pic: <PyTri a={a} b={b} c={c} /> },
        ], answerStep: 1 };
    }
    case 'findLeg': {
      const [a, b, c] = triple(r, lv);
      return { kind, ask: <>The hypotenuse is <CC>{c}</CC> and one leg is <AC>{a}</AC>. <Hl>How long is the other leg?</Hl></>,
        pic: <PyTri a={a} b="?" c={c} />,
        ans: { t: 'num', v: b }, answer: `√(${c * c} − ${a * a}) = √${b * b} = ${b}`,
        steps: [
          { text: <>b² = c² − a²: {c * c} − {a * a} = <BC>{b * b}</BC>.</>, pic: <PyEq><CC>{c}²</CC> − <AC>{a}²</AC> = <BC>{b * b}</BC></PyEq> },
          { text: <>b = <Rad>{b * b}</Rad> = <Ok>{b}</Ok>.</>, pic: <PyTri a={a} b={b} c={c} /> },
        ], answerStep: 1 };
    }
    case 'isRight': {
      const [a, b, c0] = triple(r, Math.min(lv, 2)), right = r.int(0, 1) === 1, c = right ? c0 : c0 + r.pick([-1, 1]);
      const s = a * a + b * b;
      return { kind, ask: <>A triangle has sides <AC>{a}</AC>, <BC>{b}</BC> and <CC>{c}</CC>. <Hl>Is it a right triangle?</Hl></>,
        pic: <PyTri a={a} b={b} c={c} />,
        ans: { t: 'choice', v: right ? YES : NO, opts: [YES, NO] }, answer: `${a * a} + ${b * b} = ${s}, ${c}² = ${c * c}`,
        steps: [{ text: right ? <>{a * a} + {b * b} = {s}, and <CC>{c}²</CC> = {c * c}: equal. <Ok>{YES}</Ok>.</> : <>{a * a} + {b * b} = {s}, but <CC>{c}²</CC> = {c * c}: not equal. <Ok>{NO}</Ok>.</>,
          pic: <PyEq><AC>{a}²</AC> + <BC>{b}²</BC> = {s} {right ? '=' : '≠'} <CC>{c * c}</CC></PyEq> }] };
    }
    case 'ladder': {
      const [a, b, c] = triple(r, Math.max(lv, 1)), up = r.int(0, 1) === 1;
      return up
        ? { kind, ask: <>A <CC>{c} ft</CC> ladder leans on a wall. Its foot is <AC>{a} ft</AC> from the wall. <Hl>How high up the wall does it reach?</Hl></>,
          pic: <PyLadder a={`${a} ft`} up="?" len={`${c} ft`} />,
          ans: { t: 'num', v: b }, answer: `√(${c * c} − ${a * a}) = ${b}`,
          steps: [{ text: <>The wall, the ground and the ladder make a right triangle; the ladder is the hypotenuse. {c * c} − {a * a} = {b * b}, <Rad>{b * b}</Rad> = <Ok>{b} ft</Ok>.</>, pic: <PyLadder a={a} up={b} len={c} /> }] }
        : { kind, ask: <>A ladder reaches <BC>{b} ft</BC> up a wall, its foot <AC>{a} ft</AC> from it. <Hl>How long is the ladder?</Hl></>,
          pic: <PyLadder a={`${a} ft`} up={`${b} ft`} len="?" />,
          ans: { t: 'num', v: c }, answer: `√(${a * a} + ${b * b}) = ${c}`,
          steps: [{ text: <>The ladder is the hypotenuse: {a * a} + {b * b} = {c * c}, <Rad>{c * c}</Rad> = <Ok>{c} ft</Ok>.</>, pic: <PyLadder a={a} up={b} len={c} /> }] };
    }
    case 'distance': {
      const [dx, dy, d] = lv < 3 ? r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]] as [number, number, number][]) : r.pick([[5, 12, 13], [12, 5, 13], [6, 8, 10], [9, 12, 15]] as [number, number, number][]);
      return { kind, ask: <><Hl>How far apart are the two points?</Hl> (in grid squares)</>,
        pic: <PyGrid dx={dx} dy={dy} />,
        ans: { t: 'num', v: d }, answer: `${dx}² + ${dy}² = ${d * d}, √${d * d} = ${d}`,
        steps: [
          { text: <>Draw a right triangle: <AC>{dx}</AC> across and <BC>{dy}</BC> up.</>, pic: <PyGrid dx={dx} dy={dy} showTri /> },
          { text: <>{dx * dx} + {dy * dy} = {d * d}, and <Rad>{d * d}</Rad> = <Ok>{d}</Ok>.</>, pic: <PyEq><AC>{dx}²</AC> + <BC>{dy}²</BC> = <CC>{d}²</CC></PyEq> },
        ], answerStep: 1 };
    }
  }
}

export const PY_LEVELS: { id: string; label: string; color: string; kinds: PyKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['square', 'root', 'sumSq'], lv: 0, what: 'squares, square roots, a² + b²' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['sumSq', 'findC', 'root'], lv: 1, what: 'the hypotenuse' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['findC', 'findLeg', 'isRight'], lv: 2, what: 'a missing leg, right triangle or not' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['findLeg', 'ladder', 'distance', 'isRight'], lv: 3, what: 'everything, with ladders and grids' },
];
