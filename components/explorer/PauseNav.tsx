"use client";

// (it. 494, refactor) Pause / Prev / Next, moved out of ControlsColumn.tsx unchanged
import { type ReactElement, type RefObject } from 'react';
import { KeyIcon } from '../ui/KeyIcon';

// (it. 431, Julian: the two groups swapped) Pause / Prev / Next as one piece: in the controls column (stacked layouts), or
// on the title's row in the header (`header`: the three side by side), where Explain to Me / New Numbers / Stop were
export function PauseNav({ testing = false, isAnimating, seeking, paused, onTogglePause, canPrev, canNext, onPrev, onNext, navRef, header = false, compact = false, col = false }: { compact?: boolean; col?: boolean; testing?: boolean; isAnimating: boolean; seeking: boolean; paused: boolean; onTogglePause: () => void; canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void; navRef?: RefObject<HTMLDivElement | null>; header?: boolean }): ReactElement {
  // (it. 1070, Julian) `mxk` keys (ui/keys.css): Pause amber / Resume green, Back and Next the same blue, each with its sign; in the band
  // under the title on a phone held upright only the signs (`compact`), all four on one row
  const signs = `${compact ? 'mxk-signs' : ''} ${col ? 'mxk-col' : ''}`, room = 'shrink-0 phone:flex-1 phone:min-w-0';
  return (
    <>
      {/* Pause / Resume (Julian): freezes the explanation exactly where it is, and goes on from there. Only while one runs */}
      <button data-enter type="button" onClick={onTogglePause} disabled={!isAnimating || seeking} aria-pressed={paused}
        title={paused ? 'Go on from here' : 'Stop for a moment, exactly here'} className={`${testing ? 'hidden!' : ''} mxk mxk-band ${signs} ${paused ? 'mxk-re' : 'mxk-pa'} ${room}`}>
        <KeyIcon n={paused ? 'play' : 'pause'} /><span className="mxk-t">{paused ? 'Resume' : 'Pause'}</span>
      </button>
      {/* (testing mode: not here — the test has its own «» beside "Question N / 18", Julian) */}
      {/* Back / Next: while paused, or once the explanation is finished, one step back / on (see prevStep / nextStep) */}
      <div ref={navRef} className={`${testing ? 'hidden!' : ''} ${header ? 'contents' : 'shrink-0 grid grid-cols-2 gap-2 phone:contents'}`}>
        <button type="button" onClick={onPrev} disabled={!canPrev} title="One step back" aria-label="One step back" className={`mxk mxk-band ${signs} mxk-nv ${room}`}><KeyIcon n="back" /><span className="mxk-t">Back</span></button>
        <button type="button" onClick={onNext} disabled={!canNext} title="One step on" aria-label="One step on" className={`mxk mxk-band ${signs} mxk-nv ${room}`}><span className="mxk-t">Next</span><KeyIcon n="next" /></button>
      </div>
    </>
  );
}
