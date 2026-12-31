// (it. 1231) Scientific Notation, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: snGeo.tsx)
import type { StoryKit } from './boardShell';
import { all } from '../../explorer/wordCues';
import type { Calc, Join } from './snGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const, neg = (n: number): string => (n < 0 ? `negative ${-n}` : `${n}`), up = (b: number | string, n: number): string => `${b} to the power of ${neg(n)}`;
export async function joinStory({ b, m, n }: Join, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`${up(b, m)} is the number ${b}, ${m} times. And ${up(b, n)} is the number ${b}, ${n} times.`, [['is', all(put('a', 1), line('a'))], ['is', all(put('b', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell('Now we multiply the two. So they all stand together, in one long row.', [['multiply', put('lab', 1)], ['together', put('join', 1)]], F);
  if (!(await next(500))) return false;
  await tell(`How many are there now? ${m} plus ${n}, that is ${m + n}. So it is ${up(b, m + n)}.`, [['plus', put('all', 1)], ['is', line('s')], ['is', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`The base stays ${b}. We don’t multiply the exponents, we add them.`, [['stays', line('w')]]);
  if (!(await next(900))) return false;
  await say('Done! The same base, times: add the exponents.', true);
}
export async function cutStory({ b, m, n }: Join, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Now we divide. Over the line there are ${m} of them, and under it ${n}.`, [['Over', all(put('top', 1), line('a'))], ['under', all(put('bot', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`${b} divided by ${b} is 1. So one above and one below cancel each other, as long as there are any.`, [['cancel', all(put('cut', 1), line('c'))]], F);
  if (!(await next(800))) return false;
  await tell(`How many are left? ${m} minus ${n}, that is ${m - n}. So it is ${up(b, m - n)}.`, [['left', put('left', 1)], ['is', line('s')], ['is', all(put('eq', 1), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! The same base, divided: subtract the exponents.', true);
}
export async function ladderStory(b: number, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Let’s go down, step by step: ${b ** 3}, ${b ** 2}, ${b}. The exponent gets 1 less each time.`, [[`${b ** 3}`, put('k', 1)], [`${b ** 2}`, put('k', 2)], [`${b}`, put('k', 3)], ['less', line('d')]], F);
  if (!(await next(500))) return false;
  await tell(`And what happens to the number? Every step it is divided by ${b}.`, [['divided', all(put('arr', 1), line('s'))]], F);
  if (!(await next())) return false;
  await tell(`So let’s go on! ${b} divided by ${b} is 1. That is ${b} to the power of 0.`, [['is', all(put('k', 4), put('at', 0))], ['0', all(put('eq', 1), line('z'))]], F);
  if (!(await next())) return false;
  await tell(`And then? 1 divided by ${b} is 1 over ${b}. After that, 1 over ${b * b}, and 1 over ${b ** 3}. Now the exponents are below zero.`, [['is', all(put('k', 5), put('at', -1))], [`${b * b}`, all(put('k', 6), put('at', -2))], [`${b ** 3}`, put('k', 7)], ['below', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(700))) return false;
  await tell('So a minus in the exponent does not make the number negative. It makes it small: 1 over the power.', [['small', line('w')]]);
  if (!(await next(900))) return false;
  await say('Done! The exponent 0 always makes 1, and a negative one makes a fraction.', true);
}
/** a number, and its scientific notation: `m` · 10^`k`; `hops`: so many places */
export type Sci = { plain: string; d: string; p: number; q: number; m: string; k: number };
export async function bigStory({ plain, m, k, q, p }: Sci, { say, tell, put, next, line }: StoryKit): Told {
  const n = Math.abs(p - q);
  await tell(`Here is a big number: ${plain}. Its point stands at the very end, only we don’t write it.`, [['big', all(put('on', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`Now the point hops to the left, until only one digit stands before it. Let’s count the hops: ${n}.`, [['hops', put('go', 1)], ['count', all(put('cnt', 1), line('h'))]], F);
  if (!(await next(1400))) return false;
  await tell(`That makes ${m}. But the number shall stay as big as it was. So we multiply by 10, ${n} times: ${up(10, k)}.`, [['makes', all(put('eq', 1), line('m'))], ['multiply', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await tell('This is called scientific notation: a number from 1 up to 10, times a power of 10.', [['scientific', line('n')]]);
  if (!(await next(900))) return false;
  await say('Done! Big numbers get short, and the exponent tells how big they are.', true);
}
export async function smallStory({ plain, m, k, q, p }: Sci, { say, tell, put, next, line }: StoryKit): Told {
  const n = Math.abs(p - q);
  await tell(`And a very small number: ${plain}.`, [['small', all(put('on', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`Now the point must hop to the right, until one digit that is not zero stands before it. Let’s count: ${n} hops.`, [['hop', put('go', 1)], ['count', all(put('cnt', 1), line('h'))]], F);
  if (!(await next(1400))) return false;
  await tell(`That makes ${m}, and it has become much bigger! To make it small again we need a negative exponent: ${up(10, k)}.`, [['makes', all(put('eq', 1), line('m'))], ['negative', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Hops to the right: the exponent has a minus. Hops to the left: it has none.', true);
}
export async function calcStory({ a, m, b, n, op, v, k }: Calc, { say, tell, put, next, line }: StoryKit): Told {
  const by = op === '·' ? 'times' : 'divided by';
  await tell(`${a} times ${up(10, m)}, ${by} ${b} times ${up(10, n)}. That looks hard!`, [['times', put('on', 1)]], F);
  if (!(await next())) return false;
  await tell('But we may put them in another order: the numbers together, and the powers of 10 together.', [['order', put('pair', 1)], ['numbers', line('o')]], F);
  if (!(await next(600))) return false;
  await tell(`The numbers: ${a} ${by} ${b} is ${v}.`, [['is', all(put('num', 1), line('v'))]], F);
  if (!(await next())) return false;
  await tell(`The powers: ${op === '·' ? `we add the exponents, ${neg(m)} plus ${neg(n)}` : `we subtract the exponents, ${neg(m)} minus ${neg(n)}`}, and that is ${neg(k)}.`, [['is', all(put('pow', 1), line('p'))]], F);
  if (!(await next())) return false;
  await tell(`Together it is ${v} times ${up(10, k)}.`, [['is', all(put('eq', 1), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Numbers with numbers, powers with powers.', true);
}
