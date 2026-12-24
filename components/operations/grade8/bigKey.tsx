"use client";

// (it. 1065, Julian: "bevelled edges; the words a little bigger, the key no taller") (it. 1030) the big bevelled button of the boards on the shell (as Union's ∩ / ∪): raised, or pressed in and lit (`on`)
import { type ReactElement, type ReactNode } from 'react';

export function BigKey({ children, c, on = false, small = false, onClick, ...rest }: { children: ReactNode; c: string; on?: boolean; small?: boolean; onClick: () => void; 'aria-pressed'?: boolean }): ReactElement {
  return (
    <button type="button" data-big-key onClick={onClick} {...rest}
      className={`flex-1 max-w-[19rem] inline-flex items-center justify-center gap-[0.5em] rounded-[0.8rem] border font-black tracking-wide whitespace-nowrap cursor-pointer transition-[translate,filter,box-shadow,background] duration-200 hover:brightness-110 active:translate-y-[4px] ${small ? 'px-2 py-2.5 text-[1rem] leading-[1.25]' : 'px-5 py-2.5 text-[1.2rem] leading-[1.25]'} ${on ? 'translate-y-[3px]' : ''}`}
      style={on ? { color: '#07131c', textShadow: '0 1px 0 rgba(255,255,255,.45)', borderColor: `color-mix(in srgb, ${c} 60%, white)`, background: `linear-gradient(180deg, ${c} 0%, color-mix(in srgb, ${c} 72%, white) 100%)`, boxShadow: `inset 0 3px 6px rgba(0,0,0,.32), inset 0 -1px 0 rgba(255,255,255,.55), 0 2px 0 color-mix(in srgb, ${c} 45%, black), 0 0 18px color-mix(in srgb, ${c} 45%, transparent)` }
        : { color: '#07131c', textShadow: '0 1px 0 rgba(255,255,255,.4)', borderColor: `color-mix(in srgb, ${c} 55%, white)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 62%, white) 0%, ${c} 55%, color-mix(in srgb, ${c} 80%, black) 100%)`, boxShadow: `inset 0 0 0 1px rgba(255,255,255,.14), inset 0 3px 0 rgba(255,255,255,.55), inset 3px 0 0 rgba(255,255,255,.22), inset -3px 0 0 rgba(0,0,0,.18), inset 0 -4px 0 rgba(0,0,0,.28), 0 4px 0 color-mix(in srgb, ${c} 48%, black), 0 6px 0 #05080c, 0 11px 15px rgba(0,0,0,.55)` }}>
      {children}
    </button>
  );
}
/** a number tried with a slider, and what it says */
export function TryBar({ x, lo, hi, step = 0.5, c, small, label, onX, children }: { x: number; lo: number; hi: number; step?: number; c: string; small: boolean; label: string; onX: (x: number) => void; children?: ReactNode }): ReactElement {
  return (
    <label className={`w-full max-w-[44rem] flex items-center gap-3 font-extrabold ${small ? 'text-[0.85rem]' : 'text-[1rem]'} text-slate-200 tabular-nums`}>
      <span className="shrink-0 w-[4.6em] text-right">x = {x < 0 ? `−${-x}` : x}</span>
      <input type="range" data-try-x min={lo} max={hi} step={step} value={x} aria-label={label} className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-7'}`} style={{ accentColor: c }} onChange={e => onX(Number(e.target.value))} />
      {children}
    </label>
  );
}
/** what the slider says: a small raised plate, green when it is right */
export const Plate = ({ ok, c, w, children }: { ok?: boolean; c?: string; w?: string; children: ReactNode }): ReactElement => {
  const k = ok === undefined ? c ?? '#a78bfa' : ok ? '#4ade80' : '#f87171';
  return <span aria-live="polite" className="shrink-0 rounded-[0.6rem] px-[0.6em] py-[0.28em] text-center text-[0.95em] font-black whitespace-nowrap text-[#0a1016]" style={{ minWidth: w, background: `linear-gradient(180deg, color-mix(in srgb, ${k} 45%, white), ${k} 55%, color-mix(in srgb, ${k} 78%, black))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 color-mix(in srgb, ${k} 40%, black), 0 5px 7px rgba(0,0,0,.45)` }}>{children}</span>;
};
