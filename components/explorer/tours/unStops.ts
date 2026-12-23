// (it. 1029) How to use for Union & intersection: the five ways two intervals can stand, the ends dragged and tapped, ∩ and ∪,
// a number tried, the lines, then Explain to Me, New Numbers
import { one, all, els, drum, byText, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { num, press, slide, tab, tabRow, voStops } from './voStops';

const fig = () => one('[data-wand-zone="figure"]');
const opBtn = (s: '∩' | '∪') => one(`[data-un-op="${s}"]`);
const bar = () => one('[data-iv-x-bar]') as HTMLInputElement | null;
const dot = (k: string) => one(`[data-iv-grab="${k}"]`);
const keyOn = (k: string, key: string) => dot(k)?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

export const unStops = (): Stop[] => {
  const vo = voStops('unions');
  return [
    { ...tabsStop('unions', 'First, the tabs on top. Now we are in Union and Intersection: two intervals on the same line.'), skip: () => !byText(/^Union & Intersection$/) },
    { find: () => els(tabRow()),
      kid: 'Two intervals can overlap, be one inside the other, touch, or stay apart. And one of them can be infinite. These tabs show each case. Let us pick the first one.',
      act: async a => {
        a.light(els(tabRow()));
        for (const [re, name] of [[/can overlap/, 'Overlap'], [/one inside/, 'Inside'], [/touch,/, 'Touching'], [/stay apart/, 'Apart'], [/be infinite/, 'Infinite']] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tab(name)))) return false;
        }
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, tab('Overlap')))) return false;
        if (!(await a.heard())) return false;
        return a.wait(2000);
      } },
    { find: () => els(fig()),
      kid: 'Here they are, A and B, over the number line. Drag an end, and the part they share changes. Tap an end, and it goes out, or in.',
      act: async a => {
        a.light(els(fig()));
        if (!(await a.at(/Drag an end/))) return false;
        if (!(await a.point(dot('Ab')))) return false;
        a.press(true);
        a.caption('Drag');
        for (const k of ['ArrowRight', 'ArrowLeft']) { keyOn('Ab', k); if (!(await a.wait(300))) return false; if (!(await a.point(dot('Ab')))) return false; }
        a.press(false);
        a.caption(null);
        if (!(await a.at(/Tap an end/))) return false;
        if (!(await a.tap())) return false;
        keyOn('Ab', 'Enter');
        if (!(await a.wait(900))) return false;
        if (!(await a.tap())) return false;
        keyOn('Ab', 'Enter');
        return a.heard();
      } },
    { find: () => els(opBtn('∩'), opBtn('∪')),
      kid: 'These two big buttons choose what we look for. Union: everything from both of them. Intersection: only what they share.',
      act: async a => {
        a.light(els(opBtn('∩'), opBtn('∪'), fig()));
        if (!(await a.at(/Union:/))) return false;
        if (!(await press(a, opBtn('∪')))) return false;
        if (!(await a.at(/Intersection:/))) return false;
        if (!(await a.wait(700))) return false;
        if (!(await press(a, opBtn('∩')))) return false;
        if (!(await a.heard())) return false;
        return a.wait(900);
      } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null, fig()),
      kid: 'And here we try a number. Move the slider: the line goes through both, and a green tick or a red cross says if it is in A, and if it is in B.',
      act: async a => {
        a.light(els(bar()?.closest('label') as HTMLElement | null, fig()));
        if (!(await a.at(/Move the slider/))) return false;
        if (!(await a.point(bar(), 0.5, 0.5))) return false;
        const from = Number(bar()?.value ?? 0), hi = Number(bar()?.max ?? 0);
        a.press(true);
        if (!(await slide(a, bar(), hi - 2, 2600))) return false;
        if (!(await slide(a, bar(), from, 1800))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: () => els(all('[data-vo-line="cap"]')[0] as HTMLElement | undefined ?? num(), all('[data-vo-line="rule2"]')[0] as HTMLElement | undefined ?? null),
      kid: 'Here it is written: the intersection, and its little word, and. Then the union, and its word, or.',
      act: async a => {
        for (const [re, id] of [[/the intersection/, 'cap'], [/its little word/, 'rule'], [/the union/, 'cup'], [/its word, or/, 'rule2']] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null, 0.5, 0.6))) return false;
        }
        return a.heard();
      } },
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It explains the two intervals that are on the board, step by step: what they share, then both together, with some numbers to try. Watch!' },
    { ...vo[10], kid: 'Last, New Numbers gives you new intervals every time. Have fun!' },
  ];
};
