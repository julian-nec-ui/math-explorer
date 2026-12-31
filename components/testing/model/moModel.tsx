"use client";

// (it. 1229) the questions of Transformations (grade 8: 8.G.1–8.G.4) for Show me, Try it and the test. Beginner: slide a point, over an axis, which move was it, the length of a
// side after a move. Medium: half a turn, a quarter turn, times the factor, what stays. Advanced: back to the first point, the factor from two points, congruent or similar, the
// rule, somebody's mistake. Pro: two moves, a side after a dilation, which axis, an angle after everything
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { NlEl, nlRoom, pt, type Pt } from '../../operations/grade6/nlGeo';
import { MoveFig, moved, type Move, type MoveLook, type OnMove } from '../../operations/grade8/mvGeo';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Sheet } from './twoModel';
import { fracNodes } from '../../math/inlineFrac';
import { hlOf } from './askUi';

export type MoKind = 'slide' | 'over' | 'which' | 'keep' | 'half' | 'quarter' | 'times' | 'stays' | 'back' | 'factor' | 'same' | 'rule' | 'two' | 'side' | 'angle' | 'slip';
const Hl = hlOf('bg-[#c7a9dd]/[0.18] shadow-[inset_0_-0.14em_0_rgba(199,169,221,0.8)]');
export const Moves = ({ e, s }: { e: OnMove; s: MoveLook }): ReactElement => <MoveFig e={e} s={s} {...nlRoom()} />;
const DONE: MoveLook = { img: 1, go: 1, go2: 1, way: 1, lab2: 1 };
const p1 = (p: Pt): string => `[${pt(p)}]`, p2 = (p: Pt): string => `<${pt(p)}>`, go = (dx: number, dy: number): string => [dx ? `${Math.abs(dx)} to the ${dx > 0 ? 'right' : 'left'}` : '', dy ? `${Math.abs(dy)} ${dy > 0 ? 'up' : 'down'}` : ''].filter(Boolean).join(', and ');
const inside = (ps: readonly Pt[]): boolean => ps.every(([x, y]) => Math.abs(x) <= 6 && Math.abs(y) <= 4);
/** a triangle with its corner A at `A`, turned away from the middle */
const at3 = ([x, y]: Pt, r: Rng, w = 3, h = 2): Pt[] => { const a = x < 0 ? -1 : 1, b = y < 0 ? -1 : 1; return r.int(0, 1) ? [[x, y], [x + a * w, y], [x + a * w, y + b * h]] : [[x, y], [x + a * w, y], [x, y + b * h]]; };
const near = (r: Rng, mx = 2, my = 2): Pt => { for (;;) { const p: Pt = [r.int(1, mx) * (r.int(0, 1) ? 1 : -1), r.int(1, my) * (r.int(0, 1) ? 1 : -1)]; if (mx * my === 1 || Math.abs(p[0]) !== Math.abs(p[1])) return p; } };

/** a triangle whose image, twice or 3 times as far, stands clear of it */
const clear = ([x, y]: Pt, k: number): Pt[] => { const a = Math.sign(x), b = Math.sign(y), o: Pt[] = k === 3 ? [[1, 1], [2, 0]] : Math.abs(y) === 2 ? [[3, 1], [3, 2]] : [[1, 2], [2, 2]]; return [[x, y], ...o.map(([p, q]): Pt => [p * a + 0, q * b + 0])]; };
const K1: Pt[] = [[1, 2], [3, 1], [3, 2]], R1: Pt[] = [[2, 1], [5, 1], [5, 3]];

export function makeMoQ(kind: MoKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const q = (e: OnMove, ask: ReactNode, v: Pt, wrong: Pt[], text: ReactNode, work: [string, string], s: MoveLook = {}): ProbQ => ({ kind, ask, pic: <Moves e={e} s={s} />, ans: { t: 'choice', v: pt(v), opts: pickOf(r, pt(v), wrong.map(pt)) }, answer: pt(v), steps: [{ text, pic: <Moves e={e} s={{ ...s, ...DONE }} />, work: [nn(work[0], work[1], true)] }] });
  switch (kind) {
    case 'slide': case 'back': {
      for (;;) {
        const A: Pt = near(r, 3, 2), pts = at3(A, r), dx = r.int(4, 6) * (A[0] < 0 ? 1 : -1), dy = r.int(0, 4) * (A[1] < 0 ? 1 : -1), e = { pts, m: { dx, dy } }, B = moved(A, e.m); if (!inside(pts) || !inside(pts.map(p => moved(p, e.m)))) continue;
        const w = go(dx, dy), signed = (n: number): string => (n < 0 ? `− ${-n}` : `+ ${n}`), nx = `${A[0] < 0 ? `−${-A[0]}` : A[0]} ${signed(dx)}`, ny = `${A[1] < 0 ? `−${-A[1]}` : A[1]} ${signed(dy)}`;
        if (kind === 'slide') return q(e, <>The triangle slides {w}. A is at {pt(A)}. <Hl>Where is A then?</Hl></>, B, [[A[0] - dx, A[1] - dy], [A[0] + dy, A[1] + dx], [A[0] + dx, A[1] - dy], [A[0] - dx, A[1] + dy], [B[0] + 1, B[1]]], <>Right makes x greater, left less. Up makes y greater, down less. So it is <V>{pt(B)}</V>.</>, [`(${nx}, ${ny}) = ${p2(B)}`, 'is']);
        return { kind, ask: <>A shape has slid {w}. Now A is at {pt(B)}. <Hl>Where was it before?</Hl></>, pic: <Moves e={{ pts: pts.map(p => moved(p, e.m)), m: { dx: -dx, dy: -dy } }} s={{}} />, ans: { t: 'choice', v: pt(A), opts: pickOf(r, pt(A), ([[B[0] + dx, B[1] + dy], [B[0] - dx, B[1] + dy], [A[0] + 1, A[1]], [A[1], A[0]], [A[0], A[1] - 1]] as Pt[]).map(pt)) }, answer: pt(A),
          steps: [{ text: <>Go back the same way: {go(-dx, -dy)}. So it was at <V>{pt(A)}</V>.</>, pic: <Moves e={{ pts: pts.map(p => moved(p, e.m)), m: { dx: -dx, dy: -dy } }} s={DONE} />, work: [nn(`${p2(B)} → ${p1(A)}`, 'at', true)] }] };
      }
    }
    case 'over': case 'half': case 'quarter': case 'times': {
      const big = kind === 'times', over = kind === 'over', A = near(r, over ? 3 : 2, 2), [x, y] = A, mx = r.int(0, 1) === 1, k = Math.abs(y) === 1 ? r.int(2, 3) : 2, pts = big ? clear(A, k) : at3(A, r), m: Move = kind === 'over' ? (mx ? { mx: true } : { my: true }) : kind === 'half' ? { rot: 180 } : kind === 'quarter' ? { rot: 90 } : { k }, e = { pts, m }, B = moved(A, m); if (!inside(pts) || (over && Math.abs(mx ? y : x) < 2)) return makeMoQ(kind, r, lv);
      const wrong: Pt[] = [[-x, y], [x, -y], [-x, -y], [y, x], [-y, x], [y, -x]], look: MoveLook = kind === 'over' ? { mir: 1 } : { cen: 1 };
      if (kind === 'over') return q(e, <>The {mx ? 'x' : 'y'}-axis is a mirror. A is at {pt(A)}. <Hl>Where is its image?</Hl></>, B, wrong, <>Over the {mx ? 'x' : 'y'}-axis {mx ? 'y' : 'x'} gets the other sign, and {mx ? 'x' : 'y'} stays: <V>{pt(B)}</V>.</>, [`${p1(A)} → ${p2(B)}`, 'stays'], look);
      if (kind === 'half') return q(e, <>The triangle turns 180° around the origin. A is at {pt(A)}. <Hl>Where is A then?</Hl></>, B, wrong, <>Half a turn: straight through the middle, to the other side. Both signs change: <V>{pt(B)}</V>.</>, [`${p1(A)} → ${p2(B)}`, 'change'], look);
      if (kind === 'quarter') return q(e, <>The triangle turns 90° counterclockwise around the origin. A is at {pt(A)}. <Hl>Where is A then?</Hl></>, B, wrong, <>x and y change places, and the new x gets the other sign: <V>{pt(B)}</V>.</>, [`${p1(A)} → ${p2(B)}`, 'sign'], look);
      return q(e, <>A dilation from the origin has the scale factor {k}. A is at {pt(A)}. <Hl>Where is A then?</Hl></>, B, [[x + k * Math.sign(x), y + k * Math.sign(y)], [x * k, y], [x, y * k], [-x * k, y * k], [y * k, x * k]], <>Both numbers are taken times {k}: <V>{pt(B)}</V>.</>, [`{${k}} · ${p1(A)} = ${p2(B)}`, 'times'], look);
    }
    case 'which': {
      const w = r.pick(['a slide', 'a mirror', 'a turn', 'a dilation'] as const);
      for (;;) {
        const A: Pt = w === 'a dilation' ? [r.int(0, 1) ? 1 : -1, r.int(0, 1) ? 1 : -1] : near(r, 2, 1), pts = at3(A, r, w === 'a dilation' ? 2 : 3, w === 'a dilation' ? 1 : 2), m: Move = w === 'a slide' ? { dx: A[0] < 0 ? r.int(5, 6) : -r.int(5, 6), dy: r.int(-2, 2) } : w === 'a mirror' ? (r.int(0, 1) ? { mx: true } : { my: true }) : w === 'a turn' ? { rot: r.pick([90, 180]) } : { k: 2 }, im = pts.map(p => moved(p, m)); if (!im.every(([a, b]) => Math.abs(a) <= 6 && Math.abs(b) <= 5)) continue;
        return { kind, ask: <>The blue triangle has become the orange one. <Hl>Which move was it?</Hl></>, pic: <Moves e={{ pts, m }} s={{ img: 1, go: 1, go2: 1, lab2: 1 }} />, ans: { t: 'choice', v: w, opts: ['a slide', 'a mirror', 'a turn', 'a dilation'] }, answer: w,
          steps: [{ text: w === 'a slide' ? <>It looks the same way as before, and has the same size. So it was <V>{w}</V>.</> : w === 'a mirror' ? <>It is folded over, as far from the axis on both sides. So it was <V>{w}</V>.</> : w === 'a turn' ? <>It has the same size, but it looks another way, and it is not folded over. So it was <V>{w}</V>.</> : <>It has another size. Only one of them does that: <V>{w}</V>.</>, pic: <Moves e={{ pts, m }} s={{ ...DONE, ...(w === 'a mirror' ? { mir: 1 } : w === 'a slide' ? {} : { cen: 1 }) }} />, work: [nn(`{${w}}`, 'size', true)].map(z => (w === 'a mirror' ? { ...z, at: 'sides' } : z)) }] };
      }
    }
    case 'keep': case 'side': case 'angle': {
      const n = r.int(3, 12), deg = r.int(5, 16) * 5, k = r.int(2, 5), w = r.pick(['slides 4 to the right', 'is mirrored over the x-axis', 'turns 90° around the origin']), dil = kind === 'side' || (kind === 'angle' && r.int(0, 1) === 1), ang = kind === 'angle', half = kind === 'side' && r.int(0, 2) === 0, v = ang ? deg : kind === 'side' ? (half ? n : n * k) : n, e: OnMove = { pts: dil ? K1 : R1, m: dil ? { k: 2 } : { my: true } };
      return { kind, ask: ang ? <>A triangle {dil ? `grows, with the scale factor ${k}` : w}. One of its angles was {deg}°. <Hl>How many degrees is it now?</Hl></> : kind === 'keep' ? <>A side of a triangle is {n} inches long. The triangle {w}. <Hl>How many inches long is the side now?</Hl></> : half ? <>A dilation has the scale factor {fracNodes(`1/${k}`)}. A side was {n * k} inches long. <Hl>How many inches is it now?</Hl></> : <>A dilation has the scale factor {k}. A side was {n} inches long. <Hl>How many inches is it now?</Hl></>, pic: <Moves e={e} s={{}} />, ans: { t: 'num', v }, answer: `${v}${ang ? '°' : ' inches'}`,
        steps: [{ text: ang ? <>{dil ? 'A dilation changes the size, but not the shape.' : 'A slide, a mirror and a turn change nothing in the shape.'} The angles stay: <V>{v}</V>.</> : kind === 'keep' ? <>A slide, a mirror and a turn never change the size. So it is still <V>{v}</V>.</> : half ? <>The factor is less than 1, so it gets smaller. {n * k} shared by {k} is <V>{v}</V>.</> : <>Every side is taken times {k}: {n} times {k} is <V>{v}</V>.</>, pic: <Moves e={e} s={{ ...DONE, ...(dil ? { cen: 1 } : { mir: 1 }) }} />, work: [nn(ang ? `[${deg}°] = <${deg}°>` : kind === 'keep' ? `[${n}] = <${n}>` : half ? `[${n * k}] ÷ ${k} = <${v}>` : `[${n}] · {${k}} = <${v}>`, ang ? 'stay' : 'is', true)] }] };
    }
    case 'stays': {
      const dil = r.int(0, 1) === 1, w = dil ? 'a dilation' : r.pick(['a slide', 'a mirror', 'a turn']), v = dil ? 'the angles, but not the sides' : 'the sides and the angles', e: OnMove = { pts: dil ? K1 : R1, m: dil ? { k: 2 } : w === 'a slide' ? { dx: -7, dy: -4 } : w === 'a mirror' ? { my: true } : { rot: 180 } };
      return { kind, ask: <>A triangle goes through {w}. <Hl>What stays as it was?</Hl></>, pic: <Moves e={e} s={{}} />, ans: { t: 'choice', v, opts: ['the sides and the angles', 'the angles, but not the sides', 'the sides, but not the angles'] }, answer: v,
        steps: [{ text: dil ? <>It gets another size, but it keeps its shape. So these stay: <V>{v}</V>.</> : <>It only gets to another place. It fits exactly on the first one, so these stay: <V>{v}</V>.</>, pic: <Moves e={e} s={{ ...DONE, ...(dil || w === 'a turn' ? { cen: 1 } : w === 'a mirror' ? { mir: 1 } : {}) }} />, work: [nn(dil ? '{similar}' : '{congruent}', 'stay', true)] }] };
    }
    case 'factor': {
      const A = near(r, 2, 2), k = Math.abs(A[1]) === 1 ? r.int(2, 3) : 2, B = moved(A, { k }), e = { pts: clear(A, k), m: { k } };
      return { kind, ask: <>A dilation from the origin takes A from {pt(A)} to {pt(B)}. <Hl>What is the scale factor?</Hl></>, pic: <Moves e={e} s={{ cen: 1, img: 1, go: 1, lab2: 1 }} />, ans: { t: 'num', v: k }, answer: `${k}`,
        steps: [{ text: <>How many times as far is it? {Math.abs(B[0])} divided by {Math.abs(A[0])} is <V>{k}</V>, and {Math.abs(B[1])} divided by {Math.abs(A[1])} is {k} too.</>, pic: <Moves e={e} s={{ ...DONE, cen: 1 }} />, work: [nn(`<${Math.abs(B[0])}> ÷ [${Math.abs(A[0])}] = {${k}}`, 'is', true)] }] };
    }
    case 'same': {
      const dil = r.int(0, 1) === 1, a = r.pick(['a slide', 'a mirror', 'a turn']), b = r.pick(['a slide', 'a mirror', 'a turn'].filter(x => x !== a)), first = r.int(0, 1) === 1, v = dil ? 'similar, not congruent' : 'congruent', two = dil ? (first ? ['a dilation with the factor 2', a] : [a, 'a dilation with the factor 2']) : [a, b], e: OnMove = { pts: dil ? K1 : R1, m: dil ? { k: 2, dx: -7, dy: -6 } : { my: true, dx: 0, dy: -5 } };
      return { kind, ask: <>A triangle goes through {two[0]}, and then through {two[1]}. <Hl>What are the first and the last triangle?</Hl></>, pic: <Moves e={e} s={{}} />, ans: { t: 'choice', v, opts: ['congruent', 'similar, not congruent', 'neither of them'] }, answer: v,
        steps: [{ text: dil ? <>The dilation makes the sides longer, but the angles stay. So they are <V>{v}</V>.</> : <>Neither of the two moves changes the size. They fit on each other, so they are <V>{v}</V>.</>, pic: <Moves e={e} s={{ ...DONE, way: 0, mid: 1 }} />, work: [nn(dil ? '{the same shape, another size}' : '{the same shape, the same size}', dil ? 'stay' : 'fit', true)] }] };
    }
    case 'rule': {
      const a = r.int(-6, 6) || 3, b = r.int(-6, 6) || -2, x = r.int(-6, 6), y = r.int(-6, 6), w = r.int(0, 3), s = (n: number): string => (n < 0 ? `− ${-n}` : `+ ${n}`), [rule, f]: [string, (p: Pt) => Pt] = w === 0 ? [`(x ${s(a)}, y ${s(b)})`, p => [p[0] + a, p[1] + b]] : w === 1 ? ['(−x, y)', p => [0 - p[0], p[1]]] : w === 2 ? ['(x, −y)', p => [p[0], 0 - p[1]]] : ['(2x, 2y)', p => [2 * p[0], 2 * p[1]]], B = f([x, y]);
      if (!x || !y || Math.abs(x) === Math.abs(y)) return makeMoQ(kind, r, lv);
      const other: Pt[] = [[y, x], [x - a, y - b], [B[1], B[0]], [0 - B[0], B[1]], [B[0], 0 - B[1]], [x + b, y + a]], e: OnMove = { pts: w === 3 ? K1 : R1, m: w === 0 ? { dx: -7, dy: -4 } : w === 1 ? { my: true } : w === 2 ? { mx: true } : { k: 2 } };
      return { kind, ask: <>A move takes every point (x, y) to {rule}. <Hl>Where does it take {pt([x, y])}?</Hl></>, pic: <Moves e={e} s={{}} />, ans: { t: 'choice', v: pt(B), opts: pickOf(r, pt(B), other.map(pt)) }, answer: pt(B),
        steps: [{ text: <>Put {pt([x, y])} into the rule: the first number is x, the second one is y. That makes <V>{pt(B)}</V>.</>, pic: <Moves e={e} s={DONE} />, work: [nn(`${p1([x, y])} → ${p2(B)}`, 'makes', true)] }] };
    }
    case 'two': {
      for (;;) {
        const A = near(r, 3, 2), pts = at3(A, r), mx = r.int(0, 1) === 1, one: Move = mx ? { mx: true } : { my: true }, B = moved(A, one), dx = r.int(1, 6) * (r.int(0, 1) ? 1 : -1), dy = r.int(0, 3) * (r.int(0, 1) ? 1 : -1), m = { ...one, dx, dy }, C = moved(A, m); if (Math.abs(A[mx ? 1 : 0]) < 2 || !inside(pts) || !inside(pts.map(p => moved(p, m)))) continue;
        return { kind, ask: <>First the triangle is mirrored over the {mx ? 'x' : 'y'}-axis. Then it slides {go(dx, dy)}. A was at {pt(A)}. <Hl>Where does A end?</Hl></>, pic: <Moves e={{ pts, m }} s={{ mir: 1 }} />, ans: { t: 'choice', v: pt(C), opts: pickOf(r, pt(C), ([B, [A[0] + dx, A[1] + dy], [B[0] - dx, B[1] - dy], [C[1], C[0]], [C[0] + 1, C[1]]] as Pt[]).map(pt)) }, answer: pt(C),
          steps: [{ text: <>Over the {mx ? 'x' : 'y'}-axis {mx ? 'y' : 'x'} gets the other sign: that is {pt(B)}.</>, pic: <Moves e={{ pts, m }} s={{ mir: 1, img: 1, go: 1 }} />, work: [nn(`${p1(A)} → ~${pt(B)}~`, 'is')] }, { text: <>From there it goes {go(dx, dy)}. So it ends at <V>{pt(C)}</V>.</>, pic: <Moves e={{ pts, m }} s={{ mir: 1, mid: 1, img: 1, go: 1, go2: 1, lab2: 1 }} />, work: [nn(`~${pt(B)}~ → ${p2(C)}`, 'ends', true)] }] };
      }
    }
    case 'slip': {
      const w = r.int(0, 4), x = r.int(2, 6), y = x + r.int(1, 3), k = r.int(2, 4), d = r.int(2, 5), who = r.pick(NAMES), none = 'No mistake';
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`the image of (${x}, ${y}) over the x-axis`, ['the x-axis is the mirror', `(−${x}, ${y})`], 1, <>In line 2 x has changed. But over the x-axis up and down change, and that is y.</>, `(${x}, −${y})`]
        : w === 1 ? [`where (${x}, ${y}) is after a slide ${d} to the left`, ['left: x gets less', `(${x + d}, ${y})`], 1, <>In line 2 the {d} was added. To the left x gets less.</>, pt([x - d, y])]
          : w === 2 ? [`where a dilation with the factor ${k} takes (${x}, ${y})`, ['both numbers change', `(${x + k}, ${y + k})`], 1, <>In line 2 the factor was added. A dilation takes both numbers times the factor.</>, `(${x * k}, ${y * k})`]
            : w === 3 ? [`if a triangle after a dilation with the factor ${k} is congruent to the first one`, ['the angles are the same', 'so they are congruent'], 1, <>In line 2 the sides were forgotten. They are {k} times as long, so the triangles are only similar.</>, 'similar']
              : [`where (${x}, ${y}) is after half a turn around the origin`, ['through the middle', `(−${x}, −${y})`], -1, <>Half a turn changes both signs. Every line is right.</>, `(−${x}, −${y})`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {w === 3 ? 'out ' : ''}{task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const MO_LEVELS: { id: string; label: string; color: string; kinds: MoKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['slide', 'over', 'which', 'keep'], lv: 0, what: 'slide a point, a mirror, which move it was' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['half', 'times', 'stays', 'quarter', 'which'], lv: 1, what: 'turns, a dilation, what stays as it was' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['back', 'factor', 'same', 'rule', 'slip'], lv: 2, what: 'the way back, congruent or similar, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['two', 'side', 'angle', 'quarter', 'slip'], lv: 3, what: 'two moves, sides and angles, find the mistake' },
];
