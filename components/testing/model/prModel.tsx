"use client";

// (it. 1221) the questions of Prisms (grade 7: 7.G.3, 7.G.6) for Show me, Try it and the test. Beginner: which face is the base, B times h, a triangle for a base, what a
// cut shows. Medium: trapezoids, the sides unrolled, back to the height. Advanced: a house, all the faces, back to the base, somebody's mistake. Pro: a pool, steps, a tent
// without a floor, twice as long
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { num } from '../../operations/grade8/ivGeo';
import { B_C, BodyFig, BxEl, CutFig, H_C, L_C, NetFig, PairFig, W_C, boxOf, bxRoom, pyrOf, triOf, type Body, type BodyLook, type CutLook, type NetLook, type Pair, type PairLook } from '../../operations/grade6/bxGeo';
import { TENTS, tentAreas, tentNd, tentOf } from '../../operations/grade6/BoxesBoard';
import { ROUND, baseOf, baseWork, housePair, prismBody, wallNd, wallsOf } from '../../operations/grade7/PrismsBoard';
import type { House, Prism } from '../../operations/grade7/prStory';
import type { Tent } from '../../operations/grade6/bxStory';
import { NAMES, V, bn } from './bxModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type PrKind = 'base' | 'bh' | 'tri' | 'trap' | 'cut' | 'peri' | 'back' | 'parts' | 'surf' | 'backb' | 'pool' | 'stair' | 'cloth' | 'twice' | 'slip';
const Hl = hlOf('bg-[#c5a5e4]/[0.2] shadow-[inset_0_-0.14em_0_rgba(197,165,228,0.8)]');
const Prm = ({ e, s, glass = false, B, water = false, bare = false, only = false }: { e: Prism; s: BodyLook; glass?: boolean; B?: string; water?: boolean; /** its height is not said */ bare?: boolean; /** (it. 1256) only its height is said: the area of the base is given, whatever its sides are */ only?: boolean }): ReactElement => { const b = prismBody(e); return <BodyFig glass={glass} water={water} b={bare ? { ...b, dims: b.dims.filter(d => d.c !== H_C) } : only ? { ...b, dims: b.dims.filter(d => d.c === H_C) } : b} under={only} s={s} B={B} {...bxRoom()} />; };
/** a prism unrolled */
export const Around = ({ e, s }: { e: Prism; s: NetLook }): ReactElement => { const W = wallsOf(e), n = W.length, B = num(baseOf(e)); return <NetFig roll b={prismBody(e)} s={s} areas={{ 0: B, [n + 1]: B, ...Object.fromEntries(W.map((v, i) => [i + 1, `${v * e.h}`])) }} nd={wallNd(e)} {...bxRoom()} />; };
const Hut = ({ e, s }: { e: House; s: PairLook }): ReactElement => <PairFig e={housePair(e)} s={s} {...bxRoom()} />;
/** two steps: a long box, a shorter one on it */
export type Stair = { l: number; k: number; w: number; h: number };
export const stairPair = ({ l, k, w, h }: Stair): Pair => ({ a: boxOf(l, w, h), b: boxOf(k, w, h), at: [0, 0, h], gap: h * 0.9, label: 'two steps: a long box, and a shorter one on it', dims: [{ a: [0, 0, 0], b: [l, 0, 0], t: `${l}`, c: L_C, of: 0 }, { a: [l, 0, 0], b: [l, w, 0], t: `${w}`, c: W_C, of: 0 }, { a: [0, 0, 0], b: [0, 0, h], t: `${h}`, c: H_C, of: 0 }, { a: [0, 0, h], b: [0, 0, 2 * h], t: `${h}`, c: H_C, of: 1 }, { a: [0, w, 2 * h], b: [k, w, 2 * h], t: `${k}`, c: L_C, of: 1 }] });
const Steps = ({ e, s }: { e: Stair; s: PairLook }): ReactElement => <PairFig e={stairPair(e)} s={s} {...bxRoom()} />;
/** a pool: `a` deep at one end, `b` at the other, `L` long, `w` wide */
export type Pool = { a: number; b: number; L: number; w: number };
export const poolBody = ({ a, b, L, w }: Pool): Body => ({ base: [[0, b - a], [L, 0], [L, b], [0, b]], h: w, c: [B_C, L_C, W_C, '#8cc8ee', W_C], dims: [{ a: [0, b - a, 0], b: [0, b, 0], t: `${a}`, c: H_C }, { a: [L, 0, 0], b: [L, b, 0], t: `${b}`, c: H_C }, { a: [0, 0, 0], b: [0, 0, w], t: `${w}`, c: W_C }] });
const PoolFig = ({ e }: { e: Pool }): ReactElement => <BodyFig b={poolBody(e)} s={{ lie: 1 }} note={`a pool, ${e.a} feet deep at one end and ${e.b} at the other`} {...bxRoom()} />;
/** a box, and the same one with every side `k` times as long */
const Grown = ({ k }: { k: number }): ReactElement => <PairFig e={{ a: boxOf(3, 2, 2), b: boxOf(3 * k, 2 * k, 2 * k), at: [3 + k * 1.2, 0, 0], gap: 0, label: `a box, and one ${k} times as long`, dims: [] }} s={{}} {...bxRoom()} />;
const TentNet = ({ e, s }: { e: Tent; s: NetLook }): ReactElement => <NetFig roll left={1} lie={1} b={tentOf(e)} s={s} areas={tentAreas(e)} nd={tentNd(e)} {...bxRoom()} />;
const tri = (r: Rng, hi: number): Prism => { for (;;) { const e = { a: r.int(3, hi), k: r.int(3, hi - 1), h: r.int(3, hi) }; if ((e.a * e.k) % 2 === 0 && e.a !== e.k) return e; } };
const trap = (r: Rng, hi: number): Prism => { for (;;) { const b = r.int(2, hi - 3), e = { a: b + r.int(2, 4), b, k: r.int(2, 6), h: r.int(3, hi) }; if (((e.a + b) * e.k) % 2 === 0) return e; } };
const CUT: { name: string; b: Body; flat: string; up: string; why: [string, string] }[] = [
  { name: 'a box', b: boxOf(5, 4, 5, ['', '', '']), flat: 'a rectangle', up: 'a rectangle', why: ['Cut flat, a box shows the same rectangle as its bottom', 'Cut upright, a box shows a rectangle, as high as the box'] },
  { name: 'a pyramid on a square', b: pyrOf(4, 5.4), flat: 'a square', up: 'a triangle', why: ['Cut flat, a pyramid shows the same shape as its base, only smaller', 'Cut upright through the top, its two slanted sides meet up there'] },
  { name: 'a prism on a triangle', b: triOf(5, 4, 5, 0.5, ['', '', '']), flat: 'a triangle', up: 'a rectangle', why: ['Cut flat, a prism always shows the same shape as its base', 'Cut upright, a prism always shows a rectangle, as high as the prism'] },
];
const Cut = ({ b, s }: { b: Body; s: CutLook }): ReactElement => <CutFig bodies={[{ ...b, dims: [] }]} s={s} {...bxRoom()} />;

export function makePrQ(kind: PrKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'base': {
      const t = r.int(0, 1) === 1, e: Prism = t ? { a: 6, b: 4, k: 4, h: 7 } : { a: 6, k: 4, h: 7 }, v = t ? 'a trapezoid' : 'a triangle';
      return { kind, ask: <>This prism is lying on its side. <Hl>What shape is its base?</Hl></>, pic: <Prm e={e} s={{ lie: 1 }} />, ans: { t: 'choice', v, opts: r.shuffle([v, 'a rectangle', 'a circle', t ? 'a triangle' : 'a square']) }, answer: v,
        steps: [{ text: <>A prism has two faces just the same, one across from the other. Here they are in front and at the back: <V>{v}</V>. Stand it up, and it stands on its base.</>, pic: <Prm e={e} s={{}} />, work: [bn('V = B · h', 'base', true)] }] };
    }
    case 'bh': {
      const e = tri(r, hard ? 12 : 9), B = r.int(3, 20), v = B * e.h;
      return { kind, ask: <>The base of a prism has an area of {B} square inches. The prism is {e.h} inches high. <Hl>How many cubic inches is its volume?</Hl></>, pic: <Prm e={e} glass only s={{ bs: 1 }} B={`B = ${B}`} />, ans: { t: 'num', v }, answer: `V = ${B} · ${e.h} = ${v}`,
        steps: [{ text: <>A layer 1 inch high has {B} cubic inches. There are {e.h} layers: {B} times {e.h} is <V>{v}</V>.</>, pic: <Prm e={e} glass only s={{ f: 1 }} />, work: [bn('V = B · h', 'layer'), bn(`V = ${B} · ${e.h} = ${v}`, 'is', true)] }] };
    }
    case 'tri': case 'trap': {
      const e = kind === 'tri' ? tri(r, hard ? 12 : 9) : trap(r, hard ? 11 : 8), B = baseOf(e), v = B * e.h, w = baseWork(e);
      return { kind, ask: kind === 'tri' ? <>The base of this prism is a triangle with a right angle. The two sides there are {e.a} and {e.k} inches, and the prism is {e.h} inches high. <Hl>How many cubic inches is its volume?</Hl></> : <>The base of this prism is a trapezoid. Its two bases are {e.a} and {e.b} inches, and they are {e.k} inches apart. The prism is {e.h} inches high. <Hl>How many cubic inches is its volume?</Hl></>, pic: <Prm e={e} s={{}} />, ans: { t: 'num', v }, answer: `B = ${num(B)}, V = ${num(B)} · ${e.h} = ${num(v)}`,
        steps: [{ text: kind === 'tri' ? <>First the base. The triangle is half of {e.a} times {e.k}: that is {num(B)}.</> : <>First the base. {e.a} plus {e.b}, times {e.k}, and half of that is {num(B)}.</>, pic: <Prm e={e} glass s={{ bs: 1 }} B={`B = ${num(B)}`} />, work: [bn(`B = ${w} = ${num(B)}`, 'is')] }, { text: <>Now times the height: {num(B)} times {e.h} is <V>{num(v)}</V>.</>, pic: <Prm e={e} glass s={{ f: 1 }} />, work: [bn(`V = ${num(B)} · ${e.h} = ${num(v)}`, 'is', true)] }] };
    }
    case 'cut': {
      const c = r.pick(CUT), up = r.int(0, 1) === 1, v = up ? c.up : c.flat, st = up ? 1 : 0;
      return { kind, ask: <>We cut {c.name} {up ? 'upright, from the top straight down' : 'flat, like a table top'}. <Hl>What shape do we see at the cut?</Hl></>, pic: <Cut b={c.b} s={{ c: 0.45, st, pl: 1 }} />, ans: { t: 'choice', v, opts: r.shuffle([...new Set([v, 'a rectangle', 'a triangle', 'a square', 'a circle'])].slice(0, 5).filter(o => o === v || !(v === 'a rectangle' && o === 'a square') && !(v === 'a square' && o === 'a rectangle'))) }, answer: v,
        steps: [{ text: <>{c.why[st]}: <V>{v}</V>.</>, pic: <Cut b={c.b} s={{ c: 0.45, st, pl: 1, up: 1 }} />, work: [bn(v, 'shows', true)] }].map(s => (up && c.up === 'a triangle' ? { ...s, work: [bn(v, 'meet', true)] } : s)) };
    }
    case 'peri': {
      const e = { ...r.pick(ROUND), h: r.int(3, 9) }, W = wallsOf(e), P = W.reduce((a, b) => a + b, 0), v = P * e.h;
      return { kind, ask: <>The sides of the base are {W.slice(0, -1).join(', ')} and {W[W.length - 1]} inches, and the prism is {e.h} inches high. <Hl>How many square inches are all its sides, without the two bases?</Hl></>, pic: <Around e={e} s={{}} />, ans: { t: 'num', v }, answer: `${P} · ${e.h} = ${v}`,
        steps: [{ text: <>Unroll them: one long rectangle, as long as the way around the base. {W.join(' plus ')} is {P}.</>, pic: <Around e={e} s={{ t: 1 }} />, work: [bn(`P = ${W.join(' + ')} = ${P}`, 'is')] }, { text: <>It is {e.h} high: {P} times {e.h} is <V>{v}</V>.</>, pic: <Around e={e} s={{ t: 1, ar: 1 }} />, work: [bn(`P · h = ${P} · ${e.h} = ${v}`, 'is', true)] }] };
    }
    case 'back': case 'backb': {
      const e = r.int(0, 1) ? tri(r, 9) : trap(r, 8), B = baseOf(e), v0 = B * e.h, b = kind === 'backb';
      return { kind, ask: b ? <>A prism is {e.h} inches high, and its volume is {num(v0)} cubic inches. <Hl>How many square inches is its base?</Hl></> : <>The volume of a prism is {num(v0)} cubic inches, and its base has {num(B)} square inches. <Hl>How many inches high is it?</Hl></>, pic: b ? <Prm e={e} bare glass s={{ bs: 1 }} B="B = ?" /> : <Prm e={e} bare glass s={{ bs: 1 }} B={`B = ${num(B)}`} />, ans: { t: 'num', v: b ? B : e.h }, answer: `${num(v0)} ÷ ${num(b ? e.h : B)} = ${num(b ? B : e.h)}`,
        steps: [{ text: b ? <>The volume is the base times the height. So the base is {num(v0)} divided by {e.h}, that is <V>{num(B)}</V>.</> : <>A layer 1 inch high has {num(B)}. How many layers make {num(v0)}? Divided by {num(B)} it is <V>{e.h}</V>.</>, pic: <Prm e={e} bare glass s={{ f: 1 }} />, work: [bn(b ? `B = V ÷ h = ${num(v0)} ÷ ${e.h} = ${num(B)}` : `h = V ÷ B = ${num(v0)} ÷ ${num(B)} = ${e.h}`, 'is', true)] }] };
    }
    case 'parts': {
      const e: House = { a: 2 * r.int(2, 5), w: r.int(5, 12), h: r.int(3, 6), r: r.int(2, 5) }, X = e.a * e.w * e.h, T = (e.a * e.r) / 2, Y = T * e.w, v = X + Y;
      return { kind, ask: <>A shed is {e.a} feet wide and {e.w} feet long. Its walls are {e.h} feet high, and the roof goes up {e.r} feet more. <Hl>How many cubic feet are in it?</Hl></>, pic: <Hut e={e} s={{}} />, ans: { t: 'num', v }, answer: `${X} + ${Y} = ${v}`,
        steps: [{ text: <>Take it apart. The box is {e.a} times {e.w} times {e.h}, that is {X}.</>, pic: <Hut e={e} s={{ ap: 1, on: 1 }} />, work: [bn(`${e.a} · ${e.w} · ${e.h} = ${X}`, 'that')] }, { text: <>The roof lies on its side. Its base is the triangle, half of {e.a} times {e.r}, and that is {T}. Times {e.w} it makes {Y}.</>, pic: <Hut e={e} s={{ ap: 1, on: 2 }} />, work: [bn(`B = ${e.a} · ${e.r} ÷ 2 = ${T}`, 'half'), bn(`${T} · ${e.w} = ${Y}`, 'makes')] }, { text: <>Together it is {X} plus {Y}, that is <V>{v}</V>.</>, pic: <Hut e={e} s={{}} />, work: [bn(`V = ${X} + ${Y} = ${v}`, 'that', true)] }] };
    }
    case 'surf': {
      const e = { ...r.pick(ROUND), h: r.int(3, hard ? 10 : 7) }, W = wallsOf(e), P = W.reduce((a, b) => a + b, 0), B = baseOf(e), v = P * e.h + 2 * B;
      return { kind, ask: <>The way around the base of a prism is {P} inches. The base has {num(B)} square inches, and the prism is {e.h} inches high. <Hl>How many square inches is its surface area?</Hl></>, pic: <Around e={e} s={{}} />, ans: { t: 'num', v }, answer: `SA = ${P} · ${e.h} + 2 · ${num(B)} = ${num(v)}`,
        steps: [{ text: <>Unroll the sides: one long rectangle, {P} by {e.h}. That is {P * e.h}.</>, pic: <Around e={e} s={{ t: 1 }} />, work: [bn(`P · h = ${P} · ${e.h} = ${P * e.h}`, 'is')] }, { text: <>And the two bases are {num(2 * B)}. All together: <V>{num(v)}</V>.</>, pic: <Around e={e} s={{ t: 1, ar: 1 }} />, work: [bn(`2 · B = 2 · ${num(B)} = ${num(2 * B)}`, 'two'), bn(`SA = ${P * e.h} + ${num(2 * B)} = ${num(v)}`, 'together', true)] }] };
    }
    case 'pool': {
      const a = r.int(2, 4), b = a + 2 * r.int(1, 3), e: Pool = { a, b, L: r.pick([10, 12, 15, 20]), w: r.pick([5, 6, 8, 10]) }, B = ((a + b) * e.L) / 2, v = B * e.w;
      return { kind, ask: <>A pool is {e.L} feet long and {e.w} feet wide. At one end it is {a} feet deep, at the other end {b} feet. <Hl>How many cubic feet of water fill it?</Hl></>, pic: <PoolFig e={e} />, ans: { t: 'num', v }, answer: `(${a} + ${b}) · ${e.L} ÷ 2 = ${B}, ${B} · ${e.w} = ${v}`,
        steps: [{ text: <>The pool is a prism, lying on its side. Its base is the wall in front, a trapezoid: {a} plus {b}, times {e.L}, and half of that is {B}.</>, pic: <PoolFig e={e} />, work: [bn(`B = (${a} + ${b}) · ${e.L} ÷ 2 = ${B}`, 'half')] }, { text: <>Its height goes across the pool: {e.w}. So {B} times {e.w}, that is <V>{v}</V>.</>, pic: <PoolFig e={e} />, work: [bn(`V = ${B} · ${e.w} = ${v}`, 'that', true)] }] };
    }
    case 'stair': {
      const k = r.int(3, 6), e: Stair = { l: k + r.int(2, 5), k, w: r.int(3, 8), h: r.int(2, 4) }, X = e.l * e.w * e.h, Y = k * e.w * e.h, v = X + Y;
      return { kind, ask: <>Two steps are made of stone. The lower one is {e.l} feet long, the upper one {k} feet. Both are {e.w} feet wide and {e.h} feet high. <Hl>How many cubic feet of stone is that?</Hl></>, pic: <Steps e={e} s={{}} />, ans: { t: 'num', v }, answer: `${X} + ${Y} = ${v}`,
        steps: [{ text: <>Take them apart: two boxes. The lower one is {e.l} times {e.w} times {e.h}, that is {X}.</>, pic: <Steps e={e} s={{ ap: 1, on: 1 }} />, work: [bn(`${e.l} · ${e.w} · ${e.h} = ${X}`, 'that')] }, { text: <>The upper one is {k} times {e.w} times {e.h}, that is {Y}. Together they have <V>{v}</V>.</>, pic: <Steps e={e} s={{ ap: 1 }} />, work: [bn(`${k} · ${e.w} · ${e.h} = ${Y}`, 'that'), bn(`V = ${X} + ${Y} = ${v}`, 'Together', true)] }] };
    }
    case 'cloth': {
      const e = r.pick(TENTS), { a, k, s, L } = e, T = a * k, v = T + 2 * s * L;
      return { kind, ask: <>A tent has no floor. It is {a} feet wide and {L} feet long. Its two ends are triangles {k} feet high, and its slanted sides are {s} feet. <Hl>How many square feet of cloth is it?</Hl></>, pic: <TentNet e={e} s={{}} />, ans: { t: 'num', v }, answer: `${T} + ${2 * s * L} = ${v}`,
        steps: [{ text: <>The two ends together are {a} times {k}, that is {T}.</>, pic: <TentNet e={e} s={{ t: 1, ar: 1, on: 1 }} />, work: [bn(`2 · ${a} · ${k} ÷ 2 = ${T}`, 'that')] }, { text: <>The two slanted sides are {s} times {L} each: {2 * s * L}. And no floor! So it is <V>{v}</V>.</>, pic: <TentNet e={e} s={{ t: 1, ar: 1, on: 3 }} />, work: [bn(`2 · ${s} · ${L} = ${2 * s * L}`, 'each'), bn(`${T} + ${2 * s * L} = ${v}`, 'is', true)] }] };
    }
    case 'twice': {
      const k = r.int(2, 4), vol = r.int(0, 1) === 1, v = vol ? k ** 3 : k * k;
      return { kind, ask: <>Every side of a box gets {k} times as long. <Hl>How many times as {vol ? 'much fits into it' : 'much paper covers it'}?</Hl></>, pic: <Grown k={k} />, ans: { t: 'num', v }, answer: vol ? `${k} · ${k} · ${k} = ${v}` : `${k} · ${k} = ${v}`,
        steps: [{ text: vol ? <>It is {k} times as long, {k} times as wide, and {k} times as high. {k} times {k} times {k} is <V>{v}</V>.</> : <>Every face gets {k} times as long and {k} times as wide. {k} times {k} is <V>{v}</V>. And that goes for all of them.</>, pic: <Grown k={k} />, work: [bn(vol ? `${k} · ${k} · ${k} = ${v}` : `${k} · ${k} = ${v}`, 'is', true)] }] };
    }
    case 'slip': {
      const w0 = r.int(0, 4), e = tri(r, 9), B = baseOf(e), who = r.pick(NAMES), none = 'No mistake', R = { ...r.pick(ROUND.filter(x => !x.b)), h: r.int(4, 9) }, W = wallsOf(R), P = W.reduce((a, b) => a + b, 0), RB = baseOf(R), pr = `a prism ${e.h} high, its base a triangle ${e.a} by ${e.k}`;
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w0 === 0 ? [`the volume of ${pr}`, [`B = ${e.a} · ${e.k}`, `B = ${e.a * e.k}`, `V = ${e.a * e.k} · ${e.h} = ${e.a * e.k * e.h}`], 0, <>In line 1 the half is missing. A triangle is only half of the rectangle: {num(B)}.</>, `V = ${num(B)} · ${e.h} = ${num(B * e.h)}`]
        : w0 === 1 ? [`the volume of ${pr}`, [`B = ${e.a} · ${e.k} ÷ 2`, `B = ${num(B)}`, `V = ${num(B)} + ${e.h} = ${num(B + e.h)}`], 2, <>In line 3 there must be times: {e.h} layers of {num(B)}.</>, `V = ${num(B)} · ${e.h} = ${num(B * e.h)}`]
          : w0 === 2 ? [`the surface area of a prism. It is ${R.h} high, the way around its base is ${P}, and the base has ${num(RB)}`, [`P · h = ${P} · ${R.h} = ${P * R.h}`, `SA = ${P * R.h} + ${num(RB)}`, `SA = ${num(P * R.h + RB)}`], 1, <>In line 2 there is only one base. A prism has two of them.</>, `SA = ${P * R.h} + ${num(2 * RB)} = ${num(P * R.h + 2 * RB)}`]
            : w0 === 3 ? [`how high a prism is: its volume is ${num(B * e.h)}, its base ${num(B)}`, ['V = B · h', `h = ${num(B * e.h)} · ${num(B)}`, `h = ${num(B * e.h * B)}`], 1, <>In line 2 there must be divided by. We go back from the volume to the height.</>, `h = ${num(B * e.h)} ÷ ${num(B)} = ${e.h}`]
              : [`the volume of ${pr}`, [`B = ${e.a} · ${e.k} ÷ 2`, `B = ${num(B)}`, `V = ${num(B)} · ${e.h} = ${num(B * e.h)}`], -1, <>The base first, with its half, then times the height. Every line is right.</>, `V = ${num(B * e.h)}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: ['Line 1', 'Line 2', 'Line 3', none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {BxEl({ t: right })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [bn(right, 'answer', true)] }] };
    }
  }
}
export const PR_LEVELS: { id: string; label: string; color: string; kinds: PrKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['base', 'bh', 'tri', 'cut'], lv: 0, what: 'the base, times the height, and a cut' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['tri', 'trap', 'peri', 'cut', 'back'], lv: 1, what: 'trapezoids, all the sides, back to the height' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['parts', 'surf', 'backb', 'trap', 'back', 'slip'], lv: 2, what: 'two parts, surface area, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['pool', 'stair', 'cloth', 'twice', 'surf', 'slip'], lv: 3, what: 'pools, steps, tents, find the mistake' },
];
