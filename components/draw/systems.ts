// (it. 1144) Systems of Equations on the drawing board: the two lines drawn one after the other, then the point that is on both. "These lines": the
// page's system (crossing, parallel, or the same line twice); "Any two": the hand's own, and where they meet
import { MEET } from '../operations/grade8/graphPoint';
import { along, inGrid, paper, plane, type Axes } from './axes';
import { linear, neatCurves, offTo, readGraph, type Curve, type Scale } from './curves';
import { even, P, type Pt } from './engine';
import { COL, ease, int, mix, num, type Kind, type Pad, type Part, type Tag, THIN } from './pad';

/** a line, and its equation as the page writes it (the same line twice: 2y = 4x + 8) */
export type SysLine = { m: number; b: number; eq: string };
export type SysAsk = { lines: [SysLine, SysLine]; any: boolean; touch: boolean; drew?: (p: Curve, q: Curve) => void };
type Shown = { n: Curve; from: number; to: number; c: string; dash?: boolean };
const C1 = '#f2b84b', C2 = '#3cc4b4', CP = '#f472b6';

export const systemsKind = (pad: Pad, { lines, any, touch, drew }: SysAsk): Kind => {
  const T = lines.map(l => ({ ...linear(l.m, l.b), eq: l.eq })), same = lines[0].m === lines[1].m;
  let a: Axes, got: Shown[] = [], ghost: Shown | null = null, trace: Pt[] | null = null, meet: { at: Pt; r: number; tag: string; glow?: number } | null = null;
  const crossing = (p: Curve, q: Curve): Pt | null => (p.a === q.a ? null : P((q.b - p.b) / (p.a - q.a), p.f((q.b - p.b) / (p.a - q.a))));
  const fit = () => {
    const c = any || same ? null : crossing(T[0], T[1]);
    a = plane(pad, any ? [-3, 7] : [Math.min(-1, (c?.x ?? 0) - 1), Math.max(7, (c?.x ?? 0) + 1)], any ? [-4, 8] : [Math.min(-4, (c?.y ?? 0) - 2), Math.max(9, (c?.y ?? 0) + 2)]);
    label();
  };
  const s = (): Scale => ({ x: a.ux / 34 / pad.k, y: a.uy / 34 / pad.k });
  const label = () => pad.place(meet ? [{ at: a.toS(meet.at), t: meet.tag, c: CP, px: 17 } satisfies Tag] : [], [...got.map(g => along(a, g.n.f, a.x[0], a.x[1], 60)), [a.toS(P(a.x[0], 0)), a.toS(P(a.x[1], 0))], [a.toS(P(0, a.y[0])), a.toS(P(0, a.y[1]))]], { x: a.l + 3, y: a.t + 2, w: a.r - a.l - 6, h: a.b - a.t - 4 });
  const line = (g: Shown) => along(a, g.n.f, g.from, g.to, 60);
  const paint = () => {
    paper(pad, a);
    inGrid(pad, a, () => { if (ghost) pad.line(line(ghost), ghost.c, 2, false, [9, 8]); if (trace) pad.line(trace.map(a.toS), '#ffffff99', 2, false, [1, 7]); for (const g of got) pad.line(line(g), g.c, THIN, false, g.dash ? [14, 12] : []); });
    if (meet) pad.dot(a.toS(meet.at), MEET, meet.r, meet.glow);
  };
  const head = (): Part[] => { const l = any ? [got[0]?.n.eq ?? 'line 1', got[1]?.n.eq ?? 'line 2'] : T.map(t => t.eq); return [{ t: l[0], c: C1 }, { t: '   ' }, { t: l[1], c: C2 }]; };
  // (a new stroke: when both are there, or none, from the beginning; the second one keeps the first)
  let keep = false;
  const wipe = () => { trace = ghost = null; if (!(keep && got.length === 1)) { got = []; } keep = false; meet = null; pad.out({ head: head(), vals: [], table: null }); };
  const lay = async (raw: Pt[], q: Pt[], n: Curve, c: string, dash = false) => {
    const p = even(q, 120), xs = p.map(v => v.x);
    await pad.slide(raw, p.map(v => a.toS(P(v.x, n.f(v.x)))), c);
    trace = q; const g: Shown = { n, from: Math.min(...xs), to: Math.max(...xs), c, dash }, { from, to } = g; got = [...got, g]; pad.out({ head: head() });
    await pad.tween(550, t => { g.from = mix(from, a.x[0], ease(t)); g.to = mix(to, a.x[1], ease(t)); });
  };
  const dashed = (n: Curve, c: string) => () => { ghost = { n, from: a.x[0], to: a.x[0], c }; void pad.tween(900, t => { if (ghost) ghost.to = mix(a.x[0], a.x[1], ease(t)); }); };
  const dotAt = (p: Pt) => () => { trace = null; meet = { at: p, r: 0, tag: `(${num(p.x)}, ${num(p.y)})` }; label(); void pad.tween(480, t => { if (meet) meet.r = 5.5 * (t < 0.7 ? (1.3 * t) / 0.7 : 1.3 - t + 0.7); }).then(() => pad.tween(7200, t => { if (meet) meet.glow = (1 - Math.cos(t * 6 * Math.PI)) / 2; })); };
  const pair = (n: Curve) => { const b = `Start at ${num(n.b)} on the y axis`; return n.a ? `${b}. Go ${num(Math.abs(n.a))} ${n.a < 0 ? 'down' : 'up'} for each 1 to the right.` : `${b}, and stay level.`; };
  const askNow = () => pad.tell('', any ? (got.length ? 'Now the second line' : `Draw the first line${touch ? ' with your finger' : ''}`) : `Draw line ${got.length + 1}: ${T[got.length].eq}`, any ? (got.length ? 'It may cross the first one, or not.' : 'From left to right, up, down or level.') : lines[1].eq !== T[1].eq || got.length === 0 || !same ? pair(T[got.length]) : pair(T[1]));
  const end = async () => {
    const [p, q] = got.map(g => g.n), at = crossing(p, q); if (any) drew?.(p, q); pad.out({ drawn: true });
    if (!at) return p.b === q.b ? pad.tell('ok', 'The same line twice', 'Every point is on both: endless answers.') : pad.tell('ok', 'They never meet', `Both go ${p.a === 0 ? 'level' : `${num(Math.abs(p.a))} ${p.a < 0 ? 'down' : 'up'} for each 1 to the right`}: parallel lines, no answer.`);
    const seen = at.x >= a.x[0] && at.x <= a.x[1] && at.y >= a.y[0] && at.y <= a.y[1];
    return pad.tell('ok', `They meet at (${num(at.x)}, ${num(at.y)})`, seen ? `x = ${num(at.x)} and y = ${num(at.y)}: that point is on both lines, the answer.` : 'That point is outside the board.', [['meet', dotAt(at)]]);
  };
  const read = async (raw: Pt[]) => {
    const i = got.length, q = raw.map(a.toG), sc = s(), r = readGraph(q, sc), c = i ? C2 : C1;
    if (!r.ok) return pad.nope(raw, r.why === 'back' ? 'It turns back' : r.why === 'steep' ? 'Too short or too steep' : 'Too wavy to read', r.why === 'back' ? 'Go from left to right only once.' : r.why === 'steep' ? 'Go from left to right, over more of the board.' : 'Try again, a little slower, in one go.');
    if (r.kind === 'wave' || r.kind === 'parabola') return pad.nope(raw, r.kind === 'wave' ? 'That is a wave' : 'That is a curve', 'Here we draw straight lines.');
    const n = neatCurves(r, r, sc)[0], t = T[i];
    if (!any) {
      const off = offTo(even(q, 120), t.f, t.d, sc);
      if (!(n.kind === t.kind && n.a === t.a && n.b === t.b) && !(off < 0.3 && off < r.off * 1.7 + 0.13)) {
        await pad.tell('no', `You drew ${n.eq}`, `${n.a !== t.a ? `Your slope is ${num(n.a)}. It should be ${num(t.a)}.` : `The slope is right. It starts at ${num(n.b)}, not at ${num(t.b)}.`} The dashed line is the right one: draw it again.`, [['drew', () => { trace = q; void pad.slide(raw, even(q, 120).map(v => a.toS(P(v.x, n.f(v.x)))), COL.yours); }], ['dashed', dashed(t, c)]]);
        return;
      }
      await pad.tell('ok', `Yes, line ${i + 1}: ${t.eq}`, '', [['Yes', () => { void lay(raw, q, t, c, same && i === 1 && lines[0].b === lines[1].b); }]]);
    } else await pad.tell('ok', `Line ${i + 1}: ${n.eq}`, '', [['Line', () => { void lay(raw, q, n, c); }]]);
    await pad.rest(300); trace = null;
    if (got.length < 2) { await askNow(); return; }
    await end();
  };
  return {
    fit, paint, wipe, read, set: () => {},
    /** the first line stays while the second is drawn */
    keeps: () => { keep = got.length === 1; if (keep) got = [{ ...got[0], from: a.x[0], to: a.x[1] }]; return keep; },
    open: () => { fit(); void askNow(); },
    show: async how => {
      const L = any ? [linear(1, int(-1, 1)), linear(-1, int(4, 6))] : T;
      for (const n of how ? L.slice(0, how === 'bad' ? 1 : 2) : L) {
        let from = a.x[0] + 0.2, to = a.x[1] - 0.2; const inside = (x: number) => n.f(x) > a.y[0] + 0.2 && n.f(x) < a.y[1] - 0.2;
        while (from < to && !inside(from)) from += 0.05; while (to > from && !inside(to)) to -= 0.05;
        if (how === 'bad') { await read(await pad.byHand(along(a, x => n.f(x) * 0.4 + Math.sin(x * 4) * 2.4, a.x[0] + 0.4, a.x[1] - 1.5, 200))); return; }
        let hand: Promise<Pt[]> | null = null; const go = () => { hand = pad.byHand(along(a, n.f, from, to, 80), Math.min(pad.W, pad.H) * 0.01); };
        if (how) go(); else await pad.tell('', `Watch: ${n.eq}`, `${pair(n)} Draw it in one go.`, [['Draw', go]]);
        const i = got.length, raw = await hand!, q = raw.map(a.toG);
        await pad.tell('ok', any ? `Line ${i + 1}: ${n.eq}` : `Yes, line ${i + 1}: ${n.eq}`, '', [[any ? 'Line' : 'Yes', () => { void lay(raw, q, n, i ? C2 : C1, same && i === 1 && lines[0].b === lines[1].b); }]]);
        await pad.rest(350); trace = null;
      }
      await end();
    },
  };
};
