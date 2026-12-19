"use client";

// (it. 946, Julian — mock-up "Equations board", 570a6b3d) Equations, grade 8 (8.EE.7): ax + b = c from New Numbers (N1 =
// which: 2x + 3 = 11, 3x + 2 = 14, 4x + 1 = 13, 2x + 5 = 13). Explain to Me on a balance: level; b off the left (it
// tips), b off the right (level again); the right shared into a groups; one box: x; the check. The working under it
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { useBoardWidth } from '../grade4/boardSize';
import { Balance, EQS, EqText } from './eqGeo';

export const decodeEq = (v: number): [number, number, number] => EQS[Math.abs(Math.round(v)) % EQS.length];
type St = { rm: number; tilt: number; grp: boolean; one: boolean; eq: 0 | 1 | 2; w: number };
const END: St = { rm: 2, tilt: 0, grp: true, one: true, eq: 2, w: 6 };

export default function EquationsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const [a, b, c] = decodeEq(numberValue(num1));
  const x = (c - b) / a;
  const w = useBoardWidth(660, 470, availableWidth, availableHeight);
  const [st, setSt] = useState<St>(END);
  const numRef = useRef<HTMLDivElement>(null);
  const set = (p: Partial<St>) => setSt(s => ({ ...s, ...p }));

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setSt({ rm: 0, tilt: 0, grp: false, one: false, eq: 0, w: 1 });
      await say(`An equation is a balance. On the left, ${a} boxes of x and ${b} little weights. On the right, ${c} little weights. It is level: both sides weigh the same.`);
      if (!alive || !(await wait(1500))) return;
      await say(`To find x, we get the boxes alone. Take ${b} weights off the left…`, false, () => set({ rm: 1, tilt: 1 }));
      if (!alive || !(await wait(1700))) return;
      await say(`…and ${b} off the right too. The same on both sides: level again!`, false, () => set({ rm: 2, tilt: 0, eq: 1, w: 3 }));
      if (!alive || !(await wait(1700))) return;
      await say(`Now ${a} boxes weigh ${c - b}. Share both sides into ${a} equal groups.`, false, () => set({ grp: true, w: 4 }));
      if (!alive || !(await wait(1700))) return;
      await say(`One box weighs ${x}: x is ${x}.`, false, () => set({ one: true, eq: 2, w: 5 }));
      if (!alive || !(await wait(1500))) return;
      await say(`Check: ${a} times ${x}, plus ${b}, is ${a * x + b}. Right!`, false, () => set({ w: 6 }));
      if (!alive || !(await wait(1400))) return;
      await say(`Done! ${a}x + ${b} = ${c}: x = ${x}`, true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const W: ReactNode[] = [
    <EqText key={0} a={a} b={b} c={c} />,
    <span key={1}>{a}x + {b} − {b} = {c} − {b} <span className="not-italic text-[0.78em] text-[#fca5a5]">−{b} on both sides</span></span>,
    <EqText key={2} a={a} b={0} c={c - b} />,
    <span key={3}>{a}x ÷ {a} = {c - b} ÷ {a} <span className="not-italic text-[0.78em] text-[#fca5a5]">÷{a} on both sides</span></span>,
    <EqText key={4} a={1} b={0} c={x} />,
    <span key={5} className="not-italic text-[0.9em] text-[#86efac]">check: {a} × {x} + {b} = {a * x + b} ✓</span>,
  ];
  const scale = Math.min(1, (w - 24) / 640);
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-4 desk:pt-[52px] pb-28" style={{ width: w }}>
      <div data-eq-board data-tour-avoid className="w-full rounded-[1.3rem] border border-[#2a1c22] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] px-3 pb-4 pt-3 shadow-[0_2px_0_#3a1c26,0_4px_0_#2a121a,0_6px_0_#1c0c12,0_18px_34px_rgba(0,0,0,0.5)]">
        <div className="text-center text-[1.7rem] sm:text-[2.1rem] [text-shadow:0_2px_0_rgba(0,0,0,0.6)]">
          {st.eq === 0 ? <EqText a={a} b={b} c={c} /> : st.eq === 1 ? <EqText a={a} b={0} c={c - b} /> : <EqText a={1} b={0} c={x} />}
        </div>
        <Balance a={a} b={b} c={c} rm={st.rm} tilt={st.tilt} grp={st.grp} one={st.one} scale={scale} />
        <div ref={numRef} data-eq-num aria-live="polite" className="mt-2 flex min-h-[7.5rem] flex-col items-center gap-0.5 text-[0.95rem] sm:text-[1.1rem] font-bold italic text-zinc-300" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
          {W.map((l, i) => <div key={i} className="whitespace-nowrap transition-all duration-500" style={{ opacity: i < st.w ? 1 : 0, transform: i < st.w ? 'none' : 'translateY(6px)' }}>{l}</div>)}
        </div>
      </div>
    </div>
  );
}
