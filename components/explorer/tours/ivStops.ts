// (it. 1028) How to use for Intervals: the four kinds, the line — a dot dragged, the marble dragged —, the two buttons that put
// an end in or take it out (the tab follows), the slider that tries a number, the lines, then Explain to Me, New Numbers
import { one, all, els, drum, byText, type Act, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { num, press, slide, tab, tabRow, voStops } from './voStops';

const fig = () => one('[data-wand-zone="figure"]');
const btn = (k: 'a' | 'b') => one(`[data-iv-btn="${k}"]`);
const bar = () => one('[data-iv-x-bar]') as HTMLInputElement | null;
const dot = (k: 'a' | 'b' | 'x') => one(`[data-iv-grab="${k}"]`);
// an end really moved, as with the arrow keys
const nudge = async (a: Act, k: 'a' | 'b', d: 1 | -1, times: number): Promise<boolean> => {
  for (let i = 0; i < times; i++) {
    dot(k)?.dispatchEvent(new KeyboardEvent('keydown', { key: d > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true }));
    if (!(await a.wait(240))) return false;
    if (!(await a.point(dot(k)))) return false;
  }
  return true;
};

export const ivStops = (): Stop[] => {
  const vo = voStops('intervals');
  return [
    { ...tabsStop('intervals', 'First, the tabs on top. Now we are in Intervals: pieces of the number line.'), skip: () => !byText(/^Intervals$/) },
    { find: () => els(tabRow()),
      kid: 'These four tabs are the kinds of intervals: closed, open, half-open, and infinite, with no end on one side. Let us pick the closed one.',
      act: async a => {
        a.light(els(tabRow()));
        for (const [re, name] of [[/closed, open/, 'Closed'], [/half-open/, 'Half-open'], [/infinite/, 'Infinite']] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tab(name)))) return false;
        }
        if (!(await a.at(/pick the closed/))) return false;
        if (!(await press(a, tab('Closed')))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1500);
      } },
    { find: () => els(fig()),
      kid: 'Here is the number line, and the interval on it. Take a dot at its end and drag it: the interval grows, or gets smaller.',
      act: async a => {
        a.light(els(fig()));
        if (!(await a.at(/Take a dot/))) return false;
        if (!(await a.point(dot('b')))) return false;
        a.press(true);
        a.caption('Drag');
        if (!(await nudge(a, 'b', -1, 2))) return false;
        if (!(await nudge(a, 'b', 1, 2))) return false;
        a.press(false);
        a.caption(null);
        return a.heard();
      } },
    { find: () => els(btn('a'), btn('b')),
      kid: 'These two buttons say if an end is in or out. Press the right one: the full dot becomes an empty one, the bracket turns round, and the tab changes too. Press it again, and it is in.',
      act: async a => {
        a.light(els(btn('a'), btn('b'), fig()));
        if (!(await a.point(btn('a')))) return false;
        if (!(await a.at(/Press the right/))) return false;
        if (!(await press(a, btn('b')))) return false;
        if (!(await a.at(/Press it again/))) return false;
        if (!(await press(a, btn('b')))) return false;
        if (!(await a.heard())) return false;
        return a.wait(800);
      } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null, fig()),
      kid: 'And here we try a number. Move the slider, or drag the marble along the line: green means it is in, red means it is out.',
      act: async a => {
        a.light(els(bar()?.closest('label') as HTMLElement | null, fig()));
        if (!(await a.at(/Move the slider/))) return false;
        if (!(await a.point(bar(), 0.5, 0.5))) return false;
        const from = Number(bar()?.value ?? 0), hi = Number(bar()?.max ?? 0);
        a.press(true);
        if (!(await slide(a, bar(), hi - 1, 2400))) return false;
        if (!(await slide(a, bar(), from, 1600))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: () => els(all('[data-vo-line="iv"]')[0] as HTMLElement | undefined ?? num(), all('[data-vo-line="len"]')[0] as HTMLElement | undefined ?? null),
      kid: 'Here it is written, line by line: the interval with its brackets, its rule with signs, the numbers we tried, the whole numbers in it, and how long it is.',
      act: async a => {
        for (const [re, id] of [[/the interval/, 'iv'], [/its rule/, 'rule'], [/numbers we/, 't1'], [/the whole/, 'ints'], [/how long/, 'len']] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null, 0.5, 0.6))) return false;
        }
        return a.heard();
      } },
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It explains the interval that is on the board, step by step: its ends, its brackets, its rule, and some numbers to try. Watch!' },
    { ...vo[10], kid: 'Last, New Numbers gives you new intervals every time. Have fun!' },
  ];
};
