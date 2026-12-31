// (it. 1210) One-Step Equations, Explain to Me. What moves comes at its word or just after it, never before (NOTES §4): a cue stands on a word after the thing was named
import type { StoryKit } from '../grade8/boardShell';
import type { EqEx } from '../grade8/eqBoth';
import type { PartEx } from '../grade8/eqPart';
import { SLICE } from '../grade8/eqStory';
import { all } from '../../explorer/wordCues';
import { lineWords, than, type LineEx, type TryEx } from './oneGeo';

type Told = Promise<boolean | void>;
const of = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : one.endsWith('x') ? 'es' : 's'}`;

export async function tryStory({ e, low, high }: TryEx, { say, tell, put, next, line }: StoryKit): Told {
  const { b, c, x } = e;
  await tell(`An equation is a question: x + ${b} = ${c}. Which number can x be, so that both sides weigh the same?`, [['=', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Let’s try ${low}. ${low} and ${b} make ${low + b}. That is less than ${c}, so the left side goes up: too small.`, [[`${low}`, put('xv', low)], ['up', put('tilt', 0.8)], ['small', line('t1')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Let’s try ${high}. ${high} and ${b} make ${high + b}. That is more than ${c}, so now the left side goes down: too big.`, [[`${high}`, put('xv', high)], ['down', put('tilt', -0.8)], ['big', line('t2')]], { fig: true });
  if (!(await next())) return false;
  await tell(`And ${x}? ${x} and ${b} make ${c}. Level! So x = ${x}.`, [[`${x}`, put('xv', x)], ['Level', put('tilt', 0)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}: the number that makes both sides the same. Trying takes time, so next we find x in one move.`, true);
}
export async function plusStory(e: EqEx, { say, tell, put, next, line }: StoryKit): Told {
  const { b, c, x } = e;
  await tell(`In this box there is a number, and we call it x. With ${of(b, 'weight')} more, the left side weighs as much as ${of(c, 'weight')}.`, [['as', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`We want the box alone. Take ${of(b, 'weight')} off the left. Now it tips!`, [['left', put('rm', 1)], ['tips', put('tilt', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`So take ${b} off the right too. Level again: x = ${x}.`, [['too', put('rm', 2)], ['again', put('tilt', 0)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Is it right? Put ${x} in the place of x, and the weights back: ${x} + ${b} = ${c}. Yes!`, [['place', put('xv', x)], ['back', put('rm', 0)], ['=', line('c')]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. A plus is undone with a minus.`, true);
}
export async function minusStory(e: EqEx, { say, tell, put, next, line }: StoryKit): Told {
  const { b, c, x } = e;
  await tell(`On the left there is a box, and ${of(b, 'balloon')}. A balloon pulls up as much as a weight pushes down. That is the minus ${b}.`, [['minus', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`On the right, ${of(c, 'weight')}, and it is level. How much does the box weigh?`, [], { fig: true });
  if (!(await next())) return false;
  await tell(`We want the box alone. So put ${of(b, 'weight')} on both sides.`, [['both', put('rm', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`A balloon and a weight together make zero. They go away, and the box is alone: x = ${x}.`, [['away', put('rm', 2)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Is it right? Put ${x} in the place of x, and the balloons back: ${x} − ${b} = ${c}. Yes!`, [['place', put('xv', x)], ['back', put('rm', 0)], ['=', line('c')]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. A minus is undone with a plus.`, true);
}
export async function timesStory(e: EqEx, { say, tell, put, next, line }: StoryKit): Told {
  const { a, c, x } = e;
  await tell(`On the left, ${of(a, 'box')}, all the same. We write ${a}x, and that means ${a} times x. Together they weigh ${c}.`, [['x', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`How much does one box weigh? Let’s share both sides into ${a} equal groups.`, [['equal', put('grp', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`Keep one group: a box, and ${of(x, 'weight')}. So x = ${x}.`, [['group', put('one', 1)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Is it right? Bring the others back, and put ${x} in every box: ${a} · ${x} = ${c}. Yes!`, [['back', all(put('one', 0), put('grp', 0))], ['every', put('xv', x)], ['=', line('c')]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. Times ${a} is undone with divided by ${a}.`, true);
}
export async function divStory(e: PartEx, { say, tell, put, next, line }: StoryKit): Told {
  const { q, w, x } = e, more = SLICE[q][1];
  await tell(`A box was cut into ${q} equal slices, and only one is here. That is x ÷ ${q}. We also write it with a line: x over ${q}.`, [['÷', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`The slice weighs as much as ${of(w, 'weight')}. How much does the whole box weigh?`, [], { fig: true });
  if (!(await next())) return false;
  await tell(`A whole box is ${q} ${more}. So make both sides ${q} times bigger: ${q} · ${w} = ${x}.`, [['bigger', put('whole', 1)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Is it right? Cut the box again: ${x} ÷ ${q} = ${w}. Yes!`, [['again', put('whole', 0)], ['=', line('c')]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. Divided by ${q} is undone with times ${q}.`, true);
}
export async function fracStory(e: PartEx, { say, tell, put, next, line }: StoryKit): Told {
  const { p, q, w, x } = e, [one, more] = SLICE[q], many = p === 2 ? 'Two' : 'Three', m = p * w;
  await tell(`Look at the left: ${many.toLowerCase()} ${more} of a box. On the right, ${of(m, 'weight')}. So ${many.toLowerCase()} ${more} of x are ${m}.`, [['So', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Let’s find one slice first. Take the ${more} apart, and share the right side into ${p} groups too.`, [['apart', put('grp', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`Keep one group. One ${one} of the box weighs ${w}.`, [['group', put('one', 1)], ['weighs', all(put('eq', 6), line('p'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`A whole box has ${q} ${more}, so make both sides ${q} times bigger: ${q} · ${w} = ${x}.`, [['bigger', put('whole', 1)], ['=', all(put('eq', 4), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Divided by ${p}, then times ${q}: it is the same as dividing by ${p}/${q}. We turn the fraction over, and multiply.`, [['multiply', line('d')]]);
  if (!(await next(900))) return false;
  await tell(`Is it right? One ${one} of ${x} is ${w}, and ${many.toLowerCase()} of them make ${m}. Yes!`, [['make', line('c')]]);
  if (!(await next(900))) return false;
  await say(`Done! x = ${x}. First one slice, and then the whole box.`, true);
}
/** the numbers it tries: one that works, one that doesn't, and the one at the ring */
export const triedOn = ({ n, gt }: LineEx): number[] => (gt ? [n + 2, n - 2, n] : [n - 2, n + 2, n]);
export async function lineStory(e: LineEx, { say, tell, put, dr, next, line }: StoryKit): Told {
  const { n, gt } = e, t = than(gt), [y, no] = triedOn(e), side = gt ? 'right' : 'left';
  await tell(`This sign is not an equals sign. It says that x is ${t} ${n}. The open side looks at the bigger number.`, [['is', () => {}], ['is', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Which numbers can x be? Let’s try ${y}. ${y} is ${t} ${n}, so it works.`, [[`${y}`, dr('m1', 1000)], ['works', all(dr('v1', 400), line('t1'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`Now ${no}. ${no} is not ${t} ${n}, so it doesn’t work.`, [[`${no}`, dr('m2', 1000)], ['doesn’t', all(dr('v2', 400), line('t2'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`And ${n} itself? ${n} is not ${t} ${n}: they are the same. So we put an empty ring there. The ring says: not this one.`, [['itself', dr('m3', 1000)], ['same', dr('v3', 400)], ['ring', all(put('hush', 1), dr('ring', 700))]], { fig: true });
  if (!(await next())) return false;
  await tell(`Everything to the ${side} of the ring works. Not only ${gt ? n + 1 : n - 1} and ${y}, but ${gt ? n : n - 1}.5 as well, and all the numbers between.`, [['works', all(dr('fill', 1600), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! An equation has one answer here. ${lineWords(e)} has more answers than we can count.`, true);
}
