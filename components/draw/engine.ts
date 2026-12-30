// (it. 1144, Julian: "from the gesture, find out what it is, with no AI — plain code") What did the hand mean? Plain geometry. Points are
// {x, y}; a graph's are already in graph units. Each kind is fitted by least squares; the nearest wins, the plainest when they lie as near
export type Pt = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number; diag: number };
export const P = (x: number, y: number): Pt => ({ x, y });
export const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);
export const lengthOf = (p: Pt[]): number => { let s = 0; for (let i = 1; i < p.length; i++) s += dist(p[i], p[i - 1]); return s; };
export const boxOf = (p: Pt[]): Box => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x); d = Math.max(d, q.y); } return { x: a, y: b, w: c - a, h: d - b, diag: Math.hypot(c - a, d - b) }; };
export const rms = (a: number[]): number => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);

/** n points the same distance apart along the stroke */
export const even = (p: Pt[], n: number): Pt[] => {
  const L = lengthOf(p);
  if (!L) return Array<Pt>(n).fill(p[0]);
  const out = [p[0]];
  let k = 1, a = p[0], left = L / (n - 1);
  while (out.length < n - 1 && k < p.length) {
    const d = dist(a, p[k]);
    if (d >= left) { const t = left / d; a = P(a.x + (p[k].x - a.x) * t, a.y + (p[k].y - a.y) * t); out.push(a); left = L / (n - 1); } else { left -= d; a = p[k++]; }
  }
  while (out.length < n) out.push(p[p.length - 1]);
  return out;
};
/** least squares: the c that make rows · c nearest to b */
export const solve = (rows: number[][], b: number[]): number[] | null => {
  const n = rows[0].length, M = Array.from({ length: n }, () => Array<number>(n + 1).fill(0));
  rows.forEach((r, i) => { for (let j = 0; j < n; j++) { for (let k = 0; k < n; k++) M[j][k] += r[j] * r[k]; M[j][n] += r[j] * b[i]; } });
  for (let i = 0; i < n; i++) {
    let m = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[m][i])) m = j;
    [M[i], M[m]] = [M[m], M[i]];
    if (Math.abs(M[i][i]) < 1e-9) return null;
    for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; }
  }
  return M.map((r, i) => r[n] / r[i]);
};

// ——— shapes ———
export type LineFit = { cx: number; cy: number; ux: number; uy: number; off: number; a: Pt; b: Pt };
export const fitLine = (p: Pt[]): LineFit => {
  const n = p.length, cx = p.reduce((s, q) => s + q.x, 0) / n, cy = p.reduce((s, q) => s + q.y, 0) / n;
  let xx = 0, xy = 0, yy = 0;
  for (const q of p) { xx += (q.x - cx) ** 2; xy += (q.x - cx) * (q.y - cy); yy += (q.y - cy) ** 2; }
  const t = Math.atan2(2 * xy, xx - yy) / 2, ux = Math.cos(t), uy = Math.sin(t), on = (q: Pt) => (q.x - cx) * ux + (q.y - cy) * uy, a = on(p[0]), b = on(p[n - 1]);
  return { cx, cy, ux, uy, off: rms(p.map(q => (q.x - cx) * uy - (q.y - cy) * ux)), a: P(cx + a * ux, cy + a * uy), b: P(cx + b * ux, cy + b * uy) };
};
export type Oval = { cx: number; cy: number; rx: number; ry: number; off: number; round: number };
/** an oval lying straight (`round`: a circle). Its `round` = how much of the way round the hand went, in degrees */
export const fitOval = (p: Pt[], round: boolean): Oval | null => {
  const b = boxOf(p), k = b.diag || 1, X0 = b.x + b.w / 2, Y0 = b.y + b.h / 2, q = p.map(o => P((o.x - X0) / k, (o.y - Y0) / k));
  let cx: number, cy: number, rx: number, ry: number;
  if (round) {
    const s = solve(q.map(o => [2 * o.x, 2 * o.y, 1]), q.map(o => o.x ** 2 + o.y ** 2));
    if (!s) return null;
    [cx, cy] = s; rx = ry = Math.sqrt(Math.max(1e-9, s[2] + cx * cx + cy * cy));
  } else {
    const s = solve(q.map(o => [o.x ** 2, o.y ** 2, o.x, o.y]), q.map(() => 1));
    if (!s || s[0] <= 0 || s[1] <= 0) return null;
    cx = -s[2] / 2 / s[0]; cy = -s[3] / 2 / s[1];
    const g = 1 + s[0] * cx * cx + s[1] * cy * cy;
    rx = Math.sqrt(g / s[0]); ry = Math.sqrt(g / s[1]);
  }
  const off = rms(q.map(o => (Math.hypot((o.x - cx) / rx, (o.y - cy) / ry) - 1) * Math.min(rx, ry)));
  const seen = new Set(q.map(o => Math.floor((Math.atan2((o.y - cy) / ry, (o.x - cx) / rx) + Math.PI) / (Math.PI / 18))));
  return { cx: X0 + cx * k, cy: Y0 + cy * k, rx: rx * k, ry: ry * k, off, round: seen.size * 10 };
};
export const segDist = (q: Pt, a: Pt, b: Pt) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q.x - a.x - t * dx, q.y - a.y - t * dy); };
const meet = (m: LineFit, n: LineFit): Pt | null => { const d = m.ux * n.uy - m.uy * n.ux; if (Math.abs(d) < 0.05) return null; const t = ((n.cx - m.cx) * n.uy - (n.cy - m.cy) * n.ux) / d; return P(m.cx + t * m.ux, m.cy + t * m.uy); };
const angleAt = (a: Pt, b: Pt, c: Pt) => { const u = Math.atan2(a.y - b.y, a.x - b.x) - Math.atan2(c.y - b.y, c.x - b.x), d = Math.abs(u) % (2 * Math.PI); return ((d > Math.PI ? 2 * Math.PI - d : d) * 180) / Math.PI; };
export type Corners = { c: Pt[]; off: number; angles: number[]; sides: number[] };
/** the corners: the points left when those that matter least are taken away, then each side drawn again through its own points */
export const fitCorners = (p: Pt[], k: number): Corners => {
  const v = p.map((q, i) => ({ ...q, i })), area = (a: Pt, b: Pt, c: Pt) => Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y));
  while (v.length > k) { let m = 0, s = 1e18; for (let i = 0; i < v.length; i++) { const e = area(v[(i + v.length - 1) % v.length], v[i], v[(i + 1) % v.length]); if (e < s) { s = e; m = i; } } v.splice(m, 1); }
  const sides = v.map((a, j) => { const b = v[(j + 1) % k], n = (b.i - a.i + p.length) % p.length, cut = Math.floor(n * 0.12), s: Pt[] = []; for (let t = cut; t <= n - cut; t++) s.push(p[(a.i + t) % p.length]); return s.length > 2 ? fitLine(s) : null; });
  const big = boxOf(p).diag, c = v.map((a, j) => { const m = sides[(j + k - 1) % k], n = sides[j], x = m && n && meet(m, n); return x && dist(x, a) < big * 0.2 ? x : P(a.x, a.y); });
  return { c, off: rms(p.map(q => Math.min(...c.map((a, j) => segDist(q, a, c[(j + 1) % k]))))) / big, angles: c.map((a, j) => angleAt(c[(j + k - 1) % k], a, c[(j + 1) % k])), sides: c.map((a, j) => dist(a, c[(j + 1) % k])) };
};
type Tried = { kind: 'line' | 'circle' | 'oval' | 'triangle' | 'four'; off: number; line?: LineFit; oval?: Oval; fit?: Corners };
export type Shape = Tried & { ok: boolean; match: number; tried: Tried[]; open: number };
/** all the shapes tried, the nearest wins. `give`: how forgiving (1 = as it is) */
export const readShape = (raw: Pt[], give = 1): Shape => {
  const p = even(raw, 96), b = boxOf(p), L = lengthOf(p), li = fitLine(p), open = dist(p[0], p[95]) / (b.diag || 1);
  const tried: Tried[] = [{ kind: 'line', off: li.off / (b.diag || 1) + (open < 0.6 ? 1 : 0), line: li }];
  if (open < 0.42 || L > b.diag * 1.5) {
    const o = fitOval(p, false), c = fitOval(p, true);
    if (o && o.round >= 230) tried.push(c && Math.max(o.rx, o.ry) / Math.min(o.rx, o.ry) < 1.28 ? { kind: 'circle', off: Math.min(o.off, c.off), oval: { ...c, rx: (o.rx + o.ry) / 2, ry: (o.rx + o.ry) / 2, cx: o.cx, cy: o.cy } } : { kind: 'oval', off: o.off, oval: o });
    const t = fitCorners(p, 3), q = fitCorners(p, 4);
    if (Math.min(...t.angles) > 14) tried.push({ kind: 'triangle', off: t.off, fit: t });
    // (four corners always lie nearer than three or a circle: they have to be real corners)
    if (Math.max(...q.angles) < 148 && Math.min(...q.sides) > L * 0.07) tried.push({ kind: 'four', off: q.off * 1.3 + 0.003, fit: q });
  }
  tried.sort((x, y) => x.off - y.off);
  const best = tried[0], ok = best.off < ((best.kind === 'line' ? 0.05 : 0.058) + 3 / (b.diag || 1)) * give; // (a small drawing: a few px of a finger's own width more)
  return { ...best, ok, match: Math.round(100 * Math.max(0, Math.min(1, 1 - best.off * 1.6))), tried, open };
};
export const turnTo = (c: Pt[], deg: number): Pt[] => { const m = P(c.reduce((s, q) => s + q.x, 0) / c.length, c.reduce((s, q) => s + q.y, 0) / c.length), a = (deg * Math.PI) / 180; return c.map(q => P(m.x + (q.x - m.x) * Math.cos(a) - (q.y - m.y) * Math.sin(a), m.y + (q.x - m.x) * Math.sin(a) + (q.y - m.y) * Math.cos(a))); };
export type Neat = { name: string; pts: Pt[]; closed: boolean; oval?: Oval; right: number; square: boolean; w: number; h: number };
/** the shape made neat: a right angle nearly right is right, a side nearly level is level */
export const neat = (r: Shape): Neat => {
  const out = (o: Partial<Neat> & { name: string }): Neat => ({ pts: [], closed: true, right: -1, square: false, w: 0, h: 0, ...o });
  if (r.line && r.kind === 'line') { let { a, b } = r.line; const t = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, near = Math.round(t / 90) * 90; if (Math.abs(t - near) < 7) [a, b] = turnTo([a, b], near - t); return out({ name: 'a line', pts: [a, b], closed: false }); }
  if (r.oval) return out({ name: r.kind === 'circle' ? 'a circle' : 'an oval', oval: r.oval });
  const f = r.fit!, k = f.c.length;
  let c = f.c;
  if (k === 3) {
    const ri = f.angles.findIndex(a => Math.abs(a - 90) < 12);
    if (ri >= 0) {
      const o = c[ri], a = c[(ri + 2) % 3], b = c[(ri + 1) % 3], u = Math.atan2(a.y - o.y, a.x - o.x), v = Math.atan2(b.y - o.y, b.x - o.x);
      let d = v - u; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      const g = ((Math.abs(d) - Math.PI / 2) / 2) * Math.sign(d), la = dist(a, o), lb = dist(b, o);
      c = c.slice(); c[(ri + 2) % 3] = P(o.x + la * Math.cos(u + g), o.y + la * Math.sin(u + g)); c[(ri + 1) % 3] = P(o.x + lb * Math.cos(v - g), o.y + lb * Math.sin(v - g));
    }
    let best = 90; for (let j = 0; j < k; j++) { const a = c[j], b = c[(j + 1) % k], t = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, d = t - Math.round(t / 90) * 90; if (Math.abs(d) < Math.abs(best)) best = d; }
    return out({ name: 'a triangle', pts: Math.abs(best) < 12 ? turnTo(c, -best) : c, right: ri });
  }
  if (f.angles.every(a => Math.abs(a - 90) < 20)) {
    const m = P(c.reduce((s, q) => s + q.x, 0) / 4, c.reduce((s, q) => s + q.y, 0) / 4);
    let w = (dist(c[0], c[1]) + dist(c[2], c[3])) / 2, h = (dist(c[1], c[2]) + dist(c[3], c[0])) / 2, t = Math.atan2(c[1].y - c[0].y + c[2].y - c[3].y, c[1].x - c[0].x + c[2].x - c[3].x);
    const near = (Math.round(t / (Math.PI / 2)) * Math.PI) / 2, square = Math.max(w, h) / Math.min(w, h) < 1.2;
    if (Math.abs(t - near) < 0.24) t = near;
    if (square) w = h = (w + h) / 2;
    const s = Math.sign((c[1].x - c[0].x) * (c[2].y - c[1].y) - (c[1].y - c[0].y) * (c[2].x - c[1].x)) || 1, U = P(Math.cos(t), Math.sin(t)), V = P(-U.y * s, U.x * s);
    return out({ name: square ? 'a square' : 'a rectangle', pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => P(m.x + (U.x * i * w + V.x * j * h) / 2, m.y + (U.y * i * w + V.y * j * h) / 2)), square, w, h });
  }
  return out({ name: 'a shape with four sides', pts: c });
};
