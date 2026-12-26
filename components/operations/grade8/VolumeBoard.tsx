"use client";

// (it. 950, Julian — mock-up "Volume board", 1466ad8a) Volume of cylinders, cones and spheres, grade 8 (8.G.9). N1 is a
// seed (New Numbers: new shapes every time). Explain to Me goes through four examples (Julian: 3–4, random): 1. the whole
// story — the cylinder (the base, then filled layer by layer), the cone poured into it (a third), the sphere in a cylinder
// 2r high (two thirds); 2. another cylinder; 3. another cone; 4. another sphere; (it. 951) 5. a cube; 6. a square pyramid.
// Five 3D tabs over the shape (a tab picked by hand: the shape to turn, its controls, "How it is built" animated with
// voice), the formulas beside it (under it on a phone held upright), line by line
import { Children, isValidElement, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isLowBoard, isUpright, useBoardWidth } from '../grade4/boardSize';
import { rngOf } from '../../testing/model/probModel';
import { VO_CO, VO_CY, VO_SP, VolFig, cylV, piText, pn, topOk, type VolT } from './volGeo';
import { setBoardHold } from '../../explorer/boardHold';
import { PYR_BASES, pyrBaseIx, pyrRad, pyrSide, setPyrBaseIx, type PyrBase, regNums } from './pyrBases';
import { PyrCarousel, pyrRowH } from './PyrCarousel';
import { ShapeCarousel } from './ShapeCarousel';
import { LinesScroll } from './LinesScroll';
import { rawPx, remK } from '../../math/remK';
import { pauseState, seek } from '../../math/timing';
import { PY_E, PY_H, PY_S, VO_COL, colOf, VolSpin, VolSpinControls, turnStart, type BFrame, type TriAnchors, type Turn } from './VolSpin';
import { TriIcon, TriBig, flyTri, glidePage, roomUnder, OUT_MS, type TriSpec } from './TriFly';
import { VolBuild } from './volPlay';
import { runCues, type Cue } from '../../explorer/wordCues';
import { OWN_SCROLL, stuckBottom } from '../../explorer/stickFig';
import { FigStrip, HINT_STRIP } from '../../explorer/PageScrollHint';
import { Rad, radText } from './pyGeo';
import { Bs, Sd, areaExamples, areaOf, slantOf } from './areaLines';
import { areaStory } from './areaStory';
import { NET_COL, mixTurn, netAt, netOf } from './solNets';
import { NetCtrl } from './NetCtrl';

// (it. 951) six examples: 1. cylinder → cone → sphere, 2. a cylinder, 3. a cone, 4. a sphere, 5. a cube (a), 6. a square
// pyramid (a even, h below a — Julian: not tall over a small base)
type Ex = { r: number; h: number; a: number; b?: number; py?: FrPy };
// (it. 1058) a frustum's Pythagoras: the slant (g on the cone, s on the pyramid), the diagonal D, or back from the slant to the
// small radius / side ('inv') — in turn, by New Numbers
type FrPy = 'g' | 'D' | 'inv' | 'o';
// (whole-number right triangles: two legs and the long side)
// (a frustum's top, of a size that can be seen: `topOk`)
const topOf = (g: ReturnType<typeof rngOf>, big: (top: number) => number, from: number, to: number, step = 1): number => {
  const L: number[] = [];
  for (let q = from; q <= to; q += step) if (topOk(q, big(q))) L.push(q);
  return L[g.int(0, L.length - 1)];
};
const TRIPLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [12, 5, 13], [4, 3, 5], [8, 6, 10], [12, 9, 15], [15, 8, 17], [16, 12, 20], [24, 7, 25], [20, 15, 25], [24, 10, 26], [21, 20, 29]];
function frustaOf(g: ReturnType<typeof rngOf>, py: FrPy): [Ex, Ex] {
  // the cone: R − r (slant) or R + r (diagonal) a leg of a whole triangle whose other leg is h
  const pickT = (ok: (d: number, hh: number) => boolean) => { const L = TRIPLES.filter(([d, hh]) => ok(d, hh)); return L[g.int(0, L.length - 1)]; };
  let cone: Ex, pyr: Ex;
  if (py === 'D') {
    const [s0, hh] = pickT((d, q) => d >= 3 && d <= 25 && q <= 25);
    const r = topOf(g, q => s0 - q, 1, s0), R = s0 - r;
    cone = { r: R, b: r, h: hh, a: 4, py };
    // the pyramid: D² = h² + (a + b)² / 2 — a + b even, so that half its square is whole
    const a = 2 * g.int(3, 11), b = topOf(g, () => a, 2, a, 2), ph = g.int(2, 20);
    pyr = { r: 0, a, b, h: ph, py };
  } else if (py === 'o') {
    // (the line from the top's centre to the bottom's edge over R: R and h a whole triangle's legs)
    const [R, hh] = pickT((d0, q) => d0 >= 2 && d0 <= 25 && q <= 25);
    cone = { r: R, b: topOf(g, () => R, 1, R), h: hh, a: 4, py };
    const a = 2 * g.int(3, 11), b = topOf(g, () => a, 1, a);
    pyr = { r: 0, a, b, h: g.int(2, 20), py };
  } else {
    const [d, hh] = pickT((d0, q) => d0 <= 16 && q <= 25);
    const r = topOf(g, q => q + d, 1, 25 - d), R = r + d;
    cone = { r: R, b: r, h: hh, a: 4, py };
    // the pyramid: (a − b) / 2 a leg of a whole triangle whose other leg is h
    const [d2, h2] = pickT((d0, q) => d0 <= 8 && q <= 24);
    const b = topOf(g, q => q + 2 * d2, 1, 24 - 2 * d2), a = b + 2 * d2;
    pyr = { r: 0, a, b, h: h2, py };
  }
  return [cone, pyr];
}
// (it. 1025, Julian: "from 1 to 25, varied: h = 1 and r = 3, or h = 3 and r = 1") four kinds in turn — flat, tall, about as
// high as wide, anything —, the seed says which: New Numbers never gives the same kind twice in a row (useProblem). Most
// of the time a cone's volume comes out whole (r² · h a multiple of 3)
const MOST = 25;
const VO_KINDS = 4;
export const examplesOf = (seed: number): Ex[] => {
  const n = Math.max(1, Math.round(seed)), g = rngOf(n * 7919), kind = n % VO_KINDS;
  const pair = (kd: number): { r: number; h: number } => {
    const any = g.int(0, 3) === 0;
    for (;;) {
      const r = kd === 1 ? g.int(1, 7) : kd === 0 ? g.int(3, MOST) : g.int(1, MOST);
      const h = kd === 0 ? g.int(1, Math.max(1, Math.floor(r * 0.8))) : kd === 1 ? g.int(Math.min(MOST, 3 * r), MOST) : kd === 2 ? g.int(r, Math.min(MOST, Math.max(r, Math.round(r * 2.6)))) : g.int(1, MOST);
      if (any || (r * r * h) % 3 === 0) return { r, h };
    }
  };
  const a = { ...pair(kind), a: 4 };
  const b = { ...pair((kind + 1) % VO_KINDS), a: 4 }, c = { ...pair((kind + 2) % VO_KINDS), a: 4 };
  // (the pyramid: a even — a/2, a − 2 and a/2 + 1 are lengths of its other bases —, from flat to tall like the others)
  const pa = 2 * g.int(2, 12), ph = kind === 0 ? g.int(1, Math.max(1, pa / 2 - 1)) : kind === 1 ? g.int(Math.min(MOST, pa + 1), MOST) : g.int(1, MOST);
  // (it. 1058) 7. a cone frustum, 8. a square pyramid frustum
  const py: FrPy = (['g', 'D', 'inv', 'o'] as const)[n % 4];
  return [a, b, c, { r: g.int(1, MOST), h: 0, a: 4 }, { r: 0, h: 0, a: g.int(1, MOST) }, { r: 0, h: ph, a: pa }, ...frustaOf(g, py)];
};
// (it. 953, Julian) the Volume line in a raised 3D box, tinted in the shape's colour, sharp (little blur)
const box3 = (c: string) => ({ borderColor: `color-mix(in srgb, ${c} 45%, #3b4a5c)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 16%, #222c39), color-mix(in srgb, ${c} 8%, #131a23))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.08), 0 4px 0 color-mix(in srgb, ${c} 40%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` });
// (it. 953, Julian: a shape picked, the board 5–6 px under the Explain to Me band and all on the screen, no scrolling)
const NEX = 8;
// (it. 1094) the sizes the lines are tried at, the biggest that fits; from PAIR on, the short ones also stand side by side
const KS = [1.3, 1.23, 1.16, 1.08, 1, 0.94, 1, 0.94, 0.88, 0.82, 0.77, 0.72], PAIR = 6;
// (sel: a tab picked by hand — that shape alone, with its formulas)
// (py: it. 994 — Explain to Me shows the shape in 3D again for its Pythagoras part)
type St = { ex: number; t: VolT; fill: number; disk: boolean; cyl: boolean; pour: number; f: number; sel?: boolean; one?: boolean; py?: boolean };
const TABS: [string, string][] = [['Cylinder', VO_CY], ['Cone', VO_CO], ['Sphere', VO_SP], ['Cube', VO_COL[3][0]], ['Pyramid', VO_COL[4][0]], ['Cut cone', VO_COL[5][0]], ['Cut pyramid', VO_COL[6][0]]];
// (it. 1057) the order the carousel shows them in: each frustum right after the shape it is cut from
const TAB_ORDER = [0, 1, 5, 2, 3, 4, 6];

// (Julian, it. 951 — mock-up "Volume: the formulas, clearer", e0a7f748) the lines of an example: what the shape is,
// then each step with its name in front; plain letters (no handwriting); fractions 1 over 3; a dot between the things
// we multiply, with room around them; a long line breaks into two even halves (text-balance), never one word alone
const Fr = ({ a, b }: { a: ReactNode; b: ReactNode }) => <span data-wand-unit className="inline-flex flex-col items-center align-middle leading-none text-[0.8em] mx-[0.08em]"><span className="border-b-2 border-current px-[0.2em] pb-[2px]">{a}</span><span className="px-[0.2em] pt-[2px]">{b}</span></span>;
// (it. 997, Julian: fractions, never a slash) "6 · 4 / 2" drawn as 6 · 4 over 2
const over = (s: string | number): ReactNode => { const m = String(s).match(/^(.+) \/ (\S+)$/); return m ? <Fr a={m[1]} b={m[2]} /> : s; };
const D = () => <span data-wand-op className="text-[#7dd3fc] font-black">·</span>;
// (a fraction squared: its brackets close to it)
const Sq2 = ({ children }: { children: ReactNode }) => <span className="inline-flex items-center">({children})²</span>;
const Q = () => <span data-wand-op className="text-zinc-500">=</span>;
const AP = () => <span data-wand-op className="text-zinc-500">≈</span>;
const Ok = ({ children }: { children: ReactNode }) => <span data-wand-result className="text-[#86efac]">{children}</span>;
// (it. 1013: or at "≈")
// (Julian) an equation breaks only at "=": each piece from one "=" to the next stays on one line
const M = ({ children }: { children: ReactNode }) => {
  const parts: ReactNode[][] = [[]];
  Children.toArray(children).forEach(c => { if (isValidElement(c) && (c.type === Q || c.type === AP) && parts[parts.length - 1].length) parts.push([]); parts[parts.length - 1].push(c); });
  const bits = parts.map((p, i) => <span key={i} className="vo-p inline-flex items-center gap-x-[0.4em] whitespace-nowrap">{p}</span>);
  // (it. 1104, Julian: "V alone on its row, the = under it: not so") beside the picture what is before the first "=" goes down with it (`vo-a`)
  return <span className="vo-m inline-flex flex-wrap items-center justify-center gap-x-[0.4em] gap-y-1 align-middle">{bits.length > 1 ? <><span className="vo-a contents">{bits.slice(0, 2)}</span>{bits.slice(2)}</> : bits}</span>;
};
// "112π", "112/3 π" as 112 over 3
const Pi = ({ n, d = 1 }: { n: number; d?: number }) => { const g = gcd(n, d), a = n / g, b = d / g; return b === 1 ? <>{pn(a)}</> : <><Fr a={a} b={b} /> π</>; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
// (it. 1013, Julian) π's value put in before the last number, and that with two decimals: 24π ≈ 24 · 3.14 = 75.36
const lowest = (n: number, d = 1): [number, number] => { const g = gcd(n, d); return [n / g, d / g]; };
const piNum = (n: number, d = 1) => (n * 3.14) / d;
const piExact = (n: number, d = 1) => Math.abs(piNum(n, d) * 100 - Math.round(piNum(n, d) * 100)) < 1e-6;
const piVal = (n: number, d = 1): string => { const v = piNum(n, d); return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2); };
const piEnd = (n: number, d = 1): ReactNode[] => { const [a, b] = lowest(n, d); return [<AP key="a" />, b === 1 ? String(a) : <Fr key="n" a={a} b={b} />, <D key="d" />, '3.14', piExact(n, d) ? <Q key="q" /> : <AP key="q" />, <span key="v" className="text-[#86efac]">{piVal(n, d)}</span>]; };
// (it. 1093) `on`: goes on from the line before it — on the same row where there is room (a computer)
// (it. 993–994) `tri`: a Pythagoras line — its right triangle comes to it (TriFly); `id`: found by Explain to Me
type Line = { k?: string; l: ReactNode; big?: boolean; head?: string; c?: string; kc?: string; tri?: TriSpec; id?: string; on?: boolean };
// (Julian) a square root worked out so the child sees where it comes from:
// √32 = √(16 · 2) = √16 · √2 = √(4²) · √2 = 4 · √2, then √2 ≈ 1.414, so 4 · √2 ≈ 4 · 1.414 ≈ 5.66
// (the last line of a block, found by Explain to Me)
const endId = (L: Line[], id: string): Line[] => L.map((x, i) => (i === L.length - 1 ? { ...x, id } : x));
// (it. 1107) a right triangle's words, each in its line's colour
const lab = (labels: [string, string, string]): { labels: [string, string, string]; cols: [string, string, string] } => ({ labels, cols: labels.map(colOf) as [string, string, string] });
function rootLines(n: number, v: string, kc: string = colOf(v)): Line[] {
  let k = 1;
  for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) k = i;
  const m = n / (k * k), val = Math.sqrt(n);
  if (m === 1) return [{ on: true, k: 'The root', kc, l: <M>{v} <Q /> <Rad>{n}</Rad> <Q /> <Rad>{k}²</Rad> <Q /> <Ok>{k}</Ok></M> }];
  if (k === 1) return [{ on: true, k: `No square inside ${n}`, kc, l: <M>{v} <Q /> <Rad>{n}</Rad> <AP /> <Ok>{val.toFixed(2)}</Ok></M> }];
  const sm = Math.sqrt(m);
  return [
    // (it. 953, Julian: each on ONE line where there is room) the chain in two shorter lines: split the number, then pull
    // the square out
    { on: true, k: `${n} = ${k * k} · ${m}`, kc, l: <M>{v} <Q /> <Rad>{n}</Rad> <Q /> <Rad>{k * k} · {m}</Rad> <Q /> <Rad>{k * k}</Rad> <D /> <Rad>{m}</Rad></M> },
    { on: true, k: `√${k * k} = √(${k}²) = ${k}`, kc, l: <M>{v} <Q /> <Rad>{k}²</Rad> <D /> <Rad>{m}</Rad> <Q /> {k} <D /> <Rad>{m}</Rad></M> },
    { on: true, k: `√${m} ≈ ${sm.toFixed(3)}`, kc, l: <M>{v} <Q /> {k} <D /> <Rad>{m}</Rad> <AP /> {k} <D /> {sm.toFixed(3)} <AP /> <Ok>{val.toFixed(2)}</Ok></M> },
  ];
}
// (it. 993, Julian — mock-ups "pyramid: all bases") every pyramid: R (the centre O of the base to a corner) and the edge e
// over it, r (O straight to a side, foot M) and the slanted height s over it — each with its right triangle and
// Pythagoras; a length that is not a whole number to one or two decimals
const whole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
const fm = (x: number) => String(whole(x) ? Math.round(x) : Math.round(x * 100) / 100);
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
const isMany = (pb: PyrBase) => pb.id === 'penta' || pb.id === 'hexa';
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
function valsOf(t: VolT, e: Ex, pb: PyrBase): Record<string, string> {
  const { r, h, a } = e;
  if (t <= 2) { const v = eqv(Math.hypot(t === 2 ? r : h, r)); return { D: v, s: v }; }
  if (t === 3) return { d: eqv(a * Math.SQRT2), D: eqv(a * Math.sqrt(3)) };
  if (t === 5) { const L = frLegs(true, e); return { [L.name]: eqv(Math.sqrt(L.v2)) }; }
  const cv = (x: number): Record<string, string> => (['rhombus', 'para', 'tri'].includes(pb.id) ? { c: eqv(baseRows(pb, x).c) } : {});
  if (t === 6) { const F = frPyr(pb, e); return { ...cv(F.a), r: eqv(F.r0), 'r′': eqv(F.k * F.r0), R: eqv(F.R0), 'R′': eqv(F.k * F.R0), [F.name]: eqv(Math.sqrt(F.v2)) }; }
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
const ex2 = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
// a square root: worked out when whole, else about
const rootOf = (v2: number, nm: string): Line[] => (whole(v2) ? rootLines(Math.round(v2), nm) : [{ on: true, k: `√${fm(v2)}`, kc: colOf(nm), l: <M>{nm} <AP /> <Rad>{fm(v2)}</Rad> <AP /> <Ok>{Math.sqrt(v2).toFixed(2)}</Ok></M> }]);
// (the top: half as long every way)
const topNums = (pb: PyrBase, a: number): [string, number][] => (pb.id === 'rect' ? [['a', a], ['b', a - 2]] : pb.id === 'rhombus' ? [['d₁', a + 2], ['d₂', a]] : pb.id === 'tri' ? [['b', a + 2], ['height', a]] : [['a', pyrSide(a)]]);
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
  if (F.py === 'o') return [head, ...vol, Rb, Rt, { k: "From O' to a corner", kc: colOf('l'), tri: { kind: 'l', hh: h, bb: F.leg, ...lab(['h', 'R', 'l']) }, l: <M>l² <Q /> h² + R² <Q /> {h * h} + {fm(F.R2)} {Eq(F.v2)} {fm(F.v2)}</M> }, ...endId(rootOf(F.v2, 'l'), 'l-end')];
  const dd = F.py === 'D' ? 'R − R′' : 'r − r′';
  return [head, ...vol, ...(F.py === 'D' ? [Rb, Rt] : [...rb, rt]),
    { k: F.py === 'D' ? 'Edge e' : 'Slanted height s', kc: colOf(nm), tri: { kind: nm, hh: h, bb: F.leg, ...lab(['h', dd, nm]) }, l: <M>{nm}² <Q /> h² + ({dd})² <Q /> {h * h} + {fm(F.leg2)} {Eq(F.v2)} {fm(F.v2)}</M> },
    ...endId(rootOf(F.v2, nm), `${nm}-end`)];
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
  return [head, ...vol, first, ...endId(rootOf(L.v2, nm), `${nm}-end`)];
}
function linesOf(ex: number, e6: Ex, withPy = false, t: VolT = 0, pb: PyrBase = PYR_BASES[0]): Line[] {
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

// (it. 959, Julian) the shape picked last: the board is made again for Explain to Me, New Numbers, Stop and « » — it
// stays on that shape (it used to go back to the cylinder every time)
let lastTab: VolT = 0;
let frBaseIx = 0;
// (it. 960, Julian) the board keeps its size while explaining: the picture's height and the card's height seen at rest
// (at this width) are kept for the explanation; `seen`: a board was shown before (New Numbers / Stop make it again —
// the shape then comes in with one of its ways); `fromRun`: the last one was explaining (the tabs come back)
const mem = { w: 0, aw: 0, fig: 0, card: 0, col: 0, numW: 0, num: 0 };
// (it. 1011) the same width but for a scroll bar's: else the bar came, the width no longer matched, the board grew short,
// the bar went, it matched again… — the pyramid shook, up and down, at every frame
const sameW = (a: number, b: number) => Math.abs(a - b) <= 20;
let seen = false, fromRun = false;
// (it. 953) never the same way twice in a row — kept across the board being made again
const lastFig = { tab: [-1, -1, -1, -1, -1], prev: -1 };

const lastLine = { tab: [-1, -1, -1, -1, -1], prev: -1 };
const tabState = (t: VolT, area = false): St => ({ ex: t === 3 ? 4 : t === 4 ? 5 : t === 5 ? 6 : t === 6 ? 7 : area ? t : 0, t, fill: 0, disk: false, cyl: t === 2, pour: 0, f: 99, sel: true });

// (it. 1027) Areas of solids: the working — each piece of the net, then all of it — in the net's two colours
const NAMES = ['Cylinder', 'Cone', 'Sphere', 'Cube', 'Pyramid'];
function areaLinesOf(t: VolT, e: Ex): Line[] {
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
const AREA_SHOW: Record<string, number>[] = [{ h: 1, r: 1, '@h': 3, '@r': 3 }, { h: 1, r: 1, D: 1, '@h': 3, '@r': 3, '@D': 3, '=s': 1 }, { r: 1, '@r': 3 }, { a: 1, '@a': 3 }, { a: 1, h: 1, r: 1, s: 1, '@h': 3, '@r': 3, '@s': 3, '=s': 1 }];

export default function VolumeBoard(p: BoardProps): ReactElement { return <SolidsBoard {...p} />; }
// (it. 1027) one board for Volume and for Areas of solids (`area`): the same tabs, figure, controls, wand and hold
export function SolidsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight, area = false }: BoardProps & { area?: boolean }): ReactElement {
  const exs = useMemo(() => (area ? areaExamples : examplesOf)(numberValue(num1)), [num1, area]);
  const tall = isUpright(availableWidth, availableHeight);
  // (a phone held sideways: the board narrow beside the buttons — a smaller shape, small words)
  const low = isLowBoard(tall, availableWidth);
  const w0 = useBoardWidth(tall ? 340 : 720, tall ? 420 : 380, availableWidth, availableHeight);
  // (a phone held sideways: all the width there is beside the buttons — the page may scroll down a little)
  // (Julian, it. 951: the board 40% bigger on desktop and tablet, the phone as it is) a wide screen / a tablet held
  // upright: all the width there is (up to 1500px on desktop); a phone: as before
  const phone = tall && (availableWidth ?? 0) < 420;
  // (it. 972) the card's reach to the screen's edges on a phone (see below)
  const [reach, setReach] = useState<[number, number]>([0, 0]);
  const [sideW, setSideW] = useState(0);
  useLayoutEffect(() => {
    const fit = () => {
      const m = document.querySelector('[role="switch"][aria-label*="mode ("]')?.getBoundingClientRect(), p = document.querySelector('[data-panel]')?.getBoundingClientRect();
      if (m && p && m.width) setSideW(Math.floor(p.width - 2 * (m.left - p.left)));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [availableWidth]);
  // (it. 1097, Julian: "widen it until it lines up with the Learning button, the same room at the right") `sideW`: from the left edge of the
  // Learning key's row to as far from the right edge of the panel, measured — a computer and a tablet, on any width. The board is wider than its
  // frame then (`out` on each side, taken back by its margins)
  // (it. 1098: Julian's Chrome writes at 22px, not 16 — the window came out 1427px of 2006 there) `R`: how much bigger the browser's letters are.
  // `availableWidth` is counted at 16px; the board's own px (the row of bases, the picture's column …) grow by it, and `wn` is the width at 16px
  const R = low || phone ? 1 : remK();
  const own0 = (availableWidth ?? 1000) * R - 16, lined = !low && !phone && sideW > own0 && sideW - own0 < 60 * R;
  const wNow = low ? Math.max(w0, (availableWidth ?? 640) - 16) : phone ? w0 : lined ? sideW : Math.max(w0, own0);
  // (it. 1015) the board keeps the width it had while explaining and after "Done!": the bar coming at the end left less
  // height, and on a phone the whole board fell from 340 to 200 px (a turned screen changes `availableWidth`: then anew)
  const held = useRef(false);
  const w = held.current && mem.w && sameW(mem.aw, availableWidth ?? 0) ? mem.w : wNow;
  const wn = w / R;
  const out = !low && !phone && w > own0 ? (w - own0) / 2 : 0;
  // (it. 951, Julian) a tab picked by hand: the shape in real 3D, to grab and turn
  // (it. 1109) where each solid starts: a frustum's by its numbers too, so no point of it stands on an edge
  const home = (t: VolT, p: PyrBase): Turn => { if (t !== 6) return turnStart(t, p); const x = exs[7], F = frPyr(p, x); return turnStart(6, p, { a: F.a, b: F.b, h: x.h, py: F.py }); };
  const [turn, setTurn] = useState<Turn>(() => home(lastTab, lastTab === 6 ? FR_BASES[frBaseIx] : PYR_BASES[area ? 0 : pyrBaseIx()]));
  // (it. 993) where the pyramid's right triangles are on the screen (TriFly)
  const anchors = useRef<TriAnchors | null>(null);
  // (it. 951) "How it is built": the frame being drawn (null: the shape itself)
  const [frame, setFrame] = useState<BFrame | null>(null);
  const [S, setS] = useState<St>(() => tabState(lastTab, area));
  // (it. 1027) how far the solid is open, by hand
  const [net, setNet] = useState(0);
  // (it. 964) the pyramid's base (kept when the board is made again)
  const [pbIx, setPbIx] = useState(pyrBaseIx);
  // (it. 1059) the pyramid frustum's base, on its own carousel (kept when the board is made again)
  const [frIx, setFrIx] = useState(() => frBaseIx);
  const baseFor = (t: VolT): PyrBase => (t === 6 ? FR_BASES[frIx] : PYR_BASES[area ? 0 : pbIx]);
  const pb = baseFor(S.t);
  const numRef = useRef<HTMLDivElement>(null);
  const set = (p: Partial<St>) => setS(s => ({ ...s, ...p }));

  // (it. 962, Julian) Explain to Me: each line drawn (from its top / its centre outwards) right after the voice names it
  const [reveal, setReveal] = useState<Record<string, number>>({});
  // (it. 1003, Julian) the right triangles taken out to their formulas, big, and staying there (false: still flying)
  const [tris, setTris] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (!run) return;
    let alive = true;
    const drawIn = (key: string, ms = 900) => new Promise<void>(done => {
      // (no time while « / » seeks; held while paused)
      if (seek.active) { setReveal(o => ({ ...o, [key]: 1 })); done(); return; }
      let t0 = performance.now(), last = t0;
      const step = () => {
        if (!alive) { done(); return; }
        const now = performance.now();
        if (pauseState.paused) t0 += now - last;
        last = now;
        const x = Math.min(1, (now - t0) / ms), e2 = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
        setReveal(o => ({ ...o, [key]: x >= 1 ? 1 : e2 }));
        if (x < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    // (it. 1013, Julian: "in step with the voice, a word or two behind at most") what is drawn waits for its WORD: each
    // sentence says where a line starts, how it goes and where it ends, and the board does it as it is said (wordCues).
    // (it. 1003) where a line starts and where it ends light up in gold (a centre: its crossing diameters); once the line
    // is drawn they grow small and stay (it. 1013)
    let drawing: Promise<unknown> = Promise.resolve();
    const beat = (ms: number) => new Promise<void>(res => pausableTimeout(() => res(), seek.active ? 0 : ms));
    const mark = (k: string, v: number) => setReveal(o => ({ ...o, [`@${k}`]: v }));
    // (it. 1112) a length worked out: its value comes by its letter on the picture
    const val = (k: string) => () => setReveal(o => ({ ...o, [`=${k}`]: 1 }));
    // (it. 1010) a phone held upright, the page down at the last triangle's lines: the shape comes back on the screen
    // before a new line is drawn in it, and the page stays there until its triangle is taken out
    const showFig = () => {
      const top = cardRef.current?.querySelector('[data-vo-spin]')?.getBoundingClientRect().top ?? 0;
      // (it. 1023: a figure that stays on the screen needs nothing)
      if (seek.active || top >= 0 || stuckBottom() || document.documentElement.scrollHeight <= window.innerHeight + 2) return;
      document.body.dataset.pageHeld = String(performance.now() + 60000);
      glidePage(top - 8, 800);
    };
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    // (it. 994: a Pythagoras line — the balloon by that line, never over it: its triangle comes there)
    const say = async (text: string, last = false, onShow?: () => void, at?: Element | null) => { await drawing; await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [at ?? numRef.current], last, onShow); await explainWhenShown(); };
    // a sentence and what happens at its words. A line `k`: `lit(k)` lights where it starts, `dr(k)` draws it
    const lines: Promise<void>[] = [];
    const lit = (k: string) => () => mark(k, 1);
    // (once it is drawn and its end — if the sentence names it — is lit, a moment more, then both ends grow small)
    const dr = (k: string, ms = 1000, end: Promise<void> = Promise.resolve()) => () => { lines.push(Promise.all([drawIn(k, ms), end]).then(async () => { await beat(450); if (alive) mark(k, 3); })); };
    const tell = (text: string, cues: Cue[], o: { fig?: boolean; first?: () => void; at?: Element | null } = {}) => say(text, false, () => {
      o.first?.();
      if (o.fig) showFig();
      if (area) document.querySelector('[data-wand-zone="figure"]')?.toggleAttribute('data-wand-first', !!o.fig);
      drawing = runCues(text, cues, () => alive).then(() => Promise.all(lines.splice(0)));
    }, o.at);
    // (a line, whole: its start at the word `a`, drawn from `b`, its end at `c`)
    const draw = (k: string, a: string, b: string, c: string): Cue[] => {
      let seen2: () => void = () => {};
      const end = new Promise<void>(r => { seen2 = r; });
      return [[a, lit(k)], [b, dr(k, 1000, end)], [c, () => { mark(k, 2); seen2(); }]];
    };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      // (it. 959, Julian) Explain to Me explains the shape that is on the board — the numbers it shows — and only it
      const t = lastTab, base = tabState(t, area), e0 = exs[base.ex];
      const off = { fill: 0, disk: false, cyl: false, pour: 0, sel: false, one: true };
      const go = (p: Partial<St>) => setS({ ...base, ...off, f: 0, ...p });
      const next = async (ms = 700) => alive && (await wait(ms)) && alive;
      // (it. 993–994, Julian) a right triangle taken out to its Pythagoras line as that line shows, while the voice works
      // it out; (it. 1013) its root's lines come when the voice gets to them ("So …")
      const triSay = async (LL: Line[], k: string, text: string): Promise<boolean> => {
        const ix = LL.findIndex(l => l.tri?.kind === k), ln = LL[ix], end = LL.findIndex(l => l.id === `${k}-end`);
        let flight: Promise<void> = Promise.resolve();
        const row = numRef.current?.querySelector(`[data-vo-line="${k}"]`);
        await tell(text, [['So', () => { set({ f: end }); val(area && k === 'D' ? 's' : k)(); }]], { at: row, first: () => {
          set({ f: ix });
          if (!ln?.tri) return;
          const spec = ln.tri;
          // (it. 1010) it lights up in the shape first, the page still: the page moves down with it, not before it
          document.body.dataset.pageHeld = String(performance.now() + 1000);
          setTris(o => ({ ...o, [k]: false }));
          // (once its big place is made: it flies there, and stays)
          flight = new Promise<void>(res => requestAnimationFrame(() => requestAnimationFrame(() => { void flyTo(spec, Promise.resolve(), true, () => { if (!seek.active) roomUnder(row, 430, OUT_MS); }).then(() => { if (alive) setTris(o => ({ ...o, [k]: true })); res(); }); })));
        } });
        await flight;
        await explainGate();
        return alive && (await wait(900));
      };
      const num = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? `${Math.round(v)}` : `${Math.round(v * 100) / 100}`);
      const rootSay = (v2: number, exact = true) => { const q = Math.sqrt(v2); return exact && Math.abs(q - Math.round(q)) < 1e-9 ? `the square root of ${num(v2)}, that is ${Math.round(q)}` : `the square root of ${num(v2)}, about ${q.toFixed(2)}`; };
      // (it. 1013, Julian) π's value put in: "Put 3.14 in place of π: 24 · 3.14 = 75.36."
      const piSay = (n: number, d = 1) => { const [a, b] = lowest(n, d); return `Put 3.14 in place of π: ${b === 1 ? a : `${a}/${b}`} · 3.14 ${piExact(n, d) ? '=' : 'is about'} ${piVal(n, d)}.`; };
      // (it. 994) the cylinder, the cone, the sphere: the 3D shape comes back, and D with h (or r) and r
      const pyD = async (hh: number, R0: number, intro: string, a: string, b: string, c: string): Promise<boolean> => {
        const LL = linesOf(t + 1, e0, true, t);
        await tell(intro, draw('D', a, b, c), { fig: true, first: () => set({ py: true }) });
        if (!(await next())) return false;
        const a2 = hh * hh, b2 = R0 * R0, first = t === 2 ? 'r' : 'h';
        if (!(await triSay(LL, 'D', `Take that triangle out. Pythagoras: D squared = ${first} squared + r squared = ${a2} + ${b2} = ${a2 + b2}. So D is ${rootSay(a2 + b2)}.`))) return false;
        return next();
      };
      // (it. 1112, Julian: "say how you got it") r and R said the way their rows show them
      const rWords = (A0: number): string => {
        const { r2 } = pyrLens(pb, A0), rv = Math.sqrt(r2), sd = pyrSide(A0), is = (x: number) => (ex2(x) ? `= ${fm(x)}` : `is about ${fm(x)}`), c = baseRows(pb, A0).c, B0 = pb.area(A0);
        if (pb.id === 'hexa') return `A corner is as far from O as a side is long, ${sd}, and half a side is ${num(sd / 2)}. Pythagoras: r squared = ${sd * sd} − ${num((sd * sd) / 4)} = ${num(r2)}. So r ${is(rv)}.`;
        if (pb.id === 'penta') return `This one is given, it needs maths from later years. So r ${is(rv)}.`;
        if (pb.id === 'rhombus') return `The side c comes from the two half diagonals: c squared = ${num(((A0 + 2) / 2) ** 2)} + ${num((A0 / 2) ** 2)}, so c ${is(c)}. A quarter of the rhombus is a right triangle, and r is its height on c. So r = ${num((A0 + 2) / 2)} · ${num(A0 / 2)} / c, r ${is(rv)}.`;
        if (pb.id === 'para') return `The slanted side c: c squared = 4 + ${(A0 - 2) ** 2}, so c ${is(c)}. The area is also c · 2r. So r = ${fm(B0)} / 2c, r ${is(rv)}.`;
        if (pb.id === 'tri') return `The slanted side c: c squared = ${num(((A0 + 2) / 2) ** 2)} + ${A0 * A0}, so c ${is(c)}. From O the base splits in three equal triangles, and r is the height of the one on c. So r = 2B / 3c, r ${is(rv)}.`;
        return `It is half of a. So r = ${num(rv)}.`;
      };
      const cCue: Cue[] = ['rhombus', 'para', 'tri'].includes(pb.id) ? [['c', val('c')]] : [];
      const RWords = (A0: number): string => {
        const g = pyrRad(pb, A0), { R2, r2 } = pyrLens(pb, A0), Rv = Math.sqrt(R2), sd = pyrSide(A0), x = Math.abs(g.V[0]), z = Math.abs(g.V[1]), is = ex2(Rv) ? `= ${fm(Rv)}` : `is about ${fm(Rv)}`;
        if (pb.id === 'hexa') return `In a regular hexagon it is as long as the side. So R = ${sd}.`;
        if (pb.id === 'penta') return `With r and half a side it makes a right triangle: R squared is about ${fm(r2)} + ${num((sd * sd) / 4)} = ${fm(R2)}. So R ${is}.`;
        if (x < 1e-9 || z < 1e-9) return `It is half the diagonal. So R = ${num(x + z)}.`;
        return `Pythagoras on the floor: R squared = ${num(x)} squared + ${pb.id === 'tri' ? 'a third of the height' : num(z)} squared${ex2(R2) ? ' =' : ', about'} ${num(R2)}. So R ${is}.`;
      };
      // (a pentagon, a hexagon: r, one of its equal triangles, then all of them)
      const manyBase = async (A0: number, rk: 'r' | 'rb', at: (id: string) => number): Promise<boolean> => {
        const { triA } = baseRows(pb, A0), sd = pyrSide(A0), n = pb.id === 'penta' ? 5 : 6, rv = Math.sqrt(pyrLens(pb, A0).r2);
        await tell(`From the centre O, straight out to the middle M of a side: that is r. ${rWords(A0)}`, [...draw(rk, 'centre', 'straight', 'side'), ['that', () => set({ f: at('r') })], ['So', val('r')]], { fig: true });
        if (!(await next())) return false;
        await tell(`Now one triangle from O to that side. The side is ${sd}, the height is r. Its area: ${sd} · ${fm(rv)} / 2${ex2(triA) ? ' =' : ', about'} ${fm(triA)}.`, [['triangle', dr('tri1', 500)], ['area', () => set({ f: at('tri1') })]], { fig: true });
        if (!(await next())) return false;
        await tell(`The base has ${n} triangles like it. B = ${n} · ${fm(triA)}${Math.abs(n * triA - pb.area(A0)) < 1e-6 ? ' =' : ', about'} ${fm(pb.area(A0))}.`, [['B', () => set({ f: at('B') })]]);
        return next();
      };
      // (it. 993, Julian) a pyramid, after its volume: R and the edge e, r and the slanted height s — each right triangle
      // taken out to its Pythagoras line while the voice works it out
      const pyth = async (A0: number, H0: number): Promise<boolean> => {
        const LL = linesOf(5, e0, true, 4, pb), at = (id: string) => LL.findIndex(l => l.id === id);
        const { R2, r2, exactR, exactr } = pyrLens(pb, A0);
        await tell(`Now two more lengths, found with Pythagoras. From the centre O of the base out to a corner: that is R. ${RWords(A0)}`, [...draw('R', 'centre', 'out', 'corner'), ['R', () => set({ f: at('R') })], ['So', val('R')]], { fig: true });
        if (!(await next())) return false;
        await tell('From the top, along the side, down to that corner: that is the edge e. The height h, R and e make a right triangle, its right angle at O.', draw('e', 'top', 'side', 'corner'), { fig: true });
        if (!(await next())) return false;
        if (!(await triSay(LL, 'e', `Take that triangle out. Pythagoras: e squared = h squared + R squared = ${H0 * H0} + ${num(R2)} = ${num(H0 * H0 + R2)}. So e is ${rootSay(H0 * H0 + R2, exactR)}.`))) return false;
        if (!isMany(pb)) {
          await tell(`From O straight out to a side, meeting it at a right angle, in M: that is r. ${rWords(A0)}`, [...draw('r', 'O', 'straight', 'side'), ['r', () => set({ f: at('r') })], ...cCue, ['So', val('r')]], { fig: true });
          if (!(await next())) return false;
        }
        await tell('From the top, on that face, down to M: that is the slanted height s. The height h, r and s make a right triangle too.', draw('s', 'top', 'on', 'M'), { fig: true });
        if (!(await next())) return false;
        if (!(await triSay(LL, 's', `Take it out. Pythagoras: s squared = h squared + r squared = ${H0 * H0} + ${num(r2)} = ${num(H0 * H0 + r2)}. So s is ${rootSay(H0 * H0 + r2, exactr)}.`))) return false;
        return next();
      };
      // (it. 1013, Julian) first of all the shape's own line, read out loud, the wand on every word; then the explanation
      const what = area ? areaLinesOf(t, e0)[0] : linesOf(t >= 3 ? base.ex : t + 1, e0, false, t, pb)[0];
      go({});
      await say(`${what.head}: ${String(what.l)}.`);
      if (!(await next())) return;
      if (area) {
        const LL = areaLinesOf(t, e0);
        await areaStory(t, e0, { say, tell, draw, dr, next, tri: (k, text) => triSay(LL, k, text), line: id => () => set({ f: LL.findIndex(l => l.id === id) }), root: rootSay, pi: piSay });
        if (!alive) return;
      } else if (t === 0) {
        const { r: R, h: Hh } = e0, v = cylV(R, Hh);
        await say('It is like a can. Volume tells how much it can hold.');
        if (!(await next())) return;
        await tell(`From the centre of the top circle, straight down to the centre of the bottom one: that is its height, h = ${Hh}.`, draw('h', 'centre', 'straight', 'centre'), { fig: true });
        if (!(await next())) return;
        await tell(`From the centre of the circle, out to its edge: that is its radius, r = ${R}.`, draw('r', 'centre', 'out', 'edge'), { fig: true });
        if (!(await next(900))) return;
        await tell(`Start with the circle at the bottom. Its area is π · r² = ${pn(R * R)}. With 3.14 for π, ${R * R} · 3.14 = ${piVal(R * R)}.`, [['circle', () => set({ disk: true })], ['area', () => set({ f: 1 })]]);
        if (!(await next(900))) return;
        await tell(`Now stack that circle up, ${Hh} layers high. Volume = base area · height = ${pn(R * R)} · ${Hh} = ${piText(v)}. ${piSay(v)}`, [['stack', () => set({ disk: false, fill: 1, f: 3 })]]);
        if (!(await next(900))) return;
        if (!(await pyD(Hh, R, 'One more length. From the top of the height, slanting down to the edge of the bottom circle: that is the diagonal D. The lines h, r and D make a right triangle, its right angle at the centre.', 'top', 'slanting', 'edge'))) return;
        await say('Done! A cylinder holds base area · height: π · r² · h.', true);
      } else if (t === 1) {
        const { r: R, h: Hh } = e0, v = cylV(R, Hh);
        await say('It is like an ice-cream cone. How much water fits in it?');
        if (!(await next())) return;
        await tell(`From the point at the top, straight down to the centre of the base: that is its height, h = ${Hh}.`, draw('h', 'point', 'straight', 'centre'), { fig: true });
        if (!(await next())) return;
        await tell(`From the centre of the base, out to its edge: that is its radius, r = ${R}.`, draw('r', 'centre', 'out', 'edge'), { fig: true });
        if (!(await next(900))) return;
        await tell(`Next to it, a cylinder with the same circle and the same height. It holds ${piText(v)}.`, [['cylinder', () => set({ cyl: true })], ['circle', dr('cr', 700)], ['height', dr('ch', 700)], ['It', () => set({ cyl: true, f: 1 })]], { fig: true });
        if (!(await next())) return;
        await tell('Pour one full cone into the cylinder: it fills only one third of it.', [['Pour', () => set({ cyl: true, pour: -70, f: 1 })], ['into', () => set({ fill: 1 / 3 })]]);
        if (!(await next(900))) return;
        await tell(`It takes 3 cones to fill the cylinder. So a cone holds 1/3 of the cylinder: ${piText(v, 3)}. ${piSay(v, 3)}`, [['cones', () => set({ cyl: true, pour: 0, fill: 1 })], ['So', () => set({ f: 3 })]]);
        if (!(await next(900))) return;
        if (!(await pyD(Hh, R, 'One more length. From the tip, slanting down to the edge of the base: that is the side D. The lines h, r and D make a right triangle, its right angle at the centre.', 'tip', 'slanting', 'edge'))) return;
        await say('Done! A cone holds 1/3 of the cylinder with the same base and height: 1/3 · π · r² · h.', true);
      } else if (t === 2) {
        const R = e0.r;
        await tell(`From the centre, out to any point on it, the distance is the same: that is its radius, r = ${R}.`, draw('r', 'centre', 'out', 'point'), { fig: true });
        if (!(await next(900))) return;
        await tell(`It fits exactly in a cylinder. From the top straight down to the bottom it is 2r high, that is ${2 * R}.`, [['cylinder', () => set({ cyl: true, f: 1 })], ...draw('h', 'top', 'straight', 'bottom')], { fig: true });
        if (!(await next())) return;
        await tell('The ball fills 2/3 of that cylinder. That gives V = 4/3 · π · r³.', [['That', () => set({ cyl: true, f: 2 })]]);
        if (!(await next(900))) return;
        await tell(`Now r³ = ${R} · ${R} · ${R} = ${R ** 3}. Then 4/3 · π · ${R ** 3} = ${piText(4 * R ** 3, 3)}. ${piSay(4 * R ** 3, 3)}`, [['Now', () => set({ cyl: true, f: 3 })]]);
        if (!(await next(900))) return;
        if (!(await pyD(R, R, 'One more length. From the top of the ball, slanting down to a point on its middle: that is D. Two radii and D make a right triangle, its right angle at the centre.', 'top', 'slanting', 'point'))) return;
        await say('Done! A sphere holds 4/3 · π · r³.', true);
      } else if (t === 5) {
        // (it. 1058, Julian) the cone frustum: h, R, r one by one, the volume from its three circles, then its Pythagoras — the
        // slant, the diagonal, or the line from the top's centre to the big circle's edge; or, the slant known, back to r first
        const ef = e0 as Ex, LL = linesOf(6, ef, true, 5), at = (id: string) => LL.findIndex(l => l.id === id);
        const { P, q, S: Sm, V: Vv } = frSums(true, ef), Lg = frLegs(true, ef), Hh = ef.h, nm = Lg.name, inv = ef.py === 'inv';
        await say('Think of a bucket, or a lampshade: a cone with its tip cut off.');
        if (!(await next())) return;
        await tell(`From the centre of the top circle, straight down to the centre of the bottom one: that is its height, h = ${Hh}.`, draw('h', 'centre', 'straight', 'centre'), { fig: true });
        if (!(await next())) return;
        await tell(`From the centre of the bottom circle, out to its edge: the big radius, R = ${P}.`, draw('R', 'centre', 'out', 'edge'), { fig: true });
        if (!(await next(900))) return;
        const slantPart = async (): Promise<boolean> => {
          await tell('From the edge of the top circle, slanting down the side to the edge of the bottom one: that is the slant g.', draw('g', 'edge', 'slanting', 'edge'), { fig: true });
          if (!(await next())) return false;
          await tell('Drop a line straight down from that top edge: it is as long as h. On the floor it leaves R − r. These three make a right triangle.', draw('hg', 'Drop', 'straight', 'floor'), { fig: true });
          return next();
        };
        if (inv) {
          await tell(`The small radius r is not given. But we know the slant: g = ${Math.round(Math.sqrt(Lg.v2))}.`, [['not', () => set({ f: 1 })], ['know', val('g')]]);
          if (!(await next())) return;
          if (!(await slantPart())) return;
          if (!(await triSay(LL, 'g', `Take it out. Pythagoras the other way: (R − r) squared = g squared − h squared = ${Math.round(Lg.v2)} − ${Hh * Hh} = ${Lg.d2}. So R − r = ${Lg.d}, and r = ${P} − ${Lg.d} = ${q}.`))) return;
        }
        await tell(`From the centre of the top circle, out to its edge: the small radius, r = ${q}.`, draw('r', 'centre', 'out', 'edge'), { fig: true });
        if (!(await next(900))) return;
        await tell(`Its volume uses three circles: the big one, R squared, the small one, r squared, and one in between, R · r. Their sum: ${P * P} + ${P * q} + ${q * q} = ${Sm}.`, [['sum', () => set({ f: at('sum') })]]);
        if (!(await next(900))) return;
        await tell('Like a cone, it holds 1/3 · π · h, times that sum.', [['holds', () => set({ f: at('V') })]]);
        if (!(await next(900))) return;
        await tell(`V = 1/3 · π · ${Hh} · ${Sm} = ${piText(Vv, 3)}. ${piSay(Vv, 3)}`, [['V', () => set({ f: at('so') })]]);
        if (!(await next(900))) return;
        if (nm === 'g' && !inv) {
          if (!(await slantPart())) return;
          if (!(await triSay(LL, 'g', `Take it out. Pythagoras: g squared = h squared + (R − r) squared = ${Hh * Hh} + ${num(Lg.d2)} = ${num(Lg.v2)}. So g is ${rootSay(Lg.v2)}.`))) return;
        } else if (nm === 'D') {
          await tell('One more length. From the edge of the top circle on the far side, across the inside, down to the edge of the bottom circle on this side: that is the diagonal D.', draw('D', 'edge', 'across', 'edge'), { fig: true });
          if (!(await next())) return;
          await tell(`Drop a line straight down from that top edge: it is as long as h. On the floor, from its foot across to the far edge, it is r + R = ${P + q}. These three make a right triangle.`, [...draw('hD', 'Drop', 'straight', 'floor'), ['floor', dr('d', 800)]], { fig: true });
          if (!(await next())) return;
          if (!(await triSay(LL, 'D', `Take it out. Pythagoras: D squared = h squared + (R + r) squared = ${Hh * Hh} + ${num(Lg.d2)} = ${num(Lg.v2)}. So D is ${rootSay(Lg.v2)}.`))) return;
        } else if (nm === 'l') {
          // (it. 1059, Julian: "from the centres of the two circles to the big one's edge: Pythagoras with h, R and that line")
          await tell('One more length. From the centre of the top circle, slanting down to the edge of the big circle: call it l. The height h, the big radius R and l make a right triangle, its right angle at the bottom centre.', draw('l', 'centre', 'slanting', 'edge'), { fig: true });
          if (!(await next())) return;
          if (!(await triSay(LL, 'l', `Take it out. Pythagoras: l squared = h squared + R squared = ${Hh * Hh} + ${P * P} = ${Hh * Hh + P * P}. So l is ${rootSay(Hh * Hh + P * P)}.`))) return;
        }
        if (!(await next())) return;
        await say('Done! A cone frustum holds 1/3 · π · h · (R² + R · r + r²).', true);
      } else if (t === 6) {
        // (it. 1058–1059, Julian) the pyramid frustum on its base: the two bases, h joining their centres, the volume; then from
        // the centres — r and r′ to the middles of the sides (the right trapezoid) and the slanted height s; or R and R′ to the
        // corners and the edge e; or l from O′ to a corner over R; a square with its slanted height known: back to b first
        const ef = e0 as Ex, F = frPyr(pb, ef), LL = linesOf(7, ef, true, 6, pb), at = (id: string) => LL.findIndex(l => l.id === id);
        const Hh = ef.h, rr = F.r0, r2 = F.k * F.r0, R2t = F.k * F.R0;
        const about = (x: number) => (ex2(x) ? `${fm(x)}` : `about ${fm(x)}`);
        await say(F.sq ? 'Think of a flower pot with square sides: a pyramid with its top cut off.' : `A pyramid on ${pb.say(F.a).split(':')[0]}, with its top cut off. The top is the same shape, half as wide every way, right above the base, in a parallel plane.`);
        if (!(await next())) return;
        if (F.sq) await tell(F.py === 'inv' ? `The big square at the bottom has side a = ${F.a}.` : `The big square at the bottom has side a = ${F.a}, the small one on top b = ${F.b}.`, F.py === 'inv' ? [['bottom', dr('a', 600)]] : [['bottom', dr('a', 600)], ['top', dr('b', 600)]], { fig: true });
        else {
          await tell(`Below, the base: ${topNums(pb, F.a).map(([n, v]) => `${n} = ${v}`).join(', ')}. On top each length is half: ${topNums(pb, F.a).map(([, v]) => `${v} / 2 = ${fm(v / 2)}`).join(', ')}.`, [['base', dr('a', 600)], ['top', dr('b', 600)], ['half', () => set({ f: at('top') })]], { fig: true });
          if (!(await next())) return;
          if (isMany(pb)) { if (!(await manyBase(F.a, 'rb', at))) return; }
          else await tell(`The area of the base: B = ${pb.rule} = ${pb.how(F.a)} = ${fm(F.B)}.`, [['area', () => set({ f: at('B') })]]);
        }
        if (!(await next())) return;
        await tell(`From the centre O′ of the top, straight down to the centre O of the base: that is its height, h = ${Hh}.`, draw('h', 'centre', 'straight', 'centre'), { fig: true });
        if (!(await next(900))) return;
        // (the right trapezoid O M M′ O′: r, r′, then s from M′ down to M and the drop from M′)
        const trap = async (): Promise<boolean> => {
          if (!isMany(pb)) {
            const ri = at(F.sq ? 'rb' : 'r');
            await tell(`From O, straight out to ${F.sq || pb.id === 'rect' ? 'the middle M of a side' : 'a side, meeting it at a right angle, in M'}: that is r. ${rWords(F.a)}`, [...draw('rb', 'O', 'straight', 'side'), ['that', () => set({ f: ri })], ...cCue, ['So', val('r')]], { fig: true });
            if (!(await next())) return false;
          }
          await tell(`From O′, out to the middle M′ of the side above it: that is r′ = ${about(r2)}${F.sq ? ', half of b' : ', half of r'}. With h they make a right trapezoid.`, [...draw('rt', 'O′', 'out', 'above'), ['that', () => { if (F.py !== 'inv') set({ f: at('rt') }); }], ['half', val('r′')]], { fig: true });
          if (!(await next())) return false;
          await tell('From M′, down the face to M: that is the slanted height s. Drop a line straight down from M′: it is as long as h, and on the floor it leaves r − r′. A right triangle.', [...draw('g', 'M′', 'down', 'M'), ...draw('hg', 'Drop', 'straight', 'floor')], { fig: true });
          return next();
        };
        if (F.py === 'inv') {
          await tell(`The small side b is not given. But we know the slanted height: s = ${fm(Math.sqrt(F.v2))}.`, [['not', () => set({ f: 1 })], ['know', val('s')]]);
          if (!(await next())) return;
          if (!(await trap())) return;
          if (!(await triSay(LL, 's', `Take it out. Pythagoras the other way: (r − r′) squared = s squared − h squared = ${fm(F.v2)} − ${Hh * Hh} = ${fm(F.leg2)}. So r − r′ = ${fm(F.leg)}, r′ = ${fm(rr - F.leg)}, and b = 2r′ = ${F.b}.`))) return;
          await tell(`So the small square on top has side b = ${F.b}.`, [['small', dr('b', 600)]], { fig: true });
          if (!(await next(900))) return;
        }
        if (F.sq) {
          await tell(`Its volume uses three squares: the big one, a squared, the small one, b squared, and one in between, a · b. Their sum: ${F.a * F.a} + ${F.a * F.b} + ${F.b * F.b} = ${F.S}.`, [['sum', () => set({ f: at('sum') })]]);
        } else {
          await tell(`The top is half as long and half as wide, so its area is half of a half, a quarter: B′ = ${fm(F.B)} / 4 = ${about(F.bA)}. In between them, the square root of B · B′ is half of B: ${fm(F.mid)}. Their sum: ${fm(F.S)}.`, [['quarter', () => set({ f: at('bA') })], ['between', () => set({ f: at('mid') })], ['sum', () => set({ f: at('sum') })]]);
        }
        if (!(await next(900))) return;
        await tell('Like a pyramid, it holds 1/3 · h, times that sum.', [['holds', () => set({ f: at('V') })]]);
        if (!(await next(900))) return;
        await tell(`V = 1/3 · ${Hh} · ${fm(F.S)} = ${whole(F.V) ? F.V : `about ${fm(F.V)}`}.`, [['V', () => set({ f: at('so') })]]);
        if (!(await next(900))) return;
        if (F.py === 'g') {
          if (!(await trap())) return;
          if (!(await triSay(LL, 's', `Take it out. Pythagoras: s squared = h squared + (r − r′) squared = ${Hh * Hh} + ${fm(F.leg2)} = ${fm(F.v2)}. So s is ${rootSay(F.v2, ex2(F.v2))}.`))) return;
        } else if (F.py === 'D') {
          await tell(`From O out to a corner of the base: that is R. ${RWords(F.a)} From O′ to the corner above it: R′ = ${about(R2t)}. With h they make a right trapezoid too.`, [...draw('Rb', 'O', 'out', 'corner'), ['that', () => set({ f: at('Rb') })], ['So', val('R')], ...draw('Rt', 'O′', 'corner', 'above'), ['R′', () => { set({ f: at('Rt') }); val('R′')(); }]], { fig: true });
          if (!(await next())) return;
          await tell('From that top corner, down to the bottom corner: that is the edge e. Drop a line straight down from the top corner: it is h, and on the floor it leaves R − R′. A right triangle.', [...draw('D', 'top', 'down', 'corner'), ...draw('hD', 'Drop', 'straight', 'floor')], { fig: true });
          if (!(await next())) return;
          if (!(await triSay(LL, 'e', `Take it out. Pythagoras: e squared = h squared + (R − R′) squared = ${Hh * Hh} + ${fm(F.leg2)} = ${fm(F.v2)}. So e is ${rootSay(F.v2, ex2(F.v2))}.`))) return;
        } else if (F.py === 'o') {
          await tell(`From O out to a corner of the base: that is R. ${RWords(F.a)}`, [...draw('Rb', 'O', 'out', 'corner'), ['that', () => set({ f: at('Rb') })], ['So', val('R')]], { fig: true });
          if (!(await next())) return;
          await tell(`On top the same way: from O′ out to the corner above it, R′ = ${about(R2t)}. It runs parallel to R.`, [...draw('Rt', 'O′', 'out', 'above'), ['R′', () => { set({ f: at('Rt') }); val('R′')(); }]], { fig: true });
          if (!(await next())) return;
          await tell('From the top centre O′, slanting down to that corner: call it l. The height h, R and l make a right triangle, its right angle at O.', draw('l', 'centre', 'slanting', 'corner'), { fig: true });
          if (!(await next())) return;
          if (!(await triSay(LL, 'l', `Take it out. Pythagoras: l squared = h squared + R squared = ${Hh * Hh} + ${fm(F.R2)} = ${fm(F.v2)}. So l is ${rootSay(F.v2, ex2(F.v2))}.`))) return;
        }
        if (!(await next())) return;
        await say(F.sq ? 'Done! A pyramid frustum holds 1/3 · h · (a² + a · b + b²).' : 'Done! A pyramid frustum holds 1/3 · h · (B + B′ + the square root of B · B′).', true);
      } else if (t === 3) {
        const q = e0.a;
        await tell(`From one corner straight to the next: that is an edge, a = ${q}. All the edges are the same. A cube is a square lifted up as high as it is wide.`, [...draw('a', 'corner', 'straight', 'next'), ['square', () => set({ f: 1 })]], { fig: true });
        if (!(await next(900))) return;
        await tell(`So V = a · a · a = a³ = ${q} · ${q} · ${q} = ${q ** 3}.`, [['So', () => set({ f: 3 })]]);
        if (!(await next(900))) return;
        // (it. 994) the bottom diagonal d, then the long diagonal D, each with its right triangle
        const LC = linesOf(4, e0, true, 3);
        await tell('From one corner of the bottom, across to the opposite corner: that is the bottom diagonal d. Two edges a and d make a right triangle.', draw('d', 'corner', 'across', 'corner'), { fig: true });
        if (!(await next())) return;
        if (!(await triSay(LC, 'd', `Take it out. Pythagoras: d squared = a squared + a squared = ${q * q} + ${q * q} = ${2 * q * q}. So d is ${rootSay(2 * q * q)}.`))) return;
        await tell('From a top corner, right through the cube, to the opposite bottom corner: that is the long diagonal D. The edge a, d and D make a right triangle.', draw('D', 'corner', 'through', 'corner'), { fig: true });
        if (!(await next())) return;
        if (!(await triSay(LC, 'D', `Take it out. Pythagoras: D squared = a squared + d squared = ${q * q} + ${2 * q * q} = ${3 * q * q}. So D is ${rootSay(3 * q * q)}.`))) return;
        if (!(await next())) return;
        await say('Done! A cube holds a · a · a = a³.', true);
      } else if (pb.id !== 'square') {
        // (it. 964) a pyramid on another base: B first, then 1/3 · B · h
        const A0 = e0.a, H0 = e0.h, BA = pb.area(A0);
        const LP = linesOf(5, e0, true, 4, pb), at = (id: string) => LP.findIndex(l => l.id === id);
        if (isMany(pb)) {
          await tell(`Look at its base. Each side is a = ${pyrSide(A0)}.`, [['base', dr('a', 600)]], { fig: true });
          if (!(await next())) return;
          if (!(await manyBase(A0, 'r', at))) return;
        } else await tell(`Look at its base. The area: B = ${pb.rule} = ${pb.how(A0)} = ${BA}.`, [['base', dr('a', 600)], ['area', () => set({ f: at('B') })]], { fig: true });
        if (!(await next())) return;
        await tell(`From the top, straight down to the middle of the base: that is its height, h = ${H0}.`, draw('h', 'top', 'straight', 'middle'), { fig: true });
        if (!(await next(900))) return;
        await tell('Three pyramids like it fill the prism with the same base and height. So V = 1/3 · B · h.', [['So', () => set({ f: at('V') })]]);
        if (!(await next(900))) return;
        await tell(`V = 1/3 · ${BA} · ${H0}${ex2((BA * H0) / 3) ? ' =' : ', about'} ${fm((BA * H0) / 3)}.`, [['V', () => set({ f: at('so') })]]);
        if (!(await next(900))) return;
        if (!(await pyth(A0, H0))) return;
        await say('Done! Every pyramid holds 1/3 of its prism: 1/3 · B · h.', true);
      } else {
        const p5 = e0, vv = (p5.a * p5.a * p5.h) / 3;
        await tell(`Each side of the base is a = ${p5.a}.`, [['side', dr('a', 600)]], { fig: true });
        if (!(await next())) return;
        await tell(`From the top, straight down to the middle of the base: that is its height, h = ${p5.h}.`, draw('h', 'top', 'straight', 'middle'), { fig: true });
        if (!(await next(900))) return;
        await tell('Three pyramids like it fill the box with the same base and height.', [['box', () => set({ f: 1 })]]);
        if (!(await next(900))) return;
        await tell(`So V = 1/3 · a² · h = 1/3 · ${p5.a * p5.a} · ${p5.h} = ${Number.isInteger(vv) ? vv : `${p5.a * p5.a * p5.h}/3, about ${vv.toFixed(2)}`}.`, [['So', () => set({ f: 3 })]]);
        if (!(await next(900))) return;
        if (!(await pyth(p5.a, p5.h))) return;
        await say('Done! A pyramid holds 1/3 of the box: 1/3 · a² · h.', true);
      }
      setBoardHold(true);
      onDone();
    })();
    return () => { alive = false; delete document.body.dataset.pageHeld; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const e: Ex = exs[S.ex], r = e.r, h = S.t === 2 ? 2 * e.r : e.h;
  // (it. 1059) the pyramid frustum's own numbers on its base
  const f6 = !area && S.t === 6 ? frPyr(pb, e) : null, A6 = f6 ? f6.a : e.a, B6 = f6 ? f6.b : e.b, K6 = f6 ? f6.py : e.py;
  // (Julian) as big as it fits: the shape's box from the board's width (and, sideways, the screen's height)
  const avH = availableHeight ?? 800;
  // (it. 1093, Julian: "the pyramid is pointed: it can go up, beside the bases; it is fine if it passes behind an arrow") a computer, the row of
  // bases shown: the picture starts as high as that row, so it is as big as the other shapes' and the board as high as theirs
  // (it. 1104, Julian: "only the text moves; the rest stays") a tablet held upright (its window scrolls by itself): the whole board on the screen, the
  // picture over the lines, two on a row under it, then the sliders and the keys; the lines move where they do not fit
  const stack = tall && !phone && typeof window !== 'undefined' && window.matchMedia(OWN_SCROLL).matches;
  const lift = !area && (S.t === 4 || S.t === 6) && S.sel && !run && !tall && !low && wn >= 800 ? Math.round(pyrRowH(false) * R) + 8 : 0;
  // (a smaller one: the picture at the left, the bases at its right — the lines have the room of that row too)
  const liftS = stack && wn < 880 && !area && (S.t === 4 || S.t === 6) && S.sel && !run ? Math.round(pyrRowH(false) * R) + 8 : 0;
  // (the lines beside the picture: each starts at the left and fills its row before it goes down to the next)
  const fill = !!S.sel && !run && !low && (stack || (!tall && wn >= 800));
  // (it. 1094, Julian: "the window down to 5px from the edge, its 3D steps too, and everything in it, no scrolling") a computer: `cardT`, how high
  // the card is then; `rowT`, what is left in it for the picture and the lines. The lines as big as they fit (`KS`), and with the bases shown
  // they start up beside them: all of them at the right of the cards where that is wide enough (`beBase`), else the first ones there (`up`)
  const full = (!tall && !low) || stack, kept = !!run || !S.sel;
  const [cardT, setCardT] = useState(0), [rowT, setRowT] = useState(0);
  const inner = w - 2 - 24 * R, CARDS = 188 * R, right = inner / 2 - CARDS, beBase = lift > 0 && right >= 868 * R;
  const split = lift > 0 && !beBase && right >= 280 * R;
  const fitKey = `${w}|${S.t}|${S.ex}|${pb.id}|${num1}|${cardT}|${area}`, k0 = stack ? PAIR : Math.max(0, KS.findIndex(k => k <= (wn >= 2200 ? 1.3 : wn >= 1900 ? 1.16 : wn >= 1600 ? 1.08 : 1)));
  const [fitS, setFitS] = useState<{ key: string; k: number; up: number; more?: 1 | 2 | 3; swap?: boolean }>({ key: '', k: 0, up: -1 });
  const ft = fitS.key === fitKey ? fitS : { key: fitKey, k: k0, up: -1 }, tk = fill ? KS[ft.k] : 1, pair = fill && (stack || ft.k >= PAIR);
  // (it. 1097, Julian: "use the width again, so that no scrolling is needed") two lines on a row: the picture takes the width it needs (its
  // height decides it), the lines have all the rest. `figCol`: that width (0: half and half); kept while explaining. `upL`: where the lines
  // beside the bases start, from the left of their own column
  const figCol = stack ? 0 : pair && rowT ? Math.round(Math.min(inner / 2 - 6 * R, ft.more ? inner * 0.4 : inner, Math.max(320 * R, (rowT + lift) * 1.3))) : kept && sameW(mem.w, w) ? mem.col : 0;
  const upL = Math.max(0, Math.round(inner / 2 + CARDS - (figCol ? figCol + 12 * R : inner / 2 + 6 * R)));
  // (it. 1103, Julian) `rise`: the lines beside the bases start that much over them, the first in line with "Example n of 8" under the tab — more
  // of them stand there, where nothing moves
  const rise = split ? Math.round(34.5 * R - 16.8 + 0.75 * (wn < 1000 ? 0.95 : wn < 1150 ? 1 : 1.1) * tk * 16 * R) : 0;
  // (the rest of the words of a tablet too — the tabs, "Example", the bases' names, the degrees —: 12px and more, sizes of their own; a phone's as
  // they were)
  // (it. 1095, Julian: "not at the limit") never under `minPx` (a finger's screen: 15px; a computer: 14.4, its window under 830px high: 13.5). (it. 1096, Julian: "only the text to move") past it, `more` = 2: the lines closer
  // together; 3: they move in their own room (LinesScroll), from under the tabs down to the sliders; the page itself stays still. (1: two on a
  // row, their little triangles lower)
  const minPx = wn < 1200 || (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) ? 14.9 : typeof window !== 'undefined' && window.innerHeight < 830 * R ? 13.5 : 14.3;
  const baseRem = stack ? 1.12 : wn < 1000 ? 0.95 : wn < 1150 ? 1 : 1.1, kEnd = KS.reduce((m, k, i) => (k * baseRem * 16 * R >= minPx ? i : m), 0);
  const textRef = useRef<HTMLDivElement>(null), upRef = useRef<HTMLDivElement>(null), rolls = fill && ft.more === 3 && rowT > 0;
  // (a phone held upright, a shape picked by hand: as big as the width allows — the page may scroll a little; while
  // explaining, it keeps to the screen's height, for the balloon under it)
  // (the picture's most on a computer, a shape picked: what the scrolling area leaves once the rest of the board is counted —
  // measured, so it fits whatever the screen)
  const rootRef = useRef<HTMLDivElement>(null);
  const cardH = (): number => { const c = cardRef.current, i = innerRef.current; if (!c || !i) return 0; const q = getComputedStyle(c); return i.offsetHeight + parseFloat(q.paddingTop) + parseFloat(q.paddingBottom) + parseFloat(q.borderTopWidth) + parseFloat(q.borderBottomWidth); };
  const [figMax, setFigMax] = useState(9999);
  // (it. 1104) upright: the picture takes what the lines leave (`textH`), never under `figLeast`
  const [textH, setTextH] = useState(0), figLeast = Math.round((typeof window === 'undefined' ? 1000 : window.innerHeight) * (!area && (S.t === 4 || S.t === 6) ? 0.225 : 0.27)), under0 = 12 * R - liftS, spare = 24 * R; // (`spare`: a little less than that rather than a bar for a few px)
  const figH0 = Math.round(stack && fill && rowT ? rolls ? figLeast : Math.max(figLeast - spare, Math.min(760 * R, liftS ? w * 0.39 : w * 0.95, rowT - under0 - 8 * R - textH)) : tall && !phone ? Math.min(760, w * 0.95, avH * 0.52) : tall ? (S.sel && !run ? Math.min((w + reach[0] + reach[1]) * 0.98, (typeof window === 'undefined' ? 760 : window.innerHeight) * 0.46) : Math.max(160, Math.min(350, w, avH - 380))) : low ? (S.sel && !run ? 210 : Math.max(150, Math.min(230, avH - 70))) : Math.max(S.sel && !run ? 180 : 260, Math.min(full ? 1100 * R : 806, w * 0.64, S.sel && !run ? figMax : 9999))); // (it. 953, Julian: the shape 30% bigger on a computer — was 620 / 0.48)
  // (it. 1015, Julian: "the shape never shrinks") the size it had stays — while explaining and after "Done!" (not only
  // while running: at the end it fell to 160 px on a phone, then jumped back)
  held.current = kept;
  // (upright, explaining: its own size, as before — not the one that made room for the lines at rest)
  const figH = kept && !stack && sameW(mem.w, w) && mem.fig ? mem.fig : figH0;
  // (it. 960) the layout of the board at rest, kept while explaining
  const lay = (S.sel && !run) || !!run;
  useLayoutEffect(() => {
    const el = rootRef.current, sc = el?.closest('.steps-scroll') as HTMLElement | null;
    if (!el || !sc || !S.sel || run || tall || low) { if (figMax !== 9999) setFigMax(9999); return; }
    // (the rest of the board = all but the row of the picture and the formulas — the taller of the two sets that row)
    const row = (numRef.current?.parentElement as HTMLElement | null)?.offsetHeight ?? figH;
    const rest = el.offsetHeight - (cardRef.current?.offsetHeight ?? 0) + cardH() - row, room = Math.floor((sc.clientHeight - parseFloat(getComputedStyle(sc).paddingBottom || '0')) - rest - 16);
    // (it. 1059: the formulas beside it taller than that — a frustum on a picked base —: the picture may be as tall as they are,
    // nothing grows)
    const want = full ? (rowT ? Math.min(rowT + lift, figCol ? Math.round(figCol / 1.25) : 9999) : figMax) : Math.max(room, Math.min(806, numRef.current?.scrollHeight ?? 0));
    if (Math.abs(want - figMax) > (full ? 1 : 3) && want > 180) setFigMax(want);
  }, [S.sel, run, tall, low, figH, figMax, w, avH, S.t, lift, full, rowT, figCol]);
  // (it. 1102) the page may still settle after this board is drawn (the keys over it, a tab changed): its top moved = its height is counted again
  const [, again] = useState(0);
  useEffect(() => {
    if (!full) return;
    let was = NaN;
    const look = () => { const c = cardRef.current, sc = c?.closest('.steps-scroll'); if (!c || !sc) return; const y = Math.round(c.getBoundingClientRect().top + sc.scrollTop); if (y !== was) { was = y; again(n => n + 1); } };
    const id = window.setInterval(look, 200), stop = window.setTimeout(() => window.clearInterval(id), 4500);
    return () => { window.clearInterval(id); window.clearTimeout(stop); };
  }, [full]);
  // (after every drawing: each step measures what the one before made; it stops when all fits)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const c = cardRef.current, g = gridRef.current, sc = c?.closest<HTMLElement>('.steps-scroll'), p = c?.closest('[data-panel]')?.getBoundingClientRect();
    if (!full || !fill || !c || !g || !sc || !p) return;
    const T = Math.floor(p.bottom - 1 - 5 - 15 - rawPx('--k-solids-foot') - (c.getBoundingClientRect().top + sc.scrollTop));
    if (Math.abs(T - cardT) > 1 && T > 300) { setCardT(T); return; }
    // (which lines fit beside the bases: counted once, with all that could be there)
    if (split && ft.up < 0 && upRef.current) {
      // (by their places in the layout: they may be on their way in, moved and squeezed)
      const kids = [...upRef.current.children] as HTMLElement[], top = kids[0]?.offsetTop ?? 0;
      const n = kids.findIndex(x => x.offsetTop + x.offsetHeight - top > lift + rise - 4);
      const up = n < 0 ? kids.length : n;
      // (the lines are to move: the big formula — Volume — must not: it goes up, right after what the shape is)
      if (ft.more === 3 && !ft.swap && bigAt >= up) { setFitS({ ...ft, swap: true }); return; }
      setFitS({ ...ft, up }); return;
    }
    const row = Math.floor(T - (cardH() - g.offsetHeight)), lines = textRef.current?.offsetHeight ?? 0, need = lines + (stack ? figLeast - spare + under0 + 8 * R : 0);
    if (stack && Math.abs(lines - textH) > 1) setTextH(lines);
    if (need > (beBase ? row + lift : row) && ft.k < kEnd) { setFitS({ key: fitKey, k: ft.k + 1, up: -1, more: ft.k + 1 >= PAIR ? 1 : undefined }); return; }
    if (need > (beBase ? row + lift : row) && (ft.more ?? 1) < 3) { setFitS({ ...ft, up: -1, more: (ft.more ?? 1) < 2 ? 2 : 3 }); return; }
    if (Math.abs(row - rowT) > 1 && row > 0 && row + lift > 180) setRowT(row);
  });
  const L = area ? areaLinesOf(S.t, e) : S.sel ? linesOf(S.t >= 3 ? S.ex : S.t + 1, e, true, S.t, pb) : linesOf(S.one && S.t < 3 ? S.t + 1 : S.ex, e, true, S.t, pb);
  const bigAt = L.findIndex(x => x.big); // (the big formula's place)
  // (Julian) the tabs work by hand too, when nothing is being explained
  // (it. 953, Julian: a tab change was too sudden) the new shape comes in one of three ways, picked at random — it spins
  // half a turn into its start, rises from below growing, or turns in like a page (all drawn in 2D / SVG: nothing 3D
  // for a phone); its lines come one after the other
  // (it. 958, Julian) the figure has 6 ways now: 0 half a turn in, 1 rise, 2 page-turn (as before), 3 a swing one way
  // and back, 4 the other way and back, 5 a tilt of about 35° in space and back; the lines keep their 3
  const [enter, setEnter] = useState<{ n: number; v: number; lv: 0 | 1 | 2 }>({ n: 0, v: 1, lv: 0 });
  const spinIn = useRef(0);
  // (it. 953, Julian) never the same way twice in a row: not the one this tab had last time, nor the one just played
  const pickFresh = (m: { tab: number[]; prev: number }, tab: number, ways = 3): number => {
    const all = Array.from({ length: ways }, (_, i) => i);
    let ok = all.filter(x => x !== m.tab[tab] && x !== m.prev);
    if (!ok.length) ok = all.filter(x => x !== m.prev);
    const x = ok[Math.floor(Math.random() * ok.length)];
    m.tab[tab] = x; m.prev = x;
    return x;
  };
  // (it. 1093, Julian: "the shape must not be there all of a sudden") the one before slides away and fades as the new one slides in, from the
  // side it stands on in the row: a copy of its picture, for a moment, where it was
  const figBox = useRef<HTMLDivElement>(null), ghost = useRef<HTMLDivElement>(null), side0 = useRef(1);
  const leave = (dir: number) => {
    side0.current = dir;
    const b = figBox.current, g = ghost.current, pic = b?.firstElementChild?.cloneNode(true) as HTMLElement | undefined, home = g?.parentElement;
    if (!b || !g || !pic || !home) return;
    const r = b.getBoundingClientRect(), o = home.getBoundingClientRect(), k = home.offsetWidth ? o.width / home.offsetWidth : 1;
    [pic, ...pic.querySelectorAll('[data-vo-spin]')].forEach(x => x.removeAttribute('data-vo-spin'));
    Object.assign(g.style, { left: `${(r.left - o.left) / k}px`, top: `${(r.top - o.top) / k}px`, width: `${b.offsetWidth}px`, height: `${b.offsetHeight}px` });
    g.getAnimations().forEach(a => a.cancel());
    g.replaceChildren(pic);
    g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 70}px)` }], { duration: 460, easing: 'cubic-bezier(.4,0,.7,.6)', fill: 'forwards' }).onfinish = () => g.replaceChildren();
  };
  const pick = (t: VolT) => {
    if (run) return;
    if (t !== S.t) leave(area ? Math.sign(t - S.t) : Math.sign(TAB_ORDER.indexOf(t) - TAB_ORDER.indexOf(S.t)));
    lastTab = t;
    setFrame(null); setNet(0); setS(tabState(t, area));
    animateIn(t, baseFor(t));
  };
  // the shape comes in one of its ways (a tab picked, or the board made again by New Numbers / Stop)
  const animateIn = (t: VolT, p: PyrBase = pb) => {
    const v = pickFresh(lastFig, t, 6), st = home(t, p), lv = pickFresh(lastLine, t) as 0 | 1 | 2;
    // (the lines too, at random: round the right corner, the left one, or down from the top edge)
    setEnter(o => ({ n: o.n + 1, v, lv }));
    cancelAnimationFrame(spinIn.current);
    if (v === 0) {
      const t0 = performance.now(), D = 1500;
      // (one half turn, in and out smoothly — never more)
      const step = () => { const x = Math.min(1, (performance.now() - t0) / D), e2 = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; setTurn({ ...st, ay: st.ay + Math.PI * (1 - e2) }); if (x < 1) spinIn.current = requestAnimationFrame(step); };
      step();
    } else if (v <= 2) setTurn(st);
    else {
      // (it. 958) the swings and the tilt: the figure turns in its own way and comes back to where it started
      const t0 = performance.now(), D = v === 5 ? 1700 : 1900;
      const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      const SWING = 0.9, TILT = 0.61;
      const step = () => {
        const x = Math.min(1, (performance.now() - t0) / D), e = ease(x);
        let next: Turn = { ...st };
        if (v === 3 || v === 4) next = { ...st, ay: st.ay + (v === 3 ? 1 : -1) * SWING * Math.sin(2 * Math.PI * e) };
        else { const k = Math.sin(Math.PI * e); next = { ax: st.ax + TILT * k, ay: st.ay + 0.3 * k, az: 0.35 * k }; }
        setTurn(next);
        if (x < 1) spinIn.current = requestAnimationFrame(step); else setTurn(st);
      };
      step();
    }
  };
  useEffect(() => () => cancelAnimationFrame(spinIn.current), []);
  // (it. 960, Julian) explaining: the other tabs slide out to their sides, the picked one alone in the middle; made again
  // at rest after an explanation: they slide back in. The board made again (New Numbers, Stop): the shape comes in anew
  const [gone, setGone] = useState(() => !run && fromRun);
  // (read once, as the board is made: React may run the effect below twice in development)
  const [back] = useState(() => !run && fromRun), [wasSeen] = useState(() => seen);
  useEffect(() => {
    let a = 0, b = 0;
    // (fromRun is set here, not when this board goes: the next board reads it as it is made, before this one is gone)
    if (run) { fromRun = true; a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGone(true)); }); }
    else {
      if (back) a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGone(false)); });
      if (wasSeen) animateIn(lastTab, pb);
    }
    seen = true;
    if (!run) fromRun = false;
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); setBoardHold(false); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // (it. 960) a tab while explaining: gone to its side (narrowed to nothing, faded), the picked one left in the middle
  const TAB_T = 'transform 1100ms cubic-bezier(.2,.8,.2,1), box-shadow 1100ms, background 1100ms, color 1100ms, border-color 1100ms, border-radius 1100ms, max-width 1200ms cubic-bezier(.45,0,.25,1), padding 1200ms cubic-bezier(.45,0,.25,1), margin 1200ms cubic-bezier(.45,0,.25,1), border-width 1200ms, opacity 900ms ease';
  // (it. 1057: the tabs going out to their sides is ShapeCarousel's `gone` now)
  // (it. 964, Julian) while a build needs room (the pyramid's sides lying flat, the pieces taken out of the box): the
  // formulas slide out to the right, the picture moves to the middle of the board
  // (it. 1027) the net: opened by hand (`net`), or by Explain to Me part by part (`reveal`)
  const netFn = useMemo(() => (area ? netOf(S.t, r, h, e.a, S.t === 4 ? pb : undefined) : null), [area, S.t, r, h, e.a, pb]);
  const opened = netFn && (S.sel && !run ? (net > 0.001 ? netFn(netAt(S.t, net)) : null)
    : (reveal.lid ?? 0) > 0 || (reveal.roll ?? 0) > 0 || (reveal.d0 ?? 0) > 0 ? netFn({ ...reveal, h: reveal.h2 ?? 0 }) : null);
  const openTo = (u: number) => {
    const at = netFn?.(netAt(S.t, u))?.look, was = netFn?.(netAt(S.t, net))?.look, st = home(S.t, pb);
    setNet(u);
    // (it turns to be seen best as it opens, and back as it closes; turned by hand meanwhile, it goes on from there)
    if (at) { const d = at.k - (was?.k ?? 0), to = d > 0 ? at.turn : st, left = d > 0 ? 1 - (was?.k ?? 0) : was?.k ?? 0, q = left > 0.001 ? Math.min(1, Math.abs(d) / left) : 1; setTurn(o => mixTurn(o, to, q)); }
  };
  const wide = !!frame?.wide;
  const gridRef = useRef<HTMLDivElement>(null), figColRef = useRef<HTMLDivElement>(null);
  const [wideT, setWideT] = useState('none');
  useLayoutEffect(() => {
    const g = gridRef.current, f = figColRef.current;
    if (!wide || !g || !f) { setWideT('none'); return; }
    const gr = g.getBoundingClientRect(), fr = f.getBoundingClientRect();
    const cur = new DOMMatrix(getComputedStyle(f).transform === 'none' ? undefined : getComputedStyle(f).transform);
    const fx = fr.left - cur.e, fw = fr.width / (cur.a || 1);
    // (it. 965: no growing here — the picture itself zooms back in as the sides rise; only moved to the middle)
    const dx = gr.left + gr.width / 2 - (fx + fw / 2), sc = 1;
    setWideT(Math.abs(dx) < 2 && sc < 1.02 ? 'none' : `translateX(${dx.toFixed(0)}px) scale(${sc.toFixed(3)})`);
  }, [wide, w]);
  const wideNum: CSSProperties = { transition: 'transform 1s cubic-bezier(.45,0,.25,1), opacity .7s', ...(wide && !tall ? { transform: 'translateX(70%)', opacity: 0, pointerEvents: 'none' } : {}) };
  // (it. 960) the sizes at rest, for the explanation
  const cardRef = useRef<HTMLDivElement>(null), innerRef = useRef<HTMLDivElement>(null), ctrlRef = useRef<HTMLDivElement>(null);
  // (it. 1093, Julian: "the window must grow smoothly, the sliders and the buttons under it too") how high the card is by what is in it; when
  // another shape makes it higher or lower it glides there, and what stands at its foot with it
  const shownH = useRef(0), grow = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const c = cardRef.current, H = cardH(), was = shownH.current;
    // (it. 1099) a computer: the window is always as high as its room (`cardT`) — nothing to glide; made again by New Numbers it first drew itself
    // without that room, and glided down from 400px too high
    if (!c || !S.sel || run || (full && fill)) { shownH.current = 0; grow.current?.cancel(); return; }
    shownH.current = H;
    if (!was || Math.abs(H - was) < 2) return;
    const from = grow.current?.playState === 'running' ? c.offsetHeight : was, T = { duration: 800, easing: 'cubic-bezier(.45,0,.25,1)' };
    grow.current?.cancel();
    grow.current = c.animate([{ height: `${from}px` }, { height: `${H}px` }], T);
    ctrlRef.current?.animate([{ translate: `0 ${from - H}px` }, { translate: '0 0' }], T);
  });
  // (the sliders and the buttons of the new shape come up out of the background)
  useEffect(() => { if (enter.n && !run) ctrlRef.current?.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 900, easing: 'ease' }); }, [enter.n, run]);
  // (it. 980, Julian) a phone held upright: Pyramid wraps under the other tabs — the rows as close as the tabs are side by
  // side, and Pyramid moves down a little (animated) only while the picked tab's "Ex. n of 6" would sit over it (Cone,
  // Sphere); for Cylinder / Cube it stays up, closer
  const tabsRef = useRef<HTMLDivElement>(null);
  // (it. 1057: one row now — a carousel —, nothing wraps under it any more)
  // (it. 972, Julian) a phone held upright: the card reaches out to the screen — its left edge on the line where "Step
  // delay" starts (8 px), its right edge HINT_STRIP px from the screen's edge (a finger can still move the page there, and
  // a scroll bar shows). Negative margins on the card only: the board's own width (and its fit) stays as it was
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!phone || !el) { setReach(r => (r[0] || r[1] ? [0, 0] : r)); return; }
    const fit = () => {
      const r = el.getBoundingClientRect(), k = el.offsetWidth ? r.width / el.offsetWidth : 1;
      const L = Math.max(0, Math.round((r.left - 8) / k)), R = Math.max(0, Math.round((window.innerWidth - HINT_STRIP - r.right) / k));
      setReach(p => (p[0] === L && p[1] === R ? p : [L, R]));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [phone, w]);
  useLayoutEffect(() => { if (S.sel && !run && cardRef.current) { mem.aw = availableWidth ?? 0; mem.w = w; mem.col = figCol; mem.fig = figH; mem.card = cardH(); } });
  // (the formulas' room keeps the height of the longest shape seen at this width: nothing under it jumps)
  // (it. 960: kept across the board being made again at the same width — Stop / New Numbers don't shrink it)
  const [numMin, setNumMin] = useState(() => (mem.numW === w ? mem.num : 0));
  const numW = useRef(w);
  useEffect(() => { if (numW.current !== w) { numW.current = w; setNumMin(0); mem.num = 0; } }, [w]);
  useLayoutEffect(() => { const hh = numRef.current?.scrollHeight ?? 0; if (S.sel && !run && hh > numMin) { setNumMin(hh); mem.numW = w; mem.num = hh; } }, [S.t, S.ex, S.sel, run, numMin, w, enter.n]);
  // (it. 996, Julian) Build it starts from the shape's start turn (as Back to the start): the turn glides there (0.7 s,
  // at once if it is there already), then the build begins, seen from it
  const turnLive = useRef(turn);
  turnLive.current = turn;
  const goHome = () => new Promise<Turn>(res => {
    const st = home(S.t, pb), from = turnLive.current;
    const far = Math.max(Math.abs(from.ax - st.ax), Math.abs(from.ay - st.ay), Math.abs(from.az - st.az));
    cancelAnimationFrame(spinIn.current);
    if (far < 0.01) { setTurn(st); res(st); return; }
    const t0 = performance.now(), D = 700, ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const step = () => { const x = Math.min(1, (performance.now() - t0) / D), k = ease(x); setTurn({ ax: from.ax + (st.ax - from.ax) * k, ay: from.ay + (st.ay - from.ay) * k, az: from.az + (st.az - from.az) * k }); if (x < 1) spinIn.current = requestAnimationFrame(step); else res(st); };
    spinIn.current = requestAnimationFrame(step);
  });
  const phoneSel = phone && !!S.sel && !run;
  // (it. 1105, Julian: "on the phone too, both ways") a phone, a shape picked: the lines in a small window of their own, their bar always there —
  // upright right under the picture (the bases, the picture and the lines together fill one screen), sideways at the picture's right, as high as it;
  // the sliders and the keys under them. The page still moves, for the rest
  const cell = (phone || low) && !!S.sel && !run, cellH = low ? figH : Math.round((typeof window === 'undefined' ? 760 : window.innerHeight) * 0.27);
  // (it. 995, Julian) a phone held sideways, explaining: the shape on the left (it stays on the screen while the page
  // scrolls), the formulas on the right — a triangle going to its line is seen leaving the shape
  const side = low && !!run;
  // (it. 1023, Julian) while explaining — and after "Done!" — the shape goes up with the page only as far as the screen's
  // top and stays there, whole; the lines go on under it. One above the other (a phone, a tablet held upright): `under`,
  // the row made a plain column (a grid row is only as tall as the shape: it had nowhere to stay). Beside the lines (a
  // computer): `beside`, when it fits in the window
  const screenH = typeof window === 'undefined' ? 800 : window.innerHeight;
  const under = !!run && tall && screenH - figH >= 240;
  const own = typeof window !== 'undefined' && window.matchMedia(OWN_SCROLL).matches; // (the board's area scrolls itself)
  const beside = !!run && !tall && !low && figH + 24 < (own ? avH * R : screenH);
  useLayoutEffect(() => {
    // (a phone, upright or sideways, a low window: the board's area does not scroll itself, the page does — as `auto` it
    // kept the shape from staying; sideways it never had stayed, whatever it. 995 said)
    const sc = under || side || beside ? rootRef.current?.closest<HTMLElement>('.steps-scroll') : null;
    if (!sc || own) return;
    sc.style.overflow = 'visible';
    return () => { sc.style.overflow = ''; };
  }, [under, side, beside, own]);
  const ctrls = <div ref={ctrlRef} data-vo-ctrls={full ? '' : undefined} data-vo-tight={full && (stack || wn >= 800) && wn < 1122 ? '' : undefined} className="mt-3 flex flex-col gap-3">{area && <NetCtrl u={net} onU={openTo} c={NET_COL[S.t][0]} small={tall || low} />}<VolSpinControls c={area ? NET_COL[S.t][0] : VO_COL[S.t][0]} turn={turn} onTurn={setTurn} small={phone || low} wide={(!tall && !low) || stack} start={home(S.t, pb)} busy={!!frame} />{!area && <VolBuild key={`${S.t}-${r}-${h}-${A6}-${B6}-${pbIx}-${frIx}`} t={S.t} r={r} h={h} a={A6} b={B6 ?? 0} onFrame={setFrame} small={tall || low} pb={S.t === 4 || S.t === 6 ? pb : undefined} turn={turn} onHome={goHome} c={VO_COL[S.t][0]} />}</div>;
  // (it. 953, Julian) the lines come together, as one block, like a carousel; only the last two a little later
  // (a soft start, gathering pace, then settling — 1.5 s)
  // (it. 993, Julian) a Pythagoras line tapped (a shape picked by hand): its right triangle comes out of the pyramid to it,
  // stays a moment, and goes back
  const boardAlive = useRef(true);
  useEffect(() => { boardAlive.current = true; return () => { boardAlive.current = false; }; }, []);
  const flyTo = (spec: TriSpec, hold: Promise<unknown>, stay = false, lift?: () => void) => flyTri({ spec, hold, stay, lift, anchors: () => anchors.current, slot: () => numRef.current?.querySelector<HTMLElement>(`[data-vo-tri="${spec.kind}"]`) ?? null, alive: () => boardAlive.current });
  const triOut = (x: Line) => { if (x.tri && tris[x.tri.kind] === undefined) void flyTo(x.tri, new Promise(res => window.setTimeout(res, 2600))); };
  const lineDelay = (i: number) => (i < L.length - 2 ? 0.2 : i === L.length - 2 ? 0.7 : 1.15).toFixed(2);
  const line = (x: (typeof L)[number], i: number) => (
              <span key={`${S.ex}-${i}-${enter.n}`} data-vo-line={x.tri?.kind} data-wand-answer={area && x.id === 'so' ? '' : undefined} onClick={x.tri && !run ? () => triOut(x) : undefined} title={x.tri && !run ? 'Show its right triangle' : undefined} className={`${fill && x.head ? '' : 'text-balance'} max-w-full transition-all duration-500 ${x.tri && !run ? 'cursor-pointer' : ''} ${x.head ? 'mt-1 first:mt-0' : ''} ${x.big ? `${tall || cell ? 'self-center' : 'self-start'} my-1 rounded-[14px] border ${low ? 'px-3 py-1' : phone ? 'px-4 py-1.5' : 'px-6 py-2.5'} ${low ? 'text-[0.8rem]' : tall ? (!phone ? 'text-[1.25rem]' : 'text-[0.95rem]') : fill ? '' : wn < 1000 ? 'text-[1rem]' : wn < 1150 ? 'text-[1.15rem]' : 'text-[1.3rem]'} font-bold text-white` : ''}`}
                style={{ opacity: i <= S.f ? 1 : 0, transform: i <= S.f ? 'none' : 'translateY(6px) perspective(500px) rotateX(-40deg)', ...(x.big ? box3(TABS[S.t][1]) : {}), ...(x.big && fill ? { fontSize: '1.18em', padding: '0.42em 1.1em' } : {}), ...(S.sel && !run && enter.n ? { animation: `${['voLineIn', 'voLineInL', 'voLineInT'][enter.lv]} 1.4s ${lineDelay(i)}s cubic-bezier(.5,.05,.3,1) both, ${enter.lv === 2 ? 'voLineSide' : 'voLineUp'} 1.4s ${lineDelay(i)}s cubic-bezier(.55,0,.35,1) both` } : {}) }}>
                {x.head ? <><span className="font-black" style={{ color: x.c }}>{x.head}:</span> <span className="text-zinc-400">{x.l}</span></>
                  : <>{x.tri && tris[x.tri.kind] === undefined && <TriIcon spec={x.tri} />}{x.k && <span className="vo-k font-extrabold mr-[0.4em] text-[0.9em] whitespace-nowrap" style={{ color: x.kc ?? '#bae6fd' }}>{radText(x.k)}:</span>}{x.l}{x.tri && tris[x.tri.kind] !== undefined && <TriBig spec={x.tri} landed={tris[x.tri.kind]} />}</>}
              </span>
  );
  return (
    <div ref={rootRef} data-vo-full={full ? '' : undefined} data-say-left data-say-wand className={`flex flex-col items-center gap-2 ${phone ? 'pt-3' : 'pt-4'} ${lay ? 'desk:pt-[26px] desk:pb-3' : 'desk:pt-[52px]'} ${lay ? 'pb-4' : 'pb-28'}`} style={{ width: w, ...(out ? { marginLeft: -out, marginRight: -out } : {}) }}>
      <div ref={cardRef} style={{ minHeight: kept && !under && sameW(mem.w, w) && mem.card ? mem.card : full && fill && cardT ? cardT : undefined, ...(reach[0] || reach[1] ? { marginLeft: -reach[0], marginRight: -reach[1], width: 'auto', alignSelf: 'stretch' } : {}) }} data-vo-board data-tour-avoid className={`${reach[0] || reach[1] ? '' : 'w-full'} rounded-[1.3rem] border border-[#5a2a36] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] shadow-[0_3px_0_#9b3a4c,0_6px_0_#843042,0_9px_0_#6c2637,0_12px_0_#541d2b,0_15px_0_#3d1520,0_30px_48px_rgba(0,0,0,0.55)] ${low ? 'p-2' : 'p-3'}`}>
        <div ref={innerRef} className="relative flow-root">
        {/* (it. 1057, Julian) the shape tabs on a round carousel (ShapeCarousel): 5 seen at a time, 3 on a phone */}
        <div ref={tabsRef}>
          <ShapeCarousel order={area ? [0, 1, 2, 3, 4] : TAB_ORDER} cur={S.t} onPick={i => pick(i as VolT)} show={phone || low ? 3 : 5} gone={gone} locked={!!run} small={phone || low} gap={phone || low ? 6 : 9 * R} k={R}
            sizeKey={`${low}-${tall}-${wn > 1000}-${phone}`} render={(i, on) => {
              const [t, c] = TABS[i];
              return <button key={t} type="button" data-vo-tab={i} onClick={() => pick(i as VolT)} disabled={!!run} aria-pressed={on} className={`relative ${run ? '' : 'cursor-pointer hover:text-white'} rounded-[0.6rem] border px-2.5 py-1 font-black uppercase tracking-[0.1em] transition-[transform,box-shadow,background,color,border-color,border-radius] duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)] ${low ? 'text-[0.6rem]' : phone ? 'text-[0.7rem]' : wn > 1000 ? 'text-[0.85rem] px-4 py-1.5' : 'text-[0.82rem] px-3 py-1'} ${on ? 'text-white' : 'text-slate-400 border-slate-700'}`}
              style={{ ...(on ? { borderColor: c, borderRadius: '1.1rem', transform: 'translateY(-3px) rotateX(0deg) scale(1.04)', animation: 'voTabArc 1.2s cubic-bezier(.3,.7,.3,1) both', background: `linear-gradient(180deg, color-mix(in srgb, ${c} 42%, #1b2330), color-mix(in srgb, ${c} 22%, #141a22))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.12), 0 4px 0 color-mix(in srgb, ${c} 55%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` } : { transform: 'rotateX(28deg)', background: 'linear-gradient(180deg,#273241,#161d27)', boxShadow: '0 4px 0 #0a0e13, 0 6px 3px rgba(0,0,0,.4)' }), transition: TAB_T }}>{t}{on && (
              // (it. 953, Julian) which Explain to Me example this is, right under the picked tab — a child of the tab, so it
              // comes exactly as the tab comes (the same arc, the same moment) — no fade of its own: it is there with the tab from the start
              <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap font-black normal-case ${low || phone ? 'mt-[7px] text-[0.55rem] tracking-[0.06em]' : 'mt-[9px] text-[0.78rem] tracking-[0.03em]'}`}
                style={{ color: `color-mix(in srgb, ${c} 75%, white)` }}>{low || phone ? 'Ex.' : 'Example'} {area ? S.t + 1 : S.ex + 1} of {area ? 5 : NEX}</span>
            )}</button>;
            }} />
        </div>
        {/* (it. 964, Julian) the pyramid's base, on a carousel (only with the Pyramid tab picked, not while explaining) */}
        {/* (it. 1106, Julian: "to be held from any point of it, as the cube") the picture goes up behind this row: only the cards and the arrows take the mouse */}
        <div className={`relative z-[3] ${lift ? 'pointer-events-none' : ''}`} style={liftS ? { width: '50%', marginLeft: 'auto' } : undefined}>
        {!area && S.t === 6 && S.sel && !run && <PyrCarousel k={R} list={FR_BASES} ix={frIx} small={phone || low} over={lift > 0} away={lift > 0 && wide} onPick={i => { if (i === frIx) return; leave(Math.sign(i - frIx)); frBaseIx = i; setFrIx(i); setFrame(null); animateIn(6, FR_BASES[i]); }} />}
        {!area && S.t === 4 && S.sel && !run && <PyrCarousel k={R} ix={pbIx} small={phone || low} over={lift > 0} away={lift > 0 && wide} onPick={i => { if (i === pbIx) return; leave(Math.sign(i - pbIx)); setPyrBaseIx(i); setPbIx(i); setFrame(null); animateIn(4, PYR_BASES[i]); }} />}
        </div>
        <div ref={gridRef} style={{ overflowX: 'clip', minHeight: full && fill && rowT ? rowT : undefined, ...(figCol && full ? { gridTemplateColumns: `${figCol}px minmax(0,1fr)` } : {}) }} className={`${under ? 'flex flex-col' : 'grid'} ${side ? 'items-start' : 'items-center'} gap-3 ${tall || (!low && wn < 800 && lay) ? 'grid-cols-1' : low ? 'grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]' : lay && wn >= 1100 ? 'grid-cols-2' : 'grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]'}`}>
          <div ref={figColRef} data-stick-fig={under ? '' : undefined} className="min-w-0 mx-auto w-full flex flex-col items-center gap-2" style={{ maxWidth: tall ? w + reach[0] + reach[1] : low ? 300 : Math.max(990, figH), position: side || under || beside ? 'sticky' : 'relative', top: side || beside ? 8 : under ? 0 : undefined, bottom: beside ? 8 : undefined, zIndex: 2, ...(lift ? { marginTop: -lift, alignSelf: 'start' } : liftS ? { marginTop: -liftS, alignSelf: 'start', width: '50%', marginLeft: 0 } : {}), transform: wideT, transition: 'transform 1s cubic-bezier(.45,0,.25,1)' }}>
          {/* (the lines pass behind it) */}
          {under && <i aria-hidden="true" className="absolute inset-x-0 top-0 -bottom-3 -z-10" style={{ background: 'linear-gradient(180deg, #10151c calc(100% - 14px), transparent)' }} />}
          <div ref={figBox} key={S.sel && !run ? `fig-${enter.n}` : S.py ? 'fig-py' : 'fig'} data-wand-zone="figure" className="relative w-full" style={{ height: figH, '--from': `${side0.current * 90}px`, animation: S.sel && !run && enter.n ? (enter.v === 1 || enter.v === 2 ? `${enter.v === 1 ? 'voFigRise' : 'voFigFlip'} 1.3s cubic-bezier(.45,0,.25,1) both` : 'voFigSlide .95s cubic-bezier(.25,.7,.3,1) both') : undefined } as CSSProperties}>
            {area ? (S.sel && !run
              ? <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={turn} onTurn={setTurn} frame={opened} pb={pb} anchors={anchors} show={AREA_SHOW[S.t]} dl="s" vals={valsOf(S.t, e, pb)} rl={S.t === 4 ? `a/2 = ${e.a / 2}` : undefined} />
              : <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={opened?.look ? mixTurn(home(S.t, pb), opened.look.turn, opened.look.k) : home(S.t, pb)} still show={reveal} frame={opened} pb={pb} anchors={anchors} cut={Object.keys(tris)} dl="s" vals={valsOf(S.t, e, pb)} rl={S.t === 4 ? `a/2 = ${e.a / 2}` : undefined} />)
              : S.sel && !run ? <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={turn} onTurn={setTurn} frame={frame} pb={pb} anchors={anchors} vals={valsOf(S.t, e, pb)} dots />
              : S.t >= 3 || S.py ? <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={home(S.t, pb)} still show={reveal} pb={pb} anchors={anchors} vals={valsOf(S.t, e, pb)} cut={Object.keys(tris)} />
              : <VolFig t={S.t} r={r} h={h} id="vob" fill={S.fill} disk={S.disk} cyl={S.cyl} pour={S.pour} narrow={tall || low} px={Math.round(figH * 0.85)} fit show={reveal} />}
            {/* (it. 1114) an upright phone or tablet: the figure is almost as wide as the screen — its right edge moves the page (not where the bases stand at its right) */}
            {tall && !liftS && <FigStrip />}
          </div>
          {/* (it. 953, Julian) a phone: right under the picture its description, then the turning controls, the build and
              the voice — the picture first; the formulas below, to scroll to */}
          {phoneSel && L[0] && <div className="w-full flex flex-col items-center text-center text-[0.84rem] font-semibold text-zinc-200 px-2" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{line(L[0], 0)}</div>}
          </div>
          <div ref={numRef} data-vo-num data-vo-fill={fill ? '' : undefined} data-vo-cell={cell ? '' : undefined} data-vo-snug={fill && ft.more ? '' : undefined} data-wand-zone="lines" aria-live="polite" className={`px-2 flex flex-col gap-1.5 font-semibold text-zinc-200 ${rolls || cell ? '' : 'min-h-[6rem]'} tabular-nums ${!(stack && fill) && (tall || (!low && wn < 800 && S.sel && !run)) ? `items-center text-center ${!phone ? 'text-[1.12rem]' : 'text-[0.84rem]'}` : low ? (S.sel && !run ? 'items-center text-center text-[0.78rem] gap-1' : 'text-[0.66rem] gap-1') : wn < 1000 ? 'text-[0.95rem] gap-2' : wn < 1150 ? `text-[1rem] ${avH < 760 ? 'gap-1' : 'gap-2'}` : `text-[1.1rem] ${avH < 760 ? 'gap-1' : 'gap-2.5'}`}`} style={{ ...wideNum, fontFamily: 'Inter, system-ui, sans-serif', ...(fill ? { fontSize: `${baseRem * tk}rem`, gap: 0 } : {}), ...(beBase ? { marginTop: -lift, alignSelf: 'stretch', justifyContent: 'center' } : split ? { marginTop: -lift - rise, alignSelf: 'start' } : {}), ...(S.sel && !run && !fill && !cell && numMin && (tall || low || wn < 800) ? { minHeight: numMin, justifyContent: 'flex-start' } : {}), ...(S.sel && !run ? { clipPath: ['inset(-60px 0 -60px -2000px)', 'inset(-60px -2000px -60px 0)', 'inset(0 -2000px -60px -2000px)'][enter.lv] } : {}) }}>
            {cell ? <LinesScroll max={cellH} at={`${S.t}|${S.ex}|${pb.id}|${num1}|${enter.n}`}><div className={`flex flex-col items-center ${low ? 'gap-1' : 'gap-1.5'}`}>{L.map((x, i) => (phoneSel && i === 0 ? null : line(x, i)))}</div></LinesScroll>
              : !fill ? L.map((x, i) => line(x, i)) : (() => {
              // (a line and those that go on from it: on one row while there is room)
              const rows = L.flatMap((x, i) => (x.on && i ? [] : [i])).map(i => { let to = i + 1; while (L[to]?.on) to++; return [i, to]; });
              // (beside the bases, one under the other, up to the first triangle: as many as have room)
              const gap = `${(ft.more === 2 ? 0.2 : ft.more === 1 ? 0.42 : avH < 760 ? 0.3 : 0.55) * tk}em`;
              const draw = ([i, to]: number[]) => (to - i === 1 ? line(L[i], i) : <div key={`g${i}-${enter.n}`} className="flex flex-wrap items-center gap-x-[1.5em] gap-y-[0.3em]">{L.slice(i, to).map((x, j) => line(x, i + j))}</div>);
              const tri = L.findIndex(x => x.tri), can = split ? (tri < 0 ? L.length : tri) : 0, up = split ? (ft.up < 0 ? can : Math.min(ft.up, can)) : 0;
              const top = L.map((_, i) => i).slice(0, can), order = ft.swap && bigAt > 0 ? [0, bigAt, ...top.filter(i => i && i !== bigAt)] : top, fixed = order.slice(0, up), rest = L.map((_, i) => i).filter(i => !fixed.includes(i));
              return <>
                {split && <div ref={upRef} data-vo-up className="flex flex-col items-start" style={{ height: lift + rise, marginLeft: upL, gap: `max(0px, calc(${gap} - 1.5px))` }}>{fixed.map(i => line(L[i], i))}</div>}
                <LinesScroll h={rolls ? (stack ? rowT - figLeast - under0 : rowT + (beBase ? lift : 0)) : undefined} at={`${fitKey}|${enter.n}`}>
                  <div ref={textRef} className={pair ? 'flex flex-wrap items-center' : 'flex flex-col items-start'} style={{ gap: pair ? `${gap} 1.6em` : gap, marginLeft: beBase ? upL : undefined }}>
                    {pair ? rest.map(i => line(L[i], i)) : rows.map(([a, b]) => [Math.max(a, rest.find(i => i >= a) ?? b), b]).filter(([a, b]) => a < b && rest.includes(a)).map(draw)}
                  </div>
                </LinesScroll>
              </>;
            })()}
          </div>
        </div>
        {S.sel && !run && ctrls}
        <div ref={ghost} aria-hidden="true" className="absolute pointer-events-none" style={{ zIndex: 1 }} />
        </div>
      </div>
    </div>
  );
}
