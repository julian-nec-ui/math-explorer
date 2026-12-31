"use client";

// (it. 1221) Prisms, grade 7 (7.G.3, 7.G.6): any base times the height, two parts put together, the sides unrolled, cut through, back to the height. The board:
// grade8/eqBoard.tsx; the pictures: grade6/bxGeo.tsx (the same bodies as Boxes)
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, GREEN, answer, tick, type EqCase } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { E, again, byHand, made } from '../grade6/BoxesBoard';
import { topOf } from '../grade6/bxStory';
import { B_C, BodyFig, CutFig, H_C, L_C, NetFig, PR_C, P_C, PairFig, R_C, S_C, V_C, W_C, boxOf, pyrOf, trapOf, triOf, type Body, type BodyLook, type CutLook, type NetDim, type NetLook, type Pair, type PairLook } from '../grade6/bxGeo';
import { aroundStory, baseStory, cutStory, houseStory, tallStory, type House, type Prism } from './prStory';

const mem = shellMem();
const big = (k: string, t: string) => ({ id: 'ans', big: true, answer: true, k, kc: GREEN, l: answer(E(t)) }), same = (v: number): [number, number] => [v, v];
/** the area of a prism's base, and how it is found */
export const baseOf = (e: Prism): number => (e.b ? ((e.a + e.b) * e.k) / 2 : (e.a * e.k) / 2);
export const baseWork = (e: Prism): string => (e.b ? `(${e.a} + ${e.b}) · ${e.k} ÷ 2` : `${e.a} · ${e.k} ÷ 2`);
export const prismBody = (e: Prism): Body => (e.b ? trapOf(e.a, e.b, e.k, e.h) : triOf(e.a, e.k, e.h));
function baseCase(e: Prism, name: string, c: string): EqCase {
  const B = baseOf(e), V = B * e.h, b = prismBody(e), kind = e.b ? 'a trapezoid' : 'a triangle';
  return made(name, c, ['V = ?', `B = ${baseWork(e)} = ${num(B)}`, `V = B · h = ${num(B)} · ${e.h} = ${num(V)}`], (s, q) => <BodyFig glass={!s.lie} b={b} s={s as BodyLook} B={`B = ${num(B)}`} {...q} />, { story: k => baseStory(e, k), from: { lie: 1 },
    lines: [{ head: name, c, l: 'two bases alike, straight sides' }, { id: 'k', k: 'the base', kc: B_C, l: kind }, { id: 'b', k: 'its area', kc: B_C, l: E(`B = ${num(B)}`) }, { id: 'h', k: 'how high', kc: H_C, l: E(`h = ${e.h}`) }, big(`${num(B)} · ${e.h}`, `V = ${num(V)}`), { id: 'rule', k: 'every prism', kc: V_C, l: E('V = B · h') }],
    steps: [{ s: { lie: 1, xv: e.h }, at: 0, key: 'Stand it up', icon: 'up', c: EQ_X, note: 'It lies on its side. Where is its base?' }, { s: { xv: e.h }, at: 0, key: 'Look at the base', icon: 'eye', c: EQ_OK, note: `Now it stands on its base, ${kind}.` }, { s: { bs: 1, xv: e.h }, at: 1, key: 'Fill it up', icon: 'box', c: EQ_X, note: `${num(B)} squares on the floor.` }, again({ bs: 1, f: 1, xv: e.h }, 2, `${e.h} layers of ${num(B)}.`)],
    tries: { sides: same, plate: v => [true, `V = ${num(B * v)}`], look: v => ({ lie: 0, bs: 1, f: 1, H: v }), name: v => `h = ${v}`, note: v => `${num(B)} · ${v} = ${num(B * v)}`, lo: 1, hi: 8, step: 1 } });
}
/** a house: a box and a roof on it; its front `a` wide, `w` deep */
export const housePair = ({ a, w, h, r }: House): Pair => ({ a: boxOf(a, w, h), b: { ...triOf(a, r, w, 0.5), c: [B_C, L_C, R_C, R_C] }, at: [0, w, h], lie: 1, gap: r * 0.9, label: 'a house: a box, and a roof on it', dims: [{ a: [0, 0, 0], b: [a, 0, 0], t: `${a}`, c: L_C, of: 0 }, { a: [a, 0, 0], b: [a, w, 0], t: `${w}`, c: W_C, of: 0 }, { a: [0, 0, 0], b: [0, 0, h], t: `${h}`, c: H_C, of: 0 }, { a: [a / 2, 0, h], b: [a / 2, 0, h + r], t: `${r}`, c: '#fff3cf', dash: true, of: 1 }] });
function houseCase(e: House, name: string, c: string): EqCase {
  const { a, w, h, r } = e, X = a * w * h, T = (a * r) / 2, Y = T * w;
  return made(name, c, ['V = ?', `${a} · ${w} · ${h} = ${X}`, `${num(T)} · ${w} = ${num(Y)}`, `V = ${X} + ${num(Y)} = ${num(X + Y)}`], (s, q) => <PairFig e={housePair(e)} s={s as PairLook} {...q} />, { story: k => houseStory(e, k),
    lines: [{ head: name, c, l: 'a box, and a prism on top' }, { id: 'x', k: 'the box', kc: L_C, l: nw(`${a} · ${w} · ${h} = ${X}`) }, { id: 't', k: 'the roof’s base', kc: B_C, l: nw(`${a} · ${r} ÷ 2 = ${num(T)}`) }, { id: 'y', k: 'the roof', kc: R_C, l: nw(`${num(T)} · ${w} = ${num(Y)}`) }, big('put together', `V = ${num(X + Y)}`)],
    steps: [{ s: {}, at: 0, key: 'Take it apart', icon: 'up', c: EQ_X, note: 'Which bodies do you see in it?' }, { s: { ap: 1, on: 1 }, at: 1, key: 'Now the roof', icon: 'next', c: EQ_OK, note: 'The box is easy.' }, { s: { ap: 1, on: 2 }, at: 2, key: 'Put it together', icon: 'plus', c: EQ_X, note: `The roof lies on its side: its base is the triangle, ${w} is its height.` }, again({}, 3, 'Two volumes, added.')],
  });
}
/** its sides unrolled: `W` how long each is */
export const wallsOf = (e: Prism): number[] => (e.b ? [e.a, e.k, e.b, Math.round(Math.hypot(e.a - e.b, e.k))] : [e.a, e.k, Math.round(Math.hypot(e.a, e.k))]);
export const wallNd = (e: Prism): NetDim[] => { const W = wallsOf(e), n = W.length, C = [L_C, W_C, L_C, R_C]; return [...W.slice(1).map((v, i): NetDim => [2 + i, 0, `${v}`, n === 3 && i === 1 ? R_C : C[i + 1]]), [n, 1, `${e.h}`, H_C]]; };
function aroundCase(e: Prism, name: string, c: string): EqCase {
  const W = wallsOf(e), P = W.reduce((x, y) => x + y, 0), B = baseOf(e), S = P * e.h + 2 * B, n = W.length;
  return made(name, c, ['SA = ?', `P · h = ${P} · ${e.h} = ${P * e.h}`, `SA = ${P * e.h} + 2 · ${num(B)} = ${num(S)}`], (s, q) => <NetFig roll b={prismBody(e)} s={s as NetLook} areas={{ 0: num(B), [n + 1]: num(B), ...Object.fromEntries(W.map((v, i) => [i + 1, `${v * e.h}`])) }} nd={wallNd(e)} {...q} />, { story: k => aroundStory(e, k),
    lines: [{ head: name, c, l: 'the sides, like a label on a can' }, { id: 'p', k: 'around the base', kc: P_C, l: nw(<>{E('P')} = {W.join(' + ')} = {P}</>) }, { id: 's', k: 'all the sides', kc: L_C, l: nw(`${P} · ${e.h} = ${P * e.h}`) }, { id: 'b', k: 'two bases', kc: B_C, l: nw(`2 · ${num(B)} = ${num(2 * B)}`) }, big('all together', `SA = ${num(S)}`), { id: 'rule', k: 'every prism', kc: S_C, l: E('SA = P · h + 2 · B') }],
    steps: [{ s: { xv: 0 }, at: 0, key: 'Unroll the sides', icon: 'net', c: EQ_X, note: 'Along one edge, all the way around.' }, { s: { t: 1, xv: 100 }, at: 0, key: 'How big are they?', icon: 'check', c: EQ_OK, note: 'The sides make one long rectangle!' }, { s: { t: 1, ar: 1, xv: 100 }, at: 1, key: 'And the two bases', icon: 'plus', c: EQ_X, note: `As long as the way around the base: ${P}.` }, again({ t: 1, ar: 1, xv: 100 }, 2, 'The long rectangle and two bases.')],
    tries: byHand(`SA = ${num(S)}`) });
}
export const CUTS: Body[] = [boxOf(4, 4, 5), pyrOf(4, 5.4)];
const FLAT = ['a square', 'a smaller square'], UP = ['a rectangle', 'a triangle'];
function cutCase(name: string, c: string): EqCase {
  return made(name, c, ['What is inside?', 'cut flat', 'cut upright'], (s, q) => <CutFig key={s.st ? 'u' : 'f'} bodies={CUTS} s={s as CutLook} names={s.st ? UP : FLAT} {...q} />, { story: cutStory,
    lines: [{ head: name, c, l: 'a cut makes a flat shape' }, { id: 'a', k: 'flat, a prism', kc: S_C, l: 'as its base, at every height' }, { id: 'b', k: 'flat, a pyramid', kc: S_C, l: 'as its base, but smaller' }, { id: 'c', k: 'upright, a prism', kc: S_C, l: 'a rectangle' }, { id: 'd', k: 'upright, a pyramid', kc: S_C, l: 'through the top: a triangle' }],
    steps: [{ s: { c: 0.4, xv: 40 }, at: 0, key: 'Cut them flat', icon: 'minus', c: EQ_X, note: 'A prism and a pyramid, on the same square.' }, { s: { c: 0.4, pl: 1, xv: 40 }, at: 1, key: 'Lift the top off', icon: 'up', c: EQ_OK, note: 'Which shapes will you see?' }, { s: { c: 0.4, pl: 1, up: 1, xv: 40 }, at: 1, key: 'Cut them upright', icon: 'share', c: EQ_X, note: 'Two squares, but one is smaller.' }, { s: { st: 1, pl: 1, xv: 40 }, at: 2, key: 'Take the front away', icon: 'move', c: EQ_OK, note: 'From the top straight down.' }, again({ st: 1, pl: 1, up: 1, xv: 40 }, 2, 'A rectangle, and a triangle.')],
    tries: { sides: same, plate: v => [true, v > 85 ? 'tiny' : v > 55 ? 'smaller' : v > 20 ? 'small' : 'almost as big'], look: v => ({ c: v / 100, pl: 1, up: 1, st: 0 }), name: () => 'how high', note: () => 'Higher up, the pyramid’s square gets smaller. The prism’s stays the same.', lo: 5, hi: 95, step: 5 } });
}
function tallCase(e: Prism, name: string, c: string): EqCase {
  const B = baseOf(e), V = B * e.h, top = topOf(e.h), b = prismBody({ ...e, h: top }), bd = { ...b, dims: b.dims.filter(d => d.c !== H_C) };
  return made(name, c, [`V = ${num(V)}`, `B = ${num(B)}`, `h = ${num(V)} ÷ ${num(B)} = ${e.h}`], (s, q) => <BodyFig glass water b={bd} s={s as BodyLook} B={`B = ${num(B)}`} note="a glass prism" {...q} />, { story: k => tallStory(e, k),
    lines: [{ head: name, c, l: 'from the volume to the height' }, { id: 'q', k: 'we know', kc: V_C, l: E(`V = ${num(V)}`) }, { id: 'b', k: 'the base', kc: B_C, l: nw(`${baseWork(e)} = ${num(B)}`) }, big(`${num(V)} ÷ ${num(B)}`, `h = ${e.h}`), { id: 'chk', k: 'check', kc: '#e2e8f0', l: nw(<>{num(B)} · {e.h} = {num(V)} {tick}</>) }],
    steps: [{ s: { xv: 0 }, at: 0, key: 'Look at the base', icon: 'eye', c: EQ_X, note: `An empty glass, and ${num(V)} cubic inches of water.` }, { s: { bs: 1, xv: 0 }, at: 1, key: 'Pour it in', icon: 'box', c: EQ_OK, note: `A layer 1 high takes ${num(B)}.` }, again({ bs: 1, f: e.h / top, xv: e.h }, 2, `${num(V)} ÷ ${num(B)}: ${e.h} layers.`)],
    tries: { sides: v => [B * v, V], look: v => ({ f: v / top, bs: 1 }), name: v => `h = ${v}`, plate: v => [v === e.h, `V = ${num(B * v)}`], note: v => (v === e.h ? `Yes: ${num(B)} · ${v} = ${num(V)}.` : `${num(B)} · ${v} = ${num(B * v)}, and we need ${num(V)}.`), lo: 0, hi: top, step: 1 } });
}
/** trapezoids and triangles whose slanted side is whole */
export const ROUND: Prism[] = [{ a: 4, k: 3, h: 5 }, { a: 4, k: 3, h: 6 }, { a: 8, k: 6, h: 5 }, { a: 7, b: 4, k: 4, h: 5 }, { a: 6, b: 3, k: 4, h: 5 }, { a: 8, b: 4, k: 3, h: 6 }];

export default function PrismsBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 7103 + 7);
    return [baseCase(g.pick([{ a: 6, k: 4, h: 5 }, { a: 5, k: 4, h: 6 }, { a: 6, k: 5, h: 4 }, { a: 7, b: 4, k: 4, h: 5 }, { a: 6, b: 4, k: 3, h: 6 }, { a: 8, k: 5, h: 5 }] as Prism[]), 'Any base', PR_C), houseCase(g.pick([{ a: 6, w: 8, h: 4, r: 3 }, { a: 6, w: 7, h: 5, r: 4 }, { a: 8, w: 9, h: 5, r: 3 }, { a: 4, w: 6, h: 3, r: 3 }]), 'Two parts', '#e0a182'), aroundCase(g.pick(ROUND), 'Around it', '#e3b85f'), cutCase('Cut it', '#dd94a6'), tallCase(g.pick([{ a: 6, k: 4, h: 5 }, { a: 5, k: 4, h: 6 }, { a: 6, k: 5, h: 3 }, { a: 7, b: 5, k: 4, h: 4 }, { a: 6, b: 4, k: 3, h: 5 }] as Prism[]), 'Back to h', '#7db4dc')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
