// (it. 1025, Julian: "in the lessons the same: the child scrolls, it stops; Resume takes it up again") a lesson's hold: the
// same as Learning's (ResumeHold, the voice's holdVoice / resumeHeld), without the board's steps. `active`: something is
// being said or about to go on by itself; `restart`: the voice's place is lost (the page was hidden, the voice turned
// off and on) — the page is said again
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { hushAnnounce, resumeHeld, savedVoiceOn, voiceHush, voiceKept } from '../explorer/voice';
import { pauseAll, pauseState, resumeAll, subscribePause } from '../math/timing';

export function useLessonHold(active: boolean, restart: () => void): { paused: boolean; toggle: () => void; drop: () => void } {
  const paused = useSyncExternalStore(subscribePause, () => pauseState.paused, () => false);
  // (0 not held, 1 held, 2 on its way back: "Let's resume …" is being said)
  const at = useRef(0), turn = useRef(0);
  const live = useRef({ active, restart });
  live.current = { active, restart };
  const hold = () => {
    if (at.current === 2) { at.current = 1; hushAnnounce(); return; }
    if (at.current || pauseState.paused || !live.current.active) return;
    at.current = 1;
    pauseAll(true);
  };
  const go = () => {
    if (at.current !== 1) return;
    const kept = !savedVoiceOn() || voiceKept(), mine = ++turn.current;
    at.current = 2;
    window.dispatchEvent(new CustomEvent('mx-resuming', { detail: { on: true } }));
    void resumeHeld("Let's resume our explanation.", () => at.current === 2 && turn.current === mine && pauseState.paused).then(ok => {
      if (!ok || turn.current !== mine) return;
      at.current = 0;
      resumeAll();
      if (!kept) live.current.restart();
    });
  };
  // let go without a word: another page, the lesson closed
  const drop = () => { if (!at.current) return; turn.current++; if (at.current === 2) hushAnnounce(); at.current = 0; voiceHush(); resumeAll(); };
  const fns = useRef({ hold, go, drop });
  fns.current = { hold, go, drop };
  useEffect(() => {
    const h = () => fns.current.hold(), flip = () => { if (at.current) fns.current.go(); else fns.current.hold(); };
    window.addEventListener('mx-say-hold', h);
    window.addEventListener('mx-say-pause', flip);
    return () => { window.removeEventListener('mx-say-hold', h); window.removeEventListener('mx-say-pause', flip); fns.current.drop(); };
  }, []);
  return { paused, toggle: () => window.dispatchEvent(new CustomEvent('mx-say-pause')), drop };
}
