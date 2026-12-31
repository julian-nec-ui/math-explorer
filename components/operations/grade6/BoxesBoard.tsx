"use client";

// (it. 1220) Boxes, grade 6 (6.G.2, 6.G.4): filled with cubes, sides with a half, a box opened into its net, a tent, a pyramid, back to the height. The board:
// grade8/eqBoard.tsx; the pictures: bxGeo.tsx
import { useMemo, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, GREEN, answer, tick, type EqCase, type EqLook, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X } from '../grade8/eqGeo';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { BX_C, BodyFig, BxEl, FillFig, H_C, L_C, NetFig, S_C, V_C, W_C, B_C, boxOf, mix, pyrOf, triOf, type BodyLook, type FillLook, type NetDim, type NetLook, type Trio } from './bxGeo';
import { fillStory, halfStory, highStory, netStory, pyrStory, tentStory, topOf, type Pyr, type Tent } from './bxStory';

const mem = shellMem();
type Room = { w: number; h: number };
export const again = (s: EqLook, at: number, note: string): EqStep => ({ s, at, key: 'Start again', icon: 'again', c: EQ_N, note });
export const made = (name: string, c: string, texts: string[], fig: (s: EqLook, q: Room) => ReactNode, rest: Omit<EqCase, 'name' | 'c' | 'said' | 'fig'>): EqCase => ({ name, c, said: at => <BxEl t={texts[Math.min(at, texts.length - 1)]} />, fig: (s, k, near) => fig(s, { w: (near ? 460 : 640) * k, h: 290 * k }), ...rest });
export const E = (t: string) => <BxEl t={t} />, big = (k: string, t: ReactNode) => ({ id: 'ans', big: true, answer: true, k, kc: GREEN, l: answer(t) }), same = (v: number): [number, number] => [v, v];
/** a net opened by hand */
export const byHand = (whole: string): NonNullable<EqCase['tries']> => ({ sides: same, plate: v => [true, v === 100 ? whole : v ? 'open' : 'closed'], look: v => ({ t: v / 100, ar: v === 100 ? 1 : 0, on: 0 }), name: v => `${v}%`, note: v => (v === 100 ? 'Every face lies flat: now you see them all.' : 'Open it and close it, as slowly as you like.'), lo: 0, hi: 100, step: 5 });

function fillCase(e: Trio, name: string, c: string): EqCase {
  const [l, w, h] = e, B = l * w, V = B * h;
  return made(name, c, ['V = ?', `${l} · ${w} = ${B}`, `V = ${l} · ${w} · ${h} = ${V}`], (s, q) => <FillFig e={e} s={s as FillLook} {...q} />, { story: k => fillStory(e, k),
    lines: [{ head: name, c, l: 'how many cubes fit in the box?' }, { id: 'l', k: 'a row', kc: L_C, l: `${l} cubes` }, { id: 'w', k: 'a layer', kc: W_C, l: nw(`${w} rows of ${l}: ${B}`) }, { id: 'h', k: 'the box', kc: H_C, l: nw(`${h} layers of ${B}`) }, big(`${l} · ${w} · ${h}`, E(`V = ${V}`)), { id: 'rule', k: 'the rule', kc: V_C, l: E('V = l · w · h') }],
    steps: [{ s: { xv: h }, at: 0, key: 'Put in a row', icon: 'plus', c: EQ_X, note: 'Little cubes, 1 on every side.' }, { s: { row: 1, xv: h }, at: 0, key: 'Fill the layer', icon: 'share', c: EQ_OK, note: `A row: ${l} cubes.` }, { s: { row: 1, lay: 1, xv: h }, at: 1, key: 'Fill the box', icon: 'box', c: EQ_X, note: `${w} rows: one layer.` }, again({ row: 1, lay: 1, all: 1, xv: h }, 2, `${h} layers, all the same.`)],
    tries: { sides: same, plate: v => [true, `V = ${B * v}`], look: v => ({ H: v, row: 1, lay: 1, all: 1 }), name: v => `h = ${v}`, note: v => (v === 1 ? `One layer: ${B} cubes.` : `${v} layers of ${B}: ${B * v} cubes.`), lo: 1, hi: 6, step: 1 } });
}
function halfCase(e: Trio, name: string, c: string): EqCase {
  const [l, w, h] = e, V = l * w * h, n = 8 * V, M = [l, w, h].map(mix), at = (v: number) => v * w * h;
  return made(name, c, ['V = ?', `${n} ÷ 8 = ${mix(V)}`, `V = ${M.join(' · ')} = ${mix(V)}`], (s, q) => <FillFig half e={e} s={s as FillLook} {...q} />, { story: k => halfStory(e, k),
    lines: [{ head: name, c, l: 'sides that are not whole' }, { id: 'no', k: 'whole cubes', kc: L_C, l: 'they leave a gap' }, { id: 'sm', k: 'half as wide', kc: W_C, l: nw(`${2 * l} · ${2 * w} · ${2 * h} = ${n}`) }, { id: 'bl', k: '8 of them', kc: B_C, l: 'make one whole cube' }, big(`${n} ÷ 8`, E(`V = ${mix(V)}`)), { id: 'rule', k: 'or at once', kc: V_C, l: E(`${M.join(' · ')} = ${mix(V)}`) }],
    steps: [{ s: { xv: l }, at: 0, key: 'Put in whole cubes', icon: 'box', c: EQ_X, note: 'Do they fill it?' }, { s: { row: 1, lay: 1, all: 1, xv: l }, at: 0, key: 'Take smaller ones', icon: 'share', c: EQ_OK, note: 'There is a gap. No more fit in.' }, { s: { sm: 1, xv: l }, at: 0, key: 'How many make one?', icon: 'check', c: EQ_X, note: `${n} small ones, and no gap.` }, again({ sm: 1, bl: 1, xv: l }, 2, '2 long, 2 wide, 2 high: 8 make one.')],
    tries: { sides: same, plate: v => [true, `${n2s(at(v))}`], look: v => ({ L: v, sm: 1, bl: 0 }), name: v => `${v} long`, note: v => `${8 * at(v)} small cubes. Divided by 8, that is ${n2s(at(v))}.`, lo: 1, hi: 4, step: 0.5 } });
}
const n2s = (v: number): string => num(Math.round(v * 100) / 100);
/** a box's net: its lid on the right */
export const boxAreas = (l: number, w: number, h: number): Record<number, string> => ({ 0: `${l * w}`, 5: `${l * w}`, 1: `${l * h}`, 3: `${l * h}`, 2: `${w * h}`, 4: `${w * h}` });
export const boxNd = (l: number, w: number, h: number): NetDim[] => [[1, 2, `${l}`, L_C], [1, 3, `${h}`, H_C], [4, 2, `${w}`, W_C]];
function netCase(e: Trio, name: string, c: string): EqCase {
  const [l, w, h] = e, A = l * w, F = l * h, R = w * h, S = 2 * (A + F + R);
  return made(name, c, ['SA = ?', `SA = ${2 * A} + ${2 * F} + ${2 * R}`, `SA = ${S}`], (s, q) => <NetFig b={boxOf(l, w, h)} s={s as NetLook} areas={boxAreas(l, w, h)} nd={boxNd(l, w, h)} {...q} />, { story: k => netStory(e, k),
    lines: [{ head: name, c, l: 'six faces, two and two alike' }, { id: 'a', k: 'bottom, top', kc: B_C, l: nw(`2 · ${l} · ${w} = ${2 * A}`) }, { id: 'f', k: 'front, back', kc: L_C, l: nw(`2 · ${l} · ${h} = ${2 * F}`) }, { id: 'r', k: 'left, right', kc: W_C, l: nw(`2 · ${w} · ${h} = ${2 * R}`) }, big('all together', E(`SA = ${S}`)), { id: 'u', k: 'the surface area', kc: S_C, l: 'as much paper as covers it' }],
    steps: [{ s: { xv: 0 }, at: 0, key: 'Open the box', icon: 'net', c: EQ_X, note: 'Along its edges, until it lies flat.' }, { s: { t: 1, xv: 100 }, at: 0, key: 'How big are they?', icon: 'check', c: EQ_OK, note: 'This is its net: six rectangles.' }, { s: { t: 1, ar: 1, xv: 100 }, at: 1, key: 'Add them all', icon: 'plus', c: EQ_X, note: 'The same color, the same size.' }, again({ t: 1, ar: 1, xv: 100 }, 2, `${S} little squares cover the box.`)],
    tries: byHand(`SA = ${S}`) });
}
export const tentNd = ({ s, L }: Tent): NetDim[] => [[2, 0, `${s}`, W_C], [2, 1, `${L}`, H_C], [3, 0, `${s}`, W_C]];
export const tentOf = ({ a, k, L }: Tent) => { const b = triOf(a, k, L, 0.5, [`${a}`, `${k}`, `${L}`]); return { ...b, c: [b.c[0], b.c[1], b.c[2], b.c[2]] }; };
export const tentAreas = ({ a, k, s, L }: Tent): Record<number, string> => ({ 0: num((a * k) / 2), 4: num((a * k) / 2), 1: `${a * L}`, 2: `${s * L}`, 3: `${s * L}` });
function tentCase(e: Tent, name: string, c: string): EqCase {
  const { a, k, s, L } = e, T = a * k, S = T + a * L + 2 * s * L;
  return made(name, c, ['SA = ?', `SA = ${T} + ${a * L} + ${2 * s * L}`, `SA = ${S}`], (z, q) => <NetFig roll left={1} lie={1} b={tentOf(e)} s={z as NetLook} areas={tentAreas(e)} nd={tentNd(e)} {...q} />, { story: q => tentStory(e, q),
    lines: [{ head: name, c, l: 'two triangles, three rectangles' }, { id: 't', k: 'two triangles', kc: B_C, l: nw(`2 · ${a} · ${k} ÷ 2 = ${T}`) }, { id: 'f', k: 'the floor', kc: L_C, l: nw(`${a} · ${L} = ${a * L}`) }, { id: 'r', k: 'the roof', kc: W_C, l: nw(`2 · ${s} · ${L} = ${2 * s * L}`) }, big('all together', E(`SA = ${S}`))],
    steps: [{ s: { xv: 0 }, at: 0, key: 'Open the tent', icon: 'net', c: EQ_X, note: 'How much cloth is in it?' }, { s: { t: 1, xv: 100 }, at: 0, key: 'How big are they?', icon: 'check', c: EQ_OK, note: 'The floor stays, the rest opens around it.' }, { s: { t: 1, ar: 1, xv: 100 }, at: 1, key: 'Add them all', icon: 'plus', c: EQ_X, note: 'A triangle is half of a rectangle.' }, again({ t: 1, ar: 1, xv: 100 }, 2, `${S} square feet of cloth, with the floor.`)],
    tries: byHand(`SA = ${S}`) });
}
export const pyrAreas = ({ a, s }: Pyr): Record<number, string> => ({ 0: `${a * a}`, 1: '', 2: num((a * s) / 2), 3: num((a * s) / 2), 4: num((a * s) / 2) });
function pyrCase(e: Pyr, name: string, c: string): EqCase {
  const { a, s } = e, T = (a * s) / 2, S = a * a + 4 * T;
  return made(name, c, ['SA = ?', `${a} · ${s} ÷ 2 = ${num(T)}`, `SA = ${a * a} + 4 · ${num(T)} = ${num(S)}`], (z, q) => <NetFig b={pyrOf(a, s)} s={z as NetLook} slant={`${s}`} areas={pyrAreas(e)} {...q} />, { story: q => pyrStory(e, q),
    lines: [{ head: name, c, l: 'a square and four triangles' }, { id: 'b', k: 'the square', kc: B_C, l: nw(`${a} · ${a} = ${a * a}`) }, { id: 't', k: 'one triangle', kc: L_C, l: nw(`${a} · ${s} ÷ 2 = ${num(T)}`) }, { id: 'f', k: 'four of them', kc: L_C, l: nw(`4 · ${num(T)} = ${num(4 * T)}`) }, big('all together', E(`SA = ${num(S)}`))],
    steps: [{ s: { xv: 0 }, at: 0, key: 'Open the pyramid', icon: 'net', c: EQ_X, note: 'What is hidden under it?' }, { s: { t: 1, xv: 100 }, at: 0, key: 'How big are they?', icon: 'check', c: EQ_OK, note: 'Like a star: the square in the middle.' }, { s: { t: 1, ar: 1, xv: 100 }, at: 1, key: 'Add them all', icon: 'plus', c: EQ_X, note: `A triangle: ${a} long, ${s} high, and half of that.` }, again({ t: 1, ar: 1, xv: 100 }, 2, 'One square and four triangles.')],
    tries: byHand(`SA = ${num(S)}`) });
}
function highCase(e: Trio, name: string, c: string): EqCase {
  const [l, w, h] = e, B = l * w, V = B * h, top = topOf(h), b = boxOf(l, w, top, [`${l}`, `${w}`, '']);
  return made(name, c, [`V = ${V}`, `${l} · ${w} = ${B}`, `h = ${V} ÷ ${B} = ${h}`], (s, q) => <BodyFig glass water b={b} s={s as BodyLook} B={`${B}`} note={`a tank, ${l} by ${w}`} {...q} />, { story: k => highStory(e, k),
    lines: [{ head: name, c, l: 'how high does the water go?' }, { id: 'q', k: 'we know', kc: V_C, l: nw(<>{E(`V = ${V}`)}, {l} by {w}</>) }, { id: 'b', k: 'one layer', kc: B_C, l: nw(`${l} · ${w} = ${B}`) }, big(`${V} ÷ ${B}`, E(`h = ${h}`)), { id: 'chk', k: 'check', kc: '#e2e8f0', l: nw(<>{l} · {w} · {h} = {V} {tick}</>) }],
    steps: [{ s: { xv: 0 }, at: 0, key: 'Look at the bottom', icon: 'eye', c: EQ_X, note: `A glass tank, and ${V} cubes of water.` }, { s: { bs: 1, xv: 0 }, at: 1, key: 'Pour it in', icon: 'box', c: EQ_OK, note: `A layer 1 high takes ${B}.` }, again({ bs: 1, f: h / top, xv: h }, 2, `${V} ÷ ${B}: ${h} layers.`)],
    tries: { sides: v => [B * v, V], look: v => ({ f: v / top, bs: 1 }), name: v => `h = ${v}`, plate: v => [v === h, `V = ${B * v}`], note: v => (v === h ? `Yes: ${B} · ${h} = ${V}.` : `${B} · ${v} = ${B * v}, and we need ${V}.`), lo: 0, hi: top, step: 1 } });
}

export default function BoxesBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6217 + 3), [w5, h5] = g.pick([[1.5, 2], [2.5, 2], [2, 1.5]] as const);
    const net = g.pick([[5, 3, 2], [4, 3, 2], [6, 4, 3], [6, 3, 2], [5, 4, 3], [5, 4, 2]] as const);
    return [fillCase([g.int(3, 5), g.int(2, 4), g.int(2, 4)], 'Fill it', BX_C), halfCase([g.pick([1.5, 2.5, 3.5]), w5, h5], 'Half cubes', '#8fcfb3'), netCase(net, 'Open a box', '#e3b85f'), tentCase(g.pick(TENTS), 'A tent', '#e0a182'), pyrCase(g.pick(PYRS), 'A pyramid', '#7db4dc'), highCase([g.int(3, 6), g.int(2, 4), g.int(2, 6)], 'How high?', '#b9a3e3')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
/** triangles with whole sides: 3-4-5 and 5-12-13, two of them back to back */
export const TENTS: Tent[] = [{ a: 6, k: 4, s: 5, L: 8 }, { a: 6, k: 4, s: 5, L: 7 }, { a: 8, k: 3, s: 5, L: 6 }, { a: 8, k: 3, s: 5, L: 7 }, { a: 6, k: 4, s: 5, L: 6 }];
export const PYRS: Pyr[] = [{ a: 6, s: 5 }, { a: 4, s: 5 }, { a: 6, s: 8 }, { a: 4, s: 6 }, { a: 8, s: 7 }, { a: 5, s: 6 }];
