"use client";

// (it. 943, Julian — mock-up "Pythagoras board", 19b5b3da) Pythagoras, grade 8 (8.G.6–8): a right triangle from New
// Numbers (N1 = which one: 3·4·5, 6·8·10, 5·12·13, 8·15·17). Explain to Me: the triangle, its legs and hypotenuse; a
// square on each leg filled with little squares (a², b²); the square on the hypotenuse; the little squares fly into it
// and fill it exactly; c² and c = √c²; a² + b² = c². Beside it the working, line by line. Two shapes: wide (the working
// on the right) and tall (a phone held upright: the working under the picture)
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isTall, useBoardWidth } from '../grade4/boardSize';
import { PY_A, PY_B, PY_C, PyFigure, Rad, TRIPLES } from './pyGeo';

export const decodePy = (v: number): [number, number] => TRIPLES[Math.abs(Math.round(v)) % TRIPLES.length];

const A = ({ children }: { children: ReactNode }) => <span style={{ color: PY_A }}>{children}</span>;
const B = ({ children }: { children: ReactNode }) => <span style={{ color: PY_B }}>{children}</span>;
const C = ({ children }: { children: ReactNode }) => <span style={{ color: PY_C }}>{children}</span>;

export default function PythagorasBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const [a, b] = decodePy(numberValue(num1));
  const c = Math.round(Math.hypot(a, b));
  const tall = isTall(availableWidth, availableHeight);
  const low = !tall && (availableWidth ?? 640) < 520;
  const w = useBoardWidth(tall ? 340 : 700, tall ? 560 : low ? 230 : 330, availableWidth, availableHeight);
  const [stage, setStage] = useState(7);
  const [lines, setLines] = useState(6);
  const numRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setStage(0); setLines(0);
      await say('A right triangle: this corner is a right angle, 90 degrees.', false, () => setStage(1));
      if (!alive || !(await wait(1300))) return;
      await say(`The two short sides are the legs: a is ${a} and b is ${b}. The long side, across from the right angle, is the hypotenuse, c.`, false, () => { setStage(2); setLines(1); });
      if (!alive || !(await wait(1500))) return;
      await say(`Build a square on leg a: ${a} times ${a} is ${a * a} little squares.`, false, () => { setStage(3); setLines(2); });
      if (!alive || !(await wait(1500))) return;
      await say(`Build a square on leg b: ${b} times ${b} is ${b * b} little squares.`, false, () => { setStage(4); setLines(3); });
      if (!alive || !(await wait(1500))) return;
      await say('Now the square on the hypotenuse. Move every little square into it…', false, () => setStage(5));
      if (!alive || !(await wait(1200))) return;
      setStage(6);
      if (!(await wait(2400))) return;
      await say(`${a * a} plus ${b * b} is ${c * c}: they fill it exactly!`, false, () => setLines(4));
      if (!alive || !(await wait(1500))) return;
      await say(`So c squared is ${c * c}, and c is the square root of ${c * c}: ${c}.`, false, () => { setStage(7); setLines(5); });
      if (!alive || !(await wait(1500))) return;
      await say('That is Pythagoras: in every right triangle, a squared plus b squared equals c squared.', false, () => setLines(6));
      if (!alive || !(await wait(1500))) return;
      await say(`Done! ${a}² + ${b}² = ${c}²: c = ${c}`, true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const row = (i: number, body: ReactNode, big = false) => (
    <div key={i} className={'whitespace-nowrap ' + (big ? 'mt-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 not-italic text-[1.25em] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_6px_14px_rgba(0,0,0,0.35)]' : '')}
      style={{ opacity: lines > i ? 1 : 0, transform: lines > i ? 'none' : 'translateY(8px) perspective(500px) rotateX(-40deg)', transition: 'opacity .5s, transform .6s cubic-bezier(.2,1,.3,1)', textShadow: '0 2px 0 rgba(0,0,0,.6)' }}>{body}</div>
  );
  const fs = tall ? 'text-[1.05rem]' : low ? 'text-[0.85rem]' : 'text-[1.2rem] lg:text-[1.35rem]';
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-4 desk:pt-[52px] pb-28" style={{ width: w }}>
      <div data-py-board data-tour-avoid className={`w-full grid items-center gap-2 rounded-[1.3rem] border border-[#2a1c22] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] p-3 shadow-[0_2px_0_#3a1c26,0_4px_0_#2a121a,0_6px_0_#1c0c12,0_18px_34px_rgba(0,0,0,0.5)] ${tall ? 'grid-cols-1' : 'grid-cols-[1.35fr_1fr]'}`}>
        <div className={tall ? 'mx-auto w-[92%]' : ''}><PyFigure a={a} b={b} stage={stage} id="pyb" /></div>
        <div ref={numRef} data-py-num aria-live="polite" className={`flex ${tall ? 'flex-row flex-wrap justify-center gap-x-3.5 gap-y-1 text-center' : 'flex-col gap-2'} ${fs} font-bold italic leading-tight text-zinc-100`} style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
          {row(0, <><A>a</A> = {a}, &nbsp;<B>b</B> = {b}</>)}
          {row(1, <><A>a²</A> = {a} × {a} = {a * a}</>)}
          {row(2, <><B>b²</B> = {b} × {b} = {b * b}</>)}
          {row(3, <><A>{a * a}</A> + <B>{b * b}</B> = <C>{c * c}</C></>)}
          {row(4, <><C>c²</C> = {c * c} → <C>c</C> = <Rad>{c * c}</Rad> = <C>{c}</C></>)}
          {tall && <div className="basis-full h-0" aria-hidden="true" />}
          {row(5, <><i><A>a</A></i>² + <i><B>b</B></i>² = <i><C>c</C></i>²</>, true)}
        </div>
      </div>
    </div>
  );
}
