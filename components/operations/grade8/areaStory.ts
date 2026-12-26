// (it. 1027) Areas of solids, Explain to Me: what is said and what happens at each word (wordCues). The solid first, its lines
// drawn as they are named; its slanted height by Pythagoras where it has one (that triangle taken out, as in Volume); then
// it is opened flat, and every piece of the net is measured, its line of working under the figure in the piece's colour
import type { Cue } from '../../explorer/wordCues';
import { type VolT, pn } from './volGeo';
import { areaOf, slantOf, type AreaEx } from './areaLines';

export type StoryKit = {
  say: (text: string, last?: boolean) => Promise<void>;
  tell: (text: string, cues: Cue[], o?: { fig?: boolean; first?: () => void }) => Promise<void>;
  // a line: its start at a word, drawn from another, its end at a third
  draw: (k: string, a: string, b: string, c: string) => Cue[];
  // a part moved / a word shown, in ms
  dr: (k: string, ms?: number) => () => void;
  tri: (k: string, text: string) => Promise<boolean>;
  next: (ms?: number) => Promise<boolean>;
  // the working written as far as this line
  line: (id: string) => () => void;
  root: (n: number) => string; pi: (n: number) => string;
};
const all = (...f: (() => void)[]) => () => f.forEach(x => x());

export async function areaStory(t: VolT, e: AreaEx, k: StoryKit): Promise<void> {
  const { say, tell, draw, dr, next, line } = k, { r, h, a } = e, A = areaOf(t, e);
  if (t === 0) {
    await say('It is like a can. Its area tells how much tin it takes to make it.');
    if (!(await next())) return;
    await tell(`From the centre of the top circle, straight down to the centre of the bottom one: that is its height, h = ${h}.`, draw('h', 'centre', 'straight', 'centre'), { fig: true });
    if (!(await next())) return;
    await tell(`From the centre of the circle, out to its edge: that is its radius, r = ${r}.`, draw('r', 'centre', 'out', 'edge'), { fig: true });
    if (!(await next(900))) return;
    await tell('Now let us open it. The two circles fold away, and the side unrolls until it lies flat.', [['circles', dr('lid', 1800)], ['unrolls', dr('roll', 2600)]], { fig: true });
    if (!(await next(900))) return;
    await tell(`The side is a rectangle. Its width was wrapped around the circle: 2 · π · r = 2 · π · ${r} = ${pn(2 * r)}.`, [['width', dr('w', 1300)], ['circle', line('edge')]]);
    if (!(await next())) return;
    await tell(`Its height is h = ${h}. So the side covers 2πr · h = ${pn(2 * r)} · ${h} = ${pn(A.side)}.`, [['height', dr('h2', 900)], ['covers', all(dr('side', 500), line('side'))]]);
    if (!(await next())) return;
    await tell(`Each circle covers π · r² = π · ${r}² = ${pn(r * r)}. The two together: 2 · ${pn(r * r)} = ${pn(A.base)}.`, [['circle', dr('base', 600)], ['together', line('base')]]);
    if (!(await next())) return;
    await tell(`Add them up. A = ${pn(A.side)} + ${pn(A.base)} = ${pn(A.all)}. ${k.pi(A.all)}`, [['Add', line('A')], ['A', line('so')]]);
    if (!(await next(900))) return;
    await say('Done! The area of a cylinder: its side, 2πr · h, and its two circles, 2πr².', true);
  } else if (t === 1) {
    const s = slantOf(h, r);
    await say('It is like a party hat with a lid. How much paper does it take?');
    if (!(await next())) return;
    await tell(`From the point at the top, straight down to the centre of the base: that is its height, h = ${h}.`, draw('h', 'point', 'straight', 'centre'), { fig: true });
    if (!(await next())) return;
    await tell(`From the centre of the base, out to its edge: that is its radius, r = ${r}.`, draw('r', 'centre', 'out', 'edge'), { fig: true });
    if (!(await next())) return;
    await tell('From the tip, slanting down to the edge of the base: that is the slanted height s. The lines h, r and s make a right triangle.', draw('D', 'tip', 'slanting', 'edge'), { fig: true });
    if (!(await next())) return;
    if (!(await k.tri('D', `Take that triangle out. Pythagoras: s squared = h squared + r squared = ${h * h} + ${r * r} = ${h * h + r * r}. So s is ${k.root(h * h + r * r)}.`))) return;
    await tell('Now let us open it. The circle folds away, and the side rolls out flat: a slice of a bigger circle.', [['circle', dr('lid', 1500)], ['rolls', dr('roll', 2600)]], { fig: true });
    if (!(await next(900))) return;
    await tell(`Its straight edge is s = ${s}. Its round edge went all around the base: 2 · π · r = 2 · π · ${r} = ${pn(2 * r)}.`, [['straight', dr('h2', 900)], ['round', dr('w', 1300)]]);
    if (!(await next())) return;
    await tell(`This slice covers π · r · s = π · ${r} · ${s} = ${pn(A.side)}.`, [['covers', all(dr('side', 500), line('side'))]]);
    if (!(await next())) return;
    await tell(`The base is a circle: π · r² = π · ${r}² = ${pn(A.base)}.`, [['circle', all(dr('base', 600), line('base'))]]);
    if (!(await next())) return;
    await tell(`Add them up. A = ${pn(A.side)} + ${pn(A.base)} = ${pn(A.all)}. ${k.pi(A.all)}`, [['Add', line('A')], ['A', line('so')]]);
    if (!(await next(900))) return;
    await say('Done! The area of a cone: its side, π · r · s, and its circle, πr².', true);
  } else if (t === 2) {
    await say('How much leather does it take to cover a ball?');
    if (!(await next())) return;
    await tell(`From the centre, out to any point on it, the distance is the same: that is its radius, r = ${r}.`, draw('r', 'centre', 'out', 'point'), { fig: true });
    if (!(await next(900))) return;
    await tell('Archimedes found something beautiful. The skin of a ball covers exactly four of its own circles: one, two, three, four.', [['one', dr('d0', 1100)], ['two', dr('d1', 1100)], ['three', dr('d2', 1100)], ['four', dr('d3', 1100)]], { fig: true });
    if (!(await next(900))) return;
    await tell(`One circle covers π · r² = π · ${r}² = ${pn(r * r)}.`, [['circle', all(dr('base', 600), line('base'))]]);
    if (!(await next())) return;
    await tell(`Four of them: A = 4 · π · r² = 4 · ${pn(r * r)} = ${pn(A.all)}. ${k.pi(A.all)}`, [['Four', line('A')], ['A', line('so')]]);
    if (!(await next(900))) return;
    await say('Done! The area of a ball is four of its circles: 4πr².', true);
  } else if (t === 3) {
    await tell(`From one corner straight to the next: that is an edge, a = ${a}. All the edges are the same.`, draw('a', 'corner', 'straight', 'next'), { fig: true });
    if (!(await next(900))) return;
    await tell('Let us open it like a box. The top and the bottom fold away, then the sides swing out until it all lies flat.', [['top', dr('lid', 1700)], ['sides', dr('roll', 2600)]], { fig: true });
    if (!(await next(900))) return;
    await tell(`Look at one square. It covers a · a = ${a} · ${a} = ${a * a}.`, [['one', dr('one', 600)], ['covers', all(dr('w', 700), line('base'))], ['=', dr('h2', 700)]]);
    if (!(await next())) return;
    await tell(`There are six of them, all equal. So A = 6 · a² = 6 · ${a * a} = ${A.all}.`, [['six', dr('side', 700)], ['So', line('A')], ['6', line('so')]]);
    if (!(await next(900))) return;
    await say('Done! The area of a cube: six equal squares, 6 · a².', true);
  } else {
    const s = slantOf(h, a / 2);
    await tell(`Its base is a square, each side a = ${a}. Four equal triangles meet at the top.`, [['side', dr('a', 700)]], { fig: true });
    if (!(await next())) return;
    await tell(`From the top, straight down to the middle of the base: that is its height, h = ${h}.`, draw('h', 'top', 'straight', 'middle'), { fig: true });
    if (!(await next())) return;
    await tell(`From the middle of the base, straight to the middle of a side: half of a, that is ${a} / 2 = ${a / 2}.`, [...draw('r', 'middle', 'straight', 'side'), ['half', line('half')]], { fig: true });
    if (!(await next())) return;
    await tell('From the top, down the middle of a triangle to its side: that is the slanted height s. It closes a right triangle.', draw('s', 'top', 'down', 'side'), { fig: true });
    if (!(await next())) return;
    if (!(await k.tri('s', `Take that triangle out. Pythagoras: s squared = ${h} squared + ${a / 2} squared = ${h * h} + ${(a * a) / 4} = ${h * h + (a * a) / 4}. So s is ${k.root(h * h + (a * a) / 4)}.`))) return;
    await tell('Now tip the four triangles out, all at once, until they lie flat around the base.', [['tip', all(dr('lid', 2800), dr('roll', 2800))]], { fig: true });
    if (!(await next(900))) return;
    await tell(`One triangle: its side a times s, over 2. That is ${a} · ${s} / 2 = ${(a * s) / 2}.`, [['One', dr('one', 500)], ['side', dr('w', 700)], ['s', dr('h2', 700)], ['That', line('one')]]);
    if (!(await next())) return;
    await tell(`Four of them cover 4 · ${(a * s) / 2} = ${A.side}.`, [['Four', all(dr('side', 600), line('side'))]]);
    if (!(await next())) return;
    await tell(`The base is a square: a² = ${a} · ${a} = ${A.base}.`, [['square', all(dr('base', 600), line('base'))]]);
    if (!(await next())) return;
    await tell(`Add them up. A = ${A.side} + ${A.base} = ${A.all}.`, [['Add', line('A')], ['A', line('so')]]);
    if (!(await next(900))) return;
    await say('Done! The area of a pyramid: its four triangles, and its base.', true);
  }
}
