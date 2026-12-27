"use client";

// (refactor step E1, moved from VolumeBoard.tsx as it was) Areas of solids: the worked lines — each piece of the net, then all of it — and which lines
// of the solid are drawn at rest
import { pn, type VolT } from './volGeo';
import { PY_S, colOf } from './volSpace';
import { Bs, Sd, areaOf, slantOf } from './areaLines';
import { NET_COL } from './solNets';
import { type Ex } from './volExamples';
import { Fr, D, Sq2, Q, Ok, M, piEnd, type Line, endId, lab, rootLines } from './volWords';
import { TABS, fm } from './volLines';

// (it. 1027) Areas of solids: the working — each piece of the net, then all of it — in the net's two colours
const NAMES = ['Cylinder', 'Cone', 'Sphere', 'Cube', 'Pyramid'];
export function areaLinesOf(t: VolT, e: Ex): Line[] {
  const { r, h, a } = e, A = areaOf(t, e), c = TABS[t][1], sc = `color-mix(in srgb, ${NET_COL[t][0]} 75%, white)`, bc = `color-mix(in srgb, ${NET_COL[t][1]} 80%, white)`;
  const head = (l: string): Line => ({ head: NAMES[t], c, l });
  if (t === 0) return [head('two circles and a side that unrolls'),
    { k: 'Around the circle', kc: sc, id: 'edge', l: <M>2 <D /> π <D /> r <Q /> 2 <D /> π <D /> {r} <Q /> {pn(2 * r)}</M> },
    { k: 'Side', kc: sc, id: 'side', l: <M>2πr <D /> h <Q /> {pn(2 * r)} <D /> {h} <Q /> <Sd t={t}>{pn(A.side)}</Sd></M> },
    { k: 'Two circles', kc: bc, id: 'base', l: <M>2 <D /> πr² <Q /> 2 <D /> π <D /> {r}² <Q /> 2 <D /> {pn(r * r)} <Q /> <Bs t={t}>{pn(A.base)}</Bs></M> },
    { k: 'Area', id: 'A', big: true, l: <M>A <Q /> <Sd t={t}>2πr <D /> h</Sd> + <Bs t={t}>2πr²</Bs></M> },
    { k: 'So', id: 'so', l: <M>A <Q /> <Sd t={t}>{pn(A.side)}</Sd> + <Bs t={t}>{pn(A.base)}</Bs> <Q /> <Ok>{pn(A.all)}</Ok> {piEnd(A.all)}</M> }];
  if (t === 1) {
    const s = slantOf(h, r), sq = h * h + r * r;
    return [head('a circle and a slice of a bigger one'),
      { k: 'Pythagoras', kc: colOf('s'), tri: { kind: 'D', hh: h, bb: r, ...lab(['h', 'r', 's']) }, l: <M>s² <Q /> h² + r² <Q /> {h}² + {r}² <Q /> {h * h} + {r * r} <Q /> {sq}</M> }, ...endId(rootLines(sq, 's'), 'D-end'),
      { k: 'Side', kc: sc, id: 'side', l: <M>π <D /> r <D /> s <Q /> π <D /> {r} <D /> {s} <Q /> <Sd t={t}>{pn(A.side)}</Sd></M> },
      { k: 'Base', kc: bc, id: 'base', l: <M>π <D /> r² <Q /> π <D /> {r}² <Q /> <Bs t={t}>{pn(A.base)}</Bs></M> },
      { k: 'Area', id: 'A', big: true, l: <M>A <Q /> <Sd t={t}>π <D /> r <D /> s</Sd> + <Bs t={t}>π <D /> r²</Bs></M> },
      { k: 'So', id: 'so', l: <M>A <Q /> <Sd t={t}>{pn(A.side)}</Sd> + <Bs t={t}>{pn(A.base)}</Bs> <Q /> <Ok>{pn(A.all)}</Ok> {piEnd(A.all)}</M> }];
  }
  if (t === 2) return [head('its skin covers four of its circles'),
    { k: 'One circle', kc: bc, id: 'base', l: <M>π <D /> r² <Q /> π <D /> {r}² <Q /> <Bs t={t}>{pn(r * r)}</Bs></M> },
    { k: 'Area', id: 'A', big: true, l: <M>A <Q /> 4 <D /> <Bs t={t}>π <D /> r²</Bs></M> },
    { k: 'So', id: 'so', l: <M>A <Q /> 4 <D /> <Bs t={t}>{pn(r * r)}</Bs> <Q /> <Ok>{pn(A.all)}</Ok> {piEnd(A.all)}</M> }];
  if (t === 3) return [head('six equal squares'),
    { k: 'One square', kc: bc, id: 'base', l: <M>a <D /> a <Q /> a² <Q /> {a}² <Q /> <Bs t={t}>{a * a}</Bs></M> },
    { k: 'Area', id: 'A', big: true, l: <M>A <Q /> 6 <D /> <Bs t={t}>a²</Bs></M> },
    { k: 'So', id: 'so', l: <M>A <Q /> 6 <D /> <Bs t={t}>{a * a}</Bs> <Q /> <Ok>{A.all}</Ok></M> }];
  const s = slantOf(h, a / 2), sq = h * h + (a * a) / 4;
  return [head('a square and four equal triangles'),
    { k: 'From O to a side', kc: PY_S, id: 'half', l: <M><Fr a="a" b={2} /> <Q /> <Fr a={a} b={2} /> <Q /> {fm(a / 2)}</M> },
    { k: 'Pythagoras', kc: colOf('s'), tri: { kind: 's', hh: h, bb: a / 2, ...lab(['h', 'a/2', 's']) }, l: <M>s² <Q /> h² + <Sq2><Fr a="a" b={2} /></Sq2> <Q /> {h}² + {a / 2}² <Q /> {h * h} + {(a * a) / 4} <Q /> {sq}</M> }, ...endId(rootLines(sq, 's'), 's-end'),
    { k: 'One triangle', kc: sc, id: 'one', l: <M><Fr a="a · s" b={2} /> <Q /> <Fr a={`${a} · ${s}`} b={2} /> <Q /> {(a * s) / 2}</M> },
    { k: 'Four triangles', kc: sc, id: 'side', l: <M>4 <D /> {(a * s) / 2} <Q /> <Sd t={t}>{A.side}</Sd></M> },
    { k: 'Base', kc: bc, id: 'base', l: <M>a² <Q /> {a}² <Q /> <Bs t={t}>{A.base}</Bs></M> },
    { k: 'Area', id: 'A', big: true, l: <M>A <Q /> <Sd t={t}>4 <D /> <Fr a="a · s" b={2} /></Sd> + <Bs t={t}>a²</Bs></M> },
    { k: 'So', id: 'so', l: <M>A <Q /> <Sd t={t}>{A.side}</Sd> + <Bs t={t}>{A.base}</Bs> <Q /> <Ok>{A.all}</Ok></M> }];
}
// (which lines of the solid are drawn, at rest: no diagonal where it is not needed; their ends as gold dots)
export const AREA_SHOW: Record<string, number>[] = [{ h: 1, r: 1, '@h': 3, '@r': 3 }, { h: 1, r: 1, D: 1, '@h': 3, '@r': 3, '@D': 3, '=s': 1 }, { r: 1, '@r': 3 }, { a: 1, '@a': 3 }, { a: 1, h: 1, r: 1, s: 1, '@h': 3, '@r': 3, '@s': 3, '=s': 1 }];
