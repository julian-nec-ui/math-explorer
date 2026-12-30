// (it. 1144) Systems of Equations on the drawing board: the two lines drawn one after the other, then the point that is on both. "These lines": the
// page's system (crossing, parallel, or the same line twice); "Any two": the hand's own, and where they meet
import { MEET } from '../operations/grade8/graphPoint';
import { BOTH, corner } from '../operations/grade8/twice';
import { along, axes, inGrid, lineNeeds, paper, plane, upDown, type Axes } from './axes';
import { linear, neatCurves, offTo, readGraph, type Curve, type Scale } from './curves';
import { even, P, type Pt } from './engine';
import { COL, ease, int, mix, num, type Kind, type Pad, type Part, type Tag, THIN } from './pad';

/** a line, and its equation as the page writes it (the same line twice: 2y = 4x + 8) */
export type SysLine = { m: number; b: number; eq: string };
export type SysAsk = { lines: [SysLine, SysLine]; any: boolean; touch: boolean; drew?: (p: Curve, q: Curve) => void };
type Shown = { n: Curve; from: number; to: number; c: string };
const C1 = '#f2b84b', C2 = '#3cc4b4', CP = '#f472b6';

export const systemsKind = (pad: Pad, { lines, any, touch, drew }: SysAsk): Kind => {
  const T = lines.map(l => ({ ...linear(l.m, l.b), eq: l.eq })), same = lines[0].m === lines[1].m, once = !any && same && lines[0].b === lines[1].b;
  let a: Axes, got: Shown[] = [], ghost: Shown | null = null, trace: Pt[] | null = null, meet: { at: Pt; r: number; tag: string; glow?: number; wave?: number } | null = null;
  // (it. 1198) `start`: where the line asked now starts, its two numbers beside it, there while the hand draws too; `step`: 1 to the right, m up or
  // down, at its word; `far`: the hand's own two meet outside the board — it takes in more of the graph
  let start: { b: number; c: string; r: number } | null = null, step: { m: number; b: number; t: number } | null = null, far: Pt | null = null;
  const stepPts = (q: { m: number; b: number; t: number }): Pt[] => { const o = P(0, q.b), r = P(Math.min(1, q.t), q.b); return (q.t <= 1 ? [o, r] : [o, r, P(1, q.b + q.m * (q.t - 1))]).map(a.toS); };
  const crossing = (p: Curve, q: Curve): Pt | null => (p.a === q.a ? null : P((q.b - p.b) / (p.a - q.a), p.f((q.b - p.b) / (p.a - q.a))));
  const fit = () => {
    const c = any || same ? null : crossing(T[0], T[1]);
    const across: [number, number] = [Math.min(-1, (c?.x ?? 0) - 1), Math.max(7, (c?.x ?? 0) + 1)];
    a = any ? (far ? plane(pad, [Math.min(-3, far.x - 1), Math.max(7, far.x + 1)], upDown([far.y, ...got.map(g => g.n.b)], [-4, 8])) : plane(pad, [-3, 7], [-4, 8]))
      : plane(pad, across, upDown([...(c ? [c.y] : []), ...T.flatMap(t => lineNeeds(t.a, t.b))], [-4, 9]), [{ v: T[0].b, c: C1 }, { v: T[1].b, c: C2 }].sort((_, q) => (start && q.v === start.b && q.c === start.c ? 1 : 0)));
    label();
  };
  const s = (): Scale => ({ x: a.ux / 34 / pad.k, y: a.uy / 34 / pad.k });
  // (the same line twice: line 1 orange with dots, line 2 blue, as on the page; a legend when both are there)
  const twice = () => got.length > 1 && got[0].n.a === got[1].n.a && got[0].n.b === got[1].n.b;
  let named = false;
  const legend = () => {
    const { g, k } = pad, f = 15 * k, pd = f * 0.7, row = f * 1.62, sw = f * 2.9, sh = f * 0.72, w = pd * 2 + sw + f * 3.7, h = row * 2 + pd * 0.8;
    const [x, y] = corner([a.l, a.t, a.r, a.b], w, h, f * 0.8, q => a.toS(P(0, got[0].n.f(a.x[0] + ((q - a.l) / (a.r - a.l)) * (a.x[1] - a.x[0])))).y, a.toS(P(0, 0)).x, a.toS(P(0, 0)).y, (THIN * BOTH.w * k * 0.75) / 4);
    g.beginPath(); g.roundRect(x, y, w, h, f * 0.55); g.fillStyle = '#111b24'; g.fill(); g.strokeStyle = '#3b4a56'; g.lineWidth = 1.2; g.setLineDash([]); g.stroke();
    [BOTH.heart, BOTH.plain].forEach((cs, i) => {
      const cy = y + pd * 0.4 + row * (i + 0.5), m = g.createLinearGradient(0, cy - sh / 2, 0, cy + sh / 2); cs.forEach(([o, c]) => m.addColorStop(o, c));
      g.beginPath(); g.roundRect(x + pd, cy - sh / 2, sw, sh, sh * 0.18); g.fillStyle = m; g.fill();
      if (!i) for (const d of [1, 3, 5, 7]) { g.beginPath(); g.arc(x + pd + (sw * d) / 8, cy, sh * 0.2, 0, 7); g.fillStyle = BOTH.dot.c; g.fill(); }
      pad.word(`Line ${i + 1}`, x + pd + sw + f * 0.65, cy + 1, '#e2e8f0', 15, 'left');
    });
  };
  const label = () => pad.place([...(meet ? [{ at: a.toS(meet.at), t: meet.tag, c: CP, px: 17 } satisfies Tag] : []), ...(step && step.m && step.t >= 2 ? [{ at: a.toS(P(1, step.b + step.m / 2)), t: `${num(Math.abs(step.m))} ${step.m < 0 ? 'down' : 'up'}`, c: COL.m, px: 15, to: [1, 0] } satisfies Tag] : []), ...(start ? [{ at: a.toS(P(0, start.b)), t: `(0, ${num(start.b)})`, c: start.c, px: 15, to: [-1, 0] } satisfies Tag] : [])], [...(start && T[got.length] ? [along(a, T[got.length].f, a.x[0], a.x[1], 60)] : []), ...(step ? [stepPts({ ...step, t: 2 })] : []), ...got.map(g => along(a, g.n.f, a.x[0], a.x[1], 60)), [a.toS(P(a.x[0], 0)), a.toS(P(a.x[1], 0))], [a.toS(P(0, a.y[0])), a.toS(P(0, a.y[1]))]], { x: a.l + 3, y: a.t + 2, w: a.r - a.l - 6, h: a.b - a.t - 4 });
  const line = (g: Shown) => along(a, g.n.f, g.from, g.to, 60);
  const paint = () => {
    paper(pad, a);
    inGrid(pad, a, () => { if (ghost) pad.line(line(ghost), ghost.c, 2, false, [9, 8]); if (trace) pad.line(trace.map(a.toS), '#ffffff99', 2, false, [1, 7]); got.forEach((g, i) => {
      if (!(i ? twice() : once || twice())) { pad.line(line(g), g.c, THIN); return; }
      if (i) return;
      const bar = (h0: Shown, w: number, cs: readonly (readonly [number, string])[]) => { const p = line(h0), u = p[0], z = p[p.length - 1], l = Math.hypot(z.x - u.x, z.y - u.y) || 1, h = (THIN * w * pad.k) / 8, nx = (-(z.y - u.y) / l) * h, ny = ((z.x - u.x) / l) * h, m = pad.g.createLinearGradient(u.x - nx, u.y - ny, u.x + nx, u.y + ny); cs.forEach(([o, k]) => m.addColorStop(o, k)); pad.line(p, m, (THIN * w) / 4); return p; };
      if (got[1]) bar(got[1], BOTH.w, BOTH.edge);
      const p = bar(g, BOTH.in, BOTH.heart), gap = (BOTH.dot.gap * THIN * pad.k) / 4; pad.line([p[0], p[p.length - 1]], BOTH.dot.c, (THIN * BOTH.dot.r) / 2, false, [0.01, gap]);
    }); });
    if (step) { const p = stepPts(step); pad.line(p.slice(0, 2), COL.right, 2); if (p.length > 2) pad.line(p.slice(1), COL.m, 2); }
    if (start) pad.dot(a.toS(P(0, start.b)), start.c, start.r);
    if (named && twice()) legend();
    if (meet) pad.dot(a.toS(meet.at), MEET, meet.r, meet.glow, meet.wave);
  };
  const head = (): Part[] => { const l = any ? [got[0]?.n.eq ?? 'line 1', got[1]?.n.eq ?? 'line 2'] : T.map(t => t.eq); return [{ t: l[0], c: C1 }, { t: '   ' }, { t: l[1], c: C2 }]; };
  /** where the line asked now starts */
  const begin = () => { const i = got.length; start = any || i > 1 ? null : { b: T[i].b, c: i ? C2 : C1, r: 6 }; step = null; fit(); };
  const go = () => { const t = T[got.length]; if (!t?.a) return; const q = { m: t.a, b: t.b, t: 0 }; step = q; void pad.tween(900, x => { const was = q.t; q.t = ease(x) * 2; if (was < 2 && q.t >= 2) label(); }); };
  // (a new stroke: when both are there, or none, from the beginning; the second one keeps the first)
  let keep = false;
  const wipe = () => { trace = ghost = null; if (!(keep && got.length === 1)) { got = []; } keep = false; named = false; meet = null; step = null; if (far) far = null; begin(); pad.out({ head: head(), vals: [], table: null }); };
  const lay = async (raw: Pt[], q: Pt[], n: Curve, c: string) => {
    const p = even(q, 120), xs = p.map(v => v.x);
    await pad.slide(raw, p.map(v => a.toS(P(v.x, n.f(v.x)))), c);
    trace = q; const g: Shown = { n, from: Math.min(...xs), to: Math.max(...xs), c }, { from, to } = g; got = [...got, g]; pad.out({ head: head() });
    await pad.tween(550, t => { g.from = mix(from, a.x[0], ease(t)); g.to = mix(to, a.x[1], ease(t)); });
  };
  const dashed = (n: Curve, c: string) => () => { ghost = { n, from: a.x[0], to: a.x[0], c }; void pad.tween(900, t => { if (ghost) ghost.to = mix(a.x[0], a.x[1], ease(t)); }); };
  const dotAt = (p: Pt) => () => { trace = null; meet = { at: p, r: 0, tag: `(${num(p.x)}, ${num(p.y)})` }; label(); void pad.tween(480, t => { if (meet) meet.r = 5.5 * (t < 0.7 ? (1.3 * t) / 0.7 : 1.3 - t + 0.7); }).then(() => pad.tween(14400, t => { if (meet) { meet.glow = (0.45 * (1 - Math.cos(t * 6 * Math.PI))) / 2; meet.wave = (t * 3) % 1; } })); };
  const pair = (n: Curve) => { const b = `Start at ${num(n.b)} on the y axis`; return n.a ? `${b}. Go ${num(Math.abs(n.a))} ${n.a < 0 ? 'down' : 'up'} for each 1 to the right.` : `${b}, and stay level.`; };
  const askNow = () => { begin(); return pad.tell('', any ? (got.length ? 'Now the second line' : `Draw the first line${touch ? ' with your finger' : ''}`) : `Draw line ${got.length + 1}: ${T[got.length].eq}`, any ? (got.length ? 'It may cross the first one, or not.' : 'From left to right, up, down or level.') : pair(T[got.length]), any ? [] : [['Start', () => { const p = start; if (p) void pad.tween(420, t => { p.r = 6 * (1 + 0.5 * Math.sin(Math.PI * t)); }); }], ...(T[got.length].a ? [['Go', go] as [string, () => void]] : [])]); };
  const end = async () => {
    const [p, q] = got.map(g => g.n), at = crossing(p, q); start = step = null; label(); if (any) drew?.(p, q); pad.out({ drawn: true });
    if (!at && p.b === q.b) named = true;
    if (!at) return p.b === q.b ? pad.tell('ok', 'The same line twice', 'Every point is on both: endless answers.') : pad.tell('ok', 'They never meet', `Both go ${p.a === 0 ? 'level' : `${num(Math.abs(p.a))} ${p.a < 0 ? 'down' : 'up'} for each 1 to the right`}: parallel lines, no answer.`);
    // (they meet outside the board: it takes in more of the graph, until the point is there)
    if (any && (at.x < a.x[0] + 0.5 || at.x > a.x[1] - 0.5 || at.y < a.y[0] + 0.5 || at.y > a.y[1] - 0.5) && Math.max(Math.abs(at.x), Math.abs(at.y)) <= 60) {
      const b0 = a; far = at; fit(); const b1 = a; a = b0;
      got.forEach(g => { g.from = Math.min(b0.x[0], b1.x[0]); g.to = Math.max(b0.x[1], b1.x[1]); });
      await pad.tween(800, e => { const k = ease(e); a = axes(pad, [mix(b0.x[0], b1.x[0], k), mix(b0.x[1], b1.x[1], k)], [mix(b0.y[0], b1.y[0], k), mix(b0.y[1], b1.y[1], k)]); });
      a = b1; got.forEach(g => { g.from = a.x[0]; g.to = a.x[1]; });
    }
    const seen = at.x >= a.x[0] && at.x <= a.x[1] && at.y >= a.y[0] && at.y <= a.y[1];
    return pad.tell('ok', `They meet at (${num(at.x)}, ${num(at.y)})`, seen ? `x = ${num(at.x)} and y = ${num(at.y)}: that point is on both lines, the answer.` : 'That point is outside the board.', [['meet', dotAt(at)]]);
  };
  const read = async (raw: Pt[]) => {
    const i = got.length, q = raw.map(a.toG), sc = s(), r = readGraph(q, sc), c = i ? C2 : C1;
    if (!r.ok) return pad.nope(raw, r.why === 'back' ? 'It turns back' : r.why === 'steep' ? 'Too short or too steep' : 'Too wavy to read', r.why === 'back' ? 'Go from left to right only once.' : r.why === 'steep' ? 'Go from left to right, over more of the board.' : 'Try again, a little slower, in one go.');
    if (r.kind === 'wave' || r.kind === 'parabola') return pad.nope(raw, r.kind === 'wave' ? 'That is a wave' : 'That is a curve', 'Here we draw straight lines.');
    const n = neatCurves(r, r, sc)[0], t = T[i];
    let laid: Promise<void> | null = null;
    if (!any) {
      const off = offTo(even(q, 120), t.f, t.d, sc);
      if (!(n.kind === t.kind && n.a === t.a && n.b === t.b) && !(off < 0.3 && off < r.off * 1.7 + 0.13)) {
        await pad.tell('no', `You drew ${n.eq}`, `${n.a !== t.a ? `Your slope is ${num(n.a)}. It should be ${num(t.a)}.` : `The slope is right. It starts at ${num(n.b)}, not at ${num(t.b)}.`} The dashed line is the right one: draw it again.`, [['drew', () => { trace = q; void pad.slide(raw, even(q, 120).map(v => a.toS(P(v.x, n.f(v.x)))), COL.yours); }], ['dashed', dashed(t, c)]]);
        return;
      }
      await pad.tell('ok', `Yes, line ${i + 1}: ${t.eq}`, '', [['Yes', () => { laid = lay(raw, q, t, c); }]]);
    } else await pad.tell('ok', `Line ${i + 1}: ${n.eq}`, '', [['Line', () => { laid = lay(raw, q, n, c); }]]);
    await laid; await pad.rest(100); trace = null;
    if (got.length < 2) { await askNow(); return; }
    await end();
  };
  return {
    fit, paint, wipe, read, set: () => {},
    /** the first line stays while the second is drawn */
    keeps: () => { keep = got.length === 1; if (keep) got = [{ ...got[0], from: a.x[0], to: a.x[1] }]; return keep; },
    open: () => { void askNow(); },
    show: async how => {
      const L = any ? [linear(1, int(-1, 1)), linear(-1, int(4, 6))] : T;
      for (const n of how ? L.slice(0, how === 'bad' ? 1 : 2) : L) {
        let from = a.x[0] + 0.2, to = a.x[1] - 0.2; const inside = (x: number) => n.f(x) > a.y[0] + 0.2 && n.f(x) < a.y[1] - 0.2;
        while (from < to && !inside(from)) from += 0.05; while (to > from && !inside(to)) to -= 0.05;
        if (how === 'bad') { await read(await pad.byHand(along(a, x => n.f(x) * 0.4 + Math.sin(x * 4) * 2.4, a.x[0] + 0.4, a.x[1] - 1.5, 200))); return; }
        let hand: Promise<Pt[]> | null = null, laid: Promise<void> | null = null; const go = () => { hand = pad.byHand(along(a, n.f, from, to, 80), Math.min(pad.W, pad.H) * 0.01); };
        if (how) go(); else await pad.tell('', `Watch: ${n.eq}`, `${pair(n)} Draw it in one go.`, [['Draw', go]]);
        const i = got.length, raw = await hand!, q = raw.map(a.toG);
        step = null;
        await pad.tell('ok', any ? `Line ${i + 1}: ${n.eq}` : `Yes, line ${i + 1}: ${n.eq}`, '', [[any ? 'Line' : 'Yes', () => { laid = lay(raw, q, n, i ? C2 : C1); }]]);
        await laid; await pad.rest(150); trace = null; begin();
      }
      await end();
    },
  };
};
