"use client";

// (refactor step E6, moved from TestDemo.tsx as it was) Show me how: the hint by Play, before it starts
import { useEffect, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { useVoiceOn, voiceResume, voiceSay } from '../../explorer/voice';
import { HINT_TEXT, HINT_KEY } from './demoParts';

export type UseDemoHintIn = {
  started: boolean;
  stepMode: boolean;
  setStarted: Dispatch<SetStateAction<boolean>>;
  setPaused: Dispatch<SetStateAction<boolean>>;
};

export function useDemoHint({ started, stepMode, setStarted, setPaused }: UseDemoHintIn) {
  // (Julian) not started after 3s: a balloon under Play — "Press ▶ PLAY to start the demo" (its little Play starts it
  // too; X closes it for good). Pressed: the balloon fades away in 0.6s, then it plays
  const [hint, setHint] = useState<'off' | 'on' | 'leaving'>('off');
  const [hintClosed, setHintClosed] = useState(false);
  const hintT = useRef(0);
  // (kept inside the test frame on every screen — a tablet held sideways had it 16px out on the left: moved as little as
  // needed, its pointer staying under Play)
  const hintRef = useRef<HTMLSpanElement>(null);
  const [hintDx, setHintDx] = useState(0);
  const hintDxNow = useRef(0);
  // (Julian) its triangle pulses with Play's ring — the very same beat: its animation started at the ring's start time
  const triRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const tri = triRef.current, play = tri?.parentElement?.previousElementSibling;
    if (hint !== 'on' || !tri || !play) return;
    const ring = play.getAnimations().find(a => (a as CSSAnimation).animationName === 'playHint');
    const beat = tri.getAnimations().find(a => (a as CSSAnimation).animationName === 'triPulse');
    if (ring && beat && ring.startTime !== null) beat.startTime = ring.startTime;
  }, [hint]);
  useLayoutEffect(() => {
    const el = hintRef.current, fr = el?.closest('[data-test-frame]');
    if (hint !== 'on' || !el || !fr) return;
    const fit = () => {
      // (its own width and its middle: it may still be growing in, scaled about its middle)
      const r = el.getBoundingClientRect(), f = fr.getBoundingClientRect();
      const mid = r.left + r.width / 2 - hintDxNow.current, half = el.offsetWidth / 2;
      const lo = f.left + 10, hi = f.right - 18;
      const dx = mid - half < lo ? lo - (mid - half) : mid + half > hi ? hi - (mid + half) : 0;
      hintDxNow.current = dx;
      setHintDx(dx);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [hint]);
  // (it. 591, Julian) it starts by itself after a short announcement (see below): no "Press Play" balloon meanwhile
  const [introOn, setIntroOn] = useState(true);
  useEffect(() => {
    if (started || stepMode || hintClosed || introOn) return;
    const id = window.setTimeout(() => setHint('on'), 3000);
    return () => window.clearTimeout(id);
  }, [started, stepMode, hintClosed, introOn]);
  useEffect(() => () => window.clearTimeout(hintT.current), []);
  // (it. 315) the Press Play balloon said aloud too (🔊 on): its words turning green, Play lit while "Play" is said
  const hintVoiceOn = useVoiceOn();
  useEffect(() => {
    if (hint !== 'on' || !hintVoiceOn) return;
    voiceResume();
    voiceSay(HINT_TEXT, HINT_KEY);
  }, [hint, hintVoiceOn]);
  // (Julian) the explanation shows only once it really plays: after the balloon has gone, if it was there
  const [textOn, setTextOn] = useState(false);
  const startPlay = () => {
    setStarted(true);
    if (hint !== 'on') { setHint('off'); setTextOn(true); setPaused(false); return; }
    setHint('leaving');
    hintT.current = window.setTimeout(() => { setHint('off'); setTextOn(true); setPaused(false); }, 600);
  };
  // (it. 591, Julian) the child already chose Show me: after 1.2 s "Let's watch some examples." (Testing: "Let's see how
  // it's done.") is said, then it plays on Autoplay by itself. Play pressed, or Step by step picked, meanwhile: that wins
  const startedRef = useRef(false);
  startedRef.current = started;
  const stepRef = useRef(false);
  stepRef.current = stepMode;
  const introVoice = useVoiceOn();
  return { startedRef, stepRef, startPlay, setIntroOn, introVoice, textOn, hint, setTextOn, hintRef, hintDx, triRef, setHint, setHintClosed };
}
