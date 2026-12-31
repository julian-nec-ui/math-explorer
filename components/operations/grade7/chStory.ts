// (it. 1223) Percent Change, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: grade6/pcGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import { all } from '../../explorer/wordCues';
import { usd, yearOf, type Loan } from '../grade6/pcGeo';

type Told = Promise<boolean | void>;
/** a price `old`, `pc` percent off */
export type Sale = { old: number; pc: number };
/** a dinner: the food, the tip and the tax in percents of it */
export type Bill = { food: number; tip: number; tax: number };
/** an amount that got `pc` percent bigger (below 0: smaller) */
export type Moved = { old: number; pc: number };
const F = { fig: true } as const;
export async function saleStory({ old, pc }: Sale, { say, tell, put, next, line }: StoryKit): Told {
  const off = (old * pc) / 100, left = 100 - pc;
  await tell(`A jacket costs ${usd(old)}, and today it is ${pc}% off. The old price is all of it, 100%.`, [['price', () => {}]], F);
  if (!(await next())) return false;
  await tell(`Let’s mark the ${pc}% that we don’t pay.`, [['mark', put('cut', 1)]], F);
  if (!(await next(700))) return false;
  await tell(`How much is that? ${num(pc / 100)} times ${old} is ${usd(off)}. That is the discount.`, [['is', () => {}], ['is', all(put('t', 1), put('eq', 1), line('o'))]], F);
  if (!(await next())) return false;
  await tell(`Now take it off. ${usd(old)} minus ${usd(off)} is ${usd(old - off)}.`, [['take', put('go', 1)], ['is', all(put('n', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`There is a quicker way too. Without ${pc}%, ${left}% are left. So we pay ${num(left / 100)} times ${old}, that is ${usd(old - off)} again.`, [['left', line('s')], ['times', line('a')]]);
  if (!(await next(900))) return false;
  await say('Done! Take the discount off, or count at once what is left.', true);
}
export async function billStory({ food, tip, tax }: Bill, { say, tell, put, next, line }: StoryKit): Told {
  const a = (food * tip) / 100, b = (food * tax) / 100, pc = 100 + tip + tax;
  await tell(`A dinner costs ${usd(food)}. Then there is a tip of ${tip}%, and a tax of ${tax}%. Both are percents of the food.`, [['food', () => {}]], F);
  if (!(await next())) return false;
  await tell('Put them on at the end: first the tip, then the tax.', [['Put', put('go', 1)]], F);
  if (!(await next(1000))) return false;
  await tell(`The tip is ${num(tip / 100)} times ${food}, that is ${usd(a)}.`, [['is', () => {}], ['is', all(put('t', 1), put('eq', 1), line('t'))]], F);
  if (!(await next())) return false;
  await tell(`The tax is ${num(tax / 100)} times ${food}, that is ${usd(b)}.`, [['is', () => {}], ['is', line('x')]], F);
  if (!(await next())) return false;
  await tell(`All together: ${usd(food)}, and ${usd(a)}, and ${usd(b)}. That is ${usd(food + a + b)}.`, [['is', all(put('n', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Or at once: 100% and ${tip}% and ${tax}% make ${pc}%. ${num(pc / 100)} times ${food} is the same.`, [['make', line('a')]]);
  if (!(await next(900))) return false;
  await say('Done! What comes on top makes it more than 100%.', true);
}
export async function moreStory({ old, pc }: Moved, { say, tell, put, next, line }: StoryKit): Told {
  const d = (old * Math.abs(pc)) / 100, now = old + (old * pc) / 100, up = pc > 0, w = up ? 'more' : 'less', k = Math.round(old / d);
  await tell(`Last year a club had ${old} members. Now it has ${now}. How many percent ${w} is that?`, [['Now', all(put('go', 1), put('n', 1))]], F);
  if (!(await next(1000))) return false;
  await tell(`First the change: how many ${w}? ${d}.`, [['change', all(put('cut', 1), put('t', 1), put('eq', 1))], ['many', line('d')]], F);
  if (!(await next())) return false;
  await tell(`Now compare it with what was there before, with ${old}. The piece fits ${k} times into the old bar.`, [['compare', () => {}], ['fits', all(put('fit', 1), put('eq', 2), ...(up ? [] : [put('cut', 0), put('t', 0)]), line('f'))]], F);
  if (!(await next(700))) return false;
  await tell(`So 100% divided by ${k}: it is ${Math.abs(pc)}% ${w}.`, [['is', all(put('fit', 0), put('hp', 0), put('cut', 1), put('t', 1), put('eq', 3), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Always compare with the old number, not with the new one. That is the most common mistake!`, [['old', line('w')]]);
  if (!(await next(900))) return false;
  await say('Done! The change over the old one: that is the percent change.', true);
}
export async function wasStory({ old, pc }: Sale, { say, tell, put, next, line }: StoryKit): Told {
  const left = 100 - pc, k = left / 10, now = (old * left) / 100, one = usd(old / 10);
  await tell(`These shoes cost ${usd(now)}, after ${pc}% off. What was the price before the sale?`, [['after', () => {}]], F);
  if (!(await next())) return false;
  await tell(`Careful! The ${pc}% were taken off the old price, and we don’t know it yet. But we know this: ${pc}% are gone, so we paid ${left}%.`, [['paid', all(put('hp', 0), put('cut', 1), put('eq', 1), line('l'))]], F);
  if (!(await next())) return false;
  await tell(`${left}% are ${k} pieces of 10%. One piece is ${usd(now)} divided by ${k}, that is ${one}.`, [['One', put('one', 1)], ['is', () => {}], ['is', all(put('eq', 2), line('o'))]], F);
  if (!(await next())) return false;
  await tell(`And the old price has ten of them: 10 times ${one} is ${usd(old)}.`, [['ten', () => {}], ['is', all(put('hw', 0), put('eq', 3), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s check: ${left}% of ${usd(old)} is ${usd(now)}. Good!`, [['is', line('c')]]);
  if (!(await next(900))) return false;
  await say(`Done! Putting ${pc}% back on the new price would be wrong: they belong to the old one.`, true);
}
export async function yearsStory(e: Loan, { say, tell, put, next, line }: StoryKit): Told {
  const { P, r, y } = e, I = yearOf(e);
  await tell(`You put ${usd(P)} in a bank. For that, the bank pays you ${r}% every year. That money is called interest.`, [['bank', () => {}]], F);
  if (!(await next())) return false;
  await tell(`After one year: ${num(r / 100)} times ${P} is ${usd(I)} more.`, [['one', put('y', 1)], ['is', all(put('one', 1), put('eq', 1), line('o'))]], F);
  if (!(await next(700))) return false;
  await tell(`And the same again every year. After ${y} years it is ${y} times ${usd(I)}, that is ${usd(I * y)}.`, [['again', put('y', y)], ['is', () => {}], ['is', all(put('t', 1), put('eq', 2), line('y'))]], F);
  if (!(await next(900))) return false;
  await tell(`With your own money it is ${usd(P + I * y)} all together.`, [['is', all(put('n', 1), put('eq', 3), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('The rule: the interest is the money, times the percent, times the years.', [['money', line('f')]]);
  if (!(await next(900))) return false;
  await say('Done! When you borrow money it is the same, only that you pay the interest.', true);
}
export async function offStory({ old, pc }: Moved, { say, tell, put, next, line }: StoryKit): Told {
  const d = (old * Math.abs(pc)) / 100, g = old + (old * pc) / 100, over = pc > 0, k = Math.round(old / d);
  await tell(`How many beans are in the jar? Somebody guessed ${g}. Really there are ${old}.`, [['guessed', all(put('go', 1), put('n', 1))]], F);
  if (!(await next(900))) return false;
  await tell(`How far off is the guess? It is ${d} too ${over ? 'many' : 'few'}.`, [['off', all(put('cut', 1), put('t', 1))], ['is', () => {}], ['is', all(put('eq', 1), line('d'))]], F);
  if (!(await next())) return false;
  await tell(`Is that a lot? Compare it with the real number. ${d} fits ${k} times into ${old}.`, [['Compare', () => {}], ['fits', all(put('fit', 1), put('eq', 2), ...(over ? [] : [put('cut', 0), put('t', 0)]), line('f'))]], F);
  if (!(await next(700))) return false;
  await tell(`So the guess is ${Math.abs(pc)}% off. We call that the percent error.`, [['is', all(put('fit', 0), put('hp', 0), put('cut', 1), put('t', 1), put('eq', 3), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('Too many or too few, that doesn’t matter here. We only say how far off it is.', [['only', line('w')]]);
  if (!(await next(900))) return false;
  await say('Done! How far off, over the real number.', true);
}
