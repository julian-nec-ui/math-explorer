// (it. 1144) Which subjects have the drawing board, and how each one's numbers and the page's meet
import { numberValue, type MathOp } from '../math/shared';
import type { Problem } from '../explorer/useProblem';
import { handDrew, type Asked } from './asked';
import { linear, parabola, wave } from './curves';
import { FIG, type FigKind } from './figures';
import { flatKind } from './flat';
import { graphKind, quad, type Quad } from './graph';
import { linesKind } from './lines';
import type { Kind, Pad } from './pad';
import { pythKind } from './pyth';
import { systemsKind, type SysLine } from './systems';
import { netKind, type NetKind } from './nets';
import { unfoldKind } from './unfold';
import { SOLIDS, volumeKind } from './volume';

export type DrawSubject = {
  color: string;
  /** what is asked | the hand's own */
  modes?: [string, string];
  /** what is asked now: another one, the board begins again */
  ask: string;
  /** New Numbers gives another one to draw */
  fresh: boolean;
  /** the page can explain what the hand drew */
  explains: boolean;
  /** it is an estimate */
  note: string;
  /** its numbers come only with the shape: their room is kept from the beginning */
  room?: boolean;
  /** which of them is drawn (‹ › on the board); the page's own first */
  picks?: { names: string[]; first: number };
  make: (pad: Pad, any: boolean, touch: boolean, pick: number) => Kind;
};
const sure = { fresh: true, explains: false };
/** `on`: what the page's board shows now (asked.ts) */
export const drawSubject = (op: MathOp, p: Problem, on: Asked | null): DrawSubject | null => {
  if (op === 'lines') {
    const m = numberValue(p.num1), b = numberValue(p.num2);
    return { ...sure, explains: true, color: '#a78bfa', modes: ['This line', 'Any line'], ask: `${m}/${b}`, note: 'An estimate: the exact line nearest to yours.', make: (pad, any, touch) => linesKind(pad, { m, b, any, touch, range: p.LINE_RANGE, onValues: (mm, bb) => { p.setLineValue('n1', mm); p.setLineValue('n2', bb); } }) };
  }
  if (!on || on.op !== op) return null;
  const ask = on.key;
  if (op === 'functions') { const r = on.v as { m?: number; b?: number }; return { ...sure, explains: true, color: '#3cc4b4', modes: ['This one', 'Any'], ask, note: 'An estimate: the exact curve nearest to yours.', make: (pad, any, touch) => graphKind(pad, { sort: 'functions', T: r.m === undefined ? parabola(1, 0, 0) : linear(r.m, r.b ?? 0), any, touch, drew: n => handDrew(op, n.kind === 'parabola' ? { a: n.a, h: n.h, k: n.k, t: n.eq.slice(4) } : { m: n.a, b: n.b }) }) }; }
  if (op === 'quadratic') { const e = on.v as { a: number; b: number; c: number }; return { ...sure, explains: true, color: '#facc15', modes: ['This one', 'Any'], ask, note: 'An estimate: the exact curve nearest to yours.', make: (pad, any, touch) => graphKind(pad, { sort: 'quadratic', T: quad(e.a, e.b, e.c), any, touch, drew: n => { if ('q' in n) { const [a, b, c] = (n as Quad).q; handDrew(op, { a, b, c }); } } }) }; }
  if (op === 'systems') { const l = on.v as [SysLine, SysLine]; return { ...sure, explains: true, color: '#f472b6', modes: ['These two', 'Any two'], ask, note: 'An estimate: the exact lines nearest to yours.', make: (pad, any, touch) => systemsKind(pad, { lines: l, any, touch, drew: (p, q) => handDrew(op, { m1: p.a, b1: p.b, m2: q.a, b2: q.b }) }) }; }
  if (op === 'pythagoras') { const t = on.v as { a: number; b: number }; return { ...sure, explains: true, color: '#ef7d6d', modes: ['This one', 'Any'], ask, note: 'An estimate: the exact triangle nearest to yours.', make: (pad, any, touch) => pythKind(pad, { ...t, any, touch, drew: v => handDrew(op, v) }) }; }
  if (op === 'volume') { const t = on.v as number; return { ...sure, fresh: false, color: '#38bdf8', ask: 'volume', picks: { names: SOLIDS.map(k => FIG[k].name), first: Math.max(0, SOLIDS.indexOf(VOL_FIG[t] ?? 'cylinder')) }, note: 'An estimate: its sizes, to the nearest whole number.', make: (pad, _any, touch, pick) => volumeKind(pad, { fig: SOLIDS[pick], touch }) }; }
  if (op === 'areas') return { ...sure, fresh: false, color: '#fbbf24', ask: 'areas', picks: { names: NETS.map(k => FIG[k].name), first: clampPick(on.v) }, note: 'An estimate: its sizes, to the nearest whole number.', make: (pad, _any, touch, pick) => (pick ? netKind(pad, { fig: NETS[pick] as NetKind, touch }) : unfoldKind(pad, { touch })) };
  if (op === 'shapes') return { ...sure, fresh: false, color: '#5fd0a5', ask: 'shapes', room: true, note: 'An estimate: its sizes, to the nearest whole number.', make: (pad, _any, touch) => flatKind(pad, { touch, first: [3, 1, 0, 2, 4][on.v as number] ?? 0 }) };
  if (op === 'waves') { const e = on.v as { A: number; w: number; up: number; cos: boolean }; return { ...sure, color: '#c3a8ff', modes: ['This wave', 'Any wave'], ask, note: 'An estimate: the exact wave nearest to yours.', make: (pad, any, touch) => graphKind(pad, { sort: 'waves', T: wave(e.A, e.w, e.cos ? 1 : 0, e.up), any, touch }) }; }
  return null;
};
/** Areas' tabs, in their order */
const NETS: FigKind[] = ['cylinder', 'cone', 'sphere', 'cube', 'pyramid'], clampPick = (v: unknown) => (typeof v === 'number' && v < NETS.length ? v : 0);
/** Volume's tabs (VolT) */
const VOL_FIG: FigKind[] = ['cylinder', 'cone', 'sphere', 'cube', 'pyramid', 'cutcone', 'cutpyramid'];
