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
  // the lines inside: the triangle to a side (r, r′, s) or to a corner (R, R′, e / l); (it. 1200) with the one to a corner the one to a side is always there
  // too — a little less strict (`m`), and the two of them apart
  const O = at([0, lo, 0]).p, O2 = at([0, hi, 0]).p, h: Seg = [O2, O];
  const inside = (side: boolean, l: boolean, m: number): { drop: Seg | null; slant: Seg; base: Seg; up: Seg } => {
    const want = (d: number, w: number) => need(d, w * m);
    let far: P2; // the end of r / R, in the base's own plane
    if (side) { const p = bp[v.fi], q = bp[(v.fi + 1) % n], ex = q[0] - p[0], ez = q[1] - p[1], t = -(p[0] * ex + p[1] * ez) / (ex * ex + ez * ez); far = [p[0] + ex * t, p[1] + ez * t]; } else far = bp[v.vi];
    const E = at([far[0], lo, far[1]]).p, E2 = at([far[0] * k, hi, far[1] * k]).p, F = at([far[0] * k, lo, far[1] * k]).p, base: Seg = [O, E];
    // (on a face we see: its slant solid)
    const front = side ? areas[v.fi] > 0 : areas[v.vi] > 0 || areas[(v.vi + n - 1) % n] > 0;
    if (!front) worst = Math.min(worst, m < 1 ? 0.7 : 0.05);
    const own = (i: number) => (side ? false : i === v.vi);
    const pts: P2[] = [O, O2];
    if (!l) pts.push(F);
    for (const q of pts) { lat.forEach((s, i) => { want(toSeg(q, s), q !== F ? 0.036 : own(i) ? 0.034 : 0.052); }); bot.forEach(s => want(toSeg(q, s), 0.03)); top.forEach(s => want(toSeg(q, s), 0.022)); }
    if (side) { lat.forEach(s => { want(toSeg(E, s), 0.034); want(toSeg(E2, s), 0.026); }); bot.forEach((s, i) => { if (i !== v.fi) want(toSeg(E, s), 0.03); want(toSeg(E2, s), 0.024); }); top.forEach((s, i) => { want(toSeg(E, s), 0.024); if (i !== v.fi) want(toSeg(E2, s), 0.016); }); }
    else { want(toSeg(E2, [E, E]), 0.05); }
    lat.forEach((s, i) => want(apart(h, s), own(i) ? 0.05 : 0.046));
    want(Math.hypot(E[0] - O[0], E[1] - O[1]), side ? 0.17 : 0.32); want(Math.hypot(E2[0] - O2[0], E2[1] - O2[1]), 0.08);
    const slant: Seg = l ? [O2, E] : [E2, E], drop: Seg | null = l ? null : [E2, F];
    if (!drop) { want(apart(slant, h), 0.05); lat.forEach(s => want(apart(slant, s), 0.045)); bot.forEach(s => want(apart(slant, s), 0.045)); }
    else {
      want(apart(drop, h), side ? 0.075 : 0.12); want(toSeg(F, [O, O]), side ? 0.07 : 0.12); want(toSeg(F, [E, E]), 0.045); want(apart(drop, slant), side ? 0.03 : 0.04);
      lat.forEach((s, i) => { if (!own(i)) { want(apart(drop, s), 0.036); want(apart(slant, s), 0.036); } });
    }
    [...bot].forEach((s, i) => { if (!(side && i === v.fi)) want(apart(base, s), 0.03); });
    return { drop, slant, base, up: [O2, E2] };
  };
  if (py === 'g' || py === 'inv') inside(true, false, 1);
  else {
    const a = inside(false, py === 'o', 1), b = inside(true, false, 0.85);
    if (a.drop && b.drop) need(apart(a.drop, b.drop), 0.07);
    need(apart(a.slant, b.slant), 0.07); if (b.drop) need(apart(a.slant, b.drop), 0.05); if (a.drop) need(apart(b.slant, a.drop), 0.05);
    need(apart(a.base, b.base), 0.07); need(apart(a.up, b.up), 0.04);
  }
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
  // (it. 1200) to a corner: the side for r and s of the two that look most the other way
  const away = (i: number): number[] => { const c = bp[i]; return [...Array(n).keys()].filter(j => Math.abs(mid(j) - mid(from.fi)) < 1e-3).map(j => { const p = bp[j], q = bp[(j + 1) % n], x = p[0] + q[0], z = p[1] + q[1]; return { j, c: (x * c[0] + z * c[1]) / (Math.hypot(x, z) * Math.hypot(...c)) }; }).sort((x, y) => x.c - y.c).slice(0, 2).map(q => q.j); };
  for (let da = -34; da <= 34; da += side ? 2 : 4) for (let dx = -8; dx <= 8; dx += side ? 2 : 4) {
    const ax = from.ax + dx; if (ax < 18 || ax > 36) continue;
    for (const i of alike) for (const fi of side ? [i] : away(i)) {
      const v: FrView = { ax, ay: from.ay + da, fi, vi: side ? from.vi : i };
      // (clear enough is clear enough: then the nearest to the turn picked)
      const s = Math.min(1.12, frScore(bp, k, H, py, v)) - (Math.abs(da) / 34) * 0.12 - (Math.abs(dx) / 8) * 0.06 - ((side ? i !== from.fi : i !== from.vi) ? 0.03 : 0);
      if (s > top) { top = s; best = v; }
    }
  }
  if (kept.size > 400) kept.clear();
  kept.set(key, best);
  return best;
}
