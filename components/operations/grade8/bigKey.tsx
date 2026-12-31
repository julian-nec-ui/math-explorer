"use client";

// The boards' keys (ui/keys.css `mxb`, `mxq`): the one big key of a board, and the keys that pick and stay
import { fracNodes } from '../../math/inlineFrac';
import '../../ui/keys.css';
import { type ButtonHTMLAttributes, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { KeyIcon, type KeyIconName } from '../../ui/KeyIcon';

/** (it. 1072, Julian: "the keys in Square Roots' tone") a lesson's colour as its keys wear it: the same hue, never more than 40% strong, 60–66% light */
export function calm(c: string): string {
  if (!/^#[\da-f]{6}$/i.test(c)) return c;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4, s = !d ? 0 : d / (1 - Math.abs(2 * l - 1));
  return `hsl(${Math.round(h * 60)} ${Math.round(Math.min(s, 0.4) * 100)}% ${Math.round(Math.min(0.66, Math.max(0.6, l)) * 100)}%)`;
}
export const keyC = (c: string): CSSProperties => ({ '--c': calm(c) } as CSSProperties);
export function BigKey({ children, c, icon, small = false, onClick }: { children: ReactNode; c: string; icon?: KeyIconName; small?: boolean; onClick: () => void }): ReactElement {
  return <button type="button" data-big-key onClick={onClick} className={`mxb flex-1 max-w-[19rem] ${small ? 'is-small' : ''}`} style={keyC(c)}>{icon && <KeyIcon n={icon} />}<span>{children}</span></button>;
}
export function PickKey({ on, c, className = '', style, ...rest }: { on: boolean; c: string } & ButtonHTMLAttributes<HTMLButtonElement>): ReactElement {
  return <button type="button" aria-pressed={on} {...rest} className={`mxq ${on ? 'is-on' : ''} ${className}`} style={{ ...keyC(c), ...style }} />;
}
/** a number tried with a slider, and what it says */
export function TryBar({ x, lo, hi, step = 0.5, c, small, label, name, onX, children }: { /** what stands before the slider, if it is not x */ name?: string; x: number; lo: number; hi: number; step?: number; c: string; small: boolean; label: string; onX: (x: number) => void; children?: ReactNode }): ReactElement {
  return (
    <label className={`w-full max-w-[44rem] flex items-center gap-3 font-extrabold ${small ? 'text-[0.85rem]' : 'text-[1rem]'} text-slate-200 tabular-nums`}>
      <span className="shrink-0 w-[4.6em] text-right whitespace-nowrap">{name ? fracNodes(name) : <>x = {x < 0 ? `−${-x}` : x}</>}</span>
      <input type="range" data-try-x min={lo} max={hi} step={step} value={x} aria-label={label} className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-7'}`} style={{ accentColor: c }} onChange={e => onX(Number(e.target.value))} />
      {children}
    </label>
  );
}
/** what the slider says: a small raised plate, green when it is right */
export const Plate = ({ ok, c, w, children }: { ok?: boolean; c?: string; w?: string; children: ReactNode }): ReactElement => {
  const k = calm(ok === undefined ? c ?? '#a78bfa' : ok ? '#4ade80' : '#f87171');
  return <span aria-live="polite" className="shrink-0 rounded-[0.6rem] px-[0.6em] py-[0.28em] text-center text-[0.95em] font-black whitespace-nowrap text-[#0a1016]" style={{ minWidth: w, background: `linear-gradient(180deg, color-mix(in srgb, ${k} 45%, white), ${k} 55%, color-mix(in srgb, ${k} 78%, black))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 color-mix(in srgb, ${k} 40%, black), 0 5px 7px rgba(0,0,0,.45)` }}>{children}</span>;
};
