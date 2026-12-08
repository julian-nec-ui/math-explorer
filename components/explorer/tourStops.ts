// How to use in Learning (moved out of HowToUse.tsx, it. 335 — unchanged): addition's stops (STOPS) and every
// operation's tour (TOURS)

import { explainHold, explainSpoken, nav, pace, seekEnd, seekStart, STEP_DELAYS_MS, type MathOp, type NumberData } from '../math/shared';
import type { Problem } from './useProblem';
import type { FracOp } from '../operations/fractions/model';
import { savedVoiceOn, savedVoiceOnly, setVoiceOnly } from './voice';
import { balloonHold } from './ExplainBalloon';
import { seen, visible, all, one, byText, els, type Act, type Stop, UP, DOWN, drum, TOUR_SPOKEN_MS, tourCtx } from './tourHelpers';
import { timesApi } from './TimesTable';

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
      if (!(await a.at(/take away/i))) return false;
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
    // (it. 401, Julian: the words start as the hand gets there) over both wheels while the first words are said — not
    // before them
    act: async a => {
      if (!(await a.point(drum(/^N2/)))) return false;
      if (!(await a.point(drum(/^N1/)))) return false;
      const n1 = () => drum(/^N1/);
      if (!(await a.point(n1(), ...UP))) return false;
      // (it. 394) each thing shown as it is said: green, then red, then the slide
      if (!(await a.at(/green/i))) return false;
      for (let i = 0; i < 2; i++) {
        if (!(await a.tap())) return false;
        const p = a.p();
        p.handleDigitCountChange('n1', Math.min(12, p.digitCounts[p.activeOp].n1 + 1));
        if (!(await a.wait(900))) return false;
      }
      if (!(await a.point(n1(), ...DOWN))) return false;
      if (!(await a.at(/\bred\b/i))) return false;
      if (!(await a.tap())) return false;
      { const p = a.p(); p.handleDigitCountChange('n1', Math.max(1, p.digitCounts[p.activeOp].n1 - 1)); }
      if (!(await a.wait(900))) return false;
      // (Julian, it. 281) a swipe: the finger down on the wheel, up — one more digit — then down — one less
      const count = (d: 1 | -1) => { const p = a.p(); p.handleDigitCountChange('n1', Math.max(1, Math.min(12, p.digitCounts[p.activeOp].n1 + d))); };
      if (!(await a.point(n1(), 0.4, 0.82))) return false;
      if (!(await a.at(/slide/i))) return false;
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
      if (!(await a.at(/dots/i))) return false;
      a.caption('Tap the dots');
      if (!(await a.tap())) return false;
      dots?.click();
      a.onLeave(() => last.dispatchEvent(new Event('mx-digit-close')));
      if (!(await a.wait(900))) return false;
      a.caption(null);
      // (the cell the wheel is in: it may have grown, on a phone)
      const cell = () => (last.isConnected ? last : one('.steps-scroll [data-op-digit="1"]'));
      if (!(await a.point(cell(), 0.5, 0.27))) return false;
      if (!(await a.at(/\bturns?\b/i))) return false;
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
      if (!(await a.at(/decimal point/i))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseType('float');
      if (!(await a.wait(900))) return false;
      const plus = one('[aria-label="More decimal places in N1"]');
      a.light(els(sw(), plus, one('[aria-label="More decimal places in N2"]')));
      if (!(await a.point(plus))) return false;
      if (!(await a.at(/how many digits|after the point/i))) return false;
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
      if (!(await a.at(/minus/i))) return false;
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
      if (!(await a.at(/longer|more time/i))) return false;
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
    // (it. 453, Julian: the explanation's buttons stood above the tour's own bar the whole tour — two rows alike) shown
    // where they really are while an explanation runs: in Explain to me's place, for this stop only
    prep: () => { const show = (on: boolean) => window.dispatchEvent(new CustomEvent('mx-tour-player', { detail: { on } })); show(true); return () => show(false); },
    act: async a => {
      if (!(await a.at(/Pause holds/i))) return false;
      if (!(await a.point(one('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]')))) return false;
      if (!(await a.at(/\bback\b/i))) return false;
      if (!(await a.point(one('button[aria-label="One step back"]')))) return false;
      if (!(await a.at(/step on/i))) return false;
      return a.point(one('button[aria-label="One step on"]'));
    } },
  // (it. 447, Julian: the balloon's buttons now stand one under the other — the speaker that shows the voice is its on /
  // off, a red ✕ on it when off; ▾ the voices under it; Aa the words at the bottom) the stop shows all three
  { find: () => els(one('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]'), one('[aria-label="Choose the voice"]')),
    kid: 'Next, my voice. This speaker moves when I talk. Tap it, and a red cross comes on it: my voice is off.', self: true, said: true,
    act: async a => {
      // (it. 395, Julian: "nu e sincronizat") told bit by bit, and each bit shown right after its words: the speaker off
      // (a red cross) and on again, then the arrow — the list of voices opened and closed — and (not on a phone, where it
      // always does) the list opening upwards, as on a phone
      const speaker = () => one('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]');
      if (!(await a.point(speaker()))) return false;
      if (!(await a.heard())) return false;
      const was = speaker()?.getAttribute('aria-pressed') === 'true';
      const setVoice = (on: boolean) => window.dispatchEvent(new CustomEvent('mx-voice', { detail: { on } }));
      a.onLeave(() => setVoice(was));
      // (the voice off: the red cross — with no voice to begin with, it only shows the taps)
      if (!(await a.tap())) return false;
      if (was) setVoice(false);
      a.caption('Voice off');
      if (!(await a.wait(1600))) return false;
      if (!(await a.tap())) return false;
      if (was) setVoice(true);
      a.caption('Voice on');
      if (!(await a.say('Tap it again, and my voice is back on.'))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      const menu = (open: boolean, up = false) => window.dispatchEvent(new CustomEvent('mx-voice-menu', { detail: { open, up } }));
      // (it. 447) last, Aa at the bottom: the words hidden — only the voice — and back (the setting as it was after the stop)
      const wordsDemo = async () => {
        if (!(await a.wait(600))) return false;
        const aa = () => one('[data-words-toggle]');
        if (!aa()) return a.wait(400);
        const wasOnly = aa()?.getAttribute('aria-pressed') === 'false';
        a.onLeave(() => setVoiceOnly(wasOnly));
        balloonHold(true);
        if (!(await a.point(aa()))) return false;
        if (!(await a.say('At the bottom, Aa. Tap it, and the words hide: you only hear me. Tap it again, and the words come back.'))) return false;
        if (!(await a.at(/words hide/i))) return false;
        if (!(await a.tap())) return false;
        setVoiceOnly(!wasOnly);
        a.caption(wasOnly ? 'Words' : 'Only my voice');
        // (the balloon changes its size meanwhile — 0.9 s —: the hand goes after the button)
        const relight = () => a.light(els(one('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]'), one('[aria-label="Choose the voice"]'), aa()));
        if (!(await a.wait(1000))) return false;
        relight();
        if (!(await a.point(aa()))) return false;
        if (!(await a.at(/again/i))) return false;
        if (!(await a.tap())) return false;
        setVoiceOnly(wasOnly);
        a.caption(null);
        if (!(await a.wait(1000))) return false;
        relight();
        // (still held: released when the stop is left, so it doesn't bounce before the next stop)
        if (!(await a.heard())) return false;
        // (it. 450, Julian) the speaker and Aa are separate: both off, the explanation waits for one of them
        relight();
        if (!(await a.say('Turn both off, and I wait for you: tap one of them to go on.'))) return false;
        if (!(await a.heard())) return false;
        return a.wait(700);
      };
      a.onLeave(() => menu(false));
      const phone = !window.matchMedia('(min-width: 48rem)').matches;
      const arrow = () => one('[aria-label="Choose the voice"]');
      if (!(await a.point(arrow()))) return false;
      if (!(await a.say('Under it, the little arrow. It opens a list of voices beside it: pick the one you like.'))) return false;
      if (!(await a.at(/opens/i))) return false;
      if (!(await a.tap())) return false;
      menu(true, false);
      // (the label once the list is fully open — it pops in for 0.7s; on a phone the list takes nearly the whole width)
      if (!(await a.wait(750))) return false;
      if (!phone) a.caption('Pick a voice');
      if (!(await a.heard())) return false;
      if (!(await a.wait(900))) return false;
      // (it. 288: where there is no room under it the list opened upwards on a computer too — then once is enough)
      const flipped = !!document.querySelector('[role="menu"]')?.className.includes('bottom-[');
      if (!(await a.tap())) return false;
      menu(false);
      a.caption(null);
      // (it. 447: the list opens beside the column on a phone too — no "upwards on a phone" any more)
      void flipped; void phone;
      return wordsDemo();
    } },
  { find: () => els(one('[role="switch"][aria-label^="Learning mode"]')),
    kid: 'Last, Learning, Lessons and Testing. Lessons teach you step by step, from the very beginning. When you are ready, switch to Testing and try it yourself. Have fun!',
    act: async a => { const m = one('[role="switch"][aria-label^="Learning mode"]'); if (!(await a.point(m, 0.84, 0.5))) return false; if (!(await a.at(/switch to Testing/i))) return false; return a.tap(); } },
];

// ---------------------------------------------------------------------------------------------------------------------
// (Julian, it. 293) How to use for every operation, in the spirit of addition's: the same hand, words, voice and green
// words; the stops shared with addition (its acts reused) with shorter words, and each operation's own stops in detail.
// Its Explain to Me runs on a chosen example that shows what is special (a borrow, two rows, a remainder, a common
// denominator) until that moment has been explained, then the tour goes on. The last stop: New Numbers (Testing is
// addition's only)
const NAMES: Record<MathOp, string> = { addition: 'Addition', subtraction: 'Subtraction', multiplication: 'Multiplication', division: 'Division', fractions: 'Fractions', probability: 'Probabilities' };
// (with Voice only the balloon has no words: the steps window's last line too — it. 399)
const balloonText = () => `${document.querySelector('[data-say-text]')?.textContent ?? ''} ${document.body.innerText.match(/Step \d+:[^\n]*/g)?.slice(-1)[0] ?? ''}`;
const tabsStop = (op: MathOp, kid: string): Stop => ({
  find: STOPS[0].find, kid,
  act: async a => {
    const other: MathOp = op === 'addition' ? 'subtraction' : 'addition';
    if (!(await a.point(byText(/^Addition$/)))) return false;
    if (!(await a.point(byText(/^Fractions$/)))) return false;
    if (!(await a.point(byText(new RegExp(`^${NAMES[other]}$`))))) return false;
    if (!(await a.at(/Now we are/i))) return false;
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
// (it. 475, Julian: with × chosen it said "1/2 + 1/3" and then explained 1/2 × 1/3) Fractions' big button: the example and
// its words for what the switch says the fractions do now
const FRAC_EX: Record<FracOp, { kid: string; f: [number, number, number, number]; done: RegExp }> = {
  add: { kid: 'Now the big button. Look at 1/2 + 1/3: the pieces have different sizes, so first we find a common denominator. Press Explain to Me and watch!', f: [1, 2, 1, 3], done: /is our common denominator|is in both lists/ },
  mul: { kid: 'Now the big button. Look at 2/3 × 3/4: we multiply the numerators, then the denominators. Press Explain to Me and watch!', f: [2, 3, 3, 4], done: /^That gives/ },
  div: { kid: 'Now the big button. Look at 1/2 ÷ 1/4: we turn the second fraction upside down and multiply. Press Explain to Me and watch!', f: [1, 2, 1, 4], done: /^That gives/ },
};
const fracNow = (): FracOp => tourCtx.p?.().fracOp ?? 'add';
const fracExplainStop: Stop = {
  find: () => STOPS[6].find(), said: true,
  get kid() { return FRAC_EX[fracNow()].kid; },
  act: async a => {
    const ex = FRAC_EX[a.p().fracOp];
    return explainStop(ex.kid, p => { const [a1, b1, a2, b2] = ex.f; p.setExample('fractions', [1], [1], { n1: n([a1]), d1: n([b1]), n2: n([a2]), d2: n([b2]) }); }, ex.done).act!(a);
  },
};
// (Julian, it. 294) a simple two-digit example explained from start to end (no carry, no borrow, no remainder)
// (it. 458: since it. 445 the band shows Pause / Prev / Next while it runs — no "Processing…" any more: that was
// waited for 8 s in vain, and the steps went on meanwhile)
const busy = () => all('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]').some(b => !b.closest('[aria-hidden="true"]') && b.getBoundingClientRect().width > 0);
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
  kid: 'And the red Stop button stops everything at once.', said: true,
  act: async a => {
    // (it. 397, Julian: "altfel e un pic confuz") said, then shown: Explain to Me pressed — the explanation goes two or
    // three steps on its own, quietly (no voice) — then the words "now I press Stop", and Stop pressed as they are said
    if (!(await a.point(byText(/^Stop$/)))) return false;
    if (!(await a.heard())) return false;
    if (!(await a.point(byText(/^Explain to Me$/)))) return false;
    // (it. 458, Julian: "maximum 2 pași, mai rapizi, fără voce", then said what it was) told first: two quick steps, quiet
    if (!(await a.say('Look: I press Explain to Me. Two quick steps, without my voice.'))) return false;
    if (!(await a.heard())) return false;
    // (it. 464: the saved setting — and with Aa on, the words shown meanwhile: voice off and words hidden would pause it)
    const was = savedVoiceOn(), wasOnly = savedVoiceOnly();
    // (it. 469) quiet without the speaker's red ✕: the speaker stays as it is, only nothing is said
    const quiet = (on: boolean) => window.dispatchEvent(new CustomEvent('mx-voice-quiet', { detail: { on } }));
    void was;
    a.onLeave(() => { quiet(false); if (wasOnly) setVoiceOnly(true); });
    if (!(await a.tap())) return false;
    if (wasOnly) setVoiceOnly(false);
    quiet(true);
    // (it. 398, Julian: "de 2 ori mai repede, să nu pierdem timp") the quiet steps get less than half their reading time
    pace.read = 0.2;
    a.onLeave(() => { pace.read = 1; });
    a.explain.start();
    if (!(await a.until(busy, 8000))) return false;
    // (two steps, read quietly — the second one a moment on screen)
    if (!(await a.until(() => nav.step >= 2, 30000))) return false;
    // (the next step held at once — two steps, no more — while the second one stays a moment and the words are said)
    let release: (() => void) | null = explainHold();
    const free = () => { release?.(); release = null; };
    a.onLeave(free);
    if (!(await a.wait(1600))) return false;
    if (!(await a.point(byText(/^Stop$/)))) return false;
    quiet(false);
    if (wasOnly) setVoiceOnly(true);
    if (!(await a.say('That was Explain to Me. Now I press Stop, and everything stops at once.'))) return false;
    if (!(await a.at(/\bStop\b/))) return false;
    a.caption('Stop!');
    if (!(await a.tap())) return false;
    a.explain.stop();
    free();
    pace.read = 1;
    if (!(await a.heard())) return false;
    if (!(await a.wait(1200))) return false;
    a.caption(null);
    return a.wait(500);
  },
};
const newNumbersStop: Stop = {
  find: () => els(byText(/^New (Numbers|Question)$/)),
  kid: 'Last, New Numbers gives you a new problem. Change the numbers, press Explain to Me, and watch again. Have fun!',
  act: async a => {
    if (!(await a.point(byText(/^New (Numbers|Question)$/)))) return false;
    if (!(await a.at(/new problem/i))) return false;
    if (!(await a.tap())) return false;
    const p = a.p(), op = p.activeOp;
    p.regenerate(p.digitCounts[op].n1, p.digitCounts[op].n2, p.numberTypes[op]);
    return a.wait(1200);
  },
};
const short = (st: Stop, kid: string): Stop => ({ ...st, kid });

// (it. 483, Julian) the multiplication table (under Explain to Me's band; on a phone it pops up): the hand presses a number
// on top, then one on the left, each as the words say it; the lines run, and the answer lights up where they meet.
// 4 and 6: on the small table (4 5 6 to start with) both are there at once
const TT_GRID = '[aria-label="Multiplication table"]';
const ttKey = (label: string) => one(`[aria-label="${label}"]`);
const showTimesTable = async (a: Act, top: RegExp, left: RegExp): Promise<boolean> => {
  const t = timesApi.current;
  if (!t) return true;
  t.reset(true);
  t.open(true);
  // (the phone's table grows in first)
  if (!(await a.wait(500))) return false;
  const grid = one(TT_GRID);
  // (lit, with the balloon beside it, not over its middle: it would cover the keys the hand presses)
  if (grid) a.light(els(grid));
  if (!(await a.at(top))) return false;
  if (!(await a.point(ttKey('Column 4')))) return false;
  if (!(await a.tap())) return false;
  t.pick('c', 4);
  if (!(await a.at(left))) return false;
  if (!(await a.point(ttKey('Row 6')))) return false;
  if (!(await a.tap())) return false;
  t.pick('r', 6);
  // (the lines run, the answer comes in slowly — see TimesTable's SHOW_MS)
  if (!(await a.wait(2900))) return false;
  if (grid && !(await a.point(grid.querySelector<HTMLElement>('.tt-x') ?? grid))) return false;
  return a.heard();
};
// …and put away again: lines back, the phone's table closed
const hideTimesTable = () => { timesApi.current?.reset(true); timesApi.current?.open(false); };
const timesStop: Stop = {
  // (the table's own box: on a phone the table itself is still opening when the stop looks for it)
  find: () => els(one('[data-times]')),
  kid: 'Next, the multiplication table. Press a number on top, 4: two lines run down its column. Then a number on the left, 6: the lines meet, and there is the answer. 4 × 6 = 24!',
  // (on a phone it is closed: opened before the stop looks for it, put away at its end)
  prep: () => { timesApi.current?.open(true); return hideTimesTable; },
  act: a => showTimesTable(a, /on top/, /on the left/),
};
// (it. 400, Julian: "să nu ne repetăm") Take a Tour explains these once; each part's How to use only does them, with a
// word of what it does
const WHEELS = "Let's press the green arrow to give a number one more digit, and the red one to take one away. Or slide the wheel up and down.";
const DIGITS = "Now let's tap the three dots on a digit, and turn it.";
const DECIMAL = "Let's switch to numbers with a decimal point, and add one digit after the point.";
const DELAY = "Let's give each step a little more time.";
const n = (d: number[]): NumberData => ({ digits: d, decimalCount: 0, sign: 1 });
// (it. 476) a fraction's numerator / denominator on the board (the number itself, not its wheel)
const fracPart = (k: 'n1' | 'd1' | 'n2' | 'd2') => visible(all(`[data-frac-part="${k}"]`));
const div = (cls: string) => visible(all('button').filter(b => b.textContent?.trim() === cls));
// (it. 399, Julian) Probabilities' own tour: its keys of the kinds of problem, its question, its Explain to Me (the balls
// counted, the fractions sliding in beside the jar, all of them making 1)
const probKey = (name: string) => visible(all('[data-prob-key]').filter(b => b.textContent?.trim().toUpperCase() === name));
const probStops = (): Stop[] => [
  tabsStop('probability', 'First, the tabs on top. Now we are in Probabilities: how likely something is to happen.'),
  { find: () => els(one('[role="radiogroup"][aria-label="Kind of problem"]')),
    kid: 'Next, these keys choose the kind of problem: one colour from a jar, how likely, not, a die, or, and, a tree, an experiment, or a prediction. Look, I press A die.',
    act: async a => {
      if (!(await a.point(probKey('ONE COLOUR')))) return false;
      if (!(await a.at(/a die/))) return false;
      if (!(await a.point(probKey('A DIE')))) return false;
      if (!(await a.at(/a tree/))) return false;
      if (!(await a.point(probKey('TREE')))) return false;
      if (!(await a.at(/I press/))) return false;
      if (!(await a.point(probKey('A DIE')))) return false;
      if (!(await a.tap())) return false;
      probKey('A DIE')?.click();
      a.onLeave(() => probKey('ONE COLOUR')?.click());
      if (!(await a.heard())) return false;
      if (!(await a.wait(1500))) return false;
      if (!(await a.point(probKey('ONE COLOUR')))) return false;
      if (!(await a.say('Now a die problem is on the board. And back to One colour.'))) return false;
      if (!(await a.at(/back/))) return false;
      if (!(await a.tap())) return false;
      probKey('ONE COLOUR')?.click();
      if (!(await a.heard())) return false;
      return a.wait(800);
    } },
  { find: () => els(one('[data-prob-ask]')),
    kid: 'Here is the question. The highlighted part is what we want to find.',
    act: async a => {
      const hl = one('[data-prob-ask] [data-ask]');
      if (!(await a.point(one('[data-prob-ask]'), 0.5, 0.3))) return false;
      if (!(await a.at(/highlighted/))) return false;
      a.light(els(hl ?? one('[data-prob-ask]')));
      if (!(await a.point(hl, 0.5, 0.6))) return false;
      a.caption('What we look for');
      if (!(await a.heard())) return false;
      if (!(await a.wait(1200))) return false;
      a.caption(null);
      return true;
    } },
  short(STOPS[5], DELAY),
  explainStop('Now the big button. Press Explain to Me: we count the balls together, step by step, and find the probability. Watch!',
    () => { probKey('ONE COLOUR')?.click(); }, /out of all the balls/),
  short(newNumbersStop, 'Last, New Question gives you a new problem: another jar, with other balls. Pick a kind, press Explain to Me, and watch again. Have fun!'),
];
// (it. 400, Julian) Take a Tour: the common parts of the whole app, once — on Addition's board, no tab chosen — with a
// word about what is special in some parts; each part's How to use then shows it with its example
const tab = (name: string) => byText(new RegExp(`^${name}$`));
// (it. 456, Julian) the tab the hand is on lit as if chosen (OperationTabs); null: back to the one really chosen
const peekTab = (name: string | null) => window.dispatchEvent(new CustomEvent('mx-tour-tab', { detail: { op: name ? (tab(name)?.closest('button')?.getAttribute('data-op') ?? null) : null } }));
// (it. 465, Julian) the explanation window: where it is (beside the board on a computer, at the bottom on a phone), the
// arrow that opens and closes it, and its edge that makes it bigger or smaller. Hidden until this stop (MathExplorer);
// on a phone the tour's bar first rises, smoothly, off the window
const stepsBox = () => document.querySelector<HTMLElement>('[role="log"]')?.parentElement ?? null;
const stepsToggle = () => one('[aria-label="Open the explanation window"], [aria-label="Close the explanation window"]');
const stepsEdge = () => one('[role="separator"][aria-label="Resize the explanation window"]');
let liftBase = 0;
const liftFor = (h: number) => window.dispatchEvent(new CustomEvent('mx-tour-lift', { detail: { px: h + 8 - liftBase } }));
const stepsStop: Stop = {
  find: () => els(stepsBox()),
  kid: 'Next, the explanation window. Every step of the explanation is written here, one under the other.', said: true,
  prep: () => {
    window.dispatchEvent(new CustomEvent('mx-tour-steps', { detail: { on: true } }));
    const bar = one('[role="group"][aria-label="How to use"]'), box = stepsBox();
    if (bar && box) {
      const r = box.getBoundingClientRect();
      // (under the board — a phone —: the bar goes up just above the window)
      if (r.width > r.height) { liftBase = window.innerHeight - bar.getBoundingClientRect().bottom; liftFor(window.innerHeight - r.top); }
    }
    return () => {
      window.dispatchEvent(new CustomEvent('mx-tour-lift', { detail: { px: 0 } }));
      window.dispatchEvent(new CustomEvent('mx-tour-steps', { detail: { on: false } }));
    };
  },
  act: async a => {
    const box = stepsBox();
    if (!box) return a.heard();
    const side = (() => { const r = box.getBoundingClientRect(); return r.height > r.width; })();
    const wasOpen = stepsToggle()?.getAttribute('aria-expanded') === 'true';
    const lifting = !side;
    const follow = () => { if (lifting) liftFor(box.getBoundingClientRect().height); };
    // (the light follows the window while it opens, grows, shrinks or closes)
    const track = async (ms: number) => { for (let t = 0; t <= ms; t += 100) { a.light(els(box)); follow(); if (!(await a.wait(100))) return false; } return true; };
    a.onLeave(() => { if ((stepsToggle()?.getAttribute('aria-expanded') === 'true') !== wasOpen) stepsToggle()?.click(); });
    if (!(await a.heard())) return false;
    if (!(await a.say(side ? 'On a computer, it is here, on the right of the board.' : Math.min(window.innerWidth, window.innerHeight) < 500 ? 'On a phone, it is here, at the bottom.' : 'On a tablet, it is here, at the bottom.'))) return false;
    if (!(await a.heard())) return false;
    // open it (its own slide), then make it bigger and smaller by its edge, then close it
    if (!(await a.say('Tap the arrow, and it opens.'))) return false;
    if (!(await a.point(stepsToggle()))) return false;
    if (!(await a.tap())) return false;
    if (stepsToggle()?.getAttribute('aria-expanded') !== 'true') stepsToggle()?.click();
    if (!(await track(900))) return false;
    if (lifting) liftFor(box.getBoundingClientRect().height);
    if (!(await a.heard())) return false;
    if (!(await a.say(side ? 'Drag its left edge, and it gets wider, or narrower.' : 'Drag its top edge, and it gets taller, or shorter.'))) return false;
    const edge = stepsEdge();
    if (edge) {
      if (!(await a.point(edge))) return false;
      a.press(true);
      const st = box.style, was = { w: st.width, h: st.height, t: st.transition, minW: st.minWidth, maxW: st.maxWidth };
      const r0 = box.getBoundingClientRect();
      const grow = side ? Math.min(window.innerWidth * 0.6, r0.width + 160) : Math.min(window.innerHeight * 0.45, r0.height + 120);
      st.transition = side ? 'width 1100ms cubic-bezier(0.45, 0, 0.25, 1)' : 'height 1100ms cubic-bezier(0.45, 0, 0.25, 1)';
      if (side) { st.maxWidth = '70vw'; st.width = `${grow}px`; } else { st.height = `${grow}px`; if (lifting) liftFor(grow); }
      void track(1200);
      if (!(await a.wait(200))) return false;
      if (!(await a.point(edge))) return false;
      if (!(await a.wait(900))) return false;
      if (side) st.width = `${r0.width}px`; else { st.height = `${r0.height}px`; if (lifting) liftFor(r0.height); }
      void track(1200);
      if (!(await a.wait(200))) return false;
      if (!(await a.point(edge))) return false;
      if (!(await a.wait(900))) return false;
      a.press(false);
      st.width = was.w; st.height = was.h; st.minWidth = was.minW; st.maxWidth = was.maxW;
      requestAnimationFrame(() => { st.transition = was.t; });
      follow();
    }
    if (!(await a.heard())) return false;
    if (!(await a.say('Tap the arrow again, and it closes.'))) return false;
    if (!(await a.point(stepsToggle()))) return false;
    if (!(await a.tap())) return false;
    if (stepsToggle()?.getAttribute('aria-expanded') === 'true') stepsToggle()?.click();
    if (!(await track(900))) return false;
    follow();
    if (!(await a.heard())) return false;
    return a.wait(500);
  },
};
export const GENERAL_STOPS: Stop[] = [
  { find: STOPS[0].find,
    kid: "Welcome! Let's take a tour of the app. First, the tabs on top: each one is a part of maths. Addition puts numbers together. Subtraction takes one number away from another. Multiplication adds the same number many times. Division shares a number into equal groups. Fractions work with parts of a whole. Probabilities tell how likely something is.",
    act: async a => {
      // (it. 469, Julian: "să arăți ecranul de addition … subtraction … suntem în sync") each part's page really shown as
      // its name is said (nothing pressed on it), then back to the page we started from
      const from = a.p().activeOp;
      a.onLeave(() => { peekTab(null); if (a.p().activeOp !== from) a.p().selectOp(from); });
      for (const [re, name, op] of [[/Addition puts/, 'Addition', 'addition'], [/Subtraction takes/, 'Subtraction', 'subtraction'], [/Multiplication adds/, 'Multiplication', 'multiplication'], [/Division shares/, 'Division', 'division'], [/Fractions work/, 'Fractions', 'fractions'], [/Probabilities tell/, 'Probabilities', 'probability']] as [RegExp, string, MathOp][]) {
        if (!(await a.at(re))) return false;
        if (!(await a.point(tab(name)))) return false;
        peekTab(name);
        if (a.p().activeOp !== op) a.p().selectOp(op);
      }
      if (!(await a.heard())) return false;
      return a.wait(600);
    } },
  // (it. 466, Julian) the fractions' two wheels shown on a fraction: Fractions opened, the numerator's wheel (above the
  // line) and the denominator's (under it) each given one more digit, then all put back
  { ...STOPS[1],
    kid: `${STOPS[1].kid} In Fractions, each fraction has two wheels: the numerator above the line, and the denominator under it.`,
    act: async a => {
      if (STOPS[1].act && !(await STOPS[1].act(a))) return false;
      const from = a.p().activeOp;
      let was: { n1: number; d1: number } | null = null;
      a.onLeave(() => {
        const p = a.p();
        if (was && p.activeOp === 'fractions') { p.handleFracCountChange('n1', was.n1); p.handleFracCountChange('d1', was.d1); }
        peekTab(null);
        if (p.activeOp !== from) p.selectOp(from);
      });
      if (!(await a.at(/In Fractions/))) return false;
      if (!(await a.point(tab('Fractions')))) return false;
      if (!(await a.tap())) return false;
      a.p().selectOp('fractions');
      peekTab('Fractions');
      if (!(await a.wait(1100))) return false;
      { const c = a.p().fracCounts; was = { n1: c.n1, d1: c.d1 }; }
      const more = (k: 'n1' | 'd1') => { const p = a.p(); p.handleFracCountChange(k, Math.min(6, p.fracCounts[k] + 1)); };
      // (it. 476, Julian) the finger first on the number itself as it is named, then on its wheel (both lit)
      a.light(els(drum(/^Numerator 1/), drum(/^Denominator 1/), fracPart('n1'), fracPart('d1')));
      if (!(await a.at(/the numerator/i))) return false;
      if (!(await a.point(fracPart('n1')))) return false;
      a.caption('Numerator');
      if (!(await a.wait(700))) return false;
      a.caption(null);
      if (!(await a.point(drum(/^Numerator 1/), ...UP))) return false;
      if (!(await a.tap())) return false;
      more('n1');
      if (!(await a.wait(800))) return false;
      if (!(await a.at(/the denominator/i))) return false;
      if (!(await a.point(fracPart('d1')))) return false;
      a.caption('Denominator');
      if (!(await a.wait(700))) return false;
      a.caption(null);
      if (!(await a.point(drum(/^Denominator 1/), ...UP))) return false;
      if (!(await a.tap())) return false;
      more('d1');
      if (!(await a.wait(900))) return false;
      a.caption(null);
      return a.heard();
    } },
  STOPS[2], STOPS[3], STOPS[4], STOPS[5],
  { find: STOPS[6].find,
    kid: 'Now the big button. Press Explain to Me, and I show you, step by step, how it is done. Each part shows its own example in How to use.',
    act: async a => a.point(byText(/^Explain to Me$/)) },
  STOPS[7], stopStop, stepsStop,
  short(newNumbersStop, 'New Numbers gives you a new problem, to try again.'),
  { find: STOPS[0].find,
    kid: 'Some parts have something extra. Fractions find a common denominator first. Look:',
    act: async a => {
      // (it. 459, Julian: "nu se întâmplă nimic") each part really opened — its tab pressed — and what it has extra shown,
      // then back to the part we were in. (it. 463, Julian: "foarte rapid … maxim 6 secunde") Fractions: 1/2 + 1/3
      // explained quickly and quietly, up to its common denominator, then on
      const from = a.p().activeOp;
      // (it. 464, Julian: after it the voice stayed off — and with Aa on, the words hidden too: nothing at all) the
      // settings as saved, not read off the balloon's buttons (not found there at that moment)
      const speakerOn = savedVoiceOn();
      const quiet = (on: boolean) => window.dispatchEvent(new CustomEvent('mx-voice-quiet', { detail: { on } }));
      void speakerOn;
      let wasOnly = false;
      let release: (() => void) | null = null;
      const quietOff = () => { release?.(); release = null; pace.read = 1; if (wasOnly) { setVoiceOnly(true); wasOnly = false; } quiet(false); };
      a.onLeave(() => { seekEnd(); a.explain.stop(); quietOff(); peekTab(null); if (a.p().activeOp !== from) a.p().selectOp(from); });
      const open = async (name: string, op: MathOp) => {
        if (!(await a.point(tab(name)))) return false;
        if (!(await a.tap())) return false;
        a.p().selectOp(op);
        peekTab(name);
        return a.wait(1100);
      };
      if (!(await a.at(/Fractions find/))) return false;
      if (!(await open('Fractions', 'fractions'))) return false;
      // (it. 475: adding — × or ÷ chosen before would explain something else than the common denominator)
      a.p().chooseFracOp('add');
      a.p().setExample('fractions', [1], [1], { n1: n([1]), d1: n([2]), n2: n([1]), d2: n([3]) });
      if (!(await a.heard())) return false;
      const area = one('.steps-scroll');
      if (!(await a.point(byText(/^Explain to Me$/)))) return false;
      if (!(await a.tap())) return false;
      a.hide();
      wasOnly = savedVoiceOnly();
      if (wasOnly) setVoiceOnly(false);
      quiet(true);
      pace.read = 0;
      a.explain.start();
      if (area) a.light(els(area), area);
      // (run on without waiting — every pause skipped, every animation instant, as Next does — to the common
      // denominator; there it is shown a moment)
      if (!(await a.until(busy, 6000))) return false;
      // (where the common denominator has been found: the next step about to begin — there everything stops, as Next does)
      let there = false;
      nav.target = { step: 3, fired: -1 };
      nav.onStop = () => { nav.onStop = null; release = explainHold(); seekEnd(); there = true; };
      seekStart();
      const found = await a.until(() => there, 8000);
      if (!found) { nav.target = null; nav.onStop = null; seekEnd(); return false; }
      if (!(await a.wait(2600))) return false;
      // (stopped first, still held — let go only once it is gone, so no next words flash in)
      a.explain.stop();
      if (!(await a.wait(500))) return false;
      quietOff();
      // (it. 483, Julian) Multiplication: its times table, the hand pressing 4 and 6
      if (!(await a.say('Multiplication has a times table. A number on top, a number on the left: the answer is where the lines meet.'))) return false;
      if (!(await open('Multiplication', 'multiplication'))) return false;
      if (!(await a.until(() => !!timesApi.current && !!one('[data-times]'), 3000))) return false;
      if (!(await showTimesTable(a, /on top/, /on the left/))) { hideTimesTable(); return false; }
      hideTimesTable();
      if (!(await a.wait(700))) return false;
      if (!(await a.say('Division can keep a remainder, or go on after the point.'))) return false;
      if (!(await open('Division', 'division'))) return false;
      // (it. 471, Julian: the light stayed on the whole board, over these buttons) its own buttons lit: how the point
      // is moved (CLASSIC, EQUAL DECIMALS) and the result (REMAINDER, DECIMALS)
      if (!(await a.until(() => !!div('REMAINDER') && !!div('DECIMALS'), 3000))) return false;
      a.light(els(div('REMAINDER'), div('DECIMALS')));
      if (!(await a.point(div('REMAINDER')))) return false;
      if (!(await a.at(/after the point/))) return false;
      if (!(await a.point(div('DECIMALS')))) return false;
      if (!(await a.heard())) return false;
      a.light(els(div('CLASSIC'), div('EQUAL DECIMALS')));
      if (!(await a.point(div('CLASSIC')))) return false;
      if (!(await a.say('And CLASSIC or EQUAL DECIMALS: two ways to move the decimal point before we divide.'))) return false;
      if (!(await a.at(/EQUAL DECIMALS/))) return false;
      if (!(await a.point(div('EQUAL DECIMALS')))) return false;
      if (!(await a.heard())) return false;
      if (!(await a.say('Probabilities have keys for the kind of problem: a jar of balls, a die, coins, and more.'))) return false;
      if (!(await open('Probabilities', 'probability'))) return false;
      if (!(await a.until(() => !!one('[role="radiogroup"][aria-label="Kind of problem"]'), 3000))) return false;
      const keys = one('[role="radiogroup"][aria-label="Kind of problem"]');
      a.light(els(keys));
      if (!(await a.point(keys))) return false;
      if (!(await a.heard())) return false;
      return a.wait(600);
    } },
  STOPS[8],
  short(STOPS[9], 'Next, Learning, Lessons and Testing. Lessons teach you step by step, from the very beginning. When you are ready, switch to Testing and try it yourself.'),
  { find: () => els(one('[data-howto]')),
    kid: 'Last, How to use. Pick a part, press How to use, and I show you how that part works, with an example. Have fun!',
    act: async a => { if (!(await a.point(one('[data-howto]')))) return false; return a.heard(); } },
];
export const TOURS: Partial<Record<MathOp, Stop[]>> = {
  probability: probStops(),
  addition: [
    tabsStop('addition', 'First, the tabs on top. Now we are in Addition: putting numbers together.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], "Let's switch to numbers with a minus, and give the first number a minus."),
    short(STOPS[5], DELAY),
    fullExplainStop('Now the big button. Let us try 23 + 14. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('addition', [2, 3], [1, 4])),
    newNumbersStop,
  ],
  subtraction: [
    tabsStop('subtraction', 'First, the tabs on top. Now we are in Subtraction: taking one number away from another.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], 'And this switch: plain numbers, where the top number is always the bigger one, or numbers with a minus. Then the answer can be below zero.'),
    short(STOPS[5], DELAY),
    fullExplainStop('Now the big button. Let us try 48 − 23. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('subtraction', [4, 8], [2, 3])),
    newNumbersStop,
  ],
  multiplication: [
    tabsStop('multiplication', 'First, the tabs on top. Now we are in Multiplication: adding the same number many times.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], 'And this switch: plain numbers, or numbers with a minus. Minus times minus makes plus!'),
    short(STOPS[5], DELAY),
    timesStop,
    fullExplainStop('Now the big button. Let us try 12 × 3. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('multiplication', [1, 2], [3])),
    newNumbersStop,
  ],
  division: [
    tabsStop('division', 'First, the tabs on top. Now we are in Division: sharing a number into equal groups.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    { find: () => els(div('CLASSIC'), div('EQUAL DECIMALS')),
      kid: 'Next, these two matter for numbers with a decimal point. CLASSIC moves the point of the number we divide by. EQUAL DECIMALS gives both numbers the same digits after the point.',
      act: async a => {
        if (!(await a.at(/CLASSIC moves/))) return false;
        if (!(await a.point(div('CLASSIC')))) return false;
        if (!(await a.at(/EQUAL DECIMALS gives/))) return false;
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
        if (!(await a.at(/DECIMALS goes/))) return false;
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
    newNumbersStop,
  ],
  fractions: [
    tabsStop('fractions', 'First, the tabs on top. Now we are in Fractions: parts of a whole.'),
    // (fractions have no drum boxes: the balloon goes under the first fraction's digits, next to its two wheels)
    { find: () => els(...(all('.steps-scroll [data-op-digit]').filter(seen).slice(0, 2) as HTMLElement[]), drum(/^Numerator 1/), drum(/^Denominator 1/)),
      kid: 'Next, the wheels. Each fraction has two. The one above the line is the numerator: how many pieces we take. The one under the line is the denominator: into how many equal pieces the whole is cut. It can never be 0.',
      act: async a => {
        // (it. 401) over both wheels while the first words are said
        if (!(await a.point(drum(/^Denominator 1/)))) return false;
        if (!(await a.point(drum(/^Numerator 1/)))) return false;
        // (it. 476, Julian: "stai cu mâna pe o rotiță") the finger on the numerator itself — the number above the line —
        // as it is named, then on the denominator under the line, each with its name beside the finger
        a.onLeave(() => a.caption(null));
        if (!(await a.at(/above the line/i))) return false;
        if (!(await a.point(fracPart('n1')))) return false;
        a.caption('Numerator');
        if (!(await a.at(/under the line/i))) return false;
        a.caption(null);
        if (!(await a.point(fracPart('d1')))) return false;
        a.caption('Denominator');
        if (!(await a.at(/never be 0/i))) return false;
        if (!(await a.heard())) return false;
        a.caption(null);
        return a.wait(500);
      } },
    { find: () => els(one('.steps-scroll [data-op-digit]')),
      kid: DIGITS,
      act: async a => {
        const d = one('.steps-scroll [data-op-digit]');
        if (!d) return true;
        a.light(els(d));
        const dots = d.querySelector<HTMLElement>('[data-digit-dots]');
        if (!(await a.point(dots ?? d))) return false;
        if (!(await a.at(/dots/i))) return false;
        a.caption('Tap the dots');
        if (!(await a.tap())) return false;
        dots?.click();
        a.onLeave(() => d.dispatchEvent(new Event('mx-digit-close')));
        if (!(await a.wait(900))) return false;
        a.caption(null);
        if (!(await a.point(d.isConnected ? d : one('.steps-scroll [data-op-digit]'), 0.5, 0.27))) return false;
        if (!(await a.at(/\bturns?\b/i))) return false;
        for (let i = 0; i < 2; i++) {
          if (!(await a.tap())) return false;
          const p = a.p();
          p.cycleFractionDigit('n1', p.fracParts.n1.digits.length - 1, 1);
          if (!(await a.wait(800))) return false;
        }
        (d.isConnected ? d : one('.steps-scroll [data-op-digit]'))?.dispatchEvent(new Event('mx-digit-close'));
        return a.wait(600);
      } },
    // (it. 475, Julian) what the fractions do: + / −, × or ÷ — each shown, then back to the one chosen
    { find: () => els(one('[role="switch"][aria-label^="What the fractions do"]')),
      kid: 'Next, this switch: what the fractions do. Add or take away, multiply, or divide.',
      act: async a => {
        const sw = () => one('[role="switch"][aria-label^="What the fractions do"]');
        const from = a.p().fracOp;
        const xs: Record<FracOp, number> = { add: 0.17, mul: 0.5, div: 0.83 };
        for (const [re, op] of [[/Add or take away/, 'add'], [/multiply/, 'mul'], [/divide/, 'div']] as [RegExp, FracOp][]) {
          if (!(await a.point(sw(), xs[op], 0.5))) return false;
          if (!(await a.at(re))) return false;
          if (!(await a.tap())) return false;
          a.p().chooseFracOp(op);
          if (!(await a.wait(700))) return false;
        }
        if (!(await a.heard())) return false;
        if (from !== 'div') {
          if (!(await a.point(sw(), xs[from], 0.5))) return false;
          if (!(await a.tap())) return false;
          a.p().chooseFracOp(from);
        }
        return a.wait(700);
      } },
    short(STOPS[4], 'And this switch: plain fractions, or fractions with a minus.'),
    short(STOPS[5], DELAY),
    fracExplainStop,
    newNumbersStop,
  ],
};
