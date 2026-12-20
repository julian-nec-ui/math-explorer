"use client";

// (it. 949) Systems of equations' questions (grade 8, 8.EE.8) for Show me, Try it and the test (`make = makeSy`). From easy
// to tough: read the crossing point; is a point a solution; how many solutions (from the graph, then from the
// equations); substitution for x, then y; elimination with x + y and x − y; a story (two plans costing the same)
import { type ReactElement, type ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { SGraph, SY_A, SY_B, SysCard, co, eq2Text, eqText, makeSys, n, tail, type Sys } from '../../operations/grade8/sysGeo';

export type SyKind = 'read' | 'check' | 'count' | 'countEq' | 'substX' | 'substY' | 'elim' | 'story';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#f472b6]/[0.2] shadow-[inset_0_-0.14em_0_rgba(244,114,182,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const ONE = 'One solution', NONE = 'No solution', MANY = 'Infinitely many';
const Gr = ({ s, label = false }: { s: Sys; label?: boolean }) => <span className="inline-block w-[270px] max-w-full"><SGraph s={s} label={label} id={`q${s.m1}${s.b1}${s.m2}${s.b2}`} /></span>;
const Cards = ({ s }: { s: Sys }) => <span className="inline-flex flex-col gap-2 min-w-[12rem]"><SysCard label="LINE 1" c="a" small>{eqText(s.m1, s.b1)}</SysCard><SysCard label="LINE 2" c="b" small>{eq2Text(s)}</SysCard></span>;
const W = ({ children }: { children: ReactNode }) => <span className="text-[1.2rem] font-bold italic text-zinc-100" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{children}</span>;
const L1 = ({ children }: { children: ReactNode }) => <b style={{ color: SY_A }}>{children}</b>;
const L2 = ({ children }: { children: ReactNode }) => <b style={{ color: SY_B }}>{children}</b>;
const kindOf = (r: Rng): Sys['kind'] => { const v = r.int(0, 2); return v === 0 ? 'one' : v === 1 ? 'none' : 'many'; };
const word = (k: Sys['kind']) => (k === 'one' ? ONE : k === 'none' ? NONE : MANY);

export function makeSy(kind: SyKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const big = lv >= 3;
  switch (kind) {
    case 'read': {
      const s = makeSys(r, 'one', big), askX = r.int(0, 1) === 1;
      return { kind, ask: <><Hl>The lines cross at one point. What is its {askX ? 'x' : 'y'}?</Hl></>, pic: <Gr s={s} />,
        ans: { t: 'num', v: askX ? s.x : s.y }, answer: `(${n(s.x)}, ${n(s.y)})`,
        steps: [{ text: <>Find where the gold and teal lines meet: ({n(s.x)}, {n(s.y)}). {askX ? 'x' : 'y'} = <Ok>{n(askX ? s.x : s.y)}</Ok>.</>, pic: <Gr s={s} label /> }] };
    }
    case 'check': {
      const s = makeSys(r, 'one', big), yes = r.int(0, 1) === 1, px = s.x, py = yes ? s.y : s.y + r.pick([-2, -1, 1, 2]);
      const ok1 = py === s.m1 * px + s.b1, ok2 = py === s.m2 * px + s.b2;
      return { kind, ask: <>Is <b>({n(px)}, {n(py)})</b> a solution of this system? <Hl>Yes or no?</Hl></>, pic: <Cards s={s} />,
        ans: { t: 'choice', v: yes ? 'Yes' : 'No', opts: ['Yes', 'No'] }, answer: yes ? 'it makes both true' : 'it is not on both lines',
        steps: [{ text: <>Put x = {n(px)} in both: line 1 gives y = {n(s.m1 * px + s.b1)}{ok1 ? ' ✓' : ' ✗'}, line 2 gives y = {n(s.m2 * px + s.b2)}{ok2 ? ' ✓' : ' ✗'}. {yes ? <Ok>Yes</Ok> : <><Ok>No</Ok>: it must work in both.</>}</>, pic: <Cards s={s} /> }] };
    }
    case 'count': {
      const s = makeSys(r, kindOf(r), big);
      return { kind, ask: <><Hl>How many solutions does this system have?</Hl></>, pic: <Gr s={s} />,
        ans: { t: 'choice', v: word(s.kind), opts: [ONE, NONE, MANY] }, answer: word(s.kind),
        steps: [{ text: s.kind === 'one' ? <>The lines cross at one point: <Ok>{ONE}</Ok>.</> : s.kind === 'none' ? <>The lines are parallel, they never meet: <Ok>{NONE}</Ok>.</> : <>The lines lie on top of each other: <Ok>{MANY}</Ok>.</>, pic: <Gr s={s} label /> }] };
    }
    case 'countEq': {
      const s = makeSys(r, kindOf(r), big);
      return { kind, ask: <><Hl>Without drawing: how many solutions?</Hl></>, pic: <Cards s={s} />,
        ans: { t: 'choice', v: word(s.kind), opts: [ONE, NONE, MANY] }, answer: word(s.kind),
        steps: [{ text: s.kind === 'one' ? <>The slopes are different ({n(s.m1)} and {n(s.m2)}): the lines cross once. <Ok>{ONE}</Ok>.</> : s.kind === 'none' ? <>The same slope, {n(s.m1)}, but different starts ({n(s.b1)} and {n(s.b2)}): parallel. <Ok>{NONE}</Ok>.</> : <>Divide the second by {s.k}: it is the first equation again. <Ok>{MANY}</Ok>.</>, pic: <Cards s={s} /> }] };
    }
    case 'substX':
    case 'substY': {
      const s = makeSys(r, 'one', big), askX = kind === 'substX';
      return { kind, ask: <><Hl>Solve by substitution. What is {askX ? 'x' : 'y'}?</Hl></>, pic: <Cards s={s} />,
        ans: { t: 'num', v: askX ? s.x : s.y }, answer: `x = ${n(s.x)}, y = ${n(s.y)}`,
        steps: [
          { text: <>Both equal y, so <W>{co(s.m1)}x{tail(s.b1)} = {co(s.m2)}x{tail(s.b2)}</W>.</>, pic: <Cards s={s} /> },
          { text: <>{co(s.m1 - s.m2)}x = {n(s.b2 - s.b1)}, so x = {askX ? <Ok>{n(s.x)}</Ok> : n(s.x)}{askX ? '.' : <>; then y = {n(s.m1)}·{n(s.x)}{tail(s.b1)} = <Ok>{n(s.y)}</Ok>.</>}</>, pic: <W>({n(s.x)}, {n(s.y)})</W> },
        ], answerStep: 1 };
    }
    case 'elim': {
      const x = r.int(2, big ? 12 : 8), y = r.int(1, x - 1), sum = x + y, dif = x - y, askX = r.int(0, 1) === 1;
      const pic = <span className="inline-flex flex-col gap-2 min-w-[11rem]"><SysCard label="" c="a" small>x + y = {sum}</SysCard><SysCard label="" c="b" small>x − y = {dif}</SysCard></span>;
      return { kind, ask: <><Hl>Solve by elimination. What is {askX ? 'x' : 'y'}?</Hl></>, pic,
        ans: { t: 'num', v: askX ? x : y }, answer: `x = ${x}, y = ${y}`,
        steps: [
          { text: <>Add the two equations: the y’s cancel. 2x = {sum + dif}, so x = {askX ? <Ok>{x}</Ok> : x}.</>, pic },
          { text: <>{askX ? <>Check: {x} + y = {sum} gives y = {y}.</> : <>Then {x} + y = {sum}: y = <Ok>{y}</Ok>.</>}</>, pic: <W>({x}, {y})</W> },
        ], answerStep: askX ? 0 : 1 };
    }
    case 'story': {
      let a = 0, b = 0, ma = 0, mb = 0, m = 0;
      for (;;) { m = r.int(2, big ? 9 : 6); ma = r.int(2, 6); mb = ma + r.int(1, 4); a = r.int(10, 40); b = a - (mb - ma) * m; if (b >= 0) break; }
      const st = r.pick([['Gym A', 'Gym B', 'a sign-up fee', 'month', 'months'], ['Plan A', 'Plan B', 'a start fee', 'week', 'weeks']] as const);
      return { kind, ask: <>{st[0]}: <L1>${a}</L1> {st[2]} and <L1>${ma}</L1> a {st[3]}. {st[1]}: <L2>${b}</L2> {st[2]} and <L2>${mb}</L2> a {st[3]}. <Hl>After how many {st[4]} do they cost the same?</Hl></>,
        pic: <span className="inline-flex flex-col gap-2 min-w-[12rem]"><SysCard label={st[0].toUpperCase()} c="a" small>y = {ma}x{tail(a)}</SysCard><SysCard label={st[1].toUpperCase()} c="b" small>y = {mb}x{tail(b)}</SysCard></span>,
        ans: { t: 'num', v: m }, answer: `${ma}x + ${a} = ${mb}x + ${b}, x = ${m}`,
        steps: [{ text: <>{ma}x + {a} = {mb}x + {b}: {mb - ma}x = {a - b}, x = <Ok>{m}</Ok> {st[4]}. Then both cost ${ma * m + a}.</>, pic: <W>{ma}x + {a} = {mb}x + {b}</W> }] };
    }
  }
}

export const SY_LEVELS: { id: string; label: string; color: string; kinds: SyKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['read', 'check', 'count'], lv: 0, what: 'read the crossing, check a point, how many' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['read', 'count', 'substX', 'check'], lv: 1, what: 'substitution, how many from the graph' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['substX', 'substY', 'countEq', 'elim'], lv: 2, what: 'substitution, elimination, how many from the equations' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['story', 'elim', 'substY', 'countEq'], lv: 3, what: 'everything, with stories and negative solutions' },
];
