"use client";

// How to use (Julian, it. 269 / 274): a guided tour of the page, for a child (and a parent), shown as if someone sat
// beside them: a hand goes to each control and really uses it — it slides along the operation tabs and opens one, turns
// the digit drums up and down, changes a digit, picks DECIMAL and adds a decimal place, gives a number a minus… — while
// the explanation balloon says what it is for (with the voice when it is on). The rest of the page dims. It goes on by
// itself at the pace of the words; Back / Pause / Next / Skip at the bottom (Pause holds the hand and the voice where
// they are; Resume goes on from there). At the end (or Skip) the page is put back as it was before the tour.
// Addition first; the other operations and a tour of the whole app later.

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainClear, explainHold, explainRetarget, explainSpoken, explainTour, explainWhenShown, nav, pauseAll, readMs, resumeAll, STEP_DELAYS_MS, voiceCtl, type MathOp, type NumberData } from '../math/shared';
import type { Problem } from './useProblem';
import { prepareTourVoice, savedVoiceOn } from './ExplainBalloon';
import { lessonsTour } from '../testing/lessonsTour';

// (the first of them that is on the screen)
// (it. 297: really seen — a control may exist twice, e.g. Explain to Me in the header band, hidden on a phone, and in the
// controls column: the hidden one has a size too, and the tour lit it, up by the title)
const seen = (e: Element) => {
  const r = e.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return false;
  if (e.closest('[aria-hidden="true"]')) return false;
  for (let n: Element | null = e; n; n = n.parentElement) { const st = getComputedStyle(n); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) return false; }
  return true;
};
const visible = (els: Element[]): HTMLElement | null => (els.find(seen) as HTMLElement | undefined) ?? null;
const all = (sel: string) => [...document.querySelectorAll(sel)];
const one = (sel: string) => visible(all(sel));
const byText = (re: RegExp) => visible(all('button').filter(b => re.test(b.textContent?.trim() ?? '')));
const els = (...e: (HTMLElement | null | undefined)[]) => e.filter((x): x is HTMLElement => !!x);

// What a stop does on the page: the hand moves (screen points), taps, and the page really changes
interface Act {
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
}
// (`said`: its act already took the time — no reading time after it)
// (`intro`: what the hand shows before the words come — Julian, it. 276: over both drums first, then the words)
interface Stop { find: () => HTMLElement[]; kid: string; act?: (a: Act) => Promise<boolean>; intro?: (a: Act) => Promise<boolean>; self?: boolean; said?: boolean }

// (a drum's arrows are on its right part: the upper half counts up, the lower half down)
const UP: [number, number] = [0.81, 0.3];
const DOWN: [number, number] = [0.81, 0.72];
const drum = (label: RegExp) => visible(all('[role="spinbutton"]').filter(e => label.test(e.getAttribute('aria-label') ?? '')));

// (Julian, it. 276) each stop's words start by saying what comes now: "First…", "Next…", "Last…"
const STOPS: Stop[] = [
  { find: () => { const nav = byText(/^Addition$/)?.closest('nav') as HTMLElement | null; return els(nav); },
    kid: 'First, the tabs on top. Here you pick what to do: add, take away, multiply, divide, or fractions.',
    act: async a => {
      // along the tabs to Fractions and back, then one is opened and closed again
      if (!(await a.point(byText(/^Addition$/)))) return false;
      if (!(await a.point(byText(/^Fractions$/)))) return false;
      if (!(await a.point(byText(/^Addition$/)))) return false;
      if (!(await a.point(byText(/^Subtraction$/)))) return false;
      if (!(await a.tap())) return false;
      a.p().selectOp('subtraction');
      if (!(await a.wait(1600))) return false;
      if (!(await a.point(byText(/^Addition$/)))) return false;
      if (!(await a.tap())) return false;
      a.p().selectOp('addition');
      return a.wait(600);
    } },
  { find: () => els(...all('[data-drumbox]').filter(seen).slice(0, 2) as HTMLElement[], drum(/^N1/), drum(/^N2/)),
    kid: 'Next, the wheels. The green arrow gives a number one more digit. The red arrow takes one away. On a phone or a tablet, you can also slide your finger up or down on a wheel. With a mouse, you can scroll on it.',
    intro: async a => {
      if (!(await a.point(drum(/^N1/)))) return false;
      if (!(await a.point(drum(/^N2/)))) return false;
      return a.point(drum(/^N1/));
    },
    act: async a => {
      const n1 = () => drum(/^N1/);
      if (!(await a.point(n1(), ...UP))) return false;
      for (let i = 0; i < 2; i++) {
        if (!(await a.tap())) return false;
        const p = a.p();
        p.handleDigitCountChange('n1', Math.min(12, p.digitCounts[p.activeOp].n1 + 1));
        if (!(await a.wait(900))) return false;
      }
      if (!(await a.point(n1(), ...DOWN))) return false;
      if (!(await a.tap())) return false;
      { const p = a.p(); p.handleDigitCountChange('n1', Math.max(1, p.digitCounts[p.activeOp].n1 - 1)); }
      if (!(await a.wait(900))) return false;
      // (Julian, it. 281) a swipe: the finger down on the wheel, up — one more digit — then down — one less
      const count = (d: 1 | -1) => { const p = a.p(); p.handleDigitCountChange('n1', Math.max(1, Math.min(12, p.digitCounts[p.activeOp].n1 + d))); };
      if (!(await a.point(n1(), 0.4, 0.82))) return false;
      a.caption('Slide up');
      a.press(true);
      const up = a.point(n1(), 0.4, 0.18);
      if (!(await a.wait(450))) return false;
      count(1);
      if (!(await up)) return false;
      a.press(false);
      if (!(await a.wait(700))) return false;
      a.caption('Slide down');
      a.press(true);
      const down = a.point(n1(), 0.4, 0.82);
      if (!(await a.wait(450))) return false;
      count(-1);
      if (!(await down)) return false;
      a.press(false);
      if (!(await a.wait(700))) return false;
      a.caption(null);
      return true;
    } },
  { find: () => { const d = one('.steps-scroll [data-variant]'); return els(d); },
    kid: 'Next, the digits. Tap the three little dots on a digit: a wheel opens, and it turns just like the wheels before. Make your own numbers!',
    act: async a => {
      const first = one('.steps-scroll [data-variant]');
      if (!first) return true;
      // the last digit of the top number (its row: the cells level with the first one)
      const t = first.getBoundingClientRect().top;
      const row = all('.steps-scroll [data-variant]').filter(e => Math.abs(e.getBoundingClientRect().top - t) < 3) as HTMLElement[];
      const last = row.sort((x, y) => x.getBoundingClientRect().left - y.getBoundingClientRect().left)[row.length - 1];
      a.light(els(last));
      // (Julian, it. 281) as a child does it: the three dots first (top right) — the digit's wheel opens — then its green
      // half twice, and a swipe up
      const dots = last.querySelector<HTMLElement>('[data-digit-dots]');
      if (!(await a.point(dots ?? last))) return false;
      a.caption('Tap the dots');
      if (!(await a.tap())) return false;
      dots?.click();
      a.onLeave(() => last.dispatchEvent(new Event('mx-digit-close')));
      if (!(await a.wait(900))) return false;
      a.caption(null);
      // (the cell the wheel is in: it may have grown, on a phone)
      const cell = () => (last.isConnected ? last : one('.steps-scroll [data-op-digit="1"]'));
      if (!(await a.point(cell(), 0.5, 0.27))) return false;
      for (let i = 0; i < 2; i++) {
        if (!(await a.tap())) return false;
        const p = a.p();
        p.cycleDigit('n1', p.num1.digits.length - 1, 1);
        if (!(await a.wait(800))) return false;
      }
      if (!(await a.point(cell(), 0.5, 0.8))) return false;
      a.caption('Slide up');
      a.press(true);
      const up = a.point(cell(), 0.5, 0.2);
      if (!(await a.wait(450))) return false;
      { const p = a.p(); p.cycleDigit('n1', p.num1.digits.length - 1, 1); }
      if (!(await up)) return false;
      a.press(false);
      if (!(await a.wait(900))) return false;
      a.caption(null);
      cell()?.dispatchEvent(new Event('mx-digit-close'));
      return a.wait(600);
    } },
  { find: () => els(one('[aria-label="Whole numbers or numbers with decimals"]')),
    kid: 'Next, this switch: whole numbers, or numbers with a decimal point. Here you choose how many digits come after the point.',
    act: async a => {
      const sw = () => one('[aria-label="Whole numbers or numbers with decimals"]');
      if (!(await a.point(sw(), 0.75, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseType('float');
      if (!(await a.wait(900))) return false;
      const plus = one('[aria-label="More decimal places in N1"]');
      a.light(els(sw(), plus, one('[aria-label="More decimal places in N2"]')));
      if (!(await a.point(plus))) return false;
      if (!(await a.tap())) return false;
      a.p().changeDecimals('n1', 1);
      if (!(await a.wait(1400))) return false;
      a.light(els(sw()));
      if (!(await a.point(sw(), 0.25, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseType('integer');
      return a.wait(800);
    } },
  { find: () => els(one('[aria-label="Natural numbers or numbers with signs"]')),
    kid: 'And this one: plain numbers, or numbers that can have a minus in front.',
    act: async a => {
      const sw = () => one('[aria-label="Natural numbers or numbers with signs"]');
      if (!(await a.point(sw(), 0.75, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseSignMode('integer');
      if (!(await a.wait(1000))) return false;
      const sign = one('[aria-label="Toggle sign of N1"]');
      a.light(els(sw(), sign));
      if (!(await a.point(sign))) return false;
      if (!(await a.tap())) return false;
      a.p().toggleSign('n1');
      if (!(await a.wait(1400))) return false;
      a.light(els(sw()));
      if (!(await a.point(sw(), 0.25, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseSignMode('natural');
      return a.wait(800);
    } },
  { find: () => els(one('[aria-label="Step delay"]')),
    kid: 'Next, the step delay. It makes me wait a little longer after each step. The time is in seconds.',
    act: async a => {
      // (Julian, it. 296) really turned: up twice (0 → 0.5 → 1 second), the seconds shown beside the hand, then back
      // down to where it was (the explanation later in the tour keeps its pace)
      const was = a.delay.get();
      a.onLeave(() => a.delay.set(was));
      if (!(await a.point(drum(/^Step delay/), ...UP))) return false;
      for (let i = 0; i < 2; i++) {
        if (!(await a.tap())) return false;
        const v = Math.min(STEP_DELAYS_MS.length - 1, a.delay.get() + 1);
        a.delay.set(v);
        a.caption(`${STEP_DELAYS_MS[v] / 1000} ${STEP_DELAYS_MS[v] === 1000 ? 'second' : 'seconds'}`);
        if (!(await a.wait(1300))) return false;
      }
      if (!(await a.point(drum(/^Step delay/), ...DOWN))) return false;
      while (a.delay.get() > was) {
        if (!(await a.tap())) return false;
        const v = a.delay.get() - 1;
        a.delay.set(v);
        a.caption(`${STEP_DELAYS_MS[v] / 1000} ${STEP_DELAYS_MS[v] === 1000 ? 'second' : 'seconds'}`);
        if (!(await a.wait(1000))) return false;
      }
      a.caption(null);
      return true;
    } },
  { find: () => els(byText(/^Explain to Me$/)),
    kid: 'Now the big button. Press Explain to Me, and I show you, step by step, how it is done! Look:', said: true,
    act: async a => {
      // (Julian, it. 275) it really starts: the first steps of the explanation, with their words and voice, then it
      // stops and the tour goes on
      if (!(await a.point(byText(/^Explain to Me$/)))) return false;
      // (Julian, it. 287) first the board's window is lit and the balloon goes to its middle (not down under the tour
      // bar), then the button is pressed and the explanation's own balloons go on from there
      const area = one('.steps-scroll');
      a.light(els(byText(/^Explain to Me$/), area), area);
      if (!(await a.wait(1300))) return false;
      if (!(await a.tap())) return false;
      a.hide();
      a.explain.start();
      // (only the window lit now; the balloon stays in its middle until the explanation's first words take it)
      a.light(els(area), area);
      if (!(await a.until(() => nav.step >= 3, 45000))) return false;
      // the third step's words to their end (the fourth held back meanwhile)
      const release = explainHold();
      const heard = await explainSpoken(TOUR_SPOKEN_MS);
      const ok = await a.wait(heard ? 700 : 2500);
      a.explain.stop();
      release();
      return ok && a.wait(700);
    } },
  // (it. 297: the three buttons themselves — on a phone Prev / Next's box has no size of its own, display: contents)
  { find: () => els(one('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]'), one('button[aria-label="One step back"]'), one('button[aria-label="One step on"]')),
    kid: 'Next, Pause, Prev and Next. Pause holds everything for a moment. Prev and Next go one step back, or one step on.',
    act: async a => {
      if (!(await a.point(one('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]')))) return false;
      if (!(await a.point(one('button[aria-label="One step back"]')))) return false;
      return a.point(one('button[aria-label="One step on"]'));
    } },
  { find: () => els(one('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]'), one('[aria-label="Choose the voice"]')),
    kid: 'Next, my voice. Tap the speaker to turn my voice off, and tap it again to turn it back on. The little arrow opens a list of voices. On a phone, the list opens upwards.', self: true, said: true,
    act: async a => {
      // (Julian, it. 281) really done: the words first, then the speaker off and on again, then the list opened and
      // closed — downwards, and (not on a phone, where it always does) upwards, as on a phone
      const speaker = () => one('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]');
      if (!(await a.point(speaker()))) return false;
      const heard = await explainSpoken(TOUR_SPOKEN_MS);
      // (voice off: a few seconds to start reading, the hand shows the rest while the words are read)
      if (!heard && !(await a.wait(readMs('Next, my voice. Tap the speaker to turn my voice off.') * 0.5))) return false;
      const was = speaker()?.getAttribute('aria-pressed') === 'true';
      const setVoice = (on: boolean) => window.dispatchEvent(new CustomEvent('mx-voice', { detail: { on } }));
      a.onLeave(() => setVoice(was));
      for (const on of [!was, was]) {
        if (!(await a.tap())) return false;
        setVoice(on);
        a.caption(on ? 'Voice on' : 'Voice off');
        if (!(await a.wait(1500))) return false;
      }
      a.caption(null);
      const menu = (open: boolean, up = false) => window.dispatchEvent(new CustomEvent('mx-voice-menu', { detail: { open, up } }));
      a.onLeave(() => menu(false));
      const phone = !window.matchMedia('(min-width: 48rem)').matches;
      // (it. 288: where there is no room under it the list opens upwards on a computer too — then once is enough)
      let flipped = false;
      for (const up of phone ? [true] : [false, true]) {
        if (up && flipped) break;
        if (!(await a.point(one('[aria-label="Choose the voice"]')))) return false;
        if (up && !phone) { a.caption('On a phone', true); if (!(await a.wait(900))) return false; }
        if (!(await a.tap())) return false;
        menu(true, up);
        // (the label once the list is fully open — it pops in for 0.7s: it finds its place beside the list, not under it)
        if (!(await a.wait(750))) return false;
        // (on a phone the open list takes nearly the whole width: no room for a label — the balloon says it already)
        if (!phone) a.caption(up ? 'On a phone: upwards' : 'Pick a voice', up);
        if (!(await a.wait(2000))) return false;
        if (!up) flipped = !!document.querySelector('[role="menu"]')?.className.includes('bottom-[');
        if (!(await a.tap())) return false;
        menu(false);
        a.caption(null);
        if (!(await a.wait(700))) return false;
      }
      return true;
    } },
  { find: () => els(one('[role="switch"][aria-label^="Learning mode"]')),
    kid: 'Last, Learning, Lessons and Testing. Lessons teach you step by step, from the very beginning. When you are ready, switch to Testing and try it yourself. Have fun!',
    act: async a => { const m = one('[role="switch"][aria-label^="Learning mode"]'); if (!(await a.point(m, 0.84, 0.5))) return false; return a.tap(); } },
];

// ---------------------------------------------------------------------------------------------------------------------
// (Julian, it. 293) How to use for every operation, in the spirit of addition's: the same hand, words, voice and green
// words; the stops shared with addition (its acts reused) with shorter words, and each operation's own stops in detail.
// Its Explain to Me runs on a chosen example that shows what is special (a borrow, two rows, a remainder, a common
// denominator) until that moment has been explained, then the tour goes on. The last stop: New Numbers (Testing is
// addition's only)
const NAMES: Record<MathOp, string> = { addition: 'Addition', subtraction: 'Subtraction', multiplication: 'Multiplication', division: 'Division', fractions: 'Fractions' };
const balloonText = () => document.querySelector('[data-say-text]')?.textContent ?? '';
const tabsStop = (op: MathOp, kid: string): Stop => ({
  find: STOPS[0].find, kid,
  act: async a => {
    const other: MathOp = op === 'addition' ? 'subtraction' : 'addition';
    if (!(await a.point(byText(/^Addition$/)))) return false;
    if (!(await a.point(byText(/^Fractions$/)))) return false;
    if (!(await a.point(byText(new RegExp(`^${NAMES[other]}$`))))) return false;
    if (!(await a.tap())) return false;
    a.p().selectOp(other);
    if (!(await a.wait(1600))) return false;
    if (!(await a.point(byText(new RegExp(`^${NAMES[op]}$`))))) return false;
    if (!(await a.tap())) return false;
    a.p().selectOp(op);
    return a.wait(1700);
  },
});
const explainStop = (kid: string, example: (p: Problem) => void, done: RegExp): Stop => ({
  find: STOPS[6].find, kid, said: true,
  act: async a => {
    // (the chosen example on the board first; the balloon and the hand go on as in addition)
    example(a.p());
    if (!(await a.wait(900))) return false;
    if (!(await a.point(byText(/^Explain to Me$/)))) return false;
    const area = one('.steps-scroll');
    a.light(els(byText(/^Explain to Me$/), area), area);
    if (!(await a.wait(1300))) return false;
    if (!(await a.tap())) return false;
    a.hide();
    a.explain.start();
    a.light(els(area), area);
    // (until the special moment has been shown; its words to their end, the next step held back meanwhile)
    if (!(await a.until(() => done.test(balloonText()), 90000))) return false;
    const release = explainHold();
    const heard = await explainSpoken(TOUR_SPOKEN_MS);
    const ok = await a.wait(heard ? 900 : 3000);
    a.explain.stop();
    release();
    return ok && a.wait(700);
  },
});
// (Julian, it. 294) a simple two-digit example explained from start to end (no carry, no borrow, no remainder)
const busy = () => all('button').some(b => /^Processing/.test(b.textContent?.trim() ?? ''));
const fullExplainStop = (kid: string, example: (p: Problem) => void): Stop => ({
  find: STOPS[6].find, kid, said: true,
  act: async a => {
    example(a.p());
    if (!(await a.wait(900))) return false;
    if (!(await a.point(byText(/^Explain to Me$/)))) return false;
    const area = one('.steps-scroll');
    a.light(els(byText(/^Explain to Me$/), area), area);
    if (!(await a.wait(1300))) return false;
    if (!(await a.tap())) return false;
    a.hide();
    a.explain.start();
    a.light(els(area), area);
    // (it runs to its end: started, then finished; the last words to their end)
    if (!(await a.until(busy, 8000))) return false;
    if (!(await a.until(() => !busy(), 180000))) return false;
    const heard = await explainSpoken(TOUR_SPOKEN_MS);
    if (!(await a.wait(heard ? 1200 : 3000))) return false;
    a.explain.stop();
    return a.wait(700);
  },
});
// (Julian, it. 294) the red Stop: an explanation is started, and a moment later Stop ends it, everything at once
const stopStop: Stop = {
  find: () => els(byText(/^Explain to Me$/), byText(/^Stop$/)),
  kid: 'And the red Stop button stops everything at once. Look: I start, and then I stop.', said: true,
  act: async a => {
    if (!(await a.point(byText(/^Stop$/)))) return false;
    const heard = await explainSpoken(TOUR_SPOKEN_MS);
    if (!heard && !(await a.wait(2500))) return false;
    if (!(await a.point(byText(/^Explain to Me$/)))) return false;
    if (!(await a.tap())) return false;
    a.explain.start();
    if (!(await a.until(busy, 8000))) return false;
    if (!(await a.wait(4500))) return false;
    if (!(await a.point(byText(/^Stop$/)))) return false;
    a.caption('Stop!');
    if (!(await a.tap())) return false;
    a.explain.stop();
    if (!(await a.wait(1800))) return false;
    a.caption(null);
    return a.wait(500);
  },
};
const newNumbersStop: Stop = {
  find: () => els(byText(/^New Numbers$/)),
  kid: 'Last, New Numbers gives you a new problem. Change the numbers, press Explain to Me, and watch again. Have fun!',
  act: async a => {
    if (!(await a.point(byText(/^New Numbers$/)))) return false;
    if (!(await a.tap())) return false;
    const p = a.p(), op = p.activeOp;
    p.regenerate(p.digitCounts[op].n1, p.digitCounts[op].n2, p.numberTypes[op]);
    return a.wait(1200);
  },
};
const short = (st: Stop, kid: string): Stop => ({ ...st, kid });
const WHEELS = 'Next, the wheels. Green gives a number one more digit, red takes one away. On a phone or a tablet, you can also slide a wheel up or down.';
const DIGITS = 'Next, the digits. Tap the three little dots on a digit: its wheel opens, and you can turn it. Make your own numbers!';
const DECIMAL = 'Next, whole numbers or numbers with a decimal point. Here you also choose how many digits come after the point.';
const DELAY = 'Next, the step delay: a little more time after each step. The time is in seconds.';
const NAV = 'Next, Pause, Prev and Next: Pause holds everything for a moment, Prev and Next go one step back, or one step on.';
const n = (d: number[]): NumberData => ({ digits: d, decimalCount: 0, sign: 1 });
const div = (cls: string) => visible(all('button').filter(b => b.textContent?.trim() === cls));
const TOURS: Record<MathOp, Stop[]> = {
  addition: [...STOPS.slice(0, 6),
    fullExplainStop('Now the big button. Let us try 23 + 14. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('addition', [2, 3], [1, 4])),
    STOPS[7], stopStop, ...STOPS.slice(8)],
  subtraction: [
    tabsStop('subtraction', 'First, the tabs on top. Now we are in Subtraction: taking one number away from another.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], 'And this switch: plain numbers, where the top number is always the bigger one, or numbers with a minus. Then the answer can be below zero.'),
    short(STOPS[5], DELAY),
    fullExplainStop('Now the big button. Let us try 48 − 23. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('subtraction', [4, 8], [2, 3])),
    short(STOPS[7], NAV), stopStop, STOPS[8], newNumbersStop,
  ],
  multiplication: [
    tabsStop('multiplication', 'First, the tabs on top. Now we are in Multiplication: adding the same number many times.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], 'And this switch: plain numbers, or numbers with a minus. Minus times minus makes plus!'),
    short(STOPS[5], DELAY),
    fullExplainStop('Now the big button. Let us try 12 × 3. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('multiplication', [1, 2], [3])),
    short(STOPS[7], NAV), stopStop, STOPS[8], newNumbersStop,
  ],
  division: [
    tabsStop('division', 'First, the tabs on top. Now we are in Division: sharing a number into equal groups.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    { find: () => els(div('CLASSIC'), div('EQUAL DECIMALS')),
      kid: 'Next, these two matter for numbers with a decimal point. CLASSIC moves the point of the number we divide by. EQUAL DECIMALS gives both numbers the same digits after the point.',
      act: async a => {
        if (!(await a.point(div('CLASSIC')))) return false;
        if (!(await a.point(div('EQUAL DECIMALS')))) return false;
        if (!(await a.tap())) return false;
        a.p().chooseDivisionMethod('equalize');
        if (!(await a.wait(1400))) return false;
        if (!(await a.point(div('CLASSIC')))) return false;
        if (!(await a.tap())) return false;
        a.p().chooseDivisionMethod('classic');
        return a.wait(800);
      } },
    { find: () => els(div('REMAINDER'), div('DECIMALS')),
      kid: 'And these two: REMAINDER stops at whole numbers and keeps what is left over. DECIMALS goes on after the point.',
      act: async a => {
        if (!(await a.point(div('REMAINDER')))) return false;
        if (!(await a.point(div('DECIMALS')))) return false;
        if (!(await a.tap())) return false;
        a.p().chooseDivisionResult('decimals');
        if (!(await a.wait(1400))) return false;
        if (!(await a.point(div('REMAINDER')))) return false;
        if (!(await a.tap())) return false;
        a.p().chooseDivisionResult('remainder');
        return a.wait(800);
      } },
    short(STOPS[4], 'And this switch: plain numbers, or numbers with a minus.'),
    short(STOPS[5], DELAY),
    fullExplainStop('Now the big button. Let us try 48 ÷ 2. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('division', [4, 8], [2])),
    short(STOPS[7], NAV), stopStop, STOPS[8], newNumbersStop,
  ],
  fractions: [
    tabsStop('fractions', 'First, the tabs on top. Now we are in Fractions: adding parts of a whole.'),
    // (fractions have no drum boxes: the balloon goes under the first fraction's digits, next to its two wheels)
    { find: () => els(...(all('.steps-scroll [data-op-digit]').filter(seen).slice(0, 2) as HTMLElement[]), drum(/^Numerator 1/), drum(/^Denominator 1/)),
      kid: 'Next, the wheels. Each fraction has two. The top one is the numerator: how many pieces we take. The bottom one is the denominator: into how many equal pieces the whole is cut. It can never be 0.',
      intro: async a => {
        if (!(await a.point(drum(/^Numerator 1/)))) return false;
        return a.point(drum(/^Denominator 1/));
      },
      act: async a => {
        if (!(await a.point(drum(/^Numerator 1/), ...UP))) return false;
        if (!(await a.tap())) return false;
        { const p = a.p(); p.handleFracCountChange('n1', Math.min(6, p.fracCounts.n1 + 1)); }
        if (!(await a.wait(1000))) return false;
        if (!(await a.point(drum(/^Numerator 1/), ...DOWN))) return false;
        if (!(await a.tap())) return false;
        { const p = a.p(); p.handleFracCountChange('n1', Math.max(1, p.fracCounts.n1 - 1)); }
        return a.wait(900);
      } },
    { find: () => els(one('.steps-scroll [data-op-digit]')),
      kid: DIGITS,
      act: async a => {
        const d = one('.steps-scroll [data-op-digit]');
        if (!d) return true;
        a.light(els(d));
        const dots = d.querySelector<HTMLElement>('[data-digit-dots]');
        if (!(await a.point(dots ?? d))) return false;
        a.caption('Tap the dots');
        if (!(await a.tap())) return false;
        dots?.click();
        a.onLeave(() => d.dispatchEvent(new Event('mx-digit-close')));
        if (!(await a.wait(900))) return false;
        a.caption(null);
        if (!(await a.point(d.isConnected ? d : one('.steps-scroll [data-op-digit]'), 0.5, 0.27))) return false;
        for (let i = 0; i < 2; i++) {
          if (!(await a.tap())) return false;
          const p = a.p();
          p.cycleFractionDigit('n1', p.fracParts.n1.digits.length - 1, 1);
          if (!(await a.wait(800))) return false;
        }
        (d.isConnected ? d : one('.steps-scroll [data-op-digit]'))?.dispatchEvent(new Event('mx-digit-close'));
        return a.wait(600);
      } },
    short(STOPS[4], 'And this switch: plain fractions, or fractions with a minus.'),
    short(STOPS[5], DELAY),
    explainStop('Now the big button. Look at 1/2 + 1/3: the pieces have different sizes, so first we find a common bottom number. Press Explain to Me and watch!',
      p => p.setExample('fractions', [1], [1], { n1: n([1]), d1: n([2]), n2: n([1]), d2: n([3]) }), /is our common bottom number|is in both lists/),
    short(STOPS[7], NAV), stopStop, STOPS[8], newNumbersStop,
  ],
};

// ---------------------------------------------------------------------------------------------------------------------
// (Julian, it. 323) How to use for Lessons: the same hand, balloon, voice and green words. The list (Start here, the
// ticks, Basic and Advanced), then a lesson opened for real: Learn (a picture, Next), the speaker, the three parts, Try it
// (the hand presses the right key), and the way back. Each stop puts the lessons where it needs them first (its intro);
// at the end the list is shown again
const lessonWait = (a: Act, ms: number) => a.wait(ms);
const toList = async (a: Act) => { if (lessonsTour.now?.open !== null && lessonsTour.now?.open !== undefined) { lessonsTour.close?.(); return lessonWait(a, 900); } return true; };
const toLesson = async (a: Act, i: number, part: 'learn' | 'try') => {
  if (lessonsTour.now?.open === i && lessonsTour.now.part === part) return true;
  lessonsTour.open?.(i, part);
  return lessonWait(a, 1300);
};
// (it. 324: any operation's lessons — by place, not by name: the n-th card, the Basic and Advanced sections)
const cards = () => all('[data-lesson-card]') as HTMLElement[];
const card = (n: number) => cards()[n] ?? null;
const sections = () => all('[data-lesson-card]').map(c => c.closest('section')).filter((x, i, a): x is HTMLElement => !!x && a.indexOf(x) === i);
const lastBasic = () => { const sec = sections()[0]; const cs = sec ? [...sec.querySelectorAll<HTMLElement>('[data-lesson-card]')] : []; return cs[cs.length - 1] ?? null; };
const firstAdvanced = () => sections()[1]?.querySelector<HTMLElement>('[data-lesson-card]') ?? null;
const startCard = () => one('[data-lesson-card] .bg-violet-500')?.closest('[data-lesson-card]') as HTMLElement | null ?? one('[data-lesson-card]');
const LESSON_STOPS: Stop[] = [
  { find: () => els(one('[role="switch"][aria-label*="mode"]')),
    kid: 'These are the Lessons. Here you learn step by step, from the very beginning.',
    intro: a => toList(a),
    act: async a => a.point(one('[role="switch"][aria-label*="mode"]'), 0.5, 0.5) },
  { find: () => els(sections()[0]),
    kid: 'Each card is one lesson. Start with number one and go in order: each lesson is a little harder than the one before. The purple Start here shows where to go next.',
    intro: a => toList(a),
    act: async a => {
      if (!(await a.point(card(0), 0.2, 0.5))) return false;
      if (!(await a.point(lastBasic(), 0.2, 0.5))) return false;
      return a.point(startCard(), 0.5, 0.75);
    } },
  { find: () => els(startCard()),
    kid: 'These little labels are your ticks: Learn, Show me and Try it. They turn green when you finish each part.',
    intro: a => toList(a),
    act: async a => a.point(startCard(), 0.5, 0.78) },
  { find: () => els(sections()[1]),
    kid: 'When Basic is done, Advanced has decimal numbers, and numbers with a minus.',
    intro: async a => { if (!(await toList(a))) return false; firstAdvanced()?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return a.wait(700); },
    act: async a => a.point(firstAdvanced(), 0.3, 0.5) },
  { find: () => els(card(1)),
    kid: 'Let us open a lesson. Every lesson starts with Learn: a picture, and a few words about it.',
    intro: async a => { if (!(await toList(a))) return false; card(1)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return a.wait(700); },
    act: async a => {
      if (!(await a.point(card(1), 0.3, 0.45))) return false;
      if (!(await a.tap())) return false;
      lessonsTour.open?.(1, 'learn');
      return a.wait(1400);
    } },
  { find: () => els(one('[data-lesson-pic]'), one('[data-lesson-balloon]')),
    kid: 'Look at the picture and read the words, or listen to them. Then press Next for the next picture. Back goes back.',
    intro: a => toLesson(a, 1, 'learn'),
    act: async a => {
      if (!(await a.point(one('[data-lesson-next-page]')))) return false;
      if (!(await a.tap())) return false;
      one('[data-lesson-next-page]')?.click();
      if (!(await a.wait(1200))) return false;
      return a.point(one('[data-lesson-prev]'));
    } },
  { find: () => els(one('[data-lesson-balloon]')),
    kid: 'This speaker reads the words aloud. The little arrow next to it picks the voice.',
    intro: a => toLesson(a, 1, 'learn'),
    act: async a => a.point(one('[data-lesson-balloon] button')) },
  { find: () => els(one('[data-lesson-tab="Learn"]')?.parentElement as HTMLElement | null),
    kid: 'A lesson has three parts. Learn. Then Show me: I solve some examples for you, step by step. Then Try it: you solve them yourself!',
    intro: a => toLesson(a, 1, 'learn'),
    act: async a => {
      if (!(await a.point(one('[data-lesson-tab="Learn"]')))) return false;
      if (!(await a.point(one('[data-lesson-tab="Show me"]')))) return false;
      if (!(await a.point(one('[data-lesson-tab="Try it"]')))) return false;
      if (!(await a.tap())) return false;
      // (Try it shown on lesson 5 — two digits: after one key there is still more to do)
      lessonsTour.open?.(lessonsTour.tryAt ?? 4, 'try');
      return a.wait(1400);
    } },
  { find: () => els(one('[data-try-board]'), one('[data-try-keypad]')),
    kid: 'In Try it, the lit column is your turn. Press the right number on these keys. If it is wrong, I tell you why, and you try again.',
    intro: a => toLesson(a, lessonsTour.tryAt ?? 4, 'try'),
    act: async a => {
      const kp = one('[data-try-keypad]');
      const key = kp ? [...kp.querySelectorAll<HTMLElement>('button')].find(b => b.textContent === kp.dataset.expect) ?? null : null;
      if (!(await a.point(key))) return false;
      if (!(await a.tap())) return false;
      key?.click();
      return a.wait(900);
    } },
  { find: () => els(byText(/Back to Lessons/i)),
    kid: 'When you are done, Back to Lessons takes you back to the list. Have fun learning!',
    intro: a => toLesson(a, lessonsTour.tryAt ?? 4, 'try'),
    act: async a => a.point(byText(/Back to Lessons/i)) },
];

interface Box { left: number; top: number; width: number; height: number }
const PAD = 6;
const MOVE_MS = 850;
// (Julian, it. 292) the tour waits for its words to be said to the end before going on (it cut the wheels' words at 15 s)
const TOUR_SPOKEN_MS = 60000;
const AFTER_MS = 1100;

export function HowToUseButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }): ReactElement {
  return (
    <button type="button" onClick={onClick} disabled={disabled} title="A short tour of this page"
      className="shrink-0 flex items-center gap-1.5 h-[1.875rem] pl-1.5 pr-3 rounded-full border border-cyan-500/50 bg-zinc-900/80 text-[11px] font-black uppercase tracking-wider text-cyan-300 whitespace-nowrap cursor-pointer transition-[filter,translate] hover:brightness-125 hover:-translate-y-px disabled:opacity-40 disabled:cursor-default disabled:hover:translate-y-0">
      <span aria-hidden="true" className="w-5 h-5 rounded-full bg-cyan-500 text-zinc-950 flex items-center justify-center text-[12px] leading-none">?</span>
      How to use
    </button>
  );
}

// (it. 284) two labels in one place: as wide as the wider, `on` shows the second (the tour bar keeps its size)
function Both({ on, a, b }: { on: boolean; a: ReactNode; b: ReactNode }): ReactElement {
  return (
    <span className="inline-grid">
      <span className={`col-start-1 row-start-1 flex items-center justify-center gap-1 sm:gap-1.5 ${on ? 'invisible' : ''}`}>{a}</span>
      <span className={`col-start-1 row-start-1 flex items-center justify-center gap-1 sm:gap-1.5 ${on ? '' : 'invisible'}`}>{b}</span>
    </span>
  );
}

export function HowToUseTour({ panelRef, problemRef, stepDelay, setStepDelay, explain, onEnd, lessons = false }: {
  panelRef: RefObject<HTMLDivElement | null>; problemRef: RefObject<Problem>; stepDelay: number; setStepDelay: (i: number) => void;
  explain: { start: () => void; stop: () => void }; onEnd: () => void; lessons?: boolean;
}): ReactElement | null {
  // (it. 323) the lessons keep quiet while the tour speaks
  useEffect(() => { if (!lessons) return; lessonsTour.on = true; return () => { lessonsTour.on = false; }; }, [lessons]);
  // (it. 296) the step delay as it is now, and its setter
  const delayRef = useRef(stepDelay);
  delayRef.current = stepDelay;
  const setStepDelayRef = useRef(setStepDelay);
  setStepDelayRef.current = setStepDelay;
  // (it. 293) the page's latest Explain to Me / stop: a stop's own render is older than the example it put on the board
  const explainRef = useRef(explain);
  explainRef.current = explain;
  // (it. 293) the tour of the operation it was started in
  const stops = useRef(lessons ? LESSON_STOPS : TOURS[problemRef.current.activeOp] ?? STOPS).current;
  // (an explanation started by the tour is running: Pause holds it too)
  const explaining = useRef(false);
  const [step, setStep] = useState(0);
  const [hole, setHole] = useState<Box | null>(null);
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  // (it. 281) a short label beside the hand; the finger held down for a swipe
  const [caption, setCaption] = useState<{ text: string; side: boolean } | null>(null);
  // (it. 288) the label never covers the balloon, a menu, the tour bar or a control: of a few places around the hand
  // (its preferred one first) it takes the first that is free and on the screen
  const capRef = useRef<HTMLDivElement>(null);
  const capSide = useRef(false);
  capSide.current = !!caption?.side;
  // (its box at its full size — it pops in from small, so the drawn box is smaller at first — and as big as it gets while
  // it pops (12% over), plus 4px all round)
  const full = (el: HTMLElement) => {
    const b = el.getBoundingClientRect(), cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
    const hw = (el.offsetWidth * 1.12) / 2 + 4, hh = (el.offsetHeight * 1.12) / 2 + 4;
    return { left: cx - hw, right: cx + hw, top: cy - hh, bottom: cy + hh };
  };
  const placeCaption = () => {
    const el = capRef.current;
    if (!el) return;
    const places = [
      ...(capSide.current ? ['calc(-100% - 1.6rem) 10%'] : ['1.4rem -150%']),
      '1.8rem -50%', 'calc(-100% - 1.8rem) -50%', 'calc(-100% - 0.75rem) -150%', '1.6rem 10%', 'calc(-100% - 1.6rem) 10%',
      '-50% 2.8rem', '-50% calc(-100% - 0.8rem)', '-50% calc(-100% - 3rem)', '1.8rem calc(-100% - 2rem)', 'calc(-100% - 1.8rem) calc(-100% - 2rem)',
    ];
    const avoid = [...document.querySelectorAll('[data-panel] > div.absolute.z-40 > [role="status"], [role="menu"], [role="group"][aria-label="How to use"], button, [role="switch"], [role="spinbutton"], [data-variant], [data-drum-real], [data-drumbox]')]
      .filter(e => !(e as HTMLElement).closest('[aria-hidden="true"]')).map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
    // (and just above / under the balloon, when the hand is on it — on a phone its 🔊 / ▾ are at its bottom)
    const prev = el.style.translate;
    const bal = document.querySelector('[data-panel] > div.absolute.z-40 > [role="status"]')?.getBoundingClientRect();
    if (bal) {
      el.style.translate = '0px 0px';
      const o = el.getBoundingClientRect(), hh = el.offsetHeight * 1.12, ww = el.offsetWidth;
      const yAbove = bal.top - 12 - hh - o.top, yUnder = bal.bottom + 12 - o.top;
      for (const dx of [-ww / 2, -ww, 0]) { places.push(`${Math.round(dx)}px ${Math.round(yAbove)}px`); places.push(`${Math.round(dx)}px ${Math.round(yUnder)}px`); }
    }
    let best = places[0], bestC = Infinity;
    for (const p of places) {
      el.style.translate = p;
      const r = full(el);
      const off = r.left < 4 || r.top < 4 || r.right > window.innerWidth - 4 || r.bottom > window.innerHeight - 4 ? 1e6 : 0;
      const c = off + avoid.reduce((s, o) => s + Math.max(0, Math.min(r.right, o.right) - Math.max(r.left, o.left)) * Math.max(0, Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top)), 0);
      if (c < bestC - 1) { best = p; bestC = c; }
      if (c === 0) break;
    }
    // (it keeps its place while that is still free: it doesn't hop about)
    if (prev && prev !== best) {
      el.style.translate = prev;
      const r = full(el);
      const free = !(r.left < 4 || r.top < 4 || r.right > window.innerWidth - 4 || r.bottom > window.innerHeight - 4) && !avoid.some(o => Math.min(r.right, o.right) - Math.max(r.left, o.left) > 1 && Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 1);
      if (free) return;
    }
    el.style.translate = best;
  };
  const placeRef = useRef(placeCaption);
  placeRef.current = placeCaption;
  useLayoutEffect(() => { if (capRef.current) capRef.current.style.translate = ''; placeRef.current(); }, [caption]);
  useLayoutEffect(() => placeRef.current());
  // (and again while it is shown: a menu opening, the balloon moving)
  useEffect(() => {
    if (!caption) return;
    const t = window.setInterval(() => placeRef.current(), 150);
    return () => window.clearInterval(t);
  }, [caption]);
  // (Julian, it. 283) the tour starts with the voice on, in Heart, once Heart is ready; at its end the voice is put
  // back as it was (on / off)
  const [voiceReady, setVoiceReady] = useState(false);
  useEffect(() => {
    let live = true;
    const was = savedVoiceOn();
    void prepareTourVoice().then(() => { if (live) setVoiceReady(true); });
    return () => { live = false; window.dispatchEvent(new CustomEvent('mx-voice', { detail: { on: was } })); };
  }, []);
  const [down, setDown] = useState(false);
  const handRef = useRef<HTMLDivElement>(null);
  const targets = useRef<HTMLElement[]>([]);
  // (the hand's point on the screen; kept in screen terms so it follows the page when it scrolls)
  const aim = useRef<{ el: HTMLElement; fx: number; fy: number } | null>(null);
  // what the page was before the tour (put back at the end)
  const before = useRef<{ p: ReturnType<Problem['snapshot']>; delay: number } | null>(null);
  if (!before.current) before.current = { p: problemRef.current.snapshot(), delay: stepDelay };
  const end = () => {
    const b = before.current;
    if (b) { problemRef.current.restore(b.p); setStepDelay(b.delay); }
    explainClear(true);
    onEnd();
  };

  const toPanel = (r: { left: number; top: number; width: number; height: number }): Box | null => {
    const p = panelRef.current;
    if (!p) return null;
    const pr = p.getBoundingClientRect();
    return { left: r.left - pr.left - p.clientLeft + p.scrollLeft, top: r.top - pr.top - p.clientTop + p.scrollTop, width: r.width, height: r.height };
  };
  // (it. 286) the stop shown now: what it lights is found again when the board has been made anew under it (the page
  // put back at the stop's start, a digit count changed): the old elements are gone, the hole and the balloon follow
  // the new ones
  const curStop = useRef<Stop | null>(null);
  const measure = () => {
    if (targets.current.length && targets.current.every(e => !e.isConnected) && curStop.current && !curStop.current.self) {
      const fresh = curStop.current.find();
      if (fresh.length) {
        targets.current = fresh;
        const b = fresh.filter(e => e.getAttribute('role') !== 'spinbutton');
        explainRetarget(b.length ? b : fresh.slice(0, 1));
      }
    }
    const ts = targets.current.filter(e => e.isConnected);
    if (ts.length) {
      const rs = ts.map(e => e.getBoundingClientRect()).filter(r => r.width || r.height);
      if (rs.length) {
        const l = Math.min(...rs.map(r => r.left)) - PAD, t = Math.min(...rs.map(r => r.top)) - PAD;
        const b = toPanel({ left: l, top: t, width: Math.max(...rs.map(r => r.right)) + PAD - l, height: Math.max(...rs.map(r => r.bottom)) + PAD - t });
        setHole(prev => (prev && b && Math.abs(prev.left - b.left) < 0.5 && Math.abs(prev.top - b.top) < 0.5 && Math.abs(prev.width - b.width) < 0.5 && Math.abs(prev.height - b.height) < 0.5 ? prev : b));
      }
    }
    const a = aim.current;
    if (a && a.el.isConnected) {
      const r = a.el.getBoundingClientRect();
      const f = toPanel({ left: r.left + r.width * a.fx, top: r.top + r.height * a.fy, width: 0, height: 0 });
      if (f) setHand(prev => (prev && Math.abs(prev.x - f.left) < 0.5 && Math.abs(prev.y - f.top) < 0.5 ? prev : { x: f.left, y: f.top }));
    }
  };
  useEffect(() => {
    const t = window.setInterval(measure, 120);
    window.addEventListener('resize', measure);
    return () => { window.clearInterval(t); window.removeEventListener('resize', measure); };
  });

  // Pause: the hand and the voice hold where they are
  const togglePause = () => {
    const p = !pausedRef.current;
    pausedRef.current = p;
    setPaused(p);
    if (p) { voiceCtl.pause(); handRef.current?.getAnimations().forEach(x => x.pause()); if (explaining.current) pauseAll(); }
    else { voiceCtl.resume(); handRef.current?.getAnimations().forEach(x => x.play()); if (explaining.current) resumeAll(); }
  };
  useEffect(() => () => { if (pausedRef.current) voiceCtl.resume(); }, []);

  useEffect(() => {
    if (!voiceReady) return;
    let live = true;
    const stop = stops[step];
    curStop.current = stop ?? null;
    if (!stop) { end(); return; }
    // (a wait that stands still while paused; false: the stop was left)
    const wait = async (ms: number) => {
      let left = ms;
      while (left > 0) {
        await new Promise(r => { window.setTimeout(r, 100); });
        if (!live) return false;
        if (!pausedRef.current) left -= 100;
      }
      return live;
    };
    const point = async (el: HTMLElement | null, fx = 0.5, fy = 0.5) => {
      if (!el) return live;
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      aim.current = { el, fx, fy };
      measure();
      return wait(MOVE_MS);
    };
    const tap = async () => {
      handRef.current?.animate([{ scale: '1' }, { scale: '0.78' }, { scale: '1' }], { duration: 420, easing: 'ease-in-out' });
      return wait(450);
    };
    // (more of the page lit: the balloon moves under all of it)
    const light = (ts: HTMLElement[], centre: HTMLElement | null = null) => {
      targets.current = ts;
      measure();
      if (centre) { centreBalloon(centre); return; }
      const b = ts.filter(e => e.getAttribute('role') !== 'spinbutton');
      if (b.length) explainRetarget(b);
    };
    // (Julian, it. 287) Explain to Me pressed: the whole board area is lit, and the balloon under it went down to the
    // panel's bottom, under the tour bar. Instead it goes to the middle of the lit part that is on the screen (above the
    // bar): an invisible 1px mark there, the balloon (as tall as it is now) centred on it; from there the explanation's
    // own balloons take over as before
    const centreBalloon = (area: HTMLElement) => {
      const p = panelRef.current;
      if (!p) return;
      const ar = area.getBoundingClientRect(), pr = p.getBoundingClientRect();
      const barTop = document.querySelector('[role="group"][aria-label="How to use"]')?.getBoundingClientRect().top ?? window.innerHeight;
      const top = Math.max(ar.top, 0), bottom = Math.min(ar.bottom, barTop - 8, window.innerHeight);
      const balloon = [...p.querySelectorAll<HTMLElement>(':scope > div.absolute.z-40')].find(e => e.style.visibility !== 'hidden' && e.getAttribute('aria-hidden') !== 'true');
      const bh = balloon?.firstElementChild?.getBoundingClientRect().height ?? 100;
      const y = Math.max(top, (top + bottom) / 2 - bh / 2 - 12);
      const mark = document.createElement('div');
      mark.setAttribute('aria-hidden', 'true');
      mark.style.cssText = `position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:${(ar.left + ar.right) / 2 - pr.left - p.clientLeft + p.scrollLeft}px;top:${y - pr.top - p.clientTop + p.scrollTop}px`;
      p.appendChild(mark);
      undos.push(() => mark.remove());
      explainRetarget([mark]);
    };
    const until = async (ok: () => boolean, maxMs: number) => {
      let left = maxMs;
      while (!ok() && left > 0) {
        if (!(await wait(200))) return false;
        left -= 200;
      }
      return live;
    };
    const hide = () => { aim.current = null; setHand(null); };
    const undos: (() => void)[] = [];
    const act: Act = {
      point, tap, wait, light, until, hide, p: () => problemRef.current,
      delay: { get: () => delayRef.current, set: i => setStepDelayRef.current(i) },
      press: d => setDown(d),
      caption: (t, side = false) => setCaption(t ? { text: t, side } : null),
      onLeave: u => { undos.push(u); },
      explain: {
        start: () => { explaining.current = true; explainRef.current.start(); },
        stop: () => { explaining.current = false; explainRef.current.stop(); },
      },
    };
    (async () => {
      // (each stop starts from the page as it was: a stop left half-way — Next, Back — leaves nothing behind)
      if (step > 0 && before.current) problemRef.current.restore(before.current.p);
      // (Julian, it. 286) the last stop's words dissolve where they are as the hand leaves for this one; this stop's
      // balloon grows in under what it speaks of when its words come (it doesn't slide across the page)
      explainClear(true);
      if (!stop.self) {
        targets.current = stop.find();
        const t0 = targets.current[0];
        if (t0) aim.current = { el: t0, fx: 0.5, fy: 0.5 };
        measure();
        if (!(await wait(MOVE_MS))) return;
        if (stop.intro && !(await stop.intro(act))) return;
      }
      // (a drum's wheel is drawn apart from its box: the balloon goes under the box, N1 / N2 with it)
      // (found again now: the board may have been made anew since the stop began — it. 286)
      if (!stop.self) { const fresh = stop.find(); if (fresh.length) targets.current = fresh; }
      const boxes = targets.current.filter(e => e.getAttribute('role') !== 'spinbutton');
      const anchor = boxes.length ? boxes : targets.current.slice(0, 1);
      explainTour(stop.kid, stop.self ? targets.current : anchor);
      await explainWhenShown();
      if (!live) return;
      if (stop.self) { targets.current = stop.find(); measure(); if (!(await wait(400))) return; }
      // the hand shows it while the words are said; then the words' end, then on
      const shown = stop.act ? stop.act(act) : wait(300);
      const heard = explainSpoken(TOUR_SPOKEN_MS);
      if (!(await shown)) return;
      undos.splice(0).forEach(u => u());
      if (!(await heard) && !stop.said) { if (!(await wait(readMs(stop.kid) * 0.5))) return; }
      if (!(await wait(AFTER_MS))) return;
      if (live) setStep(s => (s === step ? s + 1 : s));
    })();
    return () => {
      live = false;
      undos.splice(0).forEach(u => u());
      setCaption(null);
      setDown(false);
      if (explaining.current) { explaining.current = false; if (pausedRef.current) resumeAll(); explainRef.current.stop(); }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, voiceReady]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') end(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const panel = panelRef.current;
  if (!panel) return null;
  // (Julian, it. 281) the tour bar's buttons look like the page's own: Pause / Resume as the page's Pause (amber, green
  // when paused, with ⏸ / ▶), Back and Next as one pair of the page's Prev / Next — the same blue, 1px of shade between
  // them, their outer ends cut to an arrow's point (Back's to the left, Next's to the right) — sinking in when pressed
  // (it. 284) the bar never changes size: each button / the counter is as wide as its widest label (both drawn in one
  // grid cell, the other hidden), so Pause ↔ Resume, Next ↔ Done, 9 ↔ 10 don't move its border. On a phone: smaller
  const raised = 'shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)]';
  const press3d = 'cursor-pointer select-none touch-manipulation transition-[box-shadow,filter] duration-150 ease-out hover:brightness-115 disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100';
  const label = 'text-[10px] sm:text-xs font-black uppercase tracking-[0.8px] sm:tracking-[1.5px] text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] whitespace-nowrap';
  // (it. 284) the push: one movement down while the finger / button is held, one back when let go — never two at once
  // (it was a CSS :active and a click animation over each other: jerky). A tap too short to see still shows it whole
  const PUSH = [{ translate: '0 0', scale: '1' }, { translate: '0 2px', scale: '0.95' }];
  const push = {
    onPointerDown: (e: { currentTarget: HTMLButtonElement }) => {
      const el = e.currentTarget;
      if (el.disabled) return;
      el.getAnimations().forEach(a => a.cancel());
      el.dataset.pushAt = String(performance.now());
      el.animate(PUSH, { duration: 110, easing: 'ease-out', fill: 'forwards' });
    },
    onPointerUp: (e: { currentTarget: HTMLButtonElement }) => release(e.currentTarget),
    onPointerLeave: (e: { currentTarget: HTMLButtonElement }) => release(e.currentTarget),
    onPointerCancel: (e: { currentTarget: HTMLButtonElement }) => release(e.currentTarget),
  };
  function release(el: HTMLButtonElement) {
    const at = Number(el.dataset.pushAt);
    if (!at) return;
    delete el.dataset.pushAt;
    const back = el.animate([...PUSH].reverse(), { duration: 220, delay: Math.max(0, 110 - (performance.now() - at)), easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)', fill: 'forwards' });
    back.finished.then(() => el.getAnimations().forEach(a => a.cancel())).catch(() => {});
  }
  const arrowBtn = `${label} ${press3d} flex items-center gap-1 h-7 sm:h-[1.875rem] [--tip:0.6rem] sm:[--tip:0.8rem] bg-linear-[90deg,#0c3460_0%,#104070_30%,#40668c_55%,#185082_78%,#0b2f56_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25)]`;
  const icon = 'w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0';
  const chev = 'w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0';
  const last = step >= stops.length - 1;
  return (
    <>
      {createPortal(
        <>
          {/* nothing on the page can be clicked during the tour (the balloon's 🔊 / ▾ can: they are above) */}
          <div className="absolute inset-0 z-[34]" aria-hidden="true" />
          {hole && (
            <div aria-hidden="true" className="absolute z-[35] pointer-events-none rounded-xl border-2 border-cyan-300/80 transition-[left,top,width,height] duration-700 ease-in-out"
              style={{ left: hole.left, top: hole.top, width: hole.width, height: hole.height, boxShadow: '0 0 0 200vmax rgba(0,0,0,0.6), 0 0 18px rgba(103,232,249,0.6)' }} />
          )}
          {hand && (
            <div ref={handRef} aria-hidden="true" className="absolute z-[45] pointer-events-none text-[2.25rem] leading-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)] transition-[left,top,scale] ease-in-out"
              style={{ left: hand.x, top: hand.y, translate: '-35% -8%', scale: down ? '0.84' : '1', transitionDuration: `${MOVE_MS - 50}ms, ${MOVE_MS - 50}ms, 180ms`, transitionProperty: paused ? 'none' : 'left, top, scale' }}>👆</div>
          )}
          {/* (it. 281) what the hand is doing, in two or three words, just above it (on its left near the panel's right edge) */}
          {hand && caption && (
            <div key={caption.text} ref={capRef} aria-live="polite" className="absolute z-[46] pointer-events-none whitespace-nowrap rounded-full border border-cyan-200/60 bg-cyan-400 px-2.5 py-1 text-[0.75rem] font-black uppercase tracking-wider text-zinc-950 shadow-[0_3px_10px_rgba(0,0,0,0.5)] animate-pop-in transition-[left,top] ease-in-out"
              style={{ left: hand.x, top: hand.y, transitionDuration: `${MOVE_MS - 50}ms` }}>{caption.text}</div>
          )}
        </>,
        panel,
      )}
      {createPortal(
        <div role="group" aria-label="How to use" className="fixed z-[200] left-1/2 -translate-x-1/2 bottom-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-1 sm:gap-2 rounded-2xl border border-cyan-500/40 bg-[#0f1a21]/95 px-1.5 sm:px-3 py-1.5 sm:py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6)] w-max max-w-[calc(100vw-1rem)]">
          {/* (Julian, it. 276) Pause / Resume first; Back and Next side by side */}
          <button type="button" {...push} onClick={togglePause} aria-label={paused ? 'Resume' : 'Pause'}
            className={`${label} ${press3d} ${raised} flex items-center justify-center h-7 sm:h-[1.875rem] px-2 sm:px-3 rounded-lg border ${paused ? 'border-[#145c2a] bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%]' : 'border-[#7a5200] bg-linear-[90deg,#b07a00_0%,#d69a0a_35%,#f0bd3a_55%,#c88a00_80%,#946400_100%]'}`}>
            <Both on={paused}
              a={<><svg viewBox="0 0 12 12" className={icon} aria-hidden="true"><rect x="2.5" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /><rect x="7" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /></svg>Pause</>}
              b={<><svg viewBox="0 0 12 12" className={icon} aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>Resume</>} />
          </button>
          {/* Back | Next: one pair (the shadow drawn around the cut shapes, see `raised` for the others) */}
          <div className="flex items-stretch gap-px drop-shadow-[0_3px_0_rgba(0,0,0,0.45)]">
            <button type="button" aria-label="Back" disabled={step === 0} {...push} onClick={() => { if (pausedRef.current) togglePause(); setStep(s => Math.max(0, s - 1)); }}
              className={`${arrowBtn} rounded-r-md pr-2 sm:pr-3 pl-[calc(var(--tip)+0.15rem)]`}
              style={{ clipPath: 'polygon(var(--tip) 0, 100% 0, 100% 100%, var(--tip) 100%, 0 50%)' }}>
              <svg viewBox="0 0 16 16" className={chev} aria-hidden="true"><path d="M8 3.5 3.5 8 8 12.5M13 3.5 8.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Back
            </button>
            <button type="button" aria-label={last ? 'Done' : 'Next'} {...push} onClick={() => { if (pausedRef.current) togglePause(); setStep(s => s + 1); }}
              className={`${arrowBtn} rounded-l-md pl-2 sm:pl-3 pr-[calc(var(--tip)+0.15rem)]`}
              style={{ clipPath: 'polygon(0 0, calc(100% - var(--tip)) 0, 100% 50%, calc(100% - var(--tip)) 100%, 0 100%)' }}>
              <Both on={last} a="Next" b="Done" />
              <svg viewBox="0 0 16 16" className={chev} aria-hidden="true"><path d="M3 3.5 7.5 8 3 12.5M8 3.5 12.5 8 8 12.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
          <span className="inline-flex flex-col items-center text-[10px] sm:text-[11px] font-bold tabular-nums whitespace-nowrap">
            <Both on={!voiceReady}
              a={<span className="text-zinc-400">{Math.min(step + 1, stops.length)} / {stops.length}</span>}
              b={<span className="text-cyan-300 animate-pulse" title="Getting my voice ready">🔊 …</span>} />
            {/* (the widest the counter gets: its place kept from the start) */}
            <span className="block h-0 overflow-hidden invisible" aria-hidden="true">{stops.length} / {stops.length}</span>
          </span>
          <button type="button" {...push} className={`${label} ${press3d} h-7 sm:h-[1.875rem] px-2 sm:px-3 rounded-lg border border-zinc-700 text-zinc-400! hover:text-zinc-200!`} onClick={end}>Skip</button>
        </div>,
        document.body,
      )}
    </>
  );
}
