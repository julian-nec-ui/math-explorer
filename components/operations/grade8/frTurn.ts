// (it. 1109, Julian: "the foot of the line let straight down falls on an edge and we don't know which: turn it so that no point meets anything, for
// every pyramid, for any New Numbers") the first position of a pyramid with its top cut off, worked out for its own numbers. From the turn picked
// for its base (pyrBases `fr`), a little either way: the one where every point — the centres, the ends of r / R and of r′ / R′, the foot of the
// drop — stands clear of every line it is not on, where the lines inside and the edges stay apart, and no face is seen almost from its side
import { type FrView } from './pyrBases';

type P2 = [number, number]; type P3 = [number, number, number]; type Seg = [P2, P2];
export type FrKind = 'g' | 'D' | 'inv' | 'o';
// (it. 1110–1111, Julian: "the second height leans towards the centre, they don't look parallel") how far the eye is from a frustum: so far that
// what is parallel stays parallel, however it is turned. (At 1400, as for the other solids, its drop leaned 1.2 to 2.4 degrees by the height)
export const FR_DIST = 1e6;
const DIST = FR_DIST, RAD = Math.PI / 180;
const look = (ax: number, ay: number) => {
  const cx = Math.cos(ax * RAD), sx = Math.sin(ax * RAD), cy = Math.cos(ay * RAD), sy = Math.sin(ay * RAD);
  return ([x, y, z]: P3): { p: P2; z: number } => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx, k = DIST / (DIST - z2); return { p: [x1 * k, -y2 * k], z: z2 }; };
};
const toSeg = (q: P2, [a, b]: Seg): number => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t); };
// (how far two lines run from each other, all along the shorter way of looking)
const along = (s: Seg, o: Seg): number => { let d = 0; for (let i = 0; i <= 6; i++) { const u = i / 6; d += toSeg([s[0][0] + (s[1][0] - s[0][0]) * u, s[0][1] + (s[1][1] - s[0][1]) * u], o); } return d / 7; };
const apart = (s: Seg, o: Seg): number => Math.min(along(s, o), along(o, s));

// `bp`: the base's corners as drawn; `k`: the top's share of it; `H`: the height drawn. The score is the worst of all, 1 = clear
export function frScore(bp: P2[], k: number, H: number, py: FrKind, v: FrView): number {
  const n = bp.length, at = look(v.ax, v.ay), lo = -H / 2, hi = H / 2;
  const B = bp.map(q => at([q[0], lo, q[1]])), T = bp.map(q => at([q[0] * k, hi, q[1] * k])), all = [...B, ...T];
  const xs = all.map(q => q.p[0]), ys = all.map(q => q.p[1]), S = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 1.15);
  let worst = 9;
  const need = (d: number, want: number) => { const s = d / S / want; if (s < worst) worst = s; };
  const bot: Seg[] = B.map((q, i) => [q.p, B[(i + 1) % n].p]), top: Seg[] = T.map((q, i) => [q.p, T[(i + 1) % n].p]), lat: Seg[] = B.map((q, i) => [q.p, T[i].p]);
  // the sides seen, none of them a sliver
  const faceSeen = (i: number) => { const a = B[i].p, b = B[(i + 1) % n].p, c = T[(i + 1) % n].p, d = T[i].p, ar = ((c[0] - a[0]) * (d[1] - b[1]) - (d[0] - b[0]) * (c[1] - a[1])) / 2; return ar; };
  const turnSign = Math.sign(bp.reduce((s, q, i) => s + q[0] * bp[(i + 1) % n][1] - bp[(i + 1) % n][0] * q[1], 0));
  const areas = B.map((_, i) => faceSeen(i) * turnSign);
  areas.forEach((ar, i) => need(Math.abs(ar) / Math.hypot(lat[i][1][0] - lat[i][0][0], lat[i][1][1] - lat[i][0][1]), 0.075));
  // the corners off the other edges; the edges off each other
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (j !== i) { need(toSeg(B[i].p, lat[j]), 0.024); need(toSeg(T[i].p, lat[j]), 0.024); if (j > i) need(apart(lat[i], lat[j]), 0.042); }
      if (j !== i && (j + 1) % n !== i) { need(toSeg(B[i].p, bot[j]), 0.024); need(toSeg(T[i].p, top[j]), 0.02); }
      need(toSeg(B[i].p, top[j]), 0.024); need(toSeg(T[i].p, bot[j]), 0.024);
    }
  }
  // the lines inside
  const O = at([0, lo, 0]).p, O2 = at([0, hi, 0]).p, side = py === 'g' || py === 'inv';
  let far: P2; // the end of r / R, in the base's own plane
  if (side) { const p = bp[v.fi], q = bp[(v.fi + 1) % n], ex = q[0] - p[0], ez = q[1] - p[1], t = -(p[0] * ex + p[1] * ez) / (ex * ex + ez * ez); far = [p[0] + ex * t, p[1] + ez * t]; } else far = bp[v.vi];
  const E = at([far[0], lo, far[1]]).p, E2 = at([far[0] * k, hi, far[1] * k]).p, F = at([far[0] * k, lo, far[1] * k]).p;
  const h: Seg = [O2, O], base: Seg = [O, E];
  // (on a face we see: its slant solid)
  const front = side ? areas[v.fi] > 0 : areas[v.vi] > 0 || areas[(v.vi + n - 1) % n] > 0;
  if (!front) worst = Math.min(worst, 0.05);
  const own = (i: number) => (side ? false : i === v.vi);
  const pts: P2[] = [O, O2];
  if (py !== 'o') pts.push(F);
  for (const q of pts) { lat.forEach((s, i) => { need(toSeg(q, s), q !== F ? 0.036 : own(i) ? 0.034 : 0.052); }); bot.forEach(s => need(toSeg(q, s), 0.03)); top.forEach(s => need(toSeg(q, s), 0.022)); }
  if (side) { lat.forEach(s => { need(toSeg(E, s), 0.034); need(toSeg(E2, s), 0.026); }); bot.forEach((s, i) => { if (i !== v.fi) need(toSeg(E, s), 0.03); need(toSeg(E2, s), 0.024); }); top.forEach((s, i) => { need(toSeg(E, s), 0.024); if (i !== v.fi) need(toSeg(E2, s), 0.016); }); }
  else { need(toSeg(E2, [E, E]), 0.05); }
  lat.forEach((s, i) => need(apart(h, s), own(i) ? 0.05 : 0.046));
  need(Math.hypot(E[0] - O[0], E[1] - O[1]), side ? 0.17 : 0.32); need(Math.hypot(E2[0] - O2[0], E2[1] - O2[1]), 0.08);
  if (py === 'o') { const l: Seg = [O2, E]; need(apart(l, h), 0.05); lat.forEach(s => need(apart(l, s), 0.045)); bot.forEach(s => need(apart(l, s), 0.045)); }
  else {
    const drop: Seg = [E2, F], slant: Seg = [E2, E];
    need(apart(drop, h), side ? 0.075 : 0.12); need(toSeg(F, [O, O]), side ? 0.07 : 0.12); need(toSeg(F, [E, E]), 0.045); need(apart(drop, slant), side ? 0.03 : 0.04);
    lat.forEach((s, i) => { if (!own(i)) { need(apart(drop, s), 0.036); need(apart(slant, s), 0.036); } });
  }
  [...bot].forEach((s, i) => { if (!(side && i === v.fi)) need(apart(base, s), 0.03); });
  return worst;
}

const kept = new Map<string, FrView>();
export function frTurn(key: string, bp: P2[], k: number, H: number, py: FrKind, from: FrView): FrView {
  const was = kept.get(key); if (was) return was;
  if (frScore(bp, k, H, py, from) >= 1.12) { kept.set(key, from); return from; }
  const n = bp.length, side = py === 'g' || py === 'inv';
  // (the sides / corners as far from the centre as the one picked: the numbers in the text stay true)
  const mid = (i: number) => { const p = bp[i], q = bp[(i + 1) % n], ex = q[0] - p[0], ez = q[1] - p[1]; return Math.abs(p[0] * ez - p[1] * ex) / Math.hypot(ex, ez); }, rad = (i: number) => Math.hypot(...bp[i]);
  const alike = [...Array(n).keys()].filter(i => (side ? Math.abs(mid(i) - mid(from.fi)) : Math.abs(rad(i) - rad(from.vi))) < 1e-3);
  let best = from, top = -Infinity;
  for (let da = -34; da <= 34; da += 2) for (let dx = -8; dx <= 8; dx += 2) {
    const ax = from.ax + dx; if (ax < 18 || ax > 36) continue;
    for (const i of alike) {
      const v: FrView = { ax, ay: from.ay + da, fi: side ? i : from.fi, vi: side ? from.vi : i };
      // (clear enough is clear enough: then the nearest to the turn picked)
      const s = Math.min(1.12, frScore(bp, k, H, py, v)) - (Math.abs(da) / 34) * 0.12 - (Math.abs(dx) / 8) * 0.06 - ((side ? i !== from.fi : i !== from.vi) ? 0.03 : 0);
      if (s > top) { top = s; best = v; }
    }
  }
  if (kept.size > 400) kept.clear();
  kept.set(key, best);
  return best;
}
