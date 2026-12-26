"use client";

// (it. 946, Julian — mock-up "Equations board", 570a6b3d) Equations, grade 8 (8.EE.7): ax + b = c on a balance: level; b off the left
// (it tips), b off the right (level again); the right shared into a groups; one box: x; the check.
// (it. 1030, Julian: "bigger, the explanation sliding under the figure") on the shared shell: the four equations on tabs, a big
// balance, the working beside it (under it, held upright); at rest the child solves it with one big button, step by step
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook, type StoryKit } from './boardShell';
import { BigKey } from './bigKey';
import { Balance, EQS, EQ_N, EQ_OK, EQ_X, EqText } from './eqGeo';

export const decodeEq = (v: number): [number, number, number] => EQS[Math.abs(Math.round(v)) % EQS.length];
const COL = ['#a78bfa', '#38bdf8', '#f2b84b', '#f472b6'];
const TABS = EQS.map(([a, b, c], i) => [`${a}x + ${b} = ${c}`, COL[i]] as const);
const mem = shellMem();
let last = -1;
const nw = (x: ReactNode) => <span className="whitespace-nowrap">{x}</span>;
const Eq = () => <span data-wand-op className="text-slate-400 mx-[0.25em]">=</span>;
const X = ({ k }: { k?: number }) => <><span style={{ color: EQ_N }}>{k}</span><i style={{ color: EQ_X, fontFamily: 'Georgia, serif' }}>x</i></>;

export function eqLines(a: number, b: number, c: number): ShLine[] {
  const x = (c - b) / a;
  return [
    { head: 'Equation', c: '#c4b5fd', l: 'both sides weigh the same' },
    { id: 'q', l: nw(<><X k={a} /> + {b}<Eq />{c}</>) },
    { id: 'm', k: `−${b} on both sides`, kc: '#fca5a5', l: nw(<><X k={a} /> + {b} − {b}<Eq />{c} − {b}</>) },
    { id: 'm2', l: nw(<><X k={a} /><Eq />{c - b}</>) },
    { id: 'd', k: `÷ ${a} on both sides`, kc: '#fca5a5', l: nw(<><X k={a} /> ÷ {a}<Eq />{c - b} ÷ {a}</>) },
    { id: 'x', big: true, answer: true, l: nw(<><X /><Eq /><span data-wand-result style={{ color: '#fde68a' }}>{x}</span></>) },
    { id: 'c', k: 'Check', kc: '#86efac', l: nw(<>{a} · {x} + {b}<Eq />{a * x + b} <b className="text-[#86efac]">✓</b></>) },
  ];
}

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
async function eqStory(a: number, b: number, c: number, { say, tell, put, next, line }: StoryKit): Promise<boolean | void> {
  const x = (c - b) / a;
  await tell(`An equation is a balance. On the left, ${a} boxes and ${b} little weights. On the right, ${c} little weights.`, [['balance', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell('It is level: both sides weigh the same. How much does one box, x, weigh?', [], { fig: true });
  if (!(await next())) return false;
  await tell(`First, we want the boxes alone. Take ${b} weights off the left. Now it tips!`, [['Take', all(put('rm', 1), put('tilt', 1))]], { fig: true });
  if (!(await next())) return false;
  await tell(`So take ${b} off the right too. The same on both sides: level again.`, [['take', all(put('rm', 2), put('tilt', 0))], ['both', line('m')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Now ${a} boxes weigh ${c - b}: ${a}x = ${c - b}.`, [['boxes', all(put('eq', 1), line('m2'))]]);
  if (!(await next())) return false;
  await tell(`Share both sides into ${a} equal groups: divide by ${a}.`, [['Share', put('grp', 1)], ['divide', line('d')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Keep one group. One box weighs ${x}, so x = ${x}.`, [['Keep', put('one', 1)], ['so', all(put('eq', 2), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Check it: ${a} · ${x} + ${b} = ${a * x + b}. Right!`, [['Check', line('c')]]);
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. Whatever you do to one side, do it to the other side too.`, true);
}

export default function EquationsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const v = Math.abs(Math.round(numberValue(num1))) % EQS.length, run2 = !!run;
  const [tab, setTab] = useState(() => { if (last !== v) { last = v; mem.tab = v; } return mem.tab; });
  const [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0));
  const [a, b, c] = EQS[tab], x = (c - b) / a, lines = eqLines(a, b, c), numRef = useRef<HTMLDivElement>(null);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => eqStory(a, b, c, k) });
  // at rest: 0 the equation, 1 b off the left (tipped), 2 off both, 3 shared, 4 one box
  const [st, setSt] = useState(0), wait = useRef(0);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  const go = () => { window.clearTimeout(wait.current); if (st === 0) { setSt(1); wait.current = window.setTimeout(() => setSt(2), 1100); } else setSt(st >= 4 ? 0 : st === 1 ? 2 : st + 1); };
  const pick = (t: number) => { if (t === tab) return; window.clearTimeout(wait.current); mem.tab = t; setTab(t); setSt(0); setEnter(n => n + 1); };
  const S = run2 ? { rm: p.rm ?? 0, tilt: p.tilt ?? 0, grp: !!p.grp, one: !!p.one, eq: p.eq ?? 0 } : { rm: Math.min(2, st), tilt: st === 1 ? 1 : 0, grp: st >= 3, one: st >= 4, eq: st < 2 ? 0 : st < 4 ? 1 : 2 };
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const near = w < 480 * rk, eh = low ? 30 : phone ? 44 : 60 * rk, k = Math.min(w / (near ? 460 : 640), (h - eh) / 296);
    return (
      <div className="w-full h-full flex flex-col items-center justify-center overflow-clip">
        <div className="shrink-0 grid place-items-center [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '1.2rem' : phone ? '1.8rem' : '2.5rem', lineHeight: 1 }}>
          {S.eq === 0 ? <EqText a={a} b={b} c={c} /> : S.eq === 1 ? <EqText a={a} b={0} c={c - b} /> : <EqText a={1} b={0} c={x} />}
        </div>
        <Balance a={a} b={b} c={c} rm={S.rm} tilt={S.tilt} grp={S.grp} one={S.one} scale={k} near={near} />
      </div>
    );
  };
  const label = st < 2 ? `Take ${b} off both sides` : st === 2 ? `Share into ${a} groups` : st === 3 ? 'Keep one group' : 'Start again';
  const ctrls = ({ small }: ShellLook) => (
    <div className={`w-full flex flex-col items-center pt-1 ${small ? 'gap-3' : 'gap-2'}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="w-full flex justify-center"><BigKey c={st >= 4 ? EQ_N : st >= 2 ? EQ_OK : EQ_X} icon={st < 2 ? 'minus' : st === 2 ? 'share' : st === 3 ? 'box' : 'again'} small={small} onClick={go}>{label}</BigKey></div>
      <p className={`text-center text-slate-400 font-semibold ${small ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>{st >= 4 ? `One box weighs ${x}: x = ${x}.` : st === 3 ? `${a} equal groups on each side.` : 'Solve it yourself: one step at a time.'}</p>
    </div>
  );
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.62, phone: 0.76, low: 200 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
