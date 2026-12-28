// (it. 1144) The figure after it was recognised: its letters on its edges, its numbers changed with − / + or typed, and it stretches to fit them. While the
// numbers can't be together (3, 4 and 5 are typed one by one) it waits as it was and says why. Its letters stand outside it, clear of every edge; a
// height also has its own measuring line beside the figure
import { boxOf, P, type Pt } from './engine';
import { C, corners, FIG, isRound, isSolid, K, LET, spread, type FigKind, type Nums } from './figures';
import { clamp, COL, ease, mix, num, type Cue, type Pad, type Val } from './pad';

export type Model = { kind: FigKind; want: Nums; v: Nums; paint: () => void; vals: () => Val[]; put: (n: string, x: number) => void; hit: (p: Pt) => string | null; refit: () => void };
export type Start = { turn?: number; from?: Pt[]; lean?: number; off?: number; flip?: boolean };
const PI = Math.PI, LINE = COL.yours, BACK = '#45d0ff88';
export const oval = (cx: number, cy: number, rx: number, ry: number, from = 0, to = 2 * PI, n = 72): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return P(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); });
const mid = (p: Pt, q: Pt) => P((p.x + q.x) / 2, (p.y + q.y) / 2);
/** a ball of glass */
export const glass = (pad: Pad, cx: number, cy: number, r: number, on = 1): void => { const { g } = pad, l = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); l.addColorStop(0, '#9be4ff'); l.addColorStop(0.45, '#3f9cc9'); l.addColorStop(1, '#123f57'); g.globalAlpha = 0.8 * on; g.fillStyle = l; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.globalAlpha = 1; };
/** a round body, from its base up to its top */
export const body = (pad: Pad, cx: number, yb: number, yt: number, Rb: number, Rt: number): void => {
  const { g } = pad, l = g.createLinearGradient(cx - Rb, 0, cx + Rb, 0); l.addColorStop(0, '#5cc3ee'); l.addColorStop(0.35, '#3f94bd'); l.addColorStop(1, '#1c5672'); g.globalAlpha = 0.62; g.fillStyle = l; pad.path([...oval(cx, yb, Rb, Rb * K, 0, PI), ...oval(cx, yt, Rt, Rt * K, PI, 0)], true); g.fill();
  if (Rt > 1) { pad.path(oval(cx, yt, Rt, Rt * K), true); g.fillStyle = '#8fdcff'; g.fill(); }
  g.globalAlpha = 1;
};

export const createModel = (pad: Pad, kind: FigKind, v0: Nums, at: Pt, k0: number, start: Start, tell: (ok: boolean, b: string, s: string, cues: Cue[]) => void): Model => {
  const F = FIG[kind], lean = start.lean ?? 1, off = start.off ?? 0.5;
  let v = { ...v0 }, want = { ...v0 }, s = { ...v0 }, k = k0, cx = at.x, cy = at.y, turn = start.turn ?? 0.6, grown = 0, hot: string | null = null, hotN = 0, move = 0, letters = 0;
  let tags: { n: string; x: number; y: number; w: number; h: number }[] = [];
  const fit = (q: Nums) => { const [w, h] = spread(kind, q), room = isSolid(kind) && !isRound(kind) ? 0.68 : 0.64; return Math.min((pad.W * room) / w, ((pad.H - 86 * pad.k) * 0.9) / h); };
  const heat = (n: string) => { hot = n; const my = ++hotN; void pad.rest(900).then(() => { if (my === hotN) { hot = null; pad.wake(); } }); pad.wake(); };
  // (it swings a little, so its depth is seen; then it rests)
  const swing = () => { if (!isSolid(kind) || kind === 'sphere' || isRound(kind)) return; const t0 = turn; void pad.tween(16000, t => { turn = t0 + 0.2 * Math.sin(t * 4 * PI) * Math.min(1, t * 6, (1 - t) * 6); }); };
  const words = (): [string, string, Cue[]] => { const [b, t] = F.out(v), at0 = t.split(' ')[0].replace(/[^\p{L}\p{N}.²³]/gu, ''); return [b, t, [[at0 || t[0], () => { F.v.forEach((n, i) => { void pad.rest(1 + i * 700).then(() => heat(n)); }); }]]]; };
  const grow = async () => { const a = P(cx, cy), k1 = fit(v); await pad.tween(700, t => { const e = ease(t); grown = t; k = mix(k0, k1, e); cx = mix(a.x, pad.W / 2, e); cy = mix(a.y, pad.H / 2, e); letters = clamp(t * 3 - 2, 0, 1); }); letters = 1; swing(); };
  void grow();
  tell(true, ...words());

  const tag = (n: string, x: number, y: number) => { const t = `${n} = ${num(v[n] ?? 0)}`, px = hot === n ? 20 : 17; pad.g.font = `700 ${px * pad.k}px Inter, system-ui, sans-serif`; const w = pad.g.measureText(t).width + 10 * pad.k, h = 26 * pad.k; tags.push({ n, x: clamp(x, w / 2 + 3, pad.W - w / 2 - 3), y: clamp(y, h / 2 + 3, pad.H - h / 2 - 3), w, h }); };
  const edge = (p: Pt, q: Pt, n: string, dash = false) => pad.line([p, q], LET[n], hot === n ? 6 : 3.3, false, dash ? [7, 7] : []);
  // a height's own measuring line, at the left of the figure
  const ruler = (x: number, y0: number, y1: number) => { const e = 5 * pad.k; pad.line([P(x, y0), P(x, y1)], LET.h, hot === 'h' ? 3.4 : 1.8); for (const y of [y0, y1]) pad.line([P(x - e, y), P(x + e, y)], LET.h, 1.8); tag('h', x - (24 + 5 * num(v.h).length) * pad.k, (y0 + y1) / 2); };
  const paint = () => {
    const { g } = pad; tags = [];
    if (kind === 'sphere') { const r = s.r * k; glass(pad, cx, cy, r); pad.line(oval(cx, cy, r, r), LINE, 3.8, true); pad.line(oval(cx, cy, r, r * K, PI, 2 * PI), '#ffffff66', 2.4, false, [6, 6]); pad.line(oval(cx, cy, r, r * K, 0, PI), '#ffffffbb', 2.4); edge(P(cx, cy), P(cx + r, cy), 'r'); pad.dot(P(cx, cy), LET.r, 4.5); tag('r', cx, cy + r + 20 * pad.k); }
    else if (isRound(kind)) {
      const Rb = (s.R ?? s.r) * k, Rt = (kind === 'cylinder' ? s.r : kind === 'cone' ? 0 : s.r) * k, h = s.h * k * C, yb = cy + h / 2, yt = cy - h / 2, n = kind === 'cutcone' ? 'R' : 'r';
      body(pad, cx, yb, yt, Rb, Rt);
      pad.line(oval(cx, yb, Rb, Rb * K, PI, 2 * PI), BACK, 2.8, false, [6, 7]); pad.line(oval(cx, yb, Rb, Rb * K, 0, PI), LINE, 3.8); if (Rt > 1) pad.line(oval(cx, yt, Rt, Rt * K), LINE, 3.8, true); for (const d of [-1, 1]) pad.line([P(cx + d * Rb, yb), P(cx + d * Rt, yt)], LINE, 3.8);
      edge(P(cx, yb), P(cx, yt), 'h', true); edge(P(cx, yb), P(cx + Rb, yb), n); ruler(cx - Rb - 16 * pad.k, yb, yt); tag(n, cx + Rb * 0.5, yb + Rb * K + 20 * pad.k);
      if (kind === 'cutcone') { edge(P(cx, yt), P(cx + Rt, yt), 'r'); tag('r', cx + Rt / 2, yt - Rt * K - 18 * pad.k); }
    } else if (isSolid(kind)) solid();
    else if (kind === 'circle') { const r = s.r * k; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#45d0ff26'; g.fill(); pad.line(oval(cx, cy, r, r), LINE, 3.8, true); edge(P(cx, cy), P(cx + r, cy), 'r'); pad.dot(P(cx, cy), LET.r, 4.5); tag('r', cx + r / 2, cy - 20 * pad.k); }
    else flat();
    if (letters > 0) { g.globalAlpha = letters; for (const t of tags) pad.word(`${t.n} = ${num(v[t.n] ?? 0)}`, t.x, t.y, LET[t.n], hot === t.n ? 20 : 17); g.globalAlpha = 1; }
  };
  // four corners down, four up; a face is seen or not by the way its corners go round
  const solid = () => {
    const { g } = pad, box = kind === 'cube' || kind === 'cuboid', cut = kind === 'cutpyramid', a = (s.A ?? s.a) / 2, b = box ? (s.b ?? s.a) / 2 : a, h = box ? s.c ?? s.a : s.h, ta = kind === 'pyramid' ? 0 : cut ? s.a / 2 : a, tb = kind === 'pyramid' ? 0 : cut ? s.a / 2 : b;
    const V = (x: number, y: number, z: number) => { const X = x * Math.cos(turn) + z * Math.sin(turn), Z = -x * Math.sin(turn) + z * Math.cos(turn); return P(cx + X * k, cy + ((h / 2 - y) * C + Z * K) * k); };
    const lo = [[-a, b], [a, b], [a, -b], [-a, -b]].map(([x, z]) => V(x, 0, z)), up = [[-ta, tb], [ta, tb], [ta, -tb], [-ta, -tb]].map(([x, z]) => V(x, h, z)), faces = [[...lo].reverse(), up, ...lo.map((p, i) => [p, lo[(i + 1) % 4], up[(i + 1) % 4], up[i]])];
    const area = (f: Pt[]) => f.reduce((q, p, i) => q + p.x * f[(i + 1) % f.length].y - f[(i + 1) % f.length].x * p.y, 0), seen = faces.map(f => area(f) < -1);
    faces.map((f, i) => ({ f, i })).sort((x, y) => Number(seen[x.i]) - Number(seen[y.i])).forEach(({ f, i }) => { pad.path(f, true); g.fillStyle = seen[i] ? `rgba(60,185,240,${[0.2, 0.62, 0.5, 0.36, 0.5, 0.36][i]})` : 'rgba(24,84,112,.35)'; g.fill(); });
    const E: [Pt, Pt, boolean][] = [...lo.map((p, i): [Pt, Pt, boolean] => [p, lo[(i + 1) % 4], seen[0] || seen[i + 2]]), ...(ta ? up.map((p, i): [Pt, Pt, boolean] => [p, up[(i + 1) % 4], seen[1] || seen[i + 2]]) : []), ...lo.map((p, i): [Pt, Pt, boolean] => [p, up[i], seen[i + 2] || seen[((i + 3) % 4) + 2]])];
    for (const [p, q, on] of E) if (!on) pad.line([p, q], BACK, 2.8, false, [7, 7]);
    for (const [p, q, on] of E) if (on) pad.line([p, q], LINE, 3.8);
    const out = (n: string, p: Pt, q: Pt, d = 24) => { edge(p, q, n); const c = mid(p, q), w = P(c.x - cx, c.y - cy), l = Math.hypot(w.x, w.y) || 1, far = d * pad.k + Math.abs(w.x / l) * (12 + 5 * num(v[n]).length) * pad.k; tag(n, c.x + (w.x / l) * far, c.y + (w.y / l) * d * pad.k); };
    if (box) { out('a', lo[0], lo[1]); if (kind === 'cuboid') { out('b', lo[1], lo[2]); out('c', lo[0], up[0]); } return; }
    const foot = V(0, 0, 0), top = V(0, h, 0); edge(foot, top, 'h', true); ruler(boxOf([...lo, ...up]).x - 16 * pad.k, foot.y, top.y); out(cut ? 'A' : 'a', lo[0], lo[1]);
    if (ta) { edge(up[0], up[1], 'a'); const c = boxOf(up); tag('a', c.x + c.w / 2, c.y - 18 * pad.k); }
  };
  const flat = () => {
    const { g } = pad, raw = corners(kind, s, lean, off), x0 = Math.min(...raw.map(p => p[0])), x1 = Math.max(...raw.map(p => p[0])), y1 = Math.max(...raw.map(p => p[1])), from = start.from;
    let q = raw.map(([x, y]) => P(cx + (x - (x0 + x1) / 2) * k, cy - (start.flip ? y1 - y : y) * k + (y1 / 2) * k));
    if (from && grown < 1) q = q.map((p, i) => P(mix(from[i].x, p.x, ease(grown)), mix(from[i].y, p.y, ease(grown))));
    pad.path(q, true); g.fillStyle = '#45d0ff26'; g.fill(); pad.line(q, LINE, 3.8, true);
    const c = P(q.reduce((t, p) => t + p.x, 0) / q.length, q.reduce((t, p) => t + p.y, 0) / q.length);
    const side = (n: string, p: Pt, r: Pt) => { edge(p, r, n); const e = mid(p, r); let nx = r.y - p.y, ny = p.x - r.x; const l = Math.hypot(nx, ny) || 1; if ((e.x - c.x) * nx + (e.y - c.y) * ny < 0) { nx = -nx; ny = -ny; } tag(n, e.x + (nx / l) * (30 + 4 * num(v[n]).length) * pad.k, e.y + (ny / l) * 22 * pad.k); };
    if (kind === 'triangle') { side('c', q[0], q[1]); side('a', q[1], q[2]); side('b', q[2], q[0]); }
    else if (kind === 'rectangle') { side('a', q[0], q[1]); side('b', q[1], q[2]); }
    else if (kind === 'square') side('a', q[0], q[1]);
    else {
      const f = q[3], g0 = P(f.x, q[0].y); edge(f, g0, 'h', true); const b = boxOf(q); ruler(b.x - 16 * pad.k, q[0].y, f.y);
      if (kind === 'parallelogram') { side('a', q[0], q[1]); side('b', q[1], q[2]); } else { side('B', q[0], q[1]); side('b', q[2], q[3]); }
    }
  };
  const vals = (): Val[] => F.v.map(n => ({ n, v: want[n], c: LET[n], lo: 1, hi: 99, fine: 0.1, off: !!F.bad?.(want) }));
  return {
    kind, get want() { return want; }, get v() { return v; }, paint, vals,
    hit: p => tags.find(t => Math.abs(t.x - p.x) < t.w / 2 + 8 && Math.abs(t.y - p.y) < t.h / 2 + 10)?.n ?? null,
    refit: () => { k = fit(v); cx = pad.W / 2; cy = pad.H / 2; },
    put: (n, x) => {
      want = { ...want, [n]: x };
      const no = F.bad?.(want); pad.out({ vals: vals() });
      if (no) { heat(n); tell(false, 'These can’t be together', no, []); return; }
      v = { ...want }; pad.out({ vals: vals() });
      const from = { ...s }, a = k, b = fit(v), my = ++move; grown = 1; letters = 1; start.from = undefined; cx = pad.W / 2; cy = pad.H / 2;
      void pad.tween(420, t => { if (my !== move) return; const e = ease(t); for (const q of F.v) s = { ...s, [q]: mix(from[q], v[q], e) }; k = mix(a, b, e); });
      heat(n); swing(); const [w, t] = F.out(v); tell(true, w, t, []);
    },
  };
};
