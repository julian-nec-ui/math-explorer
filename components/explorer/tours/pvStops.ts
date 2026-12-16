// (it. 828, Julian — Place value, step 6) How to use for Place value, in the spirit of the other operations' tours: the
// same hand, balloon and voice, the hand moving only once the words reach what it shows. Its stops: the tabs, the board
// (the cubes, the TENS and ONES columns, the number under them), the step delay, Explain to Me on 47 to the end, New
// Numbers. (No drums or switches here: a number from 10 to 99 comes with New Numbers)
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const board = () => one('[data-pv-board]');
const col = (name: 'TENS' | 'ONES') => one(`[data-pv-col="${name}"]`) as HTMLElement | null;
const num = () => one('[data-pv-num]');

export const pvStops = (): Stop[] => [
  // (only where the tabs are shown: opened on a grade — 1st Grade — the header has the grade's path instead)
  { ...tabsStop('placevalue', 'First, the tabs on top. Now we are in Place Value: tens and ones.'), skip: () => !byText(/^Place Value$/) },
  // (the balloon under the number — the board keeps room there for it — so it covers neither the cubes nor the columns;
  // the whole board lit by the act)
  { find: () => els(num()),
    kid: 'Ten cubes make a ten: it goes in TENS. The rest go in ONES.',
    act: async a => {
      a.light(els(board(), num()));
      if (!(await a.point(board(), 0.5, 0.08))) return false;
      a.caption('The cubes');
      if (!(await a.at(/goes in TENS/))) return false;
      a.caption('TENS');
      if (!(await a.point(col('TENS')))) return false;
      if (!(await a.at(/rest go in ONES/))) return false;
      a.caption('ONES');
      if (!(await a.point(col('ONES')))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  // (the step delay: addition's stop, its drum wherever it is shown — on a phone it is on the board)
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  // Explain to Me on 47, to its end („Done!”): shared explainStop's way — the board is framed, with no Pause / « / » bar
  // for fullExplainStop to wait on; N2 is 0, as New Numbers makes it (empty, Explain to Me would not start). Its balloon
  // stays by the button until it is pressed (explainStop centres it on the board area: on a phone held sideways that is
  // the whole screen, and it went over the buttons at the top)
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. Let us try 47. Watch every step!',
    act: async a => {
      a.p().setExample('placevalue', [4, 7], [0]);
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
  // (short: on a phone its balloon fits above the button, not over the cubes)
  // (the page back at its top first: the explanation had scrolled it down on a phone, and the board slid up under this
  // balloon)
  { ...short(newNumbersStop, 'Last, New Numbers gives you a new problem: another number. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
