// How to use in Learning (moved out of HowToUse.tsx, it. 335 — unchanged): addition's stops (STOPS) and every
// operation's tour (TOURS)
// (it. 494, refactor) the stops themselves are in ./tours/: addition's (addStops), the helpers shared by every tour
// (shared), Probabilities' (probStops), Take a Tour's (generalStops)
import { type MathOp } from '../math/shared';
import type { FracOp } from '../operations/fractions/model';
import { seen, all, one, els, type Stop, drum } from './tourHelpers';
import { STOPS } from './tours/addStops';
import { tabsStop, fracExplainStop, fullExplainStop, newNumbersStop, short, timesStop, WHEELS, DIGITS, DECIMAL, DELAY, fracPart, div } from './tours/shared';
import { probStops } from './tours/probStops';
import { linesStops } from './tours/linesStops';
import { pvStops } from './tours/pvStops';
import { mtStops } from './tours/mtStops';
import { efStops } from './tours/efStops';
import { thStops } from './tours/thStops';
import { raStops } from './tours/raStops';
import { ppStops } from './tours/ppStops';
import { pyStops } from './tours/pyStops';
import { fnStops } from './tours/fnStops';
import { eqStops } from './tours/eqStops';
import { syStops } from './tours/syStops';
import { voStops } from './tours/voStops';
import { arStops } from './tours/arStops';
import { ivStops } from './tours/ivStops';
import { unStops } from './tours/unStops';
import { iqStops } from './tours/iqStops';
import { ltStops } from './tours/ltStops';
import { fmStops } from './tours/fmStops';
import { fcStops } from './tours/fcStops';
import { afStops } from './tours/afStops';
import { rdStops } from './tours/rdStops';
import { qdStops } from './tours/qdStops';
import { shStops } from './tours/shStops';
import { wvStops } from './tours/wvStops';
import { tsStops } from './tours/tsStops';
import { tiStops } from './tours/tiStops';
import { sxStops } from './tours/sxStops';
import { ciStops } from './tours/ciStops';
import { bxStops, prStops } from './tours/bxStops';
import { chStops, pcStops } from './tours/pcStops';
import { nlStops, plStops } from './tours/nlStops';
import { anStops, paStops } from './tours/anStops';
import { moStops, sdStops } from './tours/sdStops';
import { poStops, snStops } from './tours/poStops';
import { glStops } from './tours/glStops';
import { dtStops, smStops, spStops } from './tours/dtStops';
import { osStops } from './tours/osStops';
import { drawStop } from './tours/drawStop';
import { writeStops } from './tours/writeStop';

// (it. 1144) Volume's Draw it, before its step delay (its stops are taken by number elsewhere: they stay as they are)
const withDraw = (vo: Stop[]): Stop[] => [...vo.slice(0, 8), drawStop('volume'), ...vo.slice(8)];
export const TOURS: Partial<Record<MathOp, Stop[]>> = {
  probability: probStops(),
  lines: linesStops(),
  // (it. 828) Place value's own tour
  placevalue: pvStops(),
  // (it. 833) Money & Time's own tour
  moneytime: mtStops(),
  // (it. 903) Equal Fractions' own tour
  equalfrac: efStops(),
  // (it. 904) Tenths & Hundredths' own tour
  tenths: thStops(),
  // (it. 910) Ratios' own tour
  ratios: raStops(),
  // (it. 913) Proportions' own tour
  proportions: ppStops(),
  // (it. 943) Pythagoras' own tour
  pythagoras: pyStops(),
  // (it. 945–946) Functions' and Equations' own tours
  functions: fnStops(),
  equations: eqStops(),
  systems: syStops(),
  // (it. 950) Volume's own tour
  volume: withDraw(voStops()),
  // (it. 1027) Areas of solids' own tour
  areas: arStops(),
  // (it. 1028) Intervals' own tour
  intervals: ivStops(),
  // (it. 1029) Union & intersection's own tour
  unions: unStops(),
  // (it. 1031) Inequalities' own tour
  inequal: iqStops(),
  // (it. 1060) Like terms' own tour
  liketerms: ltStops(),
  // (it. 1144)
  shapes: shStops(),
  waves: wvStops(),
  twostep: tsStops(),
  twoineq: tiStops(),
  simplify: sxStops(),
  circles: ciStops(),
  boxes: bxStops(),
  prisms: prStops(),
  percents: pcStops(),
  pchange: chStops(),
  numline: nlStops(),
  plane: plStops(),
  angles: anStops(),
  parallels: paStops(),
  scaledraw: sdStops(),
  moves: moStops(),
  powers: poStops(),
  scinot: snStops(),
  data: dtStops(),
  samples: smStops(),
  scatter: spStops(),
  gcflcm: glStops(),
  onestep: osStops(),
  // (it. 1061) Short formulas' own tour
  formulas: fmStops(),
  // (it. 1062) Factoring's own tour
  factoring: fcStops(),
  // (it. 1063) Algebraic fractions' own tour
  algfrac: afStops(),
  // (it. 1064) Quadratic equations' own tour
  quadratic: qdStops(),
  // (it. 1068) Square roots' own tour
  radicals: rdStops(),
  addition: [
    tabsStop('addition', 'First, the tabs on top. Now we are in Addition: putting numbers together.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], "Let's switch to numbers with a minus, and give the first number a minus."),
    ...writeStops('+'),
    short(STOPS[5], DELAY),
    fullExplainStop('Now the big button. Let us try 23 + 14. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('addition', [2, 3], [1, 4])),
    newNumbersStop,
  ],
  subtraction: [
    tabsStop('subtraction', 'First, the tabs on top. Now we are in Subtraction: taking one number away from another.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], 'And this switch: plain numbers, where the top number is always the bigger one, or numbers with a minus. Then the answer can be below zero.'),
    ...writeStops('−'),
    short(STOPS[5], DELAY),
    fullExplainStop('Now the big button. Let us try 48 − 23. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('subtraction', [4, 8], [2, 3])),
    newNumbersStop,
  ],
  multiplication: [
    tabsStop('multiplication', 'First, the tabs on top. Now we are in Multiplication: adding the same number many times.'),
    short(STOPS[1], WHEELS), short(STOPS[2], DIGITS), short(STOPS[3], DECIMAL),
    short(STOPS[4], 'And this switch: plain numbers, or numbers with a minus. Minus times minus makes plus!'),
    ...writeStops('×'),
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
    ...writeStops('÷'),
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

export { STOPS } from './tours/addStops';
export { GENERAL_STOPS } from './tours/generalStops';
