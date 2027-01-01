// (it. 1234) Data, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: dtGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';
import { binOf, countOf, fiveOf, madOf, meanOf, medOf, modeOf, sorted, sumOf, type Hist } from './dtGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const;
/** who was asked, and what: "children", "How many books did you read?" */
export type Asked = { q: string; one: string; many: string };
export async function dotStory(vals: readonly number[], ask: Asked, { say, tell, put, next, line }: StoryKit): Told {
  const m = modeOf(vals), c = countOf(vals, m), lo = Math.min(...vals);
  await tell(`We ask ${vals.length} children: ${ask.q} Everyone says something else. So we collect the answers.`, [['collect', line('q')]], F);
  if (!(await next())) return false;
  await tell('Every answer is one dot, over its number. The same answer again? Then the dot goes on top.', [['dot', put('n', 1)], ['top', line('d')]], F);
  if (!(await next(1400))) return false;
  await tell(`Now we can see it at once: most of them say ${m}. There are ${c} dots, so ${c} children.`, [['most', all(put('at', m), put('lit', 1))], ['dots', all(put('eq', 1), line('ans'))]], F);
  if (!(await next(700))) return false;
  await tell(`And the dots go from ${lo} to ${Math.max(...vals)}. All together there are ${vals.length}.`, [['together', all(put('lit', 0), line('n'))]], F);
  if (!(await next(900))) return false;
  await say('Done! A dot plot shows all the answers in one picture.', true);
}
export async function midStory(vals: readonly number[], { say, tell, put, next, line }: StoryKit): Told {
  const s = sorted(vals), N = s.length, half = (N - 1) / 2;
  await tell(`Here are ${N} numbers. Which one is in the middle? Careful: first we put them in order!`, [['numbers', put('n', 1)], ['order', all(put('sort', 1), line('o'))]], F);
  if (!(await next(1200))) return false;
  await tell('Now we cross one off on the left and one on the right. And again, until only one is left.', [['cross', put('cut', 1)], ['again', line('c')]], F);
  if (!(await next(1100))) return false;
  await tell(`The one in the middle is ${medOf(s)}. We call it the median.`, [['middle', put('mid', 1)], ['median', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`${half} numbers are on its left, and ${half} on its right. And with two in the middle? Then we take the number halfway between them.`, [['left', line('h')], ['halfway', line('t')]], F);
  if (!(await next(900))) return false;
  await say('Done! First in order, then the middle one.', true);
}
export async function meanStory(vals: readonly number[], { say, tell, put, next, line }: StoryKit): Told {
  const N = vals.length, S = sumOf(vals), m = meanOf(vals);
  await tell(`Here are ${N} towers, and they are not the same. How high would each be, if we shared fairly?`, [['towers', put('n', 1)], ['shared', line('q')]], F);
  if (!(await next(900))) return false;
  await tell('So we take blocks from the high ones and put them on the low ones, until all are the same.', [['take', put('lev', 1)]], F);
  if (!(await next(1700))) return false;
  await tell(`Now every tower has ${m}. That is the mean, the average.`, [['every', put('line', 1)], ['mean', all(put('eq', 1), line('m'))]], F);
  if (!(await next())) return false;
  await tell(`We can also calculate it. All blocks together are ${S}. And ${S} divided by ${N} is ${m}.`, [['together', line('s')], ['divided', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Put everything together, then share it equally.', true);
}
export async function farStory(vals: readonly number[], { say, tell, put, next, line }: StoryKit): Told {
  const s = sorted(vals), N = s.length, m = meanOf(s), d = s.map(v => Math.abs(v - m));
  await tell(`Here are ${N} numbers. How far apart are they? From ${s[0]} to ${s[N - 1]} it is ${s[N - 1] - s[0]}. That is the range.`, [['numbers', put('n', 1)], ['From', put('range', 1)], ['range', line('r')]], F);
  if (!(await next())) return false;
  await tell(`But the range looks only at two of them. So let’s look at the mean: it is ${m}.`, [['mean', all(put('mean', 1), put('eq', 1), line('m'))]], F);
  if (!(await next())) return false;
  await tell(`How far is each one from the mean? ${d.slice(0, -1).join(', ')} and ${d[N - 1]}. A distance is never below zero.`, [['far', put('dev', 1)], ['distance', line('d')]], F);
  if (!(await next(1100))) return false;
  await tell(`And now the mean of these distances: together ${sumOf(d)}, divided by ${N}, that is ${madOf(s)}.`, [['together', put('eq', 2)], ['divided', put('avg', 1)], ['is', all(put('eq', 3), line('ans'))]], F);
  if (!(await next(1100))) return false;
  await say(`Done! On average the numbers are ${madOf(s)} away from the mean. That is called the mean absolute deviation.`, true);
}
export async function boxStory(vals: readonly number[], { say, tell, put, next, line }: StoryKit): Told {
  const [a, b, c, d, e] = fiveOf(vals);
  await tell(`Here are ${vals.length} numbers in order. First we look for the middle: the median is ${c}.`, [['numbers', put('n', 1)], ['median', all(put('med', 1), line('m'))]], F);
  if (!(await next(700))) return false;
  await tell(`Now each half has a middle, too. On the left it is ${b}, on the right it is ${d}. These are the quartiles.`, [['half', put('q', 1)], ['quartiles', all(put('eq', 1), line('q'))]], F);
  if (!(await next(700))) return false;
  await tell(`And the two ends: the least is ${a}, the greatest is ${e}.`, [['ends', put('ends', 1)], ['greatest', line('e')]], F);
  if (!(await next())) return false;
  await tell('Five numbers, and out of them we draw a box. The box goes from one quartile to the other, and a line goes out to each end.', [['box', all(put('box', 1), put('eq', 2))], ['each', line('ans')]], F);
  if (!(await next(1000))) return false;
  await tell('In the box is the middle half of all numbers. On each side there is one quarter.', [['half', line('p')]], F);
  if (!(await next(900))) return false;
  await say('Done! A box plot cuts the data into four parts, with just as many numbers in each.', true);
}
export async function histStory(e: Hist, { say, tell, put, next, line }: StoryKit): Told {
  const N = sumOf(e.counts), k = e.counts.indexOf(Math.max(...e.counts));
  await tell(`${N} children, and how many minutes it takes each of them to get to school. So many different numbers! One dot for each would not help us.`, [['different', line('q')]], F);
  if (!(await next())) return false;
  await tell(`So we make groups, all of the same width: ${binOf(e, 0).replace('–', ' to ')}, then ${binOf(e, 1).replace('–', ' to ')}, and so on. Everyone goes into one of them.`, [['groups', line('g')], ['goes', put('n', 1)]], F);
  if (!(await next(1600))) return false;
  await tell('Now we count how many are in every group. The higher the bar, the more children.', [['count', put('cnt', 1)], ['bar', put('eq', 1)]], F);
  if (!(await next())) return false;
  await tell(`Most of them are here, from ${binOf(e, k).replace('–', ' to ')} minutes: ${e.counts[k]} children.`, [['here', all(put('at', k), put('lit', 1))], ['children', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(700))) return false;
  await tell('The bars touch each other, because one group begins where the last one ends.', [['touch', line('t')]]);
  if (!(await next(900))) return false;
  await say('Done! A histogram shows groups. The single numbers we don’t see any more.', true);
}
