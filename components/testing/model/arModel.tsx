"use client";

// (it. 1027) Areas of solids' questions (grade 8) for Show me, Try it and the test (`make = makeAr`), as Volume's: the
// answer is the number in front of π, or a whole number. From easy to tough: which solid a net folds into; one face, a
// cube; the side of a cylinder, all of it; a sphere; a cone; a square pyramid; backwards; stories (a label, a tent, a ball)
import { useContext, useEffect, useMemo, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { runClock } from '../../math/timing';
import { CountCtx } from '../lessons/lessonCount';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { VolSpin, turnStart } from '../../operations/grade8/VolSpin';
import { PYR_BASES } from '../../operations/grade8/pyrBases';
import { mixTurn, netAt, netOf } from '../../operations/grade8/solNets';
import { TRIPLES, areaOf, slantOf } from '../../operations/grade8/areaLines';
import { Rad } from '../../operations/grade8/pyGeo';
import { piText, pn, type VolT } from '../../operations/grade8/volGeo';
import { pi314 } from './voModel';

export type ArKind = 'net' | 'cube' | 'cylSide' | 'cyl' | 'sphere' | 'coneSide' | 'cone' | 'pyramid' | 'pyramidH' | 'back' | 'story';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#fbbf24]/[0.2] shadow-[inset_0_-0.14em_0_rgba(251,191,36,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;

// the solid, in the room the lesson gives it: closed; `net`: flat, `open`: it opens before the child's eyes (in a lesson; at
// once in a test or on paper), `words`: what each piece covers, written on it
const room = (w: number): CSSProperties => ({ width: `min(100%, var(--pic-w, ${w}px))`, height: `var(--pic-h, ${w * 0.92}px)` });
export function ArFig({ t, r = 1, h = 0, a = 4, w = 220, net = false, open = false, words = true, hl, rl, slant = false, known = false }: { known?: boolean; t: VolT; r?: number; h?: number; a?: number; w?: number; net?: boolean; open?: boolean; words?: boolean; hl?: string; rl?: string; slant?: boolean }): ReactElement {
  const ctx = useContext(CountCtx), pb = t === 4 ? PYR_BASES[0] : undefined, st = turnStart(t, pb);
  const anim = open && !!ctx;
  const [u, setU] = useState(net || (open && !ctx) ? 1 : 0);
  const [mine, setMine] = useState<{ ax: number; ay: number; az: number } | null>(null);
  useEffect(() => {
    if (!anim) return;
    const run = runClock();
    let raf = 0;
    const step = () => { const x = Math.max(0, Math.min(1, (run() - 700) / 3400)); setU(x); if (x < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [anim]);
  const fn = useMemo(() => netOf(t, r, h, a, pb), [t, r, h, a, pb]);
  // (it. 1115) a test, a paper: open at once — also when the same picture was closed for the question
  const at = !ctx && (net || open) ? 1 : u, p = netAt(t, at), fr = at > 0.001 ? fn(words ? p : { ...p, side: 0, base: 0, w: 0, h: 0 }) : null;
  const turn = mine ?? (fr?.look ? mixTurn(st, fr.look.turn, fr.look.k) : st);
  const show: Record<string, number> = t === 0 ? { h: 1, r: 1 } : t === 1 ? { h: slant ? 0 : 1, r: 1, D: 1 } : t === 2 ? { r: 1 } : t === 3 ? { a: 1 } : { a: 1, h: slant ? 0 : 1, r: slant ? 0 : 1, s: 1 };
  // (it. 1115) `known`: s worked out — its value by its letter once the page's words are said
  const said = known && (!ctx || ctx.heard), sv = slantOf(h, t === 4 ? a / 2 : r);
  return <span data-vo-fig className="inline-block" style={room(w)}><VolSpin t={t} r={r} h={h} a={a} px={330} vals={said ? { s: `= ${sv}` } : undefined} turn={turn} onTurn={setMine} still={!ctx?.heard} show={said ? { ...show, '=s': 1 } : show} frame={fr} pb={pb} dl={slant && t === 1 ? `s = ${slantOf(h, r)}` : 's'} hl={hl} rl={rl ?? (t === 4 ? 'a/2' : undefined)} /></span>;
}
const CAP = [150, 500, 1200, 3000];
// r and h of a cylinder: small numbers first, up to 25
export function cylOf(g: Rng, lv: number, kind = g.int(0, 2)): [number, number] {
  const top = [6, 10, 16, 25][Math.min(3, lv)];
  for (;;) {
    const r = kind === 1 ? g.int(1, 5) : g.int(1, top), h = kind === 0 ? g.int(1, Math.max(1, Math.floor(r * 0.7))) : g.int(1, 25);
    if (kind === 1 && h < 2.5 * r) continue;
    if (kind === 2 && (h < r || h > 2.6 * r)) continue;
    if (2 * r * h + 2 * r * r <= CAP[Math.min(3, lv)]) return [r, h];
  }
}
// a triple [leg, leg, long side], the longest side at most `top`
export const tripOf = (g: Rng, lv: number, half = 25): [number, number, number] => g.pick(TRIPLES.filter(x => x[2] <= [10, 15, 20, 25][Math.min(3, lv)] && x[0] <= half));
const QQ = 'A\u00a0=\u00a0?π';
const NAMES = ['Cylinder', 'Cone', 'Sphere', 'Cube', 'Pyramid'] as const;

// (it. 1115) once answered, the working of every step, not of the last one alone
export const makeAr = (kind: ArKind, r?: Rng, lv = 1): ProbQ => ({ ...arQ(kind, r, lv), allWork: true });
function arQ(kind: ArKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const big = lv >= 3;
  switch (kind) {
    case 'net': {
      const t = r.pick([0, 1, 3, 4] as (0 | 1 | 3 | 4)[]), [p, q] = tripOf(r, 1, 12), [R, H] = t === 0 ? cylOf(r, 1) : [p, q];
      const pic = <ArFig t={t} r={R} h={H} a={t === 4 ? 2 * p : 4} net words={false} />;
      const why = { 0: 'Two circles and a rectangle: the rectangle rolls up around them', 1: 'One circle and a slice of a bigger circle: the slice rolls up to a point', 2: '', 3: 'Six equal squares: they fold into a box', 4: 'A square and four equal triangles: they meet at the top' }[t];
      return { kind, ask: <>A solid, opened flat. <Hl>Which one is it?</Hl></>, pic, ans: { t: 'choice', v: NAMES[t], opts: ['Cylinder', 'Cone', 'Cube', 'Pyramid'] }, answer: NAMES[t],
        steps: [{ text: <>{why}. It is a <Ok>{NAMES[t].toLowerCase()}</Ok>.</>, pic, work: [{ k: 'It is', s: `[a ${NAMES[t].toLowerCase()}]`, at: 'It' }] }] };
    }
    case 'cube': {
      const a = r.int(1, [8, 12, 18, 25][Math.min(3, lv)]);
      return { kind, ask: <>Every edge of this cube is {a}. <Hl>What is its area, all six faces?</Hl></>, pic: <ArFig t={3} a={a} />,
        ans: { t: 'num', v: 6 * a * a }, answer: String(6 * a * a),
        steps: [{ text: <>One face is a square: {a} · {a} = {a * a}. There are six: A = 6 · {a * a} = <Ok>{6 * a * a}</Ok>.</>, pic: <ArFig t={3} a={a} open known />, work: [{ k: 'One face', s: `a² = ${a}² = ${a * a}`, at: `${a * a}` }, { s: 'A = 6 · a²', big: true, at: 'six' }, { k: 'So', s: `A = 6 · ${a * a} = [${6 * a * a}]`, at: 'A' }] }] };
    }
    case 'cylSide': {
      const [R, h] = cylOf(r, lv);
      return { kind, ask: <><Hl>The side of this cylinder, without its circles: {QQ}</Hl></>, pic: <ArFig t={0} r={R} h={h} />,
        ans: { t: 'num', v: 2 * R * h }, answer: piText(2 * R * h),
        steps: [{ text: <>Unrolled, the side is a rectangle: 2πr = {pn(2 * R)} wide and {h} high. {pn(2 * R)} · {h} = <Ok>{pn(2 * R * h)}</Ok>.</>, pic: <ArFig t={0} r={R} h={h} open known />, work: [{ k: 'Around', s: `2 · π · r = 2 · π · ${R} = ${pn(2 * R)}`, at: '2πr' }, { k: 'So', s: `A = ${pn(2 * R)} · ${h} = [${pn(2 * R * h)}]`, at: 'high' }] }] };
    }
    case 'cyl': {
      const [R, h] = cylOf(r, lv), A = areaOf(0, { r: R, h, a: 0 });
      return { kind, ask: <><Hl>The whole area of this cylinder, the circles too: {QQ}</Hl></>, pic: <ArFig t={0} r={R} h={h} />,
        ans: { t: 'num', v: A.all }, answer: piText(A.all),
        steps: [
          { text: <>The side: 2πr · h = {pn(2 * R)} · {h} = {pn(A.side)}. The two circles: 2 · {pn(R * R)} = {pn(A.base)}.</>, pic: <ArFig t={0} r={R} h={h} open known />, work: [{ k: 'Around', s: `2 · π · ${R} = ${pn(2 * R)}`, at: 'side' }, { k: 'Side', s: `${pn(2 * R)} · ${h} = ${pn(A.side)}`, at: 'side' }, { k: 'Two circles', s: `2 · π · ${R}² = 2 · ${pn(R * R)} = ${pn(A.base)}`, at: 'circles' }] },
          { text: <>Add them up: A = {pn(A.side)} + {pn(A.base)} = <Ok>{pn(A.all)}</Ok>.</>, pic: <ArFig t={0} r={R} h={h} open known />, work: [{ k: 'So', s: `A = ${pn(A.side)} + ${pn(A.base)} = [${pn(A.all)}]`, at: 'A' }] },
        ], answerStep: 1 };
    }
    case 'sphere': {
      const R = r.int(1, [8, 12, 18, 25][Math.min(3, lv)]);
      return { kind, ask: <><Hl>The area of this sphere: {QQ}</Hl></>, pic: <ArFig t={2} r={R} />,
        ans: { t: 'num', v: 4 * R * R }, answer: piText(4 * R * R),
        steps: [{ text: <>Its skin covers four of its circles. One circle is π · {R}² = {pn(R * R)}. A = 4 · {pn(R * R)} = <Ok>{pn(4 * R * R)}</Ok>.</>, pic: <ArFig t={2} r={R} open known />, work: [{ s: 'A = 4 · π · r²', big: true, at: 'four' }, { k: 'One circle', s: `π · ${R}² = ${pn(R * R)}`, at: 'One' }, { k: 'So', s: `A = 4 · ${pn(R * R)} = [${pn(4 * R * R)}]`, at: 'A' }] }] };
    }
    case 'coneSide':
    case 'cone': {
      const all = kind === 'cone', [R, h, s] = tripOf(r, lv), giveH = all && big;
      return { kind, ask: <>{giveH ? null : <>The slanted height is s = {s}. </>}<Hl>{all ? 'The whole area of this cone, its circle too' : 'The side of this cone, without its circle'}: {QQ}</Hl></>, pic: <ArFig t={1} r={R} h={h} slant={!giveH} />,
        ans: { t: 'num', v: all ? R * s + R * R : R * s }, answer: piText(all ? R * s + R * R : R * s),
        steps: [
          ...(giveH ? [{ text: <>First the slanted height: s² = h² + r² = {h * h} + {R * R} = {s * s}. So s = {s}.</>, pic: <ArFig t={1} r={R} h={h} known />, work: [{ s: `s² = h² + r² = ${h}² + ${R}² = ${h * h} + ${R * R} = ${s * s}`, at: 's²' }, { l: <>s = <Rad>{s * s}</Rad> = <Ok>{s}</Ok></>, at: 'So' }] }] : []),
          { text: <>The side is a slice: π · r · s = π · {R} · {s} = {all ? <>{pn(R * s)}. The circle: π · {R}² = {pn(R * R)}</> : <Ok>{pn(R * s)}</Ok>}.</>, pic: <ArFig t={1} r={R} h={h} open slant={!giveH} known />, work: [{ k: 'Side', s: all ? `π · ${R} · ${s} = ${pn(R * s)}` : `π · ${R} · ${s} = [${pn(R * s)}]`, at: 'side' }, ...(all ? [{ k: 'Circle', s: `π · ${R}² = ${pn(R * R)}`, at: 'circle' }] : [])] },
          ...(all ? [{ text: <>Together: A = {pn(R * s)} + {pn(R * R)} = <Ok>{pn(R * s + R * R)}</Ok>.</>, pic: <ArFig t={1} r={R} h={h} open slant={!giveH} known />, work: [{ k: 'So', s: `A = ${pn(R * s)} + ${pn(R * R)} = [${pn(R * s + R * R)}]`, at: 'A' }] }] : []),
        ], answerStep: (giveH ? 1 : 0) + (all ? 1 : 0) };
    }
    case 'pyramid':
    case 'pyramidH': {
      const giveH = kind === 'pyramidH', [p, h, s] = tripOf(r, lv, 12), a = 2 * p, one = (a * s) / 2;
      return { kind, ask: <>A square pyramid: a = {a}, {giveH ? <>height h = {h}</> : <>slanted height s = {s}</>}. <Hl>What is its whole area?</Hl></>, pic: <ArFig t={4} a={a} h={h} slant={!giveH} />,
        ans: { t: 'num', v: 4 * one + a * a }, answer: String(4 * one + a * a),
        steps: [
          ...(giveH ? [{ text: <>First the slanted height: half of a is {a} ÷ 2 = {p}, so s² = {h * h} + {p * p} = {s * s}. That gives s = {s}.</>, pic: <ArFig t={4} a={a} h={h} known />, work: [{ k: 'From O to a side', s: `a / 2 = ${a} / 2 = ${p}`, at: 'half' }, { s: `s² = h² + ({a / 2})² = ${h}² + ${p}² = ${h * h} + ${p * p} = ${s * s}`, at: 's²' }, { l: <>s = <Rad>{s * s}</Rad> = <Ok>{s}</Ok></>, at: 'That' }] }] : []),
          { text: <>One triangle: {a} · {s} ÷ 2 = {one}. Four of them: {4 * one}. The square: {a}² = {a * a}.</>, pic: <ArFig t={4} a={a} h={h} open slant known />, work: [{ k: 'One triangle', s: `${a} · ${s} / 2 = ${one}`, at: 'triangle' }, { k: 'Four', s: `4 · ${one} = ${4 * one}`, at: 'Four' }, { k: 'Base', s: `a² = ${a}² = ${a * a}`, at: 'square' }] },
          { text: <>Add them up: A = {4 * one} + {a * a} = <Ok>{4 * one + a * a}</Ok>.</>, pic: <ArFig t={4} a={a} h={h} open slant known />, work: [{ k: 'So', s: `A = ${4 * one} + ${a * a} = [${4 * one + a * a}]`, at: 'A' }] },
        ], answerStep: giveH ? 2 : 1 };
    }
    case 'back': {
      if (r.int(0, 1)) {
        const a = r.int(2, big ? 25 : 12);
        return { kind, ask: <>The area of a cube, all six faces, is {6 * a * a}. <Hl>How long is its edge?</Hl></>, pic: <ArFig t={3} a={a} net words={false} />,
          ans: { t: 'num', v: a }, answer: `a = ${a}`,
          steps: [{ text: <>One face is a sixth: {6 * a * a} ÷ 6 = {a * a}. The edge is the square root of {a * a}: <Ok>{a}</Ok>.</>, pic: <ArFig t={3} a={a} net words={false} />, work: [{ k: 'One face', s: `a² = ${6 * a * a} ÷ 6 = ${a * a}`, at: 'sixth' }, { k: 'So', l: <>a = <Rad>{a * a}</Rad> = <Ok>{a}</Ok></>, at: 'edge' }] }] };
      }
      const R = r.int(2, big ? 20 : 12);
      return { kind, ask: <>The area of a ball is {pn(4 * R * R)}. <Hl>What is its radius?</Hl></>, pic: <ArFig t={2} r={R} rl="r = ?" />,
        ans: { t: 'num', v: R }, answer: `r = ${R}`,
        steps: [{ text: <>One circle is a quarter of it: r² = {4 * R * R} ÷ 4 = {R * R}. The radius is the square root of {R * R}: <Ok>{R}</Ok>.</>, pic: <ArFig t={2} r={R} />, work: [{ s: `4 · π · r² = ${pn(4 * R * R)}`, at: 'circle' }, { k: 'One circle', s: `r² = ${4 * R * R} ÷ 4 = ${R * R}`, at: 'quarter' }, { k: 'So', l: <>r = <Rad>{R * R}</Rad> = <Ok>{R}</Ok></>, at: 'radius' }] }] };
    }
    case 'story': {
      const s = r.int(0, 3);
      if (s === 0) {
        const R = r.int(2, 6), h = r.int(7, 20);
        return { kind, ask: <>A soup can has a radius of {R} cm and is {h} cm tall. A paper label goes all around it. <Hl>How much paper? {QQ} cm²</Hl></>, pic: <ArFig t={0} r={R} h={h} />,
          ans: { t: 'num', v: 2 * R * h }, answer: `${piText(2 * R * h)} cm²`,
          steps: [{ text: <>Only the side: a rectangle {pn(2 * R)} wide and {h} high. {pn(2 * R)} · {h} = <Ok>{pn(2 * R * h)}</Ok> cm², about {2 * R * h} · 3.14 = {pi314(2 * R * h)} cm².</>, pic: <ArFig t={0} r={R} h={h} open known />, work: [{ k: 'Around', s: `2 · π · ${R} = ${pn(2 * R)}`, at: 'rectangle' }, { k: 'So', s: `A = ${pn(2 * R)} · ${h} = [${pn(2 * R * h)} cm²]`, at: 'high' }, { s: `A ≈ ${2 * R * h} · 3.14 = ${pi314(2 * R * h)} cm²`, at: 'about' }] }] };
      }
      if (s === 1) {
        const [p, h, sl] = tripOf(r, 1, 12), a = 2 * p;
        return { kind, ask: <>A tent is a square pyramid without a floor: a = {a} dm, slanted height s = {sl} dm. <Hl>How much cloth, in dm²?</Hl></>, pic: <ArFig t={4} a={a} h={h} slant />,
          ans: { t: 'num', v: 2 * a * sl }, answer: `${2 * a * sl} dm²`,
          steps: [{ text: <>No floor: only the four triangles. One is {a} · {sl} ÷ 2 = {(a * sl) / 2}. All four: <Ok>{2 * a * sl}</Ok> dm².</>, pic: <ArFig t={4} a={a} h={h} open slant known />, work: [{ k: 'One triangle', s: `${a} · ${sl} / 2 = ${(a * sl) / 2}`, at: 'One' }, { k: 'So', s: `A = 4 · ${(a * sl) / 2} = [${2 * a * sl} dm²]`, at: 'All' }] }] };
      }
      if (s === 2) {
        const a = r.int(5, 25);
        return { kind, ask: <>A gift box is a cube, {a} cm on each edge. <Hl>How much paper covers it exactly, in cm²?</Hl></>, pic: <ArFig t={3} a={a} />,
          ans: { t: 'num', v: 6 * a * a }, answer: `${6 * a * a} cm²`,
          steps: [{ text: <>Six equal squares: one is {a} · {a} = {a * a}. All six: 6 · {a * a} = <Ok>{6 * a * a}</Ok> cm².</>, pic: <ArFig t={3} a={a} open known />, work: [{ k: 'One face', s: `${a}² = ${a * a}`, at: 'one' }, { k: 'So', s: `A = 6 · ${a * a} = [${6 * a * a} cm²]`, at: 'All' }] }] };
      }
      const R = r.int(3, 15);
      return { kind, ask: <>A ball has a radius of {R} cm. <Hl>How much leather covers it? {QQ} cm²</Hl></>, pic: <ArFig t={2} r={R} />,
        ans: { t: 'num', v: 4 * R * R }, answer: `${piText(4 * R * R)} cm²`,
        steps: [{ text: <>Four of its circles: 4 · π · {R}² = 4 · {pn(R * R)} = <Ok>{pn(4 * R * R)}</Ok> cm².</>, pic: <ArFig t={2} r={R} open known />, work: [{ s: 'A = 4 · π · r²', big: true, at: 'Four' }, { k: 'One circle', s: `π · ${R}² = ${pn(R * R)}`, at: '4' }, { k: 'So', s: `A = 4 · ${pn(R * R)} = [${pn(4 * R * R)} cm²]`, at: '4' }] }] };
    }
  }
}

export const AR_LEVELS: { id: string; label: string; color: string; kinds: ArKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['net', 'cube', 'cylSide'], lv: 0, what: 'nets, cubes, the side of a cylinder' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['net', 'cube', 'cylSide', 'cyl', 'sphere'], lv: 1, what: 'whole cylinders, spheres' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['cyl', 'sphere', 'coneSide', 'cone', 'pyramid'], lv: 2, what: 'cones and pyramids' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['cone', 'pyramid', 'pyramidH', 'back', 'story'], lv: 3, what: 'Pythagoras first, backwards, and stories' },
];
