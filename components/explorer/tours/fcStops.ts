// (it. 1062) How to use for Factoring: the five cases on tabs, the pieces put together, a number tried, the lines, then Explain to Me, New Numbers
import { one, all, els, drum, byText, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { bringLines, press, slide, tabRow, voStops, workLines } from './voStops';

const fig = () => one('[data-wand-zone="figure"]');
const tabN = (i: number) => one(`[data-vo-tab="${i}"]`);
const bar = () => one('[data-try-x]') as HTMLInputElement | null;
const ln = (id: string) => all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null;

export const fcStops = (): Stop[] => {
  const vo = voStops('factoring');
  return [
    { ...tabsStop('factoring', 'First, the tabs on top. Now we are in Factoring: a sum written as a product.'), skip: () => !byText(/^Factoring$/) },
    { find: () => els(tabRow()),
      kid: 'Five cases: a common number, a common x, two squares, a perfect square, and two numbers. Let us pick the first one.',
      act: async a => {
        a.light(els(tabRow()));
        for (const [re, i] of [[/common number/, 0], [/common x/, 1], [/two squares/, 2], [/perfect square/, 3], [/two numbers/, 4]] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tabN(i)))) return false;
        }
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, tabN(0)))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1500);
      } },
    { find: () => els(fig()),
      kid: 'The pieces of the sum are put together into one rectangle. Its sides are the factors.',
      act: async a => { a.light(els(fig())); if (!(await a.point(fig(), 0.5, 0.5))) return false; return a.heard(); } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null),
      kid: 'Here we try a number for x. The sum and the product always give the same number.',
      act: async a => {
        a.light(els(bar()?.closest('label') as HTMLElement | null));
        if (!(await a.point(bar(), 0.5, 0.5))) return false;
        const from = Number(bar()?.value ?? 3), lo = Number(bar()?.min ?? 1), hi = Number(bar()?.max ?? 9);
        a.press(true);
        if (!(await slide(a, bar(), hi, 2200))) return false;
        if (!(await slide(a, bar(), lo, 2200))) return false;
        if (!(await slide(a, bar(), from, 1200))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: workLines,
      kid: 'Here it is worked out: what they have in common, the answer, the rule with letters, and a check.',
      act: async a => {
        if (!(await bringLines(a))) return false;
        if (!(await a.point(ln('mid'), 0.5, 0.6))) return false;
        if (!(await a.at(/the answer/))) return false;
        if (!(await a.point(ln('ans'), 0.5, 0.6))) return false;
        if (!(await a.at(/the rule/))) return false;
        if (!(await a.point(ln('rule'), 0.5, 0.6))) return false;
        return a.heard();
      } },
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It puts the pieces together as the voice speaks. Watch!' },
    { ...vo[10], kid: 'Last, New Numbers gives you new numbers every time. Have fun!' },
  ];
};
