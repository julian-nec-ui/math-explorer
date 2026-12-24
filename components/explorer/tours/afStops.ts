// (it. 1063) How to use for Algebraic fractions: the cases on their cards, the chips, a number tried, the lines, then Explain to Me, New Numbers
import { one, all, els, drum, byText, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { bringLines, press, slide, voStops, workLines } from './voStops';

const fig = () => one('[data-wand-zone="figure"]');
const cards = () => one('[data-sh-cards]');
const card = (i: number) => one(`[data-sh-card="${i}"]`);
const bar = () => one('[data-try-x]') as HTMLInputElement | null;
const ln = (id: string) => all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null;

export const afStops = (): Stop[] => {
  const vo = voStops('algfrac');
  return [
    { ...tabsStop('algfrac', 'First, the tabs on top. Now we are in Algebraic Fractions: fractions with letters in them.'), skip: () => !byText(/^Algebraic Fractions$/) },
    { find: () => els(cards()),
      kid: 'There are six cases, on cards. Turn them with the arrows, a finger or the mouse. Let us pick the first one, Simplify.',
      act: async a => {
        a.light(els(cards()));
        if (!(await a.point(cards(), 0.5, 0.35))) return false;
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, card(0)))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1500);
      } },
    { find: () => els(fig()),
      kid: 'Every top and bottom is written as a product of chips. The same chip on top and at the bottom makes one, and is struck out.',
      act: async a => {
        a.light(els(fig()));
        if (!(await a.point(fig(), 0.5, 0.12))) return false;
        if (!(await a.at(/same chip/))) return false;
        if (!(await a.point(fig(), 0.4, 0.6))) return false;
        return a.heard();
      } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null),
      kid: 'Here we try a number for x. The start and the answer give the same number, unless a bottom is zero.',
      act: async a => {
        a.light(els(bar()?.closest('label') as HTMLElement | null));
        if (!(await a.point(bar(), 0.5, 0.5))) return false;
        const from = Number(bar()?.value ?? 2), lo = Number(bar()?.min ?? 1), hi = Number(bar()?.max ?? 6);
        a.press(true);
        if (!(await slide(a, bar(), hi, 2200))) return false;
        if (!(await slide(a, bar(), lo, 2200))) return false;
        if (!(await slide(a, bar(), from, 1200))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: workLines,
      kid: 'Here it is worked out, line by line, then the answer, and a check.',
      act: async a => {
        if (!(await bringLines(a))) return false;
        if (!(await a.point(ln('q'), 0.5, 0.6))) return false;
        if (!(await a.at(/the answer/))) return false;
        if (!(await a.point(ln('ans'), 0.5, 0.6))) return false;
        if (!(await a.at(/check/))) return false;
        if (!(await a.point(ln('chk'), 0.5, 0.6))) return false;
        return a.heard();
      } },
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It explains the case on the board, step by step: the chips move as the voice speaks. Watch!' },
    { ...vo[10], kid: 'Last, New Numbers gives you new numbers every time. Have fun!' },
  ];
};
