"use client";

// (refactor step E8, moved from ExplainBalloon.tsx as it was) The balloon read aloud: the speaker on / off, the voices, each new step said once, and the page scrolled to it
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject, type Dispatch, type SetStateAction } from 'react';
import { explainAddTaken, explainBalloonMounted, explainCurrentKey, explainShown, explainSeeking, explainSpeaking, explainVoice, type Say } from '../math/explain';
import { getProg, hush, kokoroListeners, kokoroState, kokoroVoice, loadKokoroSoon, playing, SETTLE_MS, speak, speakMore, subscribeProg, VOICE_KEY } from './voice';
import { pauseState } from '../math/timing';
import { barsTop } from './balloonPlace';

export type UseBalloonVoiceIn = {
  say: Say | null;
  boxRef: RefObject<HTMLDivElement | null>;
  viewRef: RefObject<HTMLDivElement | null>;
  incoming: Say | null;
  setSay: Dispatch<SetStateAction<Say | null>>;
  incomingRef: RefObject<Say | null>;
  /** (it. 1175) only heard: the voice is on, whatever the speaker was left at */ heard: boolean;
};

export function useBalloonVoice({ say, boxRef, viewRef, incoming, setSay, incomingRef, heard }: UseBalloonVoiceIn) {
  // 🔊 (Julian's idea for children who can't read yet): reads each new balloon aloud while on
  const [chosen, setVoice] = useState(false), voice = chosen || heard;
  // (it. 290) which words have been said (see Prog)
  const pg = useSyncExternalStore(subscribeProg, getProg, getProg);
  const [menu, setMenu] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  // (the in-browser natural voice: its loading state for the menu; loaded at once when it was chosen before)
  const [kState, setKState] = useState(kokoroState);
  useEffect(() => {
    const f = () => setKState(kokoroState);
    kokoroListeners.add(f);
    return () => { kokoroListeners.delete(f); };
  }, []);
  useEffect(() => { try { setVoice(localStorage.getItem(VOICE_KEY) === '1'); } catch { /* storage unavailable */ } }, []);
  // (the boards' pace follows the voice while it is on: explainGate)
  // (it. 469, Julian: in the tour's quick steps the speaker showed a red ✕ — "mute") the tour can keep the voice quiet a
  // moment without touching the speaker: it stays as it is, only nothing is said ('mx-voice-quiet')
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { const q = !!(e as CustomEvent<{ on: boolean }>).detail?.on; setQuiet(q); if (q) hush(); };
    window.addEventListener('mx-voice-quiet', on);
    return () => window.removeEventListener('mx-voice-quiet', on);
  }, []);
  const talk = voice && !quiet;
  useEffect(() => { explainVoice(talk); return () => explainVoice(false); }, [talk]);
  // (the natural voice is fetched only once 🔊 is on)
  useEffect(() => { if (voice && kokoroVoice()) loadKokoroSoon(); }, [voice]);
  // Only a NEW step is read (Julian: nothing when coming back to the page, hovering or clicking elsewhere): what was
  // already shown when this balloon was made is not, nor is a step read twice. Turning 🔊 on reads the one shown now
  const spoken = useRef<number | null>(explainCurrentKey());
  const spokenParts = useRef(0);
  const voiceRef = useRef(talk);
  voiceRef.current = talk;
  // (it. 262) the board's say waits until its balloon is on the screen (explainWhenShown): told here
  useEffect(() => { explainBalloonMounted(true); return () => explainBalloonMounted(false); }, []);
  useEffect(() => { if (say) explainShown(say.key); }, [say]);
  // (it. 445, Julian: nothing hidden — on a phone held sideways the page scrolls and a new balloon could sit below the
  // screen's bottom) once it has found its place, the page scrolls just enough to show it whole, above the bars
  const sayKey = say?.key;
  useEffect(() => {
    if (sayKey === undefined) return;
    let t = 0;
    const look = () => {
      // (it. 1074) a phone: the subject's choices are still folding away — everything is still going up: look again after it
      if (document.querySelector('.mxr-fold')?.getAnimations().length) { t = window.setTimeout(look, 350); return; }
      const b = boxRef.current?.getBoundingClientRect();
      if (pauseState.paused || !b || !b.height || document.documentElement.scrollHeight <= window.innerHeight + 2) return;
      const floor = Math.min(window.innerHeight, barsTop()) - 8;
      if (b.bottom > floor) window.scrollBy({ top: Math.min(b.bottom - floor, Math.max(0, b.top - 8)), behavior: 'smooth' });
      else if (b.top < 0) window.scrollBy({ top: b.top - 8, behavior: 'smooth' });
      // (it. 1078) a small upright phone, a card with words under its picture: held up by the screen's foot it lay over the last line — the
      // page goes up by that much, and the balloon under the line
      const card = b.bottom > floor - 6 && window.innerWidth < window.innerHeight ? viewRef.current?.querySelector('[data-say-left]:not([data-say-wand])') : null;
      if (card && b.bottom <= floor + 1) {
        const last = Math.max(...[...card.querySelectorAll('p, span')].filter(e => e.checkVisibility({ opacityProperty: true })).map(e => e.getBoundingClientRect().bottom));
        if (last + 14 > b.top) window.scrollBy({ top: last + 14 - b.top, behavior: 'smooth' });
      }
    };
    t = window.setTimeout(look, SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [sayKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const pending = useRef<number | null>(null);
  useEffect(() => {
    const it = incoming;
    if (!it) { hush(); pending.current = null; setSay(null); return; }
    // (the words added during the step, explainAdd: said as they come)
    if (spoken.current === it.key) {
      explainAddTaken(); // (it. 604: from here the voice knows of them — see explainAdd)
      if (it.parts.length > spokenParts.current && voiceRef.current && !explainSeeking()) speakMore(it.parts.slice(spokenParts.current).join(' '));
      else if (!playing) explainSpeaking(false);
      spokenParts.current = it.parts.length;
      if (pending.current !== it.key) { it.onShow?.(); setSay(it); }
      return;
    }
    spoken.current = it.key;
    spokenParts.current = it.parts.length;
    if (voiceRef.current && !explainSeeking()) {
      pending.current = it.key;
      void speak(it.text, it.key).then(() => {
        if (pending.current !== it.key) return;
        pending.current = null;
        const cur = incomingRef.current;
        if (cur && cur.key === it.key) { cur.onShow?.(); setSay(cur); }
      });
    } else {
      pending.current = null;
      explainSpeaking(false);
      it.onShow?.();
      setSay(it);
    }
  }, [incoming]); // eslint-disable-line react-hooks/exhaustive-deps
  return { menu, setMenu, setVoice, setVoices, voice, spoken, spokenParts, voiceRef, talk, pg, kState, voices };
}
