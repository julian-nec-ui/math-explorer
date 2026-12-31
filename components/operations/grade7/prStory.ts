// (it. 1221) Prisms, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: grade6/bxGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { num } from '../grade8/ivGeo';
import { all } from '../../explorer/wordCues';
import { topOf } from '../grade6/bxStory';

type Told = Promise<boolean | void>;
/** a prism: a right triangle `a` by `k` for its base, or a trapezoid (`a` and `b` long, `k` high); `h` high */
export type Prism = { a: number; b?: number; k: number; h: number };
/** a house: `a` wide, `w` deep, its walls `h` high, its roof `r` more */
export type House = { a: number; w: number; h: number; r: number };
const F = { fig: true } as const;
const area = (e: Prism): number => (e.b ? ((e.a + e.b) * e.k) / 2 : (e.a * e.k) / 2);
export async function baseStory(e: Prism, { say, tell, put, next, line }: StoryKit): Told {
  const B = area(e), kind = e.b ? 'trapezoid' : 'triangle';
  await tell(`This is a prism. It has two bases, just the same, and straight sides between them. Here the base is a ${kind}.`, [['bases', () => {}], ['base', line('k')]], F);
  if (!(await next())) return false;
  await tell('It is lying on its side. Let’s stand it up, so that the base is on the floor.', [['stand', put('lie', 0)]], F);
  if (!(await next(1300))) return false;
  await tell(e.b ? `How big is the base? ${e.a} and ${e.b} together, times ${e.k}, and half of that: ${num(B)}. We call it B, with a big letter.` : `How big is the base? ${e.a} times ${e.k}, and half of that: ${num(B)}. We call it B, with a big letter.`, [['base', put('bs', 1)], ['half', put('eq', 1)], ['B', line('b')]], F);
  if (!(await next())) return false;
  await tell(`One layer, 1 inch high, has ${num(B)} cubic inches. Now fill it up: it is ${e.h} high, so there are ${e.h} layers.`, [['fill', put('f', 1)], ['high', line('h')]], F);
  if (!(await next(900))) return false;
  await tell(`${num(B)} times ${e.h} is ${num(B * e.h)}. That is the volume.`, [['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('The base can be any shape you like. It is always the base times the height.', [['always', line('rule')]]);
  if (!(await next(900))) return false;
  await say('Done! First find the two faces that are the same: that is the base.', true);
}
export async function houseStory({ a, w, h, r }: House, { say, tell, put, next, line }: StoryKit): Told {
  const X = a * w * h, T = (a * r) / 2, Y = T * w;
  await tell('How much room is in this house? It is not one body that we know. But we can take it apart!', [['apart', put('ap', 1)]], F);
  if (!(await next(1200))) return false;
  await tell(`Below is a box: ${a} times ${w} times ${h}, that is ${X}.`, [['box', put('on', 1)], ['is', all(put('eq', 1), line('x'))]], F);
  if (!(await next())) return false;
  await tell(`The roof is a prism, lying on its side. Its base is the triangle in front: ${a} times ${r}, and half of that, ${num(T)}.`, [['roof', put('on', 2)], ['half', line('t')]], F);
  if (!(await next())) return false;
  await tell(`And its height goes from the front to the back: ${w}. So the roof has ${num(T)} times ${w}, that is ${num(Y)}.`, [['back', () => {}], ['is', all(put('eq', 2), line('y'))]], F);
  if (!(await next())) return false;
  await tell(`Now put them together again: ${X} plus ${num(Y)} is ${num(X + Y)} cubic feet.`, [['together', all(put('on', 0), put('ap', 0))], ['is', all(put('eq', 3), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Take a hard body apart, and it is only easy ones.', true);
}
export async function aroundStory(e: Prism, { say, tell, put, next, line }: StoryKit): Told {
  const W = e.b ? [e.a, e.k, e.b, Math.round(Math.hypot(e.a - e.b, e.k))] : [e.a, e.k, Math.round(Math.hypot(e.a, e.k))], P = W.reduce((x, y) => x + y, 0), B = area(e);
  await tell('How much paper covers this prism? Let’s unroll its sides, like the label on a can.', [['unroll', put('t', 1)]], F);
  if (!(await next(2300))) return false;
  await tell('Look: all the sides together are one long rectangle!', [['together', put('ar', 1)]], F);
  if (!(await next())) return false;
  await tell(`How long is it? As long as the way around the base: ${W.join(' plus ')}, that is ${P}. We call it P, the perimeter.`, [['around', () => {}], ['is', line('p')]], F);
  if (!(await next())) return false;
  await tell(`And it is as high as the prism, ${e.h}. So the sides have ${P} times ${e.h}, that is ${P * e.h}.`, [['times', put('eq', 1)], ['is', line('s')]], F);
  if (!(await next())) return false;
  await tell(`Now the two bases. Each has ${num(B)}, so together ${num(2 * B)}.`, [['bases', put('on', 1)], ['together', line('b')]], F);
  if (!(await next())) return false;
  await tell(`All of it is ${num(P * e.h + 2 * B)} square inches.`, [['All', put('on', 0)], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('So the surface area is P times h, and two times B. For every prism!', [['two', line('rule')]]);
  if (!(await next(900))) return false;
  await say('Done! You don’t need every face by itself: once around the base, times the height.', true);
}
export async function cutStory({ say, tell, put, next, line }: StoryKit): Told {
  await tell('Here are a prism and a pyramid. They stand on the same square. What do we see inside when we cut them?', [['prism', put('c', 0.4)]], F);
  if (!(await next())) return false;
  await tell('First flat, like a table top. Now lift the upper part off.', [['flat', all(put('pl', 1), put('eq', 1))], ['lift', put('up', 1)]], F);
  if (!(await next(1300))) return false;
  await tell('In the prism it is the same square as the base. It doesn’t matter how high we cut.', [['same', line('a')]], F);
  if (!(await next())) return false;
  await tell('In the pyramid it is a square too, but a smaller one. The higher we cut, the smaller it is.', [['smaller', line('b')], ['higher', put('c', 0.7)]], F);
  if (!(await next(900))) return false;
  await tell('Now upright, from the top straight down. Take the front part away.', [['upright', all(put('st', 1), put('up', 0), put('eq', 2))], ['front', put('up', 1)]], F);
  if (!(await next(1300))) return false;
  await tell('In the prism we see a rectangle. And in the pyramid, a triangle!', [['rectangle', line('c')], ['triangle', line('d')]], F);
  if (!(await next(900))) return false;
  await say('Done! The same body gives another shape when you cut it another way.', true);
}
export async function tallStory(e: Prism, { say, tell, put, next, line }: StoryKit): Told {
  const B = area(e), V = B * e.h;
  await tell(`This glass is a prism. We pour ${num(V)} cubic inches of water into it. How high does it go?`, [['pour', line('q')]], F);
  if (!(await next())) return false;
  await tell(`First the base: ${e.b ? `${e.a} and ${e.b} together, times ${e.k}` : `${e.a} times ${e.k}`}, and half of that. B is ${num(B)}.`, [['base', put('bs', 1)], ['is', all(put('eq', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`The volume is the base times the height. So the height is the volume divided by the base. Let’s pour: ${num(V)} divided by ${num(B)} is ${e.h}.`, [['pour', put('f', e.h / topOf(e.h))], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s check: ${num(B)} times ${e.h} is ${num(V)}. Good!`, [['is', line('chk')]]);
  if (!(await next(900))) return false;
  await say('Done! Times when you look for the volume, divided when you go back.', true);
}
