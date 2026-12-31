// (it. 1209) Two-Step Equations, Explain to Me. Julian's rule for all of it: what moves comes with the voice or a word or two after it, never before: so each cue stands
// on a word after the thing was named ("Take 3 weights off": at `off`)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import type { EqEx } from '../grade8/eqBoth';
import { par, roadWords, type RoadEx } from './chain';
import { all } from '../../explorer/wordCues';

type Told = Promise<boolean | void>;
const of = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : one.endsWith('x') ? 'es' : 's'}`;
/** both sides shared, one group kept, x found and put back in */
async function share({ a, x }: EqEx, check: string, done: string, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Now ${of(a, 'box')} weigh ${a * x}. Share both sides into ${a} equal groups.`, [['equal', put('grp', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`Keep one group. So one box weighs ${x}: x = ${x}.`, [['group', put('one', 1)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(check, [['makes', line('c')]]);
  if (!(await next(900))) return false;
  await say(done, true);
}
export async function twoStory(e: EqEx, k: StoryKit): Told {
  const { tell, put, next, line } = k, { a, b, c, x } = e;
  await tell(`An equation is a balance. On the left, ${of(a, 'box')} and ${of(b, 'weight')}. On the right, ${of(c, 'weight')}.`, [['On', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell('It is level: both sides weigh the same. How much does one box, x, weigh?', [], { fig: true });
  if (!(await next())) return false;
  await tell(`We want the boxes alone. Take ${of(b, 'weight')} off the left. Now it tips!`, [['left', put('rm', 1)], ['tips', put('tilt', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`So take ${b} off the right too. Level again: ${a}x = ${c - b}.`, [['too', put('rm', 2)], ['again', put('tilt', 0)], ['=', all(put('eq', 3), line('m'))]], { fig: true });
  if (!(await next())) return false;
  return share(e, `Check it. ${a} times ${x} is ${a * x}, and ${b} more makes ${c}. Right!`, `Done! x = ${x}. Undo the last step first: the weights, and then the boxes.`, k);
}
export async function lessStory(e: EqEx, k: StoryKit): Told {
  const { tell, put, next, line } = k, { a, b, c, x } = e;
  await tell(`Look at the left: ${of(a, 'box')}, and ${of(b, 'balloon')}. A balloon pulls up as much as a weight pushes down. That is the minus ${b}.`, [['minus', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`On the right, ${of(c, 'weight')}, and it is level. How much does one box, x, weigh?`, [], { fig: true });
  if (!(await next())) return false;
  await tell(`We want the boxes alone. So put ${of(b, 'weight')} on both sides.`, [['both', put('rm', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell('A balloon and a weight together make zero. They go away, two by two.', [['away', put('rm', 2)]], { fig: true });
  if (!(await next())) return false;
  await tell(`What is left? ${a}x = ${c + b}.`, [['=', all(put('eq', 3), line('m'))]], { fig: true });
  if (!(await next())) return false;
  return share(e, `Check it. ${a} times ${x} is ${a * x}, and taking ${b} away makes ${c}. Right!`, `Done! x = ${x}. A minus is undone with a plus.`, k);
}
export async function bagStory(e: EqEx, { say, tell, put, next, line }: StoryKit): Told {
  const { a, b, c, x } = e, each = c / a;
  await tell(`On the left there are ${a} bags, all the same: a box and ${of(b, 'weight')} in each. So it is ${a} times what is in the parentheses.`, [['times', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`On the right, ${of(c, 'weight')}. Let’s share both sides into ${a} equal groups, one for each bag.`, [['equal', put('bag', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`Keep one bag. It weighs as much as one group: x + ${b} = ${each}.`, [['bag', put('bag', 2)], ['=', all(put('eq', 7), line('s'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`Now take ${b} off both sides. Only the box stays: x = ${x}.`, [['both', put('bag', 3)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`There is another way: open the bags. ${a} times x, and ${a} times ${b}: ${a}x + ${a * b} = ${c}. It gives the same x.`, [['=', line('o')]]);
  if (!(await next())) return false;
  await tell(`Check it. ${x} and ${b} are ${each}, and ${a} times ${each} makes ${c}. Right!`, [['makes', line('c')]]);
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. The number outside belongs to everything inside.`, true);
}
export async function roadStory(e: RoadEx, { say, tell, put, next, line }: StoryKit): Told {
  const { a, b, c, x } = e, m = c - b, less = b < 0, B = Math.abs(b), skip = () => {};
  await tell(`Look what happens to x. First it is multiplied by ${num(a)}, then ${less ? `${B} is taken away` : `${B} is added`}. At the end we have ${num(c)}.`, [['then', put('go1', 1)], [less ? 'away' : 'added', put('go2', 1)], ['have', all(put('end', 1), line('q'))]], { fig: true });
  if (!(await next())) return false;
  await tell('How do we find x? We walk the same road back, and undo every step. The last one first.', [], { fig: true });
  if (!(await next())) return false;
  await tell(less ? `${B} was taken away, so now we add ${B}: ${num(c)} + ${B} = ${num(m)}.` : `${B} was added, so now we take ${B} away: ${num(c)} − ${B} = ${num(m)}.`, [['now', skip], [less ? 'add' : 'away', put('un1', 1)], ['=', all(put('v1', 1), put('eq', 3), line('m'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`It was multiplied by ${num(a)}, so now we divide by ${num(a)}: ${num(m)} ÷ ${par(a)} = ${num(x)}.`, [['divide', skip], ['by', put('un2', 1)], ['=', all(put('v2', 1), put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(m < 0 === a < 0 ? `Look at the signs: ${num(m)} and ${num(a)} have the same sign, so the answer is above zero.` : `Look at the signs: ${num(m)} and ${num(a)} have different signs, so the answer is below zero.`, []);
  if (!(await next())) return false;
  await tell(`Check it. ${num(a)} times ${num(x)} is ${num(m)}, and ${less ? `taking ${B} away` : `${B} more`} makes ${num(c)}. Right!`, [['makes', line('c')]]);
  if (!(await next(900))) return false;
  await say(`Done! ${roadWords(e, 4)}. Walk back, and undo the last step first.`, true);
}
export const roadCheck = ({ a, b, c, x }: RoadEx): string => `${num(a)} · ${par(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(c)}`;
export const roadHead = (a: number): string => `x, times ${num(a)}, and back`;
