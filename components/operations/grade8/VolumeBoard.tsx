"use client";

// (it. 950, Julian — mock-up "Volume board", 1466ad8a) Volume of cylinders, cones and spheres, grade 8 (8.G.9). N1 is a
// seed (New Numbers: new shapes every time). Explain to Me goes through four examples (Julian: 3–4, random): 1. the whole
// story — the cylinder (the base, then filled layer by layer), the cone poured into it (a third), the sphere in a cylinder
// 2r high (two thirds); 2. another cylinder; 3. another cone; 4. another sphere; (it. 951) 5. a cube; 6. a square pyramid.
// Five 3D tabs over the shape (a tab picked by hand: the shape to turn, its controls, "How it is built" animated with
// voice), the formulas beside it (under it on a phone held upright), line by line
import { Children, isValidElement, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isTall, useBoardWidth } from '../grade4/boardSize';
import { rngOf } from '../../testing/model/probModel';
import { VO_CO, VO_CY, VO_SP, VolFig, about, coneV, cylV, piText, sphV, type VolT } from './volGeo';
import { setBoardHold } from '../../explorer/boardHold';
import { PYR_BASES, pyrBaseIx, pyrVol, setPyrBaseIx, type PyrBase } from './pyrBases';
import { PyrCarousel } from './PyrCarousel';
import { pauseState, seek } from '../../math/timing';
import { VO_COL, VO_TRI, VolSpin, VolSpinControls, turnStart, type BFrame, type Turn } from './VolSpin';
import { VolBuild } from './volPlay';
import { HINT_STRIP, PageScrollHint } from '../../explorer/PageScrollHint';
import { Rad, radText } from './pyGeo';

// (it. 951) six examples: 1. cylinder → cone → sphere, 2. a cylinder, 3. a cone, 4. a sphere, 5. a cube (a), 6. a square
// pyramid (a even, h below a — Julian: not tall over a small base)
type Ex = { r: number; h: number; a: number };
export const examplesOf = (seed: number): Ex[] => {
  const g = rngOf(Math.max(1, Math.round(seed)) * 7919);
  const a = { r: g.int(2, 4), h: g.int(3, 7), a: 4 };
  let b = { r: g.int(2, 5), h: g.int(2, 8), a: 4 };
  while (b.r === a.r && b.h === a.h) b = { r: g.int(2, 5), h: g.int(2, 8), a: 4 };
  const pa = g.pick([4, 6, 8]);
  return [a, b, { r: g.int(2, 5), h: g.pick([3, 6, 9]), a: 4 }, { r: g.int(2, 5), h: 0, a: 4 }, { r: 0, h: 0, a: g.int(2, 6) }, { r: 0, h: g.int(3, pa - 1), a: pa }];
};
// (it. 953, Julian) the Volume line in a raised 3D box, tinted in the shape's colour, sharp (little blur)
const box3 = (c: string) => ({ borderColor: `color-mix(in srgb, ${c} 45%, #3b4a5c)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 16%, #222c39), color-mix(in srgb, ${c} 8%, #131a23))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.08), 0 4px 0 color-mix(in srgb, ${c} 40%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` });
// (it. 953, Julian: a shape picked, the board 5–6 px under the Explain to Me band and all on the screen, no scrolling)
const NEX = 6;
// (sel: a tab picked by hand — that shape alone, with its formulas)
type St = { ex: number; t: VolT; fill: number; disk: boolean; cyl: boolean; pour: number; f: number; sel?: boolean; one?: boolean };
const TABS: [string, string][] = [['Cylinder', VO_CY], ['Cone', VO_CO], ['Sphere', VO_SP], ['Cube', VO_COL[3][0]], ['Pyramid', VO_COL[4][0]]];

// (Julian, it. 951 — mock-up "Volume: the formulas, clearer", e0a7f748) the lines of an example: what the shape is,
// then each step with its name in front; plain letters (no handwriting); fractions 1 over 3; a dot between the things
// we multiply, with room around them; a long line breaks into two even halves (text-balance), never one word alone
const Fr = ({ a, b }: { a: ReactNode; b: ReactNode }) => <span className="inline-flex flex-col items-center align-middle leading-none text-[0.8em] mx-[0.08em]"><span className="border-b-2 border-current px-[0.2em] pb-[2px]">{a}</span><span className="px-[0.2em] pt-[2px]">{b}</span></span>;
const D = () => <span className="text-[#7dd3fc] font-black">·</span>;
const Q = () => <span className="text-zinc-500">=</span>;
const Ok = ({ children }: { children: ReactNode }) => <span className="text-[#86efac]">{children}</span>;
// (Julian) an equation breaks only at "=": each piece from one "=" to the next stays on one line
const M = ({ children }: { children: ReactNode }) => {
  const parts: ReactNode[][] = [[]];
  Children.toArray(children).forEach(c => { if (isValidElement(c) && c.type === Q && parts[parts.length - 1].length) parts.push([]); parts[parts.length - 1].push(c); });
  return <span className="inline-flex flex-wrap items-center justify-center gap-x-[0.4em] gap-y-1 align-middle">{parts.map((p, i) => <span key={i} className="inline-flex items-center gap-x-[0.4em] whitespace-nowrap">{p}</span>)}</span>;
};
// "112π", "112/3 π" as 112 over 3
const Pi = ({ n, d = 1 }: { n: number; d?: number }) => { const g = gcd(n, d), a = n / g, b = d / g; return b === 1 ? <>{a}π</> : <><Fr a={a} b={b} /> π</>; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
type Line = { k?: string; l: ReactNode; big?: boolean; head?: string; c?: string; kc?: string };
// (Julian) a square root worked out so the child sees where it comes from:
// √32 = √(16 · 2) = √16 · √2 = √(4²) · √2 = 4 · √2, then √2 ≈ 1.414, so 4 · √2 ≈ 4 · 1.414 ≈ 5.66
const AP = () => <span className="text-zinc-500">≈</span>;
function rootLines(n: number, v: string): Line[] {
  let k = 1;
  for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) k = i;
  const m = n / (k * k), val = Math.sqrt(n);
  if (m === 1) return [{ k: 'The root', kc: VO_TRI, l: <M>{v} <Q /> <Rad>{n}</Rad> <Q /> <Rad>{k}²</Rad> <Q /> <Ok>{k}</Ok></M> }];
  if (k === 1) return [{ k: `No square inside ${n}`, kc: VO_TRI, l: <M>{v} <Q /> <Rad>{n}</Rad> <AP /> <Ok>{val.toFixed(2)}</Ok></M> }];
  const sm = Math.sqrt(m);
  return [
    // (it. 953, Julian: each on ONE line where there is room) the chain in two shorter lines: split the number, then pull
    // the square out
    { k: `${n} = ${k * k} · ${m}`, kc: VO_TRI, l: <M>{v} <Q /> <Rad>{n}</Rad> <Q /> <Rad>{k * k} · {m}</Rad> <Q /> <Rad>{k * k}</Rad> <D /> <Rad>{m}</Rad></M> },
    { k: `√${k * k} = √(${k}²) = ${k}`, kc: VO_TRI, l: <M>{v} <Q /> <Rad>{k}²</Rad> <D /> <Rad>{m}</Rad> <Q /> {k} <D /> <Rad>{m}</Rad></M> },
    { k: `√${m} ≈ ${sm.toFixed(3)}`, kc: VO_TRI, l: <M>{v} <Q /> {k} <D /> <Rad>{m}</Rad> <AP /> {k} <D /> {sm.toFixed(3)} <AP /> <Ok>{val.toFixed(2)}</Ok></M> },
  ];
}
function linesOf(ex: number, { r, h, a }: Ex, withPy = false, t: VolT = 0, pb: PyrBase = PYR_BASES[0]): Line[] {
  if (ex >= 4) {
    const cube = ex === 4, vol = (a * a * h) / 3;
    const L: Line[] = cube ? [
      { head: 'Cube', c: VO_COL[3][0], l: 'six equal squares, all edges the same' },
      { k: 'A square lifted up', l: <M>base a² <D /> height a</M> },
      { k: 'Volume', l: <M>V <Q /> a <D /> a <D /> a <Q /> a³</M>, big: true },
      { k: 'So', l: <M>V <Q /> {a}³ <Q /> {a} <D /> {a} <D /> {a} <Q /> <Ok>{a ** 3}</Ok></M> },
    ] : pb.id === 'square' ? [
      { head: 'Pyramid', c: VO_COL[4][0], l: 'a square base, shrinking to a point at the top' },
      { k: 'Same base and height', l: <M><Fr a={1} b={3} /> of the box ({a * a} <D /> {h} <Q /> {a * a * h})</M> },
      { k: 'Volume', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> box <Q /> <Fr a={1} b={3} /> <D /> a² <D /> h</M>, big: true },
      { k: 'So', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {a * a} <D /> {h} <Q /> <Ok>{Number.isInteger(vol) ? vol : <Fr a={a * a * h} b={3} />}</Ok>{Number.isInteger(vol) ? null : <> <AP /> {vol.toFixed(1)}</>}</M> },
    ] : [
      // (it. 964) any other base: B first, then V = 1/3 · B · h
      { head: `${pb.name} pyramid`, c: VO_COL[4][0], l: `base: ${pb.say(a).split(':')[0].replace(/^an? /, '')}` },
      { k: 'Base area', l: <M>B <Q /> {pb.rule} <Q /> {pb.how(a)} <Q /> {pb.area(a)}</M> },
      { k: 'Volume', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> B <D /> h</M>, big: true },
      { k: 'So', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {pb.area(a)} <D /> {h} <Q /> <Ok>{pyrVol(pb, a, h)}</Ok></M> },
    ];
    if (!withPy || (!cube && pb.id !== 'square')) return L;
    if (cube) {
      const d2 = 2 * a * a, D2 = 3 * a * a;
      return [...L, { k: 'Bottom diagonal', kc: VO_TRI, l: <M>d² <Q /> a² + a² <Q /> {a * a} + {a * a} <Q /> {d2}</M> }, ...rootLines(d2, 'd'),
        { k: 'Long diagonal', kc: VO_TRI, l: <M>D² <Q /> a² + d² <Q /> {a * a} + {d2} <Q /> {D2}</M> }, ...rootLines(D2, 'D')];
    }
    const s2 = h * h + (a / 2) ** 2;
    return [...L, { k: 'Pythagoras', kc: VO_TRI, l: <M>s² <Q /> h² + (a/2)² <Q /> {h * h} + {(a / 2) ** 2} <Q /> {s2}</M> }, ...rootLines(s2, 's')];
  }
  const vc = cylV(r, h);
  const cyl: Line[] = [
    { head: 'Cylinder', c: VO_CY, l: 'two equal circles, straight sides' },
    { k: 'Base area', l: <M>B <Q /> π <D /> r² <Q /> π <D /> {r}² <Q /> {r * r}π <span className="text-zinc-500">≈</span> {about(Math.PI * r * r)}</M> },
    { k: 'Volume', l: <M>V <Q /> base area <D /> height <Q /> π <D /> r² <D /> h</M>, big: true },
    { k: 'So', l: <M>V <Q /> {r * r}π <D /> {h} <Q /> <Ok>{vc}π</Ok> <span className="text-zinc-500">≈</span> {about(Math.PI * vc)}</M> },
  ];
  const cone: Line[] = [
    { head: 'Cone', c: VO_CO, l: 'a circle at the bottom, a point on top' },
    { k: 'Same base and height', l: <M><Fr a={1} b={3} /> of the cylinder ({vc}π)</M> },
    { k: 'Volume', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> cylinder <Q /> <Fr a={1} b={3} /> <D /> π <D /> r² <D /> h</M>, big: true },
    { k: 'So', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {vc}π <Q /> <Ok><Pi n={vc} d={3} /></Ok> <span className="text-zinc-500">≈</span> {about(Math.PI * coneV(r, h))}</M> },
  ];
  const sph: Line[] = [
    { head: 'Sphere', c: VO_SP, l: `a ball: every point r = ${r} from the centre` },
    { k: 'In a cylinder 2r high', l: <M><Fr a={2} b={3} /> of it ({2 * r ** 3}π)</M> },
    { k: 'Volume', l: <M>V <Q /> <Fr a={2} b={3} /> <D /> π <D /> r² <D /> 2r <Q /> <Fr a={4} b={3} /> <D /> π <D /> r³</M>, big: true },
    { k: 'So', l: <M>V <Q /> <Fr a={4} b={3} /> <D /> π <D /> {r}³ <Q /> <Ok><Pi n={4 * r ** 3} d={3} /></Ok> <span className="text-zinc-500">≈</span> {about(Math.PI * sphV(r))}</M> },
  ];
  const L = ex === 0 ? [...cyl, ...cone, ...sph] : ex === 1 ? cyl : ex === 2 ? cone : sph;
  if (!withPy) return L;
  // (Julian) Pythagoras for D, the line from the top of h to the end of r: h, r and D make a right triangle
  const hh = t === 2 ? r : h, sq = hh * hh + r * r;
  return [...L, { k: 'Pythagoras', kc: VO_TRI, l: <M>D² <Q /> h² + r² <Q /> {hh}² + {r}² <Q /> {hh * hh} + {r * r} <Q /> {sq}</M> }, ...rootLines(sq, 'D')];
}

// (it. 959, Julian) the shape picked last: the board is made again for Explain to Me, New Numbers, Stop and « » — it
// stays on that shape (it used to go back to the cylinder every time)
let lastTab: VolT = 0;
// (it. 960, Julian) the board keeps its size while explaining: the picture's height and the card's height seen at rest
// (at this width) are kept for the explanation; `seen`: a board was shown before (New Numbers / Stop make it again —
// the shape then comes in with one of its ways); `fromRun`: the last one was explaining (the tabs come back)
const mem = { w: 0, fig: 0, card: 0, numW: 0, num: 0 };
let seen = false, fromRun = false;
// (it. 953) never the same way twice in a row — kept across the board being made again
const lastFig = { tab: [-1, -1, -1, -1, -1], prev: -1 };
const lastLine = { tab: [-1, -1, -1, -1, -1], prev: -1 };
const tabState = (t: VolT): St => ({ ex: t === 3 ? 4 : t === 4 ? 5 : 0, t, fill: 0, disk: false, cyl: t === 2, pour: 0, f: 99, sel: true });

export default function VolumeBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const exs = useMemo(() => examplesOf(numberValue(num1)), [num1]);
  const tall = isTall(availableWidth, availableHeight);
  // (a phone held sideways: the board narrow beside the buttons — a smaller shape, small words)
  const low = !tall && (availableWidth ?? 640) < 520;
  const w0 = useBoardWidth(tall ? 340 : 720, tall ? 420 : 380, availableWidth, availableHeight);
  // (a phone held sideways: all the width there is beside the buttons — the page may scroll down a little)
  // (Julian, it. 951: the board 40% bigger on desktop and tablet, the phone as it is) a wide screen / a tablet held
  // upright: all the width there is (up to 1500px on desktop); a phone: as before
  const phone = tall && (availableWidth ?? 0) < 420;
  // (it. 972) the card's reach to the screen's edges on a phone (see below)
  const [reach, setReach] = useState<[number, number]>([0, 0]);
  const w = low ? Math.max(w0, (availableWidth ?? 640) - 16) : !tall ? Math.max(w0, Math.min(1500, (availableWidth ?? 1000) - 16)) : phone ? w0 : Math.max(w0, (availableWidth ?? 480) - 16);
  // (it. 951, Julian) a tab picked by hand: the shape in real 3D, to grab and turn
  const [turn, setTurn] = useState<Turn>(() => turnStart(lastTab));
  // (it. 951) "How it is built": the frame being drawn (null: the shape itself)
  const [frame, setFrame] = useState<BFrame | null>(null);
  const [S, setS] = useState<St>(() => tabState(lastTab));
  // (it. 964) the pyramid's base (kept when the board is made again)
  const [pbIx, setPbIx] = useState(pyrBaseIx);
  const pb = PYR_BASES[pbIx];
  const numRef = useRef<HTMLDivElement>(null);
  const set = (p: Partial<St>) => setS(s => ({ ...s, ...p }));

  // (it. 962, Julian) Explain to Me: each line drawn (from its top / its centre outwards) right after the voice names it
  const [reveal, setReveal] = useState<Record<string, number>>({});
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
    // a sentence that names a line: said, then (once the voice is under way) the line drawn
    // (the drawing starts LEAD ms after the sentence starts — its words name the line first —, not after it ends)
    const LEAD = 1000;
    const drawSoon = (keys: string[], then?: () => void) => {
      pausableTimeout(() => { void (async () => { for (const k of keys) { if (!alive) return; await drawIn(k); } then?.(); })(); }, seek.active ? 0 : LEAD);
    };
    const name = (text: string, ...keys: string[]) => say(text, false, () => drawSoon(keys));
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      // (it. 959, Julian) Explain to Me explains the shape that is on the board — the numbers it shows — and only it
      const t = lastTab, base = tabState(t), e0 = exs[base.ex];
      const off = { fill: 0, disk: false, cyl: false, pour: 0, sel: false, one: true };
      const go = (p: Partial<St>) => setS({ ...base, ...off, f: 0, ...p });
      if (t === 0) {
        const { r: R, h: Hh } = e0, v = cylV(R, Hh);
        go({});
        await say('This is a cylinder, like a can. Volume tells how much it can hold.');
        if (!alive || !(await wait(900))) return;
        await name(`Its height is h = ${Hh}: from the bottom circle up to the top one.`, 'h');
        if (!alive || !(await wait(900))) return;
        await name(`Its radius is r = ${R}: from the centre of the circle out to its edge.`, 'r');
        if (!alive || !(await wait(1100))) return;
        await say(`Start with the circle at the bottom. Its area is π · r · r = ${R * R}π, about ${about(Math.PI * R * R)}.`, false, () => set({ disk: true, f: 1 }));
        if (!alive || !(await wait(1500))) return;
        await say(`Now stack that circle up, ${Hh} layers high. Volume = base area · height = ${piText(v)}, about ${about(Math.PI * v)}.`, false, () => set({ disk: false, fill: 1, f: 3 }));
        if (!alive || !(await wait(1600))) return;
        await say('Done! A cylinder holds base area · height: π · r · r · h.', true);
      } else if (t === 1) {
        const { r: R, h: Hh } = e0, v = cylV(R, Hh);
        go({});
        await say('This is a cone, like an ice-cream cone. How much water fits in it?');
        if (!alive || !(await wait(900))) return;
        await name(`Its height is h = ${Hh}: from the point at the top straight down to the base.`, 'h');
        if (!alive || !(await wait(900))) return;
        await name(`Its radius is r = ${R}: from the centre of the base out to its edge.`, 'r');
        if (!alive || !(await wait(1100))) return;
        await say(`Next to it, a cylinder with the same circle and the same height. It holds ${piText(v)}.`, false, () => { set({ cyl: true, f: 1 }); drawSoon(['ch', 'cr']); });
        if (!alive || !(await wait(900))) return;
        await say('Pour one full cone into the cylinder… it fills only one third of it.', false, () => set({ cyl: true, pour: -70, fill: 1 / 3, f: 1 }));
        if (!alive || !(await wait(1600))) return;
        await say(`It takes 3 cones to fill the cylinder. So a cone holds 1/3 of the cylinder: ${piText(v, 3)}, about ${about(Math.PI * coneV(R, Hh))}.`, false, () => set({ cyl: true, pour: 0, fill: 1, f: 3 }));
        if (!alive || !(await wait(1600))) return;
        await say('Done! A cone holds 1/3 of the cylinder with the same base and height: 1/3 · π · r · r · h.', true);
      } else if (t === 2) {
        const R = e0.r;
        go({});
        await say('This is a sphere, a ball.');
        if (!alive || !(await wait(900))) return;
        await name(`Every point on it is the same distance from the centre: the radius, r = ${R}.`, 'r');
        if (!alive || !(await wait(1100))) return;
        await say(`It fits exactly in a cylinder ${2 * R} high, that is 2r.`, false, () => { set({ cyl: true, f: 1 }); drawSoon(['h']); });
        if (!alive || !(await wait(900))) return;
        await say('The ball fills 2/3 of that cylinder. That gives V = 4/3 · π · r³.', false, () => set({ cyl: true, f: 2 }));
        if (!alive || !(await wait(1500))) return;
        await say(`r³ = ${R} · ${R} · ${R} = ${R ** 3}. Then 4/3 · ${R ** 3} · π = ${piText(4 * R ** 3, 3)}, about ${about(Math.PI * sphV(R))}.`, false, () => set({ cyl: true, f: 3 }));
        if (!alive || !(await wait(1800))) return;
        await say('Done! A sphere holds 4/3 · π · r³.', true);
      } else if (t === 3) {
        const q = e0.a;
        go({});
        await say('This is a cube: six equal squares.', false, () => set({ f: 0 }));
        if (!alive || !(await wait(900))) return;
        await say(`Every edge is the same: a = ${q}. It is a square lifted up as high as it is wide.`, false, () => drawSoon(['a'], () => set({ f: 1 })));
        if (!alive || !(await wait(1500))) return;
        await say(`So V = a · a · a = a³ = ${q} · ${q} · ${q} = ${q ** 3}.`, false, () => set({ f: 3 }));
        if (!alive || !(await wait(1800))) return;
        await say('Done! A cube holds a · a · a = a³.', true);
      } else if (pb.id !== 'square') {
        // (it. 964) a pyramid on another base: B first, then 1/3 · B · h
        const A0 = e0.a, H0 = e0.h, BA = pb.area(A0);
        go({});
        await say(`This is a pyramid with a ${pb.name.toLowerCase()} base.`);
        if (!alive || !(await wait(900))) return;
        await say(`Its base is ${pb.say(A0)}. Its area: B = ${pb.rule} = ${pb.how(A0)} = ${BA}.`, false, () => drawSoon(['a'], () => set({ f: 1 })));
        if (!alive || !(await wait(900))) return;
        await name(`Its height is h = ${H0}: from the top straight down to the middle of the base.`, 'h');
        if (!alive || !(await wait(1100))) return;
        await say('Three pyramids like it fill the prism with the same base and height. So V = 1/3 · B · h.', false, () => set({ f: 2 }));
        if (!alive || !(await wait(1500))) return;
        await say(`V = 1/3 · ${BA} · ${H0} = ${pyrVol(pb, A0, H0)}.`, false, () => set({ f: 3 }));
        if (!alive || !(await wait(1800))) return;
        await say('Done! Every pyramid holds 1/3 of its prism: 1/3 · B · h.', true);
      } else {
        const p5 = e0, vv = (p5.a * p5.a * p5.h) / 3;
        go({});
        await say('This is a pyramid with a square base.');
        if (!alive || !(await wait(900))) return;
        await name(`Each side of the base is a = ${p5.a}.`, 'a');
        if (!alive || !(await wait(900))) return;
        await name(`Its height is h = ${p5.h}: from the top straight down to the middle of the base.`, 'h');
        if (!alive || !(await wait(1100))) return;
        await say('Three pyramids like it fill the box with the same base and height.', false, () => set({ f: 1 }));
        if (!alive || !(await wait(1500))) return;
        await say(`So V = 1/3 · a² · h = 1/3 · ${p5.a * p5.a} · ${p5.h} = ${Number.isInteger(vv) ? vv : `${p5.a * p5.a * p5.h}/3, about ${about(vv)}`}.`, false, () => set({ f: 3 }));
        if (!alive || !(await wait(1800))) return;
        await say('Done! A pyramid holds 1/3 of the box: 1/3 · a² · h.', true);
      }
      setBoardHold(true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const e = exs[S.ex], r = e.r, h = S.t === 2 ? 2 * e.r : e.h;
  // (Julian) as big as it fits: the shape's box from the board's width (and, sideways, the screen's height)
  const avH = availableHeight ?? 800;
  // (a phone held upright, a shape picked by hand: as big as the width allows — the page may scroll a little; while
  // explaining, it keeps to the screen's height, for the balloon under it)
  // (the picture's most on a computer, a shape picked: what the scrolling area leaves once the rest of the board is counted —
  // measured, so it fits whatever the screen)
  const rootRef = useRef<HTMLDivElement>(null);
  const [figMax, setFigMax] = useState(9999);
  const figH0 = Math.round(tall && !phone ? Math.min(600, w * 0.95) : tall ? (S.sel && !run ? Math.min(330, (w + reach[0] + reach[1]) * 0.85) : Math.max(160, Math.min(320, w * 0.9, avH - 380))) : low ? (S.sel && !run ? 210 : Math.max(150, Math.min(230, avH - 70))) : Math.max(S.sel && !run ? 180 : 260, Math.min(806, w * 0.64, S.sel && !run ? figMax : 9999))); // (it. 953, Julian: the shape 30% bigger on a computer — was 620 / 0.48)
  const figH = run && mem.w === w && mem.fig ? mem.fig : figH0;
  // (it. 960) the layout of the board at rest, kept while explaining
  const lay = (S.sel && !run) || !!run;
  useLayoutEffect(() => {
    const el = rootRef.current, sc = el?.closest('.steps-scroll') as HTMLElement | null;
    if (!el || !sc || !S.sel || run || tall || low) { if (figMax !== 9999) setFigMax(9999); return; }
    // (the rest of the board = all but the row of the picture and the formulas — the taller of the two sets that row)
    const row = (numRef.current?.parentElement as HTMLElement | null)?.offsetHeight ?? figH;
    const rest = el.offsetHeight - row, room = Math.floor(sc.clientHeight - rest - 16);
    if (Math.abs(room - figMax) > 3 && room > 180) setFigMax(room);
  }, [S.sel, run, tall, low, figH, figMax, w, avH, S.t]);
  const L = S.sel ? linesOf(S.t >= 3 ? S.ex : S.t + 1, e, true, S.t, pb) : linesOf(S.one && S.t < 3 ? S.t + 1 : S.ex, e, false, S.t, pb);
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
  const pick = (t: VolT) => {
    if (run) return;
    lastTab = t;
    setFrame(null); setS(tabState(t));
    animateIn(t);
  };
  // the shape comes in one of its ways (a tab picked, or the board made again by New Numbers / Stop)
  const animateIn = (t: VolT) => {
    const v = pickFresh(lastFig, t, 6), st = turnStart(t), lv = pickFresh(lastLine, t) as 0 | 1 | 2;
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
      if (wasSeen) animateIn(lastTab);
    }
    seen = true;
    if (!run) fromRun = false;
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); setBoardHold(false); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // (it. 960) a tab while explaining: gone to its side (narrowed to nothing, faded), the picked one left in the middle
  const TAB_T = 'transform 1100ms cubic-bezier(.2,.8,.2,1), box-shadow 1100ms, background 1100ms, color 1100ms, border-color 1100ms, border-radius 1100ms, max-width 1200ms cubic-bezier(.45,0,.25,1), padding 1200ms cubic-bezier(.45,0,.25,1), margin 1200ms cubic-bezier(.45,0,.25,1), border-width 1200ms, opacity 900ms ease';
  const tabGo = (i: number, on: boolean): CSSProperties => (gone && !on
    ? { transition: TAB_T, maxWidth: 0, paddingLeft: 0, paddingRight: 0, borderWidth: 0, marginLeft: '-0.375rem', opacity: 0, overflow: 'hidden', transform: `translateX(${i < S.t ? -60 : 60}px) rotateY(${i < S.t ? 60 : -60}deg)`, pointerEvents: 'none' }
    : { transition: TAB_T, maxWidth: '14rem' });
  // (it. 964, Julian) while a build needs room (the pyramid's sides lying flat, the pieces taken out of the box): the
  // formulas slide out to the right, the picture moves to the middle of the board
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
  const cardRef = useRef<HTMLDivElement>(null);
  // (it. 980, Julian) a phone held upright: Pyramid wraps under the other tabs — the rows as close as the tabs are side by
  // side, and Pyramid moves down a little (animated) only while the picked tab's "Ex. n of 6" would sit over it (Cone,
  // Sphere); for Cylinder / Cube it stays up, closer
  const tabsRef = useRef<HTMLDivElement>(null);
  const [pyrDown, setPyrDown] = useState(false);
  const [row2, setRow2] = useState<number[]>([4]);
  useLayoutEffect(() => {
    // (it. 982 fix) the whole wrapped row moves down — not only Pyramid: on a narrower phone Cube wraps too
    const box = tabsRef.current; if (!phone || !box) { setPyrDown(false); return; }
    const cur = box.querySelector<HTMLElement>(`[data-vo-tab="${S.t}"]`); if (!cur) { setPyrDown(false); return; }
    const c = cur.getBoundingClientRect(), mid = (c.left + c.right) / 2, half = 30; // the label's half width
    const row2 = [...box.querySelectorAll<HTMLElement>('[data-vo-tab]')].filter(el => el.getBoundingClientRect().top - parseFloat(el.style.marginTop || '0') > c.top + 4);
    setRow2(row2.map(el => Number(el.dataset.voTab)));
    setPyrDown(row2.some(el => { const p = el.getBoundingClientRect(); return mid + half > p.left - 2 && mid - half < p.right + 2; }));
  }, [phone, S.t, w, reach]);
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
  useLayoutEffect(() => { if (S.sel && !run && cardRef.current) { mem.w = w; mem.fig = figH; mem.card = cardRef.current.offsetHeight; } });
  // (the formulas' room keeps the height of the longest shape seen at this width: nothing under it jumps)
  // (it. 960: kept across the board being made again at the same width — Stop / New Numbers don't shrink it)
  const [numMin, setNumMin] = useState(() => (mem.numW === w ? mem.num : 0));
  const numW = useRef(w);
  useEffect(() => { if (numW.current !== w) { numW.current = w; setNumMin(0); mem.num = 0; } }, [w]);
  useLayoutEffect(() => { const hh = numRef.current?.scrollHeight ?? 0; if (S.sel && !run && hh > numMin) { setNumMin(hh); mem.numW = w; mem.num = hh; } }, [S.t, S.ex, S.sel, run, numMin, w, enter.n]);
  const phoneSel = phone && !!S.sel && !run;
  const ctrls = <div className="mt-3 flex flex-col gap-3"><VolSpinControls turn={turn} onTurn={setTurn} small={tall || low} wide={!tall && !low} start={turnStart(S.t)} /><VolBuild key={`${S.t}-${r}-${h}-${e.a}-${pbIx}`} t={S.t} r={r} h={h} a={e.a} onFrame={setFrame} small={tall || low} pb={S.t === 4 ? pb : undefined} turn={turn} /></div>;
  // (it. 953, Julian) the lines come together, as one block, like a carousel; only the last two a little later
  // (a soft start, gathering pace, then settling — 1.5 s)
  const lineDelay = (i: number) => (i < L.length - 2 ? 0.2 : i === L.length - 2 ? 0.7 : 1.15).toFixed(2);
  const line = (x: (typeof L)[number], i: number) => (
              <span key={`${S.ex}-${i}-${enter.n}`} className={`text-balance max-w-full transition-all duration-500 ${x.head ? 'mt-1 first:mt-0' : ''} ${x.big ? `${tall ? 'self-center' : 'self-start'} my-1 rounded-[14px] border ${low ? 'px-3 py-1' : phone ? 'px-4 py-1.5' : 'px-6 py-2.5'} ${low ? 'text-[0.8rem]' : tall ? (!phone ? 'text-[1.25rem]' : 'text-[0.95rem]') : w < 1000 ? 'text-[1rem]' : w < 1150 ? 'text-[1.15rem]' : 'text-[1.3rem]'} font-bold text-white` : ''}`}
                style={{ opacity: i <= S.f ? 1 : 0, transform: i <= S.f ? 'none' : 'translateY(6px) perspective(500px) rotateX(-40deg)', ...(x.big ? box3(TABS[S.t][1]) : {}), ...(S.sel && !run && enter.n ? { animation: `${['voLineIn', 'voLineInL', 'voLineInT'][enter.lv]} 1.4s ${lineDelay(i)}s cubic-bezier(.5,.05,.3,1) both, ${enter.lv === 2 ? 'voLineSide' : 'voLineUp'} 1.4s ${lineDelay(i)}s cubic-bezier(.55,0,.35,1) both` } : {}) }}>
                {x.head ? <><span className="font-black" style={{ color: x.c }}>{x.head}:</span> <span className="text-zinc-400">{x.l}</span></>
                  : <>{x.k && <span className="font-extrabold mr-[0.4em] text-[0.9em] whitespace-nowrap" style={{ color: x.kc ?? '#bae6fd' }}>{radText(x.k)}:</span>}{x.l}</>}
              </span>
  );
  return (
    <div ref={rootRef} data-say-left className={`flex flex-col items-center gap-2 ${phone ? 'pt-3' : 'pt-4'} ${lay ? 'desk:pt-[26px] desk:pb-3' : 'desk:pt-[52px]'} ${lay ? 'pb-4' : 'pb-28'}`} style={{ width: w }}>
      {phone && <PageScrollHint />}
      <div ref={cardRef} style={{ minHeight: run && mem.w === w && mem.card ? mem.card : undefined, ...(reach[0] || reach[1] ? { marginLeft: -reach[0], marginRight: -reach[1], width: 'auto', alignSelf: 'stretch' } : {}) }} data-vo-board data-tour-avoid className={`${reach[0] || reach[1] ? '' : 'w-full'} rounded-[1.3rem] border border-[#5a2a36] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] shadow-[0_3px_0_#9b3a4c,0_6px_0_#843042,0_9px_0_#6c2637,0_12px_0_#541d2b,0_15px_0_#3d1520,0_30px_48px_rgba(0,0,0,0.55)] ${low ? 'p-2' : 'p-3'}`}>
        <div ref={tabsRef} className={`flex flex-wrap items-center justify-center gap-1.5 ${phone ? 'gap-y-1.5' : 'gap-y-5'} mb-2 pb-4`} style={{ perspective: 600 }}>
          {TABS.map(([t, c], i) => {
            const on = S.t === i;
            return <button key={t} type="button" data-vo-tab={i} onClick={() => pick(i as VolT)} disabled={!!run} aria-pressed={on} className={`relative ${run ? '' : 'cursor-pointer hover:text-white'} rounded-[0.6rem] border px-2.5 py-1 font-black uppercase tracking-[0.1em] transition-[transform,box-shadow,background,color,border-color,border-radius] duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)] ${low ? 'text-[0.6rem]' : tall ? 'text-[0.7rem]' : w > 1000 ? 'text-[0.85rem] px-4 py-1.5' : 'text-[0.75rem] px-3 py-1'} ${on ? 'text-white' : 'text-slate-400 border-slate-700'}`}
              style={{ ...(row2.includes(i) && phone ? { marginTop: pyrDown ? 14 : 0, transition: 'margin-top .6s cubic-bezier(.3,.7,.3,1), transform 1.1s cubic-bezier(.2,.8,.2,1), box-shadow 1.1s, background 1.1s, color 1.1s, border-color 1.1s, border-radius 1.1s' } : {}), ...(on ? { borderColor: c, borderRadius: '1.1rem', transform: 'translateY(-3px) rotateX(0deg) scale(1.04)', animation: 'voTabArc 1.2s cubic-bezier(.3,.7,.3,1) both', background: `linear-gradient(180deg, color-mix(in srgb, ${c} 42%, #1b2330), color-mix(in srgb, ${c} 22%, #141a22))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.12), 0 4px 0 color-mix(in srgb, ${c} 55%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` } : { transform: 'rotateX(28deg)', background: 'linear-gradient(180deg,#273241,#161d27)', boxShadow: '0 4px 0 #0a0e13, 0 6px 3px rgba(0,0,0,.4)' }), ...tabGo(i, on) }}>{t}{on && (
              // (it. 953, Julian) which Explain to Me example this is, right under the picked tab — a child of the tab, so it
              // comes exactly as the tab comes (the same arc, the same moment) — no fade of its own: it is there with the tab from the start
              <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-full mt-[7px] -translate-x-1/2 whitespace-nowrap font-black normal-case tracking-[0.06em] ${low || phone ? 'text-[0.55rem]' : 'text-[0.62rem]'}`}
                style={{ color: `color-mix(in srgb, ${c} 75%, white)` }}>{low || phone ? 'Ex.' : 'Example'} {S.ex + 1} of {NEX}</span>
            )}</button>;
          })}
        </div>
        {/* (it. 964, Julian) the pyramid's base, on a carousel (only with the Pyramid tab picked, not while explaining) */}
        {S.t === 4 && S.sel && !run && <PyrCarousel ix={pbIx} small={tall || low} onPick={i => { if (i === pbIx) return; setPyrBaseIx(i); setPbIx(i); setFrame(null); animateIn(4); }} />}
        <div ref={gridRef} style={{ overflowX: 'clip' }} className={`grid items-center gap-3 ${tall || (low && lay) || (!low && w < 800 && lay) ? 'grid-cols-1' : low ? 'grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]' : 'grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]'}`}>
          <div ref={figColRef} className="min-w-0 mx-auto w-full flex flex-col items-center gap-2" style={{ maxWidth: tall ? w + reach[0] + reach[1] : low ? 300 : 990, position: 'relative', zIndex: 2, transform: wideT, transition: 'transform 1s cubic-bezier(.45,0,.25,1)' }}>
          <div key={S.sel && !run ? `fig-${enter.n}` : 'fig'} className="w-full" style={{ height: figH, animation: S.sel && !run && enter.n && (enter.v === 1 || enter.v === 2) ? `${enter.v === 1 ? 'voFigRise' : 'voFigFlip'} 1.3s cubic-bezier(.45,0,.25,1) both` : undefined }}>
            {S.sel && !run ? <VolSpin t={S.t} r={r} h={h} a={e.a} px={figH} turn={turn} onTurn={setTurn} frame={frame} pb={pb} />
              : S.t >= 3 ? <VolSpin t={S.t} r={r} h={h} a={e.a} px={figH} turn={turnStart(S.t)} still show={reveal} pb={pb} />
              : <VolFig t={S.t} r={r} h={h} id="vob" fill={S.fill} disk={S.disk} cyl={S.cyl} pour={S.pour} narrow={tall || low} px={Math.round(figH * 0.85)} fit show={reveal} />}
          </div>
          {/* (it. 953, Julian) a phone: right under the picture its description, then the turning controls, the build and
              the voice — the picture first; the formulas below, to scroll to */}
          {phoneSel && L[0] && <div className="w-full flex flex-col items-center text-center text-[0.84rem] font-semibold text-zinc-200 px-2" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{line(L[0], 0)}</div>}
          {phoneSel && <div className="w-full" style={{ marginTop: -10 }}>{ctrls}</div>}
          </div>
          <div ref={numRef} data-vo-num aria-live="polite" className={`px-2 flex flex-col gap-1.5 font-semibold text-zinc-200 min-h-[6rem] tabular-nums ${tall || (!low && w < 800 && S.sel && !run) ? `items-center text-center ${!phone ? 'text-[1.12rem]' : 'text-[0.84rem]'}` : low ? (S.sel && !run ? 'items-center text-center text-[0.78rem] gap-1' : 'text-[0.66rem] gap-1') : w < 1000 ? 'text-[0.95rem] gap-2' : w < 1150 ? `text-[1rem] ${avH < 760 ? 'gap-1' : 'gap-2'}` : `text-[1.1rem] ${avH < 760 ? 'gap-1' : 'gap-2.5'}`}`} style={{ ...wideNum, fontFamily: 'Inter, system-ui, sans-serif', ...(S.sel && !run && numMin && (tall || low || w < 800) ? { minHeight: numMin, justifyContent: 'flex-start' } : {}), ...(S.sel && !run ? { clipPath: ['inset(-60px 0 -60px -2000px)', 'inset(-60px -2000px -60px 0)', 'inset(0 -2000px -60px -2000px)'][enter.lv] } : {}) }}>
            {L.map((x, i) => (phoneSel && i === 0 ? null : line(x, i)))}
          </div>
        </div>
        {S.sel && !run && !phoneSel && ctrls}
      </div>
    </div>
  );
}
