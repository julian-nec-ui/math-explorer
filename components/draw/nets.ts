// (it. 1145) Areas of Solids on the drawing board: the cone, the sphere, the cube and the pyramid drawn opened out — the cone's slice and its circle, one
// circle of the ball, one square of the cube, the pyramid's base and one of its triangles; the other pieces come by themselves, and it folds up. Every
// piece is a true one at every moment: it only turns or bends, nothing is stretched. (The cylinder: unfold.ts)
import { boxOf, dist, even, fitOval, neat, P, readShape, type Box, type Neat, type Pt, type Shape } from './engine';
import { K, LET, type Nums } from './figures';
import { glass, oval } from './model';
import { clamp, COL, ease, mix, num, type Cue, type Kind, type Pad, type Tag, type Val } from './pad';
import { roundFrom } from './pyth';
import { fitSlice } from './slice';

export type NetKind = 'cone' | 'sphere' | 'cube' | 'pyramid';
type V3 = [number, number, number];
/** a piece: its corners (opened, all go round the same way), and which of the two colours; `part` 1: the hand draws it first, 2: next, 3: it comes by itself */
type Piece = { p: V3[]; base: boolean; part: 1 | 2 | 3; edge?: boolean };
/** where a letter's line runs, and the side its words stand on: opened, closed */
type Letter = { n: string; a: V3; b: V3; flat: [number, number]; shut: [number, number] };
type At = { roll: number; flip: number; wide: boolean };
type Plan = { name: string; v: string[]; steps: [title: string, how: string, word: string][]; bad: (v: Nums) => string; out: (v: Nums) => [string, string]; pieces: (v: Nums, at: At) => Piece[]; letters: (v: Nums, at: At) => Letter[]; /** seen by the eye: right, up, nearer */ see: (p: V3, roll: number) => V3 };
const PI = Math.PI, C2 = '#ffa552', T3 = 3.14;
/** a flat net lies on the board, seen from above; closed it stands on its base, turned a little (as in Volume) */
const standing = ([x, y, z]: V3, roll: number): V3 => { const t = Math.acos(K) * roll, w = 0.6 * roll, X = x * Math.cos(w) + y * Math.sin(w), Y = -x * Math.sin(w) + y * Math.cos(w); return [X, Y * Math.cos(t) + z * Math.sin(t), z * Math.cos(t) - Y * Math.sin(t)]; };
// the four sides of a square, from the front one round: outward, and along
const SIDES: [[number, number], [number, number]][] = [[[0, -1], [1, 0]], [[1, 0], [0, 1]], [[0, 1], [-1, 0]], [[-1, 0], [0, -1]]];
/** a point of the piece that hangs on side i: `t` away from the edge, `q` along it, the piece turned up by `th` */
const hang = (i: number, half: number, t: number, q: number, th: number, far = 0, up = 0): V3 => { const [d, e] = SIDES[i], o = half + far + t * Math.cos(th); return [d[0] * o + e[0] * q, d[1] * o + e[1] * q, up + t * Math.sin(th)]; };
const half2 = (a: number): V3[] => [[-a, -a, 0], [a, -a, 0], [a, a, 0], [-a, a, 0]];
const RIM = 48;
/** the cone's side, bent by `roll`: a slice whose middle line always faces us. s: along the side, g: where round the slice (−1 … 1) */
const slice = (v: Nums, roll: number) => {
  const phi = (PI * v.r) / v.s, sa = mix(1, v.r / v.s, roll), al = Math.asin(Math.min(1, sa)), de = (PI / 2) * (1 - roll), cd = Math.cos(de), sd = Math.sin(de);
  return (s: number, g: number): V3 => { const a = (g * phi) / sa, y = -s * Math.cos(al), z = -s * sa * Math.cos(a); return [s * sa * Math.sin(a), y * cd + z * sd, z * cd - y * sd]; };
};
const PLAN: Record<NetKind, Plan> = {
  cone: {
    name: 'Cone', v: ['r', 's'],
    steps: [['Draw a slice of a circle', 'It is the side of the cone, opened out.', 'side'], ['Now the circle', 'Under the round edge: the base of the cone.', 'Under']],
    bad: v => (v.r >= v.s ? 's goes from the edge up to the tip: it is longer than r.' : ''),
    out: v => [`Area ≈ ${num(T3 * v.r * v.s + T3 * v.r ** 2)}`, `The slice, 3.14 · ${num(v.r)} · ${num(v.s)}, and the circle, 3.14 · ${num(v.r)}².`],
    pieces: (v, { roll }) => {
      const f = slice(v, roll), rim = Array.from({ length: RIM + 1 }, (_, i) => f(v.s, (2 * i) / RIM - 1)), top = f(0, 0), G = f(v.s, 0), th = (roll * PI) / 2;
      return [{ p: Array.from({ length: 60 }, (_, i): V3 => { const a = (2 * PI * i) / 60, d = v.r - v.r * Math.cos(a); return [v.r * Math.sin(a), G[1] - d * Math.cos(th), G[2] + d * Math.sin(th)]; }), base: true, part: 2 }, { p: [top, ...rim], base: false, part: 1 }];
    },
    letters: (v, { roll }) => { const f = slice(v, roll), G = f(v.s, 0), th = (roll * PI) / 2, m: V3 = [0, G[1] - v.r * Math.cos(th), G[2] + v.r * Math.sin(th)]; return [{ n: 's', a: f(0, 0), b: f(v.s, 0.5), flat: [1, 0], shut: [1, 0] }, { n: 'r', a: m, b: [v.r, m[1], m[2]], flat: [0, 1], shut: [0, 1] }]; },
    see: ([x, y, z], roll) => { const t = 0.35 * roll; return [x, y * Math.cos(t) + z * Math.sin(t), y * Math.sin(t) - z * Math.cos(t)]; },
  },
  sphere: {
    name: 'Sphere', v: ['r'], steps: [['Draw a circle', 'As big around as the ball.', 'big']], bad: () => '',
    out: v => [`Area ≈ ${num(4 * T3 * v.r ** 2)}`, `Four of its circles: 4 · 3.14 · ${num(v.r)}².`],
    // (one circle, then the other three come out from under it)
    pieces: (v, { roll, flip, wide }) => [0, 1, 2, 3].map(i => { const u = (1 - flip) * (1 - ease(clamp(roll * 1.5, 0, 1))) * v.r * 1.07, [x, y] = wide ? [(2 * i - 3) * u, 0] : [(i % 2 ? 1 : -1) * u, (i < 2 ? 1 : -1) * u]; return { p: Array.from({ length: 60 }, (_, j): V3 => [x + v.r * Math.cos((2 * PI * j) / 60), y + v.r * Math.sin((2 * PI * j) / 60), 0]), base: false, part: i ? 3 : 1 }; }),
    letters: (v, at) => { const p = PLAN.sphere.pieces(v, at)[0].p, m: V3 = [(p[0][0] + p[30][0]) / 2, p[0][1], 0]; return [{ n: 'r', a: m, b: p[0], flat: [0, 1], shut: [0, 1] }]; },
    see: p => p,
  },
  cube: {
    name: 'Cube', v: ['a'], steps: [['Draw a square', 'One face of the cube.', 'face']], bad: () => '',
    out: v => [`Area = ${num(6 * v.a ** 2)}`, `Six squares, the same: 6 · ${num(v.a)}².`],
    pieces: (v, { roll, flip, wide }) => { const a = v.a, h = a / 2, th = flip * PI + (roll * PI) / 2, on = wide ? 1 : 2, box = (f: (t: number, q: number) => V3): V3[] => [f(0, h), f(0, -h), f(a, -h), f(a, h)]; return [{ p: half2(h), base: false, part: 1 }, ...[0, 1, 2, 3].map((i): Piece => ({ p: box((t, q) => hang(i, h, t, q, th)), base: false, part: 3 })), { p: box((t, q) => hang(on, h, t, q, 2 * th, a * Math.cos(th), a * Math.sin(th))), base: false, part: 3 }]; },
    letters: v => [{ n: 'a', a: [-v.a / 2, -v.a / 2, 0], b: [v.a / 2, -v.a / 2, 0], flat: [0, -1], shut: [0, 1] }],
    see: standing,
  },
  pyramid: {
    name: 'Pyramid', v: ['a', 's'],
    steps: [['Draw a square', 'The base of the pyramid.', 'base'], ['Now a triangle', 'On one side of the square, pointing away.', 'side']],
    bad: v => (v.s <= v.a / 2 ? `The triangles have to reach the middle: s is more than half of a, ${num(v.a / 2)}.` : ''),
    out: v => [`Area = ${num(v.a ** 2 + 2 * v.a * v.s)}`, `The base, ${num(v.a)} · ${num(v.a)}, and four triangles of ${num(v.a)} · ${num(v.s)} ÷ 2.`],
    pieces: (v, { roll, flip }) => { const h = v.a / 2, up = roll * (PI - Math.acos(Math.min(1, h / v.s))); return [{ p: half2(h), base: true, part: 1 }, ...[0, 1, 2, 3].map((i): Piece => { const th = up + (i ? flip * PI : 0); return { p: [hang(i, h, 0, h, 0), hang(i, h, 0, -h, 0), hang(i, h, v.s, 0, th)], base: false, part: i ? 3 : 2 }; })]; },
    letters: (v, { roll }) => { const h = v.a / 2, up = roll * (PI - Math.acos(Math.min(1, h / v.s))); return [{ n: 'a', a: [-h, -h, 0], b: [h, -h, 0], flat: [0, -1], shut: [0, 1] }, { n: 's', a: [0, -h, 0], b: hang(0, h, v.s, 0, up), flat: [1, 0], shut: [-1, 0] }]; },
    see: standing,
  },
};

type Net = { v: Nums; roll: number; flip: number; /** the pieces that are there */ on: number; /** the ones that come by themselves */ rest: number };
export const netKind = (pad: Pad, { fig, touch }: { fig: NetKind; touch: boolean }): Kind => {
  const F = PLAN[fig], ball = fig === 'sphere';
  let net: Net | null = null, step = 0, done = false, keep = false, guide: { p: Pt[]; t: number } | null = null, hot: string | null = null, want: Nums | null = null;
  const wide = () => pad.W > pad.H * 1.15, at = (n: Net): At => ({ roll: n.roll, flip: n.flip, wide: wide() });
  // ——— where it is: opened it fills the board, closed it is nearer the middle ———
  const eye = (n: Net) => {
    const { W, H } = pad, box = (roll: number): Box => boxOf(F.pieces(n.v, { roll, flip: 0, wide: wide() }).flatMap(q => q.p.map(p => { const s = F.see(p, roll); return P(s[0], -s[1]); })));
    const a = box(0), b = box(1), k = mix(Math.min((W * 0.86) / a.w, (H * 0.88) / a.h), Math.min((W * 0.5) / b.w, ((H - 60 * pad.k) * 0.74) / b.h), n.roll), cx = mix(a.x + a.w / 2, b.x + b.w / 2, n.roll), cy = mix(a.y + a.h / 2, b.y + b.h / 2, n.roll);
    return { k, to: (p: V3): Pt => { const s = F.see(p, n.roll); return P(W / 2 + (s[0] - cx) * k, H / 2 + (-s[1] - cy) * k); }, deep: (p: V3) => F.see(p, n.roll)[2] };
  };
  const flatOf = (v: Nums, part: number): Pt[] => { const n: Net = { v, roll: 0, flip: 0, on: 3, rest: 1 }, e = eye(n); return F.pieces(v, at(n)).find(q => q.part === part)!.p.map(e.to); };
  const fit = () => label();
  const vals = (): Val[] => F.v.map(n => ({ n, v: want?.[n] ?? null, c: LET[n], lo: 1, hi: 40, fine: 0.1, off: !!want && !!F.bad(want) }));
  const show = () => pad.out({ verb: F.name, head: done && net ? [{ t: F.out(net.v)[0] }] : F.steps.length > 1 ? [{ t: `${step + 1} of ${F.steps.length}` }] : [], vals: vals() });
  const wipe = () => { guide = null; if (keep && net && !done) { keep = false; net.on = 1; label(); } else { net = null; want = null; step = 0; done = false; pad.tags = []; } show(); };

  const area = (f: Pt[]) => f.reduce((q, p, i) => q + p.x * f[(i + 1) % f.length].y - f[(i + 1) % f.length].x * p.y, 0);
  const paint = () => {
    const { g, W, H, k } = pad, u = Math.min(W, H) / 13; g.fillStyle = '#26364a'; for (let x = (W / 2) % u; x < W; x += u) for (let y = (H / 2) % u; y < H; y += u) g.fillRect(x - k, y - k, 2 * k, 2 * k);
    if (guide) pad.line(guide.p.slice(0, Math.max(2, Math.round(guide.p.length * guide.t))), '#ffffff66', 2.4, false, [8, 8]);
    const n = net; if (!n) return;
    const e = eye(n), shut = n.roll > 0.995;
    if (ball && n.roll > 0) { const m = P(W / 2, H / 2), r = n.v.r * e.k, on = ease(clamp(n.roll * 2 - 1, 0, 1)); if (on > 0) { glass(pad, m.x, m.y, r, on); g.globalAlpha = on; pad.line(oval(m.x, m.y, r, r), COL.yours, 3.6, true); pad.line(oval(m.x, m.y, r, r * K, PI, 2 * PI), '#ffffff66', 2.4, false, [6, 6]); pad.line(oval(m.x, m.y, r, r * K, 0, PI), '#ffffffbb', 2.4); g.globalAlpha = 1; } }
    const seen = F.pieces(n.v, at(n)).filter(q => q.part <= n.on && (q.part < 3 || n.rest > 0)).map(q => ({ ...q, s: q.p.map(e.to), d: q.p.reduce((t, p) => t + e.deep(p), 0) / q.p.length })).sort((a, b) => a.d - b.d);
    if (!(ball && n.roll >= 1)) for (const q of seen) {
      const c = q.base ? C2 : COL.yours; g.globalAlpha = ball ? 1 - ease(clamp(n.roll * 2 - 1, 0, 1)) : q.part === 3 ? n.rest : 1;
      if (fig === 'cone' && !q.base) { side(n, e, shut); continue; }
      // (opened, we see its inside; closed, a piece whose inside still shows is at the back)
      const back = !ball && n.roll > 0.4 && area(q.s) < 0;
      pad.path(q.s, true); g.fillStyle = q.base ? `${C2}55` : back ? 'rgba(24,84,112,.45)' : 'rgba(60,185,240,.4)'; g.fill();
      pad.line(q.s, shut && back ? `${c}88` : c, shut && back ? 2.8 : 3.4, true, shut && back ? [7, 7] : []);
    }
    g.globalAlpha = 1;
    if (!(n.roll > 0 && n.roll < 1) || !ball) for (const l of letters(n)) pad.line([e.to(l.a), e.to(l.b)], LET[l.n], hot === l.n ? 6 : 3.2, false, l.n === 'a' ? [] : [7, 7]);
    if (ball || fig === 'cone') { const l = letters(n).find(q => q.n === 'r'); if (l && !(ball && n.roll > 0 && n.roll < 1)) pad.dot(e.to(l.a), LET.r, 4); }
  };
  // the letters of the pieces that are there
  const letters = (n: Net): Letter[] => F.letters(n.v, at(n)).filter(l => n.on >= ((fig === 'cone' && l.n === 'r') || (fig === 'pyramid' && l.n === 's') ? 2 : 1));
  // the cone's side in strips: those at the back first
  const side = (n: Net, e: ReturnType<typeof eye>, shut: boolean) => {
    const { g } = pad, f = slice(n.v, n.roll), top = e.to(f(0, 0)), rim = Array.from({ length: RIM + 1 }, (_, i) => e.to(f(n.v.s, (2 * i) / RIM - 1))), way = rim.map((p, i) => (i < RIM ? (p.x - top.x) * (rim[i + 1].y - top.y) - (rim[i + 1].x - top.x) * (p.y - top.y) : 0));
    // (each run of strips that faces the same way is one piece: no seams between the strips)
    const runs: { a: number; b: number; back: boolean }[] = []; for (let i = 0; i < RIM; i++) { const back = way[i] > 0, l = runs[runs.length - 1]; if (l && l.back === back) l.b = i + 1; else runs.push({ a: i, b: i + 1, back }); }
    runs.sort((x, y) => Number(y.back) - Number(x.back)).forEach(q => { pad.path([top, ...rim.slice(q.a, q.b + 1)], true); g.fillStyle = q.back ? 'rgba(24,84,112,.75)' : 'rgba(60,185,240,.45)'; g.fill(); });
    for (const q of runs) pad.line(rim.slice(q.a, q.b + 1), shut && q.back ? '#45d0ff88' : COL.yours, shut && q.back ? 2.8 : 3.4, false, shut && q.back ? [7, 7] : []);
    // its two cut edges, and where it turns away from us
    if (!shut) { pad.line([top, rim[0]], COL.yours, 3.4); pad.line([top, rim[RIM]], COL.yours, 3.4); }
    for (let i = 1; i < runs.length; i++) { const j = [...runs].sort((x, y) => x.a - y.a)[i].a; pad.line([top, rim[j]], COL.yours, 3.4); }
  };
  const label = () => {
    const n = net; if (!n || !n.on || (n.roll > 0 && n.roll < 1) || (n.flip > 0 && n.rest > 0)) { pad.tags = []; return; }
    const e = eye(n), flat = n.roll === 0, all = F.pieces(n.v, at(n)).filter(q => q.part <= n.on && (q.part < 3 || n.rest)).map(q => { const s = q.p.map(e.to); return [...s, s[0]]; }).concat(letters(n).map(l => [e.to(l.a), e.to(l.b)])), dots = all.flatMap(q => q.slice(1).flatMap((p, i) => Array.from({ length: 12 }, (_, j) => P(mix(q[i].x, p.x, j / 11), mix(q[i].y, p.y, j / 11))))), ls = letters(n), t: Tag[] = ls.map(l => {
      const p = e.to(l.a), q = e.to(l.b), m = P((p.x + q.x) / 2, (p.y + q.y) / 2), [x] = l.shut;
      // (closed: outside it, beside the line it names)
      const near = dots.filter(d => (x ? Math.abs(d.y - m.y) < 14 * pad.k : Math.abs(d.x - m.x) < 34 * pad.k)), side = x ? Math.max(...near.map(d => d.x * x)) * x : Math.max(...near.map(d => d.y));
      return { at: flat ? m : x ? P(side, m.y) : P(m.x, side), t: `${l.n} = ${num(n.v[l.n])}`, c: LET[l.n], px: flat ? 16 : 17, to: flat ? l.flat : l.shut };
    });
    pad.place(t, all, { x: 3, y: 3, w: pad.W - 6, h: pad.H - 6 });
  };

  // ——— what a hand would draw at each step; dashed, it is the hint ———
  const job = (): Pt[] => {
    const { W, H } = pad, m = Math.min(W, H), x = W / 2, y = H / 2;
    if (step === 0 && fig === 'cone') { const R = Math.min(H * 0.5, W * 0.46), top = P(x, y - R * 0.5), w = PI / 3; return [top, ...Array.from({ length: 50 }, (_, i) => { const a = -w + (2 * w * i) / 49; return P(top.x - R * Math.sin(a), top.y + R * Math.cos(a)); }), top]; }
    if (step === 0 && ball) return oval(x, y, m * 0.27, m * 0.27, -1.9, 4.3);
    if (step === 0) { const h = m * 0.17; return [P(x - h, y - h), P(x + h, y - h), P(x + h, y + h), P(x - h, y + h), P(x - h, y - h)]; }
    const p = flatOf(net!.v, 2); return fig === 'cone' ? [...p.slice(4), ...p.slice(0, 7)] : [...p, p[0]];
  };
  const hint = () => { guide = { p: even(job(), 90), t: 0 }; void pad.tween(900, t => { if (guide) guide.t = t; }); };
  const named = (n: Neat | null) => (n ? `That is ${n.name}` : 'Too wavy to read');
  const units = (px: number, lo: number, hi: number) => clamp(Math.round(px / (Math.min(pad.W, pad.H) / 13)), lo, hi);
  const wait = async (f: () => boolean) => { while (!f()) await pad.rest(60); };
  /** a first piece is read: its numbers, and the stroke goes to its place in the net */
  const first = (raw: Pt[], v: Nums, b: string): Promise<void> => {
    net = { v, roll: 0, flip: 1, on: 0, rest: 0 }; want = { ...v }; const to = roundFrom(raw, flatOf(v, 1)), put = () => { guide = null; void pad.slide(raw, to, fig === 'pyramid' ? C2 : COL.yours).then(() => { if (net) net.on = 1; label(); }); }, w = b.split(' ')[0].replace(/\W/g, '');
    if (F.steps.length > 1) { step = 1; show(); const [q, h, hw] = F.steps[1]; return pad.tell('ok', b, `${q}: ${h.charAt(0).toLowerCase()}${h.slice(1)}`, [[w, put], [hw === 'Under' ? 'under' : hw, hint]]); }
    show(); return pad.tell('ok', b, '', [[w, put]]).then(() => wait(() => !!net?.on)).then(others);
  };
  /** the pieces that come by themselves, then it closes */
  const others = async () => {
    if (fig !== 'cone') { let there = false; await pad.tell('ok', ball ? 'Four of these cover the ball' : fig === 'cube' ? 'Five more, the same' : 'The other three are the same', '', [[ball ? 'cover' : fig === 'cube' ? 'more' : 'three', () => { const n = net!; pad.tags = []; n.on = 3; void pad.tween(1300, t => { n.rest = clamp(t * 4, 0, 1); n.flip = 1 - ease(t); }).then(() => { n.flip = 0; label(); there = true; }); }]]); await wait(() => there); }
    await pad.rest(600);
    let shut = false; await pad.tell('ok', ball ? 'Now they go around it' : fig === 'cone' ? 'Now it rolls up' : 'Now it folds up', '', [[ball ? 'go' : fig === 'cone' ? 'rolls' : 'folds', () => { void roll().then(() => { shut = true; }); }]]); await wait(() => shut);
    end();
  };
  const roll = (ms = 2200) => { pad.tags = []; return pad.tween(ms, t => { if (net) net.roll = ease(t); }).then(() => { if (net) net.roll = 1; label(); }); };
  const heat = (n: string) => { hot = n; pad.wake(); void pad.rest(1000).then(() => { if (hot === n) hot = null; pad.wake(); }); };
  const cues = (): Cue[] => (fig === 'cone' ? [['slice,', () => heat('s')], ['circle,', () => heat('r')]] : fig === 'pyramid' ? [['base,', () => heat('a')], ['triangles', () => heat('s')]] : [[ball ? 'circles' : 'squares', () => heat(F.v[0])]]);
  const end = () => { done = true; show(); pad.out({ drawn: true }); const [b, t] = F.out(net!.v); void pad.tell('ok', b, t, cues()); };
  const round = (raw: Pt[], r: Shape) => { if (r.oval && r.ok) return r.oval; const o = fitOval(even(raw, 96), false); return o && o.round >= 230 && o.off < 0.058 ? o : null; };

  const read = async (raw: Pt[]): Promise<void> => {
    const r = readShape(raw), n = r.ok ? neat(r) : null;
    if (step === 0) {
      if (ball) { const o = round(raw, r); if (!o || Math.max(o.rx, o.ry) / Math.min(o.rx, o.ry) > 1.4) return pad.nope(raw, o ? 'That is an oval' : named(n), 'A ball is round from every side: draw a circle.'); const R = units((o.rx + o.ry) / 2, 1, 6); return first(raw, { r: R }, `A circle: r = ${R}`); }
      if (fig === 'cone') {
        const q = fitSlice(raw), tri = r.tried.find(x => x.kind === 'triangle')?.off ?? 1; if (!q || (r.ok && (r.oval || r.kind === 'four') && r.off < q.off)) return pad.nope(raw, named(n), 'A slice, as of a pizza: two straight sides and a round one.');
        if (tri < q.off * 0.8 && n?.name === 'a triangle') return pad.nope(raw, 'That is a triangle', 'Of the three sides of a slice, one is round.');
        // (the whole r and s whose slice is nearest to the drawn one)
        const big = units(q.R, 3, 9); let best = { r: 1, s: big, d: 1e9 }; for (let s = Math.max(3, big - 1); s <= Math.min(9, big + 1); s++) for (let R = 1; R < s; R++) { const d = Math.abs((PI * R) / s - q.half) + Math.abs(s - big) * 0.05; if (d < best.d) best = { r: R, s, d }; }
        return first(raw, { r: best.r, s: best.s }, `The slice: s = ${best.s}`);
      }
      if (!n?.square && !(n?.name === 'a rectangle' && Math.max(n.w, n.h) / Math.min(n.w, n.h) < 1.4)) return pad.nope(raw, named(n), fig === 'cube' ? 'Each face of a cube is a square.' : 'The base is a square: four sides the same.');
      const a = units((n.w + n.h) / 2, 2, 9); return first(raw, fig === 'cube' ? { a } : { a, s: a }, `${fig === 'cube' ? 'A square' : 'The base'}: a = ${a}`);
    }
    const m = net!, e = eye(m); let put = false;
    if (fig === 'cone') {
      const o = round(raw, r), edge = flatOf(m.v, 1).slice(1), c = o && P(o.cx, o.cy), top = flatOf(m.v, 1)[0]; if (!o || !c) return pad.nope(raw, named(n), 'The base of a cone is a circle.');
      if (dist(c, top) < m.v.s * e.k * 1.02 || Math.min(...edge.map(p => dist(p, c))) > (o.rx + o.ry) / 2 + pad.H * 0.16) return pad.nope(raw, 'Not there', 'The circle sits under the round edge of the slice, and touches it.');
      await pad.tell('ok', `The circle: r = ${m.v.r}`, 'All the way around it is as long as the round edge of the slice.', [['The', () => { guide = null; void pad.slide(raw, roundFrom(raw, flatOf(m.v, 2)), C2).then(() => { m.on = 2; label(); put = true; }); }]]);
      await wait(() => put); return others();
    }
    // a triangle on one of the square's sides: how far it goes is s
    const q = flatOf(m.v, 1), sq = boxOf(q), f = r.fit && r.kind === 'triangle' && r.ok ? r.fit.c : null, b = boxOf(raw), mid = P(sq.x + sq.w / 2, sq.y + sq.h / 2), bc = P(b.x + b.w / 2 - mid.x, b.y + b.h / 2 - mid.y);
    if (!f) return pad.nope(raw, named(n), 'Each side of a pyramid is a triangle.');
    if (Math.max(Math.abs(bc.x), Math.abs(bc.y)) < sq.w * 0.5) return pad.nope(raw, 'Outside the square', 'The triangle stands on one of its sides and points away.');
    const lies = Math.abs(bc.x) > Math.abs(bc.y), tip = Math.max(...f.map(p => (lies ? Math.sign(bc.x) * (p.x - mid.x) : Math.sign(bc.y) * (p.y - mid.y)))) - sq.w / 2, s = clamp(Math.round(tip / e.k), Math.floor(m.v.a / 2) + 1, Math.max(3, 3 * m.v.a)), v = { a: m.v.a, s }, v0 = { ...m.v };
    // (it goes over to the front side, and the square with it, so that the whole net has room)
    want = { ...v }; pad.out({ vals: vals() });
    await pad.tell('ok', `The triangle: s = ${s}`, 'From the middle of the side to the tip.', [['The', () => { guide = null; pad.tags = []; void pad.tween(500, t => { m.v = { a: v.a, s: mix(v0.s, s, ease(t)) }; }); void pad.slide(raw, roundFrom(raw, flatOf(v, 2)), COL.yours).then(() => { m.v = v; m.on = 2; label(); put = true; }); }], ['middle', () => heat('s')]]);
    await wait(() => put); return others();
  };
  return {
    fit, paint, wipe, read,
    open: () => { show(); const [b, s, w] = F.steps[0]; void pad.tell('', touch && ball ? 'Draw a circle with your finger' : b, s, [[w, hint]]); },
    keeps: () => { keep = !!net && !done; return keep; },
    set: (n, x) => {
      if (!net || !want || !done) return; const m = net, a = { ...m.v }; want = { ...want, [n]: clamp(x, 1, 40) }; const b = { ...want }, no = F.bad(b); pad.stop(); m.flip = 0; m.on = 3; m.rest = 1;
      pad.out({ vals: vals(), drawn: true });
      if (no) { m.roll = 1; m.v = a; label(); heat(n); void pad.tell('no', 'These can’t be together', no); return; }
      pad.tags = []; pad.out({ head: [] }); void pad.tell('', `${n} = ${num(b[n])}`); const r0 = m.roll;
      void pad.tween(650, t => { m.roll = r0 * (1 - ease(t)); }).then(() => pad.tween(450, t => { m.v = Object.fromEntries(F.v.map(q => [q, mix(a[q], b[q], ease(t))])); })).then(() => { m.v = b; m.roll = 0; label(); return pad.rest(500); }).then(() => roll(1100)).then(end);
    },
    show: async how => {
      if (how === 'bad') return read(await pad.byHand(even(job(), 200).map((p, i) => P(p.x + 26 * pad.k * Math.sin(i / 4), p.y + 36 * pad.k * Math.cos(i / 5))), 4));
      for (let i = 0; i < F.steps.length; i++) {
        let hand: Promise<Pt[]> | null = null; const go = () => { guide = null; hand = pad.byHand(job(), Math.min(pad.W, pad.H) * 0.009); };
        if (how || i) { await pad.rest(i ? 500 : 50); go(); } else { const [b, s, w] = F.steps[0]; await pad.tell('', b, s, [[w, go]]); }
        await read(await hand!);
      }
    },
  };
};
