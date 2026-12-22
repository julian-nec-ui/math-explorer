// The explanation balloon in Learning (Julian, it. 232): at each step a board can say, in a few easy words for a child of
// 6–7, what is happening, under the digits it speaks of. The board calls `explainSay`; the page draws the balloon
// (ExplainBalloon) and listens here. The step then stays on screen long enough to be read (`readMs`, added to the
// board's next pause, like the step delay)

import { atLatest, nav, pace, pauseState, pausableTimeout, seek, seekStartHooks, whenResumed } from './timing';

export interface Say {
  // the words in the balloon
  text: string;
  // (Julian: picture, words and voice together) the step's words in the order they came: the first with the step, the
  // others added while its animation runs (explainAdd), each said when it comes
  parts: string[];
  // what it points at (its pointer goes under their middle; the balloon sits under the lowest of them). null ('auto'):
  // the digits lit on the board (data-variant="highlight"), and the balloon under everything drawn so far
  anchors: Element[] | null;
  // ('aside', fractions: a board that grows in every direction) to the right of everything drawn, its pointer to the left
  aside: boolean;
  // ('beside', division: its work grows down under the lit digits) to the right of the lit digits, its pointer to the left
  beside: boolean;
  // a new one each time (the text fades in again)
  key: number;
  // (Julian, it. 265) what the board shows for this step (the digits it lights…): done when the balloon appears, in
  // the same moment, so picture, words and voice start together (once)
  onShow?: () => void;
  // (How to use) placed right under its anchors, anywhere on the page (not kept to the board area)
  free?: boolean;
  // (it. 489, Julian) beside the words, outside the balloon: the repeated addition (term + term + … = result), each term
  // with its number under it, one after the other
  strip?: Strip;
}
export type Strip = { term: string; count: number; result: string };
// (shown with its step: called from the step's onShow)
export const explainStrip = (strip: Strip): void => { if (!current) return; current = { ...current, strip }; emit(); };
// how long its animation takes (the board waits for it)
export const STRIP_STEP_MS = 650;
export const stripMs = (s: Strip): number => (Math.min(s.count, 6) + 1) * STRIP_STEP_MS + 600;
const once = (f: () => void): (() => void) => { let done = false; return () => { if (!done) { done = true; f(); } }; };

type Listener = (s: Say | null) => void;
const listeners = new Set<Listener>();
let current: Say | null = null;
let n = 0;

export const explainSubscribe = (l: Listener): (() => void) => {
  listeners.add(l);
  l(current);
  return () => { listeners.delete(l); };
};
const emit = () => listeners.forEach(l => l(current));

// Reading time (Julian: a first-grader reads slowly): READ_MS_PER_WORD a word, at least READ_MIN_MS. The animation of the
// step runs meanwhile, so the balloon stays on after it ends
export const READ_MS_PER_WORD = 850;
export const READ_MIN_MS = 3000;
export const readMs = (text: string): number => {
  const words = text.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  return Math.max(READ_MIN_MS, words * READ_MS_PER_WORD);
};

// A board's step: show `text` under `anchors`. Call it right after the step is announced (onStatus): its reading time
// goes on top of the step delay the page has just set. `last`: the final words (nothing comes after them to wait)
export const explainSay = (text: string, anchors: (Element | null | undefined)[] | 'auto' | 'aside' | 'beside', last = false, onShow?: () => void): void => {
  // (with the voice on, the voice sets the pace — see explainGate — instead of the reading time)
  if (voiceOn) speaking = true;
  // (no balloon to wait for, or Prev / Next going through: at once)
  const show = onShow ? once(onShow) : undefined;
  if (show && (balloons <= 0 || seek.active)) show();
  addPending = false;
  current = { text, parts: [text], anchors: typeof anchors === 'string' ? null : anchors.filter((a): a is Element => !!a), aside: anchors === 'aside', beside: anchors === 'beside', key: ++n, onShow: show };
  if (!last && !voiceOn) pace.owed += readMs(text) * pace.read;
  emit();
};

// (How to use, it. 274) its Pause: the voice stops where it is and goes on from there (the balloon fills these in)
export const voiceCtl = { pause: (): void => {}, resume: (): void => {} };

// (How to use, it. 269) words about a control of the page, under it: shown and said like a step, but nothing waits
export const explainTour = (text: string, anchors: Element[]): void => {
  if (voiceOn) speaking = true;
  current = { text, parts: [text], anchors, aside: false, beside: false, key: ++n, free: true };
  emit();
};

// (How to use, it. 274) the tour's balloon follows what it is showing (more of the page lit): the same words, new anchors
export const explainRetarget = (anchors: Element[]): void => {
  if (!current?.free) return;
  current = { ...current, anchors };
  emit();
};

// More words for the step under way, at the moment the board shows them (the product written, the carry kept…): they
// appear in the balloon and are said then. The board's next pause is longer by the time it takes to say them
export const ADD_MS_PER_WORD = 420;
export const explainAdd = (text: string): void => {
  if (!current) return;
  current = { ...current, parts: [...current.parts, text], text: `${current.text} ${text}` };
  const words = text.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  if (!voiceOn) pace.owed += Math.max(900, words * ADD_MS_PER_WORD);
  else { speaking = true; addPending = true; }
  emit();
};
// (it. 604) words added (explainAdd) that the balloon has not yet handed to the voice: the end of the sentence being
// said right then must not count as "all said" — the board went on and the next step cut the added words (the result)
let addPending = false;
// (the balloon calls this when it takes the added words — before it hands them to the voice, or says nothing is said)
export const explainAddTaken = (): void => { addPending = false; };

// The board is cleared (a reset, Stop, new numbers, a board made again)
// (How to use's words stay while the tour changes the page — the page clears the balloon on every change —: only
// `force`, the tour's own end, takes them away)
export const explainClear = (force = false): void => {
  if (current === null || (current.free && !force)) return;
  addPending = false;
  current = null;
  emit();
};

// (it. 488, Julian) the explanation is over: its balloon dissolves where it is, as the band's buttons go back to their
// place (ExplainBalloon takes the flag once)
let fadeOnce = false;
// (it. 987, Julian) Learning: the last balloon ("Done! …", with its Summary) stays when the explanation ends — until Stop,
// New Numbers, a new explanation or another tab clears it; the tour lets it go as before
let keepDone = true;
export const explainKeepDone = (on: boolean): void => { keepDone = on; };
export const explainHoldsDone = (): boolean => keepDone && !!current && /^Done/.test(current.text);
export const explainFadeAway = (): void => { if (current === null) return; fadeOnce = true; current = null; emit(); };
export const explainTakeFade = (): boolean => { const f = fadeOnce; fadeOnce = false; return f; };

// (the step shown now, if any: a balloon made later doesn't read it aloud again)
export const explainCurrentKey = (): number | null => current?.key ?? null;

// (Prev / Next run the steps again without waiting: the balloon is not read aloud then)
export const explainSeeking = (): boolean => seek.active;

// Columns by their place (Julian, it. 235): "Let's take the first column", "Now we move to the second column", … the
// last one called "the last column" (when there are 3 or more and `total` is known). `i` counts from the right, from 0
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth'];
export const columnWord = (i: number, total?: number): string => (total !== undefined && total >= 3 && i === total - 1 ? 'last' : ORDINALS[i] ?? `${i + 1}th`);
// "Let's take the first column" / "Now we move to the third column" / "And now the last column"
export const columnIntro = (i: number, total?: number): string => {
  const w = columnWord(i, total);
  return i === 0 ? "Let's take the first column" : w === 'last' ? 'And now the last column' : `Now we move to the ${w} column`;
};

// (Julian, it. 245) the board can wait for the voice: the balloon says when it starts and stops speaking; explainSpoken()
// resolves when nothing is being said (at once without the voice, while seeking, or after SPOKEN_MAX_MS at most)
const SPOKEN_MAX_MS = 15000;
let speaking = false;
const waiters: (() => void)[] = [];
export const explainSpeaking = (on: boolean): void => {
  if (!on && addPending) return;
  speaking = on;
  if (!on) waiters.splice(0).forEach(f => f());
};
// (true: the voice was speaking — the words have been heard, their reading time is over)
// (`maxMs`: How to use waits longer — its words can take more than 15 s, read slowly: it. 292)
export const explainSpoken = (maxMs = SPOKEN_MAX_MS): Promise<boolean> => (speaking && !seek.active
  ? new Promise<boolean>(res => { // (it. 1020: the time held does not count — held 15 s, the next sentence came over the one still to be finished)
    const stop = atLatest(() => res(true), maxMs);
    waiters.push(() => { stop(); res(true); }); })
  : Promise.resolve(false));

// (Julian, it. 246) with the voice on, the next step waits until the voice has finished, then GATE_MS more (pausable),
// so the child doesn't lose the thread; the reading time is not added then. The boards' `say` awaits this first
let voiceOn = false;
export const explainVoice = (on: boolean): void => { voiceOn = on; if (!on) { addPending = false; explainSpeaking(false); } };
// (it. 508) whether the voice is on — a wait tied to a spoken word needs a long fallback then
export const explainVoiceOn = (): boolean => voiceOn;
export const GATE_MS = 250;
// (Julian, it. 255/258) the page can hold the explanation a moment: no new balloon and no new step until every hold is
// over — the board sliding into place at the start, the pointer over the balloon (1.5 s), over 🔊 / ▾ (2 s, or until
// clicked), the voice menu open. Plain timers (not the board's pauses, so Prev / Next keep their count); Prev / Next
// drop them all
const holds = new Set<Promise<void>>();
const releases = new Set<() => void>();
export const explainHold = (ms = Infinity): (() => void) => {
  let done!: () => void;
  const h = new Promise<void>(res => { done = res; });
  let t = 0;
  const release = () => { window.clearTimeout(t); holds.delete(h); releases.delete(release); done(); };
  if (Number.isFinite(ms)) t = window.setTimeout(release, ms);
  holds.add(h);
  releases.add(release);
  return release;
};
seekStartHooks.add(() => { [...releases].forEach(r => r()); });

// (Julian, it. 262) the board acts when the balloon shows its words (and the voice starts right after), not before:
// with the voice on the balloon waits for its sound to be ready, so the boards' say waits for it too
// (explainWhenShown); the balloon reports what it shows (explainShown). No balloon on the page, Prev / Next: at once
let shownKey = 0;
let balloons = 0;
const shownWaiters: { key: number; done: () => void }[] = [];
export const explainBalloonMounted = (on: boolean): void => { balloons += on ? 1 : -1; if (balloons <= 0) shownWaiters.splice(0).forEach(w => w.done()); };
export const explainShown = (key: number): void => {
  shownKey = Math.max(shownKey, key);
  for (let i = shownWaiters.length - 1; i >= 0; i--) if (shownWaiters[i].key <= shownKey) shownWaiters.splice(i, 1)[0].done();
};
const SHOWN_MAX_MS = 3500;
export const explainWhenShown = (): Promise<void> => {
  const key = current?.key ?? 0;
  if (!key || key <= shownKey || balloons <= 0 || seek.active) return Promise.resolve();
  return new Promise<void>(res => {
    const w = { key, done: () => { stop(); res(); } };
    const stop = atLatest(() => { const i = shownWaiters.indexOf(w); if (i >= 0) shownWaiters.splice(i, 1); if (current?.key === key) current.onShow?.(); res(); }, SHOWN_MAX_MS);
    shownWaiters.push(w);
  });
};
seekStartHooks.add(() => { current?.onShow?.(); shownWaiters.splice(0).forEach(w => w.done()); });
// (for checking in the browser's console)
if (typeof window !== 'undefined') (window as unknown as { __mxHolds: Set<Promise<void>> }).__mxHolds = holds;
export const explainGate = async (): Promise<void> => {
  const g = nav.gen;
  const spoke = await explainSpoken();
  // (paused — the voice cut by Pause wakes this up —: nothing more is said or shown until it runs again; a board made
  // again meanwhile — Resume, Prev, Next — runs its own explanation: this one stops here for good)
  while (pauseState.paused && !seek.active) await whenResumed();
  if (nav.gen !== g) await new Promise<never>(() => {});
  while (holds.size && !seek.active) await Promise.race(holds);
  if (spoke) await new Promise<void>(res => pausableTimeout(() => res(), GATE_MS));
};
