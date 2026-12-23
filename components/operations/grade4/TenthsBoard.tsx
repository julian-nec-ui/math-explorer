"use client";

// (it. 902, Julian — mock-up "Grade 4 boards", softer colours) Tenths & Hundredths, grade 4: a decimal from 0.01 to
// 0.99 (New Numbers; N1 = its hundredths). Explain to Me: one whole square cut into 100 small squares; the tenths fill
// whole columns (teal), the hundredths single squares (lavender); the digits go into a Ones · Tenths · Hundredths chart;
// the number line from 0 to 1 marks it; and 0.47 = 4/10 + 7/100 = 47/100. Every step's words in the balloon and read
// aloud, as on Place Value. One SVG in two shapes (wide; tall for a phone held upright)
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { G4_EDGE, G4_EMPTY, G4_HUND, G4_TENTH, isUpright, useBoardWidth } from './boardSize';

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
type Geo = { VW: number; VH: number; gx: number; gy: number; c: number; cx: number; cy: number; cw: number; ch: number; lx: number; ly: number; lw: number; tall: boolean };
// (wide: the chart and the number line both beside the square — a low board, so a phone held sideways shows it bigger)
const WIDE: Geo = { VW: 640, VH: 268, gx: 20, gy: 12, c: 24, cx: 296, cy: 12, cw: 114, ch: 132, lx: 304, ly: 214, lw: 318, tall: false };
const TALL: Geo = { VW: 340, VH: 470, gx: 50, gy: 12, c: 24, cx: 20, cy: 268, cw: 104, ch: 108, lx: 26, ly: 430, lw: 288, tall: true };

export default function TenthsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const v = Math.max(1, Math.min(99, Math.round(numberValue(num1)) || 47));
  const t = Math.floor(v / 10), h = v % 10;
  const s = `0.${t}${h}`;
  const G = isUpright(availableWidth, availableHeight) ? TALL : WIDE;
  const w = useBoardWidth(G.VW, G.VH, availableWidth, availableHeight);
  // what is shown: the tenths' columns filled, the hundredths' squares filled, the chart's digits, the mark on the line,
  // the sum written out
  const [cols, setCols] = useState(0);
  const [hs, setHs] = useState(0);
  const [chart, setChart] = useState(0);
  const [mark, setMark] = useState(false);
  const [written, setWritten] = useState(0);
  const numRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const tick = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), ms));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setCols(0); setHs(0); setChart(0); setMark(false); setWritten(0);
      await say(`Here is the number ${s}. What do its digits mean? This big square is one whole, cut into 100 small squares.`);
      if (!alive || !(await wait(1400))) return;
      await say(`One column is 10 small squares: one tenth of the whole. The first digit after the point is the tenths.`);
      if (!alive || !(await wait(1000))) return;
      if (t > 0) {
        await say(`${cap(WORDS[t])} ${t === 1 ? 'tenth' : 'tenths'}: we colour ${t} whole ${t === 1 ? 'column' : 'columns'}.`);
        if (!alive) return;
        for (let i = 1; i <= t; i++) { setCols(i); if (!(await tick(450))) return; }
      } else {
        await say('The tenths digit is 0: no whole column.');
      }
      if (!(await wait(1400))) return;
      if (h > 0) {
        await say(`The next digit is the hundredths. One small square is one hundredth. ${cap(WORDS[h])} ${h === 1 ? 'hundredth' : 'hundredths'}: ${h} small ${h === 1 ? 'square' : 'squares'}.`);
        if (!alive) return;
        for (let i = 1; i <= h; i++) { setHs(i); if (!(await tick(240))) return; }
      } else {
        await say('The hundredths digit is 0: no single squares.');
      }
      if (!(await wait(1400))) return;
      await say(`In the chart: 0 ones, ${t} ${t === 1 ? 'tenth' : 'tenths'}, ${h} ${h === 1 ? 'hundredth' : 'hundredths'}.`, false, () => setChart(1));
      if (!alive || !(await wait(700))) return;
      setChart(2);
      if (!(await wait(500))) return;
      setChart(3);
      if (!(await wait(1400))) return;
      await say(`On the number line from 0 to 1, ${s} is here: past ${t} ${t === 1 ? 'tenth' : 'tenths'}, ${h} small steps on.`, false, () => setMark(true));
      if (!alive || !(await wait(1800))) return;
      await say(`${t} ${t === 1 ? 'tenth is' : 'tenths are'} ${t * 10} hundredths. With ${h} more, that makes ${v} hundredths.`, false, () => setWritten(1));
      if (!alive || !(await wait(1500))) return;
      await say(`Done! ${s} = ${t}/10 + ${h}/100 = ${v}/100`, true, () => setWritten(2));
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const sq = G.c - 1.5;
  const grid = [];
  for (let col = 0; col < 10; col++) for (let r = 0; r < 10; r++) {
    const x = G.gx + col * G.c, y = G.gy + r * G.c;
    const tenth = col < cols, hund = !tenth && col === t && r < hs;
    grid.push(<rect key={`e${col}-${r}`} x={x} y={y} width={sq} height={sq} rx={1.5} fill={G4_EMPTY} />);
    if (tenth || hund) grid.push(<rect key={`f${col}-${r}`} x={x} y={y} width={sq} height={sq} rx={1.5} fill={`url(#${tenth ? 'tht' : 'thh'})`}
      style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', animation: 'thFillIn 0.45s cubic-bezier(0.2, 1.2, 0.4, 1) both', animationDelay: tenth ? `${r * 25}ms` : '0ms' }} />);
  }
  const chartCols: [string, string, string][] = [['ONES', '0', '#d4d4d8'], ['TENTHS', String(t), G4_TENTH.text], ['HUNDREDTHS', String(h), G4_HUND.text]];
  const ticks = [];
  for (let i = 0; i <= 100; i++) {
    const X = G.lx + (G.lw * i) / 100, big = i % 10 === 0;
    ticks.push(<line key={i} x1={X} x2={X} y1={G.ly - (big ? 11 : 4)} y2={G.ly + (big ? 11 : 4)} stroke={big ? G4_TENTH.mid : '#4b5a66'} strokeWidth={big ? 2 : 1} />);
    if (big && (i === 0 || i === 100 || i === 50 || (!G.tall && w >= 520))) ticks.push(<text key={`l${i}`} x={X} y={G.ly + 30} textAnchor="middle" fontSize={G.tall ? 12 : 14} fill="#94a3b8">{i === 0 ? '0' : i === 100 ? '1' : `0.${i / 10}`}</text>);
  }
  const mx = G.lx + (G.lw * v) / 100;
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-2 desk:pt-[52px] pb-28" style={{ width: w }}>
      <svg data-th-board viewBox={`0 0 ${G.VW} ${G.VH}`} width="100%" role="img" aria-label={`${s} = ${t} tenths and ${h} hundredths`} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="tht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={G4_TENTH.light} /><stop offset=".55" stopColor={G4_TENTH.mid} /><stop offset="1" stopColor={G4_TENTH.dark} /></linearGradient>
          <linearGradient id="thh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={G4_HUND.light} /><stop offset=".55" stopColor={G4_HUND.mid} /><stop offset="1" stopColor={G4_HUND.dark} /></linearGradient>
        </defs>
        <g data-tour-avoid>{grid}</g>
        <rect x={G.gx - 3} y={G.gy - 3} width={G.c * 10 + 4.5} height={G.c * 10 + 4.5} rx={6} fill="none" stroke={G4_EDGE} strokeWidth={2} />
        {chartCols.map((c, i) => {
          const X = G.cx + i * G.cw, cw = G.cw - 8;
          return (
            <g key={c[0]} data-tour-avoid>
              <rect x={X} y={G.cy} width={cw} height={G.ch} rx={12} fill="#0f1a20" stroke="#22333b" />
              <text x={X + cw / 2} y={G.cy + 22} textAnchor="middle" fontSize={G.tall ? 10.5 : 14} fontWeight={700} letterSpacing={G.tall ? '0.1em' : '0.04em'} fill={c[2]}>{c[0]}</text>
              <text x={X + cw / 2} y={G.cy + G.ch - 18} textAnchor="middle" fontSize={G.ch * 0.42} fontWeight={900} fill={c[2]}
                style={{ opacity: chart > i ? 1 : 0, translate: chart > i ? '0 0' : '0 12px', transition: 'opacity 0.6s, translate 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}>{c[1]}</text>
            </g>
          );
        })}
        <circle cx={G.cx + G.cw - 4} cy={G.cy + G.ch - 30} r={5} fill="#e4e4e7" style={{ opacity: chart > 0 ? 1 : 0, transition: 'opacity 0.6s' }} />
        <line x1={G.lx} x2={G.lx + G.lw} y1={G.ly} y2={G.ly} stroke="#94a3b8" strokeWidth={2.5} />
        {ticks}
        <g style={{ opacity: mark ? 1 : 0, translate: mark ? '0 0' : '0 -14px', transition: 'opacity 0.7s, translate 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}>
          <path d={`M${mx} ${G.ly - 6} l-8 -14 h16z`} fill={G4_HUND.mid} />
          <text x={mx} y={G.ly - 26} textAnchor="middle" fontSize={G.tall ? 16 : 19} fontWeight={800} fill="#f4f4f5">{s}</text>
        </g>
      </svg>
      <div ref={numRef} data-th-num data-tour-avoid className="flex flex-col items-center gap-1 min-h-[4.5rem]" aria-live="polite">
        <div className="text-[2.2rem] sm:text-[2.6rem] font-black leading-none tracking-wide">
          <span className="text-zinc-200">0.</span><span style={{ color: G4_TENTH.text }}>{t}</span><span style={{ color: G4_HUND.text }}>{h}</span>
        </div>
        <p className="text-[1rem] sm:text-[1.1rem] font-semibold text-zinc-300 text-center" style={{ opacity: written ? 1 : 0, transition: 'opacity 0.9s' }}>
          <b style={{ color: G4_TENTH.text }}>{t}/10</b> + <b style={{ color: G4_HUND.text }}>{h}/100</b>{written >= 2 && <> = <b className="text-white">{v}/100</b></>}
        </p>
      </div>
    </div>
  );
}
