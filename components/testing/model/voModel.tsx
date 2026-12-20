"use client";
import { Rad } from '../../operations/grade8/pyGeo';

// (it. 950) Volume's questions (grade 8, 8.G.9) for Show me, Try it and the test (`make = makeVo`). The answer is the
// number in front of π (exact, whole numbers). From easy to tough: the base's area; a cylinder; the diameter instead of the
// radius; a cone as a third of its cylinder; a cone; a sphere; the height from the volume; which holds the most; stories
import { type ReactElement, type ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { VolSpin, turnStart } from '../../operations/grade8/VolSpin';
import { VO_CO, VO_CY, VO_SP, VolFig, coneV, cylV, piText, sphV, type VolT } from '../../operations/grade8/volGeo';

export type VoKind = 'base' | 'cyl' | 'diam' | 'third' | 'cone' | 'sphere' | 'findH' | 'compare' | 'story' | 'cube' | 'pyramid' | 'slant';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#38bdf8]/[0.2] shadow-[inset_0_-0.14em_0_rgba(56,189,248,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const W = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-col items-center gap-1.5 px-5 py-4 text-[1.3rem] font-bold text-zinc-100 whitespace-nowrap" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{children}</span>;
// (narrow false: the cone beside the cylinder, not above it — a wide picture, its words not shrunk in a short box)
// (it. 951) the cube and the pyramid: drawn in 3D by VolSpin (still), a corner towards you
export const Fig3 = ({ t, a, h = 0, w = 200 }: { t: 3 | 4; a: number; h?: number; w?: number }) => <span className="inline-block max-w-full" style={{ width: w, height: w * 0.92 }}><VolSpin t={t} r={1} h={h} a={a} px={w} turn={turnStart(3)} still /></span>;
export const Fig = ({ t, r, h, w = 220, narrow = true, ...p }: { t: VolT; r: number; h: number; rl?: string; hl?: string; dia?: boolean; disk?: boolean; cyl?: boolean; fill?: number; w?: number; narrow?: boolean }) => {
  return <span className="inline-block max-w-full" style={{ width: w }}><VolFig t={t} r={r} h={h} id={`vq${t}-${r}-${h}-${w}-${p.dia ? 1 : 0}${p.cyl ? 1 : 0}${p.disk ? 1 : 0}`} px={w} narrow={narrow} lr={0.075} {...p} /></span>;
};
// (no break inside: "V = ?π cm³" stays together)
const QQ = 'V\u00a0=\u00a0?π';
const NAMES = ['Cylinder', 'Cone', 'Sphere'] as const;

export function makeVo(kind: VoKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const big = lv >= 3;
  switch (kind) {
    case 'base': {
      const R = r.int(2, big ? 9 : 6), h = r.int(2, 8);
      return { kind, ask: <>The bottom of this cylinder is a circle with radius {R}. <Hl>Its area is ?π</Hl></>, pic: <Fig t={0} r={R} h={h} disk />,
        ans: { t: 'num', v: R * R }, answer: `${R * R}π`,
        steps: [{ text: <>A circle’s area is πr² = π·{R}² = <Ok>{R * R}</Ok>π.</>, pic: <Fig t={0} r={R} h={h} disk /> }] };
    }
    case 'cyl':
    case 'diam': {
      const R = r.int(2, big ? 8 : 5), h = r.int(2, big ? 12 : 9), d = kind === 'diam';
      return { kind, ask: <>{d ? <>The diameter is {2 * R}, the height {h}. </> : null}<Hl>The volume of this cylinder: {QQ}</Hl></>, pic: <Fig t={0} r={R} h={h} dia={d} />,
        ans: { t: 'num', v: cylV(R, h) }, answer: piText(cylV(R, h)),
        steps: [
          ...(d ? [{ text: <>The radius is half the diameter: r = {2 * R} ÷ 2 = {R}.</>, pic: <Fig t={0} r={R} h={h} /> }] : []),
          { text: <>V = πr²h = π·{R}²·{h} = {R * R}π·{h} = <Ok>{cylV(R, h)}</Ok>π.</>, pic: <Fig t={0} r={R} h={h} fill={1} /> },
        ], answerStep: d ? 1 : 0 };
    }
    case 'third':
    case 'cone': {
      let R = 0, h = 0;
      do { R = r.int(2, big ? 9 : 6); h = r.int(2, big ? 12 : 9); } while ((R * R * h) % 3);
      const vc = cylV(R, h), third = kind === 'third';
      return { kind, ask: third ? <>The cylinder holds {vc}π. A cone with the same base and height: <Hl>{QQ}</Hl></> : <><Hl>The volume of this cone: {QQ}</Hl></>,
        pic: <Fig t={1} r={R} h={h} cyl={third} narrow={!third} w={third ? 300 : 200} />,
        ans: { t: 'num', v: coneV(R, h) }, answer: piText(coneV(R, h)),
        steps: [{ text: third ? <>A cone is a third of its cylinder: {vc}π ÷ 3 = <Ok>{coneV(R, h)}</Ok>π.</> : <>V = 1/3πr²h = 1/3·π·{R}²·{h} = {vc}π ÷ 3 = <Ok>{coneV(R, h)}</Ok>π.</>, pic: <Fig t={1} r={R} h={h} /> }] };
    }
    case 'sphere': {
      const R = r.pick(big ? [3, 6, 9] : [3, 6]), dia = big && r.int(0, 1) === 1;
      return { kind, ask: <>{dia ? <>The diameter is {2 * R}. </> : null}<Hl>The volume of this sphere: {QQ}</Hl></>, pic: <Fig t={2} r={R} h={2 * R} dia={dia} w={190} />,
        ans: { t: 'num', v: sphV(R) }, answer: piText(sphV(R)),
        steps: [{ text: <>{dia ? <>r = {2 * R} ÷ 2 = {R}. </> : null}V = 4/3 πr³ = 4/3·π·{R ** 3} = {4 * R ** 3}π ÷ 3 = <Ok>{sphV(R)}</Ok>π.</>, pic: <Fig t={2} r={R} h={2 * R} w={190} /> }] };
    }
    case 'findH': {
      const R = r.int(2, big ? 7 : 5), h = r.int(2, big ? 12 : 9), cone = big && r.int(0, 1) === 1 && (R * R * h) % 3 === 0;
      const V = cone ? coneV(R, h) : cylV(R, h);
      return { kind, ask: <>This {cone ? 'cone' : 'cylinder'} holds {V}π and its radius is {R}. <Hl>What is its height?</Hl></>, pic: <Fig t={cone ? 1 : 0} r={R} h={h} hl="h = ?" />,
        ans: { t: 'num', v: h }, answer: `h = ${h}`,
        steps: [{ text: cone ? <>1/3·π·{R}²·h = {V}π, so {R * R}h = {3 * V} and h = {3 * V} ÷ {R * R} = <Ok>{h}</Ok>.</> : <>π·{R}²·h = {V}π, so {R * R}h = {V} and h = {V} ÷ {R * R} = <Ok>{h}</Ok>.</>, pic: <Fig t={cone ? 1 : 0} r={R} h={h} /> }] };
    }
    case 'compare': {
      for (;;) {
        const a = { r: r.int(2, 4), h: r.int(2, 6) }, b = { r: r.int(2, 5), h: r.pick([3, 6, 9]) }, c = r.int(2, 4);
        const v = [cylV(a.r, a.h), coneV(b.r, b.h), sphV(c)], top = Math.max(...v);
        if (v.filter(x => Math.abs(x - top) < 3).length > 1) continue;
        const win = NAMES[v.indexOf(top)];
        const pic = <span className="inline-flex flex-wrap items-end justify-center gap-2"><span className="inline-flex flex-col items-center"><Fig t={0} r={a.r} h={a.h} w={120} /><b style={{ color: VO_CY }}>Cylinder</b></span><span className="inline-flex flex-col items-center"><Fig t={1} r={b.r} h={b.h} w={110} /><b style={{ color: VO_CO }}>Cone</b></span><span className="inline-flex flex-col items-center"><Fig t={2} r={c} h={2 * c} w={110} /><b style={{ color: VO_SP }}>Sphere</b></span></span>;
        return { kind, ask: <><Hl>Which one holds the most?</Hl></>, pic,
          ans: { t: 'choice', v: win, opts: [...NAMES] }, answer: win,
          steps: [
            { text: <>Work out each one. Cylinder: π · {a.r}² · {a.h} = {piText(v[0])}. Cone: 1/3 · π · {b.r}² · {b.h} = {piText(v[1])}. Sphere: 4/3 · π · {c}³ = {piText(4 * c ** 3, 3)}.</>, pic },
            { text: <>Compare the numbers in front of π: {Math.round(v[0] * 10) / 10}, {Math.round(v[1] * 10) / 10} and {Math.round(v[2] * 10) / 10}. The most: <Ok>{win}</Ok>.</>, pic },
          ], answerStep: 1 };
      }
    }
    case 'cube': {
      const a = r.int(2, big ? 12 : 6);
      return { kind, ask: <>Every edge of this cube is {a}. <Hl>What is its volume?</Hl></>, pic: <Fig3 t={3} a={a} />,
        ans: { t: 'num', v: a ** 3 }, answer: String(a ** 3),
        steps: [{ text: <>A cube is a square lifted up as high as it is wide: V = a · a · a = a³ = {a} · {a} · {a} = <Ok>{a ** 3}</Ok>.</>, pic: <Fig3 t={3} a={a} /> }] };
    }
    case 'pyramid': {
      let a = 0, h = 0;
      do { a = r.pick(big ? [4, 6, 8, 10] : [4, 6]); h = r.int(2, a - 1); } while ((a * a * h) % 3);
      const v = (a * a * h) / 3;
      return { kind, ask: <>A pyramid with a square base, a = {a}, and height h = {h}. <Hl>What is its volume?</Hl></>, pic: <Fig3 t={4} a={a} h={h} />,
        ans: { t: 'num', v }, answer: String(v),
        steps: [{ text: <>3 pyramids fill the box with the same base and height: V = 1/3 · a² · h = 1/3 · {a * a} · {h} = {a * a * h} ÷ 3 = <Ok>{v}</Ok>.</>, pic: <Fig3 t={4} a={a} h={h} /> }] };
    }
    case 'slant': {
      // a/2, h and s: a Pythagorean triple, so s is whole
      const [p, q, s] = r.pick(big ? [[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]] : [[3, 4, 5], [4, 3, 5]] as number[][]);
      const a = 2 * p, h = q;
      return { kind, ask: <>A square pyramid: base a = {a}, height h = {h}. <Hl>How long is the slanted height s, down the middle of a side?</Hl></>, pic: <Fig3 t={4} a={a} h={h} />,
        ans: { t: 'num', v: s }, answer: `s = ${s}`,
        steps: [
          { text: <>From the centre to the middle of a side is a/2 = {p}. The height, that line and s make a right triangle.</>, pic: <Fig3 t={4} a={a} h={h} /> },
          { text: <>s² = h² + (a/2)² = {h * h} + {p * p} = {s * s}, so s is the square root of {s * s}: <Ok>{s}</Ok>.</>, pic: <W><span>s² = {h}² + {p}² = {s * s}</span><span>s = <Rad>{s * s}</Rad> = {s}</span></W> },
        ], answerStep: 1 };
    }
    case 'story': {
      const s = r.int(0, 2);
      if (s === 0) {
        const R = r.int(3, 5), h = r.int(8, 14);
        return { kind, ask: <>A can of soup is a cylinder {2 * R} cm wide and {h} cm tall. <Hl>How much does it hold? {QQ} cm³</Hl></>, pic: <Fig t={0} r={R} h={h} dia />,
          ans: { t: 'num', v: cylV(R, h) }, answer: `${piText(cylV(R, h))} cm³`,
          steps: [{ text: <>r = {2 * R} ÷ 2 = {R}. V = π·{R}²·{h} = <Ok>{cylV(R, h)}</Ok>π cm³, about {Math.round(Math.PI * cylV(R, h))} cm³.</>, pic: <W>{piText(cylV(R, h))} cm³</W> }] };
      }
      if (s === 1) {
        let R = 0, h = 0;
        do { R = r.int(2, 4); h = r.int(6, 12); } while ((R * R * h) % 3);
        return { kind, ask: <>A paper cup is a cone, radius {R} cm, height {h} cm. <Hl>How much water fits? {QQ} cm³</Hl></>, pic: <Fig t={1} r={R} h={h} />,
          ans: { t: 'num', v: coneV(R, h) }, answer: `${piText(coneV(R, h))} cm³`,
          steps: [{ text: <>V = 1/3·π·{R}²·{h} = {cylV(R, h)}π ÷ 3 = <Ok>{coneV(R, h)}</Ok>π cm³.</>, pic: <W>{piText(coneV(R, h))} cm³</W> }] };
      }
      const R = r.pick([3, 6]);
      return { kind, ask: <>A ball has a radius of {R} cm. <Hl>How much air is inside? {QQ} cm³</Hl></>, pic: <Fig t={2} r={R} h={2 * R} w={180} />,
        ans: { t: 'num', v: sphV(R) }, answer: `${piText(sphV(R))} cm³`,
        steps: [{ text: <>V = 4/3·π·{R}³ = {4 * R ** 3}π ÷ 3 = <Ok>{sphV(R)}</Ok>π cm³.</>, pic: <W>{piText(sphV(R))} cm³</W> }] };
    }
  }
}

export const VO_LEVELS: { id: string; label: string; color: string; kinds: VoKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['base', 'cyl', 'third'], lv: 0, what: 'the base, cylinders, a cone as a third' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['cyl', 'diam', 'third', 'cone', 'cube'], lv: 1, what: 'cylinders, cones and cubes, the diameter' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['cone', 'sphere', 'findH', 'compare', 'pyramid'], lv: 2, what: 'spheres, pyramids, the height, which holds the most' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['sphere', 'findH', 'compare', 'story', 'pyramid', 'slant'], lv: 3, what: 'everything, with bigger numbers and stories' },
];
