"use client";

// (it. 704, Julian) Slope & Lines' questions, of every kind the lessons teach — for Show me (worked examples), Try it
// and the test (probTry's ProbAsk / ProbTry / ProbTest, `make = makeLine`). Each: its question (what is asked lit),
// its picture, its answer (a number, a fraction for a fraction slope, or Yes / No, A / B), and its worked steps.
import { type ReactElement, type ReactNode } from 'react';
import { Frac } from '../pics/lessonPics';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { Bb, Eq, LC, LineGraph, Mb, Rb, XYTable, Xv, Yv } from '../pics/linePics';

export type LineKind = 'point' | 'b' | 'm' | 'draw' | 'steep' | 'origin' | 'table' | 'taxi' | 'onLine' | 'frac' | 'yAt' | 'two' | 'flat' | 'neg';
// what is asked, lit as with a highlighter (in the tab's violet)
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#a78bfa]/[0.22] shadow-[inset_0_-0.14em_0_rgba(167,139,250,0.8)] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: LC.chk }}>{children}</b>;
const Pr = ({ x, y, c = LC.pt }: { x: number; y: number; c?: string }) => <b style={{ color: c }}>({x}, {y})</b>;
const Row = ({ children }: { children: ReactNode }) => <span className="flex flex-wrap items-center justify-center gap-3 text-[1.35rem] font-black text-zinc-100">{children}</span>;
const Stack = ({ children }: { children: ReactNode }) => <span className="flex flex-col items-center gap-3">{children}</span>;
// the y-axis's end: a round number a little above the biggest y shown
const top = (y: number) => { const s = y <= 12 ? 2 : y <= 30 ? 4 : 10; return Math.max(8, Math.ceil((y + 1) / s) * s); };

export function makeLine(kind: LineKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const big = lv >= 2;
  switch (kind) {
    case 'point': {
      const x = r.int(1, 7), y = r.int(1, 9), askY = r.int(0, 1) === 1;
      return { kind, ask: <>Look at the point. <Hl>What is its {askY ? <Yv /> : <Xv />}?</Hl></>,
        pic: <LineGraph xMax={8} yMax={10} pts={[{ x, y, c: LC.chk }]} />,
        ans: { t: 'num', v: askY ? y : x }, answer: `the point (${x}, ${y}): ${askY ? 'y' : 'x'} = ${askY ? y : x}`,
        steps: [
          { text: <>Down from the point to the x-axis: <Xv /> = <Ok>{x}</Ok>.</>, pic: <LineGraph xMax={8} yMax={10} pts={[{ x, y, c: LC.chk }]} guides={[{ x, y: 0, c: LC.run }]} /> },
          { text: <>Across to the y-axis: <Yv /> = <Ok>{y}</Ok>. The point is <Pr x={x} y={y} c={LC.chk} />, so its {askY ? 'y' : 'x'} is <Ok>{askY ? y : x}</Ok>.</>, pic: <LineGraph xMax={8} yMax={10} guides={[{ x, y }]} pts={[{ x, y, c: LC.chk, label: `(${x}, ${y})` }]} /> },
        ] };
    }
    case 'b': {
      const m = r.int(1, big ? 4 : 3), b = r.int(2, big ? 12 : 8), yM = top(b + m * 4);
      return { kind, ask: <>Where does the line cross the y-axis? <Hl>What is <Bb>b</Bb>?</Hl></>,
        pic: <LineGraph xMax={6} yMax={yM} lines={[{ m, b }]} />,
        ans: { t: 'num', v: b }, answer: `b = ${b}`,
        steps: [{ text: <>The line crosses the y-axis at <Bb>{b}</Bb>, where <Xv /> is 0: <Bb>b = {b}</Bb>.</>, pic: <LineGraph xMax={6} yMax={yM} lines={[{ m, b }]} bMark={{ b }} /> }] };
    }
    case 'm': {
      const m = r.int(2, big ? 5 : 3), b = r.int(1, 6), x1 = 1, x2 = 2, yM = top(b + m * 4);
      return { kind, ask: <>Two points on the line. <Hl>What is <Mb>m</Mb>, the slope?</Hl></>,
        pic: <LineGraph xMax={6} yMax={yM} lines={[{ m, b }]} pts={[{ x: x1, y: b + m, c: LC.p1, label: `(1, ${b + m})` }, { x: x2, y: b + 2 * m, c: LC.p2, label: `(2, ${b + 2 * m})` }]} />,
        ans: { t: 'num', v: m }, answer: `m = ${m}`,
        steps: [
          { text: <>From the first point to the second: <Rb>1 to the right</Rb> (the run), <Mb>{m} up</Mb> (the rise).</>, pic: <LineGraph xMax={6} yMax={yM} lines={[{ m, b }]} tri={{ x1, x2, m, b }} /> },
          { text: <><Mb>m</Mb> = rise ÷ run = {m} ÷ 1 = <Mb>{m}</Mb>.</>, pic: <Row><Frac n={m} d={1} c={LC.m} /> = <Mb>{m}</Mb></Row> },
        ] };
    }
    case 'draw': {
      const m = r.int(2, big ? 5 : 4), b = r.int(1, 5), n = r.int(2, 3), y = b + m * n, yM = top(b + m * 4);
      return { kind, ask: <>Draw <Eq m={m} b={b} /> in steps. <Hl>After {n} steps, at <Xv /> = {n}, what is <Yv />?</Hl></>,
        pic: <LineGraph xMax={5} yMax={yM} bMark={{ b }} />,
        ans: { t: 'num', v: y }, answer: `y = ${m}x + ${b}: at x = ${n}, y = ${y}`,
        steps: [
          { text: <>Start at <Bb>b = {b}</Bb>. Then {n} times: <Rb>1 right</Rb>, <Mb>{m} up</Mb>.</>, pic: <LineGraph xMax={5} yMax={yM} bMark={{ b }} stairs={{ m, b, n }} /> },
          { text: <>{b} + {Array.from({ length: n }, () => m).join(' + ')} = <Ok>{y}</Ok>: the point <Pr x={n} y={y} c={LC.chk} />.</>, pic: <LineGraph xMax={5} yMax={yM} bMark={{ b }} stairs={{ m, b, n, step: 0.4 }} pts={[{ x: n, y, c: LC.chk, label: `(${n}, ${y})`, delay: 0.9 }]} /> },
        ] };
    }
    case 'steep': {
      const b = r.int(1, 4), a = r.int(1, 2), c = a + r.int(1, 2), first = r.int(0, 1) === 1;
      const mA = first ? c : a, mB = first ? a : c;
      return { kind, ask: <>Two lines from the same start. <Hl>Which one is steeper?</Hl></>,
        pic: <LineGraph xMax={8} yMax={top(b + c * 5)} lines={[{ m: mA, b, c: LC.p1, label: 'A' }, { m: mB, b, c: LC.p2, label: 'B' }]} />,
        ans: { t: 'choice', v: mA > mB ? 'A' : 'B', opts: ['A', 'B'] }, answer: `${mA > mB ? 'A' : 'B'} (m = ${Math.max(mA, mB)}, the other m = ${Math.min(mA, mB)})`,
        steps: [{ text: <>Line A goes <Mb>{mA} up</Mb> for each step, line B <Mb>{mB} up</Mb>. The bigger <Mb>m</Mb> climbs faster: <Ok>{mA > mB ? 'A' : 'B'}</Ok> is steeper.</>, pic: <LineGraph xMax={8} yMax={top(b + c * 5)} lines={[{ m: mA, b, c: LC.p1, label: `A: m = ${mA}` }, { m: mB, b, c: LC.p2, label: `B: m = ${mB}` }]} /> }] };
    }
    case 'origin': {
      const m = r.int(2, big ? 6 : 4), k = r.int(3, 6);
      return { kind, ask: <>1 ticket costs <Mb>{m} dollars</Mb>. <Hl>How much do {k} tickets cost?</Hl></>,
        pic: <LineGraph xMax={8} yMax={top(m * 7)} xLabel="tickets" yLabel="$" lines={[{ m, b: 0 }]} />,
        ans: { t: 'num', v: m * k }, answer: `${k} × ${m} = ${m * k} dollars`,
        steps: [
          { text: <>No tickets, no cost: the line starts at 0. The cost is <Eq m={m} b={0} />.</>, pic: <Eq m={m} b={0} big /> },
          { text: <>{k} tickets: <Yv /> = {m} × {k} = <Ok>{m * k}</Ok> dollars.</>, pic: <LineGraph xMax={8} yMax={top(m * 7)} xLabel="tickets" yLabel="$" lines={[{ m, b: 0 }]} guides={[{ x: k, y: m * k }]} pts={[{ x: k, y: m * k, c: LC.chk, label: `(${k}, ${m * k})`, delay: 0.5 }]} /> },
        ] };
    }
    case 'table': {
      const m = r.int(2, big ? 6 : 4), b = r.int(1, 8), rows: [number, number][] = [0, 1, 2, 3].map(x => [x, b + m * x]), askB = lv >= 2 && r.int(0, 1) === 1;
      return { kind, ask: <>A table of <Xv /> and <Yv />. <Hl>What is {askB ? <Bb>b</Bb> : <Mb>m</Mb>}?</Hl></>,
        pic: <XYTable rows={rows} />,
        ans: { t: 'num', v: askB ? b : m }, answer: `${askB ? `b = ${b}` : `m = ${m}`} (y = ${m}x + ${b})`,
        steps: [
          { text: <>Each time <Xv /> grows by 1, <Yv /> grows by <Mb>{m}</Mb>: <Mb>m = {m}</Mb>.</>, pic: <XYTable rows={rows} diff /> },
          { text: <>At <Xv /> = 0, <Yv /> is <Bb>{b}</Bb>: <Bb>b = {b}</Bb>. The line is <Eq m={m} b={b} />.</>, pic: <Stack><XYTable rows={rows} hi={[0]} /><Eq m={m} b={b} /></Stack> },
        ], answerStep: askB ? 1 : 0 };
    }
    case 'taxi': {
      const b = r.int(2, 5), m = r.int(1, 3), k = r.int(3, 8), y = b + m * k;
      return { kind, ask: <>A taxi: <Bb>{b} dollars</Bb> to get in, then <Mb>{m} dollar{m > 1 ? 's' : ''}</Mb> a mile. <Hl>How much for {k} miles?</Hl></>,
        pic: <Eq m={m} b={b} big />,
        ans: { t: 'num', v: y }, answer: `${m} × ${k} + ${b} = ${y} dollars`,
        steps: [
          { text: <>The cost is <Eq m={m} b={b} />, <Xv /> the miles: <Yv /> = {m} × {k} + {b} = <Ok>{y}</Ok> dollars.</>, pic: <LineGraph xMax={10} yMax={top(b + m * 10)} xLabel="miles" yLabel="$" lines={[{ m, b }]} bMark={{ b }} guides={[{ x: k, y, delay: 0.4 }]} pts={[{ x: k, y, c: LC.chk, label: `(${k}, ${y})`, delay: 0.8 }]} /> },
        ] };
    }
    case 'onLine': {
      const m = r.int(1, 3), b = r.int(1, 6), x = r.int(1, 4), yes = r.int(0, 1) === 1, y = b + m * x + (yes ? 0 : r.pick([-2, -1, 1, 2, 3])), yy = b + m * x;
      return { kind, ask: <>Is the point <Pr x={x} y={y} c={LC.p1} /> on <Eq m={m} b={b} />? <Hl>Yes or no?</Hl></>,
        pic: <Eq m={m} b={b} big />,
        ans: { t: 'choice', v: yes ? 'Yes' : 'No', opts: ['Yes', 'No'] }, answer: `${yes ? 'Yes' : 'No'}: at x = ${x}, y = ${yy}`,
        steps: [{ text: <>Put <Xv /> = {x} in: {m} × {x} + {b} = <Ok>{yy}</Ok>. {yes ? <>The point&apos;s <Yv /> is {y} too: <b style={{ color: LC.p1 }}>yes</b>.</> : <>The point&apos;s <Yv /> is {y}, not {yy}: <b style={{ color: LC.neg }}>no</b>.</>}</>,
          pic: <LineGraph xMax={6} yMax={top(Math.max(y, yy) + 4)} lines={[{ m, b }]} pts={[{ x, y, c: yes ? LC.p1 : LC.neg, label: `(${x}, ${y}) ${yes ? '✓' : '✗'}`, delay: 0.5 }]} /> }] };
    }
    case 'frac': {
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 2]] as const), b = r.int(1, 4), x1 = q, x2 = 2 * q, y1 = b + p, y2 = b + 2 * p;
      return { kind, ask: <>Two points on the line. <Hl>What is <Mb>m</Mb>?</Hl> (a fraction)</>,
        pic: <LineGraph xMax={8} yMax={top(b + (p / q) * 8)} lines={[{ m: p / q, b }]} pts={[{ x: x1, y: y1, c: LC.p1, label: `(${x1}, ${y1})` }, { x: x2, y: y2, c: LC.p2, label: `(${x2}, ${y2})` }]} />,
        ans: { t: 'frac', n: p, d: q }, answer: `m = ${p}/${q}`,
        steps: [{ text: <>From one point to the other: <Rb>run = {q}</Rb>, <Mb>rise = {p}</Mb>. <Mb>m</Mb> = {p} ÷ {q} = <Mb>{`${p}/${q}`}</Mb>.</>, pic: <Stack><LineGraph xMax={8} yMax={top(b + (p / q) * 8)} lines={[{ m: p / q, b }]} tri={{ x1, x2, m: p / q, b }} /><Row><Frac n={p} d={q} c={LC.m} /></Row></Stack> }] };
    }
    case 'yAt': {
      const m = r.int(2, big ? 6 : 4), b = r.int(1, 9), x = r.int(3, big ? 12 : 9), y = m * x + b;
      return { kind, ask: <>The line is <Eq m={m} b={b} />. <Hl>What is <Yv /> when <Xv /> = {x}?</Hl></>,
        pic: <Eq m={m} b={b} big />,
        ans: { t: 'num', v: y }, answer: `${m} × ${x} + ${b} = ${y}`,
        steps: [{ text: <>Put {x} in place of <Xv />: <Yv /> = {m} × {x} + {b} = {m * x} + {b} = <Ok>{y}</Ok>.</>, pic: <Row><Yv /> = <Mb>{m}</Mb> × {x} + <Bb>{b}</Bb> = <Ok>{y}</Ok></Row> }] };
    }
    case 'two': {
      const m = r.int(2, big ? 6 : 4), b = r.int(1, 8), x1 = r.int(1, 3), x2 = x1 + r.int(2, 4), y1 = b + m * x1, y2 = b + m * x2;
      return { kind, ask: <>The points <Pr x={x1} y={y1} c={LC.p1} /> and <Pr x={x2} y={y2} c={LC.p2} /> are on a line. <Hl>What is its slope?</Hl></>,
        pic: <Row><Pr x={x1} y={y1} c={LC.p1} /><Pr x={x2} y={y2} c={LC.p2} /></Row>,
        ans: { t: 'num', v: m }, answer: `(${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${m}`,
        steps: [{ text: <><Mb>rise</Mb> = {y2} − {y1} = {y2 - y1}, <Rb>run</Rb> = {x2} − {x1} = {x2 - x1}. <Mb>m</Mb> = {y2 - y1} ÷ {x2 - x1} = <Mb>{m}</Mb>.</>, pic: <Row><Frac n={`${y2} − ${y1}`} d={`${x2} − ${x1}`} /> = <Frac n={y2 - y1} d={x2 - x1} c={LC.m} /> = <Mb>{m}</Mb></Row> }] };
    }
    case 'flat': {
      const b = r.int(2, 8), x = r.int(2, 7), askM = r.int(0, 1) === 1;
      return { kind, ask: <>A flat line. <Hl>{askM ? <>What is <Mb>m</Mb>?</> : <>What is <Yv /> when <Xv /> = {x}?</>}</Hl></>,
        pic: <LineGraph xMax={8} yMax={10} lines={[{ m: 0, b }]} />,
        ans: { t: 'num', v: askM ? 0 : b }, answer: askM ? 'm = 0 (a flat line)' : `y = ${b} for every x`,
        steps: [{ text: <>It doesn&apos;t climb: <Mb>m = 0</Mb>. Its equation is <Yv /> = <Bb>{b}</Bb>: for every <Xv />, <Yv /> is <Ok>{b}</Ok>.</>, pic: <LineGraph xMax={8} yMax={10} lines={[{ m: 0, b, label: `y = ${b}` }]} pts={[{ x, y: b, c: LC.chk, label: `(${x}, ${b})`, delay: 0.4 }]} /> }] };
    }
    case 'neg': {
      const m = r.pick([1, 2] as const), b = r.int(8, 12), x = r.int(1, Math.floor(b / m / 2) + 1), y = b - m * x;
      return { kind, ask: <>This line goes down: <Eq m={`−${m === 1 ? '' : m}`} b={b} />. <Hl>What is <Yv /> when <Xv /> = {x}?</Hl></>,
        pic: <LineGraph xMax={8} yMax={top(b)} lines={[{ m: -m, b, c: LC.neg }]} />,
        ans: { t: 'num', v: y }, answer: `−${m} × ${x} + ${b} = ${y}`,
        steps: [{ text: <><Yv /> = −{m} × {x} + {b} = {b} − {m * x} = <Ok>{y}</Ok>.</>, pic: <LineGraph xMax={8} yMax={top(b)} lines={[{ m: -m, b, c: LC.neg }]} guides={[{ x, y, delay: 0.3 }]} pts={[{ x, y, c: LC.chk, label: `(${x}, ${y})`, delay: 0.7 }]} /> }] };
    }
  }
}

export const LINE_LEVELS: { id: string; label: string; color: string; kinds: LineKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['point', 'b', 'm', 'draw'], lv: 0, what: 'points, b, m, drawing a line' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['m', 'b', 'table', 'origin', 'taxi', 'yAt'], lv: 1, what: 'tables, y = mx, a taxi, y for x' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['steep', 'onLine', 'frac', 'two', 'yAt'], lv: 2, what: 'steeper, on the line, fraction slopes, two points' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['frac', 'two', 'flat', 'neg', 'onLine', 'table', 'taxi'], lv: 3, what: 'everything, flat lines and lines going down' },
];
