// (it. 494, refactor) part of the How to use tours, moved out of tourStops.ts unchanged
import { visible, all, one, els, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, explainStop, newNumbersStop, short, DELAY } from './shared';

// (it. 399, Julian) Probabilities' own tour: its keys of the kinds of problem, its question, its Explain to Me (the balls
// counted, the fractions sliding in beside the jar, all of them making 1)
export const probKey = (name: string) => visible(all('[data-prob-key]').filter(b => b.textContent?.trim().toUpperCase() === name));
export const probStops = (): Stop[] => [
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
