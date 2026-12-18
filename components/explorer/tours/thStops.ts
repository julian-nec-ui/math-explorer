// (it. 904, Julian) How to use for Tenths & Hundredths, in the spirit of Place Value's tour: the same hand, balloon and voice.
// Its stops: the tabs, the board (the square, the chart, the number line, the decimal under them), the step delay, Explain to Me
// on 0.47 to the end, New Numbers. (No drums or switches: a decimal comes with New Numbers)
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const board = () => one('[data-th-board]');
const num = () => one('[data-th-num]');

export const thStops = (): Stop[] => [
  { ...tabsStop('tenths', 'First, the tabs on top. Now we are in Tenths and Hundredths: what decimals mean.'), skip: () => !byText(/^Tenths & Hundredths$/) },
  { find: () => els(num()),
    kid: 'Here is one whole, cut into 100 small squares. Beside it, the places, and the number line.',
    act: async a => {
      a.light(els(board(), num()));
      if (!(await a.point(board(), 0.5, 0.2))) return false;
      a.caption('One whole');
      if (!(await a.at(/the places/))) return false;
      a.caption('The decimal');
      if (!(await a.point(num()))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. Let us try 0.47. Watch every step!',
    act: async a => {
      a.p().setExample('tenths', [4, 7], [0]);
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
  { ...short(newNumbersStop, 'Last, New Numbers gives you a new problem: another decimal. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
