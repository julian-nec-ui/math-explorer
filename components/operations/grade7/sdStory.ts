// (it. 1228) Scale Drawings, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: sdGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';

type Told = Promise<boolean | void>;
/** a drawing `a` by `b` inches; one inch is `s` feet */
export type Plan = { a: number; b: number; s: number };
/** a figure `a` by `b`, and one `k` times as long */
export type Grown = { a: number; b: number; k: number };
/** a real length of `m` meters; one centimeter was `s`, and is now `z` meters */
export type Again = { m: number; s: number; z: number };
export type Way = { n: number; s: number; from: string; to: string };
const F = { fig: true } as const;
export async function planStory({ a, b, s }: Plan, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`This is the plan of a room. On paper it is ${a} inches long, and ${b} inches wide.`, [['room', put('on', 1)], ['paper', put('la', 1)], [`${b}`, line('p')]], F);
  if (!(await next())) return false;
  await tell(`Under it stands the scale: 1 inch is ${s} feet. So one little square of the plan is a square of ${s} feet in the real room.`, [['scale', all(put('bar', 1), line('s'))], ['real', put('grow', 1)]], F);
  if (!(await next(800))) return false;
  await tell(`How long is the real room? ${a} inches, and each of them is ${s} feet: ${a} times ${s} is ${a * s} feet.`, [['times', put('eq', 1)], ['is', all(put('LA', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`And how wide? ${b} times ${s} is ${b * s} feet.`, [['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! From the drawing to the real thing: times the scale.', true);
}
export async function backStory({ a, b, s }: Plan, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Now the other way. A real garden is ${a * s} feet long, and ${b * s} feet wide.`, [['garden', put('grow', 1)], ['feet', all(put('LA', 1), line('r'))]], F);
  if (!(await next(600))) return false;
  await tell(`We want to draw it, and 1 inch shall be ${s} feet.`, [['inch', all(put('bar', 1), line('s'))]], F);
  if (!(await next())) return false;
  await tell(`How many times does ${s} go into ${a * s}? ${a * s} divided by ${s} is ${a}. So we draw it ${a} inches long.`, [['divided', put('eq', 1)], ['is', line('a')], ['draw', put('on', 1)]], F);
  if (!(await next())) return false;
  await tell(`And ${b * s} divided by ${s} is ${b}: it is ${b} inches wide.`, [['is', all(put('la', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! From the real thing to the drawing: divided by the scale.', true);
}
export async function factorStory({ a, b, k }: Grown, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Here is a small rectangle, ${a} by ${b}. We make a bigger one of the same shape.`, [['small', all(put('on', 1), put('la', 1), line('p'))], ['bigger', put('grow', 1)]], F);
  if (!(await next(900))) return false;
  await tell(`Its long side is ${a * k}. How many times as long is that? ${a * k} divided by ${a} is ${k}.`, [['is', put('LA', 1)], ['divided', put('eq', 1)], ['is', line('a')]], F);
  if (!(await next())) return false;
  await tell(`And the short side: ${b * k} divided by ${b} is ${k} again. All sides grow by the same number.`, [['again', line('b')]], F);
  if (!(await next())) return false;
  await tell(`That number is called the scale factor. Here it is ${k}.`, [['factor', line('n')], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! More than 1 makes it bigger, less than 1 makes it smaller.', true);
}
export async function areaStory({ a, b, k }: Grown, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Every side of this rectangle becomes ${k} times as long. Does its area become ${k} times as big too?`, [['rectangle', all(put('on', 1), put('la', 1))], ['becomes', all(put('grow', 1), put('LA', 1), line('s'))]], F);
  if (!(await next(900))) return false;
  await tell(`Let’s see how many small ones fit in the big one. ${k} next to each other, and ${k} on top of each other.`, [['fit', put('tiles', 1)], ['top', line('t')]], F);
  if (!(await next(900))) return false;
  await tell(`That is ${k} times ${k}, ${k * k} of them! So the area is ${k * k} times as big.`, [['is', put('eq', 1)], ['area', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`We can check it: ${a} times ${b} is ${a * b}, and ${a * k} times ${b * k} is ${a * b * k * k}.`, [['is', () => {}], ['is', line('c')]], F);
  if (!(await next(900))) return false;
  await say('Done! Lengths grow by the factor, the area grows by the factor times itself.', true);
}
export async function againStory({ m, s, z }: Again, { say, tell, put, next, line }: StoryKit): Told {
  const n = m / s, w = m / z;
  await tell(`In a drawing a wall is ${n} centimeters long, and 1 centimeter is ${s} meters. Now we want to draw it again, with 1 centimeter for ${z} meters.`, [['wall', put('r0', 1)], ['centimeters', all(put('cut', 1), line('o'))], ['again', line('w')]], F);
  if (!(await next())) return false;
  await tell(`First, how long is the real wall? ${n} times ${s} is ${m} meters.`, [['real', put('r1', 1)], ['is', () => {}], ['meters', all(put('eq', 1), line('r'))]], F);
  if (!(await next())) return false;
  await tell(`Then the new drawing: ${m} divided by ${z} is ${w}. So it is ${w} centimeters now.`, [['new', put('r2', 1)], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Always go through the real length. It does not change.', true);
}
export async function mapStory({ n, s, from, to }: Way, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`A map. From ${from} to ${to} it is ${n} inches on the paper.`, [['From', put('on', 1)], ['inches', all(put('len', 1), line('p'))]], F);
  if (!(await next())) return false;
  await tell(`At the bottom stands the scale: 1 inch is ${s} miles.`, [['scale', all(put('bar', 1), line('s'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s go along the way, one inch after another. Each one is ${s} miles more.`, [['along', put('step', 1)]], F);
  if (!(await next(900))) return false;
  await tell(`${n} times ${s} is ${n * s}. So it is ${n * s} miles from ${from} to ${to}.`, [['times', put('eq', 1)], ['is', all(put('all', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Measure it on the map, and take it times the scale.', true);
}
