"use client";

import type { ReactElement, ReactNode } from 'react';
import { FitScale } from './ModeToggle';

// Explain to Me, New Numbers and Stop. `wide`: in the controls column from md up, Explain to Me takes a whole row
// (New Numbers and Stop share the next one), since the column is only as wide as INTEGER / FLOAT / Redo
// `locked` (Julian, phone): a digit or a digit-count drum is grown to be turned, so all three are off for now
// (it. 430, Julian) the frame around a group of buttons (Explain to Me / New Numbers / Stop, and Pause / Prev / Next):
// a deep teal edge with a faint light on top, on every size
export const GROUP_BOX = 'bg-zinc-800/50 border border-[#2f6574]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(0,0,0,0.35)]';
export function ActionButtons({ wide, label, busy, explainDisabled, title, onExplain, onNew, onStop, locked = false, newLabel = 'New Numbers', player, extra }: { extra?: ReactNode; player?: ReactNode; newLabel?: string; wide: boolean; label: string; busy: boolean; explainDisabled: boolean; title?: string; onExplain: () => void; onNew: () => void; onStop: () => void; locked?: boolean }): ReactElement {
  // In the column the buttons share its width, so they keep a small padding
  const pad = wide ? 'px-2' : 'px-2 sm:px-5 lg:px-4';
  // (it. 430: the words 12px from sm up too, as on a phone; Stop narrower so the band stays as wide)
  const padStop = wide ? 'px-2' : 'px-2 sm:px-3';
  // (Julian) on a phone, in the band under the controls: each button as wide as before (a third of the row less the old
  // padding and gaps: 42px), the text inside 30% bigger, 24% less tall (40px → 30.4px; 32px → 24.3px from sm)
  // (Julian, it. 297: the text 30% smaller — 14.3px → 10px —, as tall as Pause / Prev / Next above them, aligned with them)
  // (it. 298: the text exactly as Pause / Prev / Next's — 12px, black, upper case, 1.5px apart — and their corners, rounded-lg;
  // the same size of button)
  // (it. 429, Julian: NEW NUMBERS was drawn smaller than the rest — 88% — to fit a third of the row) Stop is narrower
  // (3.5rem: STOP fits it at full size) and Explain to Me / New Numbers share the rest, so all three are 12px
  const phoneBase = wide ? 'phone:text-xs! phone:font-black! phone:uppercase phone:tracking-[1.5px] phone:rounded-lg! phone:h-[1.9rem]! phone:px-1! phone:landscape:px-[0.375rem]!' : '';
  // (Explain to Me's words are a little longer: it takes 0.25rem of New Numbers' half)
  const phone = wide ? `${phoneBase} phone:w-[calc((100%-1rem-3.5rem)/2+0.25rem)]` : '';
  const phoneNew = wide ? `${phoneBase} phone:w-[calc((100%-1rem-3.5rem)/2-0.25rem)]` : '';
  const phoneStop = wide ? `${phoneBase} phone:w-14` : '';
  // (upper case "EXPLAIN TO ME" is wider than "PAUSE": on the narrowest phones it is drawn a little smaller, only when it
  // doesn't fit — never wider than its button)
  // (it. 302: upright too — 6px of air each side of the text)
  const fit = (t: string) => (wide ? <FitScale pad={12}>{t}</FitScale> : t);
  // (Julian) under the pointer the three get a little darker (their gradients darker), not lighter; the rest of the hover
  // (bigger, the glow) as before
  return (
    <>
      {/* (it. 445, Julian: the balloon fell under the player bar at the bottom) while an explanation runs, Explain to Me
          and New Numbers (both off then) give their place to Pause, « and » — Stop stays */}
      {player ?? (<>
                <button
              type="button"
              onClick={onExplain}
              disabled={explainDisabled || locked}
              title={title}
              className={`${wide ? 'md:col-span-2 ' : ''}h-10 sm:h-8 ${pad} inline-flex items-center justify-center whitespace-nowrap rounded-xl text-[11px] sm:text-xs ${phone} font-bold leading-none text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.3)] border transition-all hover:scale-105 border-[#1b55b8] bg-linear-to-l from-[#22b8d6] to-[#1d5fd1] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_6px_rgba(0,0,0,0.35)] hover:from-[#1c9fba] hover:to-[#1850b4] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_14px_rgba(34,184,214,0.45)] active:translate-y-px active:shadow-[inset_0_1px_0_rgba(255,255,255,0.15),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_2px_rgba(0,0,0,0.35)] disabled:bg-none disabled:bg-zinc-700 disabled:border-zinc-600 disabled:text-zinc-500 disabled:shadow-none disabled:text-shadow-none disabled:hover:scale-100 disabled:active:translate-y-0`}
            >
              {fit(label)}
            </button>
                <button
              type="button"
              disabled={busy || locked}
              // (Julian) New Numbers in his #31b5a1, darker towards the middle (under the white text); the rest as before
              onClick={onNew}
              className={`h-10 sm:h-8 ${pad} inline-flex items-center justify-center whitespace-nowrap rounded-xl text-[11px] sm:text-xs ${phoneNew} font-bold leading-none text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.3)] border transition-all hover:scale-105 border-[#1d6e62] hover:bg-[radial-gradient(ellipse_70%_85%_at_50%_50%,color-mix(in_srgb,#31b5a1_42%,black)_0%,color-mix(in_srgb,#31b5a1_62%,black)_45%,color-mix(in_srgb,#31b5a1_86%,black)_100%)] bg-[radial-gradient(ellipse_70%_85%_at_50%_50%,color-mix(in_srgb,#31b5a1_50%,black)_0%,color-mix(in_srgb,#31b5a1_72%,black)_45%,#31b5a1_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_6px_rgba(0,0,0,0.35)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_14px_rgba(49,181,161,0.35)] active:translate-y-px active:shadow-[inset_0_1px_0_rgba(255,255,255,0.15),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_2px_rgba(0,0,0,0.35)] disabled:opacity-60 disabled:hover:shadow-none disabled:hover:bg-[radial-gradient(ellipse_70%_85%_at_50%_50%,color-mix(in_srgb,#31b5a1_50%,black)_0%,color-mix(in_srgb,#31b5a1_72%,black)_45%,#31b5a1_100%)] disabled:hover:scale-100 disabled:active:translate-y-0`}
            >
              {fit(newLabel)}
            </button>
      </>)}
                <button
              type="button"
              onClick={onStop}
              disabled={!busy || locked}
              className={`h-10 sm:h-8 ${padStop} inline-flex items-center justify-center whitespace-nowrap rounded-xl text-[11px] sm:text-xs ${phoneStop} font-bold leading-none text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.3)] border transition-all hover:scale-105 border-[#9a1c1c] bg-linear-to-l from-[#f04a4a] to-[#9c1a1a] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_6px_rgba(0,0,0,0.35)] hover:from-[#d63a3a] hover:to-[#841515] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_14px_rgba(211,50,50,0.45)] active:translate-y-px active:shadow-[inset_0_1px_0_rgba(255,255,255,0.15),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_2px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:hover:shadow-none disabled:hover:from-[#f04a4a] disabled:hover:to-[#9c1a1a] disabled:hover:scale-100 disabled:active:translate-y-0`}
            >
              {fit('Stop')}
            </button>
      {/* (it. 803) All steps, after Stop (AllStepsButton) */}
      {extra}
    </>
  );
}
