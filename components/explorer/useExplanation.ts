import { useEffect, useRef, useState } from 'react';
import { explainClear, explainSay, explainSpoken, explainWhenShown, pace, pauseAll, resumeAll, seekStart, seekEnd, setAway, nav, navReset, navAnnounce, navFinish, navEnd, navHere, type NavPlace } from '../math/shared';
import { useElapsedTimer } from './useElapsedTimer';
import { explainFadeAway, explainGate, explainHoldsDone, explainVoiceOn } from '../math/explain';
import { explaining, pausableTimeout, pauseState } from '../math/timing';
import { wakeHold } from './wakeLock';
import { timesApi } from './TimesTable';
import { onHold } from './logoutGuard';
import { hushAnnounce, voiceKept, resumeHeld, setVoiceOn, setVoiceOnly } from './voice';
import { setBoardHold } from './boardHold';

// The explanation under way: its steps (numbered as they come), the status line, running / paused, the board's key
// (a reset remounts it) and run flag, and the elapsed-time counter
// (Julian) only after an earlier explanation (the counter not at 0); at 0 it starts at once
const START_DELAY_MS = 1000;
// Prev / Next while it runs (Julian, it. 244): taps closer than TAP_MS count once; a second Prev within PREV_AGAIN_MS goes
// to the step before
const TAP_MS = 450;
// (it. 263) Resume without the voice: time to read its words
const RESUME_READ_MS = 1800;

export function useExplanation() {
  const [status, setStatus] = useState('');
  // History of the explanation steps of the current computation, oldest first
  const [steps, setSteps] = useState<string[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  // Multiplication and division have their own boards. A reset remounts them (new key), and `boardRun` starts their animation.
  const [boardKey, setBoardKey] = useState(0);
  // Division: how the decimal points are moved before dividing (see DivisionBoard)
  // Step delay: which of STEP_DELAYS_MS (0, 0.5, 1, 1.5, 2 s) is added after each explanation step; remembered
  // Pause / Resume of a running explanation (see pauseAll in shared)
  const [paused, setPaused] = useState(false);
  const { elapsed, timerStart, timerHold, timerGo, timerReset, timerSet } = useElapsedTimer();
  // Prev / Next (Julian): while the explanation runs again / on without waiting to a place (see nav in timing)
  const [seeking, setSeeking] = useState(false);
  const seekingRef = useRef(false);
  const stopSeek = () => { nav.target = null; nav.onStop = null; seekingRef.current = false; seekEnd(); setSeeking(false); };
  // (there: everything stops, paused). `fast`: without waiting (Prev, under a still copy of the board); otherwise at
  // the normal speed (Next: the way it goes forwards)
  const coverRef = useRef<((fade: boolean) => void) | null>(null);

  const uncover = (fade: boolean) => { const c = coverRef.current; coverRef.current = null; c?.(fade); };
  // A still copy of the board area and its overlays, over them, while the board is made again underneath
  const makeCover = () => {
    uncover(false);
    const area = document.querySelector<HTMLElement>('.steps-scroll');
    if (!area) return;
    const r = area.getBoundingClientRect();
    const wrap = document.createElement('div');
    wrap.className = 'mx-cover-clone';
    Object.assign(wrap.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: '5', overflow: 'hidden' });
    const copy = area.cloneNode(true) as HTMLElement;
    Object.assign(copy.style, { width: '100%', height: '100%', margin: '0' });
    wrap.appendChild(copy);
    const parts: HTMLElement[] = [wrap];
    document.querySelectorAll('[data-mx-overlays]').forEach(o => {
      const oc = o.cloneNode(true) as HTMLElement;
      oc.removeAttribute('data-mx-overlays');
      oc.classList.add('mx-cover-clone');
      parts.push(oc);
    });
    parts.forEach(p => document.body.appendChild(p));
    copy.scrollTop = area.scrollTop; copy.scrollLeft = area.scrollLeft;
    document.documentElement.classList.add('mx-covered');
    coverRef.current = (fade: boolean) => {
      const done = () => parts.forEach(p => p.remove());
      requestAnimationFrame(() => requestAnimationFrame(() => {
        document.documentElement.classList.remove('mx-covered');
        if (!fade) { done(); return; }
        parts.forEach(p => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-in-out', fill: 'forwards' }));
        window.setTimeout(done, 470);
      }));
    };
  };
  // Prev from the first step (Julian): back to the very beginning, the board as before Explain to Me (nothing lit,
  // no work), still paused; Next (or Resume) starts the explanation from there
  const [atStart, setAtStart] = useState(false);
  // How far the explanation has really gone (Julian): Next only goes back over steps already seen, up to there (the
  // last step reached, and whether it was finished); at that point there is nothing ahead yet, so Next is off
  // (`live`: where it was paused in its last step, when not finished)
  type Frontier = { step: number; done: boolean; live: NavPlace | null };
  const frontierRef = useRef<Frontier>({ step: 0, done: false, live: null });
  const [, setFrontierState] = useState<Frontier>({ step: 0, done: false, live: null });
  const setFrontier = (f: Frontier) => { frontierRef.current = f; setFrontierState(f); };

  const [boardRun, setBoardRun] = useState(false);

  // `keepBoard` keeps the board mounted (used while turning a digit's drum,
  // so the tuning wheel keeps its drag and the rolling digits can animate)
  // Numbered explanation steps: during a computation each new explanation is shown as "Step N: …"
  // (the final "Done!" message is left unnumbered). The counter restarts with every reset.
  const stepRef = useRef(0);
  const announce = (text: string) => {
    let line = text;
    if (!text.startsWith('Done')) {
      stepRef.current += 1;
      if (stepRef.current > frontierRef.current.step) setFrontier({ step: stepRef.current, done: false, live: null });
      line = `Step ${stepRef.current}: ${text}`;
      navAnnounce(stepRef.current);
    }
    setSteps(prev => [...prev, line]);
    setStatus(line);
    // Step delay: the board's next pause is longer by the chosen time
    if (!text.startsWith('Done')) pace.owed = pace.stepMs;
  };
  
  // Explain to Me waits START_DELAY_MS after clearing (see begin): a reset or Stop in that time cancels the start
  const startRef = useRef(0);
  // (it. 1078) the board is done, its last words still being said: what ends the explanation now (Next pressed meanwhile)
  const endNow = useRef<(() => void) | null>(null);
  const resetResult = (keepBoard = false) => {
    window.clearTimeout(startRef.current);
    endGen.current++;
    endNow.current = null;
    if (!keepBoard) uncover(false);
    if (seekingRef.current) stopSeek();
    navReset();
    explainClear();
    nav.perStep = [];
    nav.timeAt = []; nav.timeDone = null;
    setAtStart(false);
    setStatus(''); setIsAnimating(false);
    pace.owed = 0;
    // A paused explanation that is stopped or reset: everything runs again (the board is cleared anyway)
    resumeAll();
    setPaused(false);
    timerReset();
    stepRef.current = 0;
    setFrontier({ step: 0, done: false, live: null });
    setSteps([]);
    // A board that already ran still shows its old work, so it is remounted (cleared) even when keeping it
    if (!keepBoard || boardRun) setBoardKey(k => k + 1);
    setBoardRun(false);
  };

  const stopComputation = () => {
    if (!isAnimating) return;
    resetResult();
    setStatus('Computation stopped.');
  };

  // Explain to Me: a fresh explanation starts (the board runs it), with the counter from 0
  // (Julian) The board is cleared and the counter set to 0 at once; the explanation and the counter start
  // START_DELAY_MS later, so the fresh start can be seen. With the counter already at 0 (nothing was explained yet)
  // there is nothing to clear, so it starts at once
  // (it. 1003, Julian) always with the voice ("otherwise it makes no sense") and — Explain to Me — with the words;
  // Say it again keeps the words as the child left them
  const begin = (again = false) => {
    setVoiceOn(true);
    if (!again) setVoiceOnly(false);
    const wait = !again && elapsed > 0;
    resetResult();
    setIsAnimating(true);
    const start = () => {
      // (a fresh board, made with run = true: some boards read `run` only when they are made)
      setBoardKey(k => k + 1);
      setBoardRun(true);
      timerStart();
    };
    if (wait || again) startRef.current = window.setTimeout(start, again ? 450 : START_DELAY_MS);
    else start();
  };
  // (it. 1003) the voice box's Say it again (the whole explanation from the beginning, the same numbers: the board is
  // cleared and made again) and Stop
  const boxRef = useRef({ begin, resetResult });
  boxRef.current = { begin, resetResult };
  useEffect(() => {
    const again = () => { setBoardHold(false); boxRef.current.begin(true); };
    const stop = () => { setBoardHold(false); boxRef.current.resetResult(); };
    window.addEventListener('mx-say-restart', again);
    window.addEventListener('mx-say-stop', stop);
    // (it. 1015) the box's Pause, the page scrolled by hand, the Resume button on the screen: one switch
    const flip = () => latest.current.togglePause();
    window.addEventListener('mx-say-pause', flip);
    // (it. 1020) the page moved by hand: held, never let go (a switch could do the opposite); while "Let's resume …" is
    // said, back to held
    const hold = () => {
      if (heldAt.current === 2 && pauseState.paused) { heldAt.current = 1; hushAnnounce(); return; }
      if (!pauseState.paused) latest.current.togglePause();
    };
    window.addEventListener('mx-say-hold', hold);
    return () => { window.removeEventListener('mx-say-restart', again); window.removeEventListener('mx-say-stop', stop); window.removeEventListener('mx-say-pause', flip); window.removeEventListener('mx-say-hold', hold); };
  }, []);
  // The board finished its explanation
  // (a Next that ran past the last step: the explanation is simply finished)
  // (it. 488, Julian) the last words read (or, without the voice, time to read them), then the buttons go back to their
  // place and the balloon dissolves with them; a reset meanwhile cancels it (`endGen`)
  const endGen = useRef(0);
  const finish = () => {
    const sought = seekingRef.current;
    if (sought) { stopSeek(); setPaused(false); uncover(true); }
    navFinish();
    setFrontier({ step: frontierRef.current.step, done: true, live: null });
    timerHold();
    const g = ++endGen.current;
    const end = () => { if (g !== endGen.current) return; endGen.current++; endNow.current = null; setIsAnimating(false); if (!explainHoldsDone()) explainFadeAway(); };
    if (sought) { end(); return; }
    endNow.current = end;
    void (async () => {
      const heard = await explainSpoken();
      await explainGate();
      await new Promise<void>(res => pausableTimeout(() => res(), heard ? 500 : 2600));
      end();
    })();
  };

  // Prev / Next (Julian): while paused, or when the explanation is finished, one step back (run again from the start,
  // without waiting, up to the start of the step before: so a child can go back) or on (to the start of the next one).
  // There it stays paused: Resume goes on normally from there. The counter keeps what it showed
  const numbered = steps.filter(l => l.startsWith('Step ')).length;
  const finished = !isAnimating && boardRun && numbered > 0;
  // (Julian, it. 263) Prev / Next / Resume, one rule for the child: a step always starts from its beginning.
  //  - Prev: the step before (none before the first: off), from its beginning — the board shown at once as it was
  //    there (made again unseen, under a still copy), then that step plays normally, words and voice
  //  - Next: what is left of this step is done unseen (under a still copy), then the next step plays normally
  //  - Pause: everything stops at once (the voice too); Resume says so ("Resuming the current step from the
  //    beginning.", shown and said) and plays the current step again from its beginning
  // (taps closer than TAP_MS count once)
  const [resuming, setResuming] = useState(false);
  const busy = seeking || resuming;
  const canPrev = !busy && (finished ? numbered >= 1 : isAnimating && numbered >= 2);
  const canNext = !busy && isAnimating && numbered >= 1;
  const liveTime = useRef(0);
  const lastTap = useRef(0);
  const tapOk = () => { const t = performance.now(); if (t - lastTap.current < TAP_MS) return false; lastTap.current = t; return true; };
  // The board made again, unseen, up to the beginning of step `target` (its words), then on normally from there
  const playFrom = (target: number) => {
    makeCover();
    const reached = frontierRef.current, learnt = nav.perStep, times = nav.timeAt, timeDone = nav.timeDone;
    resetResult(true);
    setBoardKey(k => k + 1);
    setFrontier(reached);
    nav.perStep = learnt;
    nav.timeAt = times; nav.timeDone = timeDone;
    timerSet(nav.timeAt[target] ?? elapsed);
    timerGo();
    setIsAnimating(true);
    nav.target = { step: target, fired: -1 };
    nav.onStop = () => { stopSeek(); uncover(true); };
    seekingRef.current = true;
    setSeeking(true);
    seekStart();
    setBoardRun(true);
  };
  // (it. 1015; 1021: on every subject) Pause is a HOLD, and Resume goes on from a word back. `hard` (the page hidden, the
  // voice and the words both off) or the voice's place lost meanwhile: the step again from its beginning, as before
  const heldAt = useRef(0);
  const resumeTry = useRef(0);
  const togglePause = (hard = false) => {
    if (!isAnimating || busy) return;
    const soft = explaining.on && !hard;
    if (!paused) { heldAt.current = soft ? 1 : 0; pauseAll(soft); setPaused(true); timerHold(); return; }
    if (heldAt.current && explainVoiceOn() && !voiceKept()) heldAt.current = 0;
    if (heldAt.current) {
      if (heldAt.current === 2) return; // (already on its way)
      heldAt.current = 2;
      const mineTry = ++resumeTry.current;
      if (awayRef.current) { awayRef.current = false; setAway(false); }
      window.dispatchEvent(new CustomEvent('mx-resuming', { detail: { on: true } }));
      void (async () => {
        const go = await resumeHeld("Let's resume our explanation.", () => heldAt.current === 2 && resumeTry.current === mineTry && pauseState.paused);
        if (!go) return;
        heldAt.current = 0;
        resumeAll();
        setPaused(false);
        timerGo();
      })();
      return;
    }
    // Resume: said first, then the current step again from its beginning
    const step = Math.max(1, numbered);
    // (it. 467: back from away — the note gives way to "Resuming…" at once)
    if (awayRef.current) { awayRef.current = false; setAway(false); }
    setResuming(true);
    window.dispatchEvent(new CustomEvent('mx-resuming', { detail: { on: true } }));
    // (it. 507, Julian) the multiplication table goes at once — cleared, gently, and a phone's closed: the step shows it
    // again with its words, from the start
    timesApi.current?.reset(true);
    timesApi.current?.open(false);
    delete document.documentElement.dataset.ttDodge;
    explainSay('Resuming the current step from the beginning.', 'auto', true);
    void (async () => {
      await explainWhenShown();
      // (the voice says it — or, without it, time to read it)
      if (!(await explainSpoken())) await new Promise(r => { window.setTimeout(r, RESUME_READ_MS); });
      await new Promise(r => { window.setTimeout(r, 300); });
      setResuming(false);
      setPaused(false);
      playFrom(step);
    })();
  };
  const prevStep = () => {
    if (!canPrev || !tapOk()) return;
    setPaused(false);
    playFrom(finished ? numbered : numbered - 1);
  };
  const nextStep = () => {
    if (!canNext || !tapOk()) return;
    // (it. 1078: no step left — it waited for one, a still copy of the board stayed on the screen and the keys were gone)
    if (endNow.current) { if (paused) { resumeAll(); setPaused(false); } endNow.current(); return; }
    // (paused: it runs again — unseen — to the next step)
    makeCover();
    if (paused) { resumeAll(); setPaused(false); timerGo(); }
    nav.target = { step: numbered + 1, fired: -1 };
    nav.onStop = () => { stopSeek(); uncover(true); };
    seekingRef.current = true;
    setSeeking(true);
    seekStart();
  };
  void liveTime; void navEnd; void navHere; void atStart;
  // (it. 449, Julian) the voice and the words both off in the balloon: nothing left to follow, so it pauses (as Pause);
  // either one back on: Resume — the current step again from its beginning, so the voice keeps with the board
  const muteRef = useRef(false);
  const latest = useRef({ isAnimating, paused, busy, togglePause });
  latest.current = { isAnimating, paused, busy, togglePause };
  useEffect(() => {
    const tell = (p: boolean) => window.dispatchEvent(new CustomEvent('mx-silent-paused', { detail: { paused: p } }));
    const onSilent = (e: Event) => {
      const silent = !!(e as CustomEvent<{ silent: boolean }>).detail?.silent;
      const L = latest.current;
      if (silent) {
        if (L.isAnimating && !L.paused && !L.busy) { L.togglePause(true); muteRef.current = true; tell(true); }
      } else if (muteRef.current) {
        muteRef.current = false; tell(false);
        if (L.isAnimating && L.paused && !L.busy) L.togglePause();
      }
    };
    window.addEventListener('mx-silent', onSilent);
    return () => window.removeEventListener('mx-silent', onSilent);
  }, []);
  // (it. 467) the page hidden — the screen off, another app — while it runs: it pauses (not during a tour: the tour
  // pauses itself, and the explanation with it); back on the page it waits for Resume — the step again from its beginning
  const awayRef = useRef(false);
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'hidden') return;
      const L = latest.current;
      if (document.querySelector('[role="group"][aria-label="How to use"]')) return;
      if (L.isAnimating && !L.paused && !L.busy) { L.togglePause(true); awayRef.current = true; setAway(true); }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  // (it. 593) Log out asking: paused while it asks, on again if it stays (not in a tour: the tour holds itself)
  const heldRef = useRef(false);
  useEffect(() => onHold(on => {
    const L = latest.current;
    if (on) { if (!document.querySelector('[role="group"][aria-label="How to use"]') && L.isAnimating && !L.paused && !L.busy) { L.togglePause(); heldRef.current = true; } }
    else if (heldRef.current) { heldRef.current = false; if (L.isAnimating && L.paused) L.togglePause(); }
  }), []);
  useEffect(() => { if (awayRef.current && (!paused || !isAnimating)) { awayRef.current = false; setAway(false); } }, [paused, isAnimating]);
  // (it. 470) the screen kept on while it runs (not while paused)
  useEffect(() => { wakeHold('explain', isAnimating && !paused); return () => wakeHold('explain', false); }, [isAnimating, paused]);
  // (Pause / Resume pressed, or the explanation over: no longer the silent pause)
  useEffect(() => { if (muteRef.current && (!paused || !isAnimating)) { muteRef.current = false; window.dispatchEvent(new CustomEvent('mx-silent-paused', { detail: { paused: false } })); } }, [paused, isAnimating]);

  return { status, setStatus, steps, isAnimating, boardKey, boardRun, paused, elapsed, togglePause: () => togglePause(), announce, resetResult, stopComputation, begin, finish, canPrev, canNext, prevStep, nextStep, seeking };
}
