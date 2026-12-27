"use client";

// (refactor step E6, moved from TestDemo.tsx as it was) Show me how: the words before Play, the times of its badge and of its switch, how far the column glides
import { type CSSProperties } from 'react';
import { DemoStep } from '../demoSteps';

export const MOVE_EXTRA = 1500;
export const movesBand = (items: { n: number; s: DemoStep }[], i: number): boolean => {
  const a = items[i - 1], b = items[i];
  return !!a && !!b && a.n === b.n && a.s.target === 'band' && b.s.target === 'band' && a.s.band !== undefined && a.s.band !== b.s.band;
};
// (the Step by step help is shown by itself only the first time — remembered here)
export const STEP_HELP_KEY = 'math-explorer-step-help-seen';
// Autoplay | Step by step: how long the switch slides — Pause goes / comes in the same time, with the same ease
export const SWITCH_MS = 850;
// (the badge's coming in: 22% of its 1.7s — PageStyles runBadge)
export const BADGE_IN_MS = 375;
export const SWITCH_MOTION: CSSProperties = { transitionDuration: `${SWITCH_MS}ms`, transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1)' };

export const HINT_TEXT = 'Press Play to start the demo.';
export const HINT_KEY = 999_999;
