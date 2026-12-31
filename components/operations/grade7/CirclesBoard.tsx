"use client";

// (it. 1219) Circles, grade 7 (7.G.4): the radius and the diameter, what π is, around it, inside it, from the edge back to the radius, half a circle. The board:
// grade8/eqBoard.tsx
import { useMemo, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, GREEN, answer, tick, type EqCase, type EqLook, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X } from '../grade8/eqGeo';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { A_C, CI_C, CiEl, D_C, E_C, EdgeFig, PI, PartFig, PartsFig, QUARTERS, R_C, RollFig, SliceFig, aroundOf, insideOf, makeCircle, n2, r2, type Circle, type EdgeLook, type PartLook, type PartsLook, type RollLook, type SliceLook } from './ciGeo';
import { backStory, edgeStory, halfStory, partsStory, piStory, sliceStory } from './ciStory';

const mem = shellMem();
type Room = { w: number; h: number };
const again = (s: EqLook, at: number, note: string): EqStep => ({ s, at, key: 'Start again', icon: 'again', c: EQ_N, note });
const made = (name: string, c: string, texts: string[], fig: (s: EqLook, q: Room) => ReactNode, rest: Omit<EqCase, 'name' | 'c' | 'said' | 'fig'>): EqCase => ({ name, c, said: at => <CiEl t={texts[Math.min(at, texts.length - 1)]} />, fig: (s, k, near) => fig(s, { w: (near ? 460 : 640) * k, h: 290 * k }), ...rest });
const E = (t: string) => <CiEl t={t} />, big = (k: string, t: ReactNode) => ({ id: 'ans', big: true, answer: true, k, kc: GREEN, l: answer(t) }), same = (v: number): [number, number] => [v, v];

function partsCase(e: Circle, name: string, c: string): EqCase {
  const { r } = e;
  return made(name, c, [`r = ${r}`, `r = ${r}`, `d = 2 · ${r} = ${2 * r}`], (s, q) => <PartsFig e={e} s={s as PartsLook} {...q} />, { story: k => partsStory(e, k),
    lines: [{ head: name, c, l: 'every point as far from the center' }, { id: 'r', k: 'radius', kc: R_C, l: 'from the center to the edge' }, { id: 'd', k: 'diameter', kc: D_C, l: 'straight across, through the center' }, big('two radii', E(`d = 2 · r = ${2 * r}`)), { id: 'chk', k: 'back', kc: '#e2e8f0', l: nw(<>{E(`r = ${2 * r} ÷ 2 = ${r}`)} {tick}</>) }],
    steps: [{ s: { xv: r }, at: 0, key: 'Turn it around', icon: 'again', c: EQ_X, note: 'One end stays in the center.' }, { s: { tr: 1, xv: r }, at: 1, key: 'Go straight across', icon: 'share', c: EQ_OK, note: 'Its end drew the circle.' }, again({ tr: 1, di: 1, xv: r }, 2, 'The diameter is two radii.')],
    tries: { sides: same, plate: v => [true, `d = ${2 * v}`], look: v => ({ r: v, tr: 1, di: 1 }), name: v => `r = ${num(v)}`, note: v => `With r = ${num(v)}, it is ${2 * v} across.`, lo: 3, hi: 5, step: 0.5 } });
}
function piCase(e: Circle, name: string, c: string): EqCase {
  const d = e.r;
  return made(name, c, ['C ÷ d = ?', 'C ÷ d = π ≈ 3.14'], (s, q) => <RollFig d={d} s={s as RollLook} {...q} />, { story: k => piStory(e, k),
    lines: [{ head: name, c, l: 'a wheel rolls around once' }, { id: 'd', k: 'across', kc: D_C, l: E(`d = ${num(d)}`) }, { id: 'fit', k: 'on the ground', kc: E_C, l: '3 diameters, and a bit' }, big('how many times', E('π ≈ 3.14')), { id: 'any', k: 'any circle', kc: '#e2e8f0', l: nw(<>always 3.14 {tick}</>) }],
    steps: [{ s: { xv: d }, at: 0, key: 'Roll it once', icon: 'again', c: EQ_X, note: 'Its edge is wet with paint.' }, again({ roll: 1, xv: d }, 1, '3 diameters, and a bit more: π.')],
    tries: { sides: same, plate: v => [true, `${n2(PI * v)} ÷ ${num(v)} = π`], look: v => ({ d: v, roll: 1 }), name: v => `d = ${num(v)}`, note: v => `${num(v)} across, ${n2(PI * v)} around: always 3.14 times.`, lo: 2, hi: 4, step: 0.5 } });
}
function edgeCase(e: Circle, name: string, c: string): EqCase {
  const d = e.r, C = aroundOf(d);
  return made(name, c, ['C = ?', `C = π · ${d}`, `C = 3.14 · ${d} = ${n2(C)}`], (s, q) => <EdgeFig d={s.dd ?? d} s={s as EdgeLook} {...q} />, { story: k => edgeStory(e, k),
    lines: [{ head: name, c, l: 'the circumference, C' }, { id: 'q', k: 'we know', kc: D_C, l: E(`d = ${d}`) }, { id: 'rule', k: 'the rule', kc: E_C, l: E('C = π · d') }, big(`3.14 · ${d}`, E(`C = ${n2(C)}`)), { id: 'two', k: 'with the radius', kc: R_C, l: E('C = 2 · π · r') }],
    steps: [{ s: { xv: d }, at: 0, key: 'Open the edge', icon: 'share', c: EQ_X, note: 'Like a string, until it lies straight.' }, { s: { t: 1, xv: d }, at: 0, key: 'Measure it with d', icon: 'check', c: EQ_OK, note: 'How many diameters are on it?' }, again({ t: 1, di: 1, xv: d }, 2, 'π diameters: 3 of them, and a bit.')],
    tries: { sides: same, plate: v => [true, `C = ${n2(aroundOf(v))}`], look: v => ({ dd: v, t: 1, di: 1 }), name: v => `d = ${v}`, note: v => `3.14 · ${v} = ${n2(aroundOf(v))}`, lo: 2, hi: 12, step: 1 } });
}
function sliceCase(e: Circle, name: string, c: string): EqCase {
  const { r } = e, A = insideOf(r);
  return made(name, c, ['A = ?', 'A = π · r · r = π · r²', `A = 3.14 · ${r} · ${r} = ${n2(A)}`], (s, q) => <SliceFig e={e} s={s as SliceLook} {...q} />, { story: k => sliceStory(e, k),
    lines: [{ head: name, c, l: 'slices in a row: a rectangle' }, { id: 'q', k: 'we know', kc: R_C, l: E(`r = ${r}`) }, { id: 'half', k: 'half of the edge', kc: E_C, l: E(`π · r = ${n2(PI * r)}`) }, { id: 'rule', k: 'long times high', kc: A_C, l: E('A = π · r · r = π · r²') }, big(`3.14 · ${r} · ${r}`, E(`A = ${n2(A)}`))],
    steps: [{ s: { xv: 8 }, at: 0, key: 'Cut it into slices', icon: 'share', c: EQ_X, note: 'Like a pizza.' }, { s: { sl: 1, xv: 8 }, at: 0, key: 'Stand them in a row', icon: 'box', c: EQ_OK, note: 'Eight slices, nothing is lost.' }, { s: { sl: 1, m: 1, xv: 8 }, at: 0, key: 'Cut it thinner', icon: 'share', c: EQ_X, note: 'One up, one down: a bit wavy.' }, { s: { n: 24, sl: 1, m: 1, xv: 24 }, at: 0, key: 'How long, how high?', icon: 'check', c: EQ_OK, note: 'Now it is almost a rectangle.' }, again({ n: 24, sl: 1, m: 1, box: 1, xv: 24 }, 2, 'Half of the edge long, r high.')],
    tries: { sides: same, plate: v => [v >= 16, v >= 16 ? 'a rectangle' : 'wavy'], look: v => ({ n: v, sl: 1, m: 1, box: 1 }), name: v => `${v} slices`, note: v => (v >= 16 ? 'The more slices, the straighter it is.' : 'Try more slices.'), lo: 4, hi: 32, step: 4 } });
}
function backCase(e: Circle, name: string, c: string): EqCase {
  const { r } = e, d = 2 * r, C = aroundOf(d), rOf = (v: number) => Math.round(v / PI) / 2;
  return made(name, c, [`C = ${n2(C)}`, `d = ${n2(C)} ÷ 3.14 = ${d}`, `r = ${d} ÷ 2 = ${r}`, `A = 3.14 · ${r} · ${r} = ${n2(insideOf(r))}`], (s, q) => <EdgeFig d={s.dd ?? d} s={s as EdgeLook} {...q} />, { story: k => backStory(e, k), from: { t: 1, hid: 1 },
    lines: [{ head: name, c, l: 'from the edge to the radius' }, { id: 'q', k: 'we know', kc: E_C, l: E(`C = ${n2(C)}`) }, { id: 'd', k: '÷ 3.14', kc: D_C, l: E(`d = ${d}`) }, { id: 'r', k: '÷ 2', kc: R_C, l: E(`r = ${r}`) }, big(`3.14 · ${r} · ${r}`, E(`A = ${n2(insideOf(r))}`))],
    steps: [{ s: { t: 1, hid: 1, xv: r2(C) }, at: 0, key: 'Divide by 3.14', icon: 'share', c: EQ_X, note: 'A string that went once around.' }, { s: { t: 1, di: 1, xv: r2(C) }, at: 1, key: 'Bend it back', icon: 'again', c: EQ_OK, note: 'That is the diameter.' }, { s: { t: 0, ra: 1, xv: r2(C) }, at: 2, key: 'What is inside?', icon: 'box', c: EQ_X, note: 'Half of the diameter: the radius.' }, again({ t: 0, ra: 1, ar: 1, xv: r2(C) }, 3, 'From the edge to the area.')],
    tries: { sides: same, plate: v => [true, `r = ${num(rOf(v))}`], look: v => ({ dd: 2 * rOf(v), t: 0, ra: 1 }), name: v => `C = ${n2(v)}`, note: v => `${n2(v)} ÷ 3.14 = ${num(2 * rOf(v))}, and half of that is ${num(rOf(v))}.`, lo: r2(4 * PI), hi: r2(14 * PI), step: r2(2 * PI) } });
}
function halfCase(e: Circle, name: string, c: string): EqCase {
  const { r } = e, C = aroundOf(2 * r), A = insideOf(r), curve = (q: number) => (C * q) / 4, round = (q: number) => curve(q) + (q === 4 ? 0 : 2 * r);
  return made(name, c, [`r = ${r}`, `${n2(C)} ÷ 2 = ${n2(C / 2)}`, `${n2(C / 2)} + ${2 * r} = ${n2(round(2))}`, `${n2(A)} ÷ 2 = ${n2(A / 2)}`], (s, q) => <PartFig e={e} s={s as PartLook} {...q} />, { story: k => halfStory(e, k), from: { q: 4 },
    lines: [{ head: name, c, l: 'a curve and a straight side' }, { id: 'q', k: 'we know', kc: R_C, l: E(`r = ${r}`) }, { id: 'c', k: 'the curve', kc: E_C, l: `${n2(C)} ÷ 2 = ${n2(C / 2)}` }, { id: 's', k: 'the straight side', kc: R_C, l: E(`d = ${2 * r}`) }, big('around it', `${n2(C / 2)} + ${2 * r} = ${n2(round(2))}`), { id: 'a', k: 'inside it', kc: A_C, l: `${n2(A)} ÷ 2 = ${n2(A / 2)}` }],
    steps: [{ s: { q: 4, xv: 4 }, at: 0, key: 'Cut it in half', icon: 'share', c: EQ_X, note: 'A whole circle.' }, { s: { q: 2, xv: 2 }, at: 0, key: 'Walk along the curve', icon: 'again', c: EQ_OK, note: 'How far is it around now?' }, { s: { q: 2, e: 1, xv: 2 }, at: 1, key: 'And the straight side', icon: 'plus', c: EQ_X, note: 'Half of the way around. But we are not back yet!' }, { s: { q: 2, e: 1, st: 1, xv: 2 }, at: 2, key: 'What is inside?', icon: 'box', c: EQ_OK, note: 'The curve and the diameter.' }, again({ q: 2, e: 1, st: 1, ar: 1, xv: 2 }, 3, 'Half of the circle, half of the area.')],
    tries: { sides: same, plate: v => [true, n2(round(v))], look: v => ({ q: v, e: 1, st: 1, ar: 1 }), name: v => (v === 4 ? 'whole' : v === 3 ? '3 quarters' : v === 2 ? 'half' : '1 quarter'), note: v => `${QUARTERS[v][0].toUpperCase()}${QUARTERS[v].slice(1)}: ${n2(round(v))} around it, ${n2((A * v) / 4)} inside.`, lo: 1, hi: 4, step: 1 } });
}

export default function CirclesBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 7019 + 5);
    return [partsCase(makeCircle(g, 3, 5), 'Radius, diameter', CI_C), piCase({ r: g.pick([2.5, 3, 3.5, 4]) }, 'Pi', '#b9a3e3'), edgeCase({ r: g.pick([4, 6, 8, 10, 12]) }, 'Around it', '#e3b85f'), sliceCase(makeCircle(g, 2, 9), 'Inside it', '#79bfa1'), backCase(makeCircle(g, 2, 7), 'Back to r', '#7db4dc'), halfCase({ r: g.pick([2, 3, 4, 5, 6, 10]) }, 'Half a circle', '#dd94a6')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
