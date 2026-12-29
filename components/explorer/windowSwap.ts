// (it. 1154, Julian: "when I stop, the test goes away beautifully, and only then the other window comes in") inside Testing: the set-up with
// the levels, the test under way, its results, Show me how. The window that is there goes first (it fades and draws back a little), then
// what it shows is changed unseen, and it comes in from the right, the left or below, as when Testing is opened
// (modeWay.ts, css/lessons.css; not from above: there it passes over the subject's name, which stays)
import { flushSync } from 'react-dom';

const OUT = 320, EASE = 'cubic-bezier(0.45, 0, 0.25, 1)';
const FROM = ['translateX(45%)', 'translateX(-45%)', 'translateY(40%)'];
let busy = false, clip = 0, last = '';
const frame = () => document.querySelector<HTMLElement>('[data-test-frame]');
const is = (q: string) => window.matchMedia(q).matches;

const comeIn = (ms: number) => {
  const f = frame();
  if (!f) return;
  const box = f.querySelector('.steps-scroll');
  if (box) box.scrollTop = 0;
  if (!ms) { f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); return; }
  // (while it comes in, the page doesn't grow with it: coming-in.css)
  const panel = f.closest<HTMLElement>('[data-panel]');
  if (panel) { panel.dataset.modeIn = ''; window.clearTimeout(clip); clip = window.setTimeout(() => { delete panel.dataset.modeIn; }, ms + 200); }
  // (by chance, never twice the same)
  const ok = FROM.filter(w => w !== last); last = ok[Math.floor(Math.random() * ok.length)];
  f.animate([{ transform: last, easing: EASE }, { transform: 'none' }], ms);
  f.animate([{ opacity: 0, easing: EASE }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], ms);
};

/** `then`: what changes the window. `ms`: how long the new one takes to come in; 0: it only appears in its place (Show me how, whose hand
 *  points at places on the page) */
export function swapWindow(then: () => void, ms = 1500): void {
  // (pressed twice: the first press counts)
  if (busy) return;
  const old = frame();
  if (!old || is('(prefers-reduced-motion: reduce)')) { then(); return; }
  busy = true; old.inert = true;
  const out = old.animate({ opacity: 0, scale: 0.965 }, { duration: OUT, easing: 'ease-in-out', fill: 'forwards' });
  // (Stop test stands up in the header: it goes with the test)
  document.querySelector('[data-stop-test]')?.animate({ opacity: 0 }, { duration: OUT, easing: 'ease-in-out', fill: 'forwards' });
  window.setTimeout(() => {
    // (nothing is painted in between: the new window is made, and measures itself, in its place and at its size)
    busy = false; old.inert = false; out.cancel();
    flushSync(then);
    comeIn(ms);
  }, OUT);
}

/** A test that starts: the same. On a touch screen it is changed at once, in the press itself, and only appears: a phone opens its keyboard
 *  for the first answer only then */
export function swapToTest(then: () => void): void {
  if (busy) return;
  if (!is('(pointer: coarse)') || !frame()) { swapWindow(then, 1000); return; }
  flushSync(then);
  if (!is('(prefers-reduced-motion: reduce)')) comeIn(0);
}
