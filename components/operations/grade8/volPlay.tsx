"use client";

// (it. 951, Julian — mock-up "Volume: turn the shapes", How it is built) How each shape is built, animated: a flat figure
// (light yellow) moved or turned into the solid — lift a circle (cylinder), spin a rectangle; lift a shrinking circle,
// spin a triangle, carve it out of a cylinder (cone); grow and shrink a circle, spin a half circle (sphere); point → line
// → square → cube; lift a shrinking square, stack thinner layers (pyramid). With voice and words (or one of them); every
// word turns green as the voice says it (onboundary; a steady timer when the voice doesn't report). The next step only
// once the animation is done and the voice has finished its sentence. The frames are drawn by VolSpin (`frame`)
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { type VolT } from './volGeo';
import { VO_COL, dims, type BFace, type BFrame, type V3 } from './VolSpin';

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
const circ = (r: number, y: number, th = 2 * Math.PI, n = 48, centre = false): V3[] => { const p = [...Array(n + 1)].map((_, i) => [r * Math.cos((i / n) * th), y, r * Math.sin((i / n) * th)] as V3); return centre ? [[0, y, 0], ...p] : p; };
const sq = (s: number, y: number): V3[] => [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]];
const ball = (R: number, top: number, th = 2 * Math.PI, nn = 32, layers = 22): BFace[] => { const F: BFace[] = []; for (let i = 0; i < layers; i++) { const y0 = -R + ((top + R) * i) / layers, y1 = -R + ((top + R) * (i + 1)) / layers; F.push(...frus(Math.sqrt(Math.max(0, R * R - y0 * y0)), Math.sqrt(Math.max(0, R * R - y1 * y1)), y0, y1, th, nn)); } return F; };
// a rim: its back half dashed (VolSpin works out which half faces away, at every turn)
const rim = (r: number, y: number) => ({ p: circ(r, y).slice(0, 48), closed: true, ring: true });
const axis = (lo: number, hi: number) => ({ p: [[0, lo - 10, 0], [0, hi + 16, 0]] as V3[], c: '#ffffff', w: 1.3, front: () => false });

type Step = [number, string, (x: number) => BFrame];
export function waysOf(t: VolT, r: number, h: number, a: number): Record<string, Step[]> {
  const { R, H, A } = dims(t, r, h, a), lo = -H / 2;
  const cyl = (hh: number): BFace[] => frus(R, R, lo, lo + hh);
  if (t === 0) return {
    'Lift a circle': [
      [2.5, `Start with a circle on the floor: radius r = ${r}.`, x => ({ flat: [{ p: circ(R * ease(x), lo, 2 * Math.PI, 48, true) }] })],
      [4.5, 'Lift it straight up. Every layer is the same circle, stacked on the one below.', x => { const hh = H * ease(x); return { faces: cyl(hh), lines: [rim(R, lo)], flat: [{ p: circ(R, lo + hh, 2 * Math.PI, 48, true) }] }; }],
      [3.5, `At height h = ${h} it stops: a cylinder. Volume = base area · height = π · r² · h.`, () => ({ faces: cyl(H), lines: [rim(R, lo), rim(R, lo + H)] })]],
    'Spin a rectangle': [
      [2.5, `Take a rectangle, r = ${r} wide and h = ${h} tall, standing on the axis.`, x => ({ flat: [{ p: [[0, lo, 0], [R, lo, 0], [R, lo + H * ease(x), 0], [0, lo + H * ease(x), 0]] }], lines: [axis(lo, lo + H)] })],
      [5, 'Turn it once around the axis. Its outer edge draws the curved side…', x => { const th = 2 * Math.PI * ease(x); return { faces: frus(R, R, lo, lo + H, th, Math.max(2, Math.round(48 * ease(x)))), flat: [{ p: [[0, lo, 0], [R * Math.cos(th), lo, R * Math.sin(th)], [R * Math.cos(th), lo + H, R * Math.sin(th)], [0, lo + H, 0]] }], lines: [axis(lo, lo + H)] }; }],
      [3, '…and the turn is a cylinder.', () => ({ faces: cyl(H), lines: [rim(R, lo), rim(R, lo + H)] })]],
  };
  if (t === 1) return {
    'Lift a shrinking circle': [
      [2.5, `Start with the base: a circle, r = ${r}.`, x => ({ flat: [{ p: circ(R * ease(x), lo, 2 * Math.PI, 48, true) }] })],
      [5, 'Lift it, and make it smaller as it rises, evenly, until it is just a point.', x => { const kk = ease(x), hh = H * kk, rr = R * (1 - kk); return { faces: frus(R, rr, lo, lo + hh), lines: [rim(R, lo)], flat: rr > 1 ? [{ p: circ(rr, lo + hh, 2 * Math.PI, 48, true) }] : [], dots: rr <= 1 ? [[0, lo + hh, 0]] : [] }; }],
      [3, 'That is a cone.', () => ({ faces: frus(R, 0, lo, lo + H), lines: [rim(R, lo)] })]],
    'Spin a triangle': [
      [2.5, `Take a right triangle: r = ${r} along the floor, h = ${h} up the axis.`, x => ({ flat: [{ p: [[0, lo, 0], [R * ease(x), lo, 0], [0, lo + H * ease(x), 0]] }] })],
      [5, 'Turn it once around the axis…', x => { const th = 2 * Math.PI * ease(x); return { faces: frus(R, 0, lo, lo + H, th, Math.max(2, Math.round(48 * ease(x)))), flat: [{ p: [[0, lo, 0], [R * Math.cos(th), lo, R * Math.sin(th)], [0, lo + H, 0]] }] }; }],
      [3, '…and the slanted side draws a cone.', () => ({ faces: frus(R, 0, lo, lo + H), lines: [rim(R, lo)] })]],
    'Cut it out of a cylinder': [
      [3, 'Start with a cylinder with the same base and the same height.', () => ({ faces: cyl(H).map(f => ({ ...f, c: VO_COL[0][0] })), lines: [rim(R, lo), rim(R, lo + H)].map(l => ({ ...l, c: VO_COL[0][1] })) })],
      [5, 'Carve away everything around the cone: 2/3 of the cylinder goes.', x => { const kk = ease(x); return { faces: [...cyl(H).map(f => ({ ...f, c: VO_COL[0][0], o: 1 - kk })), ...frus(R, 0, lo, lo + H).map(f => ({ ...f, o: kk }))], lines: [rim(R, lo), { ...rim(R, lo + H), c: VO_COL[0][1], w: 2.2 * (1 - kk) + 0.01 }] }; }],
      [3.5, 'What is left is the cone: 1/3 of the cylinder. V = 1/3 · π · r² · h.', () => ({ faces: frus(R, 0, lo, lo + H), lines: [rim(R, lo)] })]],
  };
  if (t === 2) return {
    'Grow and shrink a circle': [
      [2.5, 'Start with a single point at the bottom of the ball.', () => ({ dots: [[0, -R, 0]] })],
      [7, `Move a circle up: it grows to the full radius r = ${r} in the middle, then shrinks back to a point at the top.`, x => { const y = -R + 2 * R * ease(x), rr = Math.sqrt(Math.max(0, R * R - y * y)); return { faces: ball(R, y), flat: rr > 1 ? [{ p: circ(rr, y, 2 * Math.PI, 48, true) }] : [] }; }],
      [3, 'Every layer is a circle: together they make a sphere.', () => ({ faces: ball(R, R), lines: [rim(R, 0)] })]],
    'Spin a half circle': [
      [2.5, 'Take half a circle, standing on the axis.', x => ({ flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i * ease(x)) / 24; return [R * Math.cos(q), R * Math.sin(q), 0] as V3; }) }] })],
      [5, 'Turn it once around the axis…', x => { const th = 2 * Math.PI * ease(x); return { faces: ball(R, R, th, Math.max(2, Math.round(32 * ease(x))), 18), flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i) / 24; return [R * Math.cos(q) * Math.cos(th), R * Math.sin(q), R * Math.cos(q) * Math.sin(th)] as V3; }) }] }; }],
      [3, '…and the curve draws a sphere.', () => ({ faces: ball(R, R), lines: [rim(R, 0)] })]],
  };
  if (t === 3) return {
    'Point → line → square → cube': [
      [3, `Start with a point, and slide it a distance a = ${a}: a line.`, x => ({ dots: [[-A, -A, A]], lines: [{ p: [[-A, -A, A], [-A + 2 * A * ease(x), -A, A]], c: '#fde68a', w: 4 }] })],
      [3.5, `Slide the line back, a = ${a} again: a square, the base.`, x => { const z = A - 2 * A * ease(x); return { flat: [{ p: [[-A, -A, A], [A, -A, A], [A, -A, z], [-A, -A, z]] }] }; }],
      [4, `Lift the square straight up, a = ${a} once more…`, x => { const y = -A + 2 * A * ease(x); return { faces: sqf(A, A, -A, y), flat: [{ p: sq(A, y) }], lines: [{ p: sq(A, -A), closed: true }] }; }],
      [3.5, `…a cube: three moves of a, so V = a · a · a = a³ = ${a ** 3}.`, () => ({ faces: [...sqf(A, A, -A, A), { p: sq(A, A), n: [0, 1, 0] }, { p: sq(A, -A), n: [0, -1, 0] }], lines: [{ p: sq(A, -A), closed: true }, { p: sq(A, A), closed: true }, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ({ p: [[i * A, -A, j * A], [i * A, A, j * A]] as V3[] }))] })]],
  };
  return {
    'Lift a shrinking square': [
      [2.5, `Start with the base: a square, side a = ${a}.`, x => ({ flat: [{ p: sq(A * ease(x), lo) }] })],
      [5, 'Lift it and make it smaller as it rises, evenly, until it is a point: the top.', x => { const kk = ease(x), y = lo + H * kk, s = A * (1 - kk); return { faces: sqf(A, s, lo, y), lines: [{ p: sq(A, lo), closed: true }], flat: s > 1 ? [{ p: sq(s, y) }] : [], dots: s <= 1 ? [[0, y, 0]] : [] }; }],
      [3.5, 'A pyramid: 1/3 of a box with the same base and height. V = 1/3 · a² · h.', () => ({ faces: sqf(A, 0, lo, -lo), lines: [{ p: sq(A, lo), closed: true }] })]],
    'Stack thinner layers': [
      [6, 'Stack square layers, each one a little smaller than the one below…', x => { const n = 6, shown = Math.ceil(ease(x) * n), F: BFace[] = []; for (let i = 0; i < shown; i++) { const s = A * (1 - (i + 0.5) / n), y0 = lo + (H * i) / n, y1 = lo + (H * (i + 1)) / n; F.push(...sqf(s, s, y0, y1), { p: sq(s, y1), n: [0, 1, 0] }); } return { faces: F }; }],
      [4, '…make the layers thinner and thinner, and the steps become the smooth pyramid.', x => { if (x > 0.92) return { faces: sqf(A, 0, lo, -lo), lines: [{ p: sq(A, lo), closed: true }] }; const n = Math.round(6 + ease(x) * 30), F: BFace[] = []; for (let i = 0; i < n; i++) { const s = A * (1 - (i + 0.5) / n), y0 = lo + (H * i) / n, y1 = lo + (H * (i + 1)) / n; F.push(...sqf(s, s, y0, y1), { p: sq(s, y1), n: [0, 1, 0] }); } return { faces: F }; }]],
  };
}

// what the voice says for a word (symbols read out)
const SPOKEN = (w: string) => w.replace(/·/g, 'times').replace(/π/g, 'pi').replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/^1\/3$/, 'one third').replace(/^2\/3$/, 'two thirds').replace(/^=$/, 'equals').replace(/^≈$/, 'about').replace(/^→$/, 'then');
type Mode = 'both' | 'text' | 'voice';

export function VolBuild({ t, r, h, a, onFrame, small = false }: { t: VolT; r: number; h: number; a: number; onFrame: (f: BFrame | null) => void; small?: boolean }): ReactElement {
  const ways = waysOf(t, r, h, a), names = Object.keys(ways);
  const [way, setWay] = useState(names[0]);
  const [mode, setMode] = useState<Mode>('both');
  const [playing, setPlaying] = useState(false);
  const [caption, setCaption] = useState<{ words: string[]; said: number } | null>(null);
  const live = useRef({ onFrame });
  live.current = { onFrame };
  const stopRef = useRef<() => void>(() => {});
  useEffect(() => { if (!names.includes(way)) setWay(names[0]); }, [t, names, way]);
  // a new shape or new numbers: stop
  useEffect(() => () => stopRef.current(), [t, r, h, a]);

  const play = () => {
    const steps = ways[names.includes(way) ? way : names[0]];
    let si = 0, t0 = performance.now(), raf = 0, speaking = false, timer = 0, alive = true;
    const voiced = mode !== 'text' && typeof window !== 'undefined' && 'speechSynthesis' in window;
    const startStep = (i: number) => {
      si = i; t0 = performance.now();
      const words = steps[i][1].split(/\s+/).filter(Boolean);
      setCaption({ words, said: -1 });
      window.clearInterval(timer);
      const byTimer = (ms: number) => { let k = -1; timer = window.setInterval(() => { k++; setCaption(c => (c ? { ...c, said: k } : c)); if (k >= words.length - 1) window.clearInterval(timer); }, ms); };
      if (!voiced) { byTimer(330); return; }
      speechSynthesis.cancel();
      let spoken = '';
      const at = words.map(w => { const st = spoken.length; spoken += SPOKEN(w) + ' '; return st; });
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = 'en-US'; u.rate = 0.95;
      let got = false;
      speaking = true;
      u.onboundary = e => { if (e.name && e.name !== 'word') return; got = true; let k = 0; while (k + 1 < at.length && at[k + 1] <= e.charIndex) k++; setCaption(c => (c ? { ...c, said: k } : c)); };
      u.onend = u.onerror = () => { speaking = false; window.clearInterval(timer); setCaption(c => (c ? { ...c, said: words.length - 1 } : c)); };
      u.onstart = () => { window.setTimeout(() => { if (!got && alive) byTimer(380); }, 700); };
      speechSynthesis.speak(u);
      window.setTimeout(() => { if (!speechSynthesis.speaking) speaking = false; }, 1500);
    };
    const tick = () => {
      if (!alive) return;
      const [sec, txt] = steps[si], el = performance.now() - t0, x = Math.min(1, el / (sec * 1000));
      live.current.onFrame(steps[si][2](x));
      const need = Math.max(sec, txt.split(/\s+/).length * 0.36) * 1000;
      const next = voiced ? el >= sec * 1000 + 300 && !speaking : el >= need + 400;
      if (next) {
        if (si < steps.length - 1) startStep(si + 1);
        else { window.setTimeout(() => { if (alive) stop(true); }, 1800); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    const stop = (keepWords = false) => {
      alive = false; cancelAnimationFrame(raf); window.clearInterval(timer);
      if (voiced) speechSynthesis.cancel();
      live.current.onFrame(null); setPlaying(false);
      if (!keepWords) setCaption(null);
    };
    stopRef.current = () => stop();
    setPlaying(true);
    startStep(0);
    raf = requestAnimationFrame(tick);
  };

  const btn = `rounded-[0.55rem] border border-slate-700 bg-[linear-gradient(180deg,#273241,#161d27)] font-extrabold text-slate-200 shadow-[0_3px_0_#0a0e13] transition-transform active:translate-y-[2px] cursor-pointer ${small ? 'px-2 py-1 text-[0.62rem]' : 'px-2.5 py-1.5 text-[0.75rem]'}`;
  const on = 'border-[#38bdf8]! text-white translate-y-[2px] shadow-[0_1px_0_#38bdf8]!';
  return (
    <div data-vo-build className="w-full flex flex-col items-center gap-2" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span className={`font-bold text-slate-400 ${small ? 'text-[0.62rem]' : 'text-[0.75rem]'}`}>How it is built:</span>
        {names.map(n => <button key={n} type="button" disabled={playing} className={`${btn} ${n === way ? on : ''}`} onClick={() => setWay(n)}>{n}</button>)}
        <button type="button" data-vo-build-go className={`${btn} border-[#14b8a6]! bg-[linear-gradient(180deg,#5eead4,#14b8a6)]! text-[#06231f]! shadow-[0_3px_0_#0b5f56]!`} onClick={() => (playing ? stopRef.current() : play())}>{playing ? '⏹ Stop' : '▶ Build it'}</button>
        <select aria-label="Voice and words" value={mode} disabled={playing} onChange={e => setMode(e.target.value as Mode)} className={`${btn} pr-1`}>
          <option value="both">Voice + words</option><option value="text">Words only</option><option value="voice">Voice only</option>
        </select>
      </div>
      {caption && mode !== 'voice' && (
        <p aria-live="polite" className={`max-w-[40rem] rounded-xl border border-[#2b3a48] bg-[linear-gradient(180deg,#1b2530,#121922)] px-3.5 py-2 text-center font-bold text-slate-200 text-balance ${small ? 'text-[0.8rem]' : 'text-[1rem]'}`}>
          {caption.words.map((w, i) => <span key={i} className="transition-colors duration-150" style={{ color: i <= caption.said ? '#86efac' : undefined, textShadow: i === caption.said ? '0 0 10px rgba(134,239,172,.45)' : undefined }}>{w}{i < caption.words.length - 1 ? ' ' : ''}</span>)}
        </p>
      )}
    </div>
  );
}
