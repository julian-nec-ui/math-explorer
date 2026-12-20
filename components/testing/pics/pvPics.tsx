"use client";

// (it. 824, Julian) Place value's pictures for the lessons, Show me, Try it (and later the test): bars of ten and
// single cubes in the board's two colours (tens blue, ones orange — PlaceValueBoard), the TENS | ONES chart, and a
// number with its digits in their columns' colours. Small SVGs that scale; they come in gently
import { type ReactElement, type ReactNode } from 'react';
import { PV_ONES, PV_TENS } from '../../operations/placevalue/PlaceValueBoard';

const SEAM = '#3a4550';
export const TensC = ({ children }: { children: ReactNode }): ReactElement => <b style={{ color: PV_TENS.text }}>{children}</b>;
export const OnesC = ({ children }: { children: ReactNode }): ReactElement => <b style={{ color: PV_ONES.text }}>{children}</b>;

// bars of ten and single cubes (`hundred`: ten bars side by side, closed in a square)
export function Blocks({ tens, ones, hundred = false, delay = 0 }: { tens: number; ones: number; hundred?: boolean; delay?: number }): ReactElement {
  const RW = 13, CELL = 10, GAP = 5, C = 10, OG = 13;
  const per = ones > 6 ? 3 : 2;
  const tW = tens ? tens * RW + (tens - 1) * GAP : 0;
  const oCols = ones ? Math.min(per, ones) : 0;
  const oW = oCols ? oCols * OG - (OG - C) : 0;
  const W = tW + (tW && oW ? 22 : 0) + oW + 4, H = CELL * 10 + 4;
  const oRows = Math.ceil(ones / per);
  const oy = 2 + (CELL * 10 - (oRows * OG - (OG - C)));
  return (
    <svg viewBox={`0 0 ${Math.max(W, 20)} ${H}`} style={{ height: '7.5rem', width: 'auto', maxWidth: '100%', animation: `pvPicIn 0.8s ${delay}s cubic-bezier(0.22, 1, 0.36, 1) both` }} role="img" aria-label={`${tens} tens and ${ones} ones`}>
      <defs>
        <linearGradient id="pvpb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={PV_TENS.dark} /><stop offset=".4" stopColor={PV_TENS.light} /><stop offset=".55" stopColor={PV_TENS.mid} /><stop offset="1" stopColor={PV_TENS.dark} /></linearGradient>
        <linearGradient id="pvpo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={PV_ONES.light} /><stop offset=".6" stopColor={PV_ONES.mid} /><stop offset="1" stopColor={PV_ONES.dark} /></linearGradient>
      </defs>
      {hundred && tens > 0 && <rect x={0.5} y={0.5} width={tW + 3} height={H - 1} rx={3} fill="none" stroke={PV_TENS.text} strokeOpacity={0.7} strokeDasharray="3 2" />}
      {Array.from({ length: tens }, (_, t) => {
        const x = 2 + t * (RW + GAP);
        return (
          <g key={t}>
            <rect x={x} y={2} width={RW} height={CELL * 10} rx={2} fill="url(#pvpb)" stroke={PV_TENS.edge} strokeWidth={1} />
            {Array.from({ length: 9 }, (_, s) => <line key={s} x1={x + 0.8} x2={x + RW - 0.8} y1={2 + (s + 1) * CELL} y2={2 + (s + 1) * CELL} stroke={SEAM} strokeWidth={1} />)}
          </g>
        );
      })}
      {Array.from({ length: ones }, (_, j) => {
        const r = Math.floor(j / per), c = j % per;
        const x = 2 + tW + (tW ? 22 : 0) + c * OG, y = oy + r * OG;
        return <rect key={`o${j}`} x={x} y={y} width={C} height={C} rx={2} fill="url(#pvpo)" stroke={PV_ONES.edge} strokeWidth={1} />;
      })}
    </svg>
  );
}

// the TENS | ONES chart: a digit (or "?") in each column
export function Chart({ tens, ones, delay = 0 }: { tens: ReactNode; ones: ReactNode; delay?: number }): ReactElement {
  const cell = 'flex flex-col items-center gap-1 px-5 py-2 min-w-[5.5rem]';
  return (
    <span className="inline-flex rounded-xl border border-[#22333b] bg-[#0f1a20] overflow-hidden" style={{ animation: `pvPicIn 0.8s ${delay}s cubic-bezier(0.22, 1, 0.36, 1) both` }}>
      <span className={cell}><span className="text-[0.72rem] font-bold tracking-[0.16em]" style={{ color: PV_TENS.text }}>TENS</span><span className="text-[2rem] font-black leading-none" style={{ color: PV_TENS.text }}>{tens}</span></span>
      <span className="w-px bg-[#22333b]" />
      <span className={cell}><span className="text-[0.72rem] font-bold tracking-[0.16em]" style={{ color: PV_ONES.text }}>ONES</span><span className="text-[2rem] font-black leading-none" style={{ color: PV_ONES.text }}>{ones}</span></span>
    </span>
  );
}

// a number, its tens digit blue and its ones digit orange (`big`: on its own)
export function PvNum({ n, big = false }: { n: number; big?: boolean }): ReactElement {
  const s = String(n);
  const cls = big ? 'text-[2.6rem]' : 'text-[1.35rem]';
  if (s.length !== 2) return <b className={`${cls} font-black text-zinc-100`}>{s}</b>;
  return <b className={`${cls} font-black leading-none tracking-wide`}><span style={{ color: PV_TENS.text }}>{s[0]}</span><span style={{ color: PV_ONES.text }}>{s[1]}</span></b>;
}

export const PvRow = ({ children }: { children: ReactNode }): ReactElement => <span className="flex flex-wrap items-center justify-center gap-3 text-[1.35rem] font-black text-zinc-100">{children}</span>;
// (it. 826) a phone held sideways is low: the parts side by side there
export const PvStack = ({ children }: { children: ReactNode }): ReactElement => <span className="flex flex-col land:flex-row items-center gap-3">{children}</span>;
