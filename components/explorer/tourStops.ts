// How to use in Learning (moved out of HowToUse.tsx, it. 335 — unchanged): addition's stops (STOPS) and every
// operation's tour (TOURS)

import { explainHold, explainSpoken, nav, readMs, STEP_DELAYS_MS, type MathOp, type NumberData } from '../math/shared';
import type { Problem } from './useProblem';
import { seen, visible, all, one, byText, els, type Stop, UP, DOWN, drum, TOUR_SPOKEN_MS } from './tourHelpers';

// (Julian, it. 276) each stop's words start by saying what comes now: "First…", "Next…", "Last…"
export const STOPS: Stop[] = [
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
const NAMES: Record<MathOp, string> = { addition: 'Addition', subtraction: 'Subtraction', multiplication: 'Multiplication', division: 'Division', fractions: 'Fractions', probability: 'Probabilities' };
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
export const TOURS: Partial<Record<MathOp, Stop[]>> = {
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
      kid: 'Next, the wheels. Each fraction has two. The one above the line is the numerator: how many pieces we take. The one under the line is the denominator: into how many equal pieces the whole is cut. It can never be 0.',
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
    explainStop('Now the big button. Look at 1/2 + 1/3: the pieces have different sizes, so first we find a common denominator. Press Explain to Me and watch!',
      p => p.setExample('fractions', [1], [1], { n1: n([1]), d1: n([2]), n2: n([1]), d2: n([3]) }), /is our common denominator|is in both lists/),
    short(STOPS[7], NAV), stopStop, STOPS[8], newNumbersStop,
  ],
};
