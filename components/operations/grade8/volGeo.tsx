"use client";

// (it. 950, Julian — mock-up "Volume board", 1466ad8a) Volume of cylinders, cones and spheres, grade 8 (8.G.9). The shapes
// drawn round and see-through: the cylinder blue glass (Julian: the best one), the cone sage glass, the sphere rose glass
// (Julian picked them from "cone and sphere colours", ec939a8a). Only the hidden edges dashed (the back half of a circle,
// the axis, the radius, the diagonal). h beside the axis, halfway between the diagonal's crossing and the back edge; r over
// the middle of one radius. The water fills the cylinder (cone poured in: a third). Used by the board, lessons and test
import { type ReactElement, type ReactNode } from 'react';
import { nodeText } from '../../testing/demo/said';

// (it. 951, Julian) a fraction written 1 over 3 (not ⅓); the children stay the text "1/3", so the voice still reads it
export const Fr = ({ children }: { children: ReactNode }): ReactElement => {
  const [a, b] = nodeText(children).split('/');
  return <span className="inline-flex flex-col items-center align-middle leading-none text-[0.8em] mx-[0.08em] not-italic" aria-label={`${a}/${b}`}><span className="border-b-2 border-current px-[0.2em] pb-[2px]">{a}</span><span className="px-[0.2em] pt-[2px]">{b}</span></span>;
};
export const VO_CY = '#38bdf8', VO_CO = '#6fbf8e', VO_SP = '#f472b6';
// (it. 951) 3 cube, 4 square pyramid (drawn by VolSpin)
// (it. 1058) 5 a cone frustum, 6 a square pyramid frustum (drawn by VolSpin too)
export type VolT = 0 | 1 | 2 | 3 | 4 | 5 | 6;
// (it. 1003, Julian) Explain to Me: before a line is drawn, its two ends light up in gold (a centre with two crossing
// diameters, so it is seen to be the centre), and they stay while the line is drawn — `show['@h']` 1: where it starts,
// 2: both ends; (it. 1013, Julian) 3: the line drawn, both ends small, and they stay (no pulse, no crossing diameters)
export type Mark = { p: number[]; cross?: number[][][] };
// (it. 1201, Julian: "the yellow points a little smaller; the two ends of the height in another colour")
const END_S = 0.45, H_END = '#c4a5ff';
// (it. 1013, Julian) the right angle: a little bigger than it was, coral — no line of a shape has that colour
export const RIGHT = '#ff6b5e';
// (`still`: the shape is being turned by hand — the dots go with it at once)
export const marksOf = (show: Record<string, number> | undefined, ends: Record<string, Mark[]>, k: number, still = false): ReactElement[] => Object.entries(ends).sort((a, b) => Number(a[0] === 'h') - Number(b[0] === 'h')).flatMap(([key, m]) => m.slice(0, show?.[`@${key}`] ?? 0).map((d, i) => (
  <g key={`m-${key}-${i}`} data-vo-dot={(show?.[`@${key}`] ?? 0) < 3 ? key : undefined} data-vo-end={key} style={{ animation: 'fadeSlow .35s ease-out both' }}>
    {(show?.[`@${key}`] ?? 0) < 3 && d.cross?.map((c, j) => <line key={j} x1={c[0][0]} y1={c[0][1]} x2={c[1][0]} y2={c[1][1]} stroke="#fcd34d" strokeWidth={1.3 * k} strokeDasharray={`${3 * k} ${3 * k}`} opacity={0.85} />)}
    {(show?.[`@${key}`] ?? 0) < 3 && [0, 0.55].map(b => (
      <circle key={b} cx={d.p[0]} cy={d.p[1]} r={5 * k} fill="none" stroke="#fcd34d" strokeWidth={2 * k} opacity={0}>
        <animate attributeName="r" values={`${5 * k};${17 * k}`} dur="1.1s" begin={`${b}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.95;0" dur="1.1s" begin={`${b}s`} repeatCount="indefinite" />
      </circle>
    ))}
    <g style={{ transform: `translate(${d.p[0]}px, ${d.p[1]}px) scale(${(show?.[`@${key}`] ?? 0) < 3 ? 1 : END_S})`, transition: still ? undefined : 'transform .6s ease-out' }}><circle r={(key === 'h' && (show?.['@h'] ?? 0) >= 3 ? 7 : 5.5) * k} fill={key === 'h' && (show?.['@h'] ?? 0) >= 3 ? H_END : '#fcd34d'} stroke="#0b0f14" strokeWidth={1.5 * k} /></g>
  </g>
)));

export type VolFigProps = {
  t: VolT; r: number; h: number; id: string;
  fill?: number; disk?: boolean; cyl?: boolean; pour?: number; narrow?: boolean;
  labels?: boolean; rl?: string; hl?: string; dia?: boolean;
  // the width it is shown at, in px: the words keep the same size whatever the shape's size
  px?: number;
  // fill a box of a fixed height (the board: no jump when the cone comes in beside the cylinder)
  fit?: boolean;
  // the words' least size, as a share of the picture (lessons, tests, PDF: their pictures can be shown small)
  lr?: number;
};

// "45π", "40/3 π"
export const piText = (num: number, den = 1): string => { const g = gcd(Math.abs(num), den), a = num / g, b = den / g; return b === 1 ? pn(a) : `${a}/${b} π`; };
// (it. 1025: r = 1) "π", not "1π"
export const pn = (n: number): string => (n === 1 ? 'π' : `${n}π`);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
// (it. 1025, Julian: numbers from 1 to 25, "h = 1, r = 3 or h = 3, r = 1 — but the picture must fit") how high a shape is
// DRAWN, in the units of its r (a pyramid: of its base's reach): about as it is while it is near as high as wide, then
// less and less — a flat one stays flat and a tall one tall, never so thin that its lines and words have no room. The
// numbers written on it are the real ones
export const soft = (q: number, most: number): number => Math.exp(most * Math.tanh(Math.log(q) / most));
export const drawnH = (t: VolT, r: number, h: number): number => (t === 0 ? 2 * r * soft(h / (2 * r), 0.85) : t === 1 ? 2.5 * r * soft(h / (2 * r), 0.5) : h);
// (it. 1106, Julian: "not R = 21 with r = 1: it looks like a cone, the small radius can't be read") a frustum's top: from a third to 0.72 of its
// base, every way — seen, and still smaller (Learning, the lessons, the tests)
export const topOk = (top: number, big: number): boolean => top / big >= 1 / 3 - 1e-9 && top / big <= 0.72;
export const cylV = (r: number, h: number) => r * r * h;
export const coneV = (r: number, h: number) => (r * r * h) / 3;
export const sphV = (r: number) => (4 * r ** 3) / 3;

export function VolFig({ t, r, h, id, fill = 0, disk = false, cyl = false, pour = 0, narrow = false, labels = true, rl, hl, dia = false, px = 300, fit = false, lr = 0.052, show }: VolFigProps & { show?: Record<string, number> }): ReactElement {
  // (it. 962, Julian) Explain to Me draws each line right after it is named: `show` — how far (0 … 1) the height (h), the
  // radius (r) and the other lines (d: the diagonal, the diameter) are drawn; a label once its line is whole
  const sv = (key: string) => (show ? show[key] ?? 0 : 1);
  const op = (key: string) => (sv(key) >= 1 ? 1 : 0);
  const hd = drawnH(cyl && t !== 2 ? 0 : t, r, h), U = Math.min(250 / Math.max(hd, 2 * r), 150 / r), cx = 165, base = 305, R = r * U, H = (t === 2 ? 2 * r : hd) * U, top = base - H, e = R * 0.32;
  const withCone = t === 1 && cyl;
  const kx = withCone ? (narrow ? cx + R * 0.35 : cx + R + 120) : cx, kb = withCone ? (narrow ? top - e - 10 : top + H * 0.62) : base;
  const kR = withCone ? R * 0.55 : R, kH = withCone ? H * 0.55 : H, ke = kR * 0.32;
  // the box round it all (what the mock-up measured with getBBox)
  const y1 = base + 8 + e * 1.1;
  let x0 = cx - R * 1.15, x1 = Math.max(cx + R * 1.15, labels ? cx + 95 : 0), y0 = top - e;
  if (withCone) { const m = Math.max(kR + 4, kH * 0.62); x0 = Math.min(x0, kx - m); x1 = Math.max(x1, kx + m); y0 = Math.min(y0, kb - kH / 2 - m); }
  const pad = 12, vx = x0 - pad, vy = y0 - pad, vw = x1 - x0 + 2 * pad, vh = y1 - y0 + 2 * pad;
  const k = Math.max(1, vw / px), fs = Math.max(15 * k, Math.max(vw, vh) * lr);
  const lab = (x: number, y: number, s: string, key: string, end = false) => <text key={key} x={x} y={y} textAnchor={end ? 'end' : undefined} fontSize={fs} fontWeight={800} fill="#fff" style={{ paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 4 * k, strokeLinejoin: 'round' }}>{s}</text>;
  const G = (s: string) => `${id}-${s}`;
  const showGlass = t === 0 || cyl;
  const dash = (x1_: number, y1_: number, x2: number, y2: number, op: number, da = '5 5', c = '#e0f2fe', sw = 1.5, key?: string) => <line key={key} x1={x1_} y1={y1_} x2={x2} y2={y2} stroke={c} strokeWidth={sw} strokeDasharray={da} opacity={op} />;
  const sc = base - r * U;
  const yh = ((top + base) / 2 + (base - e)) / 2;
  // (the water's surface in the way of h: h just above it)
  // (a short shape with big words: h kept clear above r)
  const lv = base - fill * H, h0 = Math.min(yh + 5, base - 9 - fs * 1.25), hy = fill > 0 && fill < 1 && Math.abs(lv - h0) < 24 * k ? lv - 16 * k : h0;
  // a dashed line drawn from (x1, y1) as far as `key` says
  const dg = (key: string, x1_: number, y1_: number, x2: number, y2: number, o: number, da = '5 5', c = '#e0f2fe', sw = 1.5, kk?: string) => (sv(key) > 0 ? dash(x1_, y1_, x1_ + (x2 - x1_) * sv(key), y1_ + (y2 - y1_) * sv(key), o, da, c, sw, kk) : null);
  const labO = (key: string, el: ReactElement) => <g key={el.key ?? key} opacity={op(key)} style={{ transition: 'opacity .5s' }}>{el}</g>;
  const mc = t === 2 ? sc : base, cross = (y: number) => [[[cx - R, y], [cx + R, y]], [[cx, y - e], [cx, y + e]]];
  const ends: Record<string, Mark[]> = t === 1 ? (withCone ? { ch: [{ p: [cx, top] }, { p: [cx, base] }], cr: [{ p: [cx, base] }, { p: [cx + R, base] }] } : {}) : {
    h: t === 2 ? [{ p: [cx, sc - R] }, { p: [cx, sc + R] }] : [{ p: [cx, top], cross: t === 0 ? cross(top) : undefined }, { p: [cx, base], cross: cross(base) }],
    r: [{ p: [cx, mc], cross: cross(mc) }, { p: [cx + R, mc] }],
  };
  const tr = (ms = 900) => `transform ${ms}ms cubic-bezier(.3,.8,.3,1)`;
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className={`block w-full ${fit ? 'h-full' : 'h-auto'}`} role="img" aria-label={t === 0 ? 'cylinder' : t === 1 ? 'cone' : 'sphere'}>
      <defs>
        <linearGradient id={G('c')} x1="0" x2="1"><stop offset="0" stopColor="#0c4a6e" /><stop offset=".35" stopColor="#38bdf8" /><stop offset=".6" stopColor="#7dd3fc" /><stop offset="1" stopColor="#0c4a6e" /></linearGradient>
        <linearGradient id={G('o')} x1="0" x2="1"><stop offset="0" stopColor="#1f4a32" /><stop offset=".42" stopColor="#6fbf8e" /><stop offset=".62" stopColor="#bfe8cd" /><stop offset="1" stopColor="#1f4a32" /></linearGradient>
        <radialGradient id={G('s')} cx=".36" cy=".3" r=".75"><stop offset="0" stopColor="#fbcfe8" /><stop offset=".5" stopColor="#f472b6" /><stop offset="1" stopColor="#6b1d3f" /></radialGradient>
        <linearGradient id={G('w')} x1="0" x2="1"><stop offset="0" stopColor="#0f5249" /><stop offset=".45" stopColor="#3cc4b4" /><stop offset="1" stopColor="#0f5249" /></linearGradient>
        <clipPath id={G('cl')}><rect x={cx - R} y={top} width={2 * R} height={H} /><ellipse cx={cx} cy={base} rx={R} ry={e} /></clipPath>
        <filter id={G('sh')} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodOpacity=".55" /></filter>
      </defs>
      <ellipse cx={cx} cy={base + 8} rx={R * 1.15} ry={e * 1.1} fill="#000" opacity={0.35} />
      {/* the cylinder: blue glass */}
      <g opacity={showGlass ? (t === 2 ? 0.9 : 1) : 0} style={{ transition: 'opacity .6s' }}>
        <rect x={cx - R} y={top} width={2 * R} height={H} fill={`url(#${G('c')})`} opacity={0.28} />
        <ellipse cx={cx} cy={base} rx={R} ry={e} fill="#0c4a6e" opacity={0.5} />
        <path d={`M${cx - R} ${top} V${base} A${R} ${e} 0 0 0 ${cx + R} ${base} V${top}`} fill="none" stroke="#7dd3fc" strokeWidth={2} />
        <path d={`M${cx - R} ${base} A${R} ${e} 0 0 1 ${cx + R} ${base}`} fill="none" stroke="#7dd3fc" strokeWidth={1.6} strokeDasharray="5 5" opacity={0.85} />
        {t !== 2 && dg(t === 1 && cyl ? 'ch' : 'h', cx, top, cx, base, 0.75)}
        {t !== 2 && dg('d', cx - R, base, cx + R, base, 0.55, '4 5', '#e0f2fe', 1.3)}
        {t !== 2 && dg('d', cx - R, base, cx + R, top, 0.45, '4 6', '#e0f2fe', 1.3)}
        <ellipse cx={cx} cy={top} rx={R} ry={e} fill="rgba(125,211,252,.12)" stroke="#7dd3fc" strokeWidth={2} />
      </g>
      {/* the water (blue in the cylinder, teal from the cones) */}
      {t !== 2 && (
        <g clipPath={`url(#${G('cl')})`} opacity={fill > 0 ? 1 : 0} style={{ transition: 'opacity .4s' }}>
          <rect x={cx - R} y={top} width={2 * R} height={H + e + 2} fill={`url(#${G(t === 1 ? 'w' : 'c')})`} opacity={0.45} style={{ transform: `translateY(${(1 - fill) * H}px)`, transition: tr() }} />
        </g>
      )}
      {t !== 2 && fill > 0 && <ellipse cx={cx} cy={base} rx={R} ry={e} fill={t === 1 ? '#5eead4' : '#7dd3fc'} opacity={0.35} stroke={t === 1 ? '#99f6e4' : '#bae6fd'} strokeWidth={1.4} style={{ transform: `translateY(${-fill * H}px)`, transition: tr() }} />}
      {/* (Julian: hollow glass, not a solid) the front edges again, over the water */}
      {showGlass && t !== 2 && <g><path d={`M${cx - R} ${top} V${base} A${R} ${e} 0 0 0 ${cx + R} ${base} V${top}`} fill="none" stroke="#7dd3fc" strokeWidth={2} /><ellipse cx={cx} cy={top} rx={R} ry={e} fill="none" stroke="#7dd3fc" strokeWidth={2} /></g>}
      {t === 0 && disk && <ellipse cx={cx} cy={base} rx={R} ry={e} fill="#38bdf8" fillOpacity={0.55} stroke="#e0f2fe" strokeWidth={2} />}
      {/* the cone: sage glass; beside the cylinder (or above it on a narrow screen) when it is poured in */}
      {t === 1 && (
        <g filter={`url(#${G('sh')})`} style={{ transform: `rotate(${pour}deg)`, transformBox: 'view-box', transformOrigin: `${kx}px ${kb - kH / 2}px`, transition: tr(600) }}>
          <path d={`M${kx - kR} ${kb} L${kx} ${kb - kH} L${kx + kR} ${kb} A${kR} ${ke} 0 0 1 ${kx - kR} ${kb}`} fill={`url(#${G('o')})`} fillOpacity={0.32} stroke="#bfe8cd" strokeWidth={2} />
          <path d={`M${kx - kR} ${kb} A${kR} ${ke} 0 0 1 ${kx + kR} ${kb}`} fill="none" stroke="#bfe8cd" strokeWidth={1.5} strokeDasharray="4 4" opacity={0.8} />
          {dg('h', kx, kb - kH, kx, kb, 0.8, '4 4', '#fff', 1.4)}
          {dg('r', kx, kb, kx + kR, kb, 0.8, '4 4', '#fff', 1.4)}
          {/* (it. 1013) the ends of h and r stay with the cone, wherever it goes */}
          {marksOf(show, { h: [{ p: [kx, kb - kH] }, { p: [kx, kb], cross: [[[kx - kR, kb], [kx + kR, kb]], [[kx, kb - ke], [kx, kb + ke]]] }], r: [{ p: [kx, kb], cross: [[[kx - kR, kb], [kx + kR, kb]], [[kx, kb - ke], [kx, kb + ke]]] }, { p: [kx + kR, kb] }] }, k)}
        </g>
      )}
      {/* the sphere: rose glass, in a cylinder 2r high */}
      {t === 2 && (
        <g>
          <circle cx={cx} cy={sc} r={R} fill={`url(#${G('s')})`} fillOpacity={0.3} stroke="#fbcfe8" strokeWidth={1.8} filter={`url(#${G('sh')})`} />
          <path d={`M${cx - R} ${sc} A${R} ${e} 0 0 0 ${cx + R} ${sc}`} fill="none" stroke="#fbcfe8" strokeWidth={1.6} opacity={0.85} />
          <path d={`M${cx - R} ${sc} A${R} ${e} 0 0 1 ${cx + R} ${sc}`} fill="none" stroke="#fbcfe8" strokeWidth={1.4} strokeDasharray="5 5" opacity={0.65} />
          {dg(cyl ? 'h' : 'd', cx, sc - R, cx, sc + R, 0.6, '4 5', '#fbcfe8', 1.3)}
          {dia ? dg('r', cx - R, sc, cx + R, sc, 0.9, '5 5', '#fff', 1.8) : dg('r', cx, sc, cx + R, sc, 0.9, '5 5', '#fff', 1.8)}
        </g>
      )}
      {labels && t !== 2 && !(t === 1 && cyl) && [
        labO('h', H < fs * 3.4 ? lab(cx - 7, base - H * 0.45, hl ?? `h = ${h}`, 'h', true) : lab(cx + 7, hy, hl ?? `h = ${h}`, 'h')),
        dia ? dg('r', cx - R, base, cx + R, base, 0.9, '5 5', '#fff', 1.8, 'rl') : dg('r', cx, base, cx + R, base, 0.9, '5 5', '#fff', 1.8, 'rl'),
        labO('r', lab(dia ? cx - 22 : cx + R / 2 - 17, base - 9, rl ?? (dia ? `d = ${2 * r}` : `r = ${r}`), 'r')),
      ]}
      {labels && t === 1 && cyl && [labO('ch', H < fs * 3.4 ? lab(cx - 7, base - H * 0.45, hl ?? `h = ${h}`, 'h', true) : lab(cx + 7, hy, hl ?? `h = ${h}`, 'h')), dg('cr', cx, base, cx + R, base, 0.9, '5 5', '#fff', 1.8, 'rl'), labO('cr', lab(cx + R / 2 - 17, base - 9, rl ?? `r = ${r}`, 'r'))]}
      {labels && t === 2 && [labO('r', lab(dia ? cx - 22 : cx + R / 2 - 17, sc - 9, rl ?? (dia ? `d = ${2 * r}` : `r = ${r}`), 'r')), ...(cyl ? [labO('h', lab(cx + 7, top + 18 * k, hl ?? `h = 2r = ${2 * r}`, 'h'))] : [])]}
      {marksOf(show, ends, k)}
    </svg>
  );
}
