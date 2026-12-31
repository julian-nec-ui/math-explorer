"use client";

// (it. 1229) Transformations, grade 8 (8.G.1–8.G.4): slide, mirror, turn, grow, two moves one after the other (congruent), growing and sliding (similar). The shape can be moved
// with a finger. The board: eqBoard.tsx; the pictures: mvGeo.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from './boardShell';
import { EqBoard, type EqCase, type EqLook } from './eqBoard';
import { EQ_OK, EQ_X } from './eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made } from '../grade6/NumberLineBoard';
import { D_C, HI_C, LO_C, Z_C, pt, type Pt } from '../grade6/nlGeo';
import { MO_C, MoveFig, moved, type Grip, type Move, type MoveLook } from './mvGeo';
import { growStory, likeStory, mirrorStory, slideStory, turnStory, twoStory, ways, type Moving } from './mvStory';

const mem = shellMem(), WHITE = '#e2e8f0', DONE: EqLook = { img: 1, go: 1, go2: 1, way: 1, lab2: 1 };
/** (2, 3) in the shape's colour, in the image's */
export const p1 = (p: Pt): string => `[${pt(p)}]`, p2 = (p: Pt): string => `<${pt(p)}>`;
const plus = (n: number): string => (n < 0 ? `− ${-n}` : `+ ${n}`), times = (k: number): string => (k === 2 ? 'twice' : `${k} times`);
type Set1 = ((s: EqLook) => void) | undefined;
const fig = (e: Moving, s: EqLook, z: { w: number; h: number }, set?: Set1, grip?: Grip, more: EqLook = DONE): ReactElement => <MoveFig e={e} s={s as MoveLook} grip={grip} onGrip={set && grip ? q => set({ ...more, ...q } as EqLook) : undefined} {...z} />;

function slideCase(e: Moving, name: string, c: string): EqCase {
  const { dx = 0, dy = 0 } = e.m, A = e.pts[0], B = moved(A, e.m), to = (s: EqLook): Pt => [A[0] + (s.dx ?? dx), A[1] + (s.dy ?? dy)];
  return made(name, c, [`A${p1(A)}`, `A${p1(A)} → A′${p2(B)}`], (s, z, set) => fig(e, s, z, set, 'slide'), { story: k => slideStory(e, k),
    lines: [{ head: name, c, l: 'every corner goes the same way' }, { id: 'a', k: 'A is at', kc: LO_C, l: E(p1(A)) }, { id: 'w', k: 'the way', kc: D_C, l: ways(dx, dy) }, big('A′ is at', `(${A[0] < 0 ? `−${-A[0]}` : A[0]} ${plus(dx)}, ${A[1] < 0 ? `−${-A[1]}` : A[1]} ${plus(dy)}) = ${pt(B)}`), { id: 'n', k: 'we call it', kc: Z_C, l: 'a translation' }],
    steps: [{ s: {}, at: 0, key: 'Slide it', icon: 'move', c: EQ_X, note: `${ways(dx, dy)}.` }, again(DONE, 1, 'Move it with your finger.')],
    free: { said: s => E(`A${p1(A)} → A′${p2(to(s))}`), note: s => `${ways(s.dx ?? 0, s.dy ?? 0) || 'It stays where it is'}.` } });
}
function mirrorCase(e: Moving, name: string, c: string): EqCase {
  const { mx } = e.m, A = e.pts[0], B = moved(A, e.m), ax = mx ? 'x' : 'y', at = (s: EqLook): Pt => [A[0] + (s.px ?? 0), A[1] + (s.py ?? 0)];
  return made(name, c, [`A${p1(A)}`, `A${p1(A)} → A′${p2(B)}`], (s, z, set) => fig(e, s, z, set, 'shape', { ...DONE, mir: 1 }), { story: k => mirrorStory(e, k),
    lines: [{ head: name, c, l: 'over an axis' }, { id: 'm', k: 'the mirror', kc: Z_C, l: `the ${ax}-axis` }, { id: 'a', k: 'A is at', kc: LO_C, l: E(p1(A)) }, { id: 'w', k: 'each corner', kc: D_C, l: 'as far, on the other side' }, big('A′ is at', pt(B)), { id: 'n', k: 'we call it', kc: Z_C, l: 'a reflection' }],
    steps: [{ s: { mir: 1 }, at: 0, key: 'Fold it over', icon: 'share', c: EQ_X, note: `The ${ax}-axis is the mirror.` }, again({ ...DONE, mir: 1 }, 1, 'Move the blue one with your finger.')],
    free: { said: s => E(`A${p1(at(s))} → A′${p2(moved(at(s), e.m))}`), note: () => `${mx ? 'y' : 'x'} gets the other sign, ${ax} stays.` } });
}
function turnCase(e: Moving, name: string, c: string): EqCase {
  const { rot = 90 } = e.m, A = e.pts[0], B = moved(A, e.m), rule = (r: number): string => (r === 180 ? '(x, y) → (−x, −y)' : r === 90 ? '(x, y) → (−y, x)' : r === 270 ? '(x, y) → (y, −x)' : '(x, y) stays');
  return made(name, c, [`A${p1(A)}`, `A${p1(A)} → A′${p2(B)}`], (s, z, set) => fig(e, s, z, set, 'turn', { ...DONE, cen: 1 }), { story: k => turnStory(e, k),
    lines: [{ head: name, c, l: 'around a point' }, { id: 'c', k: 'the center', kc: Z_C, l: 'the origin, (0, 0)' }, { id: 'w', k: 'each corner', kc: D_C, l: `${rot}° along its own circle` }, big('A′ is at', pt(B)), { id: 'r', k: 'always', kc: WHITE, l: E(rule(rot)) }, { id: 'n', k: 'we call it', kc: Z_C, l: 'a rotation' }],
    steps: [{ s: { cen: 1 }, at: 0, key: `Turn it ${rot}°`, icon: 'again', c: EQ_X, note: 'Counterclockwise, around the origin.' }, again({ ...DONE, cen: 1 }, 1, 'Turn it with your finger.')],
    free: { said: s => E(`{${s.rot ?? rot}°}: A′${p2(moved(A, { rot: s.rot ?? rot }))}`), note: s => `${rule(s.rot ?? rot)}.` } });
}
function growCase(e: Moving, name: string, c: string): EqCase {
  const { k = 2 } = e.m, A = e.pts[0], B = moved(A, e.m);
  return made(name, c, [`A${p1(A)}`, `A${p1(A)} → A′${p2(B)}`], (s, z, set) => fig(e, s, z, set, 'grow', { ...DONE, cen: 1 }), { story: q => growStory(e, q),
    lines: [{ head: name, c, l: 'away from a center' }, { id: 'c', k: 'the center', kc: Z_C, l: 'lines from the origin' }, { id: 'w', k: 'each corner', kc: D_C, l: `${times(k)} as far` }, { id: 'r', k: 'both numbers', kc: WHITE, l: `times ${k}` }, big('A′ is at', pt(B)), { id: 's', k: 'the sides', kc: HI_C, l: `${times(k)} as long, the angles the same` }, { id: 'n', k: 'we call it', kc: Z_C, l: 'a dilation' }],
    steps: [{ s: { cen: 1, way: 1 }, at: 0, key: 'Let it grow', icon: 'up', c: EQ_X, note: `The scale factor is ${k}.` }, again({ ...DONE, cen: 1 }, 1, 'Move A′ along its line.')],
    free: { said: s => E(`{factor ${s.k ?? k}}: A′${p2(moved(A, { k: s.k ?? k }))}`), note: s => { const q = s.k ?? k; return q < 1 ? 'Less than 1: it gets smaller.' : q === 1 ? 'Factor 1: nothing changes.' : `Everything ${times(q)} as far, and ${times(q)} as long.`; } } });
}
function twoCase(e: Moving, name: string, c: string): EqCase {
  const { dx = 0, dy = 0, rot, mx } = e.m, A = e.pts[0], one: Move = { ...e.m, dx: 0, dy: 0 }, B = moved(A, one), C = moved(A, e.m), first = rot ? { cen: 1 } : { mir: 1 };
  return made(name, c, [`A${p1(A)}`, `A${p1(A)} → ~${pt(B)}~`, `~${pt(B)}~ → A′${p2(C)}`], (s, z) => fig(e, s, z), { story: k => twoStory(e, k),
    lines: [{ head: name, c, l: 'one after the other' }, { id: 'o', k: 'first', kc: D_C, l: rot ? `turn ${rot}° around the origin` : `mirror over the ${mx ? 'x' : 'y'}-axis` }, { id: 'a', k: 'A goes to', kc: D_C, l: E(`~${pt(B)}~`) }, { id: 't', k: 'then', kc: HI_C, l: `slide ${ways(dx, dy)}` }, big('A′ is at', pt(C)), { id: 'n', k: 'same size, same shape', kc: Z_C, l: 'congruent' }],
    steps: [{ s: { ...first }, at: 0, key: rot ? `Turn it ${rot}°` : 'Fold it over', icon: rot ? 'again' : 'share', c: EQ_X, note: 'The first move.' }, { s: { ...first, img: 1, go: 1 }, at: 1, key: 'Then slide it', icon: 'move', c: EQ_OK, note: `${ways(dx, dy)}.` }, again({ ...DONE, ...first, way: 0, mid: 1 }, 2, 'They fit exactly on each other: congruent.')] });
}
function likeCase(e: Moving, name: string, c: string): EqCase {
  const { k = 2, dx = 0, dy = 0 } = e.m;
  return made(name, c, ['grow, then slide', `sides: ${times(k)} as long`, 'the same shape: ^similar^'], (s, z) => fig(e, s, z), { story: q => likeStory(e, q),
    lines: [{ head: name, c, l: 'the same shape, another size' }, { id: 'o', k: 'first', kc: D_C, l: `grow, factor ${k}` }, { id: 't', k: 'then', kc: HI_C, l: `slide ${ways(dx, dy)}` }, { id: 's', k: 'the sides', kc: HI_C, l: `${times(k)} as long` }, { id: 'w', k: 'the angles', kc: LO_C, l: 'the same' }, big('they are', 'similar')],
    steps: [{ s: { cen: 1 }, at: 0, key: 'Let it grow', icon: 'up', c: EQ_X, note: `The scale factor is ${k}.` }, { s: { cen: 1, img: 1, go: 1 }, at: 0, key: 'Then slide it', icon: 'move', c: EQ_OK, note: `${ways(dx, dy)}.` }, { s: { cen: 1, img: 1, go: 1, go2: 1, mid: 1, lab2: 1 }, at: 1, key: 'Congruent, or similar?', icon: 'ask', c: EQ_X, note: 'Compare the sides, and the angles.' }, again({ cen: 1, img: 1, go: 1, go2: 1, mid: 1, lab2: 1 }, 2, 'The same shape, but not the same size.')] });
}

export default function MovesBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6491 + 5), T1: Pt[] = [[-5, 1], [-2, 1], [-5, 3]], R1: Pt[] = [[2, 1], [5, 1], [5, 3]], S1: Pt[] = [[2, 1], [4, 1], [2, 4]], K1: Pt[] = [[1, 2], [3, 1], [3, 2]];
    return [slideCase(g.pick([{ pts: T1, m: { dx: 6, dy: -4 } }, { pts: T1, m: { dx: 7, dy: 1 } }, { pts: [[2, -3], [5, -3], [5, -1]], m: { dx: -6, dy: 4 } }, { pts: [[-5, -3], [-2, -3], [-2, -1]], m: { dx: 6, dy: 5 } }] as Moving[]), 'Slide', LO_C), mirrorCase(g.pick([{ pts: R1, m: { my: true } }, { pts: R1, m: { mx: true } }, { pts: [[-2, 1], [-5, 1], [-5, 4]], m: { mx: true } }, { pts: [[-1, 2], [-4, 2], [-1, 4]], m: { my: true } }] as Moving[]), 'Mirror', '#dba9b8'), turnCase(g.pick([{ pts: S1, m: { rot: 90 } }, { pts: S1, m: { rot: 180 } }, { pts: R1, m: { rot: 180 } }] as Moving[]), 'Turn', '#e3b85f'), growCase(g.pick([{ pts: K1, m: { k: 2 } }, { pts: [[-1, -2], [-3, -1], [-3, -2]], m: { k: 2 } }, { pts: [[-1, 2], [-3, 1], [-3, 2]], m: { k: 2 } }] as Moving[]), 'Grow', '#8fcfa6'), twoCase(g.pick([{ pts: T1, m: { mx: true, dx: 6, dy: 0 } }, { pts: S1, m: { rot: 90, dx: -2, dy: -5 } }, { pts: R1, m: { my: true, dx: 1, dy: -4 } }] as Moving[]), 'Two moves', MO_C), likeCase(g.pick([{ pts: K1, m: { k: 2, dx: -7, dy: -6 } }, { pts: [[-1, 2], [-3, 1], [-3, 2]], m: { k: 2, dx: 7, dy: -6 } }] as Moving[]), 'Same shape', '#7db4dc')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
