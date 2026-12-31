// (it. 1220) Boxes, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: bxGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import { all } from '../../explorer/wordCues';
import { said, type Trio } from './bxGeo';

type Told = Promise<boolean | void>;
/** a tent: its floor `a` wide and `L` long, its triangles `k` high, their slanted sides `s` */
export type Tent = { a: number; k: number; s: number; L: number };
/** a pyramid on a square: `s` high along its slanted side */
export type Pyr = { a: number; s: number };
/** how high a tank is, for water `h` high */
export const topOf = (h: number): number => h + 2;
const F = { fig: true } as const;
export async function fillStory([l, w, h]: Trio, { say, tell, put, next, line }: StoryKit): Told {
  const B = l * w;
  await tell('How much fits into this box? Let’s fill it with little cubes, 1 inch on every side.', [['cubes', () => {}]], F);
  if (!(await next())) return false;
  await tell(`First a row along the side. The box is ${l} long, so ${l} cubes fit.`, [['row', put('row', 1)], ['cubes', line('l')]], F);
  if (!(await next())) return false;
  await tell(`Now more rows, until the bottom is full. It is ${w} wide: ${w} rows of ${l}, that is ${B} cubes in one layer.`, [['rows', put('lay', 1)], ['is', () => {}], ['is', all(put('eq', 1), line('w'))]], F);
  if (!(await next(900))) return false;
  await tell(`And layer upon layer, up to the top. The box is ${h} high, so there are ${h} layers.`, [['layer', () => {}], ['layer', put('all', 1)], ['high', line('h')]], F);
  if (!(await next(900))) return false;
  await tell(`${h} times ${B} is ${h * B}. So the volume is ${h * B} cubic inches.`, [['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('We didn’t have to count them one by one: how long, times how wide, times how high.', [['long', line('rule')]]);
  if (!(await next(900))) return false;
  await say('Done! The volume tells how many cubes fill the box.', true);
}
export async function halfStory([l, w, h]: Trio, { say, tell, put, next, line }: StoryKit): Told {
  const V = l * w * h, n = 8 * V;
  await tell(`This box is ${said(l)} long, ${said(w)} wide and ${said(h)} high. Let’s try whole cubes.`, [['try', all(put('row', 1), put('lay', 1), put('all', 1))]], F);
  if (!(await next(1300))) return false;
  await tell('There is a gap, and no more whole cubes fit in. So let’s take smaller ones, half as wide.', [['gap', line('no')], ['smaller', put('sm', 1)]], F);
  if (!(await next(1500))) return false;
  await tell(`Now it is full. ${2 * l} in a row, ${2 * w} rows, ${2 * h} layers: that is ${n} small cubes.`, [['full', () => {}], ['is', line('sm')]], F);
  if (!(await next())) return false;
  await tell('But how many small ones make one whole cube? 2 long, 2 wide and 2 high: 8 of them!', [['one', put('bl', 1)], ['8', line('bl')]], F);
  if (!(await next())) return false;
  await tell(`${n} divided by 8 is ${said(V)}. That is the volume.`, [['is', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`And the old rule works too: ${said(l)} times ${said(w)} times ${said(h)} is also ${said(V)}.`, [['times', all(put('eq', 2), line('rule'))]]);
  if (!(await next(900))) return false;
  await say('Done! With fractions we multiply just the same.', true);
}
export async function netStory([l, w, h]: Trio, { say, tell, put, next, line }: StoryKit): Told {
  const A = l * w, B = l * h, C = w * h;
  await tell('How much paper do we need to cover this box? We can’t see all of its faces. So let’s open it!', [['open', put('t', 1)]], F);
  if (!(await next(2400))) return false;
  await tell('That is its net: six rectangles. And the ones with the same color are the same size.', [['same', () => {}], ['size', put('ar', 1)]], F);
  if (!(await next())) return false;
  await tell(`The bottom and the top: ${l} times ${w}, two times. That is ${2 * A}.`, [['bottom', put('on', 1)], ['is', line('a')]], F);
  if (!(await next())) return false;
  await tell(`The front and the back: ${l} times ${h}, two times. That is ${2 * B}.`, [['front', put('on', 2)], ['is', line('f')]], F);
  if (!(await next())) return false;
  await tell(`Left and right: ${w} times ${h}, two times. That is ${2 * C}.`, [['Left', put('on', 3)], ['is', line('r')]], F);
  if (!(await next())) return false;
  await tell(`Now add them all: it is ${2 * (A + B + C)} square inches.`, [['all', all(put('on', 0), put('eq', 1))], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('This is called the surface area: all the faces together. Paper is flat, so we count squares, not cubes.', [['surface', line('u')]]);
  if (!(await next(900))) return false;
  await say('Done! Three different faces, and each of them twice.', true);
}
export async function tentStory({ a, k, s, L }: Tent, { say, tell, put, next, line }: StoryKit): Told {
  const T = a * k;
  await tell('This tent has a floor, two slanted sides, and a triangle at each end. How much cloth is that? Let’s open it.', [['open', put('t', 1)]], F);
  if (!(await next(2400))) return false;
  await tell('Two triangles and three rectangles. Let’s see how big they are.', [['big', put('ar', 1)]], F);
  if (!(await next())) return false;
  await tell(`A triangle is half of a rectangle: ${a} times ${k}, divided by 2, is ${num(T / 2)}. And there are two of them: ${T}.`, [['triangle', put('on', 1)], ['two', line('t')]], F);
  if (!(await next())) return false;
  await tell(`The floor is ${a} wide and ${L} long: ${a * L}.`, [['floor', put('on', 2)], ['long', line('f')]], F);
  if (!(await next())) return false;
  await tell(`The slanted sides are ${s} by ${L}, two times: ${2 * s * L}.`, [['slanted', put('on', 3)], ['times', line('r')]], F);
  if (!(await next())) return false;
  await tell(`All together that is ${T + a * L + 2 * s * L} square feet of cloth.`, [['All', all(put('on', 0), put('eq', 1))], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Open it, look at each face, and add them up.', true);
}
export async function pyrStory({ a, s }: Pyr, { say, tell, put, next, line }: StoryKit): Told {
  const T = (a * s) / 2;
  await tell('A pyramid stands on a square, and its sides are triangles. Let’s open it, like a flower.', [['open', put('t', 1)]], F);
  if (!(await next(2400))) return false;
  await tell(`In the middle is the square: ${a} times ${a}, that is ${a * a}.`, [['square', all(put('on', 1), put('ar', 1))], ['is', line('b')]], F);
  if (!(await next())) return false;
  await tell(`Now one triangle. It is ${a} long, and ${s} high along the dashed line. Half of ${a} times ${s} is ${num(T)}.`, [['triangle', put('on', 2)], ['Half', put('eq', 1)], ['is', line('t')]], F);
  if (!(await next())) return false;
  await tell(`There are four of them, all alike: 4 times ${num(T)} is ${num(4 * T)}.`, [['four', () => {}], ['is', line('f')]], F);
  if (!(await next())) return false;
  await tell(`With the square, it is ${num(a * a + 4 * T)} all together.`, [['square', put('on', 0)], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! The height of a triangle goes along the slanted side, not up through the middle of the pyramid.', true);
}
export async function highStory([l, w, h]: Trio, { say, tell, put, next, line }: StoryKit): Told {
  const B = l * w, V = B * h;
  await tell(`Here is an empty tank, ${l} feet long and ${w} feet wide. We pour ${V} cubic feet of water into it. How high does it go?`, [['pour', line('q')]], F);
  if (!(await next())) return false;
  await tell(`Look at the bottom: ${l} times ${w} is ${B}. So a layer 1 foot high takes ${B} cubic feet.`, [['bottom', put('bs', 1)], ['is', all(put('eq', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`Now pour it in. How many layers do ${V} cubic feet make? ${V} divided by ${B} is ${h}.`, [['pour', put('f', h / topOf(h))], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s check: ${l} times ${w} times ${h} is ${V} again. Good!`, [['is', line('chk')]]);
  if (!(await next(900))) return false;
  await say('Done! When you know the volume, divide by the sides that you know.', true);
}
