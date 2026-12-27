// Time in an explanation: the step delay chosen on the page, and the timers every board waits with, which Pause / Resume
// stop and start again (with every running animation on the page)

// Step delay (Julian): extra time after each step of an explanation (each new line in the steps window), chosen on
// the page (0, 0.5, 1, 1.5 or 2 s). The page adds it to `owed` when it shows a step; the board's next pause takes it
// (`paced`), so the step stays on screen that much longer; the animations themselves keep their speed
export const STEP_DELAYS_MS = [0, 500, 1000, 1500, 2000];
// (`read`: how much of a step's reading time it gets — How to use's Stop runs its quiet example faster: it. 398)
export const pace = { stepMs: 0, owed: 0, read: 1 };
export const paced = (ms: number): number => {
  const extra = pace.owed;
  pace.owed = 0;
  return ms + extra;
};

// Pause / Resume (Julian): every board's pauses go through `pausableTimeout`; pausing stops those timers (keeping what
// was left of each) and freezes every running animation on the page (CSS animations and transitions, and the
// Web Animations of the hops), exactly where they are; resuming starts them all again from there
interface PausableTimer { fire: () => void; due: number; remaining: number; id: number; gen: number }
const timers = new Set<PausableTimer>();
const frozen = new Set<Animation>();
export const pauseState = { paused: false };
// (it. 467, Julian: the screen off, another app — then voice and pictures out of step) "away": what was running was
// paused when the page was hidden; Resume takes it up again from the step's beginning. The page shows it (html[data-away]
// makes Resume pulse, the balloon says so — 'mx-away')
export const setAway = (on: boolean): void => {
  if (typeof document === 'undefined') return;
  if (on) document.documentElement.dataset.away = ''; else delete document.documentElement.dataset.away;
  window.dispatchEvent(new CustomEvent('mx-away', { detail: { on } }));
};

// Prev / Next (Julian): going to another step runs the explanation again (or on, for Next) without waiting — every
// pause is skipped and every CSS transition / animation takes no time (html.mx-seek, see globals.css) — until the
// page stops it at the step wanted (seekEnd), paused there
export const seek = { active: false };
let seekGen = 0;
// (a timer armed again replaces its old call: `gen`)
const arm = (t: PausableTimer, ms: number) => {
  window.clearTimeout(t.id);
  const g = ++t.gen;
  t.due = performance.now() + ms;
  if (seek.active) {
    const ch = new MessageChannel();
    ch.port1.onmessage = () => { ch.port1.close(); if (t.gen === g) t.fire(); };
    ch.port2.postMessage(0);
  } else {
    t.id = window.setTimeout(() => { if (t.gen === g) t.fire(); }, ms);
  }
};
// Next plays at the normal speed up to its place (a target without seek); Prev runs again without waiting (seek).
// Where an explanation is, for Prev / Next (Julian: a step is shown whole — its last pause running — before the next
// one starts): the step announced (`step`), the board's pauses counted (`fired`, `base`: as many when it was announced,
// `created`: made since), and how many pauses each step made (`perStep`, learnt as the explanation runs). A place is
// { step, fired }: that step, with `fired` of its pauses over, the next one just made. `target`: where a seek stops
// (`onStop`). `gen`: a new board's run (the old board's pauses no longer count)
export interface NavPlace { step: number; fired: number }
export const nav = {
  gen: 0, step: 0, base: 0, fired: 0, created: 0,
  perStep: [] as number[],
  target: null as NavPlace | null,
  onStop: null as (() => void) | null,
  // Prev (Julian: backwards the way it went forwards): what the board's script registers to play a step backwards,
  // from where that step is shown whole to where the step before was (`undoDone`: from the end to the last step)
  undo: {} as Record<number, () => Promise<void>>,
  undoDone: null as (() => Promise<void>) | null,
  // The elapsed time (Julian: Prev / Next set the clock to it): the page's clock (`clock`, `timing` while it runs), when
  // each step began (`timeAt`, learnt while the explanation runs) and at the end (`timeDone`)
  clock: (() => 0) as () => number,
  timing: false,
  timeAt: [] as number[],
  timeDone: null as number | null,
};
// (for checking in the browser's console)
if (typeof window !== 'undefined') (window as unknown as { __mxNav: typeof nav }).__mxNav = nav;
// (the old board's pauses are dropped: its explanation must not go on while the new board is made — its script
// simply never wakes up again)
export const navReset = (): void => { timers.forEach(t => { window.clearTimeout(t.id); t.gen++; }); timers.clear(); nav.gen++; nav.step = 0; nav.base = 0; nav.fired = 0; nav.created = 0; nav.target = null; nav.undo = {}; nav.undoDone = null; };
// The page, at every numbered step
export const navAnnounce = (step: number): void => {
  nav.perStep[nav.step] = nav.created;
  if (nav.timing) nav.timeAt[step] = nav.clock();
  nav.step = step; nav.base = nav.fired; nav.created = 0;
  // (a step with no pause of its own stops where it is announced)
  if (nav.target && nav.target.step === step && nav.target.fired < 0) { nav.target = null; nav.onStop?.(); }
};
// The page, when the explanation is finished (the last step's pauses)
export const navFinish = (): void => {
  nav.perStep[nav.step] = nav.created;
  if (nav.timing) nav.timeDone = nav.clock();
};
// The place where a step is shown whole: all its pauses over but the last (-1: none, stop where it is announced)
export const navEnd = (step: number): NavPlace => ({ step, fired: (nav.perStep[step] ?? 0) - 1 });
export const navHere = (): NavPlace => ({ step: nav.step, fired: nav.fired - nav.base });

export const pausableTimeout = (fn: () => void, ms: number): void => {
  // Prev / Next: the place wanted is reached when this pause is made, so everything stops here (it waits, paused)
  const tg = nav.target;
  if (tg && tg.fired >= 0 && tg.step === nav.step && nav.fired - nav.base === tg.fired) { nav.target = null; nav.onStop?.(); }
  nav.created++;
  const g0 = nav.gen;
  const t: PausableTimer = { fire: fn, due: performance.now() + ms, remaining: ms, id: 0, gen: 0 };
  t.fire = () => { timers.delete(t); if (g0 === nav.gen) nav.fired++; fn(); };
  timers.add(t);
  if (!pauseState.paused) arm(t, ms);
};
// what a board waits with between two moments of its explanation: true when it may go on (`alive`: the board is still the one explained)
export const waiter = (alive: () => boolean) => (ms: number): Promise<boolean> => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive()), paced(ms)));
// (it. 1021) an animation drawn frame by frame: how long it has run, the time paused / held left out
export const runClock = (): (() => number) => {
  let ms = 0, last = performance.now();
  return () => { const now = performance.now(); if (!pauseState.paused) ms += now - last; last = now; return ms; };
};
// (it. 1021) an explanation of Learning runs (not in a tour): a scroll by hand holds it, Pause is a hold (ResumeHold says so)
export const explaining = { on: false };
export const setExplaining = (on: boolean): void => { explaining.on = on; pauseSubs.forEach(f => f()); };
// (it. 1020) "at the latest after `ms`" for what an explanation waits for: the time paused / held does not count (or the
// explanation went on by itself under a hold). Not one of the board's pauses (Prev / Next do not count it)
export const atLatest = (fn: () => void, ms: number): (() => void) => {
  let left = ms, last = performance.now();
  const id = window.setInterval(() => {
    const now = performance.now();
    if (!pauseState.paused) left -= now - last;
    last = now;
    if (left <= 0) { window.clearInterval(id); fn(); }
  }, 100);
  return () => window.clearInterval(id);
};
// (Julian, it. 263) Pause stops everything at once: the voice too (the balloon registers how)
export const pauseHooks = new Set<() => void>();
const resumeWaiters: (() => void)[] = [];
// (resolves when the explanation runs again; at once when it isn't paused)
export const whenResumed = (): Promise<void> => (pauseState.paused ? new Promise<void>(res => { resumeWaiters.push(res); }) : Promise.resolve());
// (it. 1015, Julian) a HOLD: paused like Pause, but the voice keeps its place (it goes on from a word back, not from
// the step's beginning) — the boards with the teacher's wand. `pauseSubs`: who draws the Pause / Resume buttons
export const holdHooks = new Set<() => void>();
const pauseSubs = new Set<() => void>();
export const subscribePause = (f: () => void): (() => void) => { pauseSubs.add(f); return () => { pauseSubs.delete(f); }; };
export const pauseAll = (hold = false): void => {
  if (pauseState.paused) return;
  pauseState.paused = true;
  (hold ? holdHooks : pauseHooks).forEach(f => f());
  pauseSubs.forEach(f => f());
  const now = performance.now();
  timers.forEach(t => { window.clearTimeout(t.id); t.gen++; t.remaining = Math.max(0, t.due - now); });
  // (it. 449: not what is marked to go on — the balloon gliding to its size, its "Paused" words fading in)
  document.getAnimations().forEach(a => {
    const el = (a.effect as KeyframeEffect | null)?.target;
    if (el instanceof Element && el.closest('[data-no-pause]')) return;
    if (a.playState === 'running') { a.pause(); frozen.add(a); }
  });
};
export const resumeAll = (): void => {
  if (!pauseState.paused) return;
  pauseState.paused = false;
  timers.forEach(t => arm(t, t.remaining));
  frozen.forEach(a => { try { a.play(); } catch { /* gone */ } });
  frozen.clear();
  resumeWaiters.splice(0).forEach(f => f());
  pauseSubs.forEach(f => f());
};
// (Julian, it. 256) Prev / Next: whatever is being said stops at once (the balloon registers how), so the step under
// way is finished without waiting for the voice
export const seekStartHooks = new Set<() => void>();
export const seekStart = (): void => {
  seek.active = true;
  seekStartHooks.forEach(f => f());
  seekGen++;
  document.documentElement.classList.add('mx-seek');
  frozen.forEach(a => { try { a.finish(); } catch { /* gone or endless */ } });
  frozen.clear();
  if (!pauseState.paused) timers.forEach(t => arm(t, 0));
};
export const seekEnd = (): void => {
  if (!seek.active) return;
  seek.active = false;
  // what was still moving ends where it was going
  document.getAnimations().forEach(a => {
    try { if (Number.isFinite(Number(a.effect?.getComputedTiming().endTime))) a.finish(); } catch { /* endless */ }
  });
  const g = seekGen;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (g === seekGen && !seek.active) document.documentElement.classList.remove('mx-seek'); }));
};
