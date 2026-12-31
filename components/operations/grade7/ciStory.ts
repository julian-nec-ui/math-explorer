// (it. 1219) Circles, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: ciGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import { all } from '../../explorer/wordCues';
import { PI, aroundOf, insideOf, n2, type Circle } from './ciGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const;
export async function partsStory({ r }: Circle, { say, tell, put, next, line }: StoryKit): Told {
  await tell('A circle begins with one point, the center. From there we go out, always the same distance. That distance is the radius, r.', [['radius', line('r')]], F);
  if (!(await next())) return false;
  await tell(`Here r is ${r}. Now turn it all the way around, like a compass. Its end draws the circle.`, [['turn', put('tr', 1)]], F);
  if (!(await next(1200))) return false;
  await tell('And if we go straight across, from side to side, through the center? That is the diameter, d.', [['across', all(put('di', 1), line('d'))]], F);
  if (!(await next())) return false;
  await tell(`It is two radii, one after the other. So d is 2 times ${r}, that is ${2 * r}.`, [['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`And the other way around: the radius is half of the diameter. ${2 * r} divided by 2 is ${r}.`, [['half', line('chk')]]);
  if (!(await next(900))) return false;
  await say('Done! The first question with every circle: do I know the radius, or the diameter?', true);
}
export async function piStory({ r }: Circle, { say, tell, put, next, line }: StoryKit): Told {
  const d = r;
  await tell(`Here is a wheel, ${num(d)} feet across. Its edge is wet with paint. How far does it go when it rolls around once?`, [['wheel', line('d')]], F);
  if (!(await next())) return false;
  await tell('Let’s roll it, and the paint stays on the ground. Now count how many diameters fit on that line.', [['roll', put('roll', 1)]], F);
  if (!(await next(2400))) return false;
  await tell('One, two, three, and a bit more. About 3.14 diameters.', [['three', line('fit')], ['3.14', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('Take a small coin or a big wheel, it is always the same number! It has its own name: pi. Its decimals never end, so we use 3.14.', [['always', line('any')]], F);
  if (!(await next(900))) return false;
  await say('Done! Pi tells how many times the diameter goes around the circle: a little more than 3.', true);
}
export async function edgeStory({ r: d }: Circle, { say, tell, put, next, line }: StoryKit): Told {
  const C = n2(aroundOf(d));
  await tell(`How far is it around this circle? The way around has a long name: circumference, C. We know the diameter: ${d}.`, [['circumference', line('q')]], F);
  if (!(await next())) return false;
  await tell('Let’s open the edge, like a string, until it lies straight.', [['open', put('t', 1)]], F);
  if (!(await next(1500))) return false;
  await tell('The diameter fits on it pi times: 3 times, and a bit.', [['fits', all(put('di', 1), line('rule'))]], F);
  if (!(await next())) return false;
  await tell(`So C is pi times d: 3.14 times ${d}. That is ${C}.`, [['times', put('eq', 1)], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`If we only know the radius, take it two times first: d is 2 times ${num(d / 2)}. So C is also 2 times pi times r.`, [['also', line('two')]]);
  if (!(await next(900))) return false;
  await say(`Done! ${C} is about ${n2(3 * d)}, that is 3 times ${d}, and a little more. That is a quick way to check.`, true);
}
export async function sliceStory({ r }: Circle, { say, tell, put, next, line }: StoryKit): Told {
  const b = n2(PI * r), A = n2(insideOf(r));
  await tell('How much is inside a circle? Little squares don’t fit in it well. But we can cut it, like a pizza, into slices.', [['cut', all(put('sl', 1), line('q'))]], F);
  if (!(await next())) return false;
  await tell('Stand the slices in a row, one up, one down. Nothing is lost: it is still all of the circle.', [['row', put('m', 1)]], F);
  if (!(await next(1700))) return false;
  await tell('It is a bit wavy. With thinner slices it is almost a rectangle!', [['thinner', put('n', 24)]], F);
  if (!(await next())) return false;
  await tell(`How high is it? As the radius, ${r}. And how long? Half of the edge is below, the other half is on top. Half of the edge is pi times r: ${b}.`, [['high', put('box', 1)], ['below', line('half')]], F);
  if (!(await next())) return false;
  await tell(`Long times high: pi times r, times r. So the area is pi times r squared: 3.14 times ${r} times ${r}, that is ${A}.`, [['squared', all(put('eq', 1), line('rule'))], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say(`Done! The area is a little more than 3 squares, each one ${r} by ${r}.`, true);
}
export async function backStory({ r }: Circle, { say, tell, put, next, line }: StoryKit): Told {
  const d = 2 * r, C = n2(aroundOf(d));
  await tell(`Now the other way around. A string goes once around a tree, and it is ${C} inches long. How thick is the tree?`, [['string', line('q')]], F);
  if (!(await next())) return false;
  await tell(`The string is pi times the diameter. So divide by pi: ${C} divided by 3.14 is ${d}. That is the diameter.`, [['divide', put('di', 1)], ['is', all(put('hid', 0), put('eq', 1), line('d'))]], F);
  if (!(await next(1000))) return false;
  await tell('Now bend the string back, and it is a circle again.', [['back', all(put('t', 0), put('di', 0))]], F);
  if (!(await next(1300))) return false;
  await tell(`The radius is half of the diameter. Half of ${d} is ${r}, so r is ${r}.`, [['is', () => {}], ['is', all(put('ra', 1), put('eq', 2), line('r'))]], F);
  if (!(await next())) return false;
  await tell(`And with the radius we also know what is inside: 3.14 times ${r} times ${r}, that is ${n2(insideOf(r))} square inches.`, [['inside', put('ar', 1)], ['is', all(put('eq', 3), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! From the way around to the diameter, to the radius, to the area: one step after another.', true);
}
export async function halfStory({ r }: Circle, { say, tell, put, next, line }: StoryKit): Told {
  const C = aroundOf(2 * r), A = insideOf(r), c = n2(C / 2), all2 = n2(C / 2 + 2 * r);
  await tell(`Cut a circle in half, like a window over a door. Its radius is ${r}. How far is it around, and how much is inside?`, [['half', all(put('q', 2), line('q'))]], F);
  if (!(await next())) return false;
  await tell(`The curve is half of the whole way around: ${n2(C)} divided by 2 is ${c}.`, [['curve', put('e', 1)], ['is', () => {}], ['is', all(put('eq', 1), line('c'))]], F);
  if (!(await next())) return false;
  await tell(`Are we done? No! We are not back yet. The straight side is missing: a whole diameter, ${2 * r}.`, [['straight', put('st', 1)], ['diameter', line('s')]], F);
  if (!(await next())) return false;
  await tell(`Together it is ${all2}.`, [['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Inside it is easier: half of the circle is half of the area. ${n2(A)} divided by 2 is ${n2(A / 2)}.`, [['Inside', put('ar', 1)], ['is', () => {}], ['is', () => {}], ['is', all(put('eq', 3), line('a'))]], F);
  if (!(await next(900))) return false;
  await say('Done! With a part of a circle, walk all the way around with your finger, and count the straight sides too.', true);
}
