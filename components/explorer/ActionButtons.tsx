"use client";

import type { ReactElement, ReactNode } from 'react';
import { KeyIcon, type KeyIconName } from '../ui/KeyIcon';
import { FitScale } from './ModeToggle';

// Explain to Me, New Numbers and Stop. `wide`: in the controls column from md up, Explain to Me takes a whole row
// (New Numbers and Stop share the next one), since the column is only as wide as INTEGER / FLOAT / Redo
// `locked` (Julian, phone): a digit or a digit-count drum is grown to be turned, so all three are off for now
// (it. 430, Julian) the frame around a group of buttons (Explain to Me / New Numbers / Stop, and Pause / Prev / Next):
// a deep teal edge with a faint light on top, on every size
// (it. 953, Julian) opaque, the same colour it showed over the page (was zinc-800 at 50%): what scrolls under it stays hidden
export const GROUP_BOX = 'bg-[#1f2026] border border-[#2f6574]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(0,0,0,0.35)]';
export function ActionButtons({ stopOn = false, wide, col = false, label, busy, explainDisabled, title, onExplain, onNew, onStop, locked = false, newLabel = 'New Numbers', player, extra }: { stopOn?: boolean; col?: boolean; extra?: ReactNode; player?: ReactNode; newLabel?: string; wide: boolean; label: string; busy: boolean; explainDisabled: boolean; title?: string; onExplain: () => void; onNew: () => void; onStop: () => void; locked?: boolean }): ReactElement {
  // (it. 1070, Julian — the keys' mock-ups) the three as `mxk` keys (ui/keys.css): their own colours, calmer, an icon beside the words;
  // on a phone held upright no icon (`mxk-words`) — with it Stop fell on a second row —, the heights and widths as before.
  // `wide`: in the controls column they share its width — on a phone Stop 4rem, Explain to Me / New Numbers the rest (its words are a
  // little longer: 0.25rem of New Numbers' half); a label that doesn't fit is drawn a little smaller, never wider than its key
  // (a tablet, a small desktop: in the column `mxk-col`, a little smaller, so the frame ends before the drums)
  // (a phone on its side: the three share the row by their words, icons and all — 12 px words, as before)
  const side = 'phone:landscape:flex-auto';
  const w = (rest: string) => (wide ? `${col ? 'mxk-col' : ''} ${rest}` : '');
  const inner = (icon: KeyIconName, t: string) => { const s = <span className="inline-flex items-center gap-[0.4em]"><KeyIcon n={icon} />{t}</span>; return wide ? <FitScale pad={18}>{s}</FitScale> : s; };
  const key = 'mxk mxk-band mxk-words';
  return (
    <>
      {/* (it. 445, Julian: the balloon fell under the player bar at the bottom) while an explanation runs, Explain to Me
          and New Numbers (both off then) give their place to Pause, « and » — Stop stays */}
      {player ?? (<>
        <button type="button" onClick={onExplain} disabled={explainDisabled || locked} title={title} className={`${key} mxk-ex ${w(`md:col-span-2 phone:portrait:w-[calc((100%-1rem-4rem)/2+0.25rem)] ${side}`)}`}>
          {inner('explain', label)}
        </button>
        <button type="button" onClick={onNew} disabled={busy || locked} className={`${key} mxk-nw ${w(`phone:portrait:w-[calc((100%-1rem-4rem)/2-0.25rem)] ${side}`)}`}>
          {inner('dice', newLabel)}
        </button>
      </>)}
      <button type="button" onClick={onStop} disabled={!(busy || stopOn) || locked} className={`mxk mxk-band ${player ? 'mxk-signs' : 'mxk-words'} mxk-st ${w(player ? 'phone:flex-1 phone:min-w-0' : `phone:portrait:w-16 ${side}`)}`}>
        {player ? <><KeyIcon n="stop" /><span className="mxk-t">Stop</span></> : inner('stop', 'Stop')}
      </button>
      {/* (it. 803) All steps, after Stop (AllStepsButton) */}
      {extra}
    </>
  );
}
