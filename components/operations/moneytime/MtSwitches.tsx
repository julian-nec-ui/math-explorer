"use client";

// ——— Money & Time's switch: Money | Time, and for Time, Read clock | Read digital ———
// (it. 882, Julian) out of the board, so the controls column shows it too: on a desktop / tablet (and a phone held
// sideways) under the Explain to Me box, one under the other, each as wide as the box (`fill`: the keys share its width,
// each by its word's length, the letters as on a phone — Read digital fits the column);
// a phone held upright keeps it on the board, in one row at the box's edges (it. 881). Its look is the board's (it. 830).
// (it. 834) a switch pressed after an explanation: its last words ("Done! $0.97") go at once — they were about the
// other picture, and stood over the clock that came in its place
import { type ReactElement } from 'react';
import { explainClear } from '../../math/shared';
import { setMtMode, useMtMode, type MtMode } from './mtMode';

function Pills({ opts, value, onPick, disabled, label, small = false, fill = false, row = false }: { opts: [MtMode | 'time', string][]; value: string; onPick: (v: string) => void; disabled: boolean; label: string; small?: boolean; fill?: boolean; row?: boolean }): ReactElement {
  return (
    <div role="radiogroup" aria-label={label} className={`${fill ? 'flex w-full' : 'inline-flex'} rounded-full border border-zinc-700 bg-zinc-900/80 ${row ? 'h-[1.875rem] items-stretch p-[2px] desk:p-[3px]' : 'p-[3px]'} ${disabled ? 'opacity-50' : ''}`}>
      {opts.map(([v, t]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} disabled={disabled} onClick={() => onPick(v)}
          className={`${row ? 'px-2.5 desk:px-4 text-[10px] tracking-wider' : fill ? 'flex-auto px-1 py-[4px] text-[0.66rem] tracking-wide' : small ? 'px-2.5 py-[3px] text-[0.66rem] tracking-wider' : 'px-3 sm:px-4 py-[5px] text-[0.72rem] sm:text-[0.78rem] tracking-wider'} whitespace-nowrap rounded-full font-black uppercase transition-colors duration-200 ${value === v ? `text-white shadow-[inset_0_2px_4px_rgba(0,0,0,0.45),inset_0_-1px_0_rgba(255,255,255,0.15)] ${v === 'money' ? 'bg-linear-[180deg,#6f5722,#8d7031]' : 'bg-linear-[180deg,#28546f,#366c8b]'}` : 'text-zinc-400 hover:text-zinc-100 cursor-pointer'} disabled:cursor-default`}>{t}</button>
      ))}
    </div>
  );
}

/** Money | Time (and Read clock | Read digital for Time); `which`: only the first or the second switch */
export function MtSwitch({ which, disabled, small = false, fill = false, row = false }: { which: 'kind' | 'clock'; disabled: boolean; small?: boolean; fill?: boolean; /** in the rows over the board (it. 1073): as tall as the other subjects' switches */ row?: boolean }): ReactElement | null {
  const mode = useMtMode();
  const time = mode !== 'money';
  if (which === 'kind') return <Pills small={small} fill={fill} row={row} label="Money or time" opts={[['money', 'Money'], ['time', 'Time']]} value={time ? 'time' : 'money'} disabled={disabled} onPick={x => { explainClear(true); setMtMode(x === 'money' ? 'money' : 'clock'); }} />;
  if (!time) return null;
  return <Pills small={small} fill={fill} row={row} label="Which clock to read" opts={[['clock', 'Read clock'], ['digital', 'Read digital']]} value={mode} disabled={disabled} onPick={x => { explainClear(true); setMtMode(x as MtMode); }} />;
}
