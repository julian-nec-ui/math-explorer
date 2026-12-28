"use client";

// (it. 943, Julian — mock-up "Pythagoras board", 19b5b3da) Pythagoras, grade 8 (8.G.6–8): the triangle, its legs and hypotenuse; a
// square on each leg filled with little squares (a², b²); the square on the hypotenuse; the little squares fly into it and
// fill it exactly; c² and c = √c²; a² + b² = c².
// (it. 1030) on the shared shell: the four triangles on tabs, a big figure, the working beside it (under it, held upright); at rest
// a big button sends the little squares into c² and back
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook, type StoryKit } from './boardShell';
import { YOURS, useAsks, useYours } from '../../draw/asked';
import { BigKey } from './bigKey';
import { PY_A, PY_B, PY_C, PyFigure, Rad, TRIPLES } from './pyGeo';
import { nw } from '../../math/nowrap';
import { all } from '../../explorer/wordCues';

const COL = ['#f87171', '#f2b84b', '#38bdf8', '#a78bfa'];
const TABS = TRIPLES.map(([a, b], i) => [`${a} · ${b} · ${Math.round(Math.hypot(a, b))}`, COL[i]] as const);
const mem = shellMem();
let last = -1;
const A = ({ children }: { children: ReactNode }) => <span style={{ color: PY_A }}>{children}</span>;
const B = ({ children }: { children: ReactNode }) => <span style={{ color: PY_B }}>{children}</span>;
const C = ({ children }: { children: ReactNode }) => <span style={{ color: PY_C }}>{children}</span>;
const Eq = () => <span data-wand-op className="text-slate-400 mx-[0.25em]">=</span>;

// c, and c²: whole, or c rounded (the hand's own legs)
const sidesOf = (a: number, b: number) => { const h = Math.hypot(a, b), whole = Number.isInteger(h); return { c: whole ? h : Math.round(h * 100) / 100, cc: a * a + b * b, whole, is: whole ? '=' : '≈' }; };
export function pyLines(a: number, b: number): ShLine[] {
  const { c, cc, whole } = sidesOf(a, b);
  return [
    { head: 'Right triangle', c: '#fda4af', l: 'one corner is 90°' },
    { id: 'legs', k: 'Legs', kc: '#fde68a', l: nw(<><A>a</A><Eq />{a}, <B>b</B><Eq />{b}</>) },
    { id: 'a2', k: 'Square on a', kc: PY_A, l: nw(<><A>a²</A><Eq />{a} · {a}<Eq /><A>{a * a}</A></>) },
    { id: 'b2', k: 'Square on b', kc: PY_B, l: nw(<><B>b²</B><Eq />{b} · {b}<Eq /><B>{b * b}</B></>) },
    { id: 'sum', k: 'Together', kc: PY_C, l: nw(<><A>{a * a}</A> + <B>{b * b}</B><Eq /><C><span data-wand-result>{cc}</span></C></>) },
    { id: 'py', big: true, l: nw(<><A>a²</A> + <B>b²</B><Eq /><C>c²</C></>) },
    { id: 'c2', k: 'So', l: nw(<><C>c²</C><Eq />{cc}</>) },
    { id: 'c', k: 'Hypotenuse', kc: PY_C, answer: true, l: nw(<><C>c</C><Eq /><Rad>{cc}</Rad>{whole ? <Eq /> : <span data-wand-op className="text-slate-400 mx-[0.25em]">≈</span>}<span data-wand-result><C><b>{c}</b></C></span></>) },
  ];
}

async function pyStory(a: number, b: number, { say, tell, put, next, line }: StoryKit): Promise<boolean | void> {
  const { c, cc, whole } = sidesOf(a, b), s = (n: number) => put('s', n);
  await tell('This is a right triangle: one corner is a right angle, 90 degrees.', [['triangle', s(1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`The two short sides are the legs: a is ${a} and b is ${b}.`, [['legs', all(s(2), line('legs'))]], { fig: true });
  if (!(await next())) return false;
  await tell('The long side, across from the right angle, is the hypotenuse, c. How long is it?', [], { fig: true });
  if (!(await next())) return false;
  await tell(`Build a square on the leg a. It has ${a} · ${a} = ${a * a} little squares.`, [['square', s(3)], ['has', line('a2')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Build a square on the leg b. It has ${b} · ${b} = ${b * b} little squares.`, [['square', s(4)], ['has', line('b2')]], { fig: true });
  if (!(await next())) return false;
  await tell('Now build a square on the hypotenuse, c. It is still empty.', [['square', s(5)]], { fig: true });
  if (!(await next())) return false;
  if (whole) await tell('Move all the little squares into it, from a and from b. Watch: they fill it exactly!', [['Move', s(6)]], { fig: true });
  else await tell('Pour all the little squares into it, from a and from b, cut where they have to be. They fill it exactly!', [['Pour', s(6)]], { fig: true });
  if (!(await next(1200))) return false;
  await tell(`${a * a} + ${b * b} = ${cc}.`, [[String(a * a), line('sum')]]);
  if (!(await next())) return false;
  await tell('In every right triangle: a² + b² = c². This is the theorem of Pythagoras.', [['every', line('py')]]);
  if (!(await next())) return false;
  await tell(`So c² = ${cc}. Which number, times itself, is ${cc}? The square root of ${cc}: ${whole ? '' : 'about '}${c}.`, [['c²', line('c2')], ['root', all(s(7), line('c'))]]);
  if (!(await next(900))) return false;
  await say(`Done! The legs are ${a} and ${b}, and the hypotenuse is ${whole ? '' : 'about '}${c}.`, true);
}

export default function PythagorasBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const v = Math.abs(Math.round(numberValue(num1))) % TRIPLES.length, run2 = !!run, own = useYours<{ a: number; b: number }>('pythagoras', mem, TRIPLES.length);
  const [tab0, setTab] = useState(() => { if (last !== v) { last = v; mem.tab = v; } return mem.tab; }), tab = tab0 >= TRIPLES.length && !own ? v : tab0, mine = own && tab === TRIPLES.length;
  const [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [inC, setInC] = useState(() => run2 || !mem.seen);
  const [a, b] = mine ? [own.a, own.b] : TRIPLES[tab], { c, cc, whole, is } = sidesOf(a, b), lines = pyLines(a, b);
  const numRef = useRef<HTMLDivElement>(null);
  useAsks('pythagoras', mine ? { a: TRIPLES[v][0], b: TRIPLES[v][1] } : { a, b });
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => pyStory(a, b, k) });
  // a triangle comes in with its squares on the legs; then they fly into c²
  useEffect(() => { if (run || !enter) return; setInC(false); const t = window.setTimeout(() => setInC(true), 1300); return () => window.clearTimeout(t); }, [enter, run]);
  const pick = (t: number) => { if (t === tab) return; mem.tab = t; setTab(t); setEnter(n => n + 1); };
  const figure = (w: number, h: number) => {
    const k = (a + 2 * b + 3.2) / (2 * a + b + 3.2);
    return <div className="w-full h-full grid place-items-center overflow-clip"><div style={{ width: Math.min(w, h * k) }}><PyFigure key={tab} a={a} b={b} stage={run2 ? p.s ?? 0 : inC ? 7 : 5} id="pyb" pour={!whole} /></div></div>;
  };
  const ctrls = ({ small }: ShellLook) => (
    <div className={`w-full flex flex-col items-center pt-1 ${small ? 'gap-3' : 'gap-2'}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="w-full flex justify-center"><BigKey c={inC ? PY_A : PY_C} icon={inC ? 'again' : 'move'} small={small} onClick={() => setInC(x => !x)}>{inC ? 'Put the squares back' : 'Move the squares into c²'}</BigKey></div>
      <p className={`text-center text-slate-400 font-semibold ${small ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>{inC ? (whole ? `${cc} little squares fill c² exactly.` : `c² has ${cc}, so c ${is} ${c}.`) : `${a * a} on a, ${b * b} on b: will they fill c²?`}</p>
    </div>
  );
  return <BoardShell mem={mem} tabs={own ? [...TABS, YOURS] : TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.85, phone: 0.95, low: 226 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
