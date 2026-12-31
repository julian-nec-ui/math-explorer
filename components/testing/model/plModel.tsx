"use client";

// (it. 1225) the questions of Coordinate Plane (grade 6: 6.NS.6, 6.NS.8, 6.G.3) for Show me, Try it and the test. Beginner: which point is it, one of its numbers, the way to
// it, the quadrant. Medium: mirror images, on an axis, how far. Advanced: the last corner, around a rectangle, how far without a picture, somebody's mistake. Pro: inside,
// a walk, two mirrors, a town
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, belowZero, freshRng } from './probModel';
import { NlEl, PlaneFig, ROMAN, mk, nlRoom, pt, quadOf, sg, type OnPlane, type PlaneLook, type Pt } from '../../operations/grade6/nlGeo';
import { cornersOf, pm, wayX, wayY } from '../../operations/grade6/PlaneBoard';
import type { Box } from '../../operations/grade6/plStory';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type PlKind = 'which' | 'one' | 'way' | 'quad' | 'mirror' | 'axis' | 'far' | 'corner' | 'around' | 'farn' | 'inside' | 'walk' | 'twom' | 'town' | 'slip';
const Hl = hlOf('bg-[#b3a7e6]/[0.2] shadow-[inset_0_-0.14em_0_rgba(179,167,230,0.8)]');
export const Plane = ({ e, s }: { e: OnPlane; s: PlaneLook }): ReactElement => <PlaneFig e={e} s={s} {...nlRoom()} />;
const one = (p: Pt): OnPlane => ({ pts: [p] }), HERE: PlaneLook = { p: 1 }, TOLD: PlaneLook = { p: 1, lab: 1 }, WAY: PlaneLook = { p: 1, wx: 1, wy: 1, lab: 1 };
const any = (r: Rng, X = 6, Y = 4): Pt => { for (;;) { const p: Pt = [r.int(-X, X), r.int(-Y, Y)]; if (p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1])) return p; } };
const box = (r: Rng): Box => { for (;;) { const e = { l: r.int(-6, 3), r: 0, b: r.int(-4, 0), t: 0 }; const f = { ...e, r: e.l + r.int(3, 9), t: e.b + r.int(2, 7) }; if (Math.abs(f.l) > 1 && Math.abs(f.r) > 1 && f.b && f.t && f.r <= 6 && f.t <= 4 && f.r - f.l !== f.t - f.b) return f; } };

export const makePlQ = (kind: PlKind, r: Rng = freshRng(), lv = 1): ProbQ => belowZero(askPl(kind, r, lv));
function askPl(kind: PlKind, r: Rng, lv: number): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'which': {
      const p = any(r), [x, y] = p, v = pt(p);
      return { kind, ask: <><Hl>Which point is this?</Hl></>, pic: <Plane e={one(p)} s={HERE} />, ans: { t: 'choice', v, opts: pickOf(r, v, r.shuffle([pt([y, x]), pt([-x, y]), pt([x, -y])])) }, answer: v,
        steps: [{ text: <>Begin in the middle. {wayX(x)[0].toUpperCase() + wayX(x).slice(1)}, so the first number is {sg(x)}.</>, pic: <Plane e={one(p)} s={{ p: 1, wx: 1, wy: 0 }} />, work: [nn(`x = ${mk(x)}`, 'first')] }, { text: <>Then {wayY(y)}, so the second one is {sg(y)}. The point is <V>{v}</V>.</>, pic: <Plane e={one(p)} s={WAY} />, work: [nn(`y = ${mk(y)}`, 'second'), nn(pm(p), 'point', true)] }] };
    }
    case 'one': {
      const p = any(r), first = r.int(0, 1) === 1, v = first ? p[0] : p[1];
      return { kind, ask: <><Hl>What is the {first ? 'x' : 'y'} of this point?</Hl></>, pic: <Plane e={one(p)} s={HERE} />, ans: { t: 'num', v }, answer: `${first ? 'x' : 'y'} = ${sg(v)}`,
        steps: [{ text: first ? <>x says how far to the left or to the right. It is {wayX(p[0])}: <V>{sg(v)}</V>.</> : <>y says how far up or down. It is {wayY(p[1])}: <V>{sg(v)}</V>.</>, pic: <Plane e={one(p)} s={WAY} />, work: [nn(`${first ? 'x' : 'y'} = ${mk(v)}`, 'is', true)] }] };
    }
    case 'way': {
      const p = any(r), [x, y] = p, t = (a: number, b: number): string => `${wayX(a)}, ${wayY(b)}`, v = t(x, y);
      return { kind, ask: <><Hl>How do we get from the middle to {pt(p)}?</Hl></>, pic: <Plane e={one(p)} s={{}} />, ans: { t: 'choice', v, opts: pickOf(r, v, [t(y, x), t(-x, y), t(x, -y)]) }, answer: v,
        steps: [{ text: <>The first number goes along: {wayX(x)}. The second goes up or down: {wayY(y)}. So <V>{v}</V>.</>, pic: <Plane e={one(p)} s={WAY} />, work: [nn(`${mk(x)}: ${wayX(x)}`, 'along'), nn(`${mk(y)}: ${wayY(y)}`, 'second', true)] }] };
    }
    case 'quad': {
      const p = any(r), n = quadOf(p), v = ROMAN[n];
      return { kind, ask: <><Hl>In which quadrant is {pt(p)}?</Hl></>, pic: <Plane e={one(p)} s={{}} />, ans: { t: 'choice', v, opts: ROMAN.slice(1) }, answer: `quadrant ${v}`,
        steps: [{ text: <>{p[0] < 0 ? 'A minus' : 'A plus'} for x: to the {p[0] < 0 ? 'left' : 'right'}. {p[1] < 0 ? 'A minus' : 'A plus'} for y: {p[1] < 0 ? 'down' : 'up'}. That is quadrant <V>{v}</V>.</>, pic: <Plane e={one(p)} s={{ ...TOLD, q1: 1 }} />, work: [nn(pm(p), 'x'), nn(`quadrant ^${v}^`, 'quadrant', true)] }] };
    }
    case 'mirror': {
      const p = any(r), [x, y] = p, ov = r.int(0, 1) === 1, q: Pt = ov ? [x, -y] : [-x, y], v = pt(q);
      return { kind, ask: <>The {ov ? 'x' : 'y'}-axis is a mirror. <Hl>Where is the image of {pt(p)}?</Hl></>, pic: <Plane e={one(p)} s={TOLD} />, ans: { t: 'choice', v, opts: pickOf(r, v, [pt(ov ? [-x, y] : [x, -y]), pt([-x, -y]), pt([y, x])]) }, answer: v,
        steps: [{ text: ov ? <>Over the x-axis up and down change places, so y gets the other sign. x stays. It is <V>{v}</V>.</> : <>Over the y-axis left and right change places, so x gets the other sign. y stays. It is <V>{v}</V>.</>, pic: <Plane e={one(p)} s={{ ...TOLD, ...(ov ? { mx: 1 } : { my: 1 }) }} />, work: [nn(`${pm(p)} → ${pm(q)}`, 'stays', true)] }] };
    }
    case 'axis': {
      const n = r.int(1, 4) * (r.int(0, 1) ? 1 : -1), ox = r.int(0, 1) === 1, p: Pt = ox ? [n, 0] : [0, n], v = `on the ${ox ? 'x' : 'y'}-axis`;
      return { kind, ask: <><Hl>Where is the point {pt(p)}?</Hl></>, pic: <Plane e={one(p)} s={{}} />, ans: { t: 'choice', v, opts: [`on the x-axis`, `on the y-axis`, `in quadrant ${ROMAN[ox ? (n > 0 ? 1 : 2) : n > 0 ? 1 : 4]}`, 'at the origin'] }, answer: v,
        steps: [{ text: ox ? <>y is 0, so it goes neither up nor down. It stays <V>{v}</V>.</> : <>x is 0, so it goes neither left nor right. It stays <V>{v}</V>.</>, pic: <Plane e={one(p)} s={TOLD} />, work: [nn(pm(p), 'is', true)] }] };
    }
    case 'far': case 'farn': {
      const flat = r.int(0, 1) === 1, no = kind === 'farn', M = no ? 20 : flat ? 6 : 4;
      for (;;) {
        const u = r.int(-M, M), w = r.int(-M, M), k = r.int(-4, 4), v = Math.abs(u - w); if (!u || !w || !k || v < 2 || (!hard && !no && u * w > 0)) continue;
        const a: Pt = flat ? [u, k] : [k, u], b: Pt = flat ? [w, k] : [k, w], two = u * w < 0, U = Math.abs(u), W = Math.abs(w), hi = Math.max(U, W), lo = Math.min(U, W), e: OnPlane = { pts: [a, b] };
        const pic = (s: PlaneLook): ReactElement => (no ? <Plane e={{ pts: [[0, 0]] }} s={{}} /> : <Plane e={e} s={s} />);
        return { kind, ask: <><Hl>How far is it from {pt(a)} to {pt(b)}?</Hl></>, pic: pic(TOLD), ans: { t: 'num', v }, answer: two ? `${U} + ${W} = ${v}` : `${hi} − ${lo} = ${v}`,
          steps: [{ text: <>Both have the same {flat ? 'y' : 'x'}, so only {flat ? 'x' : 'y'} counts: {sg(u)} and {sg(w)}. They are {U} and {W} from the axis.</>, pic: pic(two ? { ...TOLD, d0: 1 } : TOLD), work: [nn(`|${mk(u)}| = ${U}, |${mk(w)}| = ${W}`, 'axis')] }, { text: two ? <>On two sides of the axis we add: {U} plus {W} is <V>{v}</V>.</> : <>On the same side we take away: {hi} minus {lo} is <V>{v}</V>.</>, pic: pic({ ...TOLD, d: 1 }), work: [nn(two ? `${U} + ${W} = ^${v}^` : `${hi} − ${lo} = ^${v}^`, 'is', true)] }] };
      }
    }
    case 'corner': {
      const e = box(r), P = cornersOf(e), v = pt(P[3]);
      return { kind, ask: <>Three corners of a rectangle are {pt(P[0])}, {pt(P[1])} and {pt(P[2])}. <Hl>Where is the last one?</Hl></>, pic: <Plane e={{ pts: P }} s={{ n: 3, lab: 1, side: 1, hide: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [pt([e.b, e.l]), pt([e.l, -e.b || e.t]), pt([-e.l || e.r, e.b]), pt([e.r, -e.t]), pt([e.l - 1, e.b])]) }, answer: v,
        steps: [{ text: <>It is under {pt(P[0])}, so x is {sg(e.l)}. And it is in a row with {pt(P[2])}, so y is {sg(e.b)}. That makes <V>{v}</V>.</>, pic: <Plane e={{ pts: P }} s={{ n: 4, lab: 1, side: 1, hide: 0 }} />, work: [nn(`x = ${mk(e.l)}, y = ${mk(e.b)}`, 'y'), nn(pm(P[3]), 'makes', true)] }] };
    }
    case 'around': case 'inside': {
      const e = box(r), P = cornersOf(e), w = e.r - e.l, h = e.t - e.b, ar = kind === 'inside', v = ar ? w * h : 2 * (w + h);
      return { kind, ask: <>The corners of a garden are {pt(P[0])}, {pt(P[1])}, {pt(P[2])} and {pt(P[3])}. A square of the plane is one yard wide. <Hl>{ar ? 'How many square yards is it?' : 'How many yards of fence go around it?'}</Hl></>, pic: <Plane e={{ pts: P }} s={{ n: 4, lab: 1, side: 1 }} />, ans: { t: 'num', v }, answer: ar ? `${w} · ${h} = ${v}` : `2 · (${w} + ${h}) = ${v}`,
        steps: [{ text: <>From {sg(e.l)} to {sg(e.r)} it is {w} long, and from {sg(e.b)} to {sg(e.t)} it is {h} high.</>, pic: <Plane e={{ pts: P }} s={{ n: 4, lab: 1, side: 1, len: 1 }} />, work: [nn(`${mk(e.l)} → ${mk(e.r)}: ${w}`, 'long'), nn(`${mk(e.b)} → ${mk(e.t)}: ${h}`, 'high')] }, { text: ar ? <>Inside there are {w} times {h} squares: <V>{v}</V>.</> : <>All the way around: {w} plus {h}, two times. That is <V>{v}</V>.</>, pic: <Plane e={{ pts: P }} s={{ n: 4, lab: 1, side: 1, len: 1, ar: ar ? 1 : 0 }} />, work: [nn(ar ? `${w} · ${h} = ^${v}^` : `2 · (${w} + ${h}) = ^${v}^`, ar ? 'times' : 'two', true)] }] };
    }
    case 'walk': {
      for (;;) {
        const p = any(r, 5, 3), dx = r.int(2, 7) * (p[0] > 0 ? -1 : 1), dy = r.int(2, 6) * (p[1] > 0 ? -1 : 1), q: Pt = [p[0] + dx, p[1] + dy]; if (Math.abs(q[0]) > 6 || Math.abs(q[1]) > 4) continue; const v = pt(q);
        return { kind, ask: <>You stand at {pt(p)}. You go {Math.abs(dx)} to the {dx > 0 ? 'right' : 'left'}, and then {Math.abs(dy)} {dy > 0 ? 'up' : 'down'}. <Hl>Where are you now?</Hl></>, pic: <Plane e={one(p)} s={TOLD} />, ans: { t: 'choice', v, opts: pickOf(r, v, [pt([p[0] - dx, p[1] + dy]), pt([p[0] + dx, p[1] - dy]), pt([q[1], q[0]]), pt([p[0] + dy, p[1] + dx]), pt([dx, dy])]) }, answer: v,
          steps: [{ text: <>To the {dx > 0 ? 'right' : 'left'} x gets {dx > 0 ? 'greater' : 'less'}: from {sg(p[0])} to {sg(q[0])}. {dy > 0 ? 'Up' : 'Down'}, y gets {dy > 0 ? 'greater' : 'less'}: from {sg(p[1])} to {sg(q[1])}. So you are at <V>{v}</V>.</>, pic: <Plane e={{ pts: [q] }} s={TOLD} />, work: [nn(`x: ${mk(p[0])} → ${mk(q[0])}`, 'x'), nn(`y: ${mk(p[1])} → ${mk(q[1])}`, 'y'), nn(pm(q), 'So', true)] }] };
      }
    }
    case 'twom': {
      const p = any(r), w = r.int(0, 2), q: Pt = w === 0 ? [p[0], -p[1]] : w === 1 ? [-p[0], p[1]] : [-p[0], -p[1]], v = ['over the x-axis', 'over the y-axis', 'over both axes'][w];
      return { kind, ask: <>{pt(p)} has gone to {pt(q)}. <Hl>How was it mirrored?</Hl></>, pic: <Plane e={{ pts: [p, q] }} s={TOLD} />, ans: { t: 'choice', v, opts: ['over the x-axis', 'over the y-axis', 'over both axes'] }, answer: v,
        steps: [{ text: w === 2 ? <>Both numbers have got the other sign. So it went <V>{v}</V>.</> : w === 0 ? <>Only y has got the other sign: up and down have changed. So it went <V>{v}</V>.</> : <>Only x has got the other sign: left and right have changed. So it went <V>{v}</V>.</>, pic: <Plane e={one(p)} s={{ ...TOLD, ...(w === 0 ? { mx: 1 } : w === 1 ? { my: 1 } : { mx: 1, mb: 1 }) }} />, work: [nn(`${pm(p)} → ${pm(q)}`, 'sign', true)] }] };
    }
    case 'town': {
      const y = r.pick([-3, -2, 2, 3]), a = -r.int(2, 6), b = r.int(2, 6), k = r.pick([50, 100, 200]), n = b - a;
      return { kind, ask: <>On a map of a town, the school is at {pt([a, y])} and the library at {pt([b, y])}. One square is {k} yards. <Hl>How many yards is it from one to the other?</Hl></>, pic: <Plane e={{ pts: [[a, y], [b, y]], names: ['school', 'library'] }} s={TOLD} />, ans: { t: 'num', v: n * k }, answer: `${-a} + ${b} = ${n}, ${n} · ${k} = ${n * k}`,
        steps: [{ text: <>They are in one row, on two sides of the y-axis: {-a} plus {b} is {n} squares.</>, pic: <Plane e={{ pts: [[a, y], [b, y]], names: ['school', 'library'] }} s={{ ...TOLD, d: 1 }} />, work: [nn(`${-a} + ${b} = ^${n}^`, 'is')] }, { text: <>Each of them is {k} yards: {n} times {k} is <V>{n * k}</V>.</>, pic: <Plane e={{ pts: [[a, y], [b, y]], names: ['school', 'library'] }} s={{ ...TOLD, d: 1 }} />, work: [nn(`${n} · ${k} = ^${n * k}^`, 'is', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), p = any(r), [x, y] = p, who = r.pick(NAMES), none = 'No mistake', a = r.int(2, 5), b = r.int(2, 6), k = r.int(1, 4);
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`the way to ${pt(p)}`, [`first ${wayY(x)}`, `then ${wayX(y)}`], 0, <>In line 1 the first number goes up or down. But the first one always goes along.</>, `${wayX(x)}, ${wayY(y)}`]
        : w === 1 ? [`how far it is from (−${a}, ${k}) to (${b}, ${k})`, [`the same y: ${k}`, `|−${a}| = ${a}, |${b}| = ${b}`, `${a} and ${b}: ${Math.abs(a - b)}`], 2, <>In line 3 they were taken from each other. On two sides of the axis we add.</>, `${a} + ${b} = ${a + b}`]
          : w === 2 ? [`the image of ${pt(p)} over the x-axis`, ['the x-axis is the mirror', 'x gets the other sign', pt([-x, y])], 1, <>In line 2 it must be y. Over the x-axis up and down change places.</>, pt([x, -y])]
            : w === 3 ? [`the quadrant of (−${a}, −${b})`, ['x: to the left', 'y: down', 'quadrant IV'], 2, <>In line 3 left and down is quadrant III. IV is to the right.</>, 'quadrant III']
              : [`how far it is from (${k}, −${a}) to (${k}, ${b})`, [`the same x: ${k}`, `|−${a}| = ${a}, |${b}| = ${b}`, `${a} + ${b} = ${a + b}`], -1, <>One is under the axis, the other over it, so we add. Every line is right.</>, `${a} + ${b} = ${a + b}`];
      if (w === 1 && a === b) return askPl(kind, r, lv);
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const PL_LEVELS: { id: string; label: string; color: string; kinds: PlKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['which', 'one', 'way', 'quad'], lv: 0, what: 'two numbers for a point, and the quadrants' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['mirror', 'axis', 'far', 'which', 'quad'], lv: 1, what: 'mirror images, on an axis, how far' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['corner', 'around', 'farn', 'far', 'mirror', 'slip'], lv: 2, what: 'rectangles, how far, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['inside', 'walk', 'twom', 'town', 'corner', 'slip'], lv: 3, what: 'inside, a walk, a map, find the mistake' },
];
