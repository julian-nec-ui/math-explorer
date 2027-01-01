"use client";

// (refactor step E6, moved from TestDemo.tsx as it was) Show me how: Autoplay | Step by step, « Play » and its hint, Close
import { KeyIcon, KeyWords } from '../../ui/KeyIcon';
import { type Dispatch, type SetStateAction, type RefObject } from 'react';
import { voiceHush, voicePause, voiceResume, voiceSay } from '../../explorer/voice';
import { VoiceControls } from '../../explorer/VoiceControls';
import { setAway } from '../../math/timing';
import { type Question } from '../model/additionModel';
import { FitScale, SlideToggle } from '../../explorer/ModeToggle';
import { DemoStep } from '../demoSteps';
import { CLOSE, NAV, PAUSE, RESUME, Steady } from '../testUi';
import { CloseX } from '@/components/ui/CloseX';
import { SWITCH_MS, SWITCH_MOTION, HINT_TEXT, HINT_KEY } from './demoParts';
import type { ReactElement } from 'react';
import type { AdditionTest } from '../useAdditionTest';

export type DemoControlsIn = {
  done: boolean;
  stepMode: boolean;
  pickMode: (m: "auto" | "step") => void;
  setHelp: Dispatch<SetStateAction<"first" | "again" | null>>;
  playing: boolean;
  items: { q: Question; n: number; s: DemoStep; }[];
  i: number;
  setPaused: Dispatch<SetStateAction<boolean>>;
  announce: (at: number) => void;
  go: (target: number) => void;
  prevOff: boolean;
  nextOff: boolean;
  paused: boolean;
  started: boolean;
  hintMark: (w: number) => string;
  startPlay: () => void;
  awayRef: RefObject<boolean>;
  setNonce: Dispatch<SetStateAction<number>>;
  hint: "off" | "on" | "leaving";
  hintRef: RefObject<HTMLSpanElement | null>;
  hintDx: number;
  triRef: RefObject<HTMLSpanElement | null>;
  hintWord: (w: string, n: number) => ReactElement;
  voiceOn: boolean;
  setHint: Dispatch<SetStateAction<"off" | "on" | "leaving">>;
  setHintClosed: Dispatch<SetStateAction<boolean>>;
  t: AdditionTest;
  setAskWasPaused: Dispatch<SetStateAction<boolean>>;
  setAskClose: Dispatch<SetStateAction<boolean>>;
};

export function demoControls({ done, stepMode, pickMode, setHelp, playing, items, i, setPaused, announce, go, prevOff, nextOff, paused, started, hintMark, startPlay, awayRef, setNonce, hint, hintRef, hintDx, triRef, hintWord, voiceOn, setHint, setHintClosed, t, setAskWasPaused, setAskClose }: DemoControlsIn) {
  // (on a phone: the switch takes the whole row, the buttons go under it)
  const modeSwitch = !done && (
    <div className="flex items-center gap-(--k-gap) max-sm:w-full low:w-auto! low:shrink-0">
      <SlideToggle value={stepMode ? 'step' : 'auto'} options={['auto', 'step']} labels={[<FitScale key="a">Autoplay</FitScale>, <FitScale key="s">Step by step</FitScale>]} onChange={pickMode} ms={SWITCH_MS} className="w-[14rem] max-sm:w-auto max-sm:flex-1 max-sm:min-w-0 max-sm:max-w-[16rem] max-sm:low:w-[12.5rem]! max-sm:low:flex-none!"
        ariaLabel={stepMode ? 'Step by step (switch to autoplay)' : 'Autoplay (switch to step by step)'} />
      {/* (Julian) ? tells about the mode it is in (Autoplay / Step by step); while Autoplay plays it is off — pause first */}
      <button type="button" aria-label={stepMode ? 'How Step by step works' : 'How Autoplay works'} title={stepMode ? 'How Step by step works' : 'How Autoplay works'} onClick={() => setHelp('again')} disabled={!stepMode && playing}
        className="shrink-0 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center w-[1.875rem] h-[1.875rem] rounded-full border border-[#4a5059] bg-linear-[180deg,#3a3f46,#23262c] text-[0.95rem] font-black text-zinc-200 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_4px_rgba(0,0,0,0.4)] hover:text-white hover:brightness-125 active:scale-95 transition-[filter,transform]">?</button>
    </div>
  );
  const controls = (
    <div className="flex flex-wrap low:flex-nowrap items-center gap-(--k-gap)">
      {/* (Julian) « » first (a step back, a step on), then Pause / Play, then Close; « » only when it stands still — paused, or at the end */}
      <button type="button" aria-label="Previous step" title="Previous step" className={NAV} onClick={() => { const at = Math.max(0, Math.min(items.length - 1, i - 1)); setPaused(true); announce(at); go(at); }} disabled={prevOff}><KeyIcon n="back" /></button>
      <button type="button" aria-label="Next step" title="Next step" className={NAV} onClick={() => { const at = Math.min(items.length, i + 1); setPaused(true); announce(at); go(at); }} disabled={nextOff}><KeyIcon n="next" /></button>
      {/* (Julian) with its icon, as the explanations' Pause / Resume: ⏸ amber while it plays, ▶ green while it stands still */}
      {/* (Step by step: no Pause / Play — only « ». Julian: it goes with the switch, in the same 850ms — wiped out from
          left to right while Close slides left into its place (its room shrinks to nothing, the gap too); back on
          Autoplay the other way round. It keeps its look while it goes) */}
      <span aria-hidden={stepMode || undefined} className={`grid transition-[grid-template-columns,margin] ${stepMode ? 'grid-cols-[0fr] -mr-1 sm:-mr-2 pointer-events-none' : 'grid-cols-[1fr]'}`} style={SWITCH_MOTION}>
        <span className="relative min-w-0">
          <button type="button" data-demo-play tabIndex={stepMode ? -1 : undefined} className={`${paused && !stepMode ? RESUME : PAUSE} ${!started && !stepMode ? `animate-play-hint ${hintMark(1) ? 'scale-100 brightness-125' : 'scale-[0.9]'} relative z-20` : ''}`} onClick={() => { if (!started) { startPlay(); return; } if (paused && awayRef.current) { awayRef.current = false; setAway(false); voiceHush(); voiceResume(); setNonce(x => x + 1); setPaused(false); return; } if (paused) voiceResume(); else voicePause(); setPaused(p => !p); }} disabled={done || hint === 'leaving'}
            style={{ transitionProperty: 'clip-path, transform, box-shadow, filter, scale', transitionDuration: `${SWITCH_MS}ms, 150ms, 150ms, 150ms, 300ms`, transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1), ease-out, ease-out, ease-out, ease-out', clipPath: stepMode ? 'inset(-1rem 0 -1rem 100%)' : 'inset(-1rem)' }}>
            {/* (it. 592, Julian) once started, a pause is resumed: Resume, not Play — Play only before the start */}
            {/* (Julian) Play and Pause the same width — what is beside it never moves (the ring: scale only, no layout) */}
            <Steady widest={[<span key="pa" className="inline-flex items-center gap-1.5"><KeyIcon n="pause" />Pause</span>, <span key="pl" className="inline-flex items-center gap-1.5"><KeyIcon n="play" />Play</span>, <span key="re" className="inline-flex items-center gap-1.5"><KeyIcon n="play" />Resume</span>]}>
              <span className="inline-flex items-center justify-center gap-1.5"><KeyIcon n={paused && !stepMode ? 'play' : 'pause'} />{paused && !stepMode ? (started ? 'Resume' : 'Play') : 'Pause'}</span>
            </Steady>
          </button>
          {hint !== 'off' && !stepMode && (
            <span ref={hintRef} role="status" style={{ marginLeft: hintDx }} className={`${hint === 'leaving' ? 'animate-hint-out' : 'animate-hint-in'} absolute z-40 left-1/2 top-[calc(100%+0.97rem)] -translate-x-[calc(50%+1rem)] flex items-center gap-1.5 whitespace-nowrap max-sm:whitespace-normal max-sm:w-[12rem] max-sm:flex-wrap max-sm:justify-center max-sm:text-center max-sm:gap-y-1 max-sm:text-[0.8rem] rounded-xl border border-[#a7f3be] bg-linear-[160deg,#3b4048_0%,#272b32_45%,#1b1e23_100%] pl-3 pr-[calc(28px+0.5rem)] py-[calc(0.5rem+1px)] text-[0.9rem] font-black uppercase tracking-[0.08em] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-1px_0_rgba(0,0,0,0.5),0_0.6rem_1.4rem_rgba(0,0,0,0.6)]`}>
              {/* its pointer, up at Play */}
              {/* (Julian) a triangle only — big, no bar under it (it. 194) — in the green of Play's glowing ring — under Play's middle (the balloon itself is 1rem to the left) */}
              <span aria-hidden="true" ref={triRef} style={{ left: `calc(50% + 1rem - ${hintDx}px)` }} className="animate-tri-pulse absolute bottom-full -translate-x-1/2 w-0 h-0 border-x-[0.62rem] border-x-transparent border-b-[0.815rem] border-b-[#86efa3]" />
              {hintWord('Press', 0)}
              <button type="button" onClick={startPlay} disabled={hint === 'leaving'} aria-label="Play"
                className={`inline-flex items-center gap-1 uppercase rounded-md border border-[#145c2a] hover:brightness-[0.82] transition-[filter,scale] duration-150 ${hintMark(1) === 'saying' ? 'brightness-125 scale-110' : ''} bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%] px-1.5 py-[0.1rem] text-[0.68rem] tracking-[0.06em] text-white cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(0,0,0,0.25),0_2px_0_rgba(0,0,0,0.45)] active:translate-y-px`} style={{ textShadow: '0 1px 1px rgba(0,0,0,0.45)' }}>
                <svg viewBox="0 0 12 12" className="w-2 h-2" aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>Play
              </button>
              <span>{['to', 'start', 'the', 'demo'].map((w, n) => <span key={w}>{n ? ' ' : ''}{hintWord(w, n + 2)}</span>)}</span>
              {/* (it. 315) 🔊 and the voice menu here too, before the demo starts */}
              <VoiceControls on={voiceOn} onPicked={() => { voiceResume(); voiceSay(HINT_TEXT, HINT_KEY); }} className="-my-1 normal-case tracking-normal" />
              {/* (it. 524, Julian) the red ✕ of every window, in the balloon's corner */}
              <CloseX radius="0.75rem" onClick={() => { setHint('off'); setHintClosed(true); voiceHush(); }} />
            </span>
          )}
        </span>
      </span>
      <button type="button" className={`${CLOSE} z-10`} onClick={() => { if (done) { t.endDemo(); return; } setAskWasPaused(paused); setPaused(true); voicePause(); setAskClose(true); }}><KeyWords n="close" t="Close" /></button>
    </div>
  );
  return { modeSwitch, controls };
}
