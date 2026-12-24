"use client";

import { Fragment, type ReactElement } from 'react';
import { FactorChip, Mul, SmallEq, type primeFactors } from './model';

// (it. 559) the LCM's rows (prime factors, or lists of multiples), moved unchanged from FractionBoard.tsx
// (plain functions, not components: the board's elements stay exactly as they were)
export type FactState = { rows: number; shown: number[]; power: boolean[]; pick: boolean; lcmRow: boolean; lcm: number; values: boolean; result: boolean };
export type MultiplesState = { a: (number | null)[]; b: (number | null)[]; common: number | null };
export type FactorRow = { d: number; pf: ReturnType<typeof primeFactors>; flat: number[]; hasPower: boolean };
export type LcmPick = { p: number; e: number; row: number };

export function primeFactorRows({ fact, fRows, lcmPicks, picked, pastLcm, reg, D }: { fact: FactState; fRows: FactorRow[]; lcmPicks: LcmPick[]; picked: (row: number, p: number) => boolean; pastLcm: boolean; reg: (k: string) => (el: HTMLElement | null) => void; D: number }): ReactElement {
  return (
    <div data-follow-done={pastLcm || undefined} className="mt-4 grid grid-cols-1 sm:grid-cols-[auto_auto] items-center gap-x-3 gap-y-1 sm:gap-y-2">
      {fRows.slice(0, fact.rows).map((row, r) => (
        <div key={r} className="contents">
          <span data-keep-clear className="whitespace-nowrap text-left text-xs font-bold text-zinc-400 mt-1 sm:mt-0">Prime factors of {row.d}:</span>
          <div data-keep-clear className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {row.flat.length === 0 ? <FactorChip p={1} hidden={fact.shown[r] < 1} /> : row.flat.map((p, i) => {
              const firstOfP = row.flat.indexOf(p) === i;
              return (
                <Fragment key={i}>
                  {i > 0 && <Mul hidden={fact.shown[r] <= i} />}
                  <FactorChip p={p} hidden={fact.shown[r] <= i} pick={fact.pick && !row.hasPower && firstOfP && picked(r, p)} refFn={!row.hasPower && firstOfP ? reg(`pf${r}-${p}`) : undefined} />
                </Fragment>
              );
            })}
            {row.hasPower && fact.power[r] && (
              <>
                <SmallEq />
                {row.pf.map(({ p, e }, i) => (
                  <Fragment key={p}>
                    {i > 0 && <Mul />}
                    <FactorChip p={p} e={e} pick={fact.pick && picked(r, p)} refFn={reg(`pf${r}-${p}`)} />
                  </Fragment>
                ))}
              </>
            )}
          </div>
        </div>
      ))}
      {fact.lcmRow && (
        <div className="contents">
          <span data-keep-clear className="whitespace-nowrap text-left text-xs font-bold text-zinc-400 mt-1 sm:mt-0">LCM:</span>
          <div data-keep-clear className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {lcmPicks.map((k, i) => (
              <Fragment key={k.p}>
                {i > 0 && <Mul hidden={fact.lcm <= i} />}
                <FactorChip p={k.p} e={k.e} hidden={fact.lcm <= i} refFn={reg(`lcm${i}`)} />
              </Fragment>
            ))}
            {fact.values && (
              <>
                <SmallEq />
                {lcmPicks.map((k, i) => (
                  <Fragment key={k.p}>
                    {i > 0 && <Mul />}
                    <FactorChip p={k.p ** k.e} />
                  </Fragment>
                ))}
              </>
            )}
            {fact.result && <><SmallEq /><FactorChip p={D} pick /></>}
          </div>
        </div>
      )}
    </div>
  );
}

export function multiplesRows({ multiples, d1, d2, pastLcm }: { multiples: MultiplesState; d1: number; d2: number; pastLcm: boolean }): ReactElement {
  return (
    <div data-follow-done={pastLcm || undefined} className="mt-4 grid grid-cols-1 sm:grid-cols-[auto_auto] items-center gap-x-3 gap-y-1 sm:gap-y-2">
      {[{ d: d1, list: multiples.a, id: 'a' }, { d: d2, list: multiples.b, id: 'b' }].map(row => (
        <div key={row.id} className="contents">
          <span data-keep-clear className="whitespace-nowrap text-left text-xs font-bold text-zinc-400 mt-1 sm:mt-0">Multiples of {row.d}:</span>
          <div data-keep-clear className="flex justify-end gap-1 sm:gap-1.5">
            {row.list.map(v => (v === null ? (
              <span key="dots" aria-label="and so on" className="min-w-6.5 h-6.5 sm:min-w-8 sm:h-7 flex items-center justify-center text-sm sm:text-base font-black tracking-wider text-zinc-500 animate-pop-in">…</span>
            ) : (
              <span key={v} className={`min-w-6.5 h-6.5 px-1 text-xs sm:min-w-8 sm:h-7 sm:px-1.5 sm:text-sm flex items-center justify-center rounded-md border font-black animate-pop-in transition-colors duration-500 ${multiples.common === v ? 'bg-green-600 border-green-400 text-white shadow-[0_0_12px_rgba(74,222,128,0.6)]' : 'bg-zinc-800 border-zinc-700 text-zinc-300'}`}>
                {v}
              </span>
            )))}
          </div>
        </div>
      ))}
    </div>
  );
}
