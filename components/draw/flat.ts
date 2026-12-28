// (it. 1144) Flat Shapes on the drawing board: any shape drawn in one go; which one it is, its letters measured from the drawing, then changed (model.ts)
import { boxOf, dist, even, neat, P, readShape, type Pt } from './engine';
import { FIG, type FigKind, type Nums } from './figures';
import { createModel, oval, type Model, type Start } from './model';
import { clamp, COL, type Kind, type Pad } from './pad';
import { roundFrom } from './pyth';

/** what Show me draws, one after the other: corners as parts of the board (null: a circle) */
const SHOWN: (number[][] | null)[] = [[[-0.3, 0.2], [0.28, 0.22], [-0.08, -0.24]], [[-0.3, 0.16], [0.18, 0.17], [0.32, -0.16], [-0.16, -0.17]], [[-0.32, 0.18], [0.32, 0.19], [0.14, -0.17], [-0.18, -0.18]], [[-0.3, 0.17], [0.3, 0.18], [0.31, -0.17], [-0.3, -0.18]], null];
export const flatKind = (pad: Pad, { touch, first }: { touch: boolean; first: number }): Kind => {
  let u = 30, model: Model | null = null, turn = first;
  const fit = () => { u = Math.min(pad.W, pad.H) / 13; model?.refit(); };
  const wipe = () => { model = null; pad.out({ verb: 'Draw', head: [{ t: 'a shape' }], vals: [] }); };
  const paint = () => { const { g, W, H, k } = pad; g.fillStyle = '#2b3c51'; for (let x = (W / 2) % u; x < W; x += u) for (let y = (H / 2) % u; y < H; y += u) g.fillRect(x - k, y - k, 2 * k, 2 * k); model?.paint(); };
  const un = (px: number) => Math.max(1, Math.round(px / u));
  const become = async (raw: Pt[], to: Pt[], kind: FigKind, v: Nums, at: Pt, extra: Start = {}) => {
    const name = FIG[kind].name; let there = false;
    pad.out({ verb: name, head: [] });
    await pad.tell('ok', `${/^[AEIOU]/.test(name) ? 'An' : 'A'} ${name.toLowerCase()}`, '', [[/^[AEIOU]/.test(name) ? 'An' : 'A', () => { void pad.slide(raw, to, COL.yours).then(() => { there = true; model = createModel(pad, kind, v, at, u, extra, (ok, b, t, cues) => { if (told) { void pad.tell(ok ? 'ok' : 'no', b, t, cues); } }); pad.out({ drawn: true, vals: model.vals() }); }); }]]);
    while (!there) await pad.rest(60);
    told = true; const [b, t] = FIG[kind].out(v); void pad.tell('ok', b, t);
  };
  let told = false;
  const read = async (raw: Pt[]) => {
    told = false;
    const r = readShape(raw, 1.1), n = r.ok ? neat(r) : null; if (!n || n.name === 'a line') return pad.nope(raw, n ? 'That is a line' : 'Too wavy to read', 'Go all the way around, back to where you started.');
    if (n.oval) { const o = n.oval, q = (o.rx + o.ry) / 2; return become(raw, roundFrom(raw, oval(o.cx, o.cy, q, q).slice(0, -1)), 'circle', { r: un(q) }, P(o.cx, o.cy)); }
    // the side that lies lowest is the base; the corners from it, left to right
    const p = n.pts, N = p.length; let low = 0; for (let i = 1; i < N; i++) if (p[i].y + p[(i + 1) % N].y > p[low].y + p[(low + 1) % N].y) low = i;
    let q = Array.from({ length: N }, (_, i) => p[(low + i) % N]); if (q[0].x > q[1].x) q = [q[1], q[0], ...q.slice(2).reverse()];
    const b = boxOf(p), at = P(b.x + b.w / 2, b.y + b.h / 2), d = (i: number, j: number) => dist(q[i], q[j]), to = roundFrom(raw, p);
    if (N === 3) { const v: Nums = { a: un(d(1, 2)), b: un(d(2, 0)), c: un(d(0, 1)) }, s = [v.a, v.b, v.c].sort((x, y) => x - y); if (s[0] + s[1] <= s[2]) { const big = ['a', 'b', 'c'].reduce((m, k) => (v[k] > v[m] ? k : m)); v[big] = s[0] + s[1] - 0.5; } return become(raw, to, 'triangle', v, at, { from: q }); }
    if (n.square) return become(raw, to, 'square', { a: un(n.w) }, at, { from: q });
    if (n.name === 'a rectangle') return become(raw, to, 'rectangle', { a: un(d(0, 1)), b: un(d(1, 2)) }, at, { from: q });
    const ang = (i: number, j: number) => (Math.atan2(q[j].y - q[i].y, q[j].x - q[i].x) * 180) / Math.PI, par = (x: number, y: number) => { const e = Math.abs(x - y) % 180; return Math.min(e, 180 - e); }, p1 = par(ang(0, 1), ang(3, 2)), p2 = par(ang(1, 2), ang(0, 3)), hh = Math.abs((q[0].y + q[1].y) / 2 - (q[2].y + q[3].y) / 2);
    if (p1 < 13 && p2 < 13) { const v: Nums = { a: un((d(0, 1) + d(2, 3)) / 2), b: un((d(1, 2) + d(3, 0)) / 2), h: 0 }; v.h = clamp(un(hh), 1, Math.max(1, v.b - 0.5)); return become(raw, to, 'parallelogram', v, at, { from: q, lean: Math.sign(q[3].x - q[0].x) || 1 }); }
    if (p1 < 14) { const flip = d(0, 1) < d(2, 3), B = Math.max(d(0, 1), d(2, 3)), s = Math.min(d(0, 1), d(2, 3)), v: Nums = { B: un(B), b: un(s), h: un(hh) }; if (v.b >= v.B) v.b = Math.max(1, v.B - 1); return become(raw, to, 'trapezoid', v, at, { from: flip ? [q[3], q[2], q[1], q[0]] : q, flip, off: clamp(Math.abs(q[3].x - q[0].x) / Math.max(1, B - s), 0, 1) }); }
    return pad.nope(raw, 'Four sides, none level with another', 'Try a parallelogram, its sides level two by two, or a trapezoid, one pair of them.');
  };
  const job = (): Pt[] => { const c = SHOWN[turn++ % SHOWN.length], m = Math.min(pad.W, pad.H), x = pad.W / 2, y = pad.H / 2; if (!c) return oval(x, y, m * 0.26, m * 0.25, -1.9, 4.25); const p = c.map(([a, b]) => P(x + a * m, y + b * m)), e = even([...p, p[0]], 160); return e.slice(0, 157); };
  return {
    fit, paint, wipe, read,
    open: () => { fit(); void pad.tell('', touch ? 'Draw a shape with your finger' : 'Draw a shape', 'In one go, all the way around. I say which one it is, and measure it.'); },
    hit: p => model?.hit(p) ?? null,
    set: (n, v) => model?.put(n, v),
    show: async how => {
      // (no shape at all: in and out, five times)
      if (how === 'bad') { const m = Math.min(pad.W, pad.H) * 0.25; return read(await pad.byHand(Array.from({ length: 200 }, (_, i) => { const a = (i / 199) * 6.1, r = m * (1 + 0.55 * Math.sin(5 * a)); return P(pad.W / 2 + r * Math.cos(a), pad.H / 2 + r * Math.sin(a)); }), 4)); }
      let hand: Promise<Pt[]> | null = null; const go = () => { hand = pad.byHand(job(), Math.min(pad.W, pad.H) * 0.009); };
      if (how) go(); else await pad.tell('', 'Watch', 'I draw a shape, a little shaky.', [['draw', go]]);
      return read(await hand!);
    },
  };
};
