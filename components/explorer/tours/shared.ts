// (it. 494, refactor) part of the How to use tours, moved out of tourStops.ts unchanged
import { explainHold, explainSpoken, nav, pace, type MathOp, type NumberData } from '../../math/shared';
import type { Problem } from '../useProblem';
import type { FracOp } from '../../operations/fractions/model';
import { savedVoiceOn, savedVoiceOnly, setVoiceOnly } from '../voice';
import { visible, all, one, byText, els, type Act, type Stop, TOUR_SPOKEN_MS, tourCtx } from '../tourHelpers';
import { timesApi } from '../TimesTable';
import { STOPS } from './addStops';

// ---------------------------------------------------------------------------------------------------------------------
// (Julian, it. 293) How to use for every operation, in the spirit of addition's: the same hand, words, voice and green
// words; the stops shared with addition (its acts reused) with shorter words, and each operation's own stops in detail.
// Its Explain to Me runs on a chosen example that shows what is special (a borrow, two rows, a remainder, a common
// denominator) until that moment has been explained, then the tour goes on. The last stop: New Numbers (Testing is
// addition's only)
export const NAMES: Record<MathOp, string> = { addition: 'Addition', subtraction: 'Subtraction', multiplication: 'Multiplication', division: 'Division', fractions: 'Fractions', probability: 'Probabilities', lines: 'Slope & Lines', placevalue: 'Place Value', moneytime: 'Money & Time', equalfrac: 'Equal Fractions', tenths: 'Tenths & Hundredths', ratios: 'Ratios', proportions: 'Proportions', pythagoras: 'Pythagoras', functions: 'Functions', equations: 'Equations', systems: 'Systems of Equations', volume: 'Volume', areas: 'Areas of Solids', intervals: 'Intervals', unions: 'Union & Intersection', inequal: 'Inequalities', radicals: 'Square Roots', quadratic: 'Quadratic Equations', algfrac: 'Algebraic Fractions', factoring: 'Factoring', formulas: 'Short Formulas', liketerms: 'Like Terms', shapes: 'Flat Shapes', waves: 'Sine & Cosine', twostep: 'Two-Step Equations', twoineq: 'Two-Step Inequalities', simplify: 'Simplify Expressions', circles: 'Circles', boxes: 'Boxes', prisms: 'Prisms', percents: 'Percents', pchange: 'Percent Change', numline: 'Number Line', plane: 'Coordinate Plane', angles: 'Angles', parallels: 'Parallel Lines', scaledraw: 'Scale Drawings', moves: 'Transformations', powers: 'Powers', scinot: 'Scientific Notation', data: 'Data', samples: 'Samples', scatter: 'Scatter Plots', gcflcm: 'GCF & LCM', onestep: 'One-Step Equations' };
// (with Voice only the balloon has no words: the steps window's last line too — it. 399)
export const balloonText = () => `${document.querySelector('[data-say-text]')?.textContent ?? ''} ${document.querySelector('[data-said-text]')?.getAttribute('data-said-text') ?? ''} ${document.body.innerText.match(/Step \d+:[^\n]*/g)?.slice(-1)[0] ?? ''}`;
export const tabsStop = (op: MathOp, kid: string): Stop => ({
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
export const explainStop = (kid: string, example: (p: Problem) => void, done: RegExp): Stop => ({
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
export const FRAC_EX: Record<FracOp, { kid: string; f: [number, number, number, number]; done: RegExp }> = {
  add: { kid: 'Now the big button. Look at 1/2 + 1/3: the pieces have different sizes, so first we find a common denominator. Press Explain to Me and watch!', f: [1, 2, 1, 3], done: /is our common denominator|is in both lists/ },
  mul: { kid: 'Now the big button. Look at 2/3 × 3/4: we multiply the numerators, then the denominators. Press Explain to Me and watch!', f: [2, 3, 3, 4], done: /^That gives/ },
  div: { kid: 'Now the big button. Look at 1/2 ÷ 1/4: we turn the second fraction upside down and multiply. Press Explain to Me and watch!', f: [1, 2, 1, 4], done: /^That gives/ },
};
export const fracNow = (): FracOp => tourCtx.p?.().fracOp ?? 'add';
export const fracExplainStop: Stop = {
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
export const busy = () => all('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]').some(b => !b.closest('[aria-hidden="true"]') && b.getBoundingClientRect().width > 0);
export const fullExplainStop = (kid: string, example: (p: Problem) => void): Stop => ({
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
export const stopStop: Stop = {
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
export const newNumbersStop: Stop = {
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
export const short = (st: Stop, kid: string): Stop => ({ ...st, kid });

// (it. 483, Julian) the multiplication table (under Explain to Me's band; on a phone it pops up): the hand presses a number
// on top, then one on the left, each as the words say it; the lines run, and the answer lights up where they meet.
// 4 and 6: on the small table (4 5 6 to start with) both are there at once
export const TT_GRID = '[aria-label="Multiplication table"]';
export const ttKey = (label: string) => one(`[aria-label="${label}"]`);
export const showTimesTable = async (a: Act, top: RegExp, left: RegExp): Promise<boolean> => {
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
export const hideTimesTable = () => { timesApi.current?.reset(true); timesApi.current?.open(false); };
export const timesStop: Stop = {
  // (the table's own box: on a phone the table itself is still opening when the stop looks for it)
  find: () => els(one('[data-times]')),
  kid: 'Next, the multiplication table. Press a number on top, 4: two lines run down its column. Then a number on the left, 6: the lines meet, and there is the answer. 4 × 6 = 24!',
  // (on a phone it is closed: opened before the stop looks for it, put away at its end)
  prep: () => { timesApi.current?.open(true); return hideTimesTable; },
  act: a => showTimesTable(a, /on top/, /on the left/),
};
// (it. 400, Julian: "să nu ne repetăm") Take a Tour explains these once; each part's How to use only does them, with a
// word of what it does
export const WHEELS = "Let's press the green arrow to give a number one more digit, and the red one to take one away. Or slide the wheel up and down.";
export const DIGITS = "Now let's tap the three dots on a digit, and turn it.";
export const DECIMAL = "Let's switch to numbers with a decimal point, and add one digit after the point.";
export const DELAY = "Let's give each step a little more time.";
export const n = (d: number[]): NumberData => ({ digits: d, decimalCount: 0, sign: 1 });
// (it. 476) a fraction's numerator / denominator on the board (the number itself, not its wheel)
export const fracPart = (k: 'n1' | 'd1' | 'n2' | 'd2') => visible(all(`[data-frac-part="${k}"]`));
export const div = (cls: string) => visible(all('button').filter(b => b.textContent?.trim() === cls));
