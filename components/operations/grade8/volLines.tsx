"use client";

// (refactor step E1, moved from VolumeBoard.tsx as it was) Volume's worked lines: every shape's formula and numbers, the pyramids on any base, the frustums, and
// their right triangles (Pythagoras)
import { type ReactNode } from 'react';
import { VO_CO, VO_CY, VO_SP, cylV, pn, type VolT } from './volGeo';
import { PYR_BASES, pyrRad, pyrSide, type PyrBase, regNums } from './pyrBases';
import { PY_E, PY_H, PY_S, VO_COL, colOf } from './volSpace';
import { Rad } from './pyGeo';
import { type Ex, type FrPy } from './volExamples';
import { Fr, over, D, Sq2, Q, AP, Ok, M, Pi, piEnd, type Line, endId, lab, rootLines } from './volWords';

export const TABS: [string, string][] = [['Cylinder', VO_CY], ['Cone', VO_CO], ['Sphere', VO_SP], ['Cube', VO_COL[3][0]], ['Pyramid', VO_COL[4][0]], ['Cut cone', VO_COL[5][0]], ['Cut pyramid', VO_COL[6][0]]];

// (it. 993, Julian — mock-ups "pyramid: all bases") every pyramid: R (the centre O of the base to a corner) and the edge e
// over it, r (O straight to a side, foot M) and the slanted height s over it — each with its right triangle and
// Pythagoras; a length that is not a whole number to one or two decimals
export const whole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
export const fm = (x: number) => String(whole(x) ? Math.round(x) : Math.round(x * 100) / 100);
export function pyrLens(pb: PyrBase, a: number): { R2: number; r2: number; exactR: boolean; exactr: boolean } {
  const g = pyrRad(pb, a), sd = pyrSide(a);
  if (pb.id === 'hexa') return { R2: sd * sd, r2: 0.75 * sd * sd, exactR: true, exactr: true };
  return { R2: g.R2, r2: g.r2, exactR: whole(g.R2 * 100), exactr: whole(g.r2 * 100) };
}
const two = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6; // (whole or to two decimals: "=", else "≈")
const sq2 = (x: number): ReactNode => <>{fm(x)}²</>;
// (it. 1112, Julian: "where does 27.7 come from? we never show how these numbers are worked out") every length of a base from the numbers given: r (from O
// straight to a side) and R (to a corner), each with what it comes from. `many`: a pentagon, a hexagon — r is needed first: one of the equal triangles
// has the side under it and r as its height; its area, then the base. The pentagon's r would need trigonometry: given
export const isMany = (pb: PyrBase) => pb.id === 'penta' || pb.id === 'hexa';
export function baseRows(pb: PyrBase, a: number): { r: Line[]; tri1: Line[]; B: Line; R: Line; triA: number; c: number } {
  const g = pyrRad(pb, a), sd = pyrSide(a), { R2, r2 } = pyrLens(pb, a), r = Math.sqrt(r2), R = Math.sqrt(R2), B = pb.area(a), n = pb.id === 'penta' ? 5 : 6;
  const x = Math.abs(g.V[0]), z = Math.abs(g.V[1]), E = (v: number) => (two(v) ? <Q /> : <AP />), triA = isMany(pb) ? (sd * regNums(pb.id, sd).r) / 2 : 0;
  const kr = { k: 'From O to a side', kc: PY_S, id: 'r' }, kR = { k: 'From O to a corner', kc: PY_E, id: 'R' };
  // (the slanted side of a rhombus, a parallelogram, a triangle: its two legs)
  const legs: [number, number] = pb.id === 'rhombus' ? [(a + 2) / 2, a / 2] : pb.id === 'para' ? [2, a - 2] : [(a + 2) / 2, a], c2 = legs[0] ** 2 + legs[1] ** 2, c = Math.sqrt(c2);
  const side: Line = { k: 'Slanted side c', id: 'c', l: <M>c² <Q /> {sq2(legs[0])} + {sq2(legs[1])} <Q /> {fm(c2)}, c {E(c)} {fm(c)}</M> };
  const rr: Line[] = pb.id === 'hexa' ? [{ ...kr, l: <M>r² <Q /> {sq2(sd)} − {sq2(sd / 2)} <Q /> {fm(r2)}, r {E(r)} {fm(r)}</M> }]
    : pb.id === 'penta' ? [{ ...kr, k: 'Given, O to a side', l: <M>r <AP /> {fm(r)}</M> }]
    : pb.id === 'rhombus' ? [side, { ...kr, l: <M>r <Q /> <Fr a={`${fm(legs[0])} · ${fm(legs[1])}`} b="c" /> <Q /> <Fr a={fm(legs[0] * legs[1])} b={fm(c)} /> {E(r)} {fm(r)}</M> }]
    : pb.id === 'para' ? [side, { ...kr, l: <M>r <Q /> <Fr a="B" b="2c" /> <Q /> <Fr a={fm(B)} b={fm(2 * Number(fm(c)))} /> {E(r)} {fm(r)}</M> }]
    : pb.id === 'tri' ? [side, { ...kr, l: <M>r <Q /> <Fr a="2B" b="3c" /> <Q /> <Fr a={fm(2 * B)} b={fm(3 * Number(fm(c)))} /> {E(r)} {fm(r)}</M> }]
    : [{ ...kr, l: <M>r <Q /> <Fr a="a" b={2} /> <Q /> <Fr a={a} b={2} /> <Q /> {fm(r)}</M> }];
  const Rl: Line = pb.id === 'hexa' ? { ...kR, l: <M>R <Q /> the side <Q /> {sd}</M> }
    : pb.id === 'penta' ? { ...kR, l: <M>R² <Q /> r² + {sq2(sd / 2)} <AP /> {fm(r2)} + {fm((sd * sd) / 4)} <AP /> {fm(R2)}, R <AP /> {fm(R)}</M> }
    : x < 1e-9 || z < 1e-9 ? { ...kR, l: <M>R <Q /> half the diagonal <Q /> {fm(x + z)}</M> }
    : { ...kR, l: <M>R² <Q /> {sq2(x)} + {pb.id === 'tri' && !two(z) ? <Sq2><Fr a={a} b={3} /></Sq2> : sq2(z)} <Q /> {fm(x * x)} + {fm(z * z)} {E(R2)} {fm(R2)}, R {E(R)} {fm(R)}</M> };
  return {
    r: rr, R: Rl, triA, c,
    tri1: isMany(pb) ? [{ k: 'One triangle', kc: PY_S, id: 'tri1', l: <M><Fr a="a · r" b={2} /> <Q /> <Fr a={`${sd} · ${fm(r)}`} b={2} /> {E(triA)} {fm(triA)}</M> }] : [],
    B: isMany(pb) ? { k: 'Base area', id: 'B', l: <M>B <Q /> {n} triangles <Q /> {n} <D /> {fm(triA)} {Math.abs(n * triA - B) < 1e-6 ? <Q /> : <AP />} {fm(B)}</M> } : { k: 'Base area', id: 'B', l: <M>B <Q /> {over(pb.rule)} <Q /> {over(pb.how(a))} <Q /> {fm(B)}</M> },
  };
}
// (it. 1112, Julian: "write them on the picture too, once worked out") the value of each line worked out, as it stands by its letter on the picture
const eqv = (x: number) => `${two(x) ? '=' : '≈'} ${fm(x)}`;
export function valsOf(t: VolT, e: Ex, pb: PyrBase): Record<string, string> {
  const { r, h, a } = e;
  if (t <= 2) { const v = eqv(Math.hypot(t === 2 ? r : h, r)); return { D: v, s: v }; }
  if (t === 3) return { d: eqv(a * Math.SQRT2), D: eqv(a * Math.sqrt(3)) };
  if (t === 5) { const L = frLegs(true, e); return { g: eqv(Math.hypot(h, e.r - (e.b ?? 1))), [L.name]: eqv(Math.sqrt(L.v2)) }; }
  const cv = (x: number): Record<string, string> => (['rhombus', 'para', 'tri'].includes(pb.id) ? { c: eqv(baseRows(pb, x).c) } : {});
  if (t === 6) { const F = frPyr(pb, e); return { ...cv(F.a), r: eqv(F.r0), 'r′': eqv(F.k * F.r0), R: eqv(F.R0), 'R′': eqv(F.k * F.R0), s: eqv(Math.hypot(h, (1 - F.k) * F.r0)), [F.name]: eqv(Math.sqrt(F.v2)) }; }
  const { R2, r2 } = pyrLens(pb, a);
  return { ...cv(a), r: eqv(Math.sqrt(r2)), R: eqv(Math.sqrt(R2)), e: eqv(Math.sqrt(h * h + R2)), s: eqv(Math.sqrt(h * h + r2)) };
}
function pyrPyLines(pb: PyrBase, a: number, h: number): Line[] {
  const { R2, r2, exactR, exactr } = pyrLens(pb, a), R = Math.sqrt(R2), r = Math.sqrt(r2), rows = baseRows(pb, a);
  const py = (v: 'e' | 's', base: 'R' | 'r', b2: number, exact: boolean, b: number, kc: string, name: string): Line[] => {
    const v2 = h * h + b2, E = exact ? Q : AP, ok = exact && whole(v2);
    const L: Line[] = [{ k: name, kc, tri: { kind: v, hh: h, bb: b, labels: ['h', base, v], cols: [PY_H, colOf(base), kc] }, l: <M>{v}² <Q /> h² + {base}² <Q /> {h * h} + {fm(b2)} <E /> {fm(v2)}</M> },
      ...(ok ? rootLines(Math.round(v2), v, kc) : [{ on: true, k: `√${fm(v2)}`, kc, l: <M>{v} <AP /> <Rad>{fm(v2)}</Rad> <AP /> <Ok>{Math.sqrt(v2).toFixed(2)}</Ok></M> }])];
    L[L.length - 1] = { ...L[L.length - 1], id: `${v}-end` };
    return L;
  };
  return [rows.R, ...py('e', 'R', R2, exactR, R, colOf('e'), 'Edge e'), ...(isMany(pb) ? [] : rows.r), ...py('s', 'r', r2, exactr, r, colOf('s'), 'Slanted height s')];
}
// (it. 1058, Julian) a frustum: what it is, its three circles (areas) — the big one, the small one and one in between —, the
// volume 1/3 · h · their sum; then its Pythagoras: the slant (h and R − r), the diagonal (h and R + r), from the top's centre to
// the bottom's edge (h and R), or — the slant known — back to the small radius (side): that one first, the volume needs it
export const frSums = (cone: boolean, { r, h, a, b = 1 }: Ex) => { const P = cone ? r : a, q = b; return { P, q, S: P * P + P * q + q * q, V: h * (P * P + P * q + q * q) }; };
export function frLegs(cone: boolean, e: Ex): { d: number; d2: number; v2: number; name: string } {
  const { P, q } = frSums(cone, e), h = e.h;
  if (e.py === 'D') { const d2 = cone ? (P + q) ** 2 : ((P + q) ** 2) / 2; return { d: Math.sqrt(d2), d2, v2: h * h + d2, name: 'D' }; }
  if (e.py === 'o') return { d: P, d2: P * P, v2: h * h + P * P, name: 'l' };
  const d = cone ? P - q : (P - q) / 2;
  return { d, d2: d * d, v2: h * h + d * d, name: cone ? 'g' : 's' };
}
// (it. 1059, Julian: "the pyramid frustum on every base — triangle, rectangle, square, rhombus, pentagon, hexagon —, the top the
// same shape, smaller, in a parallel plane, right above; from the centres: O to the middle of a side, O' to the middle of the top
// one — the right trapezoid's two bases —, then Pythagoras") the bases it can have, and its numbers: the square as given (a, b);
// any other base from the example's a made even, its top half as big every way (k = 1/2)
export const FR_BASES = PYR_BASES.filter(b0 => b0.id !== 'para');
export function frPyr(pb: PyrBase, e: Ex) {
  const sq = pb.id === 'square', a = sq ? e.a : Math.max(4, Math.min(14, 2 * Math.round(e.a / 2)));
  const b = sq ? e.b ?? 1 : a / 2, k = b / a, B = pb.area(a), r100 = (x: number) => Math.round(x * 100 + 1e-6) / 100, bA = r100(B * k * k), mid = r100(B * k), S = r100(B + bA + mid);
  const py: FrPy = !sq && e.py === 'inv' ? 'g' : e.py ?? 'g';
  const { R2, r2 } = pyrLens(pb, a), r0 = Math.sqrt(r2), R0 = Math.sqrt(R2);
  // the right triangle: s over r − r' (from the middles of the sides), e over R − R' (from the corners), l over R (O' to a corner)
  const leg = py === 'D' ? (1 - k) * R0 : py === 'o' ? R0 : (1 - k) * r0, leg2 = py === 'D' ? (1 - k) ** 2 * R2 : py === 'o' ? R2 : (1 - k) ** 2 * r2;
  return { sq, a, b, k, B, bA, mid, S, V: (e.h * S) / 3, py, r0, R0, r2, R2, leg, leg2, v2: e.h * e.h + leg2, name: py === 'D' ? 'e' : py === 'o' ? 'l' : 's' };
}
export const ex2 = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
// a square root: worked out when whole, else about
const rootOf = (v2: number, nm: string): Line[] => (whole(v2) ? rootLines(Math.round(v2), nm) : [{ on: true, k: `√${fm(v2)}`, kc: colOf(nm), l: <M>{nm} <AP /> <Rad>{fm(v2)}</Rad> <AP /> <Ok>{Math.sqrt(v2).toFixed(2)}</Ok></M> }]);
// (it. 1200) the slant beside another length: its root on one line
const rootShort = (v2: number, nm: string): Line => ({ on: true, id: `${nm}-end`, k: 'The root', kc: colOf(nm), l: <M>{nm} <Q /> <Rad>{fm(v2)}</Rad> {ex2(Math.sqrt(v2)) ? <Q /> : <AP />} <Ok>{fm(Math.sqrt(v2))}</Ok></M> });
// (the top: half as long every way)
export const topNums = (pb: PyrBase, a: number): [string, number][] => (pb.id === 'rect' ? [['a', a], ['b', a - 2]] : pb.id === 'rhombus' ? [['d₁', a + 2], ['d₂', a]] : pb.id === 'tri' ? [['b', a + 2], ['height', a]] : [['a', pyrSide(a)]]);
const topSay = (pb: PyrBase, a: number): ReactNode => <M>{topNums(pb, a).flatMap(([n, v], i) => [`${i ? ', ' : ''}${n === 'height' ? 'height' : `${n}′`}`, <Q key={`q${i}`} />, <Fr key={`f${i}`} a={v} b={2} />, <Q key={`r${i}`} />, fm(v / 2)])}</M>;
function frPyrLines(e: Ex, withPy: boolean, pb: PyrBase): Line[] {
  const F = frPyr(pb, e), { h } = e, c = VO_COL[6][0], half = F.k === 0.5, rows = baseRows(pb, F.a);
  const Eq = (x: number) => (ex2(x) ? <Q /> : <AP />);
  const head: Line = F.sq ? { head: 'Pyramid frustum', c, l: 'a pyramid with its top cut off: a big square below, a small one on top' }
    : { head: `${pb.name} frustum`, c, l: `a pyramid with its top cut off: ${pb.say(F.a).split(':')[0]} below, the same shape ${half ? 'half as wide' : 'smaller'} on top` };
  const vol: Line[] = F.sq ? [
    { k: 'Three squares', id: 'sum', l: <M>a² + a <D /> b + b² <Q /> {F.a * F.a} + {F.a * F.b} + {F.b * F.b} <Q /> {F.S}</M> },
    { k: 'Volume', id: 'V', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> h <D /> (a² + a <D /> b + b²)</M>, big: true },
    { k: 'So', id: 'so', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {h} <D /> {F.S} <Q /> <Ok>{whole(F.V) ? F.V : <Fr a={fm(h * F.S)} b={3} />}</Ok>{whole(F.V) ? null : <> <AP /> {fm(F.V)}</>}</M> },
  ] : [
    { k: 'On top', id: 'top', l: topSay(pb, F.a) },
    ...(isMany(pb) ? rows.r : []), ...rows.tri1, { ...rows.B, k: 'Big base' },
    { k: 'Small base', id: 'bA', l: <M>B′ <Q /> <Fr a={1} b={2} /> <D /> <Fr a={1} b={2} /> <D /> B <Q /> <Fr a={fm(F.B)} b={4} /> {Eq(F.B / 4)} {fm(F.bA)}</M> },
    { k: 'In between', id: 'mid', l: <M><Rad>B <D /> B′</Rad> <Q /> <Rad>B <D /> B/4</Rad> <Q /> <Fr a="B" b={2} /> <Q /> {fm(F.mid)}</M> },
    { k: 'Their sum', id: 'sum', l: <M>B + B′ + <Rad>B <D /> B′</Rad> <Q /> {fm(F.B)} + {fm(F.bA)} + {fm(F.mid)} <Q /> {fm(F.S)}</M> },
    { k: 'Volume', id: 'V', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> h <D /> (B + B′ + <Rad>B <D /> B′</Rad>)</M>, big: true },
    { k: 'So', id: 'so', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {h} <D /> {fm(F.S)} {Eq(F.V)} <Ok>{fm(F.V)}</Ok></M> },
  ];
  // (from O out to the middle of a side r, from O' to the middle of the top's r' — the trapezoid's bases; or to the corners R, R')
  const rb: Line[] = F.sq ? [{ k: 'From O to a side', kc: PY_S, id: 'rb', l: <M>r <Q /> <Fr a="a" b={2} /> <Q /> {fm(F.r0)}</M> }] : isMany(pb) ? [] : rows.r;
  const rt: Line = { k: "From O' to its side", kc: PY_S, id: 'rt', l: F.sq ? <M>r′ <Q /> <Fr a="b" b={2} /> <Q /> {fm(F.k * F.r0)}</M> : <M>r′ <Q /> <Fr a={1} b={2} /> <D /> r {Eq(F.k * F.r0)} {fm(F.k * F.r0)}</M> };
  const Rb: Line = { ...rows.R, id: 'Rb' };
  const Rt: Line = { k: "From O' to its corner", kc: PY_E, id: 'Rt', l: <M>R′ <Q /> {F.sq ? <><Fr a="b" b="a" /> <D /> R <Q /> <Fr a={F.b} b={F.a} /> <D /> {fm(F.R0)}</> : <><Fr a={1} b={2} /> <D /> R</>} {Eq(F.k * F.R0)} {fm(F.k * F.R0)}</M> };
  if (F.py === 'inv') {
    // (a square, its slanted height known: (r − r′)² = s² − h², then r′ and b = 2r′)
    const s2 = F.v2, d = F.leg;
    return [head,
      { k: 'Given', l: <M>s <Q /> {fm(Math.sqrt(s2))}, a <Q /> {F.a}, h <Q /> {h}</M> },
      ...rb,
      { k: 'Pythagoras', kc: PY_S, tri: { kind: 's', hh: h, bb: d, ...lab(['h', 'r − r′', 's']) }, l: <M>(r − r′)² <Q /> s² − h² <Q /> {fm(s2)} − {h * h} <Q /> {fm(F.leg2)}</M> },
      { k: 'The root', kc: PY_S, l: <M>r − r′ <Q /> <Rad>{fm(F.leg2)}</Rad> <Q /> {fm(d)}</M> },
      { k: 'Small side', kc: PY_S, id: 's-end', l: <M>r′ <Q /> {fm(F.r0)} − {fm(d)} <Q /> {fm(F.r0 - d)}, b <Q /> 2r′ <Q /> <Ok>{F.b}</Ok></M> },
      ...vol];
  }
  if (!withPy) return [head, ...vol];
  const nm = F.name;
  // (it. 1199, Julian) the slanted height s, always: it joins the middles of two parallel sides, square to both, over r − r′
  const d2 = (1 - F.k) ** 2 * F.r2, s2 = h * h + d2, side: Line[] = [...rb, rt, { k: 'Slanted height s', kc: colOf('s'), tri: { kind: 's', hh: h, bb: Math.sqrt(d2), ...lab(['h', 'r − r′', 's']) }, l: <M>s² <Q /> h² + (r − r′)² <Q /> {h * h} + {fm(d2)} {Eq(s2)} {fm(s2)}</M> }, rootShort(s2, 's')];
  if (F.py === 'o') return [head, ...vol, Rb, Rt, { k: "From O' to a corner", kc: colOf('l'), tri: { kind: 'l', hh: h, bb: F.leg, ...lab(['h', 'R', 'l']) }, l: <M>l² <Q /> h² + R² <Q /> {h * h} + {fm(F.R2)} {Eq(F.v2)} {fm(F.v2)}</M> }, rootShort(F.v2, 'l'), ...side];
  const dd = F.py === 'D' ? 'R − R′' : 'r − r′';
  return [head, ...vol, ...(F.py === 'D' ? [Rb, Rt] : [...rb, rt]),
    { k: F.py === 'D' ? 'Edge e' : 'Slanted height s', kc: colOf(nm), tri: { kind: nm, hh: h, bb: F.leg, ...lab(['h', dd, nm]) }, l: <M>{nm}² <Q /> h² + ({dd})² <Q /> {h * h} + {fm(F.leg2)} {Eq(F.v2)} {fm(F.v2)}</M> },
    ...(F.py === 'D' ? [rootShort(F.v2, nm), ...side] : endId(rootOf(F.v2, nm), `${nm}-end`))];
}
function frLines(ex: number, e: Ex, withPy: boolean, pb: PyrBase = PYR_BASES[0]): Line[] {
  if (ex === 7) return frPyrLines(e, withPy, pb);
  const { h } = e, { P, q, S, V } = frSums(true, e), L = frLegs(true, e), c = VO_COL[5][0];
  const inv = e.py === 'inv';
  const head: Line = { head: 'Cone frustum', c, l: 'a cone with its tip cut off: a big circle below, a small one on top' };
  const vol: Line[] = [
    { k: 'Three circles', id: 'sum', l: <M>R² + R <D /> r + r² <Q /> {P * P} + {P * q} + {q * q} <Q /> {S}</M> },
    { k: 'Volume', id: 'V', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> π <D /> h <D /> (R² + R <D /> r + r²)</M>, big: true },
    { k: 'So', id: 'so', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> π <D /> {h} <D /> {S} <Q /> <Ok><Pi n={V} d={3} /></Ok> {piEnd(V, 3)}</M> },
  ];
  if (inv) {
    // (the slant known: (R − r)² = g² − h²; its root; then the small radius)
    const g2 = L.v2;
    return [head,
      { k: 'Given', l: <M>g <Q /> {Math.round(Math.sqrt(g2))}, R <Q /> {P}, h <Q /> {h}</M> },
      { k: 'Pythagoras', kc: PY_S, tri: { kind: 'g', hh: h, bb: L.d, ...lab(['h', 'R − r', 'g']) }, l: <M>(R − r)² <Q /> g² − h² <Q /> {g2} − {h * h} <Q /> {L.d2}</M> },
      { k: 'The root', kc: PY_S, l: <M>R − r <Q /> <Rad>{L.d2}</Rad> <Q /> {L.d}</M> },
      { k: 'Small radius', kc: PY_S, id: 'g-end', l: <M>r <Q /> R − {L.d} <Q /> {P} − {L.d} <Q /> <Ok>{q}</Ok></M> },
      ...vol];
  }
  if (!withPy) return [head, ...vol];
  const nm = L.name, dd = nm === 'D' ? 'R + r' : nm === 'l' ? 'R' : 'R − r';
  const first: Line = { k: nm === 'D' ? 'Diagonal D' : nm === 'l' ? 'From the top centre' : 'Slant g', kc: colOf(nm), tri: { kind: nm, hh: h, bb: L.d, ...lab(['h', dd, nm]) }, l: <M>{nm}² <Q /> h² + {nm === 'l' ? 'R²' : `(${dd})²`} <Q /> {h}² + {fm(L.d)}² <Q /> {h * h} + {fm(L.d2)} <Q /> {fm(L.v2)}</M> };
  // (it. 1199, Julian) the side's own slope g, always: from the small circle's edge to the big one's, over R − r
  const sd = P - q, g2 = h * h + sd * sd;
  const side: Line[] = nm === 'g' ? [] : [{ k: 'Slant g', kc: colOf('g'), tri: { kind: 'g', hh: h, bb: sd, ...lab(['h', 'R − r', 'g']) }, l: <M>g² <Q /> h² + (R − r)² <Q /> {h}² + {sd}² <Q /> {h * h} + {sd * sd} <Q /> {g2}</M> }, rootShort(g2, 'g')];
  return [head, ...vol, first, ...endId(rootOf(L.v2, nm), `${nm}-end`), ...side];
}
export function linesOf(ex: number, e6: Ex, withPy = false, t: VolT = 0, pb: PyrBase = PYR_BASES[0]): Line[] {
  if (ex >= 6) return frLines(ex, e6, withPy, pb);
  const { r, h, a } = e6;
  if (ex >= 4) {
    const cube = ex === 4, vol = (a * a * h) / 3;
    const L: Line[] = cube ? [
      { head: 'Cube', c: VO_COL[3][0], l: 'six equal squares, all edges the same' },
      { k: 'A square lifted up', l: <M>base a² <D /> height a</M> },
      { k: 'Volume', l: <M>V <Q /> a <D /> a <D /> a <Q /> a³</M>, big: true },
      { k: 'So', l: <M>V <Q /> {a}³ <Q /> {a} <D /> {a} <D /> {a} <Q /> <Ok>{a ** 3}</Ok></M> },
    ] : pb.id === 'square' ? [
      { head: 'Pyramid', c: VO_COL[4][0], l: 'a square base, shrinking to a point at the top' },
      { k: 'Same base and height', l: <M><Fr a={1} b={3} /> of the box ({a} <D /> {a} <D /> {h} <Q /> {a * a * h})</M> },
      { k: 'Volume', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> box <Q /> <Fr a={1} b={3} /> <D /> a² <D /> h</M>, big: true },
      { k: 'So', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {a * a} <D /> {h} <Q /> <Ok>{Number.isInteger(vol) ? vol : <Fr a={a * a * h} b={3} />}</Ok>{Number.isInteger(vol) ? null : <> <AP /> {vol.toFixed(2)}</>}</M> },
    ] : [
      // (it. 964) any other base: B first, then V = 1/3 · B · h
      { head: `${pb.name} pyramid`, c: VO_COL[4][0], l: `base: ${pb.say(a).split(':')[0].replace(/^an? /, '')}` },
      ...(isMany(pb) ? baseRows(pb, a).r : []), ...baseRows(pb, a).tri1, baseRows(pb, a).B,
      { k: 'Volume', id: 'V', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> B <D /> h</M>, big: true },
      { k: 'So', id: 'so', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {pb.area(a)} <D /> {h} {two((pb.area(a) * h) / 3) ? <Q /> : <AP />} <Ok>{fm((pb.area(a) * h) / 3)}</Ok></M> },
    ];
    if (!withPy) return L;
    if (cube) {
      const d2 = 2 * a * a, D2 = 3 * a * a;
      // (it. 994) each with its right triangle: a – a – d on the bottom, a – d – D standing up
      return [...L, { k: 'Bottom diagonal', kc: colOf('d'), tri: { kind: 'd', hh: a, bb: a, ...lab(['a', 'a', 'd']) }, l: <M>d² <Q /> a² + a² <Q /> {a * a} + {a * a} <Q /> {d2}</M> }, ...endId(rootLines(d2, 'd'), 'd-end'),
        { k: 'Long diagonal', kc: colOf('D'), tri: { kind: 'D', hh: a, bb: Math.sqrt(d2), ...lab(['a', 'd', 'D']) }, l: <M>D² <Q /> a² + d² <Q /> {a * a} + {d2} <Q /> {D2}</M> }, ...endId(rootLines(D2, 'D'), 'D-end')];
    }
    return [...L, ...pyrPyLines(pb, a, h)];
  }
  const vc = cylV(r, h);
  const cyl: Line[] = [
    { head: 'Cylinder', c: VO_CY, l: 'two equal circles, straight sides' },
    { k: 'Base area', l: <M>B <Q /> π <D /> r² <Q /> π <D /> {r}² <Q /> {pn(r * r)} {piEnd(r * r)}</M> },
    { k: 'Volume', l: <M>V <Q /> base area <D /> height <Q /> π <D /> r² <D /> h</M>, big: true },
    { k: 'So', l: <M>V <Q /> {pn(r * r)} <D /> {h} <Q /> <Ok>{pn(vc)}</Ok> {piEnd(vc)}</M> },
  ];
  const cone: Line[] = [
    { head: 'Cone', c: VO_CO, l: 'a circle at the bottom, a point on top' },
    { k: 'Same base and height', l: <M><Fr a={1} b={3} /> of the cylinder, π <D /> {r}² <D /> {h} <Q /> {pn(vc)}</M> },
    { k: 'Volume', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> cylinder <Q /> <Fr a={1} b={3} /> <D /> π <D /> r² <D /> h</M>, big: true },
    { k: 'So', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {pn(vc)} <Q /> <Ok><Pi n={vc} d={3} /></Ok> {piEnd(vc, 3)}</M> },
  ];
  const sph: Line[] = [
    { head: 'Sphere', c: VO_SP, l: `a ball: every point r = ${r} from the centre` },
    { k: 'In a cylinder 2r high', l: <M><Fr a={2} b={3} /> of it, π <D /> {r}² <D /> {2 * r} <Q /> {pn(2 * r ** 3)}</M> },
    { k: 'Volume', l: <M>V <Q /> <Fr a={2} b={3} /> <D /> π <D /> r² <D /> 2r <Q /> <Fr a={4} b={3} /> <D /> π <D /> r³</M>, big: true },
    { k: 'So', l: <M>V <Q /> <Fr a={4} b={3} /> <D /> π <D /> {r}³ <Q /> <Fr a={4} b={3} /> <D /> π <D /> {r ** 3} <Q /> <Ok><Pi n={4 * r ** 3} d={3} /></Ok> {piEnd(4 * r ** 3, 3)}</M> },
  ];
  const L = ex === 0 ? [...cyl, ...cone, ...sph] : ex === 1 ? cyl : ex === 2 ? cone : sph;
  if (!withPy) return L;
  // (Julian) Pythagoras for D, the line from the top of h to the end of r: h, r and D make a right triangle
  const hh = t === 2 ? r : h, sq = hh * hh + r * r;
  return [...L, { k: 'Pythagoras', kc: colOf('D'), tri: { kind: 'D', hh, bb: r, ...lab([t === 2 ? 'r' : 'h', 'r', 'D']) }, l: <M>D² <Q /> h² + r² <Q /> {hh}² + {r}² <Q /> {hh * hh} + {r * r} <Q /> {sq}</M> }, ...endId(rootLines(sq, 'D'), 'D-end')];
}
