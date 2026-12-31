// (it. 1218) Simplify Expressions, Explain to Me. What moves comes at its word or a word after it, never before (the tiles go to their places by themselves: sxGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import { all } from '../../explorer/wordCues';
import { ansOf, lin, sxText, timesP, upBy, valueAt, type Factor, type Out, type Paren, type Price, type Terms, type Tiled } from './sxGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const;
const xe = (n: number): string => (n === 1 ? 'an x' : `${n} x’s`), ones = (n: number): string => (n === 1 ? 'a 1' : `${n} ones`), cap = (t: string): string => t[0].toUpperCase() + t.slice(1);
/** what is left, in words: 2 x’s, and 2 red ones */
const leftWords = (A: number, B: number): string => `${cap(xe(A))}, and ${B === -1 ? 'a red 1' : B < 0 ? `${-B} red ones` : ones(B)}`;
async function check(e: Tiled, { say, tell, next, line }: StoryKit, last: string): Told {
  const v = num(valueAt(e, 2));
  await tell(`Let’s check it with a number. When x is 2, the first one makes ${v}, and the short one makes ${v} too. The same!`, [['too', line('chk')]]);
  if (!(await next(900))) return false;
  await say(`Done! ${last}`, true);
}
export async function plusStory(e: Terms, k: StoryKit): Told {
  const { tell, put, next, line } = k, { a, b, c, d } = e, [A, B] = ansOf(e);
  await tell(`Here are x’s and plain numbers, all mixed up: ${sxText(e)}.`, [['mixed', line('q')]], F);
  if (!(await next())) return false;
  await tell('Terms with the same letter are like terms. So the x’s go together, and the plain numbers go together.', [['together', all(put('st', 1), put('eq', 1), line('grp'))]], F);
  if (!(await next(1100))) return false;
  await tell(`${a} x’s and ${c} more are ${A} x’s. And ${b} plus ${d} is ${B}.`, [['are', put('st', 3)]], F);
  if (!(await next())) return false;
  await tell(`Can we put ${A}x and ${B} together too? No! We don’t know how big an x is, so they stay apart: ${lin(A, B)}.`, [['apart', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  return check(e, k, `${sxText(e)} is just a longer way to say ${lin(A, B)}.`);
}
export async function lessStory(e: Terms, k: StoryKit): Told {
  const { tell, put, next, line } = k, [A, B] = ansOf(e);
  await tell(`The sign before a term belongs to that term. Here the red tiles are the ones with a minus: ${sxText(e)}.`, [['red', line('q')]], F);
  if (!(await next())) return false;
  await tell('Like terms go together, and each one takes its sign along.', [['together', all(put('st', 1), put('eq', 1), line('grp'))]], F);
  if (!(await next(1100))) return false;
  await tell('A tile and a red one of the same kind make zero. So they go away, two by two.', [['away', all(put('st', 2), line('z'))]], F);
  if (!(await next(1100))) return false;
  await tell(`What is left? ${leftWords(A, B)}. So it is ${lin(A, B)}.`, [['left', put('st', 3)], ['So', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  return check(e, k, 'Always take the sign along with its term.');
}
export async function parenStory(e: Paren, k: StoryKit): Told {
  const { tell, put, next, line } = k, { r, p, q } = e, [A, B] = ansOf(e);
  await tell(`${sxText(e)} means ${r} times everything in the parentheses. Look at what is inside: ${xe(p)} and ${ones(q)}.`, [['means', line('q')]], F);
  if (!(await next())) return false;
  await tell(`${r} times: so we need ${r} rows of it, all the same.`, [['rows', put('st', 1)]], F);
  if (!(await next(1100))) return false;
  await tell(`Now open the parentheses and count. The x’s: ${r} times ${p} is ${A}. The ones: ${r} times ${q} is ${B}.`, [['open', all(put('st', 2), put('eq', 1), line('grp'))]], F);
  if (!(await next())) return false;
  await tell(`So it is ${lin(A, B)}. The ${r} multiplies both of them, not only the x!`, [['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  return check(e, k, `${r} times all that is inside.`);
}
export async function outStory(e: Out, k: StoryKit): Told {
  const { tell, put, next, line } = k, { r, q } = e, [A, B] = ansOf(e);
  await tell(`${sxText(e)}. The minus stands before the parentheses, so it belongs to everything inside, not only to the x.`, [['minus', line('q')]], F);
  if (!(await next())) return false;
  await tell(`When we open them, every tile inside turns over. An x becomes minus x, and ${q < 0 ? 'minus 1 becomes plus 1' : 'plus 1 becomes minus 1'}.`, [['turns', all(put('st', 1), put('eq', 1), line('grp'))]], F);
  if (!(await next(1100))) return false;
  await tell('From here it is like before. Like terms go together.', [['together', put('st', 2)]], F);
  if (!(await next(1100))) return false;
  await tell(`An x and a red x make zero, so ${r} pairs go away.`, [['away', all(put('st', 3), line('z'))]], F);
  if (!(await next(1100))) return false;
  await tell(`What is left? ${leftWords(A, B)}. So it is ${lin(A, B)}.`, [['left', put('st', 4)], ['So', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  return check(e, k, 'A minus before the parentheses turns every sign inside.');
}
export async function factorStory(e: Factor, k: StoryKit): Told {
  const { say, tell, put, next, line } = k, { r, p, q } = e, [A, B] = ansOf(e);
  await tell(`Now the other way around: we have ${lin(A, B)}, and we want parentheses again.`, [['have', line('q')]], F);
  if (!(await next())) return false;
  await tell(`Which number goes into both ${A} and ${B}? ${r} does! So let’s make ${r} equal rows.`, [['equal', all(put('st', 1), put('eq', 1), line('grp'))]], F);
  if (!(await next(1100))) return false;
  await tell(`Look at one row: ${xe(p)} and ${ones(q)}. Every row is the same, and nothing is left over.`, [['row', put('st', 2)]], F);
  if (!(await next())) return false;
  await tell(`One row is what stands in the parentheses, and ${r} is how many rows there are: ${sxText(e, 2)}.`, [['many', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await tell(`Let’s check: open them again. ${r} times ${p} is ${A}, and ${r} times ${q} is ${B}. We are back where we started.`, [['back', line('chk')]]);
  if (!(await next(900))) return false;
  await say('Done! This is called factoring: a sum written as a product.', true);
}
export async function priceStory({ pc, p }: Price, { say, tell, put, next, line }: StoryKit): Told {
  const n = Math.abs(pc) / 10, up = pc > 0, now = num((p * (100 + pc)) / 100), parts = n === 1 ? 'one part' : `${n} parts`;
  await tell('A game has a price. We don’t know it, so we call it p. The whole bar is p, 100 percent of it.', [], F);
  if (!(await next())) return false;
  await tell('Cut it into ten equal parts. Each part is 10 percent of the price.', [['ten', put('cut', 1)]], F);
  if (!(await next())) return false;
  await tell(up ? `Now the price goes up by ${pc} percent. That is ${parts} more.` : `Now there is a sale: ${-pc} percent off. So ${parts} go${n === 1 ? 'es' : ''} away.`, [[up ? 'more' : 'away', all(put('add', 1), put('eq', 1), line('q'))]], F);
  if (!(await next(1000))) return false;
  await tell(`Count the parts: ${10 + pc / 10} of them, and that is ${100 + pc} percent. One p ${up ? 'and' : 'minus'} ${num(Math.abs(pc) / 100)}p are like terms, so it is ${timesP(pc)}.`, [['percent', line('grp')], ['so', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Now it is only one step. If the game costs $${p}, then ${timesP(pc).slice(0, -1)} times ${p} is $${now}.`, [['is', line('chk')]]);
  if (!(await next(900))) return false;
  await say(`Done! ${upBy(pc).replace('p', 'p').replace('%', ' percent')} and ${timesP(pc)} say the same, but the second one is quicker.`, true);
}
