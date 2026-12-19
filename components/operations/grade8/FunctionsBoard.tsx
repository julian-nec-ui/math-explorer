"use client";

// (it. 945, Julian — mock-up "Functions board", 27d5769c) Functions, grade 8 (8.F.1–3): a rule from New Numbers (N1 =
// which: 2x + 1, 3x − 2, −x + 4, x²). Explain to Me: the machine and its rule; each x goes in (a gold ball), its f(x)
// comes out (a violet ball) and fills the table; the pairs become points; the line (linear) or the curve (nonlinear).
// Two shapes: wide (machine + table left, graph right) and tall (one under the other)
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isTall, useBoardWidth } from '../grade4/boardSize';
import { FGraph, FN_F, FN_X, FN_Y, FTable, Machine, RULES, neg, putIn } from './fnGeo';

export const decodeFn = (v: number) => RULES[Math.abs(Math.round(v)) % RULES.length];
const CSS = `@keyframes fnSpin{to{transform:rotate(360deg)}}
@keyframes fnIn{0%{left:6%;opacity:0;transform:scale(1)}12%{opacity:1}80%{left:46%;opacity:1;transform:scale(.6)}100%{left:46%;opacity:0;transform:scale(.4)}}
@keyframes fnOut{0%{left:54%;opacity:0;transform:scale(.5)}25%{opacity:1}100%{left:88%;opacity:1;transform:scale(1)}}`;

export default function FunctionsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const r = decodeFn(numberValue(num1));
  const tall = isTall(availableWidth, availableHeight);
  // (a phone held sideways: the board narrow beside the buttons — a smaller machine and table)
  const low = !tall && (availableWidth ?? 640) < 520;
  // (x²'s five columns don't fit beside the graph there: the table goes under both)
  const wideTable = low && r.xs.length > 4;
  const w = useBoardWidth(tall ? 340 : 700, tall ? 640 : 340, availableWidth, availableHeight);
  const [n, setN] = useState(r.xs.length);
  const [curve, setCurve] = useState(true);
  const [ball, setBall] = useState<{ x: number; k: number } | null>(null);
  const numRef = useRef<HTMLDivElement>(null);
  const lin = r.m !== undefined;

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setN(0); setCurve(false); setBall(null);
      await say(`A function is like a machine with a rule: ${r.t}. You put a number in, and one number comes out.`);
      if (!alive || !(await wait(1200))) return;
      for (let i = 0; i < r.xs.length; i++) {
        const x = r.xs[i];
        await say(`In goes ${neg(x)}: f of ${neg(x)} is ${putIn(r, x)}, that is ${neg(r.f(x))}.`, false, () => setBall({ x, k: Date.now() }));
        if (!alive || !(await wait(1900))) return;
        setN(i + 1);
        if (!(await wait(700))) return;
      }
      await say('Every input has exactly one output. Each pair, x and f of x, is a point on the graph.');
      if (!alive || !(await wait(1400))) return;
      await say(lin ? `The points lie on a straight line: a linear function. Its slope is ${neg(r.m!)}, and it crosses the y-axis at ${neg(r.b!)}.` : 'The points make a curve, not a straight line: a nonlinear function.', false, () => setCurve(true));
      if (!alive || !(await wait(1800))) return;
      await say(`Done! f(x) = ${r.t}: ${lin ? 'linear' : 'nonlinear'}`, true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const bl = 'absolute top-1/2 -mt-[21px] grid h-[42px] w-[42px] place-items-center rounded-full text-[1.05rem] font-extrabold opacity-0';
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-4 desk:pt-[52px] pb-28" style={{ width: w }}>
      <style>{CSS}</style>
      <div data-fn-board data-tour-avoid className={`w-full grid items-center gap-3 rounded-[1.3rem] border border-[#2a1c22] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] p-3 shadow-[0_2px_0_#3a1c26,0_4px_0_#2a121a,0_6px_0_#1c0c12,0_18px_34px_rgba(0,0,0,0.5)] ${tall ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <div className="flex flex-col items-center gap-2 min-w-0">
          <div className="relative w-full" style={{ height: tall ? 130 : low ? 96 : 150 }}>
            <span className="absolute left-[2%] top-1/2 -mt-2 h-4 w-[32%] rounded-lg bg-[linear-gradient(180deg,#2a3441,#161d27)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]" />
            <span className="absolute right-[2%] top-1/2 -mt-2 h-4 w-[32%] rounded-lg bg-[linear-gradient(180deg,#2a3441,#161d27)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]" />
            {ball && <>
              <span key={`i${ball.k}`} className={bl} style={{ background: 'radial-gradient(circle at 35% 30%,#ffe7a8,#f2b84b 55%,#9c6a12)', color: '#1a1204', boxShadow: '0 6px 10px rgba(0,0,0,.5)', animation: 'fnIn 1s cubic-bezier(.45,0,.25,1) forwards' }}>{neg(ball.x)}</span>
              <span key={`o${ball.k}`} className={bl} style={{ background: 'radial-gradient(circle at 35% 30%,#e9dcff,#a78bfa 55%,#5b3fb0)', color: '#140a2a', boxShadow: '0 6px 10px rgba(0,0,0,.5)', animation: 'fnOut .9s .95s cubic-bezier(.2,.8,.3,1) forwards' }}>{neg(r.f(ball.x))}</span>
            </>}
            <span className="absolute left-1/2 top-1/2 z-[1]" style={{ transform: `translate(-50%,-50%) scale(${tall ? 0.82 : low ? 0.6 : 1})` }}><Machine r={r} spin={!!ball && n < r.xs.length} /></span>
            <span className="absolute bottom-0 left-[3%] text-[0.6rem] font-extrabold tracking-[0.12em]" style={{ color: FN_X }}>INPUT x</span>
            <span className="absolute bottom-0 right-[3%] text-[0.6rem] font-extrabold tracking-[0.12em]" style={{ color: FN_Y }}>OUTPUT f(x)</span>
          </div>
          {!wideTable && <FTable r={r} n={n} small={low} />}
        </div>
        <div className="min-w-0">
          <FGraph r={r} n={n} curve={curve} />
          <div ref={numRef} data-fn-num aria-live="polite" className={`mt-1 min-h-[2.2rem] text-center font-bold italic whitespace-nowrap ${low ? 'text-[0.95rem]' : 'text-[1.3rem]'}`} style={{ fontFamily: "Georgia, 'Times New Roman', serif", opacity: curve ? 1 : 0, transition: 'opacity .6s' }}>
            {lin ? <>y = <span style={{ color: FN_F }}>{r.m === 1 ? '' : r.m === -1 ? '−' : neg(r.m!)}</span><span style={{ color: FN_X }}>x</span> {r.b! < 0 ? '−' : '+'} {Math.abs(r.b!)} · <span className="not-italic text-[0.75em] text-[#86efac]">linear</span></>
              : <>y = <span style={{ color: FN_X }}>x</span>² · <span className="not-italic text-[0.75em] text-[#fca5a5]">nonlinear</span></>}
          </div>
        </div>
        {wideTable && <div className="col-span-2 flex justify-center"><FTable r={r} n={n} small /></div>}
      </div>
    </div>
  );
}
