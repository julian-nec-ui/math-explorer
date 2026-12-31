// (it. 1207; before: in EquationsBoard.tsx) Equations, Explain to Me: the bags opened, the boxes brought to one side, the weights to the other, shared, one box kept; or
// the boxes gone from both sides, and what is left is never true, or always. Its lines' names: eqBoard.tsx. (it. 1209, Julian: "the animation never before the voice: a word
// or two after it") a cue stands on a word AFTER the thing was named
import type { StoryKit } from './boardShell';
import { boxesOf, eqWords, leftOf, rightOf, weightsOf, type EqEx } from './eqBoth';
import { coefOf, type PartEx } from './eqPart';
import { num } from './ivGeo';
import { all } from '../../explorer/wordCues';

const of = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : one.endsWith('x') ? 'es' : 's'}`;
const xs = (n: number): string => (n === 1 ? 'x' : `${n}x`);
/** how the balance hangs: 1 = the left pan is up */
export const leanOf = (e: EqEx): number => (e.k !== 2 ? 0 : e.c > e.b ? 0.8 : -0.8);
export async function eqStory(e: EqEx, { say, tell, put, next, line }: StoryKit): Promise<boolean | void> {
  const { k, a, b, d, c, x, par } = e, B = weightsOf(e), n = boxesOf(e), lean = leanOf(e);
  if (par) {
    await tell(`Look at the left: ${a} bags, and in each bag a box and ${of(b, 'weight')}. That is ${a} times what is in the parentheses.`, [['times', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Open the bags: ${of(a, 'box')}, and ${a} times ${b}, so ${of(B, 'weight')}. The ${a} multiplies everything inside.`, [['bags', put('open', 1)], ['multiplies', all(put('eq', 1), line('o'))]], { fig: true });
  } else await tell(`An equation is a balance. On the left, ${of(a, 'box')} and ${of(b, 'weight')}. On the right, ${of(d, 'box')} and ${of(c, 'weight')}.`, [['On', line('q')]], { fig: true });
  if (!(await next())) return false;
  if (k < 2) {
    await tell(`There are boxes on both sides. ${par ? '' : 'It is level. '}How much does one box, x, weigh?`, [], { fig: true });
    if (!(await next())) return false;
    await tell(`First, we want boxes on one side only. Take ${of(d, 'box')} off the left. Now it tips!`, [['left', put('bx', 1)], ['tips', put('tilt', 1)]], { fig: true });
    if (!(await next())) return false;
    await tell(`So take ${of(d, 'box')} off the right too. Level again: ${xs(n)} + ${B} = ${c}.`, [['too', put('bx', 2)], ['again', put('tilt', 0)], ['=', all(put('eq', 2), line('t'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Now the weights. Take ${B} off both sides: ${xs(n)} = ${c - B}.`, [['both', put('rm', 2)], ['=', all(put('eq', n > 1 ? 3 : 4), line(n > 1 ? 'm' : 'x'))]], { fig: true });
    if (!(await next(n > 1 ? 700 : 900))) return false;
    if (n > 1) {
      await tell(`Share both sides into ${n} equal groups: divide by ${n}.`, [['equal', put('grp', 1)]], { fig: true });
      if (!(await next())) return false;
      await tell(`Keep one group. One box weighs ${x}, so x = ${x}.`, [['group', put('one', 1)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
      if (!(await next(900))) return false;
    }
    await tell(`Check it, with ${x} in both places. The left side makes ${leftOf(e, x)}, and the right side makes ${rightOf(e, x)}. The same!`, [['same', line('c')]]);
    if (!(await next(900))) return false;
    await say(`Done! x = ${x}. Bring the boxes to one side, and the weights to the other.`, true); return;
  }
  if (k === 2) await tell(`It is not level. ${lean > 0 ? 'The right side is heavier' : 'The left side is heavier'}. Is there an x that makes it level?`, [], { fig: true });
  else await tell(`Now look: ${eqWords(e, 1)}. Both sides are the same!`, [], { fig: true });
  if (!(await next())) return false;
  await tell(`Take ${of(a, 'box')} off both sides. ${B} on the left, ${c} on the right.`, [['both', put('bx', 2)], ['right', all(put('eq', 2), line('t'))]], { fig: true });
  if (!(await next())) return false;
  if (k === 2) await tell(`${B} = ${c}? That is never true. So no number works: this equation has no solution.`, [['true', put('eq', 5)], ['solution', line('x')]], { fig: true });
  else await tell(`${B} = ${c}. That is always true. So every number works: this equation has infinitely many solutions.`, [['true', put('eq', 5)], ['many', line('x')]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Let us try. Put the boxes back, and say that a box weighs 1: the left side makes ${leftOf(e, 1)}, the right side ${rightOf(e, 1)}.`, [['back', all(put('bx', 0), put('eq', par ? 1 : 0))], ['1', put('xv', 1)], ['right', line('c1')]], { fig: true });
  if (!(await next())) return false;
  await tell(`And if a box weighs 5: ${leftOf(e, 5)} and ${rightOf(e, 5)}. ${k === 2 ? 'Never level.' : 'Always level.'}`, [['5', put('xv', 5)], ['level', line('c2')]], { fig: true });
  if (!(await next(900))) return false;
  await say(k === 2 ? 'Done! The same boxes on both sides, but different weights: no solution.' : 'Done! The same boxes and the same weights on both sides: every x is a solution.', true);
}

export const SLICE: Record<number, [string, string]> = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'] };
/** (it. 1208) a part of a box: the weights off, its slices apart, one of them, then the box made whole */
export async function partStory(e: PartEx, { say, tell, put, next, line }: StoryKit): Promise<boolean | void> {
  const { p, q, b, c, w, x, dec } = e, [one, more] = SLICE[q], m = p * w, a = one === 'half' ? 'half' : `a ${one}`, B = num(b), C = num(c), many = p === 2 ? 'two' : 'three', are = p === 1 ? 'weighs' : 'weigh', box = p === 1 ? `only ${a} of a box` : p < q ? `only ${many} ${more} of a box` : 'one box and a half', part = p === 1 ? `${a} of x` : `${many} ${more} of x`;
  await tell(dec ? `${coefOf(e)}x: that is ${box}. The weights on the left make ${B}, and the ones on the right make ${C}.` : `Look at the left: ${box}, and ${of(b, 'weight')}. On the right, ${of(c, 'weight')}.`, [[dec ? 'box' : 'On', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell('It is level. How much does a whole box, x, weigh?', [], { fig: true });
  if (!(await next())) return false;
  await tell(`First the weights, as always. Take ${B} off both sides. So ${part} ${are} ${m}.`, [['both', put('rm', 2)], [are, all(put('eq', 3), line('m'))]], { fig: true });
  if (!(await next())) return false;
  if (p > 1) {
    await tell(`${p < q ? 'Cut' : `One and a half: that is ${many} halves. Cut`} the ${more} apart, and share the right side into ${p} groups too.`, [['apart', put('grp', 1)]], { fig: true });
    if (!(await next())) return false;
    await tell(`Keep one group. One ${one} of a box weighs ${w}.`, [['group', put('one', 1)], ['weighs', all(put('eq', 6), line('p'))]], { fig: true });
    if (!(await next())) return false;
  }
  await tell(`A whole box is ${q} ${more}. So make both sides ${q} times bigger: ${q} · ${w} = ${x}.`, [['bigger', put('whole', 1)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  if (dec) { await tell(`It is the same as ${m} ÷ ${coefOf(e)}. That is ${x} too.`, [['That', line('d')]]); if (!(await next())) return false; }
  await tell(`Check it, with x = ${x}. ${part.replace(/^./, s => s.toUpperCase()).replace('of x', `of ${x}`)} ${p === 1 ? 'is' : 'are'} ${m}, and ${B} more makes ${C}. The same as on the right!`, [['makes', line('c')]]);
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. First take the weights off, then make the box whole.`, true);
}
