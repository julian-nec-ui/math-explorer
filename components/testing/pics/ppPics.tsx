"use client";

// (it. 913) Proportions' pictures for the lessons and the test: the board's table (x gold, y coral, y ÷ x teal) and
// graph (points on a line through 0), small and still; the words coloured as on the board
import { type ReactElement, type ReactNode } from 'react';
import { PGraph, PP_K, PP_X, PP_Y } from '../../operations/grade7/ProportionsBoard';

export const XC = ({ children }: { children: ReactNode }) => <b style={{ color: PP_X }}>{children}</b>;
export const YC = ({ children }: { children: ReactNode }) => <b style={{ color: PP_Y }}>{children}</b>;
export const KC = ({ children }: { children: ReactNode }) => <b style={{ color: PP_K }}>{children}</b>;
const fadeIn = { animation: 'pvPicIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both' };

// a table: x and y rows (y may be any list: a table that is not proportional), the y ÷ x row (or not); a cell "?"
export function PTable({ xs, ys, xName = 'x', yName = 'y', ratio = false, ask }: { xs: number[]; ys: number[]; xName?: string; yName?: string; ratio?: boolean; ask?: [0 | 1, number] }): ReactElement {
  const cell = 'inline-grid place-items-center min-w-[2.9rem] h-[2.1rem] px-1.5 rounded-lg border text-[1rem] font-extrabold';
  const lab = 'inline-grid place-items-center min-w-[4.4rem] h-[2.1rem] px-[0.55rem] rounded-lg border border-[#22333b] bg-[#141b24] text-[0.7rem] font-extrabold';
  const rows: [string, (number | string)[], string][] = [[xName, xs, PP_X], [yName, ys, PP_Y]];
  if (ratio) rows.push(['y ÷ x', xs.map((x, i) => +(ys[i] / x).toFixed(2)), PP_K]);
  return (
    <span className="inline-flex flex-col gap-1 max-w-full" style={fadeIn}>
      {rows.map(([name, vals, c], ri) => (
        <span key={name} className="flex gap-1">
          <span className={lab} style={{ color: c }}>{name}</span>
          {vals.map((v, i) => <span key={i} className={`${cell} ${ri === 2 ? 'border-[#1f5a53] bg-[#0f2422]' : 'border-[#22333b] bg-[#0f1a20]'}`} style={{ color: c }}>{ask && ask[0] === ri && ask[1] === i ? <span className="text-[#e6d6a0]">?</span> : v}</span>)}
        </span>
      ))}
    </span>
  );
}

// the graph of y = kx, n points
export function PGraphPic({ k, n = 4, line = true, labels = false, w = 260 }: { k: number; n?: number; line?: boolean; labels?: boolean; w?: number }): ReactElement {
  return (
    <span className="inline-block max-w-full" style={fadeIn}>
      <svg viewBox="0 0 300 250" width={w} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <PGraph k={k} n={n} x0={34} y0={6} w={256} h={220} line={line} show={n} labels={labels} />
      </svg>
    </span>
  );
}

export const PEq = ({ k }: { k: ReactNode }): ReactElement => (
  <span className="text-[1.7rem] font-extrabold"><span style={{ color: PP_Y }}>y</span><span className="text-zinc-300"> = </span><span style={{ color: PP_K }}>{k}</span><span style={{ color: PP_X }}>x</span></span>
);
export const PpRow = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[1.5rem] font-extrabold text-zinc-300 max-w-full">{children}</span>;
export const PpStack = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-col items-center gap-2.5 max-w-full">{children}</span>;
