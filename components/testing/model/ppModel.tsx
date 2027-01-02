"use client";

// (it. 913) Proportions' questions (grade 7, 7.RP.2) for Show me, Try it and the test (probTry, `make = makePp`). From
// easy to tough: k from a table; y for a given x; x for a given y; proportional or not; k from a graph; the equation;
// solving a proportion; a unit rate from a story
import { type ProbQ, type Rng, freshRng } from './probModel';
import { Fr } from '../pics/efPics';
import { KC, PEq, PGraphPic, PpRow, PTable, XC, YC } from '../pics/ppPics';
import { Ok, hlOf } from './askUi';
import { Sheet } from './twoModel';
import type { ReactNode } from 'react';

export type PpKind = 'findK' | 'missY' | 'missX' | 'isProp' | 'graphK' | 'equation' | 'solve' | 'unitRate' | /** (it. 1256) only in Custom */ 'slip';
const Hl = hlOf('bg-[#3cc4b4]/[0.2] shadow-[inset_0_-0.14em_0_rgba(60,196,180,0.8)]');
const YES = 'Yes, proportional', NO = 'No, not proportional';
const xsOf = (r: Rng, n = 4): number[] => { const a = r.int(1, 3); return Array.from({ length: n }, (_, i) => a + i * r.pick([1, 1, 2])).sort((x, y) => x - y).filter((v, i, s) => s.indexOf(v) === i); };

export function makePp(kind: PpKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'findK': {
      const k = r.int(2, lv < 1 ? 5 : 9), xs = lv < 1 ? [1, 2, 3, 4] : xsOf(r);
      const ys = xs.map(x => x * k);
      return { kind, ask: <><Hl>What is the constant of proportionality k?</Hl></>,
        pic: <PTable xs={xs} ys={ys} />,
        ans: { t: 'num', v: k }, answer: `y ÷ x = ${k} in every column: k = ${k}`,
        steps: [{ text: <>Divide y by x in any column: {ys[1]} ÷ {xs[1]} = <KC>{k}</KC>. It is the same in all of them: <Ok>k = {k}</Ok>.</>, pic: <PTable xs={xs} ys={ys} ratio /> }] };
    }
    case 'missY':
    case 'missX': {
      const k = r.int(2, lv < 1 ? 5 : 9), xs = [1, 2, 3, r.int(lv < 1 ? 4 : 5, lv < 1 ? 6 : 12)], ys = xs.map(x => x * k), askY = kind === 'missY';
      return { kind, ask: <><Hl>The table is proportional. What is the missing number?</Hl></>,
        pic: <PTable xs={xs} ys={ys} ask={[askY ? 1 : 0, 3]} />,
        ans: { t: 'num', v: askY ? ys[3] : xs[3] }, answer: `k = ${k}; ${askY ? `${xs[3]} × ${k} = ${ys[3]}` : `${ys[3]} ÷ ${k} = ${xs[3]}`}`,
        steps: [
          { text: <>First find k: {ys[0]} ÷ {xs[0]} = <KC>{k}</KC>.</>, pic: <PTable xs={xs.slice(0, 3)} ys={ys.slice(0, 3)} ratio /> },
          { text: askY ? <>y = <KC>{k}</KC> × x: <KC>{k}</KC> × <XC>{xs[3]}</XC> = <Ok>{ys[3]}</Ok>.</> : <>x = y ÷ <KC>{k}</KC>: <YC>{ys[3]}</YC> ÷ <KC>{k}</KC> = <Ok>{xs[3]}</Ok>.</>, pic: <PTable xs={xs} ys={ys} /> },
        ], answerStep: 1 };
    }
    case 'isProp': {
      const k = r.int(2, 6), prop = r.int(0, 1) === 1, c = r.int(1, 4), xs = [1, 2, 3, 4];
      const ys = xs.map(x => k * x + (prop ? 0 : c));
      return { kind, ask: <><Hl>Is this table proportional?</Hl></>,
        pic: <PTable xs={xs} ys={ys} />,
        ans: { t: 'choice', v: prop ? YES : NO, opts: [YES, NO] }, answer: prop ? `y ÷ x = ${k} every time` : `y ÷ x changes: ${ys[0]} ÷ 1 = ${ys[0]}, ${ys[1]} ÷ 2 = ${+(ys[1] / 2).toFixed(2)}`,
        steps: [{ text: prop ? <>y ÷ x is <KC>{k}</KC> in every column: <Ok>{YES}</Ok>.</> : <>y ÷ x is not the same: {ys[0]} ÷ 1 = {ys[0]}, but {ys[1]} ÷ 2 = {+(ys[1] / 2).toFixed(2)}. <Ok>{NO}</Ok>.</>, pic: <PTable xs={xs} ys={ys} ratio /> }] };
    }
    case 'graphK': {
      const k = r.int(2, 9);
      return { kind, ask: <>The points lie on a line through 0. <Hl>What is k?</Hl></>,
        pic: <PGraphPic k={k} labels />,
        ans: { t: 'num', v: k }, answer: `the point (1, ${k}): k = ${k}`,
        steps: [{ text: <>Look at the point where x = 1: (1, {k}). For 1, y is <KC>{k}</KC>: <Ok>k = {k}</Ok>. (Or any point: {2 * k} ÷ 2 = {k}.)</>, pic: <PGraphPic k={k} labels /> }] };
    }
    case 'equation': {
      const k = r.int(2, 9), xs = [1, 2, 3], ys = xs.map(x => x * k), right = `y = ${k}x`;
      return { kind, ask: <><Hl>Which equation fits the table?</Hl></>,
        pic: <PTable xs={xs} ys={ys} />,
        ans: { t: 'choice', v: right, opts: r.shuffle([right, `y = x + ${k}`, `x = ${k}y`]) }, answer: `k = ${k}: ${right}`,
        steps: [{ text: <>y ÷ x = <KC>{k}</KC> in every column, so y is always {k} times x: <Ok>{right}</Ok>.</>, pic: <PpRow><PEq k={k} /></PpRow> }] };
    }
    case 'solve': {
      const a = r.int(1, 6), b = r.int(2, 9), m = r.int(2, lv < 3 ? 4 : 7);
      if (a === b) return makePp('solve', r, lv);
      return { kind, ask: <><Fr n={a} d={b} color={false} /> = <Fr n={a * m} d="?" color={false} />. <Hl>What is the missing number?</Hl></>,
        pic: <PpRow><Fr n={a} d={b} big color={false} /> = <Fr n={a * m} d="?" big color={false} /></PpRow>,
        ans: { t: 'num', v: b * m }, answer: `${a} × ${m} = ${a * m}, so ${b} × ${m} = ${b * m}`,
        steps: [
          { text: <>The top went from {a} to {a * m}: times <KC>{m}</KC>.</>, pic: <PpRow><Fr n={a} d={b} big color={false} /></PpRow> },
          { text: <>The bottom by the same <KC>{m}</KC>: {b} × {m} = <Ok>{b * m}</Ok>.</>, pic: <PpRow><Fr n={a} d={b} big color={false} /> = <Fr n={a * m} d={b * m} big color={false} /></PpRow> },
        ], answerStep: 1 };
    }
    case 'slip': {
      // (what goes wrong most often: adding instead of multiplying, dividing the wrong way round; or nothing at all)
      const w = r.int(0, 2), k = r.int(3, 9), x = r.int(4, 9), a = r.int(2, 5), b = a + r.int(1, 4), m = r.int(2, 5), who = r.pick(['Mia', 'Leo', 'Ana', 'Sam', 'Zoe', 'Max'] as const), none = 'No mistake';
      const [task, lines, bad, why]: [string, string[], number, ReactNode] = w === 0 ? [`the missing number in ${a} : ${b} = ${a * m} : ?`, [`${a * m} − ${a} = ${a * m - a}`, `${b} + ${a * m - a} = ${b + a * m - a}`], 0, <>Line 1 takes away. But we ask how many times as big it got: {a * m} ÷ {a} = <KC>{m}</KC>. So it is {b} × <KC>{m}</KC> = {b * m}.</>]
        : w === 1 ? [`k, when y is ${k * x} and x is ${x}`, ['k = x ÷ y', `k = ${x} ÷ ${k * x}`], 0, <>In line 1 it must be the other way round: y ÷ x. So k is {k * x} ÷ {x} = <KC>{k}</KC>.</>]
          : [`y, when k is ${k} and x is ${x}`, ['y = k · x', `y = ${k} · ${x}`, `y = ${k * x}`], -1, <>y is always k times x, and {k} × {x} is {k * x}. Every line is right.</>];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <Ok>{v}</Ok>.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} /> }] };
    }
    case 'unitRate': {
      const k = r.int(2, 9), n = r.int(2, 6), st = r.pick([['hours', 'miles', 'A car drives'], ['days', 'pages', 'Leo reads'], ['boxes', 'pencils', 'There are']] as const);
      return { kind, ask: <>{st[2]} <YC>{n * k} {st[1]}</YC> in <XC>{n} {st[0]}</XC>. <Hl>How many {st[1]} for 1?</Hl></>,
        pic: <PTable xs={[n, 1]} ys={[n * k, 0]} ask={[1, 1]} xName={st[0]} yName={st[1]} />,
        ans: { t: 'num', v: k }, answer: `${n * k} ÷ ${n} = ${k}`,
        steps: [{ text: <>Divide by {n}: {n * k} ÷ {n} = <Ok>{k}</Ok> {st[1]} for 1. That is k.</>, pic: <PTable xs={[n, 1]} ys={[n * k, k]} xName={st[0]} yName={st[1]} /> }] };
    }
  }
}

export const PP_LEVELS: { id: string; label: string; color: string; kinds: PpKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['findK', 'missY'], lv: 0, what: 'k from a table, the missing y' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['findK', 'missY', 'missX', 'isProp'], lv: 1, what: 'missing x or y, proportional or not' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['graphK', 'equation', 'solve', 'isProp'], lv: 2, what: 'k from a graph, y = kx, solving a proportion' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['solve', 'unitRate', 'missX', 'equation'], lv: 3, what: 'everything, with stories' },
];
