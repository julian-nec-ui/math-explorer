// (it. 1225) Coordinate Plane, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: nlGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';
import { ROMAN, quadOf, say as word, sayPt, type Pt } from './nlGeo';

type Told = Promise<boolean | void>;
/** a rectangle: its left, right, bottom and top */
export type Box = { l: number; r: number; b: number; t: number };
const F = { fig: true } as const, ORD = ['', 'one', 'two', 'three', 'four'];
export async function findStory([x, y]: Pt, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Two lines cross at zero: the x-axis goes along, the y-axis goes up. We look for the point ${sayPt([x, y])}. We begin in the middle, at the origin.`, [['begin', put('p', 1)], ['middle', line('o')]], F);
  if (!(await next())) return false;
  await tell(`The first number is x: ${word(x)}. So we go ${Math.abs(x)} to the ${x > 0 ? 'right' : 'left'}.`, [['go', all(put('wx', 1), put('eq', 1), line('x'))]], F);
  if (!(await next(900))) return false;
  await tell(`The second one is y: ${word(y)}. So we go ${Math.abs(y)} ${y > 0 ? 'up' : 'down'}.`, [['go', all(put('wy', 1), line('y'))]], F);
  if (!(await next(900))) return false;
  await tell(`Here is our point: ${sayPt([x, y])}.`, [['Here', all(put('lab', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('The order counts! First along, then up or down.', [['order', () => {}]]);
  if (!(await next(900))) return false;
  await say('Done! Like in a building: first walk to the elevator, then ride up or down.', true);
}
export async function quadStory(p: Pt, { say, tell, put, next, line }: StoryKit): Told {
  const n = quadOf(p), s = (v: number): string => (v < 0 ? 'a minus' : 'a plus');
  await tell('The two axes cut the plane into four parts. They are called quadrants.', [['four', put('q', 1)]], F);
  if (!(await next())) return false;
  await tell('We count them from the top right, then over the top to the left, and on around: one, two, three, four.', [['right', line('w')]], F);
  if (!(await next())) return false;
  await tell(`Where is the point ${sayPt(p)}? Its x has ${s(p[0])}, and its y has ${s(p[1])}.`, [['point', all(put('p', 1), put('lab', 1), put('q', 0), put('eq', 1))], ['y', line('s')]], F);
  if (!(await next())) return false;
  await tell(`So it is to the ${p[0] < 0 ? 'left' : 'right'}, and ${p[1] < 0 ? 'down' : 'up'}: that is quadrant ${ORD[n]}.`, [['quadrant', all(put('q1', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('And a point on an axis? There one of the numbers is zero, and it is in no quadrant at all.', [['zero', line('a')]]);
  if (!(await next(900))) return false;
  await say(`Done! The two signs tell you the quadrant. We write them with Roman numbers, ${ROMAN.slice(1).join(', ')}.`, true);
}
export async function mirrorStory([x, y]: Pt, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Here is the point ${sayPt([x, y])}. Let the x-axis be a mirror. Where is its image?`, [['point', all(put('p', 1), put('lab', 1))]], F);
  if (!(await next())) return false;
  await tell(`Straight across, and just as far on the other side: ${sayPt([x, -y])}. Only y has got the other sign.`, [['across', all(put('mx', 1), put('eq', 1))], ['Only', line('x')]], F);
  if (!(await next(700))) return false;
  await tell(`Now the y-axis is the mirror. The image goes to the left: ${sayPt([-x, y])}. This time only x has changed.`, [['goes', all(put('my', 1), put('eq', 2))], ['only', line('y')]], F);
  if (!(await next(700))) return false;
  await tell(`And over both of them, one after the other? Then both signs change: ${sayPt([-x, -y])}.`, [['both', all(put('mb', 1), put('eq', 3))], ['change', line('ans')]], F);
  if (!(await next(700))) return false;
  await tell('An image is always as far from the mirror as the point.', [['always', line('f')]]);
  if (!(await next(900))) return false;
  await say('Done! Over the x-axis y changes, over the y-axis x changes.', true);
}
export async function farStory({ a, b }: { a: Pt; b: Pt }, { say, tell, put, next, line }: StoryKit): Told {
  const n = Math.abs(a[0]), m = Math.abs(b[0]);
  await tell(`How far is it from ${sayPt(a)} to ${sayPt(b)}? Look: both have the same y, so they are in one row.`, [['from', all(put('p', 1), put('lab', 1))], ['row', line('y')]], F);
  if (!(await next())) return false;
  await tell(`From the first point to the y-axis it is ${n}. From the y-axis to the second one it is ${m}. Those are absolute values.`, [['first', put('d0', 1)], ['absolute', all(put('eq', 1), line('d'))]], F);
  if (!(await next())) return false;
  await tell(`They are on two sides of the axis. So put them together: ${n} plus ${m} is ${n + m}.`, [['together', all(put('d0', 0), put('d', 1))], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('If both were on the same side, we would take the smaller one away.', [['same', line('s')]]);
  if (!(await next(900))) return false;
  await say('Done! In a row look at x. In a column look at y.', true);
}
export async function boxStory({ l, r, b, t }: Box, { say, tell, put, next, line }: StoryKit): Told {
  const w = r - l, h = t - b;
  await tell('Here are four points. Let’s join them, one after the other. It is a rectangle!', [['points', all(put('n', 4), put('lab', 1))], ['join', put('side', 1)]], F);
  if (!(await next(900))) return false;
  await tell(`How long is it? From ${word(l)} to ${word(r)}, that is ${w}. And how high? From ${word(b)} to ${word(t)}, that is ${h}.`, [['is', () => {}], ['is', all(put('len', 1), line('w'))], ['is', all(put('eq', 1), line('h'))]], F);
  if (!(await next())) return false;
  await tell(`All the way around: ${w} plus ${h}, two times, is ${2 * (w + h)}.`, [['around', () => {}], ['is', all(put('eq', 2), line('p'))]], F);
  if (!(await next())) return false;
  await tell(`And inside? ${w} times ${h}: ${w * h} little squares.`, [['inside', put('ar', 1)], ['times', all(put('eq', 3), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! The coordinates tell you how long every side is, without a ruler.', true);
}
export async function lastStory({ l, r, b, t }: Box, { say, tell, put, next, line }: StoryKit): Told {
  await tell('These are three corners of a rectangle. Where is the last one?', [['corners', all(put('n', 3), put('lab', 1), put('side', 1))]], F);
  if (!(await next(700))) return false;
  await tell(`It is straight under the first corner, ${sayPt([l, t])}. So it has the same x: ${word(l)}.`, [['same', line('x')]], F);
  if (!(await next())) return false;
  await tell(`And it is in one row with this corner, ${sayPt([r, b])}. So it has the same y: ${word(b)}.`, [['same', all(line('y'), put('eq', 1))]], F);
  if (!(await next())) return false;
  await tell(`There it is: ${sayPt([l, b])}!`, [['is', all(put('n', 4), put('hide', 0), put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! One neighbor gives you x, the other one gives you y.', true);
}
