// (it. 494, refactor) part of the How to use tours, moved out of tourStops.ts unchanged
import { explainHold, nav, pace, seekEnd, seekStart, type MathOp } from '../../math/shared';
import { savedVoiceOn, savedVoiceOnly, setVoiceOnly } from '../voice';
import { one, byText, els, type Stop, UP, drum } from '../tourHelpers';
import { timesApi } from '../TimesTable';
import { STOPS } from './addStops';
import { busy, stopStop, newNumbersStop, short, showTimesTable, hideTimesTable, n, fracPart, div } from './shared';

// (it. 400, Julian) Take a Tour: the common parts of the whole app, once — on Addition's board, no tab chosen — with a
// word about what is special in some parts; each part's How to use then shows it with its example
export const tab = (name: string) => byText(new RegExp(`^${name}$`));
// (it. 456, Julian) the tab the hand is on lit as if chosen (OperationTabs); null: back to the one really chosen
export const peekTab = (name: string | null) => window.dispatchEvent(new CustomEvent('mx-tour-tab', { detail: { op: name ? (tab(name)?.closest('button')?.getAttribute('data-op') ?? null) : null } }));
// (it. 465, Julian) the explanation window: where it is (beside the board on a computer, at the bottom on a phone), the
// arrow that opens and closes it, and its edge that makes it bigger or smaller. Hidden until this stop (MathExplorer);
// on a phone the tour's bar first rises, smoothly, off the window
export const stepsBox = () => document.querySelector<HTMLElement>('[role="log"]')?.parentElement ?? null;
export const stepsToggle = () => one('[aria-label="Open the explanation window"], [aria-label="Close the explanation window"]');
export const stepsEdge = () => one('[role="separator"][aria-label="Resize the explanation window"]');
export let liftBase = 0;
export const liftFor = (h: number) => window.dispatchEvent(new CustomEvent('mx-tour-lift', { detail: { px: h + 8 - liftBase } }));
export const stepsStop: Stop = {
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
