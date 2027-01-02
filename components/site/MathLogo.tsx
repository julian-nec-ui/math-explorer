"use client";

// (it. 569, Julian) Math Explorer's emblem, behind the sign in page (see SiteShell, .site-logo-full): a ring with formulas
// running along its dotted circle, πr² (π metallic green, r² red), √9 and 3 × 4, ∞ in metallic navy, the graph of
// y = ax + b, the four signs outside the ring (+ blue, − #ff1a75, × green, ÷ teal), a golden ruler and an orange set
// square in a V under it, a clear-glass cube and sphere in the top corners. (it. 586) ∫ x dx with its parabola under √9,
// a 3 × 3 silver matrix right of πr², the ring's formulas against the thick ring, a real radical on it.
// (it. 571, Julian) one thing in each corner: the set square upside down top left (between + and ×), the sphere top
// right (between + and ÷), the cube bottom right (between − and ÷), the ruler bottom left — the sphere and the cube on
// one circle (r 56) round the ring, clear of it. `simple` (a phone): fewer, bigger, thicker
// parts — the fine ones (the formulas on the ring, the grids, the graph's label) can't be read that small.
// Original artwork (no outside images); decorative only (aria-hidden)
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type CSSProperties } from 'react';

const INF = 'M0 0C2.2-4.2 8.6-4.2 8.6 0C8.6 4.2 2.2 4.2 0 0C-2.2-4.2-8.6-4.2-8.6 0C-8.6 4.2-2.2 4.2 0 0Z';
const MINUS = '#ff1a75';
// (it. 571, Julian) the ruler and the set square graduated like real ones, with their numbers: small, middle and long
// marks (the ruler: every 1.25 / 5 / 10, numbers 1–6; the set square: every 2 / 4 / 8 on both legs, numbers 1–5 and 1–4)
const RULER_TICKS = Array.from({ length: 51 }, (_, i) => `M${(4.5 + i * 1.25).toFixed(2)} 86v${i % 8 === 0 ? 4.6 : i % 4 === 0 ? 3.2 : 1.8}`).join('');
const RULER_NUMS = [1, 2, 3, 4, 5, 6].map(n => <text key={n} x={4.5 + n * 10} y="94.8" textAnchor="middle" fontSize="3.4" fontWeight={800} fill="#78350f" fontFamily="sans-serif">{n}</text>);
const SQUARE_TICKS = [
  ...Array.from({ length: 24 }, (_, k) => { const d = 2 + k * 2; return `M${112 - d} 108v-${d % 8 === 0 ? 3 : d % 4 === 0 ? 2.1 : 1.3}`; }),
  ...Array.from({ length: 20 }, (_, k) => { const d = 2 + k * 2; return `M112 ${108 - d}h-${d % 8 === 0 ? 3 : d % 4 === 0 ? 2.1 : 1.3}`; }),
].join('');
// (the set square is drawn turned upside down — top left —: its numbers are turned back so they read upright)
const SQUARE_NUMS = [
  ...[1, 2, 3, 4, 5].map(n => { const x = 112 - n * 8; return <text key={`h${n}`} x={x} y="103.6" textAnchor="middle" fontSize="3.1" fontWeight={800} fill="#1c0a02" fontFamily="sans-serif" transform={`rotate(180 ${x} 102.5)`}>{n}</text>; }),
  ...[1, 2, 3, 4].map(n => { const y = 108 - n * 8; return <text key={`v${n}`} x="106.6" y={y + 1.1} textAnchor="middle" fontSize="3.1" fontWeight={800} fill="#1c0a02" fontFamily="sans-serif" transform={`rotate(180 106.6 ${y})`}>{n}</text>; }),
];

// (it. 570) `part`: 'tools' (the ruler and the set square alone) or 'rest' (all but them) — so the page can show the
// tools a little stronger than the rest; 'all' by default
// (it. 749) a thin space: round = and the signs in the ring's formulas
const T = '\u2009';
// (it. 750–751, Julian) a fraction on the ring: the numerator over the denominator with a bar, small (0.44em), drawn
// back along the circle (each move in the piece's own em); it ends 0.178em (of the ring's letters) above the line —
// the tspan after it takes that back (dy="0.178em")
// (it. 753, Julian: too small) 0.7em, nearly the ring's own letters: the denominator just clear of the dotted circle, the
// numerator under the big ring; it ends 0.114em (of the ring's letters) above the line
const F = (n: string, d: string) => [
  <tspan key={`n${n}${d}`} fontSize="0.7em" dy="-0.571em">{n}</tspan>,
  <tspan key={`d${n}${d}`} fontSize="0.7em" dx="-0.73em" dy="0.939em">{d}</tspan>,
  <tspan key={`b${n}${d}`} fontSize="0.7em" dx="-0.8em" dy="-0.531em">–</tspan>,
];
// (it. 754, Julian) the dots between the formulas twice as big (a round bullet, 0.7em — the · was a speck), so the formulas
// stand apart; `k`: the keys' prefix
// (it. 780, Julian — mock-ups sphere-spin.html, login-sfera-2.html B) the full emblem's glass sphere: its parallels and
// meridians on a real sphere (radius 10, the axis tilted 15° toward us and turned −18° in the picture, as the lines were),
// turning slowly about its axis — one turn in SPHERE_S; the parts behind dotted and fainter, those in front solid, so a
// line coming round to the front turns solid
const SPHERE_S = 33;
const SPH_TILT = (15 * Math.PI) / 180, SPH_ROLL = (-18 * Math.PI) / 180;
const SPH_LATS = [-50, -25, 0, 25, 50], SPH_LONS = [0, 30, 60, 90, 120, 150];
const sphPoint = (lat: number, lon: number): [number, number, number] => {
  const cp = Math.cos(lat), x0 = 10 * cp * Math.sin(lon), y0 = -10 * Math.sin(lat), z0 = 10 * cp * Math.cos(lon);
  const y1 = y0 * Math.cos(SPH_TILT) - z0 * Math.sin(SPH_TILT), z1 = y0 * Math.sin(SPH_TILT) + z0 * Math.cos(SPH_TILT);
  return [x0 * Math.cos(SPH_ROLL) - y1 * Math.sin(SPH_ROLL), x0 * Math.sin(SPH_ROLL) + y1 * Math.cos(SPH_ROLL), z1];
};
// (the lines turned by `th`: what is in front, and what is behind, each one path)
const sphereLines = (th: number): { front: string; back: string } => {
  let front = '', back = '';
  const add = (pts: [number, number, number][]) => {
    let cur = '', side: boolean | null = null;
    for (const [x, y, z] of pts) {
      const f = z >= 0, xy = `${x.toFixed(2)} ${y.toFixed(2)}`;
      if (f !== side) { if (cur) { if (side) front += cur; else back += cur; } cur = `M${xy}`; side = f; } else cur += `L${xy}`;
    }
    if (cur) { if (side) front += cur; else back += cur; }
  };
  const N = 72;
  for (const la of SPH_LATS) add(Array.from({ length: N + 1 }, (_, i) => sphPoint((la * Math.PI) / 180, (i / N) * 2 * Math.PI + th)));
  for (const lo of SPH_LONS) add(Array.from({ length: N + 1 }, (_, i) => sphPoint(-Math.PI / 2 + (i / N) * 2 * Math.PI, (lo * Math.PI) / 180 + th)));
  return { front, back };
};
// (it. 810, Julian) two radii at a right angle and the line joining their ends, dotted, in white metal: one from the
// centre up to the top (the pole, on the axis: it stays), the other along the equator (it starts level, to the right,
// and turns with the sphere); `z`: how far in front the turning end is (−1 behind … 1 in front; it. 811: no longer used
// to fade them — they stay bright all round)
const sphereRadii = (th: number): { d: string; z: number } => {
  const [px, py] = sphPoint(Math.PI / 2, 0), [ex, ey, ez] = sphPoint(0, Math.PI / 2 + th);
  const f = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  return { d: `M${f(px, py)}L0 0L${f(ex, ey)}M${f(px, py)}L${f(ex, ey)}`, z: ez / 10 };
};
const SPH0 = sphereLines(0), RAD0 = sphereRadii(0);
// (it. 1084, Julian: "the dotted lines behind don't show the space; they should come to the far left and far right corners") the glass
// cube and pyramid: real solids seen in a light perspective, so every corner, hidden edge and line on a face is where it would be.
// `view`: a point (x right, y down, z to us) turned by `yaw`, tipped by `pitch`, seen from `d`; then made to fit the drawing's box
type P3 = [number, number, number];
const seen = (yaw: number, pitch: number, d: number, corners: P3[], fit: 'w' | 'h', size: number, dy: number) => {
  const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180;
  const at = ([x, y, z]: P3): [number, number] => {
    const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = z * Math.cos(a) - x * Math.sin(a);
    const k = d / (d - (z1 * Math.cos(b) - y * Math.sin(b)));
    return [x1 * k, (y * Math.cos(b) + z1 * Math.sin(b)) * k];
  };
  const q = corners.map(at), xs = q.map(c => c[0]), ys = q.map(c => c[1]);
  const x0 = Math.min(...xs), x9 = Math.max(...xs), y0 = Math.min(...ys), y9 = Math.max(...ys), s = size / (fit === 'w' ? x9 - x0 : y9 - y0);
  return (...pts: P3[]) => 'M' + pts.map(c => { const [x, y] = at(c); return `${((x - (x0 + x9) / 2) * s).toFixed(2)} ${((y - (y0 + y9) / 2) * s + dy).toFixed(2)}`; }).join('L');
};
const CUBE = (() => {
  const all = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map((z): P3 => [x, y, z]))), P = seen(33, 28, 12, all, 'w', 20, 0.25);
  const top = `${P([-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1])}Z`, left = `${P([-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1])}Z`, right = `${P([-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1])}Z`;
  const grid = [-1 / 3, 1 / 3].map(t => P([t, -1, -1], [t, -1, 1]) + P([-1, -1, t], [1, -1, t]) + P([-1, t, -1], [-1, t, 1]) + P([-1, -1, t], [-1, 1, t]) + P([t, -1, 1], [t, 1, 1]) + P([-1, t, 1], [1, t, 1])).join('');
  // (the hidden corner: from it, up, to the far left and to the far right)
  const c: P3 = [1, 1, -1];
  return { top, left, right, grid, back: P(c, [1, -1, -1]) + P(c, [-1, 1, -1]) + P(c, [1, 1, 1]) };
})();
const PYR = (() => {
  // (a regular tetrahedron: A the top; B in front, C right behind, D left behind)
  const h = Math.SQRT2, foot = (g: number): P3 => [Math.sin((g * Math.PI) / 180), h / 4, Math.cos((g * Math.PI) / 180)];
  const A: P3 = [0, -h * 0.75, 0], B = foot(0), C = foot(120), D = foot(240), P = seen(19, 20, 11, [A, B, C, D], 'h', 20.5, -0.6);
  const on = (q: P3, t: number): P3 => [A[0] + (q[0] - A[0]) * t, A[1] + (q[1] - A[1]) * t, A[2] + (q[2] - A[2]) * t];
  const level = (q: P3, r: P3) => [1 / 3, 2 / 3].map(t => P(on(q, t), on(r, t))).join('');
  return { left: `${P(A, D, B)}Z`, right: `${P(A, B, C)}Z`, grid: level(D, B) + level(B, C), backGrid: level(C, D), back: P(C, D) };
})();
// (it. 1085, Julian: "we have nothing for grade 1") 1 + 1 on the line that comes down from the middle of the ∞ (the plus on it, level with the
// tip of the graph's y axis) and an abacus under 3 × 4 (1, 2 and 3 beads set apart), in metallic jade; a little stronger than the formulas, in a layer of their own (SiteShell, .site-logo-first). Drawn, not written: the same in every browser
const ONES = [56.75, 63.4].map(x => `M${(x - 1).toFixed(2)} 66.2L${(x + 0.2).toFixed(2)} 65.2V68.7`).join(''), PLUS = 'M58.95 67H61.05M60 65.95V68.05';
const BEADS = [1, 2, 3].flatMap(n => Array.from({ length: 5 }, (_, i) => ({ n, x: Number((i < n ? 74.95 + i * 1.55 : 82 - (4 - i) * 1.55).toFixed(2)), y: Number((64.8 + 2.7 * n).toFixed(1)) })));
const D = (str: string, k: string) => str.split('·').flatMap((part, i) => (i ? [<tspan key={`${k}${i}`} fontSize="0.7em">•</tspan>, part] : [part]));

// (it. 779, Julian) 'solids': the glass cube, sphere and pyramid alone — the page shows them in a layer of their own, brighter
// than the rest of the emblem (SiteShell, .site-logo-solids); 'rest' is then all but them and the tools
// (it. 1012, Julian: a dark band at a phone's foot as Learn's / Explore's halves met) 'cube', 'sphere', 'pyramid', 'rad': each
// in an svg cut to its own box (CROP, in the emblem's 120 units), standing exactly where it stood. In one emblem-sized svg
// each layer cost a whole screen of the page's picture memory — Chrome on Android has 256 MB for a page, whatever the
// phone; past it, pieces of the page are left out for a moment
type Solid = 'cube' | 'sphere' | 'pyramid' | 'rad' | 'first';
// (the sphere's box holds it in its three places: as drawn, moved on a phone upright, moved on a phone sideways)
const CROP: Record<Solid, [number, number, number, number]> = { cube: [83, 83, 30, 32], sphere: [54, 5, 40, 34], pyramid: [-4, 62, 33, 33], rad: [54, 5, 40, 34], first: [51, 61, 36, 18] };
// (it. 1248) the turning ring's own box: the formulas end at 38.7 from the middle (60, 60); site/css .site-ring-layer stands there
const RING = '20 20 80 80';
const isSolid = (p: string): p is Solid => p in CROP;
const pc = (v: number) => `${(v * 100).toFixed(4)}%`;
export function MathLogo({ simple = false, className, part = 'all' }: { simple?: boolean; className?: string; part?: 'all' | 'tools' | 'rest' | 'ring' | Solid }): ReactElement {
  // (it. 809, Julian: the background flickered on a phone, at random) 'ring': the turning dotted circle and its formulas
  // alone, in an svg of their own that the page turns as a whole (site/css .site-ring-layer) — the graphics card turns
  // it, nothing is redrawn; before, the ring turned inside the big emblem and the whole emblem (its glow, its fading
  // edge, every formula) was redrawn at every frame. 'rest' is then without it
  const showTools = part === 'all' || part === 'tools', showRest = part === 'all' || part === 'rest', crop = isSolid(part) ? CROP[part] : null;
  const showOne = (n: Solid) => part === 'all' || part === n;
  const ringOnly = part === 'ring', showRing = part === 'all' || ringOnly;
  // (it. 817, Julian: the sphere's dotted triangle lost its shine under the solids' 62% and the emblem's fading edge)
  // 'rad': the triangle alone, where the sphere is, in a layer of its own at full strength with a soft glow (SiteShell,
  // site/css .site-logo-rad); 'solids' is then without it
  const radOnly = part === 'rad';
  // (it. 586, Julian) the ring's √ is drawn (a real radical, its bar over the 9 — the font's √ looked like a ✓): placed on
  // the hidden glyph's spot, measured in the browser (the font differs between systems); these numbers are Georgia's
  const ringRef = useRef<SVGTextElement>(null);
  // (it. 780) the sphere turning: its two paths redrawn ~30 times a second; held while the tour window is open (as the
  // ring) and not at all for someone who asked for less motion
  const sphBack = useRef<SVGPathElement>(null), sphFront = useRef<SVGPathElement>(null), sphRad = useRef<SVGPathElement>(null), sphRadSh = useRef<SVGPathElement>(null);
  useEffect(() => {
    const b = sphBack.current, f = sphFront.current;
    if ((!b || !f) && !sphRad.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, th = 0, last = performance.now(), acc = 0;
    // (it. 809) on a touch screen 15 times a second (was 30): each step redraws the solids' layer — the sphere turns once in
    // 33 s, so its lines move under half a degree a step and it still looks smooth
    const step = window.matchMedia('(pointer: coarse)').matches ? 66 : 33;
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      // (it. 805) and while the page is being moved (SiteShell: html.site-moving)
      const hold = document.documentElement.classList;
      if (!hold.contains('tour-open') && !hold.contains('site-moving')) {
        th += ((dt / 1000) / SPHERE_S) * 2 * Math.PI;
        acc += dt;
        if (acc >= step) { acc = 0; if (f && b) { const l = sphereLines(th); f.setAttribute('d', l.front); b.setAttribute('d', l.back); } const r = sphRad.current; if (r) { const q = sphereRadii(th); r.setAttribute('d', q.d); sphRadSh.current?.setAttribute('d', q.d); } }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const [rad, setRad] = useState('translate(82.71 86.07) rotate(142.7)');
  // (it. 750, Julian) more formulas on the ring (3³ = 27, ln e = 1, e ≈ 2.718, π ≈ 3.1416): the letters as big as the ring
  // allows — measured in the browser (the font differs between systems) and made smaller until the ring just closes
  const [ringFs, setRingFs] = useState(3.65);
  useLayoutEffect(() => {
    const t = ringRef.current;
    if (!t) return;
    try {
      const L = 2 * Math.PI * 34.5 - 1.2; // (it. 755: the ring closes with about one space)
      const size = (v: number) => t.setAttribute('font-size', v.toFixed(3));
      // first by the text's own length (too long: it leaves out the fractions' steps back — so this size surely fits) …
      let f = 5;
      for (let n = 0; n < 6; n++) {
        size(f);
        const len = t.getComputedTextLength();
        if (!len) return;
        if (len <= L && L - len < 1) break;
        f = Math.min(5, f * L / len);
      }
      // … then (it. 755) by how far round the text really ends — its last letter's end along the circle from the top — a
      // little bigger, as long as it still ends before the start (the ring stayed open by the fractions' steps back)
      const arc = () => { try { const e = t.getEndPositionOfChar(t.getNumberOfChars() - 1); return ((((Math.atan2(e.y - 60, e.x - 60) * 180) / Math.PI + 90) % 360 + 360) % 360) / 360 * 2 * Math.PI * 34.5; } catch { return -1; } };
      size(f);
      for (let n = 0; n < 4; n++) {
        const a0 = arc();
        if (!a0 || L - a0 < 0.6) break;
        const g = Math.min(5, f * (L - 0.4) / a0);
        size(g);
        const a1 = arc();
        if (a1 > L || a1 < a0) { size(f); break; }
        f = g;
      }
      setRingFs(Number(f.toFixed(3)));
    } catch { /* (not laid out yet: the size stays) */ }
  }, []);
  useLayoutEffect(() => {
    const t = ringRef.current;
    if (!t) return;
    try {
      const i = (t.textContent ?? '').indexOf('√');
      if (i < 0) return;
      const a = t.getStartPositionOfChar(i);
      setRad(`translate(${a.x.toFixed(2)} ${a.y.toFixed(2)}) rotate(${t.getRotationOfChar(i).toFixed(1)})`);
    } catch { /* (not laid out yet: the Georgia numbers stay) */ }
  }, [ringFs]);
  const p = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `${p}${n}`;
  const url = (n: string) => `url(#${id(n)})`;
  const s = simple;
  const inf = (k: number) => (
    <>
      <path d={INF} fill="none" stroke="#60a5fa" strokeOpacity={0.18} strokeWidth={5 * k} strokeLinejoin="round" />
      <path d={INF} fill="none" stroke="#60a5fa" strokeOpacity={0.28} strokeWidth={3.6 * k} strokeLinejoin="round" />
      <path d={INF} fill="none" stroke="#020617" strokeOpacity={0.75} strokeWidth={2.5 * k} strokeLinejoin="round" transform="translate(.35 .6)" />
      <path d={INF} fill="none" stroke={url('navy')} strokeWidth={2.4 * k} strokeLinejoin="round" />
      <path d={INF} fill="none" stroke="#dbeafe" strokeOpacity={0.6} strokeWidth={0.45 * k} strokeLinejoin="round" transform="translate(-.15 -.55)" />
    </>
  );
  // the clear-glass cube and sphere
  const cube = (
    <>
      <ellipse cx="0" cy="12.4" rx="11" ry="1.8" fill={url('shd')} />
      {/* (it. 779, Julian) the full emblem's glass: its faces brighter. (it. 1084, Julian) thin edges, the hidden ones dashed and clear, over the faces */}
      <g fillOpacity={s ? 0.35 : 0.3}>
        <path d={CUBE.top} fill={url('lTop')} /><path d={CUBE.left} fill={url('lLeft')} /><path d={CUBE.right} fill={url('lRight')} />
      </g>
      {!s && <path d={CUBE.grid} fill="none" stroke="#f0f9ff" strokeOpacity={0.4} strokeWidth={0.11} />}
      {!s && <path d={CUBE.back} fill="none" stroke="#fff" strokeOpacity={0.95} strokeWidth={0.2} strokeDasharray=".7 .75" strokeLinecap="round" />}
      <path d={CUBE.top + CUBE.left + CUBE.right} fill="none" stroke="#eaf6ff" strokeOpacity={s ? 0.7 : 0.95} strokeWidth={s ? 0.9 : 0.2} strokeLinejoin="round" />
      <ellipse cx="-2.5" cy="-6.6" rx="3" ry="1.2" fill={url('hl')} transform="rotate(-26 -2.5 -6.6)" />
    </>
  );
  // (it. 810 / 811, Julian) the two radii and the line joining them: dotted, turning with the sphere, in relief
  const radii = (
    <>
      {/* (it. 811, Julian) shorter dashes with wider gaps, brighter, never faded, and in relief: a dark copy a hair
          down and right under them. (it. 818, Julian) 30% thinner — 0.46 / 0.49, were 0.66 / 0.7; (it. 819) 15% more — 0.39 / 0.42; (it. 820) 15% more — 0.33 / 0.36 */}
      <path ref={sphRadSh} d={RAD0.d} fill="none" stroke="#0b1220" strokeOpacity={0.75} strokeWidth={0.36} strokeDasharray=".45 1.05" strokeLinecap="round" transform="translate(.18 .22)" />
      <path ref={sphRad} d={RAD0.d} fill="none" stroke={url('sRad')} strokeWidth={0.33} strokeDasharray=".45 1.05" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  const sphere = (
    <>
      <ellipse cx="1" cy="11.2" rx="8" ry="1.6" fill={url('shd')} />
      <circle r="10" fill={url('lSph')} fillOpacity={s ? 0.35 : 0.34} />
      {s ? (
      <g clipPath={url('sc')} fill="none" stroke="#f5f3ff" strokeOpacity={0.45} strokeWidth={0.6}>
        <ellipse rx="10" ry="2.6" transform="rotate(-18)" />
        <ellipse rx="4.5" ry="10" transform="rotate(-18)" />
      </g>
      ) : (
        <>
          {/* (it. 780) behind: dotted, fainter; in front: solid (set every frame while it turns — see the effect below). (it. 1084, Julian: sharper) thinner, brighter */}
          <path ref={sphBack} d={SPH0.back} fill="none" stroke="#f5f3ff" strokeOpacity={0.42} strokeWidth={0.24} strokeDasharray=".55 .55" strokeLinecap="round" />
          <path ref={sphFront} d={SPH0.front} fill="none" stroke="#f5f3ff" strokeOpacity={0.88} strokeWidth={0.27} strokeLinecap="round" />
        </>
      )}
      {!s && part === 'all' && radii}
      <circle r="10" fill="none" stroke="#ede9fe" strokeOpacity={s ? 0.75 : 0.95} strokeWidth={s ? 0.9 : 0.34} />
      <ellipse cx="-3.6" cy="-4.4" rx="2.6" ry="1.6" fill={url('hl')} transform="rotate(-30 -3.6 -4.4)" />
    </>
  );
  // (it. 587, Julian) a regular tetrahedron (four equilateral faces) in the same clear glass as the cube and the sphere,
  // tinted between their cyan and violet (indigo): drawn by PYR
  const pyramid = (
    <>
      <ellipse cx="0" cy="11.6" rx="11" ry="1.7" fill={url('shd')} />
      {/* (it. 1084, Julian) thin edges; the hidden one dashed and clear, the lines round the faces go on dotted behind, as the sphere's */}
      <g fillOpacity={0.55}><path d={PYR.left} fill={url('pF')} /><path d={PYR.right} fill={url('pR')} /></g>
      <path d={PYR.grid} fill="none" stroke="#e0e7ff" strokeOpacity={0.4} strokeWidth={0.11} />
      <path d={PYR.backGrid} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={0.11} strokeDasharray=".5 .7" strokeLinecap="round" />
      <path d={PYR.back} fill="none" stroke="#fff" strokeOpacity={0.95} strokeWidth={0.2} strokeDasharray=".7 .75" strokeLinecap="round" />
      <path d={PYR.left + PYR.right} fill="none" stroke="#eef2ff" strokeOpacity={0.95} strokeWidth={0.2} strokeLinejoin="round" />
      <ellipse cx="-2.6" cy="-2.5" rx="2.6" ry="1" fill={url('hl')} transform="rotate(-58 -2.6 -2.5)" />
    </>
  );
  // (it. 1085) a line in relief: its shade under it, its metal, a thread of light on its upper side
  const relief = (d: string, w: number, g: string) => (
    <>
      <path d={d} transform="translate(.06 .2)" stroke="#0b1016" strokeOpacity={0.6} strokeWidth={w + 0.08} />
      <path d={d} stroke={url(g)} strokeWidth={w} />
      <path d={d} transform="translate(-.08 -.14)" stroke="#ffffff" strokeOpacity={0.32} strokeWidth={Number((w * 0.2).toFixed(2))} />
    </>
  );
  const first = (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(3 3.35) scale(.95)">{relief(ONES, 0.72, 'k1')}{relief(PLUS, 0.56, 'k1')}</g>
      <g transform="translate(24.14 21.76) scale(.69)">
        {relief('M73.4 65H83.4V75.4H73.4Z', 0.7, 'k2')}
        <path d="M73.8 67.5H83M73.8 70.2H83M73.8 72.9H83" stroke="#f3e3bd" strokeOpacity={0.75} strokeWidth={0.22} />
        {BEADS.map(({ n, x, y }) => (
          <g key={`${n}${x}`} stroke="none"><ellipse cx={x} cy={y + 0.16} rx=".78" ry="1.08" fill="#0b1016" fillOpacity={0.5} /><ellipse cx={x} cy={y} rx=".76" ry="1.08" fill={url(`b${n}`)} /></g>
        ))}
      </g>
    </g>
  );
  return (
    <svg viewBox={crop ? crop.join(' ') : ringOnly ? RING : '0 0 120 120'} className={className} aria-hidden="true" focusable="false"
      style={crop ? { position: 'absolute', left: pc(crop[0] / 120), top: pc(crop[1] / 120), width: pc(crop[2] / 120), height: pc(crop[3] / 120),
        // (site/css: on a phone and an upright tablet the sphere fades by the emblem's own edge — the same circle, seen from its box)
        '--fade': `${pc(60 / crop[2])} ${pc(60 / crop[3])} at ${pc((60 - crop[0]) / crop[2])} ${pc((60 - crop[1]) / crop[3])}` } as CSSProperties : undefined}>
      <defs>
        <linearGradient id={id('rc')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#67e8f9" /><stop offset="1" stopColor="#0e7490" /></linearGradient>
        <linearGradient id={id('pm')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ecfdf5" /><stop offset=".45" stopColor="#6ee7a0" /><stop offset=".55" stopColor="#22c55e" /><stop offset="1" stopColor="#14532d" /></linearGradient>
        <linearGradient id={id('rl')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#b45309" /></linearGradient>
        <linearGradient id={id('sq')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a4d" /><stop offset="1" stopColor="#ff661a" /></linearGradient>
        <linearGradient id={id('navy')} gradientUnits="userSpaceOnUse" x1="0" y1="-4.6" x2="0" y2="4.6"><stop offset="0" stopColor="#bfdbfe" /><stop offset=".3" stopColor="#3b82f6" /><stop offset=".55" stopColor="#1d4ed8" /><stop offset=".8" stopColor="#1e3a8a" /><stop offset="1" stopColor="#172554" /></linearGradient>
        <linearGradient id={id('lTop')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0f9ff" /><stop offset="1" stopColor="#bae6fd" /></linearGradient>
        <linearGradient id={id('lLeft')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#7dd3fc" /></linearGradient>
        <linearGradient id={id('lRight')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7dd3fc" /><stop offset="1" stopColor="#38bdf8" /></linearGradient>
        <radialGradient id={id('lSph')} cx="38%" cy="32%" r="70%"><stop offset="0" stopColor="#f5f3ff" /><stop offset=".35" stopColor="#ddd6fe" /><stop offset=".75" stopColor="#a78bfa" /><stop offset="1" stopColor="#7c3aed" /></radialGradient>
        <linearGradient id={id('pF')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#eef2ff" /><stop offset="1" stopColor="#a5b4fc" /></linearGradient>
        <linearGradient id={id('pR')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a5b4fc" /><stop offset="1" stopColor="#4f46e5" /></linearGradient>
        <radialGradient id={id('hl')} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff" stopOpacity=".4" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <radialGradient id={id('shd')} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#000" stopOpacity=".4" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        {/* (it. 810) white metal for the sphere's radii (it. 812, Julian: whiter; it. 813, Julian: yellow; it. 814: the M's cyan; it. 815: bright orange; it. 816: #ffff80; it. 818: #ffffcc; it. 821, Julian: #66d9ff, with only a faint sheen round it): in the sphere's own units (a vertical line has no width to stretch over) */}
        <linearGradient id={id('sRad')} gradientUnits="userSpaceOnUse" x1="-10" y1="-10" x2="10" y2="10"><stop offset="0" stopColor="#c2efff" /><stop offset=".45" stopColor="#66d9ff" /><stop offset=".62" stopColor="#4fc8f0" /><stop offset="1" stopColor="#99e6ff" /></linearGradient>
        {/* (it. 1085) 1 + 1 and the abacus: metallic jade (the beads: jade, teal, leaf green) */}
        {part === 'first' && (
          <>
            {[['k1', 64, 69.6], ['k2', 64.5, 76]].map(([n, y1, y2]) => <linearGradient key={n} id={id(String(n))} gradientUnits="userSpaceOnUse" x1="0" y1={y1} x2="0" y2={y2}><stop offset="0" stopColor="#d8f5e8" /><stop offset=".5" stopColor="#74c9a8" /><stop offset="1" stopColor="#2f8068" /></linearGradient>)}
            {[['b1', '#def8ec', '#86d3b4', '#2a6b56'], ['b2', '#d4f1f0', '#66b9bd', '#235c66'], ['b3', '#e6f6d4', '#a3cc7f', '#4c6f34']].map(([n, a, b, c]) => <radialGradient key={n} id={id(n)} cx="36%" cy="30%" r="75%"><stop offset="0" stopColor={a} /><stop offset=".45" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>)}
          </>
        )}
        <clipPath id={id('sc')}><circle cx="0" cy="0" r="10" /></clipPath>
        <marker id={id('ar')} viewBox="0 0 6 6" refX="5" refY="3" markerWidth={s ? 2.6 : 4.4} markerHeight={s ? 2.6 : 4.4} orient="auto"><path d="M0 0L6 3L0 6Z" fill="#cbd5e1" /></marker>
        {/* (it. 586, Julian) the formulas' circle: r 34.5 (was 33) — up against the thick ring, clear of the dotted one */}
        <path id={id('rp')} d="M60 25.5 a34.5 34.5 0 1 1 -0.01 0" fill="none" />
        <linearGradient id={id('silv')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#e2e8f0" /><stop offset="1" stopColor="#94a3b8" /></linearGradient>
      </defs>
      {s ? (
        <>
          {showTools && (
            <>
          <g transform="rotate(-28 34 92)"><rect x="4" y="85" width="64" height="12" rx="2" fill={url('rl')} opacity={0.95} /><path d="M12 85v5M24 85v5M36 85v5M48 85v5M60 85v5" stroke="#78350f" strokeWidth={1.4} /></g>
          <g transform="rotate(180 60 60)"><g transform="rotate(14 88 92)"><path d="M62 108 L112 108 L112 64 Z" fill={url('sq')} /><path d="M78 102 L106 102 L106 79 Z" fill="#0c1418" opacity={0.85} /><path d="M72 108v-5M84 108v-5M96 108v-5M112 96h-5M112 84h-5M112 72h-5" stroke="#1c0a02" strokeWidth={1.4} /></g></g>
            </>
          )}
          {showRest && (
            <>
          <circle cx="60" cy="60" r="40" fill="rgba(8,20,24,.6)" stroke={url('rc')} strokeWidth={3.6} />
          <circle className="site-ring-spin" cx="60" cy="60" r="33" fill="none" stroke={url('rc')} strokeWidth={1.6} strokeDasharray="3 5" />
          <text x="60" y="51" textAnchor="middle" fontFamily="Georgia,serif" fontWeight={900}><tspan fontSize="25" fill={url('pm')}>π</tspan><tspan fontSize="16" fill="#ef4444" fontStyle="italic" dx="1">r</tspan><tspan fontSize="10" fill="#ef4444" dy="-10.5">2</tspan></text>
          <path d="M30 63l2.4 3 3.4-10h9.5" fill="none" stroke="#facc15" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          <text x="40.5" y="65" textAnchor="middle" fontSize="9" fontWeight={900} fill="#facc15" fontFamily="sans-serif">9</text>
          <text x="82" y="65" textAnchor="middle" fontSize="9" fontWeight={900} fontFamily="sans-serif" fill="#e4e4e7">3<tspan fill="#4ade80">×</tspan>4</text>
          <g stroke="#cbd5e1" strokeWidth={1.5} fill="none"><path d="M44 87H75" markerEnd={url('ar')} /><path d="M50 91V70" markerEnd={url('ar')} /></g>
          <path d="M45 90L71 72" stroke="#3b82f6" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx="50" cy="86.5" r="1.9" fill="#ef4444" />
          <g strokeLinecap="round" strokeWidth={3.4} fill="none"><path d="M60 4v11M54.5 9.5h11" stroke="#3b82f6" /><path d="M54.5 110.5h11" stroke={MINUS} /><path d="M5 55l9 9M14 55l-9 9" stroke="#4ade80" /><path d="M104 60h11" stroke="#5feded" /></g>
          <circle cx="109.5" cy="53.5" r="2" fill="#5feded" /><circle cx="109.5" cy="66.5" r="2" fill="#5feded" />
          <g transform="translate(60 59) scale(1.15)">{inf(1.25)}</g>
          <svg x="84.6" y="84.6" width="30" height="32" viewBox="-13 -13 26 28">{cube}</svg>
          <svg x="85.6" y="6.4" width="28" height="30" viewBox="-12 -12 24 26">{sphere}</svg>
            </>
          )}
        </>
      ) : (
        <>
          {showTools && (
            <>
          {/* (it. 587, Julian) slid 1.71 along its own axis, down and to the left (10 px at the emblem's 700 px) */}
          <g transform="translate(-1.51 0.8) rotate(-28 34 92)"><rect x="4" y="86" width="64" height="10" rx="1.5" fill={url('rl')} opacity={0.92} /><path d={RULER_TICKS} stroke="#78350f" strokeWidth={0.45} />{RULER_NUMS}</g>
          <g transform="rotate(180 60 60)"><g transform="rotate(14 88 92)"><path d="M62 108 L112 108 L112 64 Z" fill={url('sq')} /><path d="M84 99.5 L103.5 99.5 L103.5 82 Z" fill="#0c1418" opacity={0.85} /><path d={SQUARE_TICKS} stroke="#1c0a02" strokeWidth={0.45} />{SQUARE_NUMS}</g></g>
            </>
          )}
          {showRest && <circle cx="60" cy="60" r="40" fill="rgba(8,20,24,.6)" stroke={url('rc')} strokeWidth={2.6} />}
          {showRing && (
            <>
          {/* (it. 746, Julian) the dotted circle and the formulas on it turn slowly clockwise (one turn in 90 s — site/css
              .site-ring-spin); the big ring and all the rest stay */}
          <g className={ringOnly ? undefined : 'site-ring-spin'}>
          <circle cx="60" cy="60" r="33" fill="none" stroke={url('rc')} strokeWidth={0.9} strokeDasharray="2 4" />
          {/* (it. 586, Julian) the formulas: smaller (5, was 5.4), spaced to go round as before; the √ glyph hidden — drawn
              below as a real radical — and the 9 a hair up, under its bar. (it. 748, Julian) in the gap after 12 ÷ 3 = 4 the
              sphere's volume, V = ⁴⁄₃πr³ — the letters a little closer (0.65, was 1) so the ring still closes. (it. 749,
              Julian) thin spaces round =, + … (T); V smaller (4), level with the middle between the dotted circle and the
              ring; 4 over 3 stacked with a bar (tspans moved back and up / down along the circle), πr³ right after it.
              (it. 750, Julian: sketch ring-formulas.html, variant C) the letters 30% closer (0.091em — 0.455 at 5), the
              fraction smaller and higher (its 3 clear of the dotted circle), all in em of each piece's own size (they follow
              ringFs); after πr³: 3³ = 27, ln e = 1,
              e ≈ 2.718, π ≈ 3.1416. (it. 755, Julian) and Pythagoras, a² + b² = c², in the gap before ax + b */}
          <text ref={ringRef} fontSize={ringFs} fontWeight={700} fill="#67e8f9" opacity={0.85} fontFamily="Georgia,serif" letterSpacing="0.091em"><textPath href={`#${id('rp')}`}>{D(`ax${T}+${T}b${T}=${T}0 · `, 'a')}{F('3', '4')}<tspan dx="0.03em" dy="0.114em">{`${T}+${T}`}</tspan>{F('1', '4')}<tspan dx="0.03em" dy="0.114em">{D(`${T}=${T}1 · `, 'b')}</tspan><tspan fillOpacity={0}>√</tspan><tspan dy="-0.026em">9</tspan><tspan dy="0.026em">{D(`${T}=${T}3 · 3${T}×${T}4${T}=${T}12 · 12${T}÷${T}3${T}=${T}4 · `, 'c')}<tspan fontSize="0.8em">V</tspan>{`${T}=`}{F('4', '3')}<tspan dx="0.16em" dy="0.114em">{D(`πr³ · 3³${T}=${T}27 · ln${T}e${T}=${T}1 · e${T}≈${T}2.718 · π${T}≈${T}3.1416 · a²${T}+${T}b²${T}=${T}c² ·`, 'd')}</tspan></tspan></textPath></text>
          <path d="M0.3 -2.1L1.1 -2.5L2.3 -0.1L3.5 -4.5L8.7 -4.1" transform={`${rad} scale(${(0.926 * ringFs / 5).toFixed(4)}) translate(0 0.421)`} fill="none" stroke="#67e8f9" strokeOpacity={0.85} strokeWidth={0.59} strokeLinecap="round" strokeLinejoin="round" />
          </g>
            </>
          )}
          {showRest && (
            <>
          {/* (it. 1084, Julian: "too thick") from here on all thinner: πr² in the font's plain letters with a hair of an outline, √9, the parabola,
              3 × 4, the graph, ∞ (less glow too); the ∫ bigger than its x dx */}
          {/* (it. 586, Julian) πr² up and to the left (was x 60, y 49); its ² smaller and closer to the r */}
          <text x="55.57" y="46" textAnchor="middle" fontFamily="Georgia,serif" fontWeight={400} strokeLinejoin="round"><tspan fontSize="20" fill={url('pm')} stroke={url('pm')} strokeWidth={0.16}>π</tspan><tspan fontSize="12.5" fill="#ef4444" stroke="#ef4444" strokeWidth={0.12} fontStyle="italic" dx="1">r</tspan><tspan fontSize="5.8" fill="#ef4444" stroke="#ef4444" strokeWidth={0.08} dx="-0.2" dy="-7.2">2</tspan></text>
          {/* (it. 586, Julian) a 3 × 3 matrix in silver-white, right of r (down and right of it, clear of ² and of 3 × 4) */}
          <path d="M71.05 42.5H70.05V50.25H71.05M79.75 42.5H80.75V50.25H79.75" fill="none" stroke={url('silv')} strokeWidth={0.55} strokeLinejoin="round" />
          {[[2, 0, 1], [4, 3, 5], [1, 7, 2]].map((row, i) => row.map((n, j) => <text key={`m${i}${j}`} x={(72.5 + 2.9 * j).toFixed(2)} y={(44.65 + 2.45 * i).toFixed(2)} textAnchor="middle" fontSize="2.3" fontWeight={700} fontFamily="sans-serif" fill={url('silv')}>{n}</text>))}
          {/* (it. 586, Julian) √9 1.5 higher (was M34 60, y 61.5) — more room above ∫ x dx */}
          <path d="M34 58.5l1.8 2.3 2.6-7.4h7" fill="none" stroke="#facc15" strokeWidth={0.75} strokeLinecap="round" strokeLinejoin="round" />
          <text x="41.8" y="60" textAnchor="middle" fontSize="6.2" fontWeight={400} fill="#facc15" stroke="#facc15" strokeWidth={0.14} fontFamily="sans-serif">9</text>
          {/* (it. 586, Julian — B1) under √9, in its yellow: the graph of x²/2 (∫ x dx = x²/2 + C) on small axes, vertex at
              their origin, and "∫ x dx" under it — between √9 and the ruler, clear of both */}
          <path d="M36.2 71.5H45.8M41 72.4V63.6" stroke="#cbd5e1" strokeWidth={0.3} fill="none" strokeLinecap="round" />
          <path d="M37 64.5Q41 78.5 45 64.5" fill="none" stroke="#facc15" strokeWidth={0.62} strokeLinecap="round" />
          <text x="41" y="76.6" textAnchor="middle" fontFamily="Georgia,serif" fontStyle="italic" fontWeight={400} fontSize="4.4" fill="#facc15" stroke="#facc15" strokeWidth={0.08}><tspan fontSize="6.4" dy="0.75">∫</tspan><tspan dx="-0.3" dy="-0.75"> x dx</tspan></text>
          <text x="81" y="61.5" textAnchor="middle" fontSize="6.2" fontWeight={400} fontFamily="sans-serif" fill="#e4e4e7" stroke="#e4e4e7" strokeWidth={0.14}>3<tspan fill="#4ade80" stroke="#4ade80"> × </tspan>4</text>
          <g stroke="#cbd5e1" strokeWidth={0.48} fill="none"><path d="M44 85H76" markerEnd={url('ar')} /><path d="M50 89V65" markerEnd={url('ar')} /></g>
          <path d="M45 88.5L71 68" stroke="#3b82f6" strokeWidth={0.9} strokeLinecap="round" />
          <circle cx="50" cy="84.5" r="0.85" fill="#ef4444" />
          <text x="61" y="81" fontFamily="Georgia,serif" fontStyle="italic" fontSize="4.8" fontWeight={400} fill="#93c5fd" stroke="#93c5fd" strokeWidth={0.08}>y = ax + b</text>
          <g strokeLinecap="round" strokeWidth={2.2} fill="none" opacity={0.9}><path d="M60 6v8M56 10h8" stroke="#3b82f6" /><path d="M56 110h8" stroke={MINUS} /><path d="M7 57l6 6M13 57l-6 6" stroke="#4ade80" /><path d="M106 60h8" stroke="#5feded" /></g>
          <circle cx="110" cy="55.5" r="1.2" fill="#5feded" opacity={0.9} /><circle cx="110" cy="64.5" r="1.2" fill="#5feded" opacity={0.9} />
          <g transform="translate(60 57.5) scale(.95)">{inf(0.6)}</g>
            </>
          )}
          {radOnly && (
            // (it. 817) the triangle alone, where the sphere is; the sphere's outline and shadow drawn as nothing, so the
            // group's box is the sphere's and a phone moves and shrinks it with the sphere (site/css .site-sphere)
            <g className="site-sphere"><svg x="76.26" y="9.19" width="14.5" height="15.71" viewBox="-12 -12 24 26">
              <ellipse cx="1" cy="11.2" rx="8" ry="1.6" fill="none" /><circle r="10" fill="none" />{radii}
            </svg></g>
          )}
          {/* (it. 779, Julian — mock-up B5) the three solids as far from the big ring as the pyramid (the reference): the cube a
              little closer (and 2–3 px back along the diagonal), the sphere smaller (14.5, was 24) and moved left along the
              ring — out from under the sign in card */}
          {showOne('cube') && <svg x="85.06" y="84.98" width="26" height="28" viewBox="-13 -13 26 28">{cube}</svg>}
          {/* (it. 797, Julian) in a group of its own, so a phone can move and shrink it (site/css .site-sphere) */}
          {showOne('sphere') && <g className="site-sphere"><svg x="76.26" y="9.19" width="14.5" height="15.71" viewBox="-12 -12 24 26">{sphere}</svg></g>}
          {/* (it. 587, Julian) the glass pyramid: left, halfway between × and the ruler, tilted 14° */}
          {showOne('first') && first}
          {showOne('pyramid') && <svg x="2" y="68" width="21" height="21" viewBox="-13 -13 26 28" overflow="visible"><g transform="rotate(-14)">{pyramid}</g></svg>}
        </>
      )}
    </svg>
  );
}
