"use client";

// (it. 902, Julian — mock-up "Grade 4 boards", softer colours) Equal Fractions, grade 4: a fraction a/b and a number k
// (2 to 5) from New Numbers (N1 = a·100 + b·10 + k). Explain to Me: the bar of a/b; the same bar under it, every part cut
// into k equal pieces (the cuts in a calm cyan); the coloured pieces counted; a dashed line shows the coloured part is
// just as long — so a/b = (a×k)/(b×k). Every step's words in the balloon and read aloud, as on Place Value. One SVG,
// in two shapes (wide; tall for a phone held upright)
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { G4_CUT, G4_EDGE, G4_EMPTY, G4_GUIDE, G4_PART, isUpright, useBoardWidth } from './boardSize';

export function decodeEqualFrac(v: number): { a: number; b: number; k: number } {
  const a = Math.floor(v / 100), b = Math.floor(v / 10) % 10, k = v % 10;
  // (numbers that aren't one of New Numbers' — the page's first ones: the mock-up's example, 2/3 = 8/12)
  if (b < 2 || b > 6 || a < 1 || a >= b || k < 2 || k > 5) return { a: 2, b: 3, k: 4 };
  return { a, b, k };
}

type Geo = { VW: number; VH: number; x: number; w: number; h: number; y1: number; y2: number; fx: number; fs: number; tall: boolean };
const WIDE: Geo = { VW: 640, VH: 250, x: 110, w: 470, h: 62, y1: 30, y2: 150, fx: 52, fs: 28, tall: false };
const TALL: Geo = { VW: 340, VH: 300, x: 20, w: 300, h: 54, y1: 52, y2: 196, fx: 170, fs: 22, tall: true };

export default function EqualFractionsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const { a, b, k } = decodeEqualFrac(Math.round(numberValue(num1)));
  const G = isUpright(availableWidth, availableHeight) ? TALL : WIDE;
  const w = useBoardWidth(G.VW, G.VH, availableWidth, availableHeight);
  // what is shown: the second bar, how many of its parts are cut, the pieces counted (all, then the coloured ones),
  // the guide line, the equation (1: a/b = ?, 2: with ×k, 3: = the answer)
  const [second, setSecond] = useState(false);
  const [cut, setCut] = useState(0);
  const [count, setCount] = useState<'none' | 'all' | 'coloured'>('none');
  const [guide, setGuide] = useState(false);
  const [eq, setEq] = useState(1);
  const numRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const tick = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), ms));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setSecond(false); setCut(0); setCount('none'); setGuide(false); setEq(1);
      await say(`Here is ${a}/${b}: one whole bar, cut into ${b} equal parts. ${a} of them ${a === 1 ? 'is' : 'are'} coloured.`);
      if (!alive || !(await wait(1400))) return;
      await say(`Can we write the same amount with other numbers? Here is the same bar again.`, false, () => setSecond(true));
      if (!alive || !(await wait(1400))) return;
      await say(`Now we cut every part into ${k} equal pieces.`);
      if (!alive) return;
      for (let i = 1; i <= b; i++) { setCut(i); if (!(await tick(520))) return; }
      if (!(await wait(1200))) return;
      await say(`${b} parts, each cut into ${k}: the bar has ${b} × ${k} = ${b * k} pieces now.`, false, () => setCount('all'));
      if (!alive || !(await wait(1800))) return;
      await say(`The coloured part: ${a} ${a === 1 ? 'part' : 'parts'}, each cut into ${k}: ${a} × ${k} = ${a * k} pieces.`, false, () => setCount('coloured'));
      if (!alive || !(await wait(1800))) return;
      await say(`Look: the coloured part is just as long as before. Nothing was added, nothing taken away.`, false, () => setGuide(true));
      if (!alive || !(await wait(1600))) return;
      await say(`So we multiplied the top and the bottom by the same number, ${k}.`, false, () => setEq(2));
      if (!alive || !(await wait(1600))) return;
      await say(`Done! ${a}/${b} = ${a * k}/${b * k}. They are equal fractions.`, true, () => setEq(3));
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const pw = G.w / b;
  const bar = (y: number, cuts: number, lit: boolean) => (
    <g data-tour-avoid>
      {Array.from({ length: b }, (_, i) => (
        <rect key={i} x={G.x + i * pw} y={y} width={pw} height={G.h} fill={i < a ? 'url(#efp)' : G4_EMPTY} stroke="#0b0e13" strokeWidth={2.5}
          style={{ transition: 'filter 0.6s', filter: lit && i < a ? 'brightness(1.12)' : 'none' }} />
      ))}
      {Array.from({ length: Math.min(cuts, b) }, (_, i) => Array.from({ length: k - 1 }, (_, j) => {
        const X = G.x + i * pw + ((j + 1) * pw) / k;
        return <line key={`${i}-${j}`} x1={X} x2={X} y1={y + 3} y2={y + G.h - 3} stroke={G4_CUT} strokeWidth={2} style={{ animation: 'efCutIn 0.5s ease both', animationDelay: `${j * 60}ms` }} />;
      }))}
      <rect x={G.x} y={y} width={G.w} height={G.h} rx={6} fill="none" stroke={G4_EDGE} strokeWidth={2} />
    </g>
  );
  // the pieces' numbers, under the second bar (all) or only under the coloured ones
  const labels = () => count === 'none' ? null : Array.from({ length: b * k }, (_, i) => {
    if (count === 'coloured' && i >= a * k) return null;
    const pieceW = G.w / (b * k);
    if (pieceW < 13 && (i + 1) % k !== 0 && i !== 0) return null; // (narrow pieces: only the counts at each part's end)
    return <text key={i} x={G.x + (i + 0.5) * pieceW} y={G.y2 + G.h + 16} textAnchor="middle" fontSize={G.tall ? 11 : 14} fontWeight={700}
      fill={i < a * k ? G4_PART.text : '#94a3b8'} style={{ animation: 'efCutIn 0.4s ease both' }}>{i + 1}</text>;
  });
  const end = G.x + G.w * a / b;
  const fr = (x: number, y: number, n: number | string, d: number | string, show = true) => (
    <g style={{ opacity: show ? 1 : 0, transition: 'opacity 0.7s' }}>
      <text x={x} y={y} textAnchor="middle" fontSize={G.fs} fontWeight={800} fill={G4_PART.text}>{n}</text>
      <line x1={x - G.fs * 0.6} x2={x + G.fs * 0.6} y1={y + G.fs * 0.3} y2={y + G.fs * 0.3} stroke="#e4e4e7" strokeWidth={2.5} />
      <text x={x} y={y + G.fs * 1.15} textAnchor="middle" fontSize={G.fs} fontWeight={800} fill={G4_PART.soft}>{d}</text>
    </g>
  );
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-2 desk:pt-[52px] pb-28" style={{ width: w }}>
      <svg data-ef-board viewBox={`0 0 ${G.VW} ${G.VH}`} width="100%" role="img" aria-label={`${a}/${b} = ${a * k}/${b * k}`} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="efp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={G4_PART.light} /><stop offset=".55" stopColor={G4_PART.mid} /><stop offset="1" stopColor={G4_PART.dark} /></linearGradient>
        </defs>
        {G.tall
          ? <text x={G.fx} y={G.y1 - 14} textAnchor="middle" fontSize={G.fs} fontWeight={800} fill={G4_PART.text}>{a}/{b}</text>
          : fr(G.fx, G.y1 + 26, a, b)}
        {bar(G.y1, 0, false)}
        <g style={{ opacity: second ? 1 : 0, translate: second ? '0 0' : '0 -24px', transition: 'opacity 0.8s, translate 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}>
          {G.tall
            ? <text x={G.fx} y={G.y2 - 14} textAnchor="middle" fontSize={G.fs} fontWeight={800} fill={G4_PART.text} style={{ opacity: count !== 'none' ? 1 : 0, transition: 'opacity 0.7s' }}>{count === 'coloured' ? a * k : '?'}/{b * k}</text>
            : fr(G.fx, G.y2 + 26, count === 'coloured' ? a * k : '?', b * k, count !== 'none')}
          {bar(G.y2, cut, count === 'coloured')}
          {labels()}
          {!G.tall && <text x={G.x + G.w + 32} y={(G.y1 + G.y2 + G.h) / 2 + 8} textAnchor="middle" fontSize={22} fontWeight={800} fill={G4_CUT} style={{ opacity: cut > 0 ? 1 : 0, transition: 'opacity 0.7s' }}>×{k}</text>}
        </g>
        <line x1={end} x2={end} y1={G.y1 - 8} y2={G.y2 + G.h + 8} stroke={G4_GUIDE} strokeWidth={2} strokeDasharray="6 5" style={{ opacity: guide ? 1 : 0, transition: 'opacity 0.8s' }} />
        {G.tall && <text x={G.fx} y={G.y2 + G.h + 44} textAnchor="middle" fontSize={15} fontWeight={700} fill={G4_GUIDE} style={{ opacity: guide ? 1 : 0, transition: 'opacity 0.8s' }}>just as long</text>}
      </svg>
      <div ref={numRef} data-ef-num data-tour-avoid className="flex flex-col items-center gap-1 min-h-[4rem]" aria-live="polite">
        {/* (the fractions written one over the other, as on the Fractions board — "1×3/4×3" on one line read badly) */}
        <div className="flex items-center gap-2.5 text-[1.45rem] sm:text-[1.8rem] font-extrabold leading-none">
          <Fr n={<span style={{ color: G4_PART.text }}>{a}</span>} d={<span style={{ color: G4_PART.soft }}>{b}</span>} />
          <span className="text-zinc-300">=</span>
          {eq >= 2 && <span className="flex items-center gap-2.5" style={{ animation: 'efCutIn 0.6s ease both' }}>
            <Fr n={<><span style={{ color: G4_PART.text }}>{a}</span><span style={{ color: G4_CUT }}> × {k}</span></>} d={<><span style={{ color: G4_PART.soft }}>{b}</span><span style={{ color: G4_CUT }}> × {k}</span></>} />
            <span className="text-zinc-300">=</span>
          </span>}
          {eq >= 3
            ? <span style={{ animation: 'efCutIn 0.6s ease both' }}><Fr n={<span style={{ color: G4_PART.text }}>{a * k}</span>} d={<span style={{ color: G4_PART.soft }}>{b * k}</span>} /></span>
            : <span className="text-zinc-500">?</span>}
        </div>
      </div>
    </div>
  );
}

function Fr({ n, d }: { n: ReactNode; d: ReactNode }): ReactElement {
  return (
    <span className="inline-flex flex-col items-center">
      <span className="px-1">{n}</span>
      <span className="self-stretch h-[2.5px] my-[3px] rounded bg-zinc-300" />
      <span className="px-1">{d}</span>
    </span>
  );
}
