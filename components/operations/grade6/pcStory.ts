// (it. 1222) Percents, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: pcGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import { all } from '../../explorer/wordCues';

type Told = Promise<boolean | void>;
/** `p` percent of `W` */
export type Share = { p: number; W: number };
const F = { fig: true } as const;
export async function hundredStory(p: number, { say, tell, put, next, line }: StoryKit): Told {
  await tell('What is a percent? Look, here are a hundred little squares. One of them is one percent.', [['hundred', () => {}]], F);
  if (!(await next())) return false;
  await tell(`Let’s color ${p} of them. ${p} of a hundred: that is ${p}%.`, [['color', put('on', 1)], ['is', all(put('a', 1), line('n'))]], F);
  if (!(await next(900))) return false;
  await tell(`We can also write it as a fraction: ${p} over 100.`, [['fraction', all(put('b', 1), put('eq', 1), line('f'))]], F);
  if (!(await next())) return false;
  await tell(`And as a decimal, ${p} hundredths: ${num(p / 100)}.`, [['decimal', all(put('c', 1), put('eq', 2), line('d'))]], F);
  if (!(await next())) return false;
  await tell('It is always the same amount. It only has three names.', [['three', line('ans')]]);
  if (!(await next(900))) return false;
  await say('Done! Percent means of a hundred. So 100% is all of it.', true);
}
export async function fracStory({ n, d }: { n: number; d: number }, { say, tell, put, next, line }: StoryKit): Told {
  const one = 100 / d, p = n * one;
  await tell(`How many percent is ${n} over ${d}? The bottom number says: ${d} equal groups. So let’s cut the hundred squares into ${d} groups.`, [['cut', put('gr', 1)]], F);
  if (!(await next(900))) return false;
  await tell(`In each group there are 100 divided by ${d}, that is ${one} squares.`, [['is', all(put('eq', 1), line('g'))]], F);
  if (!(await next())) return false;
  await tell(`The top number says: take ${n}. ${n} times ${one} is ${p} squares.`, [['take', all(put('on', 1), put('b', 1))], ['is', line('m')]], F);
  if (!(await next(900))) return false;
  await tell(`${p} of a hundred, so it is ${p}%.`, [['is', all(put('a', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`And as a decimal it is ${num(p / 100)}.`, [['decimal', all(put('c', 1), line('d'))]], F);
  if (!(await next(900))) return false;
  await say('Done! First find out how many percent one group has. Then count the groups.', true);
}
export async function partStory({ p, W }: Share, { say, tell, put, next, line }: StoryKit): Told {
  const k = p / 10, one = num(W / 10), V = num((p * W) / 100);
  await tell(`How much is ${p}% of ${W}? This bar is all of it: 100%, and that is ${W}.`, [['100%', line('w')]], F);
  if (!(await next())) return false;
  await tell('Let’s cut it into ten equal pieces. Each of them is 10%.', [['cut', put('cut', 1)]], F);
  if (!(await next(700))) return false;
  await tell(`One piece is ${W} divided by 10, that is ${one}.`, [['piece', put('one', 1)], ['is', () => {}], ['is', all(put('eq', 1), line('o'))]], F);
  if (!(await next())) return false;
  await tell(`We need ${p}%, so we take ${k} pieces. ${k} times ${one} is ${V}.`, [['take', put('f', 1)], ['is', all(put('v', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Or at once: ${p}% is ${num(p / 100)}, and ${num(p / 100)} times ${W} is also ${V}.`, [['times', line('d')]]);
  if (!(await next(900))) return false;
  await say('Done! With 10% you can find almost any percent in your head.', true);
}
export async function whatStory({ p, W }: Share, { say, tell, put, next, line }: StoryKit): Told {
  const V = num((p * W) / 100), one = num(W / 10);
  await tell(`${V} of ${W} is green. How many percent is that?`, [['green', all(put('f', 1), put('v', 1))]], F);
  if (!(await next())) return false;
  await tell(`First a fraction: the part over the whole, ${V} over ${W}.`, [['fraction', all(put('eq', 1), line('f'))]], F);
  if (!(await next())) return false;
  await tell(`Now cut the bar into ten pieces. Each one is ${one}, and each one is 10%.`, [['cut', put('cut', 1)]], F);
  if (!(await next(700))) return false;
  await tell(`Count the green ones: ${p / 10}. So it is ${p} out of a hundred.`, [['green', () => {}], ['is', all(put('eq', 2), line('s'))]], F);
  if (!(await next())) return false;
  await tell(`That is ${p}%.`, [['is', all(put('hp', 0), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s check: ${num(p / 100)} times ${W} is ${V}. Good!`, [['is', line('c')]]);
  if (!(await next(900))) return false;
  await say('Done! The part goes on top, the whole goes below. Then make it out of a hundred.', true);
}
export async function wholeStory({ p, W }: Share, { say, tell, put, next, line }: StoryKit): Told {
  const k = p / 10, one = num(W / 10), V = num((p * W) / 100);
  await tell(`Now we know only a part: ${V} is ${p}%. How much is all of it?`, [['part', () => {}], ['is', line('q')]], F);
  if (!(await next())) return false;
  await tell(`Cut the bar into pieces of 10%. The green part is ${k} of them.`, [['Cut', put('cut', 1)]], F);
  if (!(await next(700))) return false;
  await tell(`So one piece is ${V} divided by ${k}, that is ${one}.`, [['piece', put('one', 1)], ['is', () => {}], ['is', all(put('eq', 1), line('o'))]], F);
  if (!(await next())) return false;
  await tell(`And the whole bar has ten pieces: 10 times ${one} is ${W}.`, [['ten', () => {}], ['is', all(put('hw', 0), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s check: ${p}% of ${W} is ${V}. Good!`, [['is', line('c')]]);
  if (!(await next(900))) return false;
  await say('Done! First back to 10%, then up to 100%.', true);
}
export async function overStory({ p, W }: Share, { say, tell, put, next, line }: StoryKit): Told {
  const more = p - 100, M = num((more * W) / 100), V = num((p * W) / 100);
  await tell(`${p}% of ${W}: that is more than all of it! Can that be? Yes: a plant can grow to ${p}% of its height.`, [['more', () => {}]], F);
  if (!(await next())) return false;
  await tell(`First take all of it. 100% is ${W}.`, [['take', all(put('cut', 1), put('f', 1), put('v', 1))], ['is', line('w')]], F);
  if (!(await next())) return false;
  await tell(`${more}% are still missing. ${more}% of ${W} is ${M}.`, [['missing', () => {}], ['is', all(put('eq', 1), line('m'))]], F);
  if (!(await next())) return false;
  await tell(`Now put them together: ${W} plus ${M} is ${V}.`, [['together', put('p', p)], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Or at once: ${p}% is ${num(p / 100)}, and that times ${W} is ${V}.`, [['times', line('d')]]);
  if (!(await next(900))) return false;
  await say('Done! Over 100% it is more than the whole, under 100% it is less.', true);
}
