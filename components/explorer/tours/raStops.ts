// (it. 910, Julian) How to use for Ratios, in the spirit of Place Value's tour: the same hand, balloon and voice.
// Its stops: the tabs, the board (the groups, the ratio table, the double number line, the ratio under them), the step delay, Explain to Me
// on 3 : 2 to the end, New Numbers. (No drums or switches: a ratio comes with New Numbers)
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const board = () => one('[data-ra-board]');
const num = () => one('[data-ra-num]');

export const raStops = (): Stop[] => [
  { ...tabsStop('ratios', 'First, the tabs on top. Now we are in Ratios: comparing two amounts.'), skip: () => !byText(/^Ratios$/) },
  { find: () => els(num()),
    kid: 'Here are groups of marbles and stars. Under them, the ratio table and the number lines.',
    act: async a => {
      a.light(els(board(), num()));
      if (!(await a.point(board(), 0.5, 0.2))) return false;
      a.caption('The groups');
      if (!(await a.at(/ratio table/))) return false;
      a.caption('The ratio');
      if (!(await a.point(num()))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. Let us try 3 to 2. Watch every step!',
    act: async a => {
      a.p().setExample('ratios', [3, 2], [0]);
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
      if (!(await a.until(() => /Done!/.test(balloonText()), 120000))) return false;
      const release = explainHold();
      const heard = await explainSpoken(TOUR_SPOKEN_MS);
      const ok = await a.wait(heard ? 900 : 3000);
      a.explain.stop();
      release();
      return ok && a.wait(700);
    } },
  { ...short(newNumbersStop, 'Last, New Numbers gives you a new problem: another ratio. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
