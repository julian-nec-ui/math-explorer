// (it. 1144) Volume on the drawing board: a solid drawn step by step — its base, its height, its top or one side —, each stroke read as one part, and the
// rest of the solid finished by itself. Its sizes come from the drawing (R and r of a cut cone from its two circles), then they can be changed (model.ts)
import { boxOf, dist, even, fitCorners, fitOval, neat, P, readShape, type Neat, type Oval, type Pt, type Shape } from './engine';
import { C, FIG, K, LET, type FigKind, type Nums } from './figures';
import { body, createModel, glass, oval, type Model, type Start } from './model';
import { clamp, COL, ease, mix, num, type Cue, type Kind, type Pad, type Part, type Tag, type Val } from './pad';
import { roundFrom } from './pyth';

export const SOLIDS: FigKind[] = ['cylinder', 'cone', 'cutcone', 'sphere', 'cube', 'cuboid', 'pyramid', 'cutpyramid'];
/** a step: what to draw, how, and the word at which it is shown */
type Step = [title: string, how: string, word: string];
const HEIGHT: Step = ['Now the height', 'A line straight up from the middle.', 'line'], ROUND: Step = ['Draw the base', 'A circle lying down: an oval, low on the board.', 'circle'];
const STEPS: Record<string, Step[]> = {
  cylinder: [ROUND, HEIGHT, ['Now the top', 'The same circle, at the end of the height.', 'circle']],
  cone: [ROUND, HEIGHT, ['Now one side', 'A line from the tip down to the edge of the base.', 'line']],
  cutcone: [['Draw the big circle', 'Lying down, low on the board: its size is R.', 'Lying'], HEIGHT, ['Now the small circle', 'At the end of the height: its size is r.', 'end']],
  sphere: [['Draw a circle', 'It becomes a ball.', 'becomes']],
  cube: [['Draw the front', 'A square.', 'square'], ['Now one edge going back', 'From a corner, slanted up.', 'corner']],
  cuboid: [['Draw the front', 'A rectangle: its sides are a and c.', 'rectangle'], ['Now one edge going back', 'From a corner, slanted up: its length is b.', 'corner']],
  pyramid: [['Draw the base', 'A square lying down looks slanted.', 'square'], HEIGHT, ['Now one edge', 'A line from the tip down to a corner.', 'line']],
  cutpyramid: [['Draw the big base', 'A square lying down looks slanted.', 'square'], HEIGHT, ['Now the small square', 'At the end of the height: its side is a.', 'end']],
};
/** what is drawn so far: `n` numbers; the rest how much of each part is seen, 0 … 1 */
type Sketch = { cx: number; cy: number; n: Nums; base: number; up: number; lid: number; side: number; edges: number; back: number; fill: number; front: Pt[]; to: Pt[]; join: number; turn: number; sx: number };

export const volumeKind = (pad: Pad, { fig, touch }: { fig: FigKind; touch: boolean }): Kind => {
  const F = FIG[fig], steps = STEPS[fig], roundish = fig === 'cylinder' || fig === 'cone' || fig === 'cutcone', pyr = fig === 'pyramid' || fig === 'cutpyramid', box = fig === 'cube' || fig === 'cuboid', big = fig === 'cutcone' ? 'R' : fig === 'cutpyramid' ? 'A' : fig === 'sphere' || roundish ? 'r' : 'a';
  let u = 30, step = 0, sk: Sketch | null = null, model: Model | null = null, guide: { p: Pt[]; t: number } | null = null, keep = false;
  const fit = () => { u = Math.min(pad.W, pad.H) / 13; if (model) model.refit(); label(); };
  const units = (px: number, lo: number, hi: number) => clamp(Math.round(px / u), lo, hi);
  const head = (): Part[] => (model ? [{ t: F.out(model.v)[0] }] : steps.length > 1 ? [{ t: `${step + 1} of ${steps.length}` }] : []);
  const vals = (): Val[] => F.v.map(n => ({ n, v: sk?.n[n] ?? null, c: LET[n], lo: 1, hi: 99 }));
  const show = () => pad.out({ verb: F.name, head: head(), vals: model ? model.vals() : vals() });
  const wipe = () => { guide = null; if (keep && sk && !model) { keep = false; whole(sk); label(); } else { sk = null; model = null; step = 0; pad.tags = []; } show(); };

  // ——— where its parts are ———
  // a point of a solid that stands on the board, turned by t
  const V = (x: number, y: number, z: number, t: number, cx = sk!.cx, cy = sk!.cy): Pt => { const X = x * Math.cos(t) + z * Math.sin(t), Z = -x * Math.sin(t) + z * Math.cos(t); return P(cx + X, cy + y * C + Z * K); };
  const TURN = 0.6, square = (a: number, y = 0): Pt[] => { const h = (a * u) / 2; return [[-h, h], [h, h], [h, -h], [-h, -h]].map(([x, z]) => V(x, -y * u, z, TURN)); };
  const tipOf = () => P(sk!.cx, sk!.cy - sk!.n.h * u * C);
  // (all the parts drawn so far, whole: a new stroke began while they were still moving)
  const whole = (s: Sketch) => { s.base = 1; if (step >= 2 && !box) s.up = 1; };

  // ——— drawing it ———
  const paint = () => {
    const { g, W, H, k } = pad;
    g.fillStyle = '#26364a'; for (let x = (W / 2) % u; x < W; x += u) for (let y = (H / 2) % u; y < H; y += u) g.fillRect(x - k, y - k, 2 * k, 2 * k);
    if (model) { model.paint(); return; }
    if (guide) pad.line(guide.p.slice(0, Math.max(2, Math.round(guide.p.length * guide.t))), '#ffffff66', 2.4, false, [8, 8]);
    const s = sk; if (!s) return;
    if (roundish) roundSketch(s); else if (fig === 'sphere') ballSketch(s); else if (pyr) pyrSketch(s); else boxSketch(s);
  };
  const LINE = COL.yours, BACK = '#45d0ff88';
  const roundSketch = (s: Sketch) => {
    const R = s.n[big] * u, h = (s.n.h ?? 0) * u * C, Rt = fig === 'cone' ? 0 : fig === 'cylinder' ? R : (s.n.r ?? 1) * u, top = s.cy - h * s.up;
    if (s.fill > 0) body(pad, s.cx, s.cy, s.cy - h * s.fill, R, mix(R, Rt, s.fill));
    if (s.base) { pad.line(oval(s.cx, s.cy, R, R * K, Math.PI, 2 * Math.PI), s.fill ? BACK : LINE, 3, false, s.fill ? [6, 7] : []); pad.line(oval(s.cx, s.cy, R, R * K, 0, Math.PI), LINE, 3.8); }
    if (s.up > 0) pad.line([P(s.cx, s.cy), P(s.cx, top)], LET.h, 3.3, false, s.fill ? [7, 7] : []);
    if (s.side > 0) for (const m of fig === 'cone' && s.side < 1 ? [1] : [-1, 1]) pad.line([P(s.cx + m * R, s.cy), P(s.cx + m * mix(R, Rt, s.side), s.cy - h * s.side)], LINE, 3.8);
    if (s.lid) pad.line(oval(s.cx, s.cy - h, Rt, Rt * K), LINE, 3.8, true);
  };
  const ballSketch = (s: Sketch) => { const r = s.n.r * u; if (s.fill > 0) glass(pad, s.cx, s.cy, r, s.fill); if (s.base) pad.line(oval(s.cx, s.cy, r, r), LINE, 3.8, true); if (s.fill > 0) { const e = r * K * s.fill; pad.line(oval(s.cx, s.cy, r, e, Math.PI, 2 * Math.PI), '#ffffff66', 2.4, false, [6, 6]); pad.line(oval(s.cx, s.cy, r, e, 0, Math.PI), '#ffffffbb', 2.4); } };
  const pyrSketch = (s: Sketch) => {
    const { g } = pad, b = square(s.n[big]), h = (s.n.h ?? 0) * u * C, top = P(s.cx, s.cy - h * s.up), low = (i: number) => b[i].y + b[(i + 1) % 4].y > 2 * s.cy, cut = fig === 'cutpyramid', t = cut && s.lid ? square(s.n.a, s.n.h) : null;
    if (s.fill > 0) for (const i of [0, 1, 2, 3].sort((x, y) => Number(low(x)) - Number(low(y)))) { const j = (i + 1) % 4; pad.path(t ? [b[i], b[j], t[j], t[i]] : [b[i], b[j], top], true); g.fillStyle = `rgba(60,185,240,${(low(i) ? 0.42 : 0.2) * s.fill})`; g.fill(); }
    if (s.base) for (let i = 0; i < 4; i++) pad.line([b[i], b[(i + 1) % 4]], low(i) || !s.edges ? LINE : BACK, 3.8, false, low(i) || !s.edges ? [] : [7, 7]);
    if (s.up > 0) pad.line([P(s.cx, s.cy), top], LET.h, 3.3, false, s.fill ? [7, 7] : []);
    const far = b.reduce((m, q, i) => (q.y < b[m].y ? i : m), 0);
    if (s.edges > 0) b.forEach((q, i) => { const a = t ? t[i] : top; pad.line([a, P(mix(a.x, q.x, s.edges), mix(a.y, q.y, s.edges))], i === far ? BACK : LINE, i === far ? 2.8 : 3.8, false, i === far ? [7, 7] : []); });
    if (t) pad.line(t, LINE, 3.8, true);
  };
  const boxSketch = (s: Sketch) => {
    const { g } = pad; let a = s.front, b = s.to; if (!a.length) return;
    if (s.join > 0) { const [w, h, d] = [s.n.a, s.n.c ?? s.n.a, s.n.b ?? s.n.a].map(v => (v * u) / 2), c = P(mix(boxOf(a).x + boxOf(a).w / 2, pad.W / 2, s.join), mix(boxOf(a).y + boxOf(a).h / 2, pad.H / 2, s.join)), at = (z: number) => [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => V(x, y, z, s.turn, c.x, c.y)), m = (p: Pt[], q: Pt[]) => p.map((v, i) => P(mix(v.x, q[i].x, s.join), mix(v.y, q[i].y, s.join))); a = m(a, at(d)); b = m(b, at(-d)); }
    if (s.fill > 0) { const fs = [b, ...a.map((q, i) => [q, a[(i + 1) % 4], b[(i + 1) % 4], b[i]]), a]; fs.forEach((f, i) => { pad.path(f, true); g.fillStyle = `rgba(60,185,240,${(i === 5 ? 0.42 : 0.16) * s.fill})`; g.fill(); }); }
    if (s.back > 0) a.forEach((q, i) => pad.line([q, P(mix(q.x, b[i].x, s.back), mix(q.y, b[i].y, s.back))], LINE, 3.4));
    if (s.edges > 0) for (let i = 0; i < 4; i++) if (i < s.edges * 4) pad.line([b[i], b[(i + 1) % 4]], LINE, 3.4);
    if (s.base) pad.line(a, LINE, 3.8, true);
  };
  // the sizes found so far, beside what they measure
  const label = () => {
    const s = sk; if (!s || model) { pad.tags = []; return; }
    const t: Tag[] = [], lines: Pt[][] = [], put = (n: string, at: Pt, to: [number, number]) => t.push({ at, t: `${n} = ${num(s.n[n])}`, c: LET[n], px: 17, to });
    if (box) { lines.push([...s.front, s.front[0]]); if (s.base) { const f = boxOf(s.front); put('a', P(f.x + f.w / 2, f.y + f.h), [0, 1]); if (s.n.c) put('c', P(f.x, f.y + f.h / 2), [-1, 0]); } }
    else if (fig !== 'sphere' && s.base) { const b = pyr ? square(s.n[big]) : oval(s.cx, s.cy, s.n[big] * u, s.n[big] * u * K); lines.push([...b, b[0]], [P(s.cx, s.cy), P(s.cx, s.cy - (s.n.h ?? 0) * u * C)]); put(big, P(s.cx, boxOf(b).y + boxOf(b).h), [0, 1]); if (s.up >= 1) put('h', P(s.cx, s.cy - s.n.h * u * C * 0.5), [-1, 0]); }
    pad.place(t, lines, { x: 3, y: 3, w: pad.W - 6, h: pad.H - 6 });
  };

  // ——— what a hand would draw at each step (Show me); the same path, dashed, is the hint ———
  const job = (): Pt[] => {
    const { W, H } = pad, x = W / 2, y = H * 0.8, s = sk, R = 3 * u, top = s && s.n.h ? tipOf() : P(x, y);
    const lying = (cx: number, cy: number, a: number) => [P(cx - 0.66 * a, cy - 0.05 * a), P(cx - 0.13 * a, cy + 0.235 * a), P(cx + 0.66 * a, cy + 0.055 * a), P(cx + 0.14 * a, cy - 0.235 * a), P(cx - 0.66 * a, cy - 0.05 * a)];
    if (roundish) return step === 0 ? oval(x, y, big === 'R' ? R * 1.3 : R, (big === 'R' ? R * 1.3 : R) * K, -2.2, 3.95) : step === 1 ? [P(s!.cx, s!.cy), P(s!.cx, Math.max(24, s!.cy - H * 0.52))] : fig === 'cone' ? [top, P(s!.cx + s!.n.r * u, s!.cy)] : fig === 'cylinder' ? oval(top.x, top.y, s!.n.r * u, s!.n.r * u * K, -0.6, 5.5) : oval(top.x, top.y, s!.n.R * u * 0.52, s!.n.R * u * 0.52 * K, -0.6, 5.5);
    if (fig === 'sphere') return oval(x, H / 2, Math.min(W, H) * 0.31, Math.min(W, H) * 0.31, -1.9, 4.3);
    if (pyr) return step === 0 ? lying(x, y, 5 * u) : step === 1 ? [P(s!.cx, s!.cy), P(s!.cx, Math.max(24, s!.cy - H * 0.5))] : fig === 'pyramid' ? [top, square(s!.n.a)[1]] : lying(top.x, top.y, 2.7 * u);
    if (step === 0) { const w = (fig === 'cube' ? 2.4 : 2.9) * u, h = (fig === 'cube' ? 2.4 : 1.7) * u, cx = W * 0.42, cy = H * 0.62; return [P(cx - w, cy - h), P(cx + w, cy - h), P(cx + w, cy + h), P(cx - w, cy + h), P(cx - w, cy - h)]; }
    const c = s!.front[1], d = (fig === 'cube' ? s!.n.a * 0.5 : 2) * u; return [c, P(c.x + d * 0.8, c.y - d * 0.6)];
  };
  const hint = () => { const p = even(job(), 90); guide = { p, t: 0 }; void pad.tween(900, t => { if (guide) guide.t = t; }); };
  const asks = (): [string, string, Cue[]] => { const [b, s, w] = steps[step]; return [step === 0 && touch && fig === 'sphere' ? 'Draw a circle with your finger' : b, s, [[w, hint]]]; };
  const next = (b: string, act: () => void): Promise<void> => { show(); const [q, h, w] = steps[step]; return pad.tell('ok', b, `${q}: ${h.charAt(0).toLowerCase()}${h.slice(1)}`, [[b.split(' ')[0].replace(/\W/g, ''), act], [w === 'Lying' ? 'lying' : w === 'At' ? 'at' : w, hint]]); };

  // ——— reading each part ———
  const isOval = (raw: Pt[], r: Shape): Oval | null => { if (r.oval && r.ok) return r.oval; const o = fitOval(even(raw, 96), false); return o && o.round >= 230 && o.off < 0.05 ? o : null; };
  const named = (n: Neat | null) => (n ? `That is ${n.name}` : 'Too wavy to read');
  const blank = (cx: number, cy: number, n: Nums): Sketch => ({ cx, cy, n, base: 0, up: 0, lid: 0, side: 0, edges: 0, back: 0, fill: 0, front: [], to: [], join: 0, turn: 0, sx: 1 });
  /** the stroke goes over to `to`; then that part is there */
  const part = async (raw: Pt[], to: Pt[], c: string, there: (s: Sketch) => void) => { const s = sk!; guide = null; await pad.slide(raw, to, c); there(s); label(); };
  const wayOf = (raw: Pt[], a: Pt, b: Pt) => even(dist(raw[0], a) < dist(raw[0], b) ? [a, b] : [b, a], 120);
  const height = async (raw: Pt[], r: Shape, n: Neat | null, R: number): Promise<void> => {
    const s = sk!; if (r.kind !== 'line' || !r.ok || !r.line) return pad.nope(raw, named(n), 'The height is a straight line.');
    const { a, b } = r.line, lo = a.y > b.y ? a : b, hi = a.y > b.y ? b : a;
    if (Math.abs(Math.atan2(hi.x - lo.x, lo.y - hi.y) * 57.3) > 25) return pad.nope(raw, 'It leans too much', 'The height goes straight up.');
    if (Math.abs(lo.x - s.cx) > R * 0.6 || Math.abs(lo.y - s.cy) > R * 0.75) return pad.nope(raw, 'Start from the middle', 'The height stands in the center of the base.');
    s.n.h = clamp(Math.round((lo.y - hi.y) / C / u), 2, Math.max(3, Math.floor((s.cy - R * K - 14) / u / C))); step = 2;
    return next(`The height: h = ${s.n.h}`, () => { void part(raw, wayOf(raw, P(s.cx, s.cy), tipOf()), LET.h, q => { q.up = 1; }); });
  };
  /** one straight line from the tip down to one of these */
  const edgeTo = (raw: Pt[], r: Shape, ends: Pt[], reach: number): Pt | null => { if (!r.line || r.kind !== 'line' || r.line.off / boxOf(raw).diag > 0.09) return null; const { a, b } = r.line, hi = a.y < b.y ? a : b, lo = a.y < b.y ? b : a, e = ends.reduce((m, q) => (dist(q, lo) < dist(m, lo) ? q : m)); return dist(hi, tipOf()) > reach || dist(lo, e) > reach ? null : e; };
  const finish = async (at: Pt, extra: Start = {}) => {
    const n = { ...sk!.n }, kind2 = fig; pad.tags = [];
    model = createModel(pad, kind2, n, at, u, extra, (ok, b, t, cues) => { void pad.tell(ok ? 'ok' : 'no', b, t, cues); pad.out({ head: ok ? [{ t: b }] : head() }); });
    sk = null; pad.out({ drawn: true, verb: F.name, head: head(), vals: model.vals() });
    await pad.rest(800);
  };
  const last = async (b: string, w: string, act: () => Promise<void>) => { let done = false; show(); await pad.tell('ok', b, '', [[w, () => { void act().then(() => { done = true; }); }]]); while (!done) await pad.rest(60); };
  const grow = (k: 'side' | 'fill' | 'edges' | 'back' | 'join', ms: number) => { const s = sk!; return pad.tween(ms, t => { s[k] = ease(t); }); };

  const readRound = async (raw: Pt[], r: Shape, n: Neat | null) => {
    const { W, H } = pad;
    if (step === 0) {
      const o = isOval(raw, r); if (!o) return pad.nope(raw, named(n), 'The base is round: a circle or an oval.');
      const R = units(Math.max(o.rx, o.ry), 2, 4), rr = R * u; sk = blank(clamp(o.cx, rr + 60 * pad.k, W - rr - 14), clamp(o.cy, H * 0.7, H - rr * K - 34 * pad.k), { [big]: R }); step = 1; const s = sk;
      return next(`The base: ${big} = ${R}`, () => { void part(raw, roundFrom(raw, oval(s.cx, s.cy, rr, rr * K).slice(0, -1)), COL.yours, q => { q.base = 1; }); });
    }
    const s = sk!, R = s.n[big] * u; if (step === 1) return height(raw, r, n, R);
    const top = tipOf();
    if (fig === 'cone') {
      const e = edgeTo(raw, r, [P(s.cx - R, s.cy), P(s.cx + R, s.cy)], R * 0.7); if (!e) return pad.nope(raw, 'Not quite there', 'One straight line, from the tip to the left or the right edge of the base.');
      await last('The other side is the same', 'The', async () => { await part(raw, wayOf(raw, top, e), COL.yours, q => { q.side = 1; }); await grow('fill', 900); });
    } else {
      const o = fitOval(even(raw, 96), false); if (!o || o.round < 180 || dist(P(o.cx, o.cy), top) > R * 0.8) return pad.nope(raw, 'The top goes up there', 'Draw it round, at the end of the height.');
      if (fig === 'cutcone') { const q = Math.max(o.rx, o.ry) / u; if (q > s.n.R - 0.35) return pad.nope(raw, 'Smaller than the base', 'The top circle of a cut cone is the small one.'); s.n.r = clamp(Math.round(q), 1, s.n.R - 1); }
      const Rt = s.n.r * u;
      await last(fig === 'cutcone' ? `The small circle: r = ${s.n.r}` : 'The same circle as the base', 'The', async () => { await part(raw, roundFrom(raw, oval(s.cx, top.y, Rt, Rt * K).slice(0, -1)), COL.yours, q => { q.lid = 1; }); await grow('side', 600); await grow('fill', 800); });
    }
    return finish(P(s.cx, s.cy - (s.n.h * u * C) / 2));
  };
  const readBall = async (raw: Pt[], r: Shape, n: Neat | null) => {
    const o = isOval(raw, r); if (!o) return pad.nope(raw, named(n), 'A ball is round from every side: draw a circle.'); if (Math.max(o.rx, o.ry) / Math.min(o.rx, o.ry) > 1.4) return pad.nope(raw, 'That is an oval', 'Rounder: a ball is a circle from every side.');
    const R = units((o.rx + o.ry) / 2, 2, 5), rr = R * u; sk = blank(clamp(o.cx, rr + 10, pad.W - rr - 10), clamp(o.cy, rr + 10, pad.H - rr - 10), { r: R }); const s = sk;
    await last(`A ball: r = ${R}`, 'A', async () => { await part(raw, roundFrom(raw, oval(s.cx, s.cy, rr, rr).slice(0, -1)), COL.yours, q => { q.base = 1; }); await grow('fill', 800); });
    return finish(P(s.cx, s.cy));
  };
  // (a square lying down: four sides as it is, or once it is stood up)
  const lying = (raw: Pt[], r: Shape) => { const up = raw.map(p => P(p.x, p.y / K)), q = readShape(up, 1.4); return [r, q].some(x => x.ok && x.fit?.c.length === 4) || (q.open < 0.4 && fitCorners(even(up, 96), 4).off < 0.045 && !(q.oval && q.off < 0.02)); };
  const readPyr = async (raw: Pt[], r: Shape, n: Neat | null) => {
    const { W, H } = pad, cut = fig === 'cutpyramid';
    if (step === 0) {
      if (!lying(raw, r)) return pad.nope(raw, named(n), 'The base is a square: four sides, slanted because it lies down.');
      const b = boxOf(raw), A = units(b.w / 1.33, 3, 6), m = A * u * 0.7; sk = blank(clamp(b.x + b.w / 2, m + 50 * pad.k, W - m - 10), clamp(b.y + b.h / 2, H * 0.68, H - m * K - 36 * pad.k), { [big]: A }); step = 1;
      return next(`The base: ${big} = ${A}`, () => { void part(raw, roundFrom(raw, square(A)), COL.yours, q => { q.base = 1; }); });
    }
    const s = sk!, A = s.n[big]; if (step === 1) return height(raw, r, n, A * u * 0.55);
    const top = tipOf();
    if (cut) {
      const q = boxOf(raw); if (!lying(raw, r)) return pad.nope(raw, named(n), 'The top is a square too, smaller, lying the same way.'); if (dist(P(q.x + q.w / 2, q.y + q.h / 2), top) > A * u * 0.45) return pad.nope(raw, 'The top goes up there', 'Draw it at the end of the height.');
      const w = q.w / 1.33 / u; if (w > A - 0.35) return pad.nope(raw, 'Smaller than the base', 'The top of a cut pyramid is the small square.'); s.n.a = clamp(Math.round(w), 1, A - 1);
      await last(`The small square: a = ${s.n.a}`, 'The', async () => { await part(raw, roundFrom(raw, square(s.n.a, s.n.h)), COL.yours, x => { x.lid = 1; }); await grow('edges', 600); await grow('fill', 700); });
    } else {
      const e = edgeTo(raw, r, square(A), A * u * 0.34); if (!e) return pad.nope(raw, 'Not quite there', 'One straight line, from the tip down to a corner of the base.');
      await last('The other three are the same', 'The', async () => { await part(raw, wayOf(raw, top, e), COL.yours, x => { x.edges = 0.01; }); await grow('edges', 600); await grow('fill', 700); });
    }
    return finish(P(s.cx, s.cy - (s.n.h * u * C) / 2), { turn: TURN });
  };
  const readBox = async (raw: Pt[], r: Shape, n: Neat | null) => {
    const { W, H } = pad, cub = fig === 'cuboid';
    if (step === 0) {
      if (!n || !(n.square || n.name === 'a rectangle') || (!cub && Math.max(n.w, n.h) / Math.min(n.w, n.h) >= 1.4)) return pad.nope(raw, named(n), cub ? 'The front of a cuboid is a rectangle.' : 'The front is a square: four sides the same.');
      const b = boxOf(n.pts), top = (v: number) => Math.max(2, Math.floor(v / u)), a = clamp(Math.round((cub ? b.w : (n.w + n.h) / 2) / u), cub ? 2 : 3, top(W * 0.46)), c = cub ? clamp(Math.round(b.h / u), 2, top(H * 0.5)) : a, w = (a * u) / 2, h = (c * u) / 2, cx = clamp(b.x + b.w / 2, w + 56 * pad.k, W * 0.55), cy = clamp(b.y + b.h / 2, H * 0.5, H - h - 34 * pad.k);
      sk = blank(cx, cy, cub ? { a, c } : { a }); sk.front = [P(cx - w, cy - h), P(cx + w, cy - h), P(cx + w, cy + h), P(cx - w, cy + h)]; step = 1; const s = sk;
      return next(cub ? `The front: a = ${a}, c = ${c}` : `The front: a = ${a}`, () => { void part(raw, roundFrom(raw, s.front), COL.yours, q => { q.base = 1; }); });
    }
    const s = sk!, A = s.front, b = boxOf(A); if (r.kind !== 'line' || !r.ok || !r.line) return pad.nope(raw, named(n), 'An edge is a straight line.');
    let { a, b: e } = r.line; const near = (p: Pt) => A.reduce((m, q) => (dist(p, q) < dist(p, m) ? q : m)); if (dist(near(e), e) < dist(near(a), a)) [a, e] = [e, a];
    const v = near(a); if (dist(v, a) > Math.max(b.w, b.h) * 0.35) return pad.nope(raw, 'Start from a corner', 'The edge going back leaves from one of the corners.');
    const slope = Math.abs(Math.atan2(e.y - a.y, e.x - a.x) * 57.3) % 180; if (slope < 12 || slope > 168 || Math.abs(slope - 90) < 12) return pad.nope(raw, 'Slant it', 'An edge going back is drawn slanted, so it looks further away.'); if (e.y > a.y) return pad.nope(raw, 'The other way', 'Going back is up on the board: slant it up.');
    const sx = Math.sign(e.x - a.x) || 1, bb = cub ? clamp(Math.round(dist(a, e) / u / 0.5), 1, 9) : s.n.a, D = bb * u * 0.5, dx = sx * D * 0.8, dy = -D * 0.6; if (cub) s.n.b = bb; s.to = A.map(q => P(q.x + dx, q.y + dy)); s.turn = sx * -0.55;
    await last(cub ? `The edge going back: b = ${bb}` : 'The other edges are the same', 'The', async () => { await part(raw, wayOf(raw, v, P(v.x + dx, v.y + dy)), COL.yours, q => { q.back = 0.01; }); await grow('back', 600); await grow('edges', 600); await grow('fill', 450); pad.tags = []; await grow('join', 800); });
    return finish(P(W / 2, H / 2), { turn: s.turn });
  };
  const read = async (raw: Pt[]) => { const r = readShape(raw), n = r.ok ? neat(r) : null; return roundish ? readRound(raw, r, n) : fig === 'sphere' ? readBall(raw, r, n) : pyr ? readPyr(raw, r, n) : readBox(raw, r, n); };
  const amp = () => Math.min(pad.W, pad.H) * 0.009;
  return {
    fit, paint, wipe, read,
    open: () => { fit(); show(); const [b, s, c] = asks(); void pad.tell('', b, s, c); },
    keeps: () => { keep = !!sk && !model; return keep; },
    hit: p => model?.hit(p) ?? null,
    set: (n, v) => model?.put(n, v),
    show: async how => {
      if (how === 'bad') return read(await pad.byHand(even(job(), 200).map((p, i) => P(p.x + 26 * pad.k * Math.sin(i / 4), p.y + 40 * pad.k * Math.cos(i / 5))), 4));
      for (let i = 0; i < steps.length; i++) {
        let hand: Promise<Pt[]> | null = null; const go = () => { guide = null; hand = pad.byHand(job(), amp()); };
        if (how || i) { await pad.rest(i ? 500 : 50); go(); } else { const [b, s, w] = steps[0]; await pad.tell('', b, s, [[w, go]]); }
        await read(await hand!);
      }
    },
  };
};
