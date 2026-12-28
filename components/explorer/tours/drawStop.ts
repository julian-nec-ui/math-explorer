// (it. 1144) How to use's stop for Draw it, the same on every subject that has it: the key, a wavy stroke that becomes exact, one too wavy that is
// refused, the hand's own one, the board closed. Each is really done, at its words; the board itself is quiet (the tour speaks)
import { one, visible, all, els, type Stop } from '../tourHelpers';
import type { MathOp } from '../../math/types';
import { drawCtl } from '../../draw/ctl';
import { press } from './voStops';

const key = () => one('[data-draw-key]');
const board = () => one('.dw-cv');
// (the words stand clear of the drawing: under the board, or beside it)
const by = () => { const way = one('[data-draw-board]')?.dataset.way; return way === 'right' ? one('.dw-foot') : way === 'side' ? one('.dw-row') : board(); };
type DrawWords = { /** "the line" */ it: string; /** the second mode: how it is called, what it does */ any?: [RegExp, string] };
/** the words of each subject */
const DRAW_WORDS: Partial<Record<MathOp, DrawWords>> = {
  lines: { it: 'the line', any: [/Any line/, 'Any line: you draw what you like, and the board reads its m and its b.'] },
  functions: { it: 'the function', any: [/Any/, 'Any: you draw a line or a parabola, and the board reads its rule and its table.'] },
  quadratic: { it: 'the parabola', any: [/Any/, 'Any: you draw a parabola, and the board reads its equation and its answers.'] },
  systems: { it: 'the two lines', any: [/Any two/, 'Any two: you draw two lines, and the board finds the point on both.'] },
  shapes: { it: 'the shape' },
  waves: { it: 'the wave', any: [/Any wave/, 'Any wave: you draw one, and the board reads its height and its length.'] },
  volume: { it: 'the solid, one part after the other,' },
  areas: { it: 'a cylinder, opened out,' },
  pythagoras: { it: 'the triangle', any: [/Any/, 'Any: you draw a right triangle, and the board measures its sides.'] },
};
export const drawStop = (op: MathOp): Stop => { const { it, any } = DRAW_WORDS[op]!; return {
  find: () => els(key()),
  kid: `Draw it: here you draw ${it} yourself, with a finger or with the mouse. Let us open the board.`,
  act: async a => {
    a.onLeave(() => drawCtl.now?.close());
    if (!(await a.at(/open/))) return false;
    if (!(await press(a, key()))) return false;
    if (!(await a.until(() => !!drawCtl.now && !!board(), 6000)) || !(await a.heard())) return false;
    a.light(els(board()));
    if (!(await a.say('A hand draws it, a little wavy. And see: it becomes the exact one.', by()))) return false;
    if (!(await a.point(board(), 0.9, 0.95)) || !(await a.at(/hand/))) return false;
    let drawn = false;
    void drawCtl.now?.show('quick').then(() => { drawn = true; });
    if (!(await a.heard()) || !(await a.until(() => drawn, 26000)) || !(await a.wait(900))) return false;
    if (!(await a.say('Now far too wavy. The board says so, and you try again.')) || !(await a.at(/far/))) return false;
    void drawCtl.now?.show('bad');
    if (!(await a.heard()) || !(await a.until(() => !!one('.dw-say.no'), 9000)) || !(await a.wait(1800))) return false;
    if (any) {
      if (!(await a.say(any[1]))) return false;
      const sw = visible(all('.dw-modes'));
      if (!(await a.at(any[0])) || !(await a.point(sw, 0.75, 0.5)) || !(await a.tap())) return false;
      drawCtl.now?.any(true);
      if (!(await a.wait(700)) || !(await a.point(board(), 0.9, 0.95))) return false;
      drawn = false;
      void drawCtl.now?.show('quick').then(() => { drawn = true; });
      if (!(await a.heard()) || !(await a.until(() => drawn, 26000)) || !(await a.wait(900))) return false;
    }
    if (!(await a.say('The red key closes the board.')) || !(await a.at(/red/)) || !(await a.point(visible(all('.dw-x')))) || !(await a.tap())) return false;
    drawCtl.now?.close();
    return a.wait(900);
  },
}; };
