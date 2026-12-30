"use client";

// (refactor step E1, moved from VolumeBoard.tsx as it was) Volume and Areas of solids, Explain to Me: what is said, shape by shape, and what the board does at
// each word (wordCues): a line drawn, a triangle taken out to its Pythagoras line, a worked line shown
import type { Dispatch, SetStateAction, RefObject } from 'react';
import { explainGate, explainSay, explainWhenShown, pausableTimeout } from '../../math/shared';
import { cylV, piText, pn, type VolT } from './volGeo';
import { setBoardHold } from '../../explorer/boardHold';
import { pyrRad, pyrSide, type PyrBase } from './pyrBases';
import { pauseState, seek, waiter } from '../../math/timing';
import { glidePage, roomUnder, OUT_MS, type TriSpec } from './TriFly';
import { runCues, type Cue } from '../../explorer/wordCues';
import { stuckBottom } from '../../explorer/stickFig';
import { areaStory } from './areaStory';
import { type Ex } from './volExamples';
import { lowest, piExact, piVal, type Line } from './volWords';
import { whole, fm, pyrLens, isMany, baseRows, frSums, frLegs, frPyr, ex2, topNums, linesOf } from './volLines';
import { areaLinesOf } from './areaWork';
import { type St, tabState } from './volState';

export type VolStory = {
  run: boolean;
  setReveal: Dispatch<SetStateAction<Record<string, number>>>;
  cardRef: RefObject<HTMLDivElement | null>;
  onStatus: (text: string) => void;
  numRef: RefObject<HTMLDivElement | null>;
  area: boolean;
  picked: () => VolT;
  exs: Ex[];
  setS: Dispatch<SetStateAction<St>>;
  set: (p: Partial<St>) => void;
  setTris: Dispatch<SetStateAction<Record<string, boolean>>>;
  flyTo: (spec: TriSpec, hold: Promise<unknown>, stay?: boolean, lift?: (() => void) | undefined) => Promise<void>;
  pb: PyrBase;
  onDone: () => void;
};

export function explainVolume({ run, setReveal, cardRef, onStatus, numRef, area, picked, exs, setS, set, setTris, flyTo, pb, onDone }: VolStory) {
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
  const wait = waiter(() => alive);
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
    const t = picked(), base = tabState(t, area), e0 = exs[base.ex];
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
      if (nm !== 'g') {
        // (it. 1200, Julian) the side's own slope too, always: the slant g, over R − r
        const g2 = Hh * Hh + (P - q) ** 2;
        if (!(await next())) return;
        if (!(await slantPart())) return;
        if (!(await triSay(LL, 'g', `Take it out. Pythagoras: g squared = h squared + (R − r) squared = ${Hh * Hh} + ${(P - q) ** 2} = ${g2}. So g is ${rootSay(g2)}.`))) return;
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
      if (F.py === 'D' || F.py === 'o') {
        // (it. 1200, Julian) the slanted height s too, always: from the middle of a side on top to the middle of the one below, square to both
        const d2 = (1 - F.k) ** 2 * F.r2, s2 = Hh * Hh + d2;
        if (!(await next())) return;
        if (!(await trap())) return;
        if (!(await triSay(LL, 's', `Take it out. Pythagoras: s squared = h squared + (r − r′) squared = ${Hh * Hh} + ${fm(d2)} = ${fm(s2)}. So s is ${rootSay(s2, ex2(s2))}.`))) return;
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
}
