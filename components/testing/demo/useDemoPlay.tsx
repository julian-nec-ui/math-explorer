"use client";

// (refactor step E6, moved from TestDemo.tsx as it was) Show me how: it goes on by itself: a step's time or its voice, held, the page left, the words and the voice both off
import { useEffect, useRef, type Dispatch, type SetStateAction, type RefObject } from 'react';
import { useVoiceOn, useVoiceOnly, useVoiceProg, voiceHush, voicePause, voiceResume, voiceSay } from '../../explorer/voice';
import { useOnlyMorph } from '../../explorer/VoiceControls';
import { setAway } from '../../math/timing';
import { wakeHold } from '../../explorer/wakeLock';
import { type TimesApi } from '../../explorer/TimesTable';
import { type Question } from '../model/additionModel';
import { nodeText, saidMarker } from './said';
import { DemoStep } from '../demoSteps';
import { onHold } from '../../explorer/logoutGuard';
import { MOVE_EXTRA, movesBand, HINT_TEXT, HINT_KEY } from './demoParts';
import type { DemoLesson } from '../TestDemo';

export type UseDemoPlayIn = {
  i: number;
  items: { q: Question; n: number; s: DemoStep; }[];
  paused: boolean;
  lesson: DemoLesson | undefined;
  ttWas: RefObject<number>;
  ttApi: RefObject<TimesApi | null>;
  hasTT: boolean;
  nonce: number;
  stepMode: boolean;
  started: boolean;
  setPaused: Dispatch<SetStateAction<boolean>>;
  setNonce: Dispatch<SetStateAction<number>>;
  textOn: boolean;
  setI: Dispatch<SetStateAction<number>>;
  hint: "off" | "on" | "leaving";
  help: "first" | "again" | null;
};

export function useDemoPlay({ i, items, paused, lesson, ttWas, ttApi, hasTT, nonce, stepMode, started, setPaused, setNonce, textOn, setI, hint, help }: UseDemoPlayIn) {
  const done = i >= items.length;
  const playing = !paused && !done;
  // (a lesson's Show me watched to the end: its tick in the lessons' list)
  const lessonDone = lesson?.onDone;
  useEffect(() => { if (done) lessonDone?.(); }, [done, lessonDone]);
  const cur = items[Math.min(i, items.length - 1)];
  // (it. 484) the times table follows the steps (see ttApi)
  useEffect(() => {
    const was = ttWas.current;
    ttWas.current = i;
    const t = ttApi.current;
    if (!t || !hasTT) return;
    const at = Math.min(i, items.length - 1), n = items[at]?.n;
    let tt: DemoStep['tt'];
    for (let j = at; j >= 0 && items[j].n === n; j--) if (items[j].s.tt) { tt = items[j].s.tt; break; }
    if (!tt) { t.reset(true); return; }
    if (i === was + 1 && items[at].s.tt) t.look(tt.c, tt.r); else t.jump(tt.c, tt.r);
  }, [i, nonce, items, hasTT]); // eslint-disable-line react-hooks/exhaustive-deps
  // (it. 315, Julian) the voice: 🔊 as in Learning (on / off shared); each step said when it is shown; with the voice on,
  // Autoplay goes on only once the step's words have all been said (and its time has passed)
  const voiceOn = useVoiceOn();
  const only = useVoiceOnly() && voiceOn;
  // (it. 450, Julian) the voice and the words both off: Autoplay pauses; either one back on — the step again from its
  // beginning, playing on
  const silent = useVoiceOnly() && !voiceOn;
  const morph = useOnlyMorph<HTMLDivElement>(only ? 1 : silent ? 2 : 0);
  const silentPaused = useRef(false);
  // (it. 467, Julian) the page hidden — the screen off, another app — while it plays: it pauses; back, Play takes the
  // step again from its beginning (Play pulses meanwhile)
  const awayRef = useRef(false);
  // (it. 470) the screen kept on while Show me plays by itself
  useEffect(() => { wakeHold('demo', !stepMode && started && !paused && !done); return () => wakeHold('demo', false); }, [stepMode, started, paused, done]);
  const playRef = useRef({ stepMode, started, paused, done });
  playRef.current = { stepMode, started, paused, done };
  // (it. 593) Log out asking: paused as by Pause; on again if it stays
  const heldRef = useRef(false);
  useEffect(() => onHold(on => {
    const P = playRef.current;
    if (on) { if (!P.stepMode && P.started && !P.paused && !P.done) { voicePause(); setPaused(true); heldRef.current = true; } }
    else if (heldRef.current) { heldRef.current = false; voiceResume(); setPaused(false); }
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onVis = () => {
      const P = playRef.current;
      if (document.visibilityState !== 'hidden' || P.stepMode || !P.started || P.paused || P.done) return;
      voicePause(); setPaused(true); awayRef.current = true; setAway(true);
    };
    // (it. 469) back on the page: said too, with the voice on
    const onBack = () => { if (document.visibilityState === 'visible' && awayRef.current && voiceRef.current) { voiceResume(); voiceSay('Welcome back! Press Resume, and we go on from where we stopped.', 99_469); } };
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('visibilitychange', onBack);
    return () => { document.removeEventListener('visibilitychange', onVis); document.removeEventListener('visibilitychange', onBack); if (awayRef.current) setAway(false); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (silent) { if (!stepMode && started && !paused && !done) { silentPaused.current = true; setPaused(true); } }
    else if (silentPaused.current) { silentPaused.current = false; setNonce(x => x + 1); setPaused(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [silent]);
  const pg = useVoiceProg();
  const voiceRef = useRef(voiceOn);
  voiceRef.current = voiceOn;
  const voiceDone = useRef(true);
  const wantNext = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const stepKey = 1000 + i * 10 + (nonce % 10);
  useEffect(() => {
    wantNext.current = false;
    if (done || !voiceOn || !(textOn || stepMode)) { voiceDone.current = true; return; }
    voiceDone.current = false;
    voiceResume();
    const k = stepKey;
    const { done: said } = voiceSay(nodeText(cur.s.text), k);
    void said.then(() => {
      if (k !== stepKeyRef.current) return;
      voiceDone.current = true;
      if (wantNext.current && !pausedRef.current) { wantNext.current = false; window.setTimeout(() => { if (k === stepKeyRef.current && !pausedRef.current) setI(x => x + 1); }, 600); }
    });
  // (a new step, the step played again, the voice turned on, the explanation shown)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, nonce, voiceOn, textOn, stepMode, done]);
  const stepKeyRef = useRef(stepKey);
  stepKeyRef.current = stepKey;
  const hintMark = (w: number): string => (hint === 'on' ? saidMarker(HINT_TEXT, pg, HINT_KEY, voiceOn)(w) : '');
  const hintWord = (w: string, n: number) => {
    const m = hintMark(n);
    return <span className={m ? 'text-[#4ade80] transition-colors duration-200' : 'bg-linear-[180deg,#ffffff_0%,#dfe6ec_45%,#9fadb8_100%] bg-clip-text text-transparent'}>{w}</span>;
  };
  useEffect(() => () => voiceHush(), []);
  useEffect(() => {
    if (paused || done || help) return;
    // (Julian) the very first step, once Play is pressed, 30% shorter — counted after its words have come in (1s)
    const id = window.setTimeout(() => { if (voiceRef.current && !voiceDone.current) { wantNext.current = true; return; } setI(x => x + 1); }, (i === 0 ? 1000 + Math.round(cur.s.dur * 0.7) : cur.s.dur) + (movesBand(items, i) ? MOVE_EXTRA : 0));
    return () => window.clearTimeout(id);
  }, [i, paused, done, cur, help]); // eslint-disable-line react-hooks/exhaustive-deps
  return { done, cur, playing, hintMark, awayRef, hintWord, voiceOn, morph, stepKey, only, silent, silentPaused, pg };
}
