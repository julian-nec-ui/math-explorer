// (it. 833, Julian — Money & Time, step 5) How to use for Money & Time, in the spirit of Place value's tour: the same hand,
// balloon and voice, the hand moving only once the words reach what it shows. Its stops: the tabs, the Money | Time
// switch, the coins and the answer under them, the step delay, Explain to Me on 41¢ to the end, Time — the clock with
// hands and the digital clock — and New Numbers
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { setMtMode } from '../../operations/moneytime/mtMode';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const group = (label: string) => one(`[role="radiogroup"][aria-label="${label}"]`) as HTMLElement | null;
const pill = (name: RegExp) => [...document.querySelectorAll<HTMLElement>('[role="radiogroup"] [role="radio"]')].find(b => name.test(b.innerText.trim())) ?? null;
const coins = () => one('[data-mt-coins]');
const clock = () => one('[data-mt-clock]');
const digital = () => one('[data-mt-digital]');
// (the answer under the coins / the displays beside the clock)
const answer = () => one('[data-mt-answer]');
// (the money stops show Money, whatever the child had chosen)
const onMoney = () => { setMtMode('money'); return () => {}; };
// 813: 41¢ (a quarter, a dime, a nickel, a penny — every coin once), and 7:45 PM
const EXAMPLE = [8, 1, 3];
// (a phone held upright: the controls are in a row above the board, the board fills the screen under them — a stop
// about a control speaks of the answer too, so its balloon goes under the answer, in the empty room, not over the
// buttons and the header above)
const upright = () => window.innerWidth < 640 && window.innerHeight > window.innerWidth;
const withAnswer = (el: HTMLElement | null) => (upright() ? els(el, answer()) : els(el));

export const mtStops = (): Stop[] => [
  // (only where the tabs are shown: opened on a grade — 2nd Grade — the header has the grade's path instead)
  { ...tabsStop('moneytime', 'First, the tabs on top. Now we are in Money & Time.'), skip: () => !byText(/^Money & Time$/) },
  // the switch: Money or Time
  // (the coins with it: then the balloon stands on their right, in the empty room, not over the buttons above)
  { find: () => els(group('Money or time'), coins()),
    kid: 'Here you choose: Money, to count coins, or Time, to read a clock.',
    prep: onMoney,
    act: async a => {
      a.p().setExample('moneytime', EXAMPLE, [0]);
      if (!(await a.at(/Money, to count/))) return false;
      a.caption('Money');
      if (!(await a.point(pill(/^Money$/)))) return false;
      if (!(await a.at(/Time, to read/))) return false;
      a.caption('Time');
      if (!(await a.point(pill(/^Time$/)))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(600);
    } },
  // the coins, and the answer under them
  { find: () => els(answer()),
    prep: onMoney,
    kid: 'These are the coins to count. How much money is it? The answer comes here, in cents and in dollars.',
    act: async a => {
      a.p().setExample('moneytime', EXAMPLE, [0]);
      a.light(els(coins(), answer()));
      if (!(await a.point(coins(), 0.5, 0.3))) return false;
      if (!(await a.at(/answer comes here/))) return false;
      if (!(await a.point(answer()))) return false;
      if (!(await a.heard())) return false;
      return a.wait(700);
    } },
  // (the step delay: addition's stop, its drum wherever it is shown)
  { ...short(STOPS[5], DELAY), find: () => withAnswer(drum(/^Step delay/)) },
  // Explain to Me on 41¢, to its end ("Done!") — framed board: no Pause / « / » bar for fullExplainStop to wait on
  { find: () => withAnswer(byText(/^Explain to Me$/)), said: true,
    kid: 'Now the big button. Let us count 41 cents. Watch every step!',
    act: async a => {
      setMtMode('money');
      a.p().setExample('moneytime', EXAMPLE, [0]);
      if (!(await a.wait(900))) return false;
      const btn = byText(/^Explain to Me$/);
      if (!(await a.point(btn))) return false;
      a.light(els(btn));
      if (!(await a.wait(1300))) return false;
      if (!(await a.tap())) return false;
      a.hide();
      a.explain.start();
      const area = one('.steps-scroll');
      a.light(els(area), area);
      if (!(await a.until(() => /Done!/.test(balloonText()), 90000))) return false;
      const release = explainHold();
      const heard = await explainSpoken(TOUR_SPOKEN_MS);
      const ok = await a.wait(heard ? 900 : 3000);
      a.explain.stop();
      release();
      return ok && a.wait(700);
    } },
  // Time: the clock with hands, then the digital clock — Read digital really pressed
  // (the page back at its top first: the explanation had scrolled it down on a phone)
  // (spoken of from the start as where it ends — the clock switch and the digital display: the balloon stands once,
  // under the displays, not over the buttons or the header above)
  { find: () => (digital() ? els(group('Which clock to read'), digital()) : els(group('Money or time'))),
    kid: 'With Time, you read a clock with hands. Read digital shows the time as a watch or a phone does.',
    // (Time chosen before the balloon comes: the board does not change under it)
    // (a phone: the clock fills the screen — the page goes up to the switch, so the balloon fits under the displays, or
    // beside them held sideways, not over the header)
    prep: () => {
      setMtMode('clock');
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => { const g = group('Money or time'); if (g) window.scrollTo({ top: Math.max(0, window.scrollY + g.getBoundingClientRect().top - 8), behavior: 'instant' }); }));
      return () => {};
    },
    // (7:45 PM, and the clock drawn, before the balloon is placed: it stands once, under the displays)
    intro: async a => {
      a.p().setExample('moneytime', EXAMPLE, [0]);
      if (!(await a.until(() => !!clock() && !!digital(), 3000))) return false;
      return a.wait(300);
    },
    act: async a => {
      if (!(await a.point(pill(/^Time$/)))) return false;
      if (!(await a.wait(500))) return false;
      // (the digital display lit too: the balloon stays under it, where it is)
      a.light(els(clock(), group('Which clock to read'), digital()));
      if (!(await a.point(clock(), 0.5, 0.35))) return false;
      if (!(await a.at(/Read digital/))) return false;
      if (!(await a.point(pill(/^Read digital$/)))) return false;
      if (!(await a.tap())) return false;
      setMtMode('digital');
      if (!(await a.wait(500))) return false;
      a.light(els(digital(), group('Which clock to read')));
      if (!(await a.point(digital()))) return false;
      if (!(await a.heard())) return false;
      return a.wait(700);
    } },
  // (short: on a phone its balloon fits above the button — there the clock fills the screen under it, and the switch
  // under the button, dimmed, is what it may cover: as in the other tours)
  { ...short(newNumbersStop, 'Last, New Numbers gives you a new problem. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
