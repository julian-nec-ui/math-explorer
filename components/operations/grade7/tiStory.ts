// (it. 1217) Two-Step Inequalities, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: tiGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import { coef } from '../grade8/iqGeo';
import { all } from '../../explorer/wordCues';
import { SAYS, endOf, exactly, goesUp, isFull, makesAt, outOf, paidFor, putIn, short, tiWords, worksAt, type Cash, type Leap, type TiEx } from './tiGeo';

type Told = Promise<boolean | void>;
const of = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : one.endsWith('x') ? 'es' : 's'}`;
/** two numbers tried: one that works, one that doesn't */
export const triedOf = (e: TiEx): [number, number] => (goesUp(outOf(e)) ? [e.s + 1, e.s - 1] : [e.s - 1, e.s + 1]);
export const sideOf = (e: TiEx): string => (goesUp(outOf(e)) ? 'right' : 'left');
/** the answer, on the line */
async function ontoLine(e: TiEx, { tell, put, next, line }: StoryKit): Told {
  const o = outOf(e), n = num(e.s), full = isFull(o), side = sideOf(e);
  await tell(`An inequality has many answers, so we show them on the number line. Does ${n} work too? ${full ? `Yes: the sign says equal too. So the ring at ${n} is full.` : `No: ${n} is not ${SAYS[o]} ${n}. So the ring at ${n} is empty.`}`, [['line', put('ln', 1)], ['ring', put('ring', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`Everything to the ${side} of it works, and it never stops.`, [['works', all(put('fill', 1), line('x'))]], { fig: true });
  return next(900);
}
/** x + b > c and ax + b ≤ c on the balance */
export async function panStory(e: TiEx, k: StoryKit): Told {
  const { say, tell, put, next, line } = k, { a, b, sg, s } = e, c = endOf(e), more = goesUp(sg), d = more ? 1 : -1, t = 0.5, [yes, no] = triedOf(e);
  await tell(`This is an inequality. The left side is ${SAYS[sg]} the right one. So the balance is not level: the ${more ? 'left' : 'right'} side goes down.`, [['inequality', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`We solve it like an equation: what we do on one side, we do on the other. Take ${of(b, 'weight')} off the left.`, [['off', all(put('rm', 1), put('tilt', more ? 0.25 : 1))]], { fig: true });
  if (!(await next())) return false;
  await tell(`And ${b} off the right too. It leans the same way as before, so the sign stays the same: ${tiWords(e, a > 1 ? 3 : 4)}.`, [['too', put('rm', 2)], ['leans', put('tilt', -d * t)], ['same', all(put('eq', a > 1 ? 3 : 4), line(a > 1 ? 'm' : 'x0'))]], { fig: true });
  if (!(await next())) return false;
  if (a > 1) {
    await tell(`Now share both sides into ${a} equal groups, and keep one.`, [['equal', put('grp', 1)], ['one', put('one', 1)]], { fig: true });
    if (!(await next())) return false;
    await tell(`One box is ${SAYS[sg]} ${s}: ${tiWords(e, 4)}.`, [['box', all(put('eq', 4), line('x0'))]], { fig: true });
    if (!(await next())) return false;
  }
  if (!(await ontoLine(e, k))) return false;
  await tell(`Let’s check. With ${yes}: ${putIn(e, yes)} makes ${num(makesAt(e, yes))}, and that is ${SAYS[sg]} ${c}. It works.`, [['With', put('m1', 1)], ['works', all(put('v1', 1), line('c1'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`With ${no}: it makes ${num(makesAt(e, no))}. That is not ${SAYS[sg]} ${c}, so ${no} is not an answer.`, [['With', put('m2', 1)], ['not', all(put('v2', 1), line('c2'))]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! ${tiWords(e, 4)}. The same moves as for an equation, but many answers.`, true);
}
export async function leapStory({ p, q }: Leap, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Look at two numbers on the line: ${p} and ${q}. ${p} is less than ${q}, because it stands more to the left.`, [['less', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Now multiply both of them by minus 1. Each one jumps over zero, to the other side.`, [['jumps', put('t', 1)]], { fig: true });
  if (!(await next(1400))) return false;
  await tell(`Who stands more to the left now? Minus ${q}! So minus ${p} is greater than minus ${q}. The order turned around.`, [['greater', all(put('eq', 1), line('t'))]], { fig: true });
  if (!(await next())) return false;
  await tell('That is why the sign turns too, every time we multiply or divide both sides by a negative number.', [['turns', line('r')]]);
  if (!(await next(900))) return false;
  await tell('With plus and minus nothing turns: both numbers only walk the same way, and the order stays.', [['nothing', line('s')]]);
  if (!(await next(900))) return false;
  await say('Remember: times or divided by a negative number, and the sign turns around. Only then.', true);
}
export async function minusStory(e: TiEx, k: StoryKit): Told {
  const { say, tell, put, next, line } = k, { a, b, sg, s } = e, c = endOf(e), m = a * s, [yes] = triedOf(e);
  await tell(`Here there is a minus before the x: ${tiWords(e)}. First the easy part. Take ${b} off both sides.`, [['Here', line('q')], ['both', all(put('eq', 3), line('m'))]]);
  if (!(await next())) return false;
  await tell(`Taking away turns nothing, so the sign is still the same: ${coef(a)}x ${sg} ${num(m)}.`, []);
  if (!(await next())) return false;
  await tell(`Now divide both sides by minus ${-a}. That is a negative number, so the sign turns around!`, [['turns', all(put('eq', 4), line('f'))]]);
  if (!(await next(1200))) return false;
  await tell(`${num(m)} divided by minus ${-a} is ${num(s)}. So ${tiWords(e, 4)}.`, [['is', line('x0')]]);
  if (!(await next())) return false;
  if (!(await ontoLine(e, k))) return false;
  await tell(`Did it really turn the right way? Try a number from the ${sideOf(e)} side: x = ${num(yes)}. Then ${putIn(e, yes)} makes ${num(makesAt(e, yes))}.`, [['number', put('m1', 1)]], { fig: true });
  if (!(await next())) return false;
  await tell(`And ${num(makesAt(e, yes))} is ${SAYS[sg]} ${num(c)}. ${worksAt(e, yes) ? 'It works, so the side is right.' : ''}`, [['works', all(put('v1', 1), line('c1'))]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! ${tiWords(e, 4)}. When you are not sure, try one number: it never lies.`, true);
}
export async function cashStory(m: Cash, { say, tell, put, next, line }: StoryKit): Told {
  const { have, fee, each, most } = m, x = exactly(m);
  await tell(`You go to a fair with $${have}. The ticket costs $${fee}, and every ride $${each}. How many rides can you take, at most?`, [], { fig: true });
  if (!(await next())) return false;
  await tell(`Call the rides x. They cost ${each}x dollars, and the ticket ${fee} more. All of it can’t be more than ${have}: ${each}x + ${fee} ≤ ${have}.`, [['rides', put('n', 1)], ['ticket', () => {}], ['more', () => {}], ['than', line('q')]], { fig: true });
  if (!(await next())) return false;
  await tell(`Pay the ticket first: take ${fee} from both sides. $${have - fee} are left for the rides.`, [['ticket', put('n', 0)], ['both', all(put('off', 1), put('eq', 3), line('m'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`One ride takes $${each}, so divide by ${each}: x is less than or equal to ${short(x)}.`, [['divide', put('cut', 1)], ['equal', all(put('eq', 4), line('x0'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`But nobody can take ${short(x - most)} of a ride! Only whole numbers count here. So you can take ${most} rides at most.`, [['whole', put('n', most)], ['most', all(put('eq', 5), line('x'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Check it. ${most} rides cost $${paidFor(m, most)}: enough. ${most + 1} rides cost $${paidFor(m, most + 1)}: too much.`, [['enough', line('c1')], ['much', all(put('n', most + 1), line('c2'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`And fewer rides are fine too: every whole number from 0 to ${most}.`, [['fine', put('ln', 1)], ['every', put('fill', 1)]], { fig: true });
  if (!(await next(900))) return false;
  await say(`Done! At most means less than or equal to. And in a story, ask what the numbers mean: rides are whole.`, true);
}
