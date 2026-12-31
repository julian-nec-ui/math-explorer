"use client";

// (it. 1225) Coordinate Plane, grade 6 (6.NS.6, 6.NS.8, 6.G.3): two numbers for a point, the four quadrants, mirror images, how far apart, a rectangle, the missing corner.
// The point can be moved with a finger. The board: grade8/eqBoard.tsx; the pictures: nlGeo.tsx (the same as Number Line)
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, type EqCase, type EqLook } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made, same } from './NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, PL_C, PlaneFig, ROMAN, Z_C, dec, mk, quadOf, type PlaneLook, type Pt } from './nlGeo';
import { boxStory, farStory, findStory, lastStory, mirrorStory, quadStory, type Box } from './plStory';

const mem = shellMem(), WHITE = '#e2e8f0', at = (s: EqLook, p: Pt): Pt => [s.x ?? p[0], s.y ?? p[1]];
/** (3, −2) with each number in the colour of its side */
export const pm = ([x, y]: Pt): string => `(${mk(x)}, ${mk(y)})`;
export const wayX = (x: number): string => (x ? `${Math.abs(x)} to the ${x > 0 ? 'right' : 'left'}` : 'stay in the middle'), wayY = (y: number): string => (y ? `${Math.abs(y)} ${y > 0 ? 'up' : 'down'}` : 'stay on the axis');
const HINT = 'Move the point with your finger, or tap anywhere.';
/** the two halves of a move: the picture goes along, its two numbers stay up to date */
const drag = (set: ((s: EqLook) => void) | undefined, more: EqLook) => (set ? ([x, y]: Pt) => set({ ...more, x, y }) : undefined);

function findCase(p: Pt, name: string, c: string): EqCase {
  return made(name, c, [pm(p), `${mk(p[0])}: ${wayX(p[0])}`, `${pm(p)}: ${wayX(p[0]).replace('to the ', '')}, ${wayY(p[1])}`], (s, q, set) => <PlaneFig e={{ pts: [p] }} s={s as PlaneLook} onPoint={drag(set, { p: 1, wx: 1, wy: 1, lab: 1 })} {...q} />, { story: k => findStory(p, k), from: { wx: 0, wy: 0 },
    lines: [{ head: name, c, l: 'two numbers for every point' }, { id: 'o', k: 'we begin', kc: Z_C, l: 'in the middle: the origin, (0, 0)' }, { id: 'x', k: 'the first, x', kc: p[0] < 0 ? LO_C : HI_C, l: wayX(p[0]) }, { id: 'y', k: 'the second, y', kc: p[1] < 0 ? LO_C : HI_C, l: wayY(p[1]) }, big('the point', pm(p))],
    steps: [{ s: { p: 1, wx: 0, wy: 0 }, at: 0, key: 'Go along first', icon: 'next', c: EQ_X, note: 'We begin in the middle, where the axes cross.' }, { s: { p: 1, wx: 1, wy: 0 }, at: 1, key: p[1] < 0 ? 'Then down' : 'Then up', icon: 'move', c: EQ_OK, note: 'The first number: left or right.' }, again({ p: 1, wx: 1, wy: 1, lab: 1 }, 2, HINT)],
    free: { said: s => E(pm(at(s, p))), note: s => `${wayX(at(s, p)[0])}, ${wayY(at(s, p)[1])}.` } });
}
const signs = ([x, y]: Pt): string => `${x < 0 ? '[−]' : '<+>'}, ${y < 0 ? '[−]' : '<+>'}`;
function quadCase(p: Pt, name: string, c: string): EqCase {
  const n = quadOf(p);
  return made(name, c, ['four quadrants', `${pm(p)}: ?`, `${pm(p)}: quadrant ^${ROMAN[n]}^`], (s, q, set) => <PlaneFig e={{ pts: [p] }} s={s as PlaneLook} onPoint={drag(set, { p: 1, lab: 1, q: 0, q1: 1 })} {...q} />, { story: k => quadStory(p, k),
    lines: [{ head: name, c, l: 'the axes cut the plane into four' }, { id: 'w', k: 'we count', kc: WHITE, l: 'from the top right, over the top' }, { id: 's', k: 'the signs', kc: Z_C, l: E(`${pm(p)} has (${signs(p)})`) }, big('so it is in', `quadrant ${ROMAN[n]}`), { id: 'a', k: 'on an axis', kc: WHITE, l: 'a point is in none of them' }],
    steps: [{ s: {}, at: 0, key: 'Show the quadrants', icon: 'net', c: EQ_X, note: 'Two axes, four parts.' }, { s: { q: 1 }, at: 1, key: 'Where is the point?', icon: 'eye', c: EQ_OK, note: 'Each has its own signs: first x, then y.' }, again({ p: 1, lab: 1, q1: 1 }, 2, HINT)],
    free: { said: s => { const z = at(s, p), k = quadOf(z); return E(k ? `${pm(z)}: quadrant ^${ROMAN[k]}^` : `${pm(z)}: ${z[0] || z[1] ? `on the ${z[1] ? 'y' : 'x'}-axis` : 'the origin'}`); }, note: s => (quadOf(at(s, p)) ? 'Look at the two signs.' : 'One of its numbers is zero: it is in no quadrant.') } });
}
function mirrorCase(p: Pt, name: string, c: string): EqCase {
  const [x, y] = p;
  return made(name, c, [pm(p), `${pm(p)} → ${pm([x, -y])}`, `${pm(p)} → ${pm([-x, y])}`, `${pm(p)} → ${pm([-x, -y])}`], (s, q, set) => <PlaneFig e={{ pts: [p] }} s={s as PlaneLook} onPoint={drag(set, { p: 1, lab: 1, mx: 1, my: 1, mb: 1 })} {...q} />, { story: k => mirrorStory(p, k),
    lines: [{ head: name, c, l: 'the axis is the mirror' }, { id: 'x', k: 'over the x-axis', kc: D_C, l: E(`y changes: ${pm([x, -y])}`) }, { id: 'y', k: 'over the y-axis', kc: D_C, l: E(`x changes: ${pm([-x, y])}`) }, big('over both', pm([-x, -y])), { id: 'f', k: 'always', kc: WHITE, l: 'as far from the mirror' }],
    steps: [{ s: { p: 1, lab: 1 }, at: 0, key: 'Over the x-axis', icon: 'share', c: EQ_X, note: 'Up and down change places.' }, { s: { p: 1, lab: 1, mx: 1 }, at: 1, key: 'Over the y-axis', icon: 'share', c: EQ_OK, note: 'Only the second number has changed its sign.' }, { s: { p: 1, lab: 1, mx: 1, my: 1 }, at: 2, key: 'Over both', icon: 'net', c: EQ_X, note: 'Only the first number has changed its sign.' }, again({ p: 1, lab: 1, mx: 1, my: 1, mb: 1 }, 3, HINT)],
    free: { said: s => E(pm(at(s, p))), note: () => 'All the mirror images move with it.' } });
}
/** two points in a row, or one over the other */
export type Far = { a: Pt; b: Pt };
function farCase({ a, b }: Far, name: string, c: string): EqCase {
  const y = a[1], n = Math.abs(a[0]), m = Math.abs(b[0]);
  return made(name, c, [`${pm(a)} and ${pm(b)}`, `|${mk(a[0])}| = ${n}, |${mk(b[0])}| = ${m}`, `${n} + ${m} = ^${n + m}^`], (s, q) => <PlaneFig e={{ pts: [a, b] }} s={s as PlaneLook} {...q} />, { story: k => farStory({ a, b }, k),
    lines: [{ head: name, c, l: 'two points in the same row' }, { id: 'y', k: 'the same y', kc: y < 0 ? LO_C : HI_C, l: E(`${mk(y)}: only x counts`) }, { id: 'd', k: 'to the y-axis', kc: Z_C, l: E(`|${mk(a[0])}| = ${n} and |${mk(b[0])}| = ${m}`) }, big('how far apart', `${n} + ${m} = ${n + m}`), { id: 's', k: 'on one side', kc: WHITE, l: 'we would take away' }],
    steps: [{ s: { p: 1, lab: 1, xv: a[0] }, at: 0, key: 'How far to the axis?', icon: 'move', c: EQ_X, note: 'They are in the same row.' }, { s: { p: 1, lab: 1, d0: 1, xv: a[0] }, at: 1, key: 'Put them together', icon: 'plus', c: EQ_OK, note: `${n} on the left, ${m} on the right.` }, again({ p: 1, lab: 1, d: 1, xv: a[0] }, 2, 'You can count the squares, too.')],
    tries: { sides: same, plate: v => [true, `${b[0] - v} apart`], look: v => ({ x: v, p: 1, lab: 1, d: 1, d0: 0 }), name: v => `x = ${dec(v)}`, note: v => (v < 0 ? `Two sides of the axis: ${-v} + ${m} = ${m - v}` : v ? `The same side: ${m} − ${v} = ${m - v}` : `From the axis: ${m}`), lo: -6, hi: b[0] - 2, step: 1 } });
}
export const cornersOf = ({ l, r, b, t }: Box): Pt[] => [[l, t], [r, t], [r, b], [l, b]];
function boxCase(e: Box, name: string, c: string): EqCase {
  const w = e.r - e.l, h = e.t - e.b;
  return made(name, c, ['4 points', `${w} long, ${h} high`, `2 · (${w} + ${h}) = ^${2 * (w + h)}^`, `${w} · ${h} = ^${w * h}^`], (s, q) => <PlaneFig e={{ pts: cornersOf(e) }} s={s as PlaneLook} {...q} />, { story: k => boxStory(e, k),
    lines: [{ head: name, c, l: 'a shape on the plane' }, { id: 'w', k: 'how long', kc: OK_C, l: E(`from ${mk(e.l)} to ${mk(e.r)}: ^${w}^`) }, { id: 'h', k: 'how high', kc: OK_C, l: E(`from ${mk(e.b)} to ${mk(e.t)}: ^${h}^`) }, { id: 'p', k: 'around it', kc: WHITE, l: E(`2 · (${w} + ${h}) = ^${2 * (w + h)}^`) }, big('inside it', `${w} · ${h} = ${w * h}`)],
    steps: [{ s: { n: 4, lab: 1 }, at: 0, key: 'Join them', icon: 'pencil', c: EQ_X, note: 'What shape will it be?' }, { s: { n: 4, lab: 1, side: 1 }, at: 0, key: 'How long are the sides?', icon: 'move', c: EQ_OK, note: 'A rectangle.' }, { s: { n: 4, lab: 1, side: 1, len: 1 }, at: 2, key: 'What is inside?', icon: 'box', c: EQ_X, note: `All the way around: ${2 * (w + h)}.` }, again({ n: 4, lab: 1, side: 1, len: 1, ar: 1 }, 3, `${w * h} little squares.`)] });
}
function lastCase(e: Box, name: string, c: string): EqCase {
  const P = cornersOf(e);
  return made(name, c, ['last corner = ?', `x = ${mk(e.l)}, y = ${mk(e.b)}`, `last corner: ${pm(P[3])}`], (s, q) => <PlaneFig e={{ pts: P }} s={{ hide: 0, ...s } as PlaneLook} {...q} />, { story: k => lastStory(e, k), from: { hide: 1 },
    lines: [{ head: name, c, l: 'three corners of a rectangle' }, { id: 'x', k: 'under this one', kc: e.l < 0 ? LO_C : HI_C, l: E(`${pm(P[0])}: the same x, ${mk(e.l)}`) }, { id: 'y', k: 'beside this one', kc: e.b < 0 ? LO_C : HI_C, l: E(`${pm(P[2])}: the same y, ${mk(e.b)}`) }, big('the last corner', pm(P[3]))],
    steps: [{ s: { n: 3, lab: 1, side: 1, hide: 1 }, at: 0, key: 'Which row, which column?', icon: 'eye', c: EQ_X, note: 'One corner is missing.' }, { s: { n: 3, lab: 1, side: 1, hide: 1 }, at: 1, key: 'Put it there', icon: 'plus', c: EQ_OK, note: 'Straight down from one, straight along from the other.' }, again({ n: 4, lab: 1, side: 1, hide: 0 }, 2, 'Now it is a rectangle.')] });
}
const POOL: Box[] = [{ l: -5, r: 3, b: -2, t: 3 }, { l: -4, r: 5, b: -3, t: 2 }, { l: -6, r: 2, b: -2, t: 3 }, { l: -3, r: 4, b: -3, t: 3 }, { l: -5, r: 4, b: -2, t: 2 }, { l: -4, r: 3, b: -3, t: 2 }];

export default function PlaneBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6553 + 7), any = (X: number, Y: number): Pt => { for (;;) { const p: Pt = [g.int(-X, X), g.int(-Y, Y)]; if (p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1])) return p; } }, y = g.pick([-3, 2, 3]), A = g.int(0, POOL.length - 1);
    return [findCase(any(6, 4), 'Find a point', PL_C), quadCase(any(5, 3), 'Quadrants', '#e3b85f'), mirrorCase([g.int(2, 5), g.pick([2, 3])], 'A mirror', '#dba9b8'), farCase({ a: [-g.int(2, 5), y], b: [g.int(3, 6), y] }, 'How far?', '#8fcfa6'), boxCase(POOL[A], 'A rectangle', '#7db4dc'), lastCase(POOL[(A + 1 + g.int(0, 3)) % POOL.length], 'The last corner', '#e0a182')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
