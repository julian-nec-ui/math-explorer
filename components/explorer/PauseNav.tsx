"use client";

// (it. 494, refactor) Pause / Prev / Next, moved out of ControlsColumn.tsx unchanged
import { type ReactElement, type RefObject } from 'react';

// (it. 431, Julian: the two groups swapped) Pause / Prev / Next as one piece: in the controls column (stacked layouts), or
// on the title's row in the header (`header`: the three side by side), where Explain to Me / New Numbers / Stop were
export function PauseNav({ testing = false, isAnimating, seeking, paused, onTogglePause, canPrev, canNext, onPrev, onNext, navRef, header = false, compact = false }: { compact?: boolean; testing?: boolean; isAnimating: boolean; seeking: boolean; paused: boolean; onTogglePause: () => void; canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void; navRef?: RefObject<HTMLDivElement | null>; header?: boolean }): ReactElement {
  return (
    <>
      {/* Pause / Resume (Julian): freezes the explanation exactly where it is, and goes on from there. Amber
          (Pause) / green (Resume), darker, a metallic gradient from left to right, slightly 3D, with a shadow; pressed, it sinks in and springs
          back. Only while an explanation runs */}
      <button data-enter
        type="button"
        onClick={onTogglePause}
        disabled={!isAnimating || seeking}
        aria-pressed={paused}
        title={paused ? 'Go on from here' : 'Stop for a moment, exactly here'}
        className={`${testing ? 'hidden!' : ''} shrink-0 phone:flex-1 phone:min-w-0 phone:landscape:px-[0.375rem] phone:h-[1.9rem] phone:px-1 flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-black uppercase tracking-[1.5px] text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100 ${paused ? 'border-[#145c2a] bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%]' : 'border-[#7a5200] bg-linear-[90deg,#b07a00_0%,#d69a0a_35%,#f0bd3a_55%,#c88a00_80%,#946400_100%]'}`}
      >
        {paused ? (
          <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>
        ) : (
          <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true"><rect x="2.5" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /><rect x="7" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /></svg>
        )}
        {paused ? 'Resume' : 'Pause'}
      </button>
      {/* (testing mode: not here — the test has its own «» beside "Question N / 18", Julian) */}
      {/* Prev / Next (Julian): under Pause, made exactly like it (the same 3D look, shadows, push), #104070 with a #40668c metallic gradient, white text and double chevrons.
          While paused, or once the explanation is finished: one step back / on (see prevStep / nextStep) */}
      <div ref={navRef} className={`${testing ? 'hidden!' : ''} ${header ? 'contents' : 'shrink-0 grid grid-cols-2 gap-2 phone:contents'}`}>
        {([['prev', 'Prev', canPrev, onPrev, 'One step back'], ['next', 'Next', canNext, onNext, 'One step on']] as const).map(([k, label, can, go, hint]) => (
          <button
            key={k}
            type="button"
            onClick={go}
            disabled={!can}
            title={hint}
            aria-label={hint}
            className={`flex items-center justify-center gap-1.5 px-2 py-1.5 phone:shrink-0 phone:flex-1 phone:min-w-0 phone:landscape:px-[0.375rem] phone:h-[1.9rem] phone:px-1 rounded-lg border border-[#0a2a4a] bg-linear-[90deg,#0c3460_0%,#104070_30%,#40668c_55%,#185082_78%,#0b2f56_100%] text-white text-xs font-black uppercase tracking-[1.5px] text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100`}
          >
            {k === 'prev' && (
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M8 3.5 3.5 8 8 12.5M13 3.5 8.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
            {compact ? null : label}
            {k === 'next' && (
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M3 3.5 7.5 8 3 12.5M8 3.5 12.5 8 8 12.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </button>
        ))}
      </div>
    </>
  );
}
