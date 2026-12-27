"use client";

// (refactor step E6, moved from TestDemo.tsx as it was) Show me how: to a step (« », Play), Step by step's own steps, the switch between the two
import { type Dispatch, type SetStateAction, type RefObject } from 'react';
import { type Question } from '../model/additionModel';
import { DemoStep } from '../demoSteps';
import { MOVE_EXTRA, movesBand, STEP_HELP_KEY, SWITCH_MS, BADGE_IN_MS } from './demoParts';

export type DemoMovesIn = {
  raf: RefObject<number>;
  busyT: RefObject<number>;
  setLanded: (v: number) => void;
  items: { q: Question; n: number; s: DemoStep; }[];
  setBusy: Dispatch<SetStateAction<boolean>>;
  setI: Dispatch<SetStateAction<number>>;
  setNonce: Dispatch<SetStateAction<number>>;
  startT: RefObject<number>;
  i: number;
  setBadgeKind: Dispatch<SetStateAction<"run" | "proc">>;
  setBadgeStep: Dispatch<SetStateAction<number>>;
  stepNo: (at: number) => number;
  setBadge: Dispatch<SetStateAction<number>>;
  switchedAt: RefObject<number>;
  setTextOn: Dispatch<SetStateAction<boolean>>;
  setStepMode: Dispatch<SetStateAction<boolean>>;
  setPaused: Dispatch<SetStateAction<boolean>>;
  setStarted: Dispatch<SetStateAction<boolean>>;
  setHelp: Dispatch<SetStateAction<"first" | "again" | null>>;
  help: "first" | "again" | null;
};

export function demoMoves({ raf, busyT, setLanded, items, setBusy, setI, setNonce, startT, i, setBadgeKind, setBadgeStep, stepNo, setBadge, switchedAt, setTextOn, setStepMode, setPaused, setStarted, setHelp, help }: DemoMovesIn) {
  // (Julian) a step shown with « » is played from its start: from the step before it, as when it plays by itself —
  // the band slides over, the digits light up, the answer's digit grows, the carry flies up — then it stops
  const go = (target: number) => {
    window.clearTimeout(raf.current);
    window.clearTimeout(busyT.current);
    setLanded(-1);
    if (target >= items.length) { setBusy(false); setI(items.length); return; }
    setBusy(true);
    busyT.current = window.setTimeout(() => setBusy(false), Math.min(items[target].s.dur, 3100) + (movesBand(items, target) ? MOVE_EXTRA : 0));
    if (target > 0 && items[target - 1].n === items[target].n) {
      setI(target - 1);
      // (a timer, not animation frames: those wait while the page is hidden)
      raf.current = window.setTimeout(() => setI(target), 40);
    } else { setNonce(x => x + 1); setI(target); }
  };
  const startSteps = () => {
    window.clearTimeout(startT.current);
    // (« » wait meanwhile)
    setBusy(true);
    const at = Math.min(i, items.length - 1);
    // (Julian) 500ms after the switch has stopped the badge comes in; the step starts once the badge is fully in (it
    // announces it, then it happens)
    startT.current = window.setTimeout(() => {
      setBadgeKind('run'); setBadgeStep(stepNo(at));
      setBadge(b => b + 1);
      startT.current = window.setTimeout(() => go(at), BADGE_IN_MS);
    }, Math.max(0, SWITCH_MS + 500 - (Date.now() - switchedAt.current)));
  };
  const pickMode = (m: 'auto' | 'step') => {
    window.clearTimeout(startT.current);
    setTextOn(true);
    if (m === 'auto') { setStepMode(false); window.clearTimeout(busyT.current); setBusy(false); setPaused(false); return; }
    switchedAt.current = Date.now();
    setStarted(true);
    setStepMode(true);
    setPaused(true);
    let seen = false;
    try { seen = localStorage.getItem(STEP_HELP_KEY) === '1'; } catch { /* no storage: shown each time */ }
    if (seen) startSteps(); else setHelp('first');
  };
  const closeHelp = () => {
    const first = help === 'first';
    setHelp(null);
    if (!first) return;
    try { localStorage.setItem(STEP_HELP_KEY, '1'); } catch { /* no storage */ }
    startSteps();
  };
  return { pickMode, go, closeHelp };
}
