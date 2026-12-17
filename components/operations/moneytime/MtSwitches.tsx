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

function Pills({ opts, value, onPick, disabled, label, small = false, fill = false }: { opts: [MtMode | 'time', string][]; value: string; onPick: (v: string) => void; disabled: boolean; label: string; small?: boolean; fill?: boolean }): ReactElement {
  return (
    <div role="radiogroup" aria-label={label} className={`${fill ? 'flex w-full' : 'inline-flex'} rounded-full border border-zinc-700 bg-zinc-900/80 p-[3px] ${disabled ? 'opacity-50' : ''}`}>
      {opts.map(([v, t]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} disabled={disabled} onClick={() => onPick(v)}
          className={`${fill ? 'flex-auto px-1 py-[4px] text-[0.66rem] tracking-wide' : small ? 'px-2.5 py-[3px] text-[0.66rem] tracking-wider' : 'px-3 sm:px-4 py-[5px] text-[0.72rem] sm:text-[0.78rem] tracking-wider'} whitespace-nowrap rounded-full font-black uppercase transition-colors duration-200 ${value === v ? (v === 'money' ? 'bg-[#d4a017] text-[#1a1200]' : 'bg-sky-400 text-[#06243a]') : 'text-zinc-400 hover:text-zinc-100 cursor-pointer'} disabled:cursor-default`}>{t}</button>
      ))}
    </div>
  );
}

/** Money | Time (and Read clock | Read digital for Time); `which`: only the first or the second switch */
export function MtSwitch({ which, disabled, small = false, fill = false }: { which: 'kind' | 'clock'; disabled: boolean; small?: boolean; fill?: boolean }): ReactElement | null {
  const mode = useMtMode();
  const time = mode !== 'money';
  if (which === 'kind') return <Pills small={small} fill={fill} label="Money or time" opts={[['money', 'Money'], ['time', 'Time']]} value={time ? 'time' : 'money'} disabled={disabled} onPick={x => { explainClear(true); setMtMode(x === 'money' ? 'money' : 'clock'); }} />;
  if (!time) return null;
  return <Pills small={small} fill={fill} label="Which clock to read" opts={[['clock', 'Read clock'], ['digital', 'Read digital']]} value={mode} disabled={disabled} onPick={x => { explainClear(true); setMtMode(x as MtMode); }} />;
}
