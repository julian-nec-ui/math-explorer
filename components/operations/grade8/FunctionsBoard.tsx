"use client";

// (it. 945, Julian — mock-up "Functions board", 27d5769c) Functions, grade 8 (8.F.1–3): the machine and its rule; each x goes in (a
// gold ball), its f(x) comes out (a violet ball); the pairs become points; the line (linear) or the curve (nonlinear).
// (it. 1030, Julian: "the board bigger, the explanation sliding under the figure") on the shared shell: the four rules on tabs, the
// machine over a big graph, the working beside it (under it, held upright); at rest a slider sends any x through the machine
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook, type StoryKit } from './boardShell';
import { YOURS, useAsks, useYours } from '../../draw/asked';
import { Plate, TryBar } from './bigKey';
import { FGraph, FN_F, FN_X, FN_Y, FTable, Machine, RULES, RuleText, drawnRule, neg, putIn, type FnDrawn, type FnRule } from './fnGeo';
import { all } from '../../explorer/wordCues';

const COL = ['#38bdf8', '#f2b84b', '#f472b6', '#a78bfa'];
const TABS = RULES.map((r, i) => [r.t, COL[i]] as const);
const mem = shellMem();
let last = -1;
const Eq = () => <span data-wand-op className="text-slate-400 mx-[0.25em]">=</span>;
const serif = { fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic' as const };
const yText = (r: FnRule) => (r.m === 0 || r.b === 0 || (r.m === undefined && r.t !== 'x²') ? <>y<Eq /><RuleText r={r} name={false} /></> : r.m === undefined ? <>y<Eq /><i style={{ color: FN_X }}>x</i>²</>
  : <>y<Eq /><span style={{ color: '#fda4af' }}>{r.m === 1 ? '' : r.m === -1 ? '−' : neg(r.m)}</span><i style={{ color: FN_X }}>x</i> {r.b! < 0 ? '−' : '+'} <span style={{ color: FN_F }}>{Math.abs(r.b!)}</span></>);

export function fnLines(r: FnRule, small: boolean): ShLine[] {
  const lin = r.m !== undefined;
  return [
    { head: 'Function', c: '#5eead4', l: 'one number in, one number out' },
    ...r.xs.map((x, i) => ({ id: `x${i}`, l: <span className="whitespace-nowrap" style={serif}><span style={{ color: FN_F }}>f</span>(<span style={{ color: FN_X }}>{neg(x)}</span>)<Eq />{putIn(r, x)}<Eq /><b style={{ color: '#c4b5fd' }}>{neg(r.f(x))}</b></span> })),
    { id: 't', l: <FTable r={r} small={small} /> },
    { id: 'g', k: 'Graph', kc: '#5eead4', l: lin ? <>a straight line → <b className="text-[#86efac]">linear</b></> : <>a curve → <b className="text-[#fca5a5]">nonlinear</b></> },
    ...(lin ? [{ id: 'm', k: 'Slope', kc: '#fda4af', l: <span className="whitespace-nowrap">{neg(r.m!)}, it starts at <span style={{ color: FN_F }}>{neg(r.b!)}</span></span> }] : []),
    { id: 'e', big: true, answer: true, l: <span className="whitespace-nowrap" style={serif} data-wand-unit data-wand-result>{yText(r)}</span> },
  ];
}

async function fnStory(r: FnRule, { say, tell, dr, put, next, line }: StoryKit): Promise<boolean | void> {
  const lin = r.m !== undefined;
  await tell(`A function is a machine with a rule: ${r.t}. One number goes in, one number comes out.`, [['rule', put('spin', 1)]], { fig: true });
  if (!(await next())) return false;
  for (let i = 0; i < r.xs.length; i++) {
    const x = r.xs[i], y = r.f(x);
    await tell(`In goes ${neg(x)}. ${i ? '' : 'Follow the rule: '}${putIn(r, x)} is ${neg(y)}. Out comes ${neg(y)}.`, [['goes', all(put('now', i), dr(`i${i}`, 1000))], ['is', line(`x${i}`)], ['Out', dr(`o${i}`, 900)]], { fig: true });
    if (!(await next(500))) return false;
  }
  await tell('Write the pairs in a table: x on top, f(x) under it. Every x has exactly one f(x).', [['table', line('t')]]);
  if (!(await next())) return false;
  await tell(`Each pair is a point. The last one: go across to ${neg(r.xs[r.xs.length - 1])}, then up to ${neg(r.f(r.xs[r.xs.length - 1]))}.`, [['point', put('spin', 0)], ['across', dr(`p${r.xs.length - 1}`, 2200)]], { fig: true });
  if (!(await next(500))) return false;
  await tell('The other points, the same way.', [['other', all(...r.xs.slice(0, -1).map((_, i) => dr(`p${i}`, 1700 + i * 200)))]], { fig: true });
  if (!(await next())) return false;
  if (lin) {
    await tell('They all lie on one straight line. So this function is called linear.', [['straight', dr('cv', 1500)], ['linear', line('g')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Its slope is ${neg(r.m!)}: ${r.m ? `one step to the right, ${Math.abs(r.m)} ${r.m < 0 ? 'down' : 'up'}` : 'it stays level'}. And it crosses the y-axis at ${neg(r.b!)}.`, [['slope', dr('step', 1600)], ['crosses', line('m')]], { fig: true });
  } else await tell('They make a curve, not a straight line. So this function is called nonlinear.', [['curve', dr('cv', 1700)], ['nonlinear', line('g')]], { fig: true });
  if (!(await next())) return false;
  await tell(`The rule, the table and the graph say the same thing: y = ${r.t}.`, [['same', line('e')]]);
  if (!(await next(900))) return false;
  await say(`Done! y = ${r.t} is ${lin ? 'linear: a straight line' : 'nonlinear: a curve'}.`, true);
}

export default function FunctionsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const v = Math.abs(Math.round(numberValue(num1))) % RULES.length, run2 = !!run, yours = useYours<FnDrawn>('functions', mem, RULES.length);
  const [tab0, setTab] = useState(() => { if (last !== v) { last = v; mem.tab = v; } return mem.tab; }), tab = tab0 >= RULES.length && !yours ? v : tab0;
  const [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0));
  const rules = useMemo(() => (yours ? [...RULES, drawnRule(yours)] : RULES), [yours]), r = rules[tab], ask = tab < RULES.length ? r : RULES[v];
  useAsks('functions', { m: ask.m, b: ask.b });
  const lo = r.xs[0], hi = r.xs[r.xs.length - 1];
  const [x, setX] = useState(hi - 1), [cv, setCv] = useState(1);
  const numRef = useRef<HTMLDivElement>(null);
  const [small, setSmall] = useState((availableWidth ?? 640) < 900);
  useEffect(() => { setSmall((availableWidth ?? 640) < 900); }, [availableWidth]);
  const lines = fnLines(r, small);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => fnStory(r, k) });
  // at rest the line is drawn anew when a rule comes in
  useEffect(() => { if (run || !enter) return; let raf = 0, t = 0, l = performance.now(); const go = (n: number) => { t += Math.min(50, n - l); l = n; const q = Math.min(1, t / 1500); setCv(q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2); if (q < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf); }, [enter, run]);
  const pick = (t: number) => { if (t === tab) return; mem.tab = t; setTab(t); setX(rules[t].xs[rules[t].xs.length - 1] - 1); setEnter(n => n + 1); };
  const ball = (key: string, left: number, o: number, s: number, gold: boolean, t: number) => o > 0 && (
    <span key={key} className="absolute top-1/2 grid h-[2.3rem] w-[2.3rem] place-items-center rounded-full text-[0.98rem] font-extrabold tabular-nums" style={{ left: `${left}%`, opacity: o, transform: `translate(-50%,-50%) scale(${s})`, background: gold ? 'radial-gradient(circle at 35% 30%,#fff3c9,#f2b84b 55%,#9c6a12)' : 'radial-gradient(circle at 35% 30%,#efe6ff,#a78bfa 55%,#5b3fb0)', color: gold ? '#1a1204' : '#140a2a', boxShadow: '0 7px 11px rgba(0,0,0,.55), inset 0 -3px 5px rgba(0,0,0,.25)', ...(neg(t).length > 3 ? { fontSize: `${Math.max(0.5, 3.1 / neg(t).length)}rem` } : {}) }}>{neg(t)}</span>
  );
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const mh = Math.round(low ? 56 : Math.max(phone ? 74 : 78 * rk, Math.min(98 * rk, h * 0.2))), now = p.now ?? -1, a = p[`i${now}`] ?? 0, b = p[`o${now}`] ?? 0, q = r.xs[now];
    const k = Math.min(1.12, mh / (84 * rk), (w * 0.44) / (140 * rk));
    const chute = 'absolute top-1/2 -mt-2.5 h-5 w-[34%] rounded-lg bg-[linear-gradient(180deg,#2a3441,#161d27)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.06)]';
    return (
      <div className="w-full h-full">
        <div data-fn-machine className="relative w-full" style={{ height: mh }}>
          <span className={`${chute} left-[4%]`} /><span className={`${chute} right-[4%]`} />
          {run2 ? <>{a < 1 && ball('i', 9 + 36 * a, a > 0 ? Math.min(1, a * 6) : 0, k * 1.1 * (1 - 0.3 * Math.max(0, a * 2 - 1)), true, q ?? 0)}{ball('o', 55 + 36 * b, Math.min(1, b * 3), k * 1.1 * (0.6 + 0.4 * b), false, now >= 0 ? r.f(q) : 0)}</>
            : <>{ball('i', 12, 1, k * 1.1, true, x)}{ball('o', 88, 1, k * 1.1, false, r.f(x))}</>}
          <span className="absolute left-1/2 top-1/2 z-[1]" style={{ transform: `translate(-50%,-56%) scale(${k})` }}><Machine r={r} spin={run2 ? (a > 0 && b < 1) : true} /></span>
          {!low && <><span className="absolute bottom-0 left-[4%] text-[0.62rem] font-extrabold tracking-[0.12em]" style={{ color: FN_X }}>INPUT x</span><span className="absolute bottom-0 right-[4%] text-[0.62rem] font-extrabold tracking-[0.12em]" style={{ color: FN_Y }}>OUTPUT f(x)</span></>}
        </div>
        <FGraph r={r} n={99} curve W={w} H={h - mh - 4} fs={low ? 10 : phone ? 12 : w < 600 * rk ? 13 * rk : 15 * rk} ps={run2 ? r.xs.map((_, i) => p[`p${i}`] ?? 0) : undefined} cv={run2 ? p.cv ?? 0 : cv} step={run2 ? p.step ?? 0 : 0} at={run2 ? undefined : x} />
      </div>
    );
  };
  const ctrls = ({ small: s }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={x} lo={lo} hi={hi} c={FN_X} small={s} label="the number that goes in" onX={setX}><Plate c={FN_Y} w="6.4em">f(x) = {neg(r.f(x))}</Plate></TryBar>
      <p className={`text-center text-slate-400 font-semibold ${s ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>Slide x: watch what comes out, and where it is on the graph.</p>
    </div>
  );
  return <BoardShell mem={mem} tabs={yours ? [...TABS, YOURS] : TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.8, phone: 1, low: 226 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
