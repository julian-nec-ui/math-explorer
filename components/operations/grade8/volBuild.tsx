"use client";

// (it. 951, Julian — mock-up "Volume: turn the shapes", How it is built) For the lessons and their PDF: how a shape is
// built, in three still pictures with arrows between them — a flat figure (light yellow) moved or turned into the solid:
// the cylinder, a circle lifted straight up; the cone, a circle lifted and shrinking to a point; the sphere, a circle
// growing from a point to the full radius and back. Same glass colours as the board, one fixed view
import { type ReactElement } from 'react';

type V3 = [number, number, number];
type Face = { p: V3[]; n: V3 };
const AX = 0.42, AY = 0.5;
const rot = ([x0, y0, z0]: V3): V3 => {
  let x = x0, y = y0, z = z0, c = Math.cos(AY), s = Math.sin(AY);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(AX); s = Math.sin(AX);
  [y, z] = [y * c - z * s, y * s + z * c];
  return [x, -y, z];
};
const frus = (r0: number, r1: number, y0: number, y1: number, n = 40): Face[] => {
  const F: Face[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI, m = (a + b) / 2, dy = y1 - y0, dr = r0 - r1, L = Math.hypot(dy, dr) || 1;
    F.push({ p: [[r0 * Math.cos(a), y0, r0 * Math.sin(a)], [r0 * Math.cos(b), y0, r0 * Math.sin(b)], [r1 * Math.cos(b), y1, r1 * Math.sin(b)], [r1 * Math.cos(a), y1, r1 * Math.sin(a)]], n: [(Math.cos(m) * dy) / L, dr / L, (Math.sin(m) * dy) / L] });
  }
  return F;
};
const circ = (r: number, y: number, n = 40): V3[] => [...Array(n)].map((_, i) => [r * Math.cos((i / n) * 2 * Math.PI), y, r * Math.sin((i / n) * 2 * Math.PI)]);
const ball = (R: number, top: number): Face[] => { const F: Face[] = []; const n = 16; for (let i = 0; i < n; i++) { const y0 = -R + ((top + R) * i) / n, y1 = -R + ((top + R) * (i + 1)) / n; F.push(...frus(Math.sqrt(Math.max(0, R * R - y0 * y0)), Math.sqrt(Math.max(0, R * R - y1 * y1)), y0, y1, 28)); } return F; };
// (it. 951) square layers for the cube and the pyramid
const sqf = (s0: number, s1: number, y0: number, y1: number): Face[] => { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; return c.map(([x0, z0], i) => { const [x1, z1] = c[(i + 1) % 4], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, dy = y1 - y0, dr = s0 - s1, L = Math.hypot(dy, dr) || 1; return { p: [[x0 * s0, y0, z0 * s0], [x1 * s0, y0, z1 * s0], [x1 * s1, y1, z1 * s1], [x0 * s1, y1, z0 * s1]] as V3[], n: [(mx * dy) / L, dr / L, (mz * dy) / L] as V3 }; }); };
const sq = (s: number, y: number): V3[] => [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]];
const pts = (ps: V3[]) => ps.map(p => rot(p)).map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

function Frame({ faces, flat, dot, color, edge, ring }: { faces: Face[]; flat?: V3[]; dot?: V3; color: string; edge: string; ring?: number }): ReactElement {
  // (light from the top left; screen y points down)
  const L: V3 = [-0.45, -0.6, 0.65];
  const sorted = faces.map(f => ({ f, z: f.p.reduce((s, p) => s + rot(p)[2], 0) / f.p.length, rn: rot(f.n) })).sort((a, b) => a.z - b.z);
  const d = dot ? rot(dot) : null;
  return (
    <svg viewBox="-50 -54 100 104" className="block w-full h-auto" aria-hidden="true">
      <ellipse cx={0} cy={44} rx={38} ry={6} fill="#000" opacity={0.35} />
      {sorted.map(({ f, rn }, i) => { const lit = Math.max(0, rn[0] * L[0] + rn[1] * L[1] + rn[2] * L[2]); const front = rn[2] > 0; return <polygon key={i} points={pts(f.p)} fill={color} fillOpacity={front ? 0.14 + lit * 0.22 : 0.07} stroke="none" />; })}
      {faces.length > 0 && !ring && <polygon points={pts(faces.map(f => f.p[0]))} fill="none" stroke={edge} strokeWidth={1.4} opacity={0.9} />}
      {ring !== undefined && <polygon points={pts(circ(ring, 0))} fill="none" stroke={edge} strokeWidth={1.4} />}
      {flat && <polygon points={pts(flat)} fill="#fde68a" fillOpacity={0.6} stroke="#fff" strokeWidth={1.6} />}
      {d && <circle cx={d[0]} cy={d[1]} r={3} fill="#fff" />}
    </svg>
  );
}

const Arrow = () => <svg viewBox="0 0 24 24" className="w-6 h-6 flex-none text-slate-400" aria-hidden="true"><path d="M3 12h15m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function BuildStrip({ shape }: { shape: 'cylinder' | 'cone' | 'sphere' | 'cube' | 'pyramid' }): ReactElement {
  const R = 34, H = 78, lo = -H / 2;
  const frames: ReactElement[] = shape === 'cylinder' ? [
    <Frame key="a" faces={[]} flat={circ(R, lo)} color="#38bdf8" edge="#7dd3fc" />,
    <Frame key="b" faces={frus(R, R, lo, lo + H * 0.5)} flat={circ(R, lo + H * 0.5)} color="#38bdf8" edge="#7dd3fc" />,
    <Frame key="c" faces={frus(R, R, lo, lo + H)} flat={circ(R, lo + H)} color="#38bdf8" edge="#7dd3fc" />,
  ] : shape === 'cube' ? [
    <Frame key="a" faces={[]} flat={sq(30, -30)} color="#a78bfa" edge="#ddd6fe" />,
    <Frame key="b" faces={sqf(30, 30, -30, 0)} flat={sq(30, 0)} color="#a78bfa" edge="#ddd6fe" />,
    <Frame key="c" faces={sqf(30, 30, -30, 30)} flat={sq(30, 30)} color="#a78bfa" edge="#ddd6fe" />,
  ] : shape === 'pyramid' ? [
    <Frame key="a" faces={[]} flat={sq(36, lo)} color="#e6b85c" edge="#f6dca0" />,
    <Frame key="b" faces={sqf(36, 18, lo, lo + H * 0.5)} flat={sq(18, lo + H * 0.5)} color="#e6b85c" edge="#f6dca0" />,
    <Frame key="c" faces={sqf(36, 0, lo, lo + H)} dot={[0, lo + H, 0]} color="#e6b85c" edge="#f6dca0" />,
  ] : shape === 'cone' ? [
    <Frame key="a" faces={[]} flat={circ(R, lo)} color="#6fbf8e" edge="#bfe8cd" />,
    <Frame key="b" faces={frus(R, R * 0.5, lo, lo + H * 0.5)} flat={circ(R * 0.5, lo + H * 0.5)} color="#6fbf8e" edge="#bfe8cd" />,
    <Frame key="c" faces={frus(R, 0, lo, lo + H)} dot={[0, lo + H, 0]} color="#6fbf8e" edge="#bfe8cd" />,
  ] : [
    <Frame key="a" faces={[]} dot={[0, -36, 0]} color="#f472b6" edge="#fbcfe8" />,
    <Frame key="b" faces={ball(36, 0)} flat={circ(36, 0)} color="#f472b6" edge="#fbcfe8" />,
    <Frame key="c" faces={ball(36, 36)} ring={36} color="#f472b6" edge="#fbcfe8" />,
  ];
  return (
    <span className="inline-flex items-center gap-1.5 w-full max-w-[26rem] min-w-[15rem]">
      {frames.map((f, i) => <span key={i} className="contents"><span className="flex-1 min-w-0">{f}</span>{i < 2 && <Arrow />}</span>)}
    </span>
  );
}
