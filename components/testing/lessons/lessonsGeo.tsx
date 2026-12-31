"use client";

// (it. 1145) the lessons of Flat Shapes (grade 6) and Sine & Cosine (grade 11). Each: Learn (the boards' own pictures, growing as the voice reads, the working
// under them), then Show me and Try it with the questions of geoModel (`g8`: the same machinery); new numbers every time
import { type LessonDef } from './lessonExamples';
import { freshRng } from '../model/probModel';
import { ShPic, WvPic } from '../model/geoModel';
import { f2, makeSh, shText } from '../../operations/grade6/shGeo';
import { LONG, makeWv, n2, wvAt, wvEq } from '../../operations/grade11/waveGeo';

const N = ({ s }: { s: string }) => <span className="whitespace-nowrap">{s}</span>;
const WAY = ['x1', 'x2', 'x3', 'x4'];

// ════════════════════ Flat Shapes ════════════════════
export const SH_LESSONS: LessonDef[] = [
  { id: 'sh1', examples: [], g8: ['around'], plv: 0, part: 'basic', title: 'Around a shape', sub: 'Add all its sides', pages: () => {
    const g = freshRng(), e = makeSh(g, 0, 0), t = makeSh(g, 2, 0), E = shText(e), T = shText(t), { a, b } = e.v;
    return [
      { text: <>How far do you walk if you go all the way around a shape? That is its <b>perimeter</b>. Start at a corner, and stop when you are back.</>, pic: <ShPic e={e} keys={['t']} open /> },
      { text: <>Add all its sides. A rectangle has two long ones and two short ones: {a} + {b} + {a} + {b} = {2 * (a + b)}.</>, pic: <ShPic e={e} q />, work: [{ l: <N s={`${a} + ${b} + ${a} + ${b}`} />, at: 'Add' }, { l: <N s={E.round} />, big: true, at: 'two' }] },
      { text: <>A triangle has only three: {t.v.a}, {t.v.b} and {t.v.c}. Together, {t.v.a + t.v.b + t.v.c}.</>, pic: <ShPic e={t} keys={['t']} open />, work: [{ l: <N s={T.round} />, big: true, at: 'Together' }] },
    ];
  } },
  { id: 'sh2', examples: [], g8: ['rect', 'side'], plv: 0, part: 'basic', title: 'Inside a rectangle', sub: 'Rows of little squares', pages: () => {
    const g = freshRng(), e = makeSh(g, 0, 0), { a, b } = e.v, s = { k: 0, v: { a: b, b }, d: 0 };
    return [
      { text: <>How much is inside a shape? Fill it with little squares, all the same, and count them. That is its <b>area</b>.</>, pic: <ShPic e={e} keys={['q']} open /> },
      { text: <>No need to count one by one: there are {b} rows, with {a} in each. {a} times {b} is {a * b}.</>, pic: <ShPic e={e} keys={[]} done={['q']} />, work: [{ l: <N s="Area = a · b" />, at: 'rows' }, { l: <N s={`${a} · ${b} = ${a * b}`} />, big: true, at: 'times' }] },
      { text: <>A square has all its sides the same: {b} rows of {b}. So {b} times {b}, that is {b} squared.</>, pic: <ShPic e={s} keys={['q']} open />, work: [{ l: <N s={`${b} · ${b} = ${b}² = ${b * b}`} />, big: true, at: 'squared' }] },
      { text: <>Backwards: if the area is {a * b} and one side is {a}, the other side is {a * b} divided by {a}, that is {b}.</>, pic: <ShPic e={e} keys={[]} done={['q']} />, work: [{ l: <N s={`${a} · ? = ${a * b}`} />, at: 'Backwards' }, { l: <N s={`${a * b} ÷ ${a} = ${b}`} />, big: true, at: 'divided' }] },
    ];
  } },
  { id: 'sh3', examples: [], g8: ['para'], plv: 1, part: 'basic', title: 'The parallelogram', sub: 'Move a corner: a rectangle', pages: () => {
    const g = freshRng(), e = makeSh(g, 1, 0), { a, b, h } = e.v;
    return [
      { text: <>A parallelogram leans to one side. a is its base, and h goes straight up: that is its <b>height</b>.</>, pic: <ShPic e={e} q /> },
      { text: <>Cut off the corner at the left, and put it at the right. Nothing is lost, and now it is a rectangle: {a} long and {h} high.</>, pic: <ShPic e={e} keys={['m']} open />, work: [{ l: <N s="Area = a · h" />, big: true, at: 'rectangle' }] },
      { text: <>So its area is {a} times {h}, that is {a * h}.</>, pic: <ShPic e={e} keys={['q']} done={['m']} open />, work: [{ l: <N s={`${a} · ${h} = ${a * h}`} />, big: true, at: 'times' }] },
      { text: <>Careful: not the slanted side! b is {b}, but the rectangle is only {h} high. The slanted side is only for going around.</>, pic: <ShPic e={e} q />, work: [{ l: <N s={`not ${a} · ${b}`} />, at: 'slanted' }, { l: <N s={`${a} · ${h} = ${a * h}`} />, big: true, at: 'high' }] },
    ];
  } },
  { id: 'sh4', examples: [], g8: ['tri', 'twin'], plv: 1, part: 'basic', title: 'The triangle', sub: 'Half of what it makes with its twin', pages: () => {
    const g = freshRng(), e = makeSh(g, 2, 0), { c, h } = e.v;
    return [
      { text: <>c is the base of the triangle, and h goes straight up from it to the top corner.</>, pic: <ShPic e={e} q /> },
      { text: <>Make a <b>twin</b>, turn it upside down, and put it beside. Together they are a shape {c} long and {h} high: {c * h} little squares.</>, pic: <ShPic e={e} keys={['m']} open />, work: [{ l: <N s={`both: ${c} · ${h} = ${c * h}`} />, at: 'Together' }] },
      { text: <>The triangle is half of it. So divide by 2: {c * h} ÷ 2 = {(c * h) / 2}.</>, pic: <ShPic e={e} keys={['q']} done={['m']} open />, work: [{ l: <N s="Area = c · h ÷ 2" />, at: 'half' }, { l: <N s={`${c} · ${h} ÷ 2 = ${(c * h) / 2}`} />, big: true, at: 'divide' }] },
    ];
  } },
  { id: 'sh5', examples: [], g8: ['trap', 'twin'], plv: 2, part: 'advanced', title: 'The trapezoid', sub: 'Two bases, and a twin', pages: () => {
    const g = freshRng(), e = makeSh(g, 3, 0), { B, b, h } = e.v;
    return [
      { text: <>A trapezoid has two parallel sides, its bases: the long one, B, and the short one, b. h goes straight up between them.</>, pic: <ShPic e={e} q /> },
      { text: <>Its twin, upside down beside it: along the bottom there is now one long base and one short base. {B} + {b} = {B + b}.</>, pic: <ShPic e={e} keys={['m']} open />, work: [{ l: <N s={`both: (${B} + ${b}) · ${h} = ${(B + b) * h}`} />, at: 'along' }] },
      { text: <>One of them is half: {(B + b) * h} divided by 2 is {((B + b) * h) / 2}.</>, pic: <ShPic e={e} keys={['q']} done={['m']} open />, work: [{ l: <N s="Area = (B + b) · h ÷ 2" />, at: 'half' }, { l: <N s={`${(B + b) * h} ÷ 2 = ${((B + b) * h) / 2}`} />, big: true, at: 'divided' }] },
    ];
  } },
  { id: 'sh6', examples: [], g8: ['circ', 'disc'], plv: 1, part: 'advanced', title: 'The circle', sub: 'An extra: step by step in grade 7', pages: () => {
    const g = freshRng(), e = makeSh(g, 4, 0), r = e.v.r;
    return [
      { text: <>This one is an <b>extra</b>: in grade 7 we take circles step by step. r goes from the center to the edge: the <b>radius</b>. Every point of the circle is just as far from the center.</>, pic: <ShPic e={e} q /> },
      { text: <>All the way around it is a little more than 6 times r: 2 times pi times r. Pi is about 3.14. For r = {r}, that is about {f2(6.28 * r)}.</>, pic: <ShPic e={e} keys={['t']} open />, work: [{ l: <N s="Around = 2 · π · r" />, at: 'pi' }, { l: <N s={`2 · 3.14 · ${r} ≈ ${f2(6.28 * r)}`} />, big: true, at: 'about' }] },
      { text: <>Inside: cut it in slices, like a pizza, and stand them in a row, one up, one down. It is almost a rectangle: half the way around long, and r high.</>, pic: <ShPic e={e} keys={['m']} open />, work: [{ l: <N s={`${f2(3.14 * r)} · ${r}`} />, at: 'long' }] },
      { text: <>Half the way around is pi times r. Times r again: pi times r squared. For r = {r}, about {f2(3.14 * r * r)}.</>, pic: <ShPic e={e} keys={[]} done={['m']} />, work: [{ l: <N s="Area = π · r²" />, at: 'squared' }, { l: <N s={`3.14 · ${r}² ≈ ${f2(3.14 * r * r)}`} />, big: true, at: 'about' }] },
    ];
  } },
];

// ════════════════════ Sine & Cosine ════════════════════
export const WV_LESSONS: LessonDef[] = [
  { id: 'wv1', examples: [], g8: ['which', 'value'], plv: 0, part: 'basic', title: 'Around the circle', sub: 'A height that makes a wave', pages: () => {
    const e = { k: 0, A: 1, w: 1, up: 0, cos: false }, c = { ...e, k: 1, cos: true };
    return [
      { text: <>A point goes around a circle with the radius 1. We write down how high it is. A quarter of the way, it is at the top: 1.</>, pic: <WvPic e={e} keys={['x1']} open />, work: [{ l: <N s="sin 0 = 0" />, at: 'write' }, { l: <N s="sin π/2 = 1" />, at: 'top' }] },
      { text: <>Half way it is back in the middle, 0. Then at the bottom, −1. Then it is home again. Its height makes a wave: the <b>sine</b>.</>, pic: <WvPic e={e} keys={['x2', 'x3', 'x4']} done={['x1']} open />, work: [{ l: <N s="sin π = 0" />, at: 'middle' }, { l: <N s="sin 3π/2 = −1" />, at: 'bottom' }, { l: <N s="y = sin x" />, big: true, at: 'sine' }] },
      { text: <>All the way around is 2π, about 6.28: that is how long a circle of radius 1 is. So we count x in parts of π.</>, pic: <WvPic e={e} keys={['w']} done={WAY} open />, work: [{ l: <N s="2π ≈ 6.28" />, big: true, at: 'about' }] },
      { text: <>If the point starts from the top, we get the same wave, only it begins at 1. That is the <b>cosine</b>.</>, pic: <WvPic e={c} keys={WAY} open />, work: [{ l: <N s="cos 0 = 1" />, at: 'begins' }, { l: <N s="y = cos x" />, big: true, at: 'cosine' }] },
    ];
  } },
  { id: 'wv2', examples: [], g8: ['high', 'low'], plv: 1, part: 'basic', title: 'How high', sub: 'The number in front', pages: () => {
    const g = freshRng(), e = { k: 0, A: g.int(2, 3), w: 1, up: 0, cos: false }, c = { ...e, k: 1, cos: true, A: e.A === 2 ? 3 : 2 };
    return [
      { text: <>Put a {e.A} in front of the sine. Every height becomes {e.A} times as big.</>, pic: <WvPic e={e} keys={WAY} open />, work: [{ l: <N s={wvEq(e)} />, big: true, at: 'front' }] },
      { text: <>So it goes {e.A} up and {e.A} down. This height is called the <b>amplitude</b>.</>, pic: <WvPic e={e} keys={['h']} done={WAY} open />, work: [{ l: <N s={`highest ${e.A}, lowest −${e.A}`} />, big: true, at: 'down' }] },
      { text: <>The cosine is the same: {wvEq(c)} starts from its top, {c.A}, and goes down to −{c.A}.</>, pic: <WvPic e={c} keys={['h']} done={WAY} open />, work: [{ l: <N s={`x = 0:  y = ${c.A}`} />, at: 'starts' }, { l: <N s={wvEq(c)} />, big: true, at: 'goes' }] },
    ];
  } },
  { id: 'wv3', examples: [], g8: ['many', 'long'], plv: 1, part: 'basic', title: 'How long, how many', sub: 'The number beside x', pages: () => {
    const e = { k: 2, A: 1, w: 2, up: 0, cos: false }, t = { ...e, w: 3 };
    return [
      { text: <>One whole wave of sin x is 2π long. Now put a 2 beside x: the point goes around twice as fast.</>, pic: <WvPic e={e} keys={WAY} open />, work: [{ l: <N s="y = sin 2x" />, big: true, at: 'beside' }] },
      { text: <>There are 2 waves where there was one. So each of them is half as long: 2π ÷ 2 = π.</>, pic: <WvPic e={e} keys={['w']} done={WAY} open />, work: [{ l: <N s={`2π ÷ 2 = ${LONG(2)}`} />, big: true, at: 'half' }] },
      { text: <>With a 3 there are 3 waves, and one of them is 2π/3 long. How long one wave is, we call the <b>period</b>.</>, pic: <WvPic e={t} keys={['w']} done={WAY} open />, work: [{ l: <N s={`2π ÷ 3 = ${LONG(3)}`} />, big: true, at: 'long' }] },
    ];
  } },
  { id: 'wv4', examples: [], g8: ['mid', 'low'], plv: 2, part: 'advanced', title: 'Moved up', sub: 'The number at the end', pages: () => {
    const g = freshRng(), e = { ...makeWv(g, 3), cos: false };
    return [
      { text: <>Add {e.up} at the end, and every point goes up by {e.up}. The whole wave is lifted, it does not change its shape.</>, pic: <WvPic e={e} keys={WAY} open />, work: [{ l: <N s={wvEq(e)} />, big: true, at: 'end' }] },
      { text: <>Its middle is at {e.up} now. From there it goes {e.A} up, to {e.up + e.A}, and {e.A} down, to {n2(e.up - e.A)}.</>, pic: <WvPic e={e} keys={['h']} done={WAY} open />, work: [{ l: <N s={`${e.up} + ${e.A} = ${e.up + e.A}`} />, at: 'up,' }, { l: <N s={`${e.up} − ${e.A} = ${n2(e.up - e.A)}`} />, big: true, at: 'down,' }] },
    ];
  } },
  { id: 'wv5', examples: [], g8: ['eq'], plv: 2, part: 'advanced', title: 'Read a wave', sub: 'From the picture to its equation', pages: () => {
    const g = freshRng(), e = { k: 2, A: 2, w: g.int(2, 3), up: 0, cos: g.int(0, 1) === 1 };
    return [
      { text: <>First look at x = 0. It starts {e.cos ? 'from its top: it is a cosine' : 'from its middle, going up: it is a sine'}.</>, pic: <WvPic e={e} at={0} />, work: [{ l: <N s={`x = 0:  y = ${n2(wvAt(e, 0))}`} />, at: 'look' }] },
      { text: <>Then how high it goes: {e.A} up and {e.A} down. That is the number in front.</>, pic: <WvPic e={e} keys={['h']} done={WAY} open />, work: [{ l: <N s={`in front: ${e.A}`} />, at: 'front' }] },
      { text: <>Then count the waves from 0 to 2π: {e.w}. That is the number beside x. So it is {wvEq(e)}.</>, pic: <WvPic e={e} keys={['w']} done={[...WAY, 'h']} open />, work: [{ l: <N s={`beside x: ${e.w}`} />, at: 'beside' }, { l: <N s={wvEq(e)} />, big: true, at: 'So' }] },
    ];
  } },
];
