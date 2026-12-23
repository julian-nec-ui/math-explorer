"use client";

// (it. 951, Julian — mock-up "Volume: turn the shapes", How it is built) How each shape is built, animated: a flat figure
// (light yellow) moved or turned into the solid — lift a circle (cylinder), spin a rectangle; lift a shrinking circle,
// spin a triangle, carve it out of a cylinder (cone); grow and shrink a circle, spin a half circle (sphere); point → line
// → square → cube; lift a shrinking square, stack thinner layers (pyramid). With voice and words (or one of them); every
// word turns green as the voice says it (onboundary; a steady timer when the voice doesn't report). The next step only
// once the animation is done and the voice has finished its sentence. The frames are drawn by VolSpin (`frame`)
import { bringFigure } from './bringFig';
import { wakeHold } from '../../explorer/wakeLock';
import { useVoiceOn, useVoiceOnly, useVoiceProg, voiceAllowed, voiceHush, voiceResume, voiceSay } from '../../explorer/voice';
import { VoiceControls } from '../../explorer/VoiceControls';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { type VolT } from './volGeo';
import { VO_COL, dims, pyrPts, type BFace, type BFrame, type Turn, type V3 } from './VolSpin';
import { type PyrBase } from './pyrBases';

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const frus = (r0: number, r1: number, y0: number, y1: number, th = 2 * Math.PI, n = 48): BFace[] => {
  const F: BFace[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * th, b = ((i + 1) / n) * th, m = (a + b) / 2, dy = y1 - y0, dr = r0 - r1, L = Math.hypot(dy, dr) || 1;
    F.push({ p: [[r0 * Math.cos(a), y0, r0 * Math.sin(a)], [r0 * Math.cos(b), y0, r0 * Math.sin(b)], [r1 * Math.cos(b), y1, r1 * Math.sin(b)], [r1 * Math.cos(a), y1, r1 * Math.sin(a)]], n: [(Math.cos(m) * dy) / L, dr / L, (Math.sin(m) * dy) / L] });
  }
  return F;
};
const sqf = (s0: number, s1: number, y0: number, y1: number): BFace[] => {
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return c.map(([x0, z0], i) => {
    const [x1, z1] = c[(i + 1) % 4], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, dy = y1 - y0, dr = s0 - s1, L = Math.hypot(dy, dr) || 1;
    return { p: [[x0 * s0, y0, z0 * s0], [x1 * s0, y0, z1 * s0], [x1 * s1, y1, z1 * s1], [x0 * s1, y1, z0 * s1]] as V3[], n: [(mx * dy) / L, dr / L, (mz * dy) / L] as V3 };
  });
};
// (it. 1059) a polygon's frustum: its sides, the base's corners × m0 at y0 up to × m1 at y1
const polyFr = (bp: number[][], m0: number, m1: number, y0: number, y1: number): BFace[] => bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return face([[q[0] * m0, y0, q[1] * m0], [w[0] * m0, y0, w[1] * m0], [w[0] * m1, y1, w[1] * m1], [q[0] * m1, y1, q[1] * m1]], [0, (y0 + y1) / 2 - 1e-3, 0]); });
const circ = (r: number, y: number, th = 2 * Math.PI, n = 48, centre = false): V3[] => { const p = [...Array(n + 1)].map((_, i) => [r * Math.cos((i / n) * th), y, r * Math.sin((i / n) * th)] as V3); return centre ? [[0, y, 0], ...p] : p; };
const sq = (s: number, y: number): V3[] => [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]];
const ball = (R: number, top: number, th = 2 * Math.PI, nn = 32, layers = 22): BFace[] => { const F: BFace[] = []; for (let i = 0; i < layers; i++) { const y0 = -R + ((top + R) * i) / layers, y1 = -R + ((top + R) * (i + 1)) / layers; F.push(...frus(Math.sqrt(Math.max(0, R * R - y0 * y0)), Math.sqrt(Math.max(0, R * R - y1 * y1)), y0, y1, th, nn)); } return F; };
// a rim: its back half dashed (VolSpin works out which half faces away, at every turn)
const rim = (r: number, y: number) => ({ p: circ(r, y).slice(0, 48), closed: true, ring: true });
const axis = (lo: number, hi: number) => ({ p: [[0, lo - 10, 0], [0, hi + 16, 0]] as V3[], c: '#ffffff', w: 1.3, front: () => false });

// (it. 996) a step's drawing gets how far it is (x, 0 … 1) and how many of its words have been said (w) — what a word
// names is drawn when that word is said
type Step = [number, string, (x: number, w: number) => BFrame];
type Ln = NonNullable<BFrame['lines']>[number];
// (it. 961, Julian: nothing may pop up) the part of a path drawn so far (0 … 1 of its length); a closed path is closed
// only once it is drawn whole
const part = (p: V3[], x: number, closed = false): V3[] => {
  const P = closed ? [...p, p[0]] : p;
  if (x >= 1) return P;
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1], q[2] - P[i][2]));
  let left = seg.reduce((u, v) => u + v, 0) * Math.max(0, x);
  const out: V3[] = [P[0]];
  for (let i = 0; i < seg.length; i++) {
    if (left >= seg[i]) { out.push(P[i + 1]); left -= seg[i]; continue; }
    const f = seg[i] ? left / seg[i] : 0, a = P[i], b = P[i + 1];
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
    break;
  }
  return out;
};
const sub = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
// a line drawn in: x 0 … 1 (nothing at 0)
const dr = (l: Ln, x: number): Ln[] => (x <= 0.001 ? [] : x >= 1 ? [l] : [{ ...l, p: part(l.p, x, !!l.closed), closed: false }]);
const fd = (F: BFace[], o: number): BFace[] => F.map(f => ({ ...f, o: (f.o ?? 1) * o }));
const tint = (F: BFace[], c: string): BFace[] => F.map(f => ({ ...f, c }));
// a face's normal, turned away from `c` (a point inside the solid)
const face = (p: V3[], c: V3 = [0, 0, 0]): BFace => {
  const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], v = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
  let n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const m = p.reduce((q, w) => [q[0] + w[0] / p.length, q[1] + w[1] / p.length, q[2] + w[2] / p.length] as V3, [0, 0, 0] as V3);
  if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) + n[2] * (m[2] - c[2]) < 0) n = [-n[0], -n[1], -n[2]];
  const L = Math.hypot(...n) || 1;
  return { p, n: [n[0] / L, n[1] / L, n[2] / L] };
};
const UP: V3 = [0, 1, 0], DOWN: V3 = [0, -1, 0];
const CORN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
// the outward direction of the square's i-th side (from corner i to corner i + 1)
const SIDE: V3[] = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];

// (it. 1033, Julian: "a common one for all: the shape drawn as if by a hand you don't see … the hidden edges dotted") Draw, the
// first way of every shape: its base drawn line by line, then its sides growing from the base together until they meet (a
// point, the top's outline), the hidden edges dotted (VolSpin, from their faces' normals), and only then the glass filling in
export function waysOf(t: VolT, r: number, h: number, a: number, pb?: PyrBase, view: Turn = { ax: 0.35, ay: 0.35, az: 0 }, b = 0): Record<string, Step[]> {
  if (t === 5 || t === 6) return { Draw: frDraw(t, r, h, a, b, view, pb), Print: printWay(t, r, h, a, pb, view, b), ...frOld(t, r, h, a, b, pb) };
  return { Draw: drawWay(t, r, h, a, pb, view), Print: printWay(t, r, h, a, pb, view), ...waysOld(t, r, h, a, pb, view) };
}
// (it. 1039, Julian: "a kind of 3D printing … the layers come from above, like a stack of coins let fall") Print: the shape
// built of coins, all the same thickness, dropped from above one after another. A coin falling is, at every height, as wide
// as the shape there — through a ball it grows to the middle and shrinks again before it lands — and lands as its own
// layer, with a little bounce. The shape stays drawn faintly meanwhile, so the growing and shrinking can be seen to follow it
function printWay(t: VolT, r: number, h: number, a: number, pb: PyrBase | undefined, view: Turn, b = 0): Step[] {
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 4 || t === 6 ? pb : undefined, b);
  const N = t === 3 ? Math.max(4, Math.min(10, a)) : 10;
  const yb = t === 2 ? -R : t === 3 ? -A : -H / 2, yt = t === 2 ? R : t === 3 ? A : H / 2, dy = (yt - yb) / N, sky = yt + dy * 1.2;
  const bp: number[][] = t === 3 ? CORN.map(([i, j]) => [i * A, j * A]) : t === 4 || t === 6 ? pyrPts(pb, a, A) : [];
  // (it. 1058) the frustums: the cone's coins round, from R down to r; the pyramid's square, from a down to b
  const round = t <= 2 || t === 5, ref = round ? R : 1, lowest = 0.08;
  // (how wide the shape is at height y: a radius, or the base's size times a factor; above it, as at its top — never less than a
  // little coin)
  const size = (y0: number) => {
    const y = Math.min(y0, yt), v = t === 0 ? R : t === 1 ? R * (1 - (y - yb) / H) : t === 2 ? Math.sqrt(Math.max(0, R * R - y * y)) : t === 3 ? 1 : t === 5 ? R - ((R - RB) * (Math.max(y, yb) - yb)) / H : t === 6 ? 1 - ((1 - RB / A) * (Math.max(y, yb) - yb)) / H : 1 - (y - yb) / H;
    return Math.max(ref * lowest, v);
  };
  // (the shape's real width there, a point at a tip)
  const real = (y: number) => (t === 1 ? R * Math.max(0, 1 - (y - yb) / H) : t === 2 ? Math.sqrt(Math.max(0, R * R - y * y)) : t === 4 ? Math.max(0, 1 - (y - yb) / H) : size(y));
  const ring = (m: number, y: number): V3[] => (round ? circ(m, y) : [...bp, bp[0]].map(q => [q[0] * m, y, q[1] * m] as V3));
  // (it. 1040, Julian: "the last piece of the cone exactly as it is, not a cylinder — the pyramids, anything that narrows") a coin
  // is the shape's own slice: m0 wide at its bottom (y0), m1 at its top — the cone's last one its tip
  const coin = (m0: number, m1: number, y0: number, shade: number): BFace[] => {
    const y1 = y0 + dy, c: V3 = [0, (y0 + y1) / 2, 0];
    const sides = round ? frus(m0, m1, y0, y1, 2 * Math.PI, 40) : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return face([[q[0] * m0, y0, q[1] * m0], [w[0] * m0, y0, w[1] * m0], [w[0] * m1, y1, w[1] * m1], [q[0] * m1, y1, q[1] * m1]], c); });
    return fd(m1 > ref * 0.02 ? [...sides, { p: ring(m1, y1).slice(0, -1), n: UP }] : sides, shade);
  };
  const ON = () => true;
  const edge = (m: number, y: number, o = 1): Ln => ({ p: ring(m, y), c: '#ffffffb0', w: 1.1, front: ON, o });
  const slot = (k: number) => yb + k * dy, shadeOf = (k: number, even = 0) => (k % 2 ? 0.8 + 0.2 * even : 1);
  // (landed: their slices exactly; `even` 0 … 1 the stripes and seams fade — the end, where they melt into one shape)
  const landed = (k: number, even = 0): { faces: BFace[]; lines: Ln[] } => ({
    faces: [...Array(k)].flatMap((_, i) => coin(real(slot(i)), real(slot(i) + dy), slot(i), shadeOf(i, even) * (1 - even))),
    lines: [...Array(k)].flatMap((_, i) => (real(slot(i) + dy) > ref * 0.02 ? [edge(real(slot(i) + dy), slot(i) + dy, 0.55 * (1 - even))] : [])),
  });
  // (coin k, u 0 … 1: falls (eased in, as a weight does) for 82% of the time, then bounces once and settles)
  const falling = (k: number, u: number) => {
    const f = sub(u, 0, 0.82), y = sky + (slot(k) - sky) * f * f, b = u > 0.82 ? Math.sin(sub(u, 0.82, 1) * Math.PI) * dy * 0.35 * (1 - sub(u, 0.82, 1)) : 0;
    const yy = y + b, m0 = u >= 1 ? real(slot(k)) : size(yy), m1 = u >= 1 ? real(slot(k) + dy) : Math.min(m0, Math.max(real(yy + dy), size(yy + dy) * (yy + dy > yt ? 0.6 : 1)));
    return { faces: coin(m0, m1, yy, shadeOf(k)), lines: m1 > ref * 0.02 ? [edge(m1, yy + dy)] : [], y: yy, m0, m1 };
  };
  // (the shape, faint: its outline, so the coins can be seen to follow it)
  const solid: BFace[] = t === 5 ? frus(R, RB, yb, yt) : t === 6 ? polyFr(bp, 1, RB / A, yb, yt) : t === 0 ? frus(R, R, yb, yt) : t === 1 ? frus(R, 0, yb, yt) : t === 2 ? ball(R, R) : t === 3 ? sqf(A, A, yb, yt) : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return face([[q[0], yb, q[1]], [w[0], yb, w[1]], [0, yt, 0]]); });
  const ghost: BFace[] = fd(solid, 0.14);
  const outline: Ln[] = t === 5 ? [{ ...rim(R, yb), o: 0.5 }, { ...rim(RB, yt), o: 0.5 }] : t === 0 ? [{ ...rim(R, yb), o: 0.5 }, { ...rim(R, yt), o: 0.5 }] : t === 1 || t === 2 ? [{ ...rim(R, t === 2 ? 0 : yb), o: 0.5 }] : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return { p: [[q[0], yb, q[1]], [w[0], yb, w[1]]] as V3[], o: 0.5 }; });
  // (it. 1054, Julian: "the words go down with the coin — on its edge if there is room, else beside it, never out of the frame")
  // "coin k of N" rides on the coin: on its side facing you, half way up it, if the coin is thick and wide enough for the words
  // (the words' size taken against the picture's: about 4.5% and 28% of its larger side); else beside it, to the right as seen,
  // if that stays within the shape's width; else just above it, in the middle
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  const wide = round ? R : Math.max(...bp.map(q => Math.hypot(q[0], q[1]))), big = Math.max(2 * wide, yt - yb), textH = big * 0.045, textW = big * 0.28;
  const best = (f: (q: number) => number): number => { let bq = 0, bv = -Infinity; for (let i = 0; i < 360; i++) { const q = (i / 360) * 2 * Math.PI, v = f(q); if (v > bv) { bv = v; bq = q; } } return bq; };
  const qFront = best(q => tr([Math.cos(q), 0, Math.sin(q)])[2]), qRight = best(q => tr([Math.cos(q), 0, Math.sin(q)])[0]);
  // (a square base: the middle of its side most facing you, and its reach that way)
  const sideFront = round ? null : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2]; }).reduce((m, c) => (tr([c[0], 0, c[1]])[2] > tr([m[0], 0, m[1]])[2] ? c : m));
  const count = (k: number, o = 1, y0 = slot(k), m0 = real(slot(k)), m1 = real(slot(k) + dy), num = false) => {
    // (it. 1055: a landed coin keeps only its number — narrower words, the same rule)
    const m = (m0 + m1) / 2, reach = round ? m : m * Math.hypot(sideFront![0], sideFront![1]), s2 = num ? `${k + 1}` : `coin ${k + 1} of ${N}`, w = num ? big * 0.06 : textW;
    let p: V3;
    if (dy >= textH * 1.15 && 2 * reach * 0.85 >= w) p = round ? [m * Math.cos(qFront), y0 + dy / 2, m * Math.sin(qFront)] : [sideFront![0] * m, y0 + dy / 2, sideFront![1] * m];
    else if (reach + w * 1.05 <= wide * 1.15) { const d = reach + w * 0.55; p = [d * Math.cos(qRight), y0 + dy / 2, d * Math.sin(qRight)]; }
    else p = [0, y0 + dy + textH * 0.9, 0];
    return { p, s: s2, o, c: '#fde68a' };
  };
  // (it. 1055, Julian: "leave each landed coin with its number — 1, then 2 … — and when all melts into one, the numbers go") the
  // numbers of the coins already down
  const nums = (k: number, o = 1) => [...Array(k)].map((_, i) => count(i, o, slot(i), real(slot(i)), real(slot(i) + dy), true));
  const how = t === 5 || t === 6 ? 'each coin shrinks a little as it falls, until it fits its place' : t === 0 ? 'every coin is the same circle all the way down' : t === 1 ? 'each coin grows as it falls, until it reaches its place' : t === 2 ? 'each coin grows to the middle of the ball, then shrinks again before it lands' : t === 3 ? 'every coin is the same square all the way down' : 'each coin grows as it falls, until it reaches its place';
  const end = t === 5 ? 'Done: a cone frustum. Its coins shrink from the big circle to the small one, and stop there: no tip.' : t === 6 ? 'Done: a pyramid frustum. Its coins shrink to the small top, and stop there: no point at the top.' : t === 0 ? `${N} equal coins, h = ${h} high: base area times height.` : t === 1 ? 'Done: a cone. Its coins get smaller and smaller: it holds a third of the cylinder.' : t === 2 ? 'Done: a ball, small coins, then big ones in the middle, then small ones again.' : t === 3 ? `Done: a cube, ${N} equal square coins: a · a · a.` : 'Done: a pyramid. Its coins shrink to a point: it holds a third of the box.';
  return [
    [5, `Coins of the same thickness fall from above. Watch the first one: ${how}.`, x => { const F = falling(0, x); return { faces: [...ghost, ...F.faces], lines: [...outline, ...F.lines], labels: [count(0, 1, F.y, F.m0, F.m1)] }; }],
    // (it. 1040, Julian: "slower, and not faster and faster towards the end") the same time for every coin
    [1.3 * (N - 1), 'Then the next one, and the next, each one landing on the one before.', x => {
      const f = 1 + (N - 1) * Math.min(0.9999, x), k = Math.floor(f), L = landed(k), F = falling(k, f - k);
      return { faces: [...ghost, ...L.faces, ...F.faces], lines: [...outline, ...L.lines, ...F.lines], labels: [...nums(k), ...(k < N ? [count(k, 1, F.y, F.m0, F.m1)] : [])] };
    }],
    // (it. 1040, Julian: "when all is printed, morph them into the final shape — the layers melt into one another") the stripes
    // and seams fade while the whole shape comes up through them
    [3.6, end, x => { const e = ease(sub(x, 0, 0.75)), L = landed(N, e); return { faces: [...fd(solid, 0.14 + 0.86 * e), ...L.faces], lines: [...outline.map(l => ({ ...l, o: (l.o ?? 1) * (0.5 + 0.5 * e) })), ...L.lines], labels: nums(N, 1 - sub(x, 0, 0.45)) }; }],
  ];
}

function drawWay(t: VolT, r: number, h: number, a: number, pb: PyrBase | undefined, view: Turn): Step[] {
  const { R, H, A } = dims(t, r, h, a, t === 4 ? pb : undefined), lo = -H / 2;
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  // (the outline of a round side as it is seen now: where its normal turns from the viewer — the two lines a hand draws)
  const sil = (nrm: (th: number) => V3): number[] => {
    const out: number[] = [], N = 720;
    let prev = tr(nrm(0))[2];
    for (let i = 1; i <= N; i++) { const th = (i / N) * 2 * Math.PI, z = tr(nrm(th))[2]; if ((z > 0) !== (prev > 0)) out.push(th); prev = z; }
    return out.length >= 2 ? out.slice(0, 2) : [0, Math.PI];
  };
  const P = (rr: number, th: number, y: number): V3 => [rr * Math.cos(th), y, rr * Math.sin(th)];
  const radial = (th: number): V3 => [Math.cos(th), 0, Math.sin(th)];
  const ON = () => true;
  const fill = (F: BFace[], x: number) => fd(F, ease(sub(x, 0.35, 1)));
  // (it. 1036, Julian: "the radius from one side across, square to the sides, not slanting") out to the circle's rightmost point
  // as it is seen: level on the screen, where the side starts up
  const qR = (() => { let best = 0, bx = -Infinity; for (let i = 0; i < 720; i++) { const q = (i / 720) * 2 * Math.PI, x = tr(radial(q))[0]; if (x > bx) { bx = x; best = q; } } return best; })();
  const rLine = (y: number, x: number): Ln[] => dr({ p: [[0, y, 0], P(R, qR, y)], c: '#fde68a', w: 2.6, front: ON }, ease(x));
  const rLab = (y: number, o: number) => ({ p: [(R / 2) * Math.cos(qR), y + Math.max(R, H) * 0.05, (R / 2) * Math.sin(qR)] as V3, s: `r = ${r}`, o, c: '#fde68a' });
  if (t === 0 || t === 1) {
    const cone = t === 1, top = lo + H;
    const th = cone ? sil(q => { const L = Math.hypot(H, R) || 1; return [(Math.cos(q) * H) / L, R / L, (Math.sin(q) * H) / L]; }) : sil(radial);
    const sides = (x: number): Ln[] => th.flatMap(q => dr({ p: [P(R, q, lo), cone ? [0, top, 0] : P(R, q, top)], front: ON }, ease(x)));
    const solid = cone ? frus(R, 0, lo, top) : frus(R, R, lo, top);
    return [
      [3.2, `Draw the base: a circle with radius r = ${r}.`, x => ({ lines: [...dr(rim(R, lo), ease(sub(x, 0, 0.75))), ...rLine(lo, sub(x, 0.55, 1))], labels: [rLab(lo, sub(x, 0.75, 1))] })],
      [3.4, cone ? `From the edge of the circle, the sides climb, h = ${h} up, and meet at the tip.` : `From the edge of the circle, the sides go straight up, h = ${h}.`, x => ({ lines: [rim(R, lo), ...rLine(lo, 1), ...sides(x), ...dr({ p: [[0, lo, 0], [0, top, 0]], c: '#7dd3fc', w: 1.8, front: ON }, ease(sub(x, 0.3, 1)))], labels: [rLab(lo, 1), { p: [Math.max(R, H) * 0.1, lo + H * 0.55, 0], s: `h = ${h}`, o: sub(x, 0.75, 1), c: '#7dd3fc' }], dots: cone ? [[0, top, 0]] : undefined, dotO: cone ? sub(x, 0.9, 1) : 0 })],
      [3.2, cone ? 'That is a cone: one circle, and a side that ends in a point.' : 'Close it at the top with the same circle: a cylinder.', x => ({ faces: fill(solid, x), lines: [rim(R, lo), ...rLine(lo, 1), ...sides(1), ...(cone ? [] : dr(rim(R, top), ease(sub(x, 0, 0.7)))), { p: [[0, lo, 0], [0, top, 0]], c: '#7dd3fc', w: 1.8, front: ON }], labels: [rLab(lo, 1), { p: [Math.max(R, H) * 0.1, lo + H * 0.55, 0], s: `h = ${h}`, c: '#7dd3fc' }] })],
    ];
  }
  if (t === 2) {
    // (the ball's outline is a circle facing the viewer, whatever the turn: drawn in the plane across the line of sight)
    const inv = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(-az), s = Math.sin(-az);[x, y] = [x * c - y * s, x * s + y * c]; c = Math.cos(-ax); s = Math.sin(-ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(-ay); s = Math.sin(-ay);[x, z] = [x * c + z * s, -x * s + z * c]; return [x, y, z]; };
    const u = inv([1, 0, 0]), v = inv([0, 1, 0]);
    const outline = { p: [...Array(97)].map((_, i) => { const q = (i / 96) * 2 * Math.PI; return [R * (u[0] * Math.cos(q) + v[0] * Math.sin(q)), R * (u[1] * Math.cos(q) + v[1] * Math.sin(q)), R * (u[2] * Math.cos(q) + v[2] * Math.sin(q))] as V3; }), front: ON };
    return [
      [3.2, `Draw the outline: a circle with radius r = ${r}.`, x => ({ lines: [...dr(outline, ease(sub(x, 0, 0.8)))], dots: [[0, 0, 0]], dotO: sub(x, 0, 0.2) })],
      [3.4, 'Then the circle around its middle, the equator. Its back half is hidden, so it is dotted.', x => ({ lines: [outline, ...dr(rim(R, 0), ease(sub(x, 0, 0.8))), ...rLine(0, sub(x, 0.6, 1))], labels: [rLab(0, sub(x, 0.8, 1))], dots: [[0, 0, 0]] })],
      [3, 'Every point is r away from the centre: a sphere.', x => ({ faces: fill(ball(R, R), x), lines: [outline, rim(R, 0), ...rLine(0, 1)], labels: [rLab(0, 1)], dots: [[0, 0, 0]] })],
    ];
  }
  // ——— the cube and the pyramid: corners, the base's edges one after another, then the edges up together ———
  const bp: number[][] = t === 3 ? CORN.map(([i, j]) => [i * A, j * A]) : pyrPts(pb, a, A);
  const n = bp.length, yb = t === 3 ? -A : lo, yt = t === 3 ? A : lo + H, apex: V3 = [0, yt, 0];
  const B = (i: number): V3 => [bp[i % n][0], yb, bp[i % n][1]], T = (i: number): V3 => [bp[i % n][0], yt, bp[i % n][1]];
  const cen: V3 = [0, t === 3 ? 0 : yb + (yt - yb) / 4, 0];
  const faces: BFace[] = t === 3 ? [face(bp.map((_, i) => B(i)), cen), face(bp.map((_, i) => T(i)), cen), ...bp.map((_, i) => face([B(i), B(i + 1), T(i + 1), T(i)], cen))]
    : [face(bp.map((_, i) => B(i)), cen), ...bp.map((_, i) => face([B(i), B(i + 1), apex], cen))];
  const side = (i: number) => faces[t === 3 ? 2 + (i % n) : 1 + (i % n)].n, baseN = faces[0].n, topN = t === 3 ? faces[1].n : UP;
  const baseE = (i: number): Ln => ({ p: [B(i), B(i + 1)], nn: [baseN, side(i)] });
  const upE = (i: number): Ln => ({ p: [B(i), t === 3 ? T(i) : apex], nn: [side(i + n - 1), side(i)] });
  const topE = (i: number): Ln => ({ p: [T(i), T(i + 1)], nn: [topN, side(i)] });
  // (the base drawn as one stroke, corner after corner)
  const baseAll = (x: number): Ln[] => bp.flatMap((_, i) => dr(baseE(i), ease(sub(x * n, i, i + 1))));
  const what = t === 3 ? `a square, side a = ${a}` : pb ? pb.say(a) : `a square, side a = ${a}`;
  // (a's name outside the base, off the middle of its first side, away from the centre)
  const aLab = (o: number) => { const mx = (B(0)[0] + B(1)[0]) / 2, mz = (B(0)[2] + B(1)[2]) / 2, L = Math.hypot(mx, mz) || 1; return { p: [mx + (mx / L) * A * 0.42, yb, mz + (mz / L) * A * 0.42] as V3, s: `a = ${a}`, o, c: '#fde68a' }; };
  return t === 3 ? [
    [3.4, `Draw the base: ${what}.`, x => ({ lines: baseAll(sub(x, 0, 0.85)), labels: [aLab(sub(x, 0.8, 1))] })],
    [3, `From its four corners, the edges go straight up, a = ${a}.`, x => ({ lines: [...bp.map((_, i) => baseE(i)), ...bp.flatMap((_, i) => dr(upE(i), ease(x)))], labels: [aLab(1)] })],
    [3.2, 'Close the top with the same square: a cube. The edges at the back are dotted.', x => ({ faces: fill(faces, x), lines: [...bp.map((_, i) => baseE(i)), ...bp.map((_, i) => upE(i)), ...bp.flatMap((_, i) => dr(topE(i), ease(sub(x * n, i, i + 1))))], labels: [aLab(1)] })],
  ] : [
    [Math.max(3.4, n * 0.8), `Draw the base: ${what}.`, x => ({ lines: baseAll(sub(x, 0, 0.85)), labels: [aLab(sub(x, 0.8, 1))] })],
    [3.4, `From every corner, an edge climbs, all at once, until they meet at the top, h = ${h} above the base.`, x => ({ lines: [...bp.map((_, i) => baseE(i)), ...bp.flatMap((_, i) => dr(upE(i), ease(x)))], labels: [aLab(1)], dots: [apex], dotO: sub(x, 0.9, 1) })],
    [3.2, 'They meet in one point: a pyramid. The edges at the back are dotted.', x => ({ faces: fill(faces, x), lines: [...bp.map((_, i) => baseE(i)), ...bp.map((_, i) => upE(i))], labels: [aLab(1)] })],
  ];
}
// (it. 1058, Julian: "the cone frustum and the pyramid frustum, as the others: how they are built") Draw: the big base, the sides
// climbing and leaning in, the small top closing it; the old ways: cut the tip off a whole cone (pyramid), or lift a shrinking
// base and stop before it is a point
function frDraw(t: 5 | 6, r: number, h: number, a: number, b: number, view: Turn, pb?: PyrBase): Step[] {
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 6 ? pb : undefined, b), lo = -H / 2, top = H / 2;
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  const ON = () => true;
  const fill = (F: BFace[], x: number) => fd(F, ease(sub(x, 0.35, 1)));
  const hAxis: Ln = { p: [[0, lo, 0], [0, top, 0]], c: '#7dd3fc', w: 1.8, front: ON };
  const hLab = (o: number) => ({ p: [Math.max(R, A, H) * 0.1, lo + H * 0.55, 0] as V3, s: `h = ${h}`, o, c: '#7dd3fc' });
  if (t === 5) {
    const P = (rr: number, th: number, y: number): V3 => [rr * Math.cos(th), y, rr * Math.sin(th)];
    const L = Math.hypot(H, R - RB) || 1, nrm = (q: number): V3 => [(Math.cos(q) * H) / L, (R - RB) / L, (Math.sin(q) * H) / L];
    const th: number[] = []; { let prev = tr(nrm(0))[2]; for (let i = 1; i <= 720; i++) { const q = (i / 720) * 2 * Math.PI, z = tr(nrm(q))[2]; if ((z > 0) !== (prev > 0)) th.push(q); prev = z; } }
    const sil = th.length >= 2 ? th.slice(0, 2) : [0, Math.PI];
    const qR = (() => { let best = 0, bx = -Infinity; for (let i = 0; i < 720; i++) { const q = (i / 720) * 2 * Math.PI, x = tr([Math.cos(q), 0, Math.sin(q)])[0]; if (x > bx) { bx = x; best = q; } } return best; })();
    const rad = (rr: number, y: number, x: number): Ln[] => dr({ p: [[0, y, 0], P(rr, qR, y)], c: '#fde68a', w: 2.6, front: ON }, ease(x));
    const lab = (rr: number, y: number, s2: string, o: number) => ({ p: [(rr / 2) * Math.cos(qR), y + Math.max(R, H) * 0.05, (rr / 2) * Math.sin(qR)] as V3, s: s2, o, c: '#fde68a' });
    const sides = (x: number): Ln[] => sil.flatMap(q => dr({ p: [P(R, q, lo), P(RB, q, top)], front: ON }, ease(x)));
    const solid = [...frus(R, RB, lo, top), { p: circ(RB, top).slice(0, 48), n: UP }];
    return [
      [3.2, `Draw the base: a circle with the big radius R = ${r}.`, x => ({ lines: [...dr(rim(R, lo), ease(sub(x, 0, 0.75))), ...rad(R, lo, sub(x, 0.55, 1))], labels: [lab(R, lo, `R = ${r}`, sub(x, 0.75, 1))] })],
      [3.4, `From the edge of the circle, the sides climb h = ${h} up, leaning in a little.`, x => ({ lines: [rim(R, lo), ...rad(R, lo, 1), ...sides(x), ...dr(hAxis, ease(sub(x, 0.3, 1)))], labels: [lab(R, lo, `R = ${r}`, 1), hLab(sub(x, 0.75, 1))] })],
      [3.6, `Close it at the top with a smaller circle, r = ${b}: a cone with its tip cut off, a cone frustum.`, x => ({ faces: fill(solid, x), lines: [rim(R, lo), ...rad(R, lo, 1), ...sides(1), ...dr(rim(RB, top), ease(sub(x, 0, 0.6))), ...rad(RB, top, sub(x, 0.4, 0.9)), hAxis], labels: [lab(R, lo, `R = ${r}`, 1), hLab(1), lab(RB, top, `r = ${b}`, sub(x, 0.7, 1))] })],
    ];
  }
  const bp = pyrPts(pb, a, A), n = bp.length, kk = RB / A;
  const Bv = (i: number): V3 => [bp[i % n][0], lo, bp[i % n][1]], Tv = (i: number): V3 => [bp[i % n][0] * kk, top, bp[i % n][1] * kk];
  const cen: V3 = [0, 0, 0];
  const faces: BFace[] = [face(bp.map((_, i) => Bv(i)), cen), face(bp.map((_, i) => Tv(i)), cen), ...bp.map((_, i) => face([Bv(i), Bv(i + 1), Tv(i + 1), Tv(i)], cen))];
  const side = (i: number) => faces[2 + (i % n)].n;
  const baseE = (i: number): Ln => ({ p: [Bv(i), Bv(i + 1)], nn: [faces[0].n, side(i)] });
  const upE = (i: number): Ln => ({ p: [Bv(i), Tv(i)], nn: [side(i + n - 1), side(i)] });
  const topE = (i: number): Ln => ({ p: [Tv(i), Tv(i + 1)], nn: [faces[1].n, side(i)] });
  const baseAll = (x: number): Ln[] => bp.flatMap((_, i) => dr(baseE(i), ease(sub(x * n, i, i + 1))));
  const topAll = (x: number): Ln[] => bp.flatMap((_, i) => dr(topE(i), ease(sub(x * n, i, i + 1))));
  // (a word off the middle of the front side, outwards — on the bottom, or on the top for b)
  const fr0 = bp.map((q, i) => { const w = bp[(i + 1) % n]; return [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2]; }).reduce((m, c) => (tr([c[0], 0, c[1]])[2] > tr([m[0], 0, m[1]])[2] ? c : m));
  const edgeLab = (y: number, s0: number, s2: string, o: number) => { const L0 = Math.hypot(fr0[0], fr0[1]) || 1, f = (s0 / A) + (A * 0.3) / L0; return { p: [fr0[0] * f, y, fr0[1] * f] as V3, s: s2, o, c: '#fde68a' }; };
  const sq6 = !pb || pb.id === 'square', aTxt = sq6 ? `a = ${a}` : pb.edges(a)[0]?.[1] ?? `a = ${a}`;
  return [
    [3.4, `Draw the base: ${sq6 ? `a square, side a = ${a}` : pb.say(a).split(':')[0]}.`, x => ({ lines: baseAll(sub(x, 0, 0.85)), labels: [edgeLab(lo, A, aTxt, sub(x, 0.8, 1))] })],
    [3.4, `From its four corners, the edges climb h = ${h} up, leaning in.`, x => ({ lines: [...bp.map((_, i) => baseE(i)), ...bp.flatMap((_, i) => dr(upE(i), ease(x))), ...dr(hAxis, ease(sub(x, 0.3, 1)))], labels: [edgeLab(lo, A, aTxt, 1), hLab(sub(x, 0.75, 1))] })],
    [3.6, sq6 ? `Close the top with a smaller square, b = ${b}: a pyramid with its top cut off, a pyramid frustum. The edges at the back are dotted.` : 'Close the top with the same shape, half as wide: a pyramid with its top cut off, a pyramid frustum. The edges at the back are dotted.', x => ({ faces: fill(faces, x), lines: [...bp.map((_, i) => baseE(i)), ...bp.map((_, i) => upE(i)), ...topAll(sub(x, 0, 0.7)), hAxis], labels: [edgeLab(lo, A, aTxt, 1), hLab(1), ...(sq6 ? [edgeLab(top, RB, `b = ${b}`, sub(x, 0.65, 1))] : [])] })],
  ];
}
function frOld(t: 5 | 6, r: number, h: number, a: number, b: number, pb?: PyrBase): Record<string, Step[]> {
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 6 ? pb : undefined, b), lo = -H / 2, top = H / 2, cone = t === 5;
  // (the pyramid's sizes as factors of its base, any shape)
  const bp = pyrPts(pb, a, A);
  const W = cone ? R : 1, Wt = cone ? RB : RB / A, tipH = W > Wt + 1e-6 ? (H * W) / (W - Wt) : H * 3, apex = lo + Math.min(tipH, H * 3.2);
  const big = (s0: number, s1: number, y0: number, y1: number): BFace[] => (cone ? frus(s0, s1, y0, y1) : polyFr(bp, s0, s1, y0, y1));
  const at = (s0: number, y: number): V3[] => bp.map(q => [q[0] * s0, y, q[1] * s0] as V3);
  const flatAt = (s0: number, y: number): V3[] => (cone ? circ(s0, y, 2 * Math.PI, 48, true) : at(s0, y));
  const edge = (s0: number, y: number): Ln => (cone ? rim(s0, y) : { p: at(s0, y), closed: true });
  const capped = (o = 1): BFace[] => fd([...big(W, Wt, lo, top), { p: cone ? circ(Wt, top).slice(0, 48) : at(Wt, top), n: UP }, { p: cone ? circ(W, lo).slice(0, 48) : at(W, lo), n: DOWN }], o);
  // (the whole one reaches higher: the picture makes room for it)
  const far = cone ? R : Math.max(...bp.map(q => Math.hypot(q[0], q[1]))), NORM = (Math.hypot(far, H / 2) * 1.08) / 1.04, REACH = (Math.hypot(far, apex) * 1.08) / 1.04;
  const Wr = (f: BFrame, k: number): BFrame => ({ ...f, reach: NORM + (REACH - NORM) * k });
  const sq6 = !pb || pb.id === 'square', kind = cone ? 'cone' : 'pyramid', small = cone ? `r = ${b}` : sq6 ? `b = ${b}` : 'half as wide', bigW = cone ? `R = ${r}` : sq6 ? `a = ${a}` : pb.say(a).split(':')[0];
  // (the part of the whole one above the cut, its point where it would be)
  const tip = (lift: number, o: number): BFace[] => fd(tint(big(Wt, 0, top + lift, apex + lift), VO_COL[cone ? 1 : 4][0]), o);
  return {
    [`Cut the top off a ${kind}`]: [
      [3.5, `Start with a whole ${kind}: its base ${bigW}.`, x => Wr({ faces: fd(big(W, 0, lo, apex), ease(sub(x, 0, 0.7))), lines: dr(edge(W, lo), ease(sub(x, 0, 0.6))) }, ease(sub(x, 0, 0.5)))],
      [4.5, `Cut it straight across, h = ${h} above the base, where it is only ${small} wide.`, x => Wr({ faces: [...big(W, Wt, lo, top), ...tip(0, 1)], lines: [edge(W, lo), ...dr({ ...edge(Wt, top), c: '#fde68a', w: 2.6 }, ease(sub(x, 0.2, 0.9)))], flat: [{ p: flatAt(Wt, top), o: sub(x, 0.3, 0.8) }] }, 1)],
      [4.5, 'Lift the small top away.', x => { const k = ease(x); return Wr({ faces: [...capped(), ...tip(k * H * 0.8, 1 - sub(x, 0.4, 1))], lines: [edge(W, lo), edge(Wt, top)], flat: [{ p: flatAt(Wt, top), o: 1 - sub(x, 0, 0.5) }] }, 1 - sub(x, 0.5, 1)); }],
      [3.5, `What is left is the frustum: the big ${kind} less the small one on top.`, x => ({ faces: capped(), lines: [edge(W, lo), ...dr(edge(Wt, top), ease(sub(x, 0, 0.5)))] })]],
    [`Lift a shrinking ${cone ? 'circle' : sq6 ? 'square' : 'base'}`]: [
      [2.5, `Start with the base, ${bigW}.`, x => ({ flat: [{ p: flatAt(W * ease(x), lo) }] })],
      [5, sq6 || cone ? `Lift it and make it smaller as it rises, evenly, until it is ${small}, h = ${h} up.` : `Lift it and make it smaller as it rises, evenly, until it is half as wide, h = ${h} up.`, x => { const kk = ease(x), y = lo + H * kk, w = W + (Wt - W) * kk; return { faces: big(W, w, lo, y), lines: dr(edge(W, lo), sub(x, 0, 0.3)), flat: [{ p: flatAt(w, y) }] }; }],
      [3, `Stop there, before it becomes a point: a ${kind} frustum.`, x => ({ faces: capped(), lines: [edge(W, lo), edge(Wt, top)], flat: [{ p: flatAt(Wt, top), o: 1 - sub(x, 0, 0.6) }] })]],
  };
}
function waysOld(t: VolT, r: number, h: number, a: number, pb?: PyrBase, view: Turn = { ax: 0.35, ay: 0.35, az: 0 }): Record<string, Step[]> {
  const { R, H, A } = dims(t, r, h, a, t === 4 ? pb : undefined), lo = -H / 2;
  const cyl = (hh: number): BFace[] => frus(R, R, lo, lo + hh);
  if (t === 0) return {
    'Lift a circle': [
      [2.5, `Start with a circle on the floor: radius r = ${r}.`, x => ({ flat: [{ p: circ(R * ease(x), lo, 2 * Math.PI, 48, true) }] })],
      [4.5, 'Lift it straight up. Every layer is the same circle, stacked on the one below.', x => { const hh = H * ease(x); return { faces: cyl(hh), lines: dr(rim(R, lo), sub(x, 0, 0.3)), flat: [{ p: circ(R, lo + hh, 2 * Math.PI, 48, true) }] }; }],
      [3.5, `At height h = ${h} it stops: a cylinder. Volume = base area · height = π · r² · h.`, x => ({ faces: cyl(H), lines: [rim(R, lo), ...dr(rim(R, lo + H), ease(sub(x, 0, 0.7)))], flat: [{ p: circ(R, lo + H, 2 * Math.PI, 48, true), o: 1 - sub(x, 0, 0.6) }] })]],
    'Spin a rectangle': [
      [3, `Take a rectangle, r = ${r} wide and h = ${h} tall, standing on the axis.`, x => { const k = ease(sub(x, 0.35, 1)); return { flat: k > 0 ? [{ p: [[0, lo, 0], [R, lo, 0], [R, lo + H * k, 0], [0, lo + H * k, 0]] }] : [], lines: dr(axis(lo, lo + H), ease(sub(x, 0, 0.45))) }; }],
      [5, 'Turn it once around the axis. Its outer edge draws the curved side…', x => { const th = 2 * Math.PI * ease(x); return { faces: frus(R, R, lo, lo + H, th, Math.max(2, Math.round(48 * ease(x)))), flat: [{ p: [[0, lo, 0], [R * Math.cos(th), lo, R * Math.sin(th)], [R * Math.cos(th), lo + H, R * Math.sin(th)], [0, lo + H, 0]] }], lines: [axis(lo, lo + H)] }; }],
      [3.5, '…and the turn is a cylinder.', x => ({ faces: cyl(H), lines: [{ ...axis(lo, lo + H), o: 1 - sub(x, 0, 0.6) }, ...dr(rim(R, lo), ease(sub(x, 0, 0.7))), ...dr(rim(R, lo + H), ease(sub(x, 0, 0.7)))], flat: [{ p: [[0, lo, 0], [R, lo, 0], [R, lo + H, 0], [0, lo + H, 0]], o: 1 - sub(x, 0, 0.6) }] })]],
  };
  if (t === 1) return {
    'Lift a shrinking circle': [
      [2.5, `Start with the base: a circle, r = ${r}.`, x => ({ flat: [{ p: circ(R * ease(x), lo, 2 * Math.PI, 48, true) }] })],
      [5, 'Lift it, and make it smaller as it rises, evenly, until it is just a point.', x => { const kk = ease(x), hh = H * kk, rr = R * (1 - kk); return { faces: frus(R, rr, lo, lo + hh), lines: dr(rim(R, lo), sub(x, 0, 0.3)), flat: rr > 1 ? [{ p: circ(rr, lo + hh, 2 * Math.PI, 48, true) }] : [], dots: rr <= 1 ? [[0, lo + hh, 0]] : [] }; }],
      [3, 'That is a cone.', x => ({ faces: frus(R, 0, lo, lo + H), lines: [rim(R, lo)], dots: [[0, lo + H, 0]], dotO: 1 - sub(x, 0, 0.6) })]],
    'Spin a triangle': [
      [2.5, `Take a right triangle: r = ${r} along the floor, h = ${h} up the axis.`, x => ({ flat: [{ p: [[0, lo, 0], [R * ease(x), lo, 0], [0, lo + H * ease(x), 0]] }] })],
      [5, 'Turn it once around the axis…', x => { const th = 2 * Math.PI * ease(x); return { faces: frus(R, 0, lo, lo + H, th, Math.max(2, Math.round(48 * ease(x)))), flat: [{ p: [[0, lo, 0], [R * Math.cos(th), lo, R * Math.sin(th)], [0, lo + H, 0]] }] }; }],
      [3, '…and the slanted side draws a cone.', x => ({ faces: frus(R, 0, lo, lo + H), lines: dr(rim(R, lo), ease(sub(x, 0, 0.7))), flat: [{ p: [[0, lo, 0], [R, lo, 0], [0, lo + H, 0]], o: 1 - sub(x, 0, 0.6) }] })]],
    'Cut it out of a cylinder': [
      [3.5, 'Start with a cylinder with the same base and the same height.', x => ({ faces: fd(tint(cyl(H), VO_COL[0][0]), ease(sub(x, 0, 0.7))), lines: [...dr({ ...rim(R, lo + H), c: VO_COL[0][1] }, ease(sub(x, 0, 0.6))), ...dr({ ...rim(R, lo), c: VO_COL[0][1] }, ease(sub(x, 0.2, 0.8)))] })],
      [5, 'Carve away everything around the cone: 2/3 of the cylinder goes.', x => { const kk = ease(x); return { faces: [...fd(tint(cyl(H), VO_COL[0][0]), 1 - kk), ...fd(frus(R, 0, lo, lo + H), kk)], lines: [{ ...rim(R, lo), c: kk < 0.5 ? VO_COL[0][1] : undefined }, { ...rim(R, lo + H), c: VO_COL[0][1], o: 1 - kk }] }; }],
      [3.5, 'What is left is the cone: 1/3 of the cylinder. V = 1/3 · π · r² · h.', () => ({ faces: frus(R, 0, lo, lo + H), lines: [rim(R, lo)] })]],
  };
  if (t === 2) {
    // (it. 961, Julian — Archimedes) the cylinder the ball fits in, less two cones with their points in the middle
    const cy2 = (o: number) => fd(tint(frus(R, R, -R, R), VO_COL[0][0]), o);
    const cones = (dy: number, o: number) => fd(tint([...frus(R, 0, R + dy, dy), ...frus(R, 0, -R - dy, -dy)], VO_COL[1][0]), o);
    return {
      'Grow and shrink a circle': [
        [2.5, 'Start with a single point at the bottom of the ball.', x => ({ dots: [[0, -R, 0]], dotO: ease(sub(x, 0, 0.5)) })],
        [7, `Move a circle up: it grows to the full radius r = ${r} in the middle, then shrinks back to a point at the top.`, x => { const y = -R + 2 * R * ease(x), rr = Math.sqrt(Math.max(0, R * R - y * y)); return { faces: ball(R, y), flat: rr > 1 ? [{ p: circ(rr, y, 2 * Math.PI, 48, true) }] : [], dots: [[0, -R, 0]], dotO: 1 - sub(x, 0, 0.12) }; }],
        [3, 'Every layer is a circle: together they make a sphere.', x => ({ faces: ball(R, R), lines: dr(rim(R, 0), ease(sub(x, 0, 0.7))) })]],
      'Spin a half circle': [
        [2.5, 'Take half a circle, standing on the axis.', x => ({ flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i * ease(x)) / 24; return [R * Math.cos(q), R * Math.sin(q), 0] as V3; }) }] })],
        [5, 'Turn it once around the axis…', x => { const th = 2 * Math.PI * ease(x); return { faces: ball(R, R, th, Math.max(2, Math.round(32 * ease(x))), 18), flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i) / 24; return [R * Math.cos(q) * Math.cos(th), R * Math.sin(q), R * Math.cos(q) * Math.sin(th)] as V3; }) }] }; }],
        [3, '…and the curve draws a sphere.', x => ({ faces: ball(R, R), lines: dr(rim(R, 0), ease(sub(x, 0, 0.7))), flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i) / 24; return [R * Math.cos(q), R * Math.sin(q), 0] as V3; }), o: 1 - sub(x, 0, 0.6) }] })]],
      'Cylinder less two cones': [
        [4, `The ball fits exactly in a cylinder: radius r = ${r}, height 2r = ${2 * r}. It holds π · r² · 2r = ${2 * r ** 3}π.`, x => ({ faces: cy2(ease(sub(x, 0, 0.7))), lines: [...dr({ ...rim(R, R), c: VO_COL[0][1] }, ease(sub(x, 0, 0.6))), ...dr({ ...rim(R, -R), c: VO_COL[0][1] }, ease(sub(x, 0.2, 0.8)))] })],
        [6, `Archimedes' idea: inside it, two cones with their points in the middle, one from the top, one from the bottom. Each holds 1/3 · π · r² · r, together ${(2 * r ** 3) / 3 === Math.round((2 * r ** 3) / 3) ? (2 * r ** 3) / 3 : `${2 * r ** 3}/3`}π. Take them out.`, x => { const kk = ease(sub(x, 0.45, 1)); return { faces: [...cy2(1), ...cones(kk * 0.55 * R, ease(sub(x, 0, 0.35)) * (1 - ease(sub(x, 0.6, 1))))], lines: [{ ...rim(R, R), c: VO_COL[0][1] }, { ...rim(R, -R), c: VO_COL[0][1] }] }; }],
        [6, `What is left holds exactly as much as the ball: 2πr³ − 2/3·πr³ = 4/3 · π · r³ = ${(4 * r ** 3) % 3 === 0 ? (4 * r ** 3) / 3 : `${4 * r ** 3}/3`}π.`, x => { const kk = ease(sub(x, 0.25, 1)); return { faces: [...cy2(1 - kk), ...fd(ball(R, R), kk)], lines: [{ ...rim(R, R), c: VO_COL[0][1], o: 1 - kk }, { ...rim(R, -R), c: VO_COL[0][1], o: 1 - kk }, ...dr(rim(R, 0), kk)] }; }]],
    };
  }
  if (t === 3) {
    const top = (o: number): BFace[] => fd([{ p: sq(A, A), n: UP }, { p: sq(A, -A), n: DOWN }], o);
    const edges: Ln[] = [
      ...SIDE.map((d, i) => ({ p: [[CORN[i][0] * A, -A, CORN[i][1] * A], [CORN[(i + 1) % 4][0] * A, -A, CORN[(i + 1) % 4][1] * A]] as V3[], nn: [DOWN, d] })),
    ];
    const topE: Ln[] = SIDE.map((d, i) => ({ p: [[CORN[i][0] * A, A, CORN[i][1] * A], [CORN[(i + 1) % 4][0] * A, A, CORN[(i + 1) % 4][1] * A]] as V3[], nn: [UP, d] }));
    const vert: Ln[] = CORN.map(([i, j], k) => ({ p: [[i * A, A, j * A], [i * A, -A, j * A]] as V3[], nn: [SIDE[(k + 3) % 4], SIDE[k]] }));
    return {
      'Point → line → square → cube': [
        [3, `Start with a point, and slide it a distance a = ${a}: a line.`, x => ({ dots: [[-A, -A, A]], dotO: ease(sub(x, 0, 0.25)), lines: dr({ p: [[-A, -A, A], [A, -A, A]], c: '#fde68a', w: 4 }, ease(sub(x, 0.25, 1))) })],
        [3.5, `Slide the line back, a = ${a} again: a square, the base.`, x => { const z = A - 2 * A * ease(x); return { flat: [{ p: [[-A, -A, A], [A, -A, A], [A, -A, z], [-A, -A, z]] }] }; }],
        [4, `Lift the square straight up, a = ${a} once more…`, x => { const y = -A + 2 * A * ease(x); return { faces: sqf(A, A, -A, y), flat: [{ p: sq(A, y) }], lines: edges.flatMap(l => dr(l, sub(x, 0, 0.3))) }; }],
        [3.5, `…a cube: three moves of a, so V = a · a · a = a³ = ${a ** 3}.`, x => ({ faces: [...sqf(A, A, -A, A), ...top(sub(x, 0, 0.6))], flat: [{ p: sq(A, A), o: 1 - sub(x, 0, 0.6) }], lines: [...edges, ...topE.flatMap(l => dr(l, ease(sub(x, 0, 0.5)))), ...vert.flatMap(l => dr(l, ease(sub(x, 0.3, 0.9))))] })]],
    };
  }
  // ——— the pyramid (it. 964: on any base — PyrBase; the sides rise one by one, round the base as it is seen) ———
  const bp = pyrPts(pb, a, A), n = bp.length;
  const P: V3 = [0, lo + H, 0], B = (i: number): V3 => [bp[i % n][0], lo, bp[i % n][1]], T = (i: number): V3 => [bp[i % n][0], lo + H, bp[i % n][1]];
  const at = (k: number, y: number): V3[] => bp.map(q => [q[0] * k, y, q[1] * k] as V3);
  // the outward direction of side i (from corner i to corner i + 1), on the floor
  const OUT: V3[] = bp.map((q, i) => { const w = bp[(i + 1) % n], ex = w[0] - q[0], ez = w[1] - q[1], L = Math.hypot(ex, ez) || 1; let d: V3 = [ez / L, 0, -ex / L]; if (d[0] * (q[0] + w[0]) + d[2] * (q[1] + w[1]) < 0) d = [-d[0], 0, -d[2]]; return d; });
  const ring = (k0: number, k1: number, y0: number, y1: number): BFace[] => bp.map((_, i) => face([[bp[i][0] * k0, y0, bp[i][1] * k0], [bp[(i + 1) % n][0] * k0, y0, bp[(i + 1) % n][1] * k0], [bp[(i + 1) % n][0] * k1, y1, bp[(i + 1) % n][1] * k1], [bp[i][0] * k1, y1, bp[i][1] * k1]], [0, (y0 + y1) / 2 - 0.01, 0]));
  const SN: V3[] = bp.map((_, i) => face([B(i), B(i + 1), P], [0, lo + H / 3, 0]).n);
  const pyr = (o = 1): BFace[] => fd([...bp.map((_, i) => face([B(i), B(i + 1), P], [0, lo + H / 3, 0])), { p: at(1, lo), n: DOWN }], o);
  const baseE: Ln[] = bp.map((_, i) => ({ p: [B(i), B(i + 1)], nn: [DOWN, SN[i]] }));
  const slant: Ln[] = bp.map((_, i) => ({ p: [P, B(i)], nn: [SN[(i + n - 1) % n], SN[i]] }));
  const outline: Ln = { p: at(1, lo), closed: true };
  // which way each thing faces on the screen now (the turn when Build it was pressed): seen or behind, and its place
  // round the base going right → back → left → front
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  const seenN = (v: V3) => tr(v)[2] > 0;
  const ORDER = OUT.map((d, i) => { const q = tr(d); return { i, ang: (Math.atan2(-q[2], q[0]) + 2 * Math.PI) % (2 * Math.PI) }; }).sort((u, v) => u.ang - v.ang).map(o => o.i);
  const rank = (i: number) => ORDER.indexOf(i);
  const backE = (l: Ln) => !(l.nn ?? []).some(seenN);
  const BOX = VO_COL[3][0], BOXL = VO_COL[3][1];
  const boxF = (o: number): BFace[] => fd(tint([...ring(1, 1, lo, lo + H), { p: at(1, lo + H), n: UP }, { p: at(1, lo), n: DOWN }], BOX), o);
  const boxE: Ln[] = [
    ...bp.map((_, i) => ({ p: [T(i), T(i + 1)] as V3[], nn: [UP, OUT[i]], c: BOXL })),
    ...bp.map((_, i) => ({ p: [B(i), B(i + 1)] as V3[], nn: [DOWN, OUT[i]], c: BOXL })),
    ...bp.map((_, i) => ({ p: [T(i), B(i)] as V3[], nn: [OUT[(i + n - 1) % n], OUT[i]], c: BOXL })),
  ];
  const piece = (i: number, off: number, o: number): BFace[] => {
    const d = OUT[i], mv = (q: V3): V3 => [q[0] + d[0] * off, q[1], q[2] + d[2] * off];
    const m = [(bp[i][0] + bp[(i + 1) % n][0]) / 2, (bp[i][1] + bp[(i + 1) % n][1]) / 2], c: V3 = [m[0] * 0.8, lo + H * 0.7, m[1] * 0.8];
    return fd(tint([[B(i), B(i + 1), T(i + 1), T(i)], [T(i), T(i + 1), P], [B(i), B(i + 1), P], [B(i), T(i), P], [B(i + 1), T(i + 1), P]].map(q => face(q.map(mv), mv(c))), BOX), o);
  };
  // a side standing up: hinged on side i, its point going from the floor (outside) up to the top
  const flap = (i: number, x: number): V3[] => {
    const q = bp[i], w = bp[(i + 1) % n], ex = w[0] - q[0], ez = w[1] - q[1], L = Math.hypot(ex, ez) || 1, ux = ex / L, uz = ez / L, tt = -q[0] * ux - q[1] * uz;
    const F: V3 = [q[0] + ux * tt, lo, q[1] + uz * tt], dist = Math.hypot(F[0], F[2]) || 0.01, d = OUT[i], Ls = Math.hypot(H, dist), th = Math.atan2(H, -dist) * x;
    return [B(i), B(i + 1), [F[0] + d[0] * Ls * Math.cos(th), lo + Ls * Math.sin(th), F[2] + d[2] * Ls * Math.cos(th)]];
  };
  // (it. 964) how far the sides reach lying flat (from the centre): the picture makes room for it
  const REACH = Math.max(...bp.map((q, i) => { const w = bp[(i + 1) % n], ex = w[0] - q[0], ez = w[1] - q[1], L = Math.hypot(ex, ez) || 1, tt = -(q[0] * ex + q[1] * ez) / L, fx = q[0] + (ex / L) * tt, fz = q[1] + (ez / L) * tt, dist = Math.hypot(fx, fz); return Math.max(dist + Math.hypot(H, dist), Math.hypot(q[0], q[1])); }));
  const BOXR = Math.max(...bp.map(q => Math.hypot(q[0], q[1]))) + A * 1.15;
  const W1 = (f: BFrame, r: number): BFrame => ({ ...f, wide: true, reach: r });
  // (it. 965, Julian) the picture zooms back in as the sides come up: the room needed is how far the sides still lying
  // reach — it shrinks with each side that rises, smoothly —, never more than 1.7 × the pyramid's own size (it would
  // look too small) and never less than the pyramid itself
  const NORM = (Math.hypot(A * Math.SQRT2, H / 2) * 1.08) / 1.04, CAP = NORM * 1.7;
  const tipAt = (i: number, x: number) => { const v = flap(i, x)[2]; return Math.max(Math.hypot(v[0], v[2]), Math.abs(v[1])); };
  // (zooming in a little with every side that rises — not all at the end with the last one; a side still lying may reach
  // past the picture's own box into the room the formulas left, up to 1.8 × it)
  const reachAt = (x: number) => {
    const ps = bp.map((_, i) => { const s0 = rank(i) * GAPF; return ease(sub(x, s0, s0 + RISE)); });
    const mean = ps.reduce((u, v) => u + v, 0) / n, far = Math.max(...ps.map((p, i) => tipAt(i, p)));
    const top = Math.min(CAP, REACH);
    return Math.min(top, Math.max(NORM, NORM + (top - NORM) * (1 - mean), far / 1.8));
  };
  const RISE = 0.3, GAPF = n > 1 ? (1 - RISE) / (n - 1) : 0;
  const what = pb ? pb.say(a) : `a square, side a = ${a}`, word = pb ? pb.name.toLowerCase() : 'square';
  // (it. 996, Julian: "when you say d₁, put how long it is on the picture, then d₂") the base's numbers as the voice says
  // them: each one's line (a rhombus: its diagonal) drawn in 0.7 s from the moment its name is said, its number beside it
  const said: Record<string, number> = {};
  const numbersOn = (text: string, w: number, keepO = 1): Pick<BFrame, 'lines' | 'labels'> => {
    const ws = text.split(/\s+/), now = performance.now(), cue = (nm: string) => ws.findIndex((x, i) => x.replace(/[^\wₐ-ₜ₀-₉]/g, '') === nm && ws[i + 1] === '=');
    const prog = (nm: string) => { const c = cue(nm); if (c < 0 || w < c) return 0; said[nm] ??= now; return Math.min(1, (now - said[nm]) / 700); };
    const lines: Ln[] = [], labels: NonNullable<BFrame['labels']> = [];
    if (pb?.id === 'rhombus') {
      ([['d₁', 1, 3, a + 2], ['d₂', 0, 2, a]] as const).forEach(([nm, i, j, len]) => {
        const x = prog(nm); if (!x) return;
        const P1 = B(i), P2 = B(j);
        lines.push(...dr({ p: [P1, P2], c: '#fde68a', w: 2, front: () => true }, ease(x)));
        const mid: V3 = [(P1[0] * 0.35 + P2[0] * 0.65), lo, (P1[2] * 0.35 + P2[2] * 0.65)];
        labels.push({ p: [mid[0], lo + A * 0.12, mid[2]], s: `${nm} = ${len}`, o: sub(x, 0.6, 1) * keepO });
      });
    } else (pb ? pb.edges(a) : [[2, `a = ${a}`] as [number, string]]).forEach(([i, txt]) => {
      const nm = txt.split(' ')[0], x = prog(nm); if (!x) return;
      const P1 = B(i), P2 = B(i + 1), d = OUT[i];
      lines.push(...dr({ p: [P1, P2], c: '#fde68a', w: 3, front: () => true }, ease(x)));
      labels.push({ p: [(P1[0] + P2[0]) / 2 + d[0] * A * 0.32, lo, (P1[2] + P2[2]) / 2 + d[2] * A * 0.32], s: txt, o: sub(x, 0.6, 1) * keepO });
    });
    return { lines, labels };
  };
  const startT = `Start with the base: ${what}.`, boxT = `Start with a box with the same base, ${what}, and the same height, h = ${h}.`;
  return {
    'Raise the sides': [
      [4, startT, (x, w) => W1({ flat: [{ p: at(ease(sub(x, 0, 0.5)), lo) }], ...numbersOn(startT, w) }, NORM + (Math.min(CAP, REACH) - NORM) * ease(sub(x, 0, 0.6)))],
      [Math.max(6, n * 1.6), `On each side of the ${word} stands a triangle. Tip them up one by one, round the base, until their points meet at the top.`, x => { const L: Ln[] = []; const F: BFace[] = []; bp.forEach((_, i) => { const k = rank(i), s0 = k * GAPF, o = ease(sub(x, s0 - 0.04, s0 + 0.03)); if (o <= 0) return; const v = flap(i, ease(sub(x, s0, s0 + RISE))); F.push(...fd([face(v, [0, lo + 1, 0])], o)); L.push({ p: v, closed: true, o, c: VO_COL[4][1] }); }); return W1({ flat: [{ p: at(1, lo) }], faces: F, lines: L }, reachAt(x)); }],
      [3.5, `They meet in one point, h = ${h} above the base. The edges at the back are dotted: a pyramid. V = 1/3 · B · h.`, x => W1({ faces: pyr(), flat: [{ p: at(1, lo), o: 1 - sub(x, 0, 0.5) }], lines: [...baseE, ...slant].flatMap(l => (backE(l) ? dr(l, ease(sub(x, 0.15, 0.85))) : [l])) }, NORM)]],
    'Carve it out of a box': [
      [4.5, boxT, (x, w) => { const nb = numbersOn(boxT, w); return { faces: boxF(ease(sub(x, 0, 0.7))), lines: [...boxE.flatMap(l => dr(l, ease(sub(x, 0, 0.8)))), ...(nb.lines ?? [])], labels: nb.labels }; }],
      [4.5, 'Mark the middle of the top, and draw a line from it down to each corner of the base.', x => ({ faces: boxF(1), lines: [...boxE, ...slant.flatMap((l, i) => dr({ ...l, c: '#fde68a', nn: undefined }, ease(sub(x, (i / n) * 0.5, 0.45 + (i / n) * 0.5))))], dots: [P], dotO: ease(sub(x, 0, 0.15)) })],
      [6.5, `Now cut away the ${n} pieces around the pyramid and take them out. Together they are 2/3 of the box.`, x => { const kk = ease(sub(x, 0.15, 1)); return W1({ faces: [...bp.flatMap((_, i) => piece(i, kk * A * 1.1, 1 - sub(x, 0.7, 1))), ...pyr(ease(sub(x, 0, 0.4)))], lines: [...boxE.map(l => ({ ...l, o: 1 - sub(x, 0, 0.3) })), ...baseE, ...slant], dots: [P], dotO: 1 - sub(x, 0, 0.3) }, Math.min(CAP, BOXR)); }],
      [3.5, 'What is left is the pyramid: 1/3 of the box. V = 1/3 · B · h.', () => ({ faces: pyr(), lines: [...baseE, ...slant] })]],
    'Lift a shrinking base': [
      [4, startT, (x, w) => ({ flat: [{ p: at(ease(sub(x, 0, 0.5)), lo) }], ...numbersOn(startT, w) })],
      [5, 'Lift it and make it smaller as it rises, evenly, until it is a point: the top.', x => { const kk = ease(x), y = lo + H * kk, k = 1 - kk; return { faces: ring(1, k, lo, y), lines: dr(outline, sub(x, 0, 0.3)), flat: k > 0.03 ? [{ p: at(k, y) }] : [], dots: k <= 0.03 ? [[0, y, 0]] : [] }; }],
      [3.5, 'A pyramid: 1/3 of a box with the same base and height. V = 1/3 · B · h.', x => ({ faces: pyr(), lines: [...baseE, ...slant.flatMap(l => dr(l, ease(sub(x, 0, 0.7))))], dots: [P], dotO: 1 - sub(x, 0, 0.5) })]],
    'Stack thinner layers': [
      [6, 'Stack layers of the same shape, each one a little smaller than the one below…', x => { const m = 6, F: BFace[] = []; for (let i = 0; i < m; i++) { const o = Math.min(1, Math.max(0, ease(x) * m - i)); if (o <= 0) break; const k = 1 - (i + 0.5) / m, y0 = lo + (H * i) / m, y1 = lo + (H * (i + 1)) / m; F.push(...fd([...ring(k, k, y0, y1), { p: at(k, y1), n: UP }], o)); } return { faces: F }; }],
      [5, '…make the layers thinner and thinner, and the steps become the smooth pyramid.', x => { const k2 = ease(sub(x, 0.7, 1)), m = Math.round(6 + ease(Math.min(1, x / 0.7)) * 30), F: BFace[] = []; for (let i = 0; i < m; i++) { const k = 1 - (i + 0.5) / m, y0 = lo + (H * i) / m, y1 = lo + (H * (i + 1)) / m; F.push(...ring(k, k, y0, y1), { p: at(k, y1), n: UP }); } return { faces: [...fd(F, 1 - k2), ...pyr(k2)], lines: dr(outline, k2) }; }]],
  };
}

let sayN = 0;

// (it. 996, Julian) `onHome`: Build it first brings the shape back to its start (as Back to the start does) — it is built
// as seen from there — and gives that turn
export function VolBuild({ t, r, h, a, b = 0, onFrame, small = false, pb, turn, onHome }: { t: VolT; r: number; h: number; a: number; b?: number; onFrame: (f: BFrame | null) => void; small?: boolean; pb?: PyrBase; turn?: Turn; onHome?: () => Promise<Turn> }): ReactElement {
  // (it. 964) the pyramid's base, and the turn the shape has when Build it is pressed (which side is right, back, …)
  const viewRef = useRef(turn);
  viewRef.current = turn;
  const ways = waysOf(t, r, h, a, pb, undefined, b), names = Object.keys(ways);
  const [way, setWay] = useState(names[0]);
  const voiceOn = useVoiceOn(), only = useVoiceOnly() && voiceOn, pg = useVoiceProg();
  const [playing, setPlaying] = useState(false);
  // (it. 1052, Julian: "while it explains, the phone or tablet must not dim and go to sleep") a shape being built holds the screen on
  useEffect(() => { wakeHold('build', playing); return () => wakeHold('build', false); }, [playing]);
  const [caption, setCaption] = useState<{ words: string[]; said: number; key: number } | null>(null);
  // (the words last shown, kept while the box closes)
  const lastCap = useRef<typeof caption>(null);
  if (caption) lastCap.current = caption;
  const shownCap = caption ?? lastCap.current;
  const live = useRef({ onFrame });
  live.current = { onFrame };
  const stopRef = useRef<() => void>(() => {});
  useEffect(() => { if (!names.includes(way)) setWay(names[0]); }, [t, names, way]);
  // a new shape or new numbers: stop
  useEffect(() => () => stopRef.current(), [t, r, h, a, b, pb]);

  const pgRef = useRef(pg);
  pgRef.current = pg;
  const go = () => {
    let cancelled = false;
    stopRef.current = () => { cancelled = true; setPlaying(false); };
    setPlaying(true);
    // (it. 1040: built again — the box left from last time closes first, animated, and opens again with the new words)
    const was = !!caption;
    if (was) setCaption(null);
    void Promise.all([onHome ? onHome() : Promise.resolve(viewRef.current), new Promise(res => window.setTimeout(res, was ? 520 : 0)), bringFigure(true)]).then(([v]) => { if (!cancelled) play((v as Turn | undefined) ?? viewRef.current); });
  };
  const play = (view?: Turn) => {
    const steps = waysOf(t, r, h, a, pb, view, b)[names.includes(way) ? way : names[0]];
    // (it. 961, Julian: the drawing came before the voice) each step: the voice starts first; the drawing starts
    // LEAD ms after the voice is really heard (Heart needs a moment to make its sound) — or, without the voice, after
    // the first words; the next step only once both the drawing and the sentence are finished
    const LEAD = 900, LEAD_WORDS = 900, WORD = 330;
    let si = 0, t0 = performance.now(), drawAt = Infinity, raf = 0, speaking = false, timer = 0, alive = true, saidK = -1, heardAt = Infinity, key = 0;
    // (Julian) the app's own voice: the 🔊 / Aa / voice menu, the same as everywhere else
    const voiced = voiceOn && voiceAllowed();
    const startStep = (i: number) => {
      si = i; t0 = performance.now(); drawAt = Infinity;
      const words = steps[i][1].split(/\s+/).filter(Boolean);
      key = 70000 + ++sayN; saidK = -1; heardAt = Infinity;
      setCaption({ words, said: -1, key });
      window.clearInterval(timer);
      if (!voiced) {
        drawAt = t0 + LEAD_WORDS;
        let k = -1; timer = window.setInterval(() => { k++; saidK = k; setCaption(c => (c ? { ...c, said: k } : c)); if (k >= words.length - 1) window.clearInterval(timer); }, WORD);
        return;
      }
      speaking = true;
      voiceHush(); voiceResume();
      const said = voiceSay(steps[i][1], key);
      void said.ready.then(() => { if (alive && si === i) { heardAt = performance.now(); drawAt = heardAt + LEAD; } });
      void said.done.then(() => { if (si === i) speaking = false; });
    };
    const tick = () => {
      if (!alive) return;
      const [sec, txt] = steps[si], now = performance.now(), el = now - drawAt, x = el <= 0 ? 0 : Math.min(1, el / (sec * 1000));
      // (how many words are said: from the voice's own word marks, else guessed from the time since it was heard)
      const p = pgRef.current, w = !voiced ? saidK : p && p.key === key ? (Number.isFinite(p.w) ? p.w : Infinity) : now > heardAt ? (now - heardAt) / 380 : -1;
      live.current.onFrame(steps[si][2](x, w));
      const drawn = x >= 1 && el >= sec * 1000 + 350;
      const next = voiced ? drawn && !speaking : drawn && now - t0 >= txt.split(/\s+/).length * WORD + 500;
      if (next) {
        if (si < steps.length - 1) startStep(si + 1);
        else { window.setTimeout(() => { if (alive) stop(true); }, 1800); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    const stop = (keepWords = false) => {
      alive = false; cancelAnimationFrame(raf); window.clearInterval(timer);
      if (voiced) voiceHush();
      live.current.onFrame(null); setPlaying(false);
      if (!keepWords) setCaption(null);
    };
    stopRef.current = () => stop();
    if (!alive) return;
    setPlaying(true);
    startStep(0);
    raf = requestAnimationFrame(tick);
  };
  // the word being said: from the voice when it speaks, else from the timer
  const saidAt = (c: { said: number; key: number; words: string[] }) => (voiceOn && pg && pg.key === c.key ? (Number.isFinite(pg.w) ? pg.w : c.words.length - 1) : c.said);

  const btn = `rounded-[0.55rem] border border-slate-700 bg-[linear-gradient(180deg,#273241,#161d27)] font-extrabold text-slate-200 shadow-[0_3px_0_#0a0e13] transition-transform active:translate-y-[2px] cursor-pointer ${small ? 'px-2 py-1 text-[0.62rem]' : 'px-2.5 py-[4.75px] text-[0.75rem]'}`;
  const on = 'border-[#38bdf8]! text-white translate-y-[2px] shadow-[0_1px_0_#38bdf8]!';
  return (
    <div data-vo-build className="w-full flex flex-col items-center gap-2" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span className={`font-bold text-slate-400 ${small ? 'w-full text-center text-[0.62rem]' : 'text-[0.75rem]'}`}>How it is built:</span>
        {names.map((n, i) => <button key={n} type="button" disabled={playing} className={`${btn} ${n === way ? on : ''}`} style={{ animation: `voChipIn 0.9s ${(0.3 + i * 0.15).toFixed(2)}s cubic-bezier(.3,.6,.2,1) both` }} onClick={() => setWay(n)}>{n}</button>)}
        {/* (it. 966, Julian) Build it = dark matte metal; Stop = black key raised on a red edge (half height), pressed = all black, flat.
            Both labels share one grid cell, so the button keeps the same width in both states. */}
        <button type="button" data-vo-build-go className={`${btn} inline-grid items-center justify-items-center hover:brightness-[0.88] ${playing ? 'border-[#5a2a36]! bg-[linear-gradient(180deg,#2e2a2e_0%,#171316_48%,#0a0708_52%,#140d10_100%)]! text-slate-100! -translate-y-[2px]! shadow-[inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-2px_0_rgba(0,0,0,0.6),0_2px_0_#9b3a4c,0_4px_0_#6c2637,0_6px_6px_rgba(0,0,0,0.5)]! active:border-[#16181c]! active:bg-[linear-gradient(180deg,#0a0b0d,#000)]! active:translate-y-[2px]! active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.9),0_1px_0_#000]!' : 'border-[#4b5563]! bg-[linear-gradient(180deg,#3b4350_0%,#272e38_48%,#1b2129_52%,#232a33_100%)]! text-slate-200! shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_0_#0a0d11]!'}`} onClick={() => (playing ? stopRef.current() : go())}>
          <span style={{ gridArea: '1/1' }} aria-hidden={playing} className={`inline-flex items-center gap-1.5 ${playing ? 'invisible' : ''}`}><span aria-hidden="true">▶</span>Build it</span>
          <span style={{ gridArea: '1/1' }} aria-hidden={!playing} className={`inline-flex items-center gap-1.5 ${playing ? '' : 'invisible'}`}><span aria-hidden="true" className="inline-block h-[0.6rem] w-[0.6rem] rounded-[2px] bg-slate-100" />Stop</span>
        </button>
<VoiceControls words on={voiceOn} />
      </div>
      {/* (it. 1040, Julian: "the box should not just appear: the window grows down, then the words come up from the back, zooming
          in") the row opens (0.45 s), then the box comes in (opacity, a slight zoom); it closes the same way — the card, and the Back
          key under it, follow */}
      {!only && (
        <div aria-hidden={!caption} style={{ display: 'grid', gridTemplateRows: caption ? '1fr' : '0fr', transition: 'grid-template-rows .45s cubic-bezier(.3,.7,.3,1)', width: '100%', justifyItems: 'center' }}>
          <div style={{ overflow: 'hidden', minHeight: 0, display: 'flex', justifyContent: 'center', width: '100%' }}>
            {shownCap && (
              <p aria-live="polite" className={`max-w-[40rem] rounded-xl border border-[#2b3a48] bg-[linear-gradient(180deg,#1b2530,#121922)] px-3.5 py-2 text-center font-bold text-slate-200 text-balance ${small ? 'text-[0.8rem]' : 'text-[1rem]'}`}
                style={caption ? { animation: 'voCapIn .55s cubic-bezier(.3,.7,.3,1) .3s both' } : { opacity: 0, transform: 'scale(.92)', transition: 'opacity .25s ease, transform .3s ease' }}>
                {shownCap.words.map((w, i) => <span key={i} className="transition-colors duration-150" style={{ color: caption && i <= saidAt(shownCap) ? '#86efac' : undefined, textShadow: caption && i === saidAt(shownCap) ? '0 0 10px rgba(134,239,172,.45)' : undefined }}>{w}{i < shownCap.words.length - 1 ? ' ' : ''}</span>)}
              </p>
            )}
          </div>
        </div>
      )}
      <FloatStop on={playing} onStop={() => stopRef.current()} />
    </div>
  );
}

// (it. 1050, Julian: "while it is being built, a Stop appears, gently, animated — on a phone under Cube, there is room; sideways
// in line with Pyramid, to the right; bevelled like our keys") the shape tabs' first row: under its last tab (upright phone: Cube;
// one row: Pyramid), its right edge on that tab's; read every frame (a phone's page scrolls); on the page itself (a portal)
function FloatStop({ on, onStop }: { on: boolean; onStop: () => void }): ReactElement | null {
  const ref = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ r?: number; l?: number; t: number } | null>(null);
  useEffect(() => {
    if (!on) { setAt(null); return; }
    let raf = 0, last = '';
    const look = () => {
      // (it. 1057: the tabs are a carousel now — its arrows mark where the row starts and ends)
      const aL = document.querySelector<HTMLElement>('[data-vo-arrow="-1"]')?.getBoundingClientRect(), aR = document.querySelector<HTMLElement>('[data-vo-arrow="1"]')?.getBoundingClientRect();
      const card = document.querySelector<HTMLElement>('[data-vo-board]')?.getBoundingClientRect();
      if (aL && aR && card && aR.width > 0) {
        const bw = ref.current?.offsetWidth || 64, bh = ref.current?.offsetHeight || 26;
        // (a phone: right under the right arrow, its right edge on the arrow's; the page scrolled past it: at the screen's top)
        let next: { r?: number; l?: number; t: number } = { r: Math.round(window.innerWidth - aR.right), t: Math.round(Math.max(aR.bottom + 8, 8)) };
        // (it. 1055, Julian: "on a computer, a laptop, a tablet — upright and sideways — in the corner left of Cylinder, in the way of
        // nothing") a tablet or wider: the card's left corner, on the row of the tabs, if it fits before the left arrow
        if (window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)').matches && card.left + 10 + bw <= aL.left - 10)
          next = { l: Math.round(card.left + 10), t: Math.round(aL.top + (aL.height - bh) / 2) };
        const key = `${next.r}:${next.l}:${next.t}`;
        if (key !== last) { last = key; setAt(next); }
      }
      raf = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(raf);
  }, [on]);
  if (!on || typeof document === 'undefined') return null;
  return createPortal(
    <button ref={ref} type="button" data-vo-float-stop onClick={onStop} aria-label="Stop building"
      className="fixed z-40 inline-flex items-center gap-1 rounded-[10px] border border-[#5a2a36] px-2.5 py-1 text-[0.64rem] font-black tracking-wide text-slate-100 bg-[linear-gradient(180deg,#3a2a30_0%,#1f1418_48%,#120a0d_52%,#1c1014_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-2px_0_rgba(0,0,0,0.6),0_2px_0_#9b3a4c,0_4px_0_#6c2637,0_6px_8px_rgba(0,0,0,0.5)] transition-[translate,box-shadow] duration-100 active:translate-y-[3px] active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.9),0_1px_0_#6c2637]"
      style={{ ...(at?.l !== undefined ? { left: at.l } : { right: at?.r ?? -200 }), top: at?.t ?? -200, visibility: at ? 'visible' : 'hidden', animation: 'voStopIn .45s cubic-bezier(.3,.8,.3,1.2) .15s both' }}>
      <span aria-hidden="true" className="inline-block h-[0.52rem] w-[0.52rem] rounded-[2px] bg-[#f87171] shadow-[0_0_6px_rgba(248,113,113,.6)]" />Stop
    </button>,
    document.body,
  );
}
