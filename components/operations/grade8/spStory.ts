// (it. 1236) Scatter Plots, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: spGeo.tsx)
import type { StoryKit } from './boardShell';
import { all } from '../../explorer/wordCues';
import { missOf, type Grid, type Plot } from './spGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const;
/** what the two numbers are, in words: "hours", "points"; "studied 6 hours", "got 82 points" */
export type Topic = { q: string; who: string; x: (v: number) => string; y: (v: number) => string; more: string };
export async function plotStory(e: Plot, t: Topic, { say, tell, put, next, line }: StoryKit): Told {
  const [x, y] = e.pts[0];
  await tell(`${t.q} For every ${t.who} we know two numbers.`, [['two', line('q')]], F);
  if (!(await next())) return false;
  await tell(`The first one ${t.x(x)} and ${t.y(y)}. So we go ${x} to the right, and ${y} up. There is the point!`, [['go', put('walk', 1)], ['point', all(put('n', 1 / e.pts.length), put('eq', 1), line('p'))]], F);
  if (!(await next(700))) return false;
  await tell('And now everybody else. Each one is a point.', [['else', all(put('walk', 0), put('n', 1))], ['Each', line('a')]], F);
  if (!(await next(1300))) return false;
  await tell(`Look at the whole cloud: ${t.more}. That is called a scatter plot.`, [['cloud', line('ans')], ['scatter', put('eq', 2)]], F);
  if (!(await next(900))) return false;
  await say('Done! Two numbers, one point, and a picture of them all.', true);
}
export async function kindStory({ say, tell, put, next, line }: StoryKit): Told {
  await tell('Look at this cloud. When we go to the right, the points go up. Both grow together: a positive association.', [['cloud', put('n', 1)], ['up', all(put('eq', 1), line('u'))]], F);
  if (!(await next(700))) return false;
  await tell('Now it goes the other way. More of one means less of the other: a negative association.', [['other', put('m', 1)], ['less', all(put('eq', 2), line('d'))]], F);
  if (!(await next(900))) return false;
  await tell('And here the points are all over the place. No way up, no way down: no association.', [['all', put('m', 2)], ['No', all(put('eq', 3), line('ans'))]], F);
  if (!(await next(900))) return false;
  await tell('Careful: even if both grow together, one need not be the reason for the other!', [['reason', line('c')]]);
  if (!(await next(900))) return false;
  await say('Done! Up, down, or neither. The cloud shows it at once.', true);
}
export async function farStory(e: Plot, { say, tell, put, next, line }: StoryKit): Told {
  const [x, y] = e.pts[e.out ?? 0];
  await tell('Here is another cloud. Is there something special in it?', [['cloud', put('n', 1)]], F);
  if (!(await next(1000))) return false;
  await tell('The points stand in two groups, close together. Such a group is called a cluster.', [['groups', all(put('ring', 1), put('eq', 1))], ['cluster', line('g')]], F);
  if (!(await next(800))) return false;
  await tell(`And one point is far away from all the others: (${x}, ${y}). That is an outlier.`, [['far', put('out', 1)], ['outlier', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(700))) return false;
  await tell('Why is it there? Maybe somebody made a mistake, or maybe it is something special. We look again, but we don’t just throw it away.', [['again', line('w')]]);
  if (!(await next(900))) return false;
  await say('Done! Groups and outliers, we see them only in the picture.', true);
}
export async function fitStory(e: Plot, { say, tell, put, next, line }: StoryKit): Told {
  const ln = e.line!;
  await tell('The points go up, almost like on a line. Almost!', [['points', put('n', 1)]], F);
  if (!(await next(900))) return false;
  await tell('So we draw a line through the middle of the cloud, as close to all of them as we can.', [['line', all(put('line', 1), line('l'))]], F);
  if (!(await next(1100))) return false;
  await tell(`How far is every point from it? On average only ${Math.round(missOf(e.pts, ln) * 10) / 10}. Some are above it, some are below.`, [['far', put('off', 1)], ['average', all(put('eq', 1), line('o'))], ['below', line('b')]], F);
  if (!(await next(900))) return false;
  await tell('A line that is good has about as many points on each side. It need not go through any of them.', [['good', line('ans')]]);
  if (!(await next(900))) return false;
  await say('Done! This is the line of best fit. Now try it yourself: move its two ends.', true);
}
export async function tellStory(e: Plot, px: number, u: readonly [string, string, string, string], { say, tell, put, next, line }: StoryKit): Told {
  const [m, b] = e.line!;
  await tell(`The line has an equation: y = ${m}x + ${b}. What does it tell us?`, [['equation', put('eq', 1)]], F);
  if (!(await next())) return false;
  await tell(`${m} is the slope. One ${u[0]} more, and the line goes up by ${m} ${u[3]}.`, [['slope', line('m')], ['more', put('rise', 1)]], F);
  if (!(await next(900))) return false;
  await tell(`And ${b} is where it begins, at zero ${u[1]}.`, [['begins', line('b')]], F);
  if (!(await next())) return false;
  await tell(`Now we can predict. What about ${px} ${u[1]}? ${m} times ${px} is ${m * px}, plus ${b} is ${m * px + b}.`, [['about', all(put('rise', 0), put('px', px))], ['times', put('go', 1)], ['plus', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! It is a prediction: about so many, not exactly. And far outside of our points we can’t trust it.', true);
}
export async function gridStory(e: Grid, { say, tell, put, next, line }: StoryKit): Told {
  const [a, b, c, d] = e.n, p = Math.round((a / (a + b)) * 100), q = Math.round((c / (c + d)) * 100);
  await tell(`Here we ask two questions, and the answers are words, not numbers. So we count them in a table: ${a} have both, a ${e.rows[0]} and a ${e.cols[0]}.`, [['table', put('n', 1)], ['both', line('n')]], F);
  if (!(await next(700))) return false;
  await tell('Every row and every column has its sum.', [['sum', put('tot', 1)]], F);
  if (!(await next())) return false;
  await tell(`Now we look at each row by itself. Of those with a ${e.rows[0]}, ${a} of ${a + b} have a ${e.cols[0]}: ${p} percent.`, [['Of', put('row', 1)], ['percent', all(put('pc', 1), put('eq', 1), line('a'))]], F);
  if (!(await next(700))) return false;
  await tell(`And of those with ${e.rows[1]}? ${c} of ${c + d}, that is only ${q} percent.`, [['of', put('row', 3)], ['percent', all(put('eq', 2), line('b'))]], F);
  if (!(await next(700))) return false;
  await tell(`${p} and ${q}: that is very different. So the two things belong together, there is an association.`, [['different', line('ans')]], F);
  if (!(await next(900))) return false;
  await say('Done! In a table we compare percents, because the rows are not the same size.', true);
}
