"use client";

import type { ReactElement, ReactNode } from 'react';
import { FitScale } from './ModeToggle';

// Explain to Me, New Numbers and Stop. `wide`: in the controls column from md up, Explain to Me takes a whole row
// (New Numbers and Stop share the next one), since the column is only as wide as INTEGER / FLOAT / Redo
// `locked` (Julian, phone): a digit or a digit-count drum is grown to be turned, so all three are off for now
// (it. 430, Julian) the frame around a group of buttons (Explain to Me / New Numbers / Stop, and Pause / Prev / Next):
// a deep teal edge with a faint light on top, on every size
// (it. 953, Julian) opaque, the same colour it showed over the page (was zinc-800 at 50%): what scrolls under it stays hidden
export const GROUP_BOX = 'bg-[#1f2026] border border-[#2f6574]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(0,0,0,0.35)]';
export function ActionButtons({ stopOn = false, wide, label, busy, explainDisabled, title, onExplain, onNew, onStop, locked = false, newLabel = 'New Numbers', player, extra }: { stopOn?: boolean; extra?: ReactNode; player?: ReactNode; newLabel?: string; wide: boolean; label: string; busy: boolean; explainDisabled: boolean; title?: string; onExplain: () => void; onNew: () => void; onStop: () => void; locked?: boolean }): ReactElement {
  // In the column the buttons share its width, so they keep a small padding
  // (it. 889, Julian) in the title's row all of them with Stop's sides (12px from sm up), All steps too (PageStyles.css)
  const pad = wide ? 'px-2' : 'px-2 sm:px-3';
  // (it. 430: the words 12px from sm up too, as on a phone; Stop narrower so the band stays as wide)
  const padStop = wide ? 'px-2' : 'px-2 sm:px-3';
  // (Julian) on a phone, in the band under the controls: each button as wide as before (a third of the row less the old
  // padding and gaps: 42px), the text inside 30% bigger, 24% less tall (40px → 30.4px; 32px → 24.3px from sm)
  // (Julian, it. 297: the text 30% smaller — 14.3px → 10px —, as tall as Pause / Prev / Next above them, aligned with them)
  // (it. 298: the text exactly as Pause / Prev / Next's — 12px, black, upper case, 1.5px apart — and their corners, rounded-lg;
  // the same size of button)
  // (it. 429, Julian: NEW NUMBERS was drawn smaller than the rest — 88% — to fit a third of the row) Stop is narrower
  // (3.5rem: STOP fits it at full size) and Explain to Me / New Numbers share the rest, so all three are 12px
  const phoneBase = wide ? 'phone:text-xs! phone:font-black! phone:uppercase phone:tracking-[0.6px] phone:rounded-lg! phone:h-[1.9rem]! phone:px-1! phone:landscape:px-[0.375rem]!' : '';
  // (Explain to Me's words are a little longer: it takes 0.25rem of New Numbers' half)
  const phone = wide ? `${phoneBase} phone:w-[calc((100%-1rem-4rem)/2+0.25rem)]` : '';
  const phoneNew = wide ? `${phoneBase} phone:w-[calc((100%-1rem-4rem)/2-0.25rem)]` : '';
  // (it. 896, Julian — bevelled sides) Stop 4rem so its word keeps clear of the lit edges; the words 0.6px apart on phones
  const phoneStop = wide ? `${phoneBase} phone:w-16` : '';
  // (upper case "EXPLAIN TO ME" is wider than "PAUSE": on the narrowest phones it is drawn a little smaller, only when it
  // doesn't fit — never wider than its button)
  // (it. 302: upright too — 6px of air each side of the text)
  // (it. 896) 14px of air each side: the words never reach the bevelled, lit edges
  const fit = (t: string) => (wide ? <FitScale pad={28}>{t}</FitScale> : t);
  // (Julian) under the pointer the three get a little darker (their gradients darker), not lighter; the rest of the hover
  // (bigger, the glow) as before
  // (it. 889, Julian) their look in PageStyles.css .mx-act: each colour darker, a gradient across (lighter in the middle)
  // under a gloss (a light upper half, a shaded lower one), the words in etched metallic white; Stop redder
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
              className={`${wide ? 'md:col-span-2 ' : ''}h-10 sm:h-8 ${pad} inline-flex items-center justify-center whitespace-nowrap rounded-xl text-[11px] sm:text-xs ${phone} font-bold leading-none border transition-all hover:scale-105 mx-act mx-act-ex disabled:hover:scale-100`}
            >
              {fit(label)}
            </button>
                <button
              type="button"
              disabled={busy || locked}
              // (Julian) New Numbers in his #31b5a1, darker towards the middle (under the white text); the rest as before
              onClick={onNew}
              className={`h-10 sm:h-8 ${pad} inline-flex items-center justify-center whitespace-nowrap rounded-xl text-[11px] sm:text-xs ${phoneNew} font-bold leading-none border transition-all hover:scale-105 mx-act mx-act-new disabled:hover:scale-100`}
            >
              {fit(newLabel)}
            </button>
      </>)}
                <button
              type="button"
              onClick={onStop}
              disabled={!(busy || stopOn) || locked}
              className={`h-10 sm:h-8 ${padStop} inline-flex items-center justify-center whitespace-nowrap rounded-xl text-[11px] sm:text-xs ${phoneStop} font-bold leading-none border transition-all hover:scale-105 mx-act mx-act-stop disabled:hover:scale-100`}
            >
              {fit('Stop')}
            </button>
      {/* (it. 803) All steps, after Stop (AllStepsButton) */}
      {extra}
    </>
  );
}
