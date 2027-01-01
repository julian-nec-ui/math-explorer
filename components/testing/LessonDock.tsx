"use client";

// (it. 1025, Julian: "keep that window at the bottom with the explanation, that it can close and open") the lessons' words
// in the same box as Learning's (VoiceDock): at the screen's bottom, dragged where the child wants it, folded into a
// small square and opened again; in it the words turning gold as they are said, Pause / Resume, Say it again, the
// speaker, Aa and the voices
import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { VoiceDock } from '../explorer/VoiceDock';
import { ROUND, SilentNote, SpeakerToggle, VoiceControls, VoiceOnly } from '../explorer/VoiceControls';
import { setVoiceOn, setVoiceOnly } from '../explorer/voice';

const MINI = 'math-explorer-balloon-mini';
export type LessonDockP = { k: number; words: ReactNode; voiceOn: boolean; hidden: boolean; silent: boolean; waiting: boolean; paused: boolean; canPause: boolean; onPause: () => void; onAgain: () => void; inline?: boolean };
export function LessonDock({ k, words, voiceOn, hidden, silent, waiting, paused, canPause, onPause, onAgain, inline = false }: LessonDockP): ReactElement {
  const dockRef = useRef<HTMLDivElement>(null), boxRef = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const [mini, setMini] = useState(() => { try { return localStorage.getItem(MINI) === '1'; } catch { return false; } });
  const fold = () => setMini(m => { try { localStorage.setItem(MINI, m ? '0' : '1'); } catch { /* storage unavailable */ } return !m; });
  const small = mini && !silent && !inline;
  // (the box grows softly for more words, and softly back)
  const [h, setH] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const m = () => setH(el.offsetHeight);
    m();
    const ro = new ResizeObserver(m);
    ro.observe(el);
    return () => ro.disconnect();
  }, [small, hidden, silent]);
  const body = small ? <span className="flex"><SpeakerToggle k={k} on={voiceOn} onToggle={() => setVoiceOn(!voiceOn)} /></span> : (
    <div className={`flex flex-col gap-1.5 ${inline ? '' : 'min-w-[min(18.7rem,calc(100vw-3rem))] max-[22rem]:min-w-[calc(100vw-4rem)] max-md:low:min-w-[calc(53vw-3.6rem)]'}`}>
      {silent ? <span data-no-pause className="max-w-[18rem] text-[0.92rem] leading-[1.9] text-zinc-200"><SilentNote paused={waiting} onSpeaker={() => setVoiceOn(true)} onWords={() => setVoiceOnly(false)} /></span>
        : !hidden && (
          <div className={`max-h-[30vh] overflow-x-hidden overflow-y-auto [scrollbar-width:none] ${inline ? '' : 'w-[min(22rem,calc(100vw-3rem))] max-[22rem]:w-[calc(100vw-4rem)] max-md:low:w-[calc(53vw-3.6rem)]'}`} style={{ height: h ?? undefined, transition: 'height .55s cubic-bezier(.4,0,.2,1)' }}>
            <div ref={inner} data-say-text className="text-[1rem] low:text-[0.92rem] leading-snug pb-px [text-wrap:pretty] [&_b:not([style])]:text-[#00ccff]" style={voiceOn ? undefined : { color: '#f4f4f5' }}>{words}</div>
          </div>
        )}
      <div className={`flex items-center justify-between gap-1.5 ${inline ? 'flex-wrap' : ''}`}>
        {silent ? <span /> : <VoiceOnly noSpeaker row k={k} say={onAgain} pause={{ paused, toggle: onPause, off: !canPause && !paused }} />}
        <VoiceControls words on={voiceOn} up onPicked={onAgain} />
      </div>
    </div>
  );
  // (in How to use's tour: in its place in the lesson, for the tour's hand and balloon)
  if (inline) return <div data-lesson-balloon className="relative self-center w-fit max-w-full sm:max-w-[36rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] py-[0.55rem] text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]" role="status" aria-live="polite">{body}</div>;
  return (
    <VoiceDock lesson dockRef={dockRef} boxRef={boxRef} small={small} onEnter={() => {}} corner={(
      <button type="button" onClick={fold} aria-label={small ? 'Open the explanation' : 'Make the explanation small'} aria-expanded={!small}
        className={`group relative w-7 h-7 flex items-center justify-center rounded-full ${ROUND} cursor-pointer text-cyan-200 transition-[background-color,scale] duration-200 hover:scale-115 hover:bg-white/10`}>
        <svg viewBox="0 0 12 12" className={`w-3.5 h-3.5 transition-transform duration-300 ${small ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M3.5 2.2 9.3 6 3.5 9.8z" fill="currentColor" /></svg>
      </button>
    )}>{body}</VoiceDock>
  );
}
