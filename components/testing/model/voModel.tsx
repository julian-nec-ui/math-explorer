"use client";
import { Rad } from '../../operations/grade8/pyGeo';

// (it. 950) Volume's questions (grade 8, 8.G.9) for Show me, Try it and the test (`make = makeVo`). The answer is the
// number in front of π (exact, whole numbers). From easy to tough: the base's area; a cylinder; the diameter instead of the
// radius; a cone as a third of its cylinder; a cone; a sphere; the height from the volume; which holds the most; stories
import { useContext, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { CountCtx } from '../lessons/lessonCount';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { VolSpin, turnStart } from '../../operations/grade8/VolSpin';
import { VO_CO, VO_CY, VO_SP, VolFig, coneV, cylV, piText, pn, sphV, topOk, type VolT } from '../../operations/grade8/volGeo';
import { PYR_BASES, pyrSide, pyrVol, type PyrBase } from '../../operations/grade8/pyrBases';

export type VoKind = 'base' | 'cyl' | 'diam' | 'third' | 'cone' | 'sphere' | 'findH' | 'compare' | 'story' | 'cube' | 'pyramid' | 'slant' | 'frcone' | 'frslant' | 'frpyr' | 'frpslant' | 'pbase' | 'pbase2' | 'frbase';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#38bdf8]/[0.2] shadow-[inset_0_-0.14em_0_rgba(56,189,248,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
// (it. 1025, Julian: "the picture as big as in Learning") the shapes are Learning's own (VolSpin); they fill the room the
// lesson or the test gives them (--pic-w, --pic-h: LearnPages, probTry), `w` elsewhere (the PDF). In a lesson, once its
// words are said, they turn with a finger, as there
const room = (w: number, h: number, part = 1): CSSProperties => ({ width: `min(100%, calc(var(--pic-w, ${w}px) * ${part}))`, height: `calc(var(--pic-h, ${h}px) * ${part === 1 ? 1 : 0.8})`, ...(part === 1 ? {} : { maxHeight: `calc(var(--pic-w, ${w}px) * ${part} * 1.15)` }) });
type SpinP = { t: VolT; r?: number; h?: number; a?: number; w: number; part?: number; rl?: string; hl?: string; dia?: boolean; disk?: boolean; water?: number };
const Spin = ({ t, r = 1, h = 0, a = 4, w, part = 1, ...p }: SpinP): ReactElement => {
  const ctx = useContext(CountCtx);
  const [turn, setTurn] = useState(() => turnStart(t));
  return <span data-vo-fig className="inline-block" style={room(w, w * 0.92, part)}><VolSpin t={t} r={r} h={h} a={a} px={part === 1 ? 330 : 200} turn={turn} onTurn={setTurn} still={!ctx?.heard} show={t < 3 ? { h: t === 2 ? 0 : 1, r: 1 } : undefined} {...p} /></span>;
};
// (it. 951) the cube and the pyramid, a corner towards you
export const Fig3 = ({ t, a, h = 0, w = 200 }: { t: 3 | 4; a: number; h?: number; w?: number }) => <Spin t={t} a={a} h={h} w={w} />;
// (`cyl`: the cylinder with its cone or its sphere — the water poured —, drawn flat by VolFig as on the board; the cone beside
// the cylinder, not above it)
export const Fig = ({ t, r, h, w = 220, cyl, fill = 0, part, ...p }: { t: VolT; r: number; h: number; rl?: string; hl?: string; dia?: boolean; disk?: boolean; cyl?: boolean; fill?: number; w?: number; part?: number }): ReactElement => (cyl
  ? <span data-vo-fig className="inline-block" style={room(w, w * 0.72)}><VolFig t={t} r={r} h={h} id={`vq${t}-${r}-${h}-${w}`} px={w} fit fill={fill} cyl /></span>
  : <Spin t={t} r={r} h={h} w={w} water={fill} part={part} {...p} />);
// (it. 1065, Julian: "the frustums and the pyramids on other bases in the lessons and the tests") the cone frustum (t 5: R, r, h),
// the pyramid frustum (t 6: a square a at the bottom, b on top) and a pyramid on another base (t 4, `pb`) — Learning's own shapes;
// `show`: which lines are drawn (the question's: not the one asked for)
export const FrFig = ({ t, R = 0, a = 4, b = 0, h, pb, show, w = 220 }: { t: 4 | 5 | 6; R?: number; a?: number; b?: number; h: number; pb?: PyrBase; show?: Record<string, number>; w?: number }): ReactElement => {
  const ctx = useContext(CountCtx);
  const [turn, setTurn] = useState(() => turnStart(t, pb ?? (t === 6 ? PYR_BASES[0] : undefined), { a, b, h, py: 'g' }));
  return <span data-vo-fig className="inline-block" style={room(w, w * 0.92)}><VolSpin t={t} r={R} h={h} a={a} b={b} pb={pb ?? (t === 6 ? PYR_BASES[0] : undefined)} px={330} turn={turn} onTurn={setTurn} still={!ctx?.heard} show={show} /></span>;
};
const FR_SMALL: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]];
// (the floor leg never much longer than the height: a flat frustum hid its lines — Julian's "in harmony")
const FR_BIG: [number, number, number][] = [...FR_SMALL, [5, 12, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17]];
/** the bases a pyramid can stand on with a whole area: rectangle, rhombus, triangle (and the square) */
export const PB_WHOLE = PYR_BASES.filter(b0 => ['square', 'rect', 'rhombus', 'tri'].includes(b0.id));
/** (it. 1067) the regular pentagon and hexagon: their areas are not whole, the answers to one decimal, picked */
export const PB_REG = PYR_BASES.filter(b0 => b0.id === 'penta' || b0.id === 'hexa');
/** the frustum's bases (not the parallelogram, not the square — that one has its own kinds) */
export const FB_OTHER = PYR_BASES.filter(b0 => !['para', 'square'].includes(b0.id));
const d1 = (x: number) => Math.round(x * 10) / 10;
const vOpts = (r: Rng, right: number, wrong: number[]): string[] => { const o = [right, ...wrong.filter((w, i, A) => w !== right && w > 0 && A.indexOf(w) === i)].slice(0, 4); for (let k = 1; o.length < 4; k++) if (!o.includes(d1(right + k * 1.5))) o.push(d1(right + k * 1.5)); return r.shuffle(o.map(String)); };
// (Julian, it. 1025: numbers from 1 to 25, varied — flat ones, tall ones) r and h whose r² · h stays under what a child can
// work out on paper at that level; `third`: a multiple of 3 (a cone)
const CAP = [300, 900, 2500, 6000];
export function pairOf(g: Rng, lv: number, third = false, kind = g.int(0, 2)): [number, number] {
  for (;;) {
    const r = kind === 1 ? g.int(1, 6) : g.int(kind === 0 ? 3 : 1, 25), h = kind === 0 ? g.int(1, Math.max(1, Math.floor(r * 0.7))) : g.int(1, 25);
    if (kind === 1 && h < 2.5 * r) continue;
    if (kind === 2 && (h < r || h > 2.6 * r)) continue;
    if (r * r * h <= CAP[Math.min(3, lv)] && r * h > 1 && (!third || (r * r * h) % 3 === 0)) return [r, h];
  }
}
// (no break inside: "V = ?π cm³" stays together)
const QQ = 'V\u00a0=\u00a0?π';
const NAMES = ['Cylinder', 'Cone', 'Sphere'] as const;

export function makeVo(kind: VoKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const big = lv >= 3;
  switch (kind) {
    case 'base': {
      const R = r.int(1, [12, 15, 20, 25][Math.min(3, lv)]), h = r.int(1, 25);
      return { kind, ask: <>The bottom of this cylinder is a circle with radius {R}. <Hl>Its area is ?π</Hl></>, pic: <Fig t={0} r={R} h={h} disk />,
        ans: { t: 'num', v: R * R }, answer: `${pn(R * R)}`,
        steps: [{ text: <>A circle’s area is πr² = π·{R}² = <Ok>{R * R}</Ok>π.</>, pic: <Fig t={0} r={R} h={h} disk />, work: [{ k: 'Base area', s: `π · r² = π · ${R}² = [${pn(R * R)}]` }] }] };
    }
    case 'cyl':
    case 'diam': {
      const [R, h] = pairOf(r, lv), d = kind === 'diam';
      return { kind, ask: <>{d ? <>The diameter is {2 * R}, the height {h}. </> : null}<Hl>The volume of this cylinder: {QQ}</Hl></>, pic: <Fig t={0} r={R} h={h} dia={d} />,
        ans: { t: 'num', v: cylV(R, h) }, answer: piText(cylV(R, h)),
        steps: [
          ...(d ? [{ text: <>The radius is half the diameter: r = {2 * R} ÷ 2 = {R}.</>, pic: <Fig t={0} r={R} h={h} />, work: [{ k: 'Radius', s: `r = ${2 * R} ÷ 2 = [${R}]` }] }] : []),
          { text: <>V = πr²h = π·{R}²·{h} = {pn(R * R)}·{h} = <Ok>{cylV(R, h)}</Ok>π.</>, pic: <Fig t={0} r={R} h={h} />, work: [{ s: 'V = π · r² · h', big: true }, { k: 'So', s: `V = ${pn(R * R)} · ${h} = [${pn(cylV(R, h))}]`, at: `${pn(R * R)}·${h}` }] },
        ], answerStep: d ? 1 : 0 };
    }
    case 'third':
    case 'cone': {
      const [R, h] = pairOf(r, lv, true);
      const vc = cylV(R, h), third = kind === 'third';
      return { kind, ask: third ? <>The cylinder holds {pn(vc)}. A cone with the same base and height: <Hl>{QQ}</Hl></> : <><Hl>The volume of this cone: {QQ}</Hl></>,
        pic: <Fig t={1} r={R} h={h} cyl={third} w={third ? 300 : 200} />,
        ans: { t: 'num', v: coneV(R, h) }, answer: piText(coneV(R, h)),
        steps: [{ text: third ? <>A cone is a third of its cylinder: {pn(vc)} ÷ 3 = <Ok>{coneV(R, h)}</Ok>π.</> : <>V = 1/3πr²h = 1/3·π·{R}²·{h} = {pn(vc)} ÷ 3 = <Ok>{coneV(R, h)}</Ok>π.</>, pic: <Fig t={1} r={R} h={h} />, work: [{ s: 'V = 1/3 · π · r² · h', big: true }, { k: 'So', s: `V = 1/3 · ${pn(vc)} = [${pn(coneV(R, h))}]`, at: `${pn(vc)}` }] }] };
    }
    case 'sphere': {
      const R = r.pick(big ? [3, 6, 9, 12, 15, 18] : [3, 6, 9, 12]), dia = big && r.int(0, 1) === 1;
      return { kind, ask: <>{dia ? <>The diameter is {2 * R}. </> : null}<Hl>The volume of this sphere: {QQ}</Hl></>, pic: <Fig t={2} r={R} h={2 * R} dia={dia} w={190} />,
        ans: { t: 'num', v: sphV(R) }, answer: piText(sphV(R)),
        steps: [{ text: <>{dia ? <>r = {2 * R} ÷ 2 = {R}. </> : null}V = 4/3 πr³ = 4/3·π·{R ** 3} = {pn(4 * R ** 3)} ÷ 3 = <Ok>{sphV(R)}</Ok>π.</>, pic: <Fig t={2} r={R} h={2 * R} w={190} />, work: [{ s: 'V = 4/3 · π · r³', big: true }, { k: 'So', s: `V = 4/3 · ${pn(R ** 3)} = [${pn(sphV(R))}]`, at: `${pn(4 * R ** 3)}` }] }] };
    }
    case 'findH': {
      const cone = big && r.int(0, 1) === 1, [R, h] = pairOf(r, lv, cone);
      const V = cone ? coneV(R, h) : cylV(R, h);
      return { kind, ask: <>This {cone ? 'cone' : 'cylinder'} holds {pn(V)} and its radius is {R}. <Hl>What is its height?</Hl></>, pic: <Fig t={cone ? 1 : 0} r={R} h={h} hl="h = ?" />,
        ans: { t: 'num', v: h }, answer: `h = ${h}`,
        steps: [{ text: cone ? <>1/3·π·{R}²·h = {pn(V)}, so {R * R}h = {3 * V} and h = {3 * V} ÷ {R * R} = <Ok>{h}</Ok>.</> : <>π·{R}²·h = {pn(V)}, so {R * R}h = {V} and h = {V} ÷ {R * R} = <Ok>{h}</Ok>.</>, pic: <Fig t={cone ? 1 : 0} r={R} h={h} />, work: [{ s: `${cone ? '1/3 · ' : ''}${pn(R * R)} · h = ${pn(V)}` }, { k: 'So', s: `h = ${cone ? 3 * V : V} ÷ ${R * R} = [${h}]`, at: 'h' }] }] };
    }
    case 'compare': {
      for (;;) {
        const a = { r: r.int(1, 7), h: r.int(1, 12) }, b = { r: r.int(1, 9), h: r.pick([3, 6, 9, 12, 15, 24]) }, c = r.int(1, 6);
        const v = [cylV(a.r, a.h), coneV(b.r, b.h), sphV(c)], top = Math.max(...v);
        if (v.filter(x => Math.abs(x - top) < 3).length > 1) continue;
        const win = NAMES[v.indexOf(top)];
        const pic = <span data-vo-fig className="flex items-end justify-center" style={{ width: 'min(100%, var(--pic-w, 360px))' }}>{([[0, a.r, a.h, VO_CY], [1, b.r, b.h, VO_CO], [2, c, 2 * c, VO_SP]] as [VolT, number, number, string][]).map(([t, r1, h1, col]) => <span key={t} className="flex-1 min-w-0 flex flex-col items-center"><Fig t={t} r={r1} h={h1} w={360} part={0.325} /><b style={{ color: col }}>{NAMES[t as 0 | 1 | 2]}</b></span>)}</span>;
        return { kind, ask: <><Hl>Which one holds the most?</Hl></>, pic,
          ans: { t: 'choice', v: win, opts: [...NAMES] }, answer: win,
          steps: [
            { text: <>Work out each one. Cylinder: π · {a.r}² · {a.h} = {piText(v[0])}. Cone: 1/3 · π · {b.r}² · {b.h} = {piText(v[1])}. Sphere: 4/3 · π · {c}³ = {piText(4 * c ** 3, 3)}.</>, pic, work: [{ k: 'Cylinder', s: `π · ${a.r}² · ${a.h} = [${piText(v[0])}]`, at: 'Cylinder' }, { k: 'Cone', s: `1/3 · π · ${b.r}² · ${b.h} = [${piText(v[1])}]`, at: 'Cone' }, { k: 'Sphere', s: `4/3 · π · ${c}³ = [${piText(4 * c ** 3, 3)}]`, at: 'Sphere' }] },
            { text: <>Compare the numbers in front of π: {Math.round(v[0] * 10) / 10}, {Math.round(v[1] * 10) / 10} and {Math.round(v[2] * 10) / 10}. The most: <Ok>{win}</Ok>.</>, pic, work: [{ k: 'The most', s: `[${win}]`, at: win }] },
          ], answerStep: 1 };
      }
    }
    case 'cube': {
      const a = r.int(1, [8, 12, 15, 20][Math.min(3, lv)]);
      return { kind, ask: <>Every edge of this cube is {a}. <Hl>What is its volume?</Hl></>, pic: <Fig3 t={3} a={a} />,
        ans: { t: 'num', v: a ** 3 }, answer: String(a ** 3),
        steps: [{ text: <>A cube is a square lifted up as high as it is wide: V = a · a · a = a³ = {a} · {a} · {a} = <Ok>{a ** 3}</Ok>.</>, pic: <Fig3 t={3} a={a} />, work: [{ s: 'V = a · a · a = a³', big: true, at: 'V' }, { k: 'So', s: `V = ${a} · ${a} · ${a} = [${a ** 3}]`, at: String(a) }] }] };
    }
    case 'pyramid': {
      let a = 0, h = 0;
      do { a = 2 * r.int(1, 12); h = r.int(1, 25); } while ((a * a * h) % 3 || a * a * h > CAP[Math.min(3, lv)] * 1.5);
      const v = (a * a * h) / 3;
      return { kind, ask: <>A pyramid with a square base, a = {a}, and height h = {h}. <Hl>What is its volume?</Hl></>, pic: <Fig3 t={4} a={a} h={h} />,
        ans: { t: 'num', v }, answer: String(v),
        steps: [{ text: <>3 pyramids fill the box with the same base and height: V = 1/3 · a² · h = 1/3 · {a * a} · {h} = {a * a * h} ÷ 3 = <Ok>{v}</Ok>.</>, pic: <Fig3 t={4} a={a} h={h} />, work: [{ s: 'V = 1/3 · a² · h', big: true, at: 'V' }, { k: 'So', s: `V = 1/3 · ${a * a} · ${h} = [${v}]`, at: String(a * a) }] }] };
    }
    case 'slant': {
      // a/2, h and s: a Pythagorean triple, so s is whole
      const [p, q, s] = r.pick(big ? [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [9, 12, 15], [12, 9, 15], [7, 24, 25], [10, 24, 26]] : [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]] as number[][]);
      const a = 2 * p, h = q;
      return { kind, ask: <>A square pyramid: base a = {a}, height h = {h}. <Hl>How long is the slanted height s, down the middle of a side?</Hl></>, pic: <Fig3 t={4} a={a} h={h} />,
        ans: { t: 'num', v: s }, answer: `s = ${s}`,
        steps: [
          { text: <>From the centre to the middle of a side is a/2 = {p}. The height, that line and s make a right triangle.</>, pic: <Fig3 t={4} a={a} h={h} /> },
          { text: <>s² = h² + (a/2)² = {h * h} + {p * p} = {s * s}, so s is the square root of {s * s}: <Ok>{s}</Ok>.</>, pic: <Fig3 t={4} a={a} h={h} />, work: [{ s: `s² = h² + r² = ${h}² + ${p}² = ${s * s}`.replace('r²', '(a ÷ 2)²'), at: 's²' }, { l: <>s = <Rad>{s * s}</Rad> = <Ok>{s}</Ok></>, at: 'root' }] },
        ], answerStep: 1 };
    }
    case 'frcone': {
      // V = π · h · (R² + R·r + r²) / 3: the number in front of π whole
      let R = 0, rr = 0, h = 0;
      do { R = r.int(3, big ? 12 : 8); rr = r.int(1, R - 1); h = r.int(Math.max(3, Math.round(R / 2)), big ? 15 : 10); } while (!topOk(rr, R) || (h * (R * R + R * rr + rr * rr)) % 3 || h * (R * R + R * rr + rr * rr) > (big ? 6000 : 2400));
      const S = R * R + R * rr + rr * rr, v = (h * S) / 3;
      return { kind, ask: <>A cone frustum: the big radius R = {R}, the small one r = {rr}, the height h = {h}. <Hl>{QQ}</Hl></>, pic: <FrFig t={5} R={R} b={rr} h={h} show={{ h: 1, R: 1, r: 1 }} />,
        ans: { t: 'num', v }, answer: pn(v),
        steps: [{ text: <>A cone with its tip cut off: V = π · h · (R² + R · r + r²) / 3. R² + R · r + r² = {R * R} + {R * rr} + {rr * rr} = {S}. Then {h} · {S} ÷ 3 = {v}: <Ok>{pn(v)}</Ok>.</>, pic: <FrFig t={5} R={R} b={rr} h={h} show={{ h: 1, R: 1, r: 1 }} />,
          work: [{ s: 'V = π · h · (R² + R · r + r²) / 3', big: true, at: 'V' }, { k: 'Inside', s: `${R * R} + ${R * rr} + ${rr * rr} = ${S}`, at: String(R * R) }, { k: 'So', s: `V = π · ${h} · ${S} / 3 = [${pn(v)}]`, at: 'Then' }] }] };
    }
    case 'frslant': {
      const [d, h, g] = r.pick(big ? FR_BIG : FR_SMALL), rr = r.int(Math.ceil(d / 2), Math.max(Math.ceil(d / 2), Math.min(big ? 9 : 5, Math.floor(d * 2.5)))), R = rr + d;
      return { kind, ask: <>A cone frustum: R = {R}, r = {rr}, h = {h}. <Hl>How long is its slant g?</Hl></>, pic: <FrFig t={5} R={R} b={rr} h={h} show={{ h: 1, R: 1, r: 1, hg: 1 }} />,
        ans: { t: 'num', v: g }, answer: `g = ${g}`,
        steps: [
          { text: <>Drop a line from the top edge straight down: it is as long as h = {h}. On the floor it leaves R − r = {R} − {rr} = {d}.</>, pic: <FrFig t={5} R={R} b={rr} h={h} show={{ h: 1, R: 1, r: 1, hg: 1 }} />, work: [{ s: `R − r = ${R} − ${rr} = ${d}`, at: 'floor' }] },
          { text: <>The drop, R − r and the slant make a right triangle: g² = h² + (R − r)² = {h * h} + {d * d} = {g * g}. The square root: <Ok>{g}</Ok>.</>, pic: <FrFig t={5} R={R} b={rr} h={h} />, work: [{ s: `g² = ${h}² + ${d}² = ${g * g}`, at: 'g²' }, { l: <>g = <Rad>{g * g}</Rad> = <Ok>{g}</Ok></>, big: true, at: 'root' }] },
        ], answerStep: 1 };
    }
    case 'frpyr': {
      // V = h · (a² + a·b + b²) / 3 on a square base: whole
      let a = 0, b = 0, h = 0;
      do { a = r.int(4, big ? 14 : 9); b = r.int(2, a - 2); h = r.int(Math.max(3, Math.round(a / 2)), big ? 15 : 10); } while (!topOk(b, a) || (h * (a * a + a * b + b * b)) % 3 || h * (a * a + a * b + b * b) > (big ? 6000 : 2400));
      const S = a * a + a * b + b * b, v = (h * S) / 3;
      return { kind, ask: <>A frustum of a square pyramid: the bottom a = {a}, the top b = {b}, the height h = {h}. <Hl>What is its volume?</Hl></>, pic: <FrFig t={6} a={a} b={b} h={h} show={{ h: 1, a: 1, b: 1 }} />,
        ans: { t: 'num', v }, answer: String(v),
        steps: [{ text: <>The big base B = {a * a}, the small one b² = {b * b}, and between them √(B · b²) = {a} · {b} = {a * b}. V = h · (B + {a * b} + {b * b}) / 3 = {h} · {S} ÷ 3 = <Ok>{v}</Ok>.</>, pic: <FrFig t={6} a={a} b={b} h={h} show={{ h: 1, a: 1, b: 1 }} />,
          work: [{ s: 'V = h · (a² + a · b + b²) / 3', big: true, at: 'V' }, { k: 'Inside', s: `${a * a} + ${a * b} + ${b * b} = ${S}`, at: 'between' }, { k: 'So', s: `V = ${h} · ${S} / 3 = [${v}]`, at: String(S) }] }] };
    }
    case 'frpslant': {
      const [p, h, sl] = r.pick(big ? FR_BIG : FR_SMALL), b = 2 * r.int(Math.ceil(p / 2), Math.max(Math.ceil(p / 2), Math.min(big ? 5 : 3, Math.floor(p * 2.5)))), a = b + 2 * p;
      return { kind, ask: <>A frustum of a square pyramid: a = {a} at the bottom, b = {b} on top, h = {h}. <Hl>How long is its slanted height s, down the middle of a side?</Hl></>, pic: <FrFig t={6} a={a} b={b} h={h} show={{ h: 1, a: 1, b: 1, rb: 1, rt: 1 }} />,
        ans: { t: 'num', v: sl }, answer: `s = ${sl}`,
        steps: [
          { text: <>From the centres to the middles of the sides: r = a/2 = {a / 2} at the bottom, r′ = b/2 = {b / 2} on top. The drop from the top&apos;s middle leaves r − r′ = {p} on the floor.</>, pic: <FrFig t={6} a={a} b={b} h={h} show={{ h: 1, a: 1, b: 1, rb: 1, rt: 1, hg: 1 }} />, work: [{ s: `r − r′ = ${a / 2} − ${b / 2} = ${p}`, at: 'floor' }] },
          { text: <>The drop (as long as h), r − r′ and s make a right triangle: s² = {h * h} + {p * p} = {sl * sl}. The square root: <Ok>{sl}</Ok>.</>, pic: <FrFig t={6} a={a} b={b} h={h} />, work: [{ s: `s² = ${h}² + ${p}² = ${sl * sl}`, at: 's²' }, { l: <>s = <Rad>{sl * sl}</Rad> = <Ok>{sl}</Ok></>, big: true, at: 'root' }] },
        ], answerStep: 1 };
    }
    case 'pbase': {
      const pb = r.pick(PB_WHOLE.filter(b0 => b0.id !== 'square'));
      let a = 0, h = 0;
      do { a = 2 * r.int(2, big ? 7 : 5); h = r.int(2, big ? 18 : 12); } while ((pb.area(a) * h) % 3 || pb.area(a) * h > (big ? 4000 : 1500));
      const B = pb.area(a), v = (B * h) / 3;
      return { kind, ask: <>A pyramid on {pb.say(a)}, and the height h = {h}. <Hl>What is its volume?</Hl></>, pic: <FrFig t={4} a={a} h={h} pb={pb} />,
        ans: { t: 'num', v }, answer: String(v),
        steps: [{ text: <>For every pyramid, V = 1/3 · B · h. Here the base B = {pb.rule} = {pb.how(a)} = {B}. So V = {B} · {h} ÷ 3 = <Ok>{v}</Ok>.</>, pic: <FrFig t={4} a={a} h={h} pb={pb} />,
          work: [{ s: 'V = 1/3 · B · h', big: true, at: 'V' }, { k: 'The base', s: `B = ${pb.how(a)} = ${B}`, at: 'base' }, { k: 'So', s: `V = ${B} · ${h} / 3 = [${v}]`, at: 'So' }] }] };
    }
    case 'pbase2': {
      const pb = r.pick(PB_REG), a = 2 * r.int(2, big ? 6 : 4), h = r.int(3, big ? 15 : 10), B = pb.area(a), v = pyrVol(pb, a, h), n = pb.id === 'penta' ? 5 : 6, sd = pyrSide(a);
      return { kind, ask: <>A pyramid on a regular {pb.name.toLowerCase()}, side {sd}. Its base B ≈ {B}, the height h = {h}. <Hl>What is its volume, to one decimal?</Hl></>, pic: <FrFig t={4} a={a} h={h} pb={pb} />,
        ans: { t: 'choice', v: String(v), opts: vOpts(r, v, [d1(B * h), d1((B * h) / 2), d1((sd * sd * h) / 3)]) }, answer: String(v),
        steps: [{ text: <>The base is {n} equal triangles from the centre, together B = {B}. Every pyramid: V = 1/3 · B · h = {B} · {h} ÷ 3 ≈ <Ok>{v}</Ok>.</>, pic: <FrFig t={4} a={a} h={h} pb={pb} />,
          work: [{ k: 'The base', s: `B = ${pb.how(a)} ≈ ${B}`, at: 'base' }, { s: 'V = 1/3 · B · h', big: true, at: 'Every' }, { k: 'So', s: `V = ${B} · ${h} / 3 ≈ [${v}]`, at: String(h) }] }] };
    }
    case 'frbase': {
      // the top the same shape, half as big every way: its area a quarter of B, the middle term √(B · B/4) = B/2
      const pb = r.pick(FB_OTHER), a = 2 * r.int(2, big ? 6 : 4), h = r.int(Math.max(3, a / 2), big ? 15 : 10), B = pb.area(a), bA = d1(B / 4), mid = d1(B / 2), S = d1(B + bA + mid), v = d1((h * (B + B / 4 + B / 2)) / 3);
      return { kind, ask: <>A pyramid frustum on {pb.say(a)}. The top is the same shape, half as big: its area is B/4. The height h = {h}, the big base B = {B}. <Hl>What is its volume?</Hl></>, pic: <FrFig t={6} a={a} b={a / 2} h={h} pb={pb} show={{ h: 1, a: 1 }} />,
        ans: { t: 'choice', v: String(v), opts: vOpts(r, v, [d1((h * (B + B / 4)) / 3), d1(h * (B + B / 4 + B / 2)), d1((h * (B + B / 4)) / 2)]) }, answer: String(v),
        steps: [{ text: <>The small base b = B/4 = {bA}, and between them √(B · b) = B/2 = {mid}. V = h · (B + b + √(B · b)) / 3 = {h} · {S} ÷ 3 ≈ <Ok>{v}</Ok>.</>, pic: <FrFig t={6} a={a} b={a / 2} h={h} pb={pb} show={{ h: 1, a: 1 }} />,
          work: [{ s: 'V = h · (B + b + √(B · b)) / 3', big: true, at: 'V' }, { k: 'Inside', s: `${B} + ${bA} + ${mid} = ${S}`, at: 'between' }, { k: 'So', s: `V = ${h} · ${S} / 3 ≈ [${v}]`, at: String(S) }] }] };
    }
    case 'story': {
      const s = r.int(0, 2);
      if (s === 0) {
        const R = r.int(2, 6), h = r.int(7, 20);
        return { kind, ask: <>A can of soup is a cylinder {2 * R} cm wide and {h} cm tall. <Hl>How much does it hold? {QQ} cm³</Hl></>, pic: <Fig t={0} r={R} h={h} dia />,
          ans: { t: 'num', v: cylV(R, h) }, answer: `${piText(cylV(R, h))} cm³`,
          steps: [{ text: <>r = {2 * R} ÷ 2 = {R}. V = π·{R}²·{h} = <Ok>{cylV(R, h)}</Ok>π cm³, about {Math.round(Math.PI * cylV(R, h))} cm³.</>, pic: <Fig t={0} r={R} h={h} />, work: [{ s: `r = ${2 * R} ÷ 2 = [${R}]` }, { k: 'So', s: `V = π · ${R}² · ${h} = [${piText(cylV(R, h))} cm³]`, at: 'V' }] }] };
      }
      if (s === 1) {
        let R = 0, h = 0;
        do { R = r.int(2, 6); h = r.int(6, 18); } while ((R * R * h) % 3);
        return { kind, ask: <>A paper cup is a cone, radius {R} cm, height {h} cm. <Hl>How much water fits? {QQ} cm³</Hl></>, pic: <Fig t={1} r={R} h={h} />,
          ans: { t: 'num', v: coneV(R, h) }, answer: `${piText(coneV(R, h))} cm³`,
          steps: [{ text: <>V = 1/3·π·{R}²·{h} = {pn(cylV(R, h))} ÷ 3 = <Ok>{coneV(R, h)}</Ok>π cm³.</>, pic: <Fig t={1} r={R} h={h} />, work: [{ s: 'V = 1/3 · π · r² · h', big: true }, { k: 'So', s: `V = ${pn(cylV(R, h))} ÷ 3 = [${piText(coneV(R, h))} cm³]`, at: `${pn(cylV(R, h))}` }] }] };
      }
      const R = r.pick([3, 6, 9, 12]);
      return { kind, ask: <>A ball has a radius of {R} cm. <Hl>How much air is inside? {QQ} cm³</Hl></>, pic: <Fig t={2} r={R} h={2 * R} w={180} />,
        ans: { t: 'num', v: sphV(R) }, answer: `${piText(sphV(R))} cm³`,
        steps: [{ text: <>V = 4/3·π·{R}³ = {pn(4 * R ** 3)} ÷ 3 = <Ok>{sphV(R)}</Ok>π cm³.</>, pic: <Fig t={2} r={R} h={2 * R} w={180} />, work: [{ s: 'V = 4/3 · π · r³', big: true }, { k: 'So', s: `V = 4/3 · ${pn(R ** 3)} = [${piText(sphV(R))} cm³]`, at: `${pn(4 * R ** 3)}` }] }] };
    }
  }
}

export const VO_LEVELS: { id: string; label: string; color: string; kinds: VoKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['base', 'cyl', 'third'], lv: 0, what: 'the base, cylinders, a cone as a third' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['cyl', 'diam', 'third', 'cone', 'cube'], lv: 1, what: 'cylinders, cones and cubes, the diameter' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['cone', 'sphere', 'findH', 'compare', 'pyramid', 'pbase', 'pbase2', 'frcone', 'frpyr'], lv: 2, what: 'spheres, pyramids on any base, frustums, the height' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['sphere', 'findH', 'story', 'slant', 'pbase', 'pbase2', 'frcone', 'frpyr', 'frbase', 'frslant', 'frpslant'], lv: 3, what: 'frustums and their slants, stories, bigger numbers' },
];
