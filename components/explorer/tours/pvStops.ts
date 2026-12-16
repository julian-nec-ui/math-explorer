// (it. 828, Julian — Place value, step 6) How to use for Place value, in the spirit of the other operations' tours: the
// same hand, balloon and voice, the hand moving only once the words reach what it shows. Its stops: the tabs, the board
// (the cubes, the TENS and ONES columns, the number under them), the step delay, Explain to Me on 47 to the end, New
// Numbers. (No drums or switches here: a number from 10 to 99 comes with New Numbers)
import { one, els, drum, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, explainStop, newNumbersStop, short, DELAY } from './shared';

const board = () => one('[data-pv-board]');
const col = (name: 'TENS' | 'ONES') => one(`[data-pv-col="${name}"]`) as HTMLElement | null;
const num = () => one('[data-pv-num]');

export const pvStops = (): Stop[] => [
  tabsStop('placevalue', 'First, the tabs on top. Now we are in Place Value: tens and ones.'),
  { find: () => els(board(), num()),
    kid: 'Here is the board. The cubes on top make the number. Ten cubes together make one ten: they go in the TENS column, as one bar. The cubes left over are ones: they go in the ONES column. And under it, the number.',
    act: async a => {
      if (!(await a.point(board(), 0.5, 0.08))) return false;
      a.caption('The cubes');
      if (!(await a.at(/TENS column/))) return false;
      a.caption('TENS');
      if (!(await a.point(col('TENS')))) return false;
      if (!(await a.at(/ONES column/))) return false;
      a.caption('ONES');
      if (!(await a.point(col('ONES')))) return false;
      if (!(await a.at(/under it/))) return false;
      a.caption(null);
      if (!(await a.point(num()))) return false;
      if (!(await a.heard())) return false;
      return a.wait(700);
    } },
  // (the step delay: addition's stop, its drum wherever it is shown — on a phone it is on the board)
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  // (the board is framed — no Pause / « / » bar, which fullExplainStop waits on: to the end by its last words, „Done!”,
  // as Probabilities' does)
  explainStop('Now the big button. Let us try 47. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('placevalue', [4, 7], []), /Done!/),
  short(newNumbersStop, 'Last, New Numbers gives you a new problem: another number, from 10 to 99. Press Explain to Me, and watch again. Have fun!'),
];
