// (it. 1144) Slope & Lines on the drawing board. "This line": y = mx + b as the page has it, drawn by hand; right: it becomes the exact one, wrong: what
// was drawn, and the right one dashed. "Any line": the hand's own line, its m and b read from it — the page's m and b turn to them
import { drawScale } from '../operations/lines/linesGeo';
import { along, axes, inGrid, paper, type Axes } from './axes';
import { readGraph } from './curves';
import { even, P, rms, solve, type Pt } from './engine';
import { COL, ease, int, mix, type Kind, type Pad, type Part, type Tag, type Val, THIN } from './pad';

export type LineAsk = { m: number; b: number; any: boolean; touch: boolean; range: { n1: [number, number]; n2: [number, number] }; onValues: (m: number, b: number) => void };
type Ln = { m: number; b: number; off: number };
type Curve = { m: number; b: number; from: number; to: number; c: string };
/** one step to the right and m up, from x = at: `t` 0 … 1 across, 1 … 2 up */
type Step = { at: number; m: number; b: number; t: number };
const eq = (m: number, b: number) => `y = ${m}x + ${b}`;
const head = (m: string | number, b: string | number, known = true): Part[] => [{ t: 'y', i: true }, { t: ' = ' }, { t: String(m), c: COL.m, i: !known }, { t: 'x', i: true }, { t: ' + ' }, { t: String(b), c: COL.b, i: !known }];

export const linesKind = (pad: Pad, ask: LineAsk): Kind => {
  const { any } = ask;
  let a: Axes, curve: Curve | null = null, ghost: Curve | null = null, trace: Pt[] | null = null, steps: Step[] = [], begin: { b: number; r: number; c: string } | null = null, now: Ln | null = null;
  const vals = (v: { m: number; b: number } | null): Val[] => [{ n: 'm', v: v?.m ?? null, c: COL.m, lo: ask.range.n1[0], hi: ask.range.n1[1] }, { n: 'b', v: v?.b ?? null, c: COL.b, lo: ask.range.n2[0], hi: ask.range.n2[1] }];
  const fit = () => { a = axes(pad, [0, 10], [0, any ? Math.max(20, now ? drawScale(now.m, now.b)[1] : 0) : drawScale(ask.m, ask.b)[1]], undefined, undefined, any ? [] : [{ v: ask.b, c: COL.b }]); label(); };
  // (as far as the graph goes: up to its top)
  const pts = (c: Curve) => along(a, x => c.m * x + c.b, c.from, Math.max(c.from, Math.min(c.to, (a.y[1] - c.b) / c.m)), 40);
  const stepPts = (s: Step): Pt[] => { const o = P(s.at, s.m * s.at + s.b), r = P(s.at + Math.min(1, s.t), o.y); return s.t <= 1 ? [o, r].map(a.toS) : [o, r, P(s.at + 1, o.y + s.m * (s.t - 1))].map(a.toS); };
  // the words on the grid: where it starts, 1 to the right, m up — clear of every line
  const label = () => {
    const list: Tag[] = [], s = steps[0];
    if (s && s.t >= 1) list.push({ at: a.toS(P(s.at + 0.5, s.m * s.at + s.b)), t: '1', c: COL.right, px: 15, to: [0, 1] });
    if (s && s.t >= 2) list.push({ at: a.toS(P(s.at + 1, s.m * (s.at + 0.5) + s.b)), t: `${s.m} up`, c: COL.m, px: 15, to: [1, 0] });
    if (begin) list.push({ at: a.toS(P(0, begin.b)), t: `(0, ${begin.b})`, c: COL.b, px: 15, to: [1, 1] });
    const full = (c: Curve) => pts({ ...c, from: 0, to: 10 });
    pad.place(list, [...(curve ? [full(curve)] : []), ...(ghost ? [full(ghost)] : []), ...(!curve ? [along(a, x => ask.m * x + ask.b, 0, 10, 40)] : []), ...steps.map(q => stepPts({ ...q, t: 2 })), ...(trace ? [trace.map(a.toS)] : []), [a.toS(P(0, a.y[0])), a.toS(P(0, a.y[1]))]], { x: a.l + 3, y: a.t + 2, w: a.r - a.l - 5, h: a.b - a.t - 5 });
  };
  const paint = () => {
    paper(pad, a);
    inGrid(pad, a, () => {
      if (ghost) pad.line(pts(ghost), ghost.c, 2, false, [9, 8]);
      if (trace) pad.line(trace.map(a.toS), '#ffffff99', 2, false, [1, 7]);
      for (const s of steps) { const p = stepPts(s); pad.line(p.slice(0, 2), COL.right, 2); if (p.length > 2) pad.line(p.slice(1), COL.m, 2); }
      if (curve) pad.line(pts(curve), curve.c, THIN);
    });
    if (begin) pad.dot(a.toS(P(0, begin.b)), begin.c, begin.r);
  };
  // (it. 1198, Julian: "without it one guesses") where it starts is always there, while the hand draws too
  const wipe = () => { curve = ghost = trace = now = null; begin = any ? null : { b: ask.b, r: 5, c: COL.b }; steps = []; if (any) pad.out({ head: head('m', 'b', false), vals: vals(null) }); };

  // ——— what happens at a word ———
  const startAt = (b: number) => () => { begin = { b, r: 0, c: COL.b }; label(); void pad.tween(420, t => { if (begin) begin.r = 5 * (t < 0.7 ? (1.25 * t) / 0.7 : 1.25 - (0.25 * (t - 0.7)) / 0.3); }); };
  const stepUp = (m: number, b: number, n = 1) => () => { void (async () => { steps = []; for (let i = 0; i < n; i++) { const s: Step = { at: i, m, b, t: 0 }; if (b + m * (i + 1) > a.y[1]) break; steps = [...steps, s]; await pad.tween(n > 1 ? 620 : 900, t => { const was = s.t; s.t = ease(t) * 2; if (!i && ((was < 1 && s.t >= 1) || (was < 2 && s.t >= 2))) label(); }); } })(); };
  const dashed = () => { ghost = { m: ask.m, b: ask.b, from: 0, to: 0, c: COL.right }; label(); void pad.tween(900, t => { if (ghost) ghost.to = 10 * ease(t); }); };
  /** the stroke becomes the line, and the line goes on to the edges of the graph */
  const lay = async (raw: Pt[], q: Pt[], n: { m: number; b: number }, c: string) => {
    const p = even(q, 120), xs = p.map(v => v.x), f = (x: number) => n.m * x + n.b;
    await pad.slide(raw, p.map(v => a.toS(P(v.x, f(v.x)))), c);
    trace = q; curve = { ...n, from: Math.min(...xs), to: Math.max(...xs), c };
    const { from, to } = curve;
    await pad.tween(450, t => { if (curve) { curve.from = mix(from, 0, ease(t)); curve.to = mix(to, 10, ease(t)); } });
  };

  // ——— reading ———
  // whole m and b, those near the drawn line measured in px, the nearest first
  const near = (q: Pt[]): { slope: number; list: Ln[] } => {
    const s = P(a.ux / 34 / pad.k, a.uy / 34 / pad.k), p = even(q, 120), l = solve(p.map(v => [v.x, 1]), p.map(v => v.y)) ?? [0, 0], mid = (p[0].x + p[119].x) / 2, list: Ln[] = [];
    for (let m = Math.floor(l[0]) - 1; m <= l[0] + 2; m++) for (let d = -2; d <= 2; d++) { const b = Math.round(l[1] + (l[0] - m) * mid) + d; if (m >= ask.range.n1[0] && m <= ask.range.n1[1] && b >= ask.range.n2[0] && b <= ask.range.n2[1]) list.push({ m, b, off: rms(p.map(v => ((v.y - m * v.x - b) * s.y) / Math.hypot(1, (m * s.y) / s.x))) }); }
    return { slope: (l[0] * s.y) / s.x, list: list.sort((x, y) => x.off - y.off) };
  };
  const goes = (n: { m: number; b: number }) => `It starts at ${n.b} and goes ${n.m} up for each 1 to the right.`;
  const read = async (raw: Pt[]) => {
    const q = raw.map(a.toG), s = P(a.ux / 34 / pad.k, a.uy / 34 / pad.k), r = readGraph(q, s);
    if (!r.ok) return r.why === 'back' ? pad.nope(raw, 'It turns back', 'Go from left to right only once, in one go.') : r.why === 'steep' ? pad.nope(raw, 'Too short or too steep', 'Go from left to right, over more of the board.') : pad.nope(raw, 'Too wavy to read', 'Try again, a little slower, in one go.');
    if (r.kind === 'wave' || (r.kind === 'parabola' && r.tried[1].off > 0.35)) return pad.nope(raw, r.kind === 'wave' ? 'That is a wave' : 'That is a curve', 'Here we draw straight lines.');
    const { slope, list } = near(q), n = list[0];
    if (slope <= 0.05 || !n) return pad.nope(raw, slope < -0.05 ? 'It goes down' : 'It is level', 'On this graph the lines go up.');
    if (any) return mine(raw, q, list);
    const T = { m: ask.m, b: ask.b, off: rms(even(q, 120).map(v => ((v.y - ask.m * v.x - ask.b) * s.y) / Math.hypot(1, (ask.m * s.y) / s.x))) };
    pad.out({ drawn: true });
    if ((n.m === T.m && n.b === T.b) || T.off < 0.2) await pad.tell('ok', `Yes, ${eq(T.m, T.b)}`, `${goes(T)} The dotted line is yours.`, [['Yes', () => { void lay(raw, q, T, COL.ok); }], ['starts', startAt(T.b)], ['goes', stepUp(T.m, T.b)]]);
    else if (n.m !== T.m) await pad.tell('no', `You drew ${eq(n.m, n.b)}`, `Your slope is ${n.m}. It should be ${T.m}: ${T.m} up for each 1 to the right.`, [['drew', () => { void lay(raw, q, n, COL.yours); }], ['slope', stepUp(n.m, n.b)], ['should', () => { steps = []; dashed(); }], ['up', stepUp(T.m, T.b)]]);
    else await pad.tell('no', `You drew ${eq(n.m, n.b)}`, `The slope is right. It starts at ${n.b}, not at ${T.b}.`, [['drew', () => { void lay(raw, q, n, COL.yours); }], ['starts', startAt(n.b)], ['not', () => { dashed(); startAt(T.b)(); }]]);
  };
  // the hand's own line: its numbers, the page's turned to them, and what else it may have been
  const mine = async (raw: Pt[], q: Pt[], list: Ln[]) => {
    const n = list[0], more = list.slice(1).filter(o => o.off < n.off + 0.26).slice(0, 2);
    now = n; pad.out({ drawn: true });
    await pad.tell('ok', `Your line: ${eq(n.m, n.b)}`, goes(n), [['line', () => { void lay(raw, q, n, COL.yours).then(() => { pad.out({ head: head(n.m, n.b), vals: vals(n) }); ask.onValues(n.m, n.b); }); }], ['starts', startAt(n.b)], ['goes', stepUp(n.m, n.b)]]);
    pad.out({ chips: more.map(o => ({ t: eq(o.m, o.b), pick: () => turnTo(o) })) });
  };
  /** another m or b: the line turns or moves to it */
  const turnTo = (n: { m: number; b: number }) => {
    const c = curve; if (!c) return;
    pad.stop(); now = { ...n, off: 0 }; trace = null; steps = []; begin = null; pad.tags = [];
    const was = { m: c.m, b: c.b }, top = a.y[1], need = Math.max(20, drawScale(n.m, n.b)[1]);
    pad.out({ head: head(n.m, n.b), vals: vals(n), chips: [], drawn: true }); ask.onValues(n.m, n.b);
    c.from = 0; c.to = 10;
    void pad.tween(420, t => { c.m = mix(was.m, n.m, ease(t)); c.b = mix(was.b, n.b, ease(t)); if (need !== top) a = axes(pad, [0, 10], [0, mix(top, need, ease(t))]); }).then(() => { fit(); startAt(n.b)(); void pad.tell('ok', `Now: ${eq(n.m, n.b)}`, goes(n), [['goes', stepUp(n.m, n.b)]]); });
  };

  return {
    fit, paint, wipe: () => { wipe(); label(); }, read,
    open: () => {
      fit();
      if (any) { void pad.tell('', ask.touch ? 'Draw a line with your finger' : 'Draw a line', 'From left to right, going up. I read its m and b.'); return; }
      pad.out({ head: head(ask.m, ask.b), vals: vals(ask) });
      void pad.tell('', ask.touch ? 'Draw it with your finger' : 'Draw it on the graph', `Start at ${ask.b} on the y axis. Go ${ask.m} up for each 1 to the right.`, [['Start', startAt(ask.b)], ['Go', stepUp(ask.m, ask.b)]]);
    },
    set: (n, v) => { const o = any ? now : ask; if (!o) return; const w = { m: n === 'm' ? v : o.m, b: n === 'b' ? v : o.b }; if (any) turnTo(w); else ask.onValues(w.m, w.b); },
    show: async how => {
      const L = any ? { m: int(1, 3), b: int(1, 6) } : ask, end = Math.min(9.3, (a.y[1] * 0.97 - L.b) / L.m), f = (x: number) => L.m * x + L.b, by = () => pad.byHand(along(a, f, 0.15, end));
      // (far too wavy: up and down again and again, over the line)
      if (how === 'bad') return read(await pad.byHand(along(a, x => f(x) + Math.sin(x * 3.1) * a.y[1] * 0.16, 0.6, Math.min(8, end))));
      if (how === 'quick') return read(await by());
      let hand: Promise<Pt[]> | null = null;
      const go = () => { hand = by(); };
      if (any) await pad.tell('', 'Watch', 'I draw a line that goes up, from left to right.', [['draw', go]]);
      else await pad.tell('', 'Watch', `Start at ${L.b} on the y axis. Go ${L.m} up for each 1 to the right. Then draw it in one go.`, [['Start', startAt(L.b)], ['Go', stepUp(L.m, L.b, 3)], ['draw', go]]);
      const raw = await hand!;
      steps = []; begin = null; pad.tags = [];
      return read(raw);
    },
  };
};
