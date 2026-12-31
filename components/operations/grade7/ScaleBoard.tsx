"use client";

// (it. 1228) Scale Drawings, grade 7 (7.G.1): a plan and the room, back onto paper, the scale factor, what an area does, one thing drawn at another scale, a map. The big
// figure's corner can be moved with a finger. The board: grade8/eqBoard.tsx; the pictures: sdGeo.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, type EqCase } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made, same } from '../grade6/NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, Z_C } from '../grade6/nlGeo';
import { BarsFig, MapFig, RectsFig, SD_C, type BarsLook, type MapLook, type OnRects, type RectLook } from './sdGeo';
import { againStory, areaStory, backStory, factorStory, mapStory, planStory, type Again, type Grown, type Plan, type Way } from './sdStory';

const mem = shellMem(), WHITE = '#e2e8f0';
export const ofPlan = ({ a, b, s }: Plan): OnRects => ({ a, b, k: 1.9, room: true, t: { a: `${a} in`, b: `${b} in`, A: `${a * s} ft`, B: `${b * s} ft`, bar: `1 in = ${s} ft` } });
export const ofGrown = ({ a, b, k }: Grown, most: number): OnRects => ({ a, b, k, most, same: true, t: { a: `${a}`, b: `${b}`, A: `${a * k}`, B: `${b * k}` } });
const ALL: RectLook = { on: 1, la: 1, grow: 1, LA: 1 };

function planCase(e: Plan, name: string, c: string): EqCase {
  const { a, b, s } = e;
  return made(name, c, [`{1 in = ${s} ft}`, `[${a}] · {${s}} = <${a * s} ft>`, `<${a * s} ft> by <${b * s} ft>`], (q, z) => <RectsFig e={ofPlan({ ...e, s: q.v ?? s })} s={q as RectLook} {...z} />, { story: k => planStory(e, k),
    lines: [{ head: name, c, l: 'a room, drawn small' }, { id: 'p', k: 'on paper', kc: LO_C, l: E(`[${a} in] by [${b} in]`) }, { id: 's', k: 'the scale', kc: Z_C, l: E(`{1 in = ${s} ft}`) }, { id: 'a', k: 'how long', kc: HI_C, l: E(`[${a}] · {${s}} = <${a * s} ft>`) }, big('how wide', `${b} · ${s} = ${b * s} ft`)],
    steps: [{ s: { on: 1, la: 1, xv: s }, at: 0, key: 'Look at the scale', icon: 'eye', c: EQ_X, note: 'The plan of a room, on paper.' }, { s: { on: 1, la: 1, bar: 1, xv: s }, at: 0, key: 'Make it real', icon: 'up', c: EQ_OK, note: `One square of the plan is ${s} feet wide.` }, again({ ...ALL, bar: 1, xv: s }, 2, `Each inch becomes ${s} feet.`)],
    tries: { sides: same, plate: v => [true, `${a * v} by ${b * v}`], look: v => ({ ...ALL, bar: 1, v }), name: v => `1 in = ${v} ft`, note: v => `${a} · ${v} = ${a * v}, and ${b} · ${v} = ${b * v} feet.`, lo: 1, hi: 10, step: 1 } });
}
function backCase(e: Plan, name: string, c: string): EqCase {
  const { a, b, s } = e;
  return made(name, c, [`<${a * s} ft> by <${b * s} ft>`, `<${a * s}> ÷ {${s}} = [${a} in]`, `[${a} in] by [${b} in]`], (q, z) => <RectsFig e={{ ...ofPlan(e), room: false }} s={q as RectLook} {...z} />, { story: k => backStory(e, k),
    lines: [{ head: name, c, l: 'from the real thing to paper' }, { id: 'r', k: 'real', kc: HI_C, l: E(`<${a * s} ft> by <${b * s} ft>`) }, { id: 's', k: 'the scale', kc: Z_C, l: E(`{1 in = ${s} ft}`) }, { id: 'a', k: 'how long', kc: LO_C, l: E(`<${a * s}> ÷ {${s}} = [${a} in]`) }, big('how wide', `${b * s} ÷ ${s} = ${b} in`)],
    steps: [{ s: { grow: 1, LA: 1 }, at: 0, key: 'Choose the scale', icon: 'eye', c: EQ_X, note: 'A real garden. It does not fit on paper!' }, { s: { grow: 1, LA: 1, bar: 1 }, at: 0, key: 'Draw it small', icon: 'pencil', c: EQ_OK, note: `1 inch shall be ${s} feet.` }, again({ ...ALL, bar: 1 }, 2, `Divided by ${s}, both sides.`)] });
}
function factorCase(e: Grown, name: string, c: string): EqCase {
  const { a, b, k } = e;
  return made(name, c, [`[${a}] and <${a * k}>`, `<${a * k}> ÷ [${a}] = ${k}`, `the factor: {${k}}`], (q, z, set) => <RectsFig e={ofGrown({ ...e, k: q.v ?? k }, 3)} s={q as RectLook} onGrow={set ? v => set({ ...ALL, v }) : undefined} {...z} />, { story: q => factorStory(e, q),
    lines: [{ head: name, c, l: 'how many times as long?' }, { id: 'p', k: 'the small one', kc: LO_C, l: E(`[${a}] by [${b}]`) }, { id: 'a', k: 'the long sides', kc: HI_C, l: E(`<${a * k}> ÷ [${a}] = ${k}`) }, { id: 'b', k: 'the short sides', kc: HI_C, l: E(`<${b * k}> ÷ [${b}] = ${k}`) }, { id: 'n', k: 'the same number', kc: Z_C, l: 'the scale factor' }, big('here it is', `${k}`)],
    steps: [{ s: { on: 1, la: 1 }, at: 0, key: 'Make it bigger', icon: 'up', c: EQ_X, note: `A small one: ${a} by ${b} squares.` }, { s: ALL, at: 1, key: 'So the factor is …', icon: 'check', c: EQ_OK, note: 'Compare the sides, one with the other.' }, again(ALL, 2, 'Move the corner with your finger.')],
    free: { said: s => { const v = s.v ?? k; return E(`the factor: {${v}}`); }, note: s => { const v = s.v ?? k; return v === 1 ? 'Factor 1: the same size.' : `${a} · ${v} = ${a * v}, and ${b} · ${v} = ${b * v}.`; } } });
}
function areaCase(e: Grown, name: string, c: string): EqCase {
  const { a, b, k } = e;
  return made(name, c, [`{${k}} times as long`, `{${k}} · {${k}} = ~${k * k}~`, `~${k * k}~ times the area`], (q, z) => <RectsFig e={ofGrown({ ...e, k: q.v ?? k }, 4)} s={q as RectLook} {...z} />, { story: q => areaStory(e, q),
    lines: [{ head: name, c, l: 'does it grow as fast?' }, { id: 's', k: 'each side', kc: Z_C, l: E(`{${k}} times as long`) }, { id: 't', k: 'the small one fits', kc: D_C, l: E(`{${k}} next to each other, {${k}} on top`) }, big('the area', `${k} · ${k} = ${k * k} times`), { id: 'c', k: 'check', kc: WHITE, l: E(`[${a} · ${b} = ${a * b}], and <${a * k} · ${b * k} = ${a * b * k * k}>`) }],
    steps: [{ s: { on: 1, la: 1, xv: k }, at: 0, key: 'Make it bigger', icon: 'up', c: EQ_X, note: `Every side ${k} times as long.` }, { s: { ...ALL, xv: k }, at: 0, key: 'How many fit in it?', icon: 'box', c: EQ_OK, note: `Is the area ${k} times as big too?` }, again({ ...ALL, tiles: 1, xv: k }, 2, `${k} rows of ${k}: ${k * k} small ones.`)],
    tries: { sides: same, plate: v => [true, `${v * v} times`], look: v => ({ ...ALL, tiles: 1, v }), name: v => `factor ${v}`, note: v => (v === 1 ? 'The same size.' : `Sides ${v} times, area ${v} · ${v} = ${v * v} times.`), lo: 1, hi: 4, step: 1 } });
}
export const barsOf = ({ m, s, z }: Again) => ({ n: m / s, m: m / z, names: ['the first drawing', 'the real wall', 'the new drawing'] as const, t: [`${m / s} cm`, `${m} m`, `${m / z} cm`] as const, scales: [`1 cm = ${s} m`, `1 cm = ${z} m`] as const });
function againCase(e: Again, name: string, c: string): EqCase {
  const { m, s, z } = e, n = m / s, w = m / z;
  return made(name, c, [`[${n} cm], and now?`, `[${n}] · {${s}} = <${m} m>`, `<${m}> ÷ {${z}} = ~${w} cm~`], (q, y) => <BarsFig e={barsOf(e)} s={q as BarsLook} {...y} />, { story: k => againStory(e, k),
    lines: [{ head: name, c, l: 'the same wall, drawn again' }, { id: 'o', k: 'first', kc: LO_C, l: E(`[${n} cm], with {1 cm = ${s} m}`) }, { id: 'w', k: 'now we want', kc: Z_C, l: E(`{1 cm = ${z} m}`) }, { id: 'r', k: 'the real wall', kc: HI_C, l: E(`[${n}] · {${s}} = <${m} m>`) }, big('the new drawing', `${m} ÷ ${z} = ${w} cm`)],
    steps: [{ s: { r0: 1, cut: 1 }, at: 0, key: 'How long is it really?', icon: 'up', c: EQ_X, note: `In the first drawing: ${n} centimeters.` }, { s: { r0: 1, cut: 1, r1: 1 }, at: 1, key: 'Draw it again', icon: 'pencil', c: EQ_OK, note: 'The real length stays what it is.' }, again({ r0: 1, cut: 1, r1: 1, r2: 1 }, 2, z > s ? 'More meters in each centimeter: a smaller drawing.' : 'Fewer meters in each centimeter: a bigger drawing.')] });
}
export const mapOf = ({ n, s, from, to }: Way, v = n, most = n) => ({ n: v, most, from, to, t: { len: `${v} in`, bar: `1 in = ${s} miles`, all: `${v * s} miles` } });
function mapCase(e: Way, name: string, c: string): EqCase {
  const { n, s, from, to } = e, all: MapLook = { on: 1, len: 1, bar: 1, step: 1, all: 1 };
  return made(name, c, [`how far is it?`, `[${n}] · {${s}} = ?`, `[${n}] · {${s}} = <${n * s}> miles`], (q, z) => <MapFig e={mapOf(e, q.v ?? n, 6)} s={q as MapLook} {...z} />, { story: k => mapStory(e, k),
    lines: [{ head: name, c, l: `from ${from} to ${to}` }, { id: 'p', k: 'on the map', kc: LO_C, l: E(`[${n} in]`) }, { id: 's', k: 'the scale', kc: Z_C, l: E(`{1 in = ${s} miles}`) }, big('really', `${n} · ${s} = ${n * s} miles`)],
    steps: [{ s: { on: 1, len: 1, xv: n }, at: 0, key: 'Look at the scale', icon: 'eye', c: EQ_X, note: `${n} inches on the map.` }, { s: { on: 1, len: 1, bar: 1, xv: n }, at: 1, key: 'Go along the way', icon: 'next', c: EQ_OK, note: `Each inch is ${s} miles.` }, again({ ...all, xv: n }, 2, `${n} times ${s} miles.`)],
    tries: { sides: same, plate: v => [true, `${v * s} miles`], look: v => ({ ...all, v }), name: v => `${v} in`, note: v => `${v} · ${s} = ${v * s} miles.`, lo: 1, hi: 6, step: 0.5 } });
}

export default function ScaleBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6481 + 11);
    return [planCase({ ...g.pick([{ a: 4, b: 3 }, { a: 5, b: 3 }, { a: 3, b: 2 }]), s: g.int(3, 6) }, 'A plan', LO_C), backCase({ ...g.pick([{ a: 5, b: 3 }, { a: 4, b: 2 }, { a: 5, b: 2 }]), s: g.pick([5, 8, 10, 20]) }, 'Onto paper', '#e0a182'), factorCase(g.pick([{ a: 3, b: 2, k: 2 }, { a: 2, b: 1, k: 3 }, { a: 4, b: 3, k: 2 }, { a: 2, b: 1, k: 2.5 }]), 'The factor', SD_C), areaCase(g.pick([{ a: 3, b: 2, k: 2 }, { a: 2, b: 1, k: 3 }, { a: 3, b: 2, k: 3 }]), 'The area', '#b9a3e3'), againCase(g.pick([{ m: 12, s: 2, z: 4 }, { m: 24, s: 3, z: 6 }, { m: 12, s: 3, z: 2 }, { m: 20, s: 5, z: 2 }, { m: 18, s: 2, z: 3 }]), 'Another scale', OK_C), mapCase({ ...g.pick([{ from: 'Oak Hill', to: 'Lakeside' }, { from: 'Milltown', to: 'Redwood' }]), n: g.pick([3, 4, 5, 3.5, 4.5]), s: g.pick([10, 20, 50]) }, 'A map', '#7db4dc')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
