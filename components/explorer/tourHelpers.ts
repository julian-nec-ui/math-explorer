// How to use (moved out of HowToUse.tsx, it. 335 — unchanged): finding things on the page, and what a stop is

import type { Problem } from './useProblem';

// (the first of them that is on the screen)
// (it. 297: really seen — a control may exist twice, e.g. Explain to Me in the header band, hidden on a phone, and in the
// controls column: the hidden one has a size too, and the tour lit it, up by the title)
export const seen = (e: Element) => {
  const r = e.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return false;
  if (e.closest('[aria-hidden="true"]')) return false;
  for (let n: Element | null = e; n; n = n.parentElement) { const st = getComputedStyle(n); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) return false; }
  return true;
};
export const visible = (els: Element[]): HTMLElement | null => (els.find(seen) as HTMLElement | undefined) ?? null;
export const all = (sel: string) => [...document.querySelectorAll(sel)];
export const one = (sel: string) => visible(all(sel));
// (it. 627: an operation tab shows a short name on a phone / tablet — its full one is in data-tab-label)
export const byText = (re: RegExp) => visible(all('button').filter(b => re.test(b.getAttribute('data-tab-label') ?? b.textContent?.trim() ?? '')));
// (refactor step C5) what the tours of the common board point at: the figure, a case's card or tab, the number tried, a worked line
export const fig = () => one('[data-wand-zone="figure"]');
export const cards = () => one('[data-sh-cards]');
export const card = (i: number) => one(`[data-sh-card="${i}"]`);
export const tabN = (i: number) => one(`[data-vo-tab="${i}"]`);
export const tryBar = () => one('[data-try-x]') as HTMLInputElement | null;
export const ivBar = () => one('[data-iv-x-bar]') as HTMLInputElement | null;
export const lineOf = (id: string) => all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null;
export const els = (...e: (HTMLElement | null | undefined)[]) => e.filter((x): x is HTMLElement => !!x);

// What a stop does on the page: the hand moves (screen points), taps, and the page really changes
export interface Act {
  point: (el: HTMLElement | null, fx?: number, fy?: number) => Promise<boolean>;
  tap: () => Promise<boolean>;
  wait: (ms: number) => Promise<boolean>;
  // (`centre`, it. 287: the balloon not under all of it — a big area — but in the middle of that area's part on the screen)
  light: (targets: HTMLElement[], centre?: HTMLElement | null) => void;
  p: () => Problem;
  // (it. 275) a real explanation: started, then stopped after a few steps; `until` waits (paused: standing still)
  explain: { start: () => void; stop: () => void };
  until: (ok: () => boolean, maxMs: number) => Promise<boolean>;
  hide: () => void;
  // (it. 296) the step delay, really turned (index into STEP_DELAYS_MS)
  delay: { get: () => number; set: (i: number) => void };
  // (it. 281) the finger held down (a swipe) or lifted; a short label beside the hand ("Voice off"…), null: none
  press: (down: boolean) => void;
  // (`side`: level with the hand, on its left — not above it, where a list opening upwards goes)
  caption: (text: string | null, side?: boolean) => void;
  // what the page must get back if the stop is left half-way (Back, Next, Skip): run then, or at the stop's end
  onLeave: (undo: () => void) => void;
  // (it. 394, Julian: "animația nu corespunde cu vocea") waits until the words reach what the hand is about to show: the
  // first place in the stop's words that `re` matches (the voice's word there; with no voice, as long as reading up to
  // there takes). The hand then shows it as it is said
  at: (re: RegExp) => Promise<boolean>;
  // (it. 395, Julian: the voice stop told bit by bit, each bit then shown) new words in the balloon, read aloud; `heard`
  // waits until they have been said to their end (no voice: their reading time)
  // (`at`, it. 1144: from now on the words stand by this)
  say: (text: string, at?: HTMLElement | null) => Promise<boolean>;
  heard: () => Promise<boolean>;
}
// (`said`: its act already took the time — no reading time after it)
// (`intro`: what the hand shows before the words come — Julian, it. 276: over both drums first, then the words)
// (`prep`, it. 453: made ready before the stop is looked for — what it shows put on the page; its return undoes it)
// (it. 475) the problem as it is now, for a stop whose words depend on it (fractions: what they do)
export const tourCtx: { p: (() => Problem) | null } = { p: null };
// (`skip`, it. 828: left out when the tour starts if it says so — Place value's tabs stop, where no tabs are shown)
export interface Stop { find: () => HTMLElement[]; kid: string; act?: (a: Act) => Promise<boolean>; intro?: (a: Act) => Promise<boolean>; self?: boolean; said?: boolean; prep?: () => () => void; skip?: () => boolean }

// (a drum's arrows are on its right part: the upper half counts up, the lower half down)
export const UP: [number, number] = [0.81, 0.3];
export const DOWN: [number, number] = [0.81, 0.72];
export const drum = (label: RegExp) => visible(all('[role="spinbutton"]').filter(e => label.test(e.getAttribute('aria-label') ?? '')));
// (Julian, it. 292) the tour waits for its words to be said to the end before going on (it cut the wheels' words at 15 s)
export const TOUR_SPOKEN_MS = 60000;
