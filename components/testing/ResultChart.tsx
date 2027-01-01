"use client";

import { useId, type CSSProperties, type ReactElement } from 'react';

// The test's result as a 3D ring (Julian): correct answers in green, wrong ones in red, the score in the middle of the
// ring, a legend beside it. Drawn as an ellipse tilted towards the viewer: the top faces, the outer side of the front half
// and the inner side of the back half (seen through the hole).
// (it. 1116, Julian: "smooth, metallic, matte, brushed, in 3D, harmonious colours") turned metal: fine rings brushed round
// it, two soft lights across it, a lit edge; the numbers sunk in it. `blank`: the questions with no answer — a slice of
// their own, dark red (they are not right, but they were not answered wrong either)

type Metal = { top: string[]; side: string[]; ink: string };
const RIGHT: Metal = { top: ['#0c5636', '#1d8354', '#4fae80', '#1f8a59', '#0b4a2f'], side: ['#062c1b', '#0f5133', '#05271a'], ink: '#4fc48d' };
const WRONG: Metal = { top: ['#6e1233', '#a92a52', '#cf6184', '#ad2c55', '#5f0f2c'], side: ['#3a0819', '#671430', '#330716'], ink: '#ee7f9f' };
const BLANK: Metal = { top: ['#2f1a23', '#4c2c39', '#71505e', '#4c2c39', '#28161e'], side: ['#190c12', '#2c1821', '#150a0f'], ink: '#b795a3' };
const METAL = { r: RIGHT, w: WRONG, n: BLANK };
type Kind = keyof typeof METAL;

const W = 240, H = 170;
const CX = W / 2, CY = 70;
const RX = 108, RY = 56;      // the ring's outer edge, tilted
const IRX = 52, IRY = 27;     // its inner edge (the hole)
const DEPTH = 22;             // how thick it is

const pt = (rx: number, ry: number, t: number, dy = 0): [number, number] => [CX + rx * Math.cos(t), CY + ry * Math.sin(t) + dy];
const f = (n: number) => n.toFixed(2);

// pieces of at most a quarter turn (so every arc is a small one)
function pieces(a0: number, a1: number): [number, number][] {
  const out: [number, number][] = [];
  for (let a = a0; a < a1 - 1e-9; a += Math.PI / 2) out.push([a, Math.min(a1, a + Math.PI / 2)]);
  return out;
}
// the overlap of [a0, a1] with [b0, b1]
const overlap = (a0: number, a1: number, b0: number, b1: number): [number, number] | null => {
  const s = Math.max(a0, b0), e = Math.min(a1, b1);
  return e - s > 1e-6 ? [s, e] : null;
};

const topPath = (t0: number, t1: number) => {
  const [ox0, oy0] = pt(RX, RY, t0), [ox1, oy1] = pt(RX, RY, t1), [ix1, iy1] = pt(IRX, IRY, t1), [ix0, iy0] = pt(IRX, IRY, t0);
  return `M${f(ox0)} ${f(oy0)}A${RX} ${RY} 0 0 1 ${f(ox1)} ${f(oy1)}L${f(ix1)} ${f(iy1)}A${IRX} ${IRY} 0 0 0 ${f(ix0)} ${f(iy0)}Z`;
};
const wallPath = (rx: number, ry: number, t0: number, t1: number) => {
  const [x0, y0] = pt(rx, ry, t0), [x1, y1] = pt(rx, ry, t1);
  return `M${f(x0)} ${f(y0)}A${rx} ${ry} 0 0 1 ${f(x1)} ${f(y1)}L${f(x1)} ${f(y1 + DEPTH)}A${rx} ${ry} 0 0 0 ${f(x0)} ${f(y0 + DEPTH)}Z`;
};

// The overall score's colour (Julian): under 65% red, 65–80% yellow, 80–90% a light green, 90–100% green — each as a
// 3D gradient (light at the top, darker at the bottom) for the big percentage
const BANDS: { from: number; stops: [string, string, string] }[] = [
  { from: 90, stops: ['#a5efc8', '#36ab74', '#12633f'] },
  { from: 80, stops: ['#d4ffa6', '#7ed957', '#4e9a2a'] },
  { from: 65, stops: ['#fff3b0', '#f0bd3a', '#b07a00'] },
  { from: 0, stops: ['#ffb3c8', '#d0446f', '#86193d'] },
];
const bandOf = (p: number) => BANDS.find(b => p >= b.from) ?? BANDS[BANDS.length - 1];

// the brush's marks: rings round the top, each a little lighter or darker (the same every time)
const BRUSH = Array.from({ length: 38 }, (_, k) => {
  const f1 = (k + 0.5) / 38, h = Math.sin((k + 1) * 127.1) * 43758.5453, r = h - Math.floor(h);
  return { rx: IRX + (RX - IRX) * f1, ry: IRY + (RY - IRY) * f1, white: r > 0.5, o: 0.035 + 0.085 * Math.abs(r - 0.5) * 2, w: 0.35 + 0.5 * r };
});
// the two lights across turned metal: thin wedges, brightest along one line through the middle
const LIGHT = Array.from({ length: 72 }, (_, k) => {
  const t0 = (k / 72) * Math.PI * 2, o = 0.3 * Math.pow(Math.abs(Math.cos(t0 + Math.PI / 72 + 0.95)), 7);
  return { t0, t1: t0 + Math.PI / 36, o };
}).filter(l => l.o > 0.008);

export function Ring({ score, total, blank = 0, style, className }: { score: number; total: number; blank?: number; style?: CSSProperties; className?: string }): ReactElement {
  const id = useId().replace(/[^\w]/g, '');
  const wrong = Math.max(0, total - score - blank);
  const all: { n: number; c: Kind }[] = [{ n: score, c: 'r' }, { n: wrong, c: 'w' }, { n: blank, c: 'n' }];
  // from the top, clockwise
  let at = -Math.PI / 2;
  const slices = all.filter(s => s.n > 0 && total > 0).map(s => { const from = at; at += (s.n / total) * Math.PI * 2; return { ...s, from, to: at }; });
  // the parts in view: the outer side of the front half (0 … π), the inner side of the back half (π … 2π, i.e. also −π/2 … 0)
  const outerWalls = slices.flatMap(s => { const o = overlap(s.from, s.to, 0, Math.PI); return o ? pieces(o[0], o[1]).map(p => ({ p, c: s.c })) : []; });
  const innerWalls = slices.flatMap(s => [overlap(s.from, s.to, Math.PI, Math.PI * 1.5), overlap(s.from, s.to, -Math.PI / 2, 0)]
    .filter((o): o is [number, number] => o !== null)
    .flatMap(o => pieces(o[0], o[1]).map(p => ({ p, c: s.c }))));
  const tops = slices.flatMap(s => pieces(s.from, s.to).map(p => ({ p, c: s.c })));
  const grad = (stops: string[], key: string) => (
    // (across the whole ring, so the pieces of one slice join without seams)
    <linearGradient key={key} id={`${id}${key}`} gradientUnits="userSpaceOnUse" x1={CX - RX} y1="0" x2={CX + RX} y2="0">
      {stops.map((c, i) => <stop key={i} offset={`${(i / (stops.length - 1)) * 100}%`} stopColor={c} />)}
    </linearGradient>
  );
  const fill = (c: Kind, part: 'top' | 'side') => `url(#${id}${c}${part})`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={style} className={className} role="img" aria-label={`${score} correct and ${wrong} wrong answers${blank ? ` and ${blank} without an answer` : ''} out of ${total}`}>
      <defs>
        {(Object.keys(METAL) as Kind[]).flatMap(c => [grad(METAL[c].top, `${c}top`), grad(METAL[c].side, `${c}side`)])}
        {/* light from above on the top faces */}
        <linearGradient id={`${id}shine`} gradientUnits="userSpaceOnUse" x1="0" y1={CY - RY} x2="0" y2={CY + RY}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
        </linearGradient>
        {/* the edges: lit in front on the left, fading round */}
        <linearGradient id={`${id}edge`} gradientUnits="userSpaceOnUse" x1={CX - RX} y1={CY - RY} x2={CX + RX} y2={CY + RY}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id={`${id}ground`}><stop offset="55%" stopColor="#000" stopOpacity="0.5" /><stop offset="100%" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>
      {/* a soft shadow on the ground */}
      <ellipse cx={CX} cy={CY + DEPTH + 12} rx={RX * 1.08} ry={RY * 0.98} fill={`url(#${id}ground)`} />
      {innerWalls.map(({ p, c }, i) => <path key={`i${i}`} d={wallPath(IRX, IRY, p[0], p[1])} fill={fill(c, 'side')} stroke={fill(c, 'side')} strokeWidth="0.6" />)}
      {outerWalls.map(({ p, c }, i) => <path key={`o${i}`} d={wallPath(RX, RY, p[0], p[1])} fill={fill(c, 'side')} stroke={fill(c, 'side')} strokeWidth="0.6" />)}
      {/* the side, brushed along */}
      {[4, 7, 11, 14, 18].map((dy, i) => <path key={`b${dy}`} d={`M${f(CX - RX)} ${CY + dy}A${RX} ${RY} 0 0 0 ${f(CX + RX)} ${CY + dy}`} fill="none" stroke={i % 2 ? '#000' : '#fff'} strokeOpacity={i % 2 ? 0.16 : 0.07} strokeWidth="0.7" />)}
      {tops.map(({ p, c }, i) => <path key={`t${i}`} d={topPath(p[0], p[1])} fill={fill(c, 'top')} stroke={fill(c, 'top')} strokeWidth="0.6" />)}
      {tops.map(({ p }, i) => <path key={`s${i}`} d={topPath(p[0], p[1])} fill={`url(#${id}shine)`} />)}
      {LIGHT.map((l, i) => <path key={`l${i}`} d={topPath(l.t0, l.t1)} fill="#fff" fillOpacity={l.o.toFixed(3)} />)}
      {BRUSH.map((b, i) => <ellipse key={`r${i}`} cx={CX} cy={CY} rx={f(b.rx)} ry={f(b.ry)} fill="none" stroke={b.white ? '#fff' : '#000'} strokeOpacity={b.o.toFixed(3)} strokeWidth={b.w.toFixed(2)} />)}
      {/* a groove between the colours, on the top */}
      {slices.length > 1 && slices.map((s, i) => {
        const [x0, y0] = pt(IRX, IRY, s.from), [x1, y1] = pt(RX, RY, s.from);
        return <g key={`g${i}`}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#000" strokeOpacity="0.55" strokeWidth="1.5" /><line x1={x0 + 0.9} y1={y0 + 0.3} x2={x1 + 0.9} y2={y1 + 0.3} stroke="#fff" strokeOpacity="0.3" strokeWidth="0.6" /></g>;
      })}
      {/* the lit edges: outside and round the hole */}
      <ellipse cx={CX} cy={CY} rx={RX - 0.5} ry={RY - 0.5} fill="none" stroke={`url(#${id}edge)`} strokeWidth="1" />
      <ellipse cx={CX} cy={CY} rx={IRX + 0.4} ry={IRY + 0.4} fill="none" stroke={`url(#${id}edge)`} strokeWidth="0.8" />
      {/* (Julian) on each colour, how many — in the middle of the slice's top, halfway between the hole and the outer edge;
          (it. 1116) not when there is only one colour: the same number is already in the middle */}
      {slices.length > 1 && slices.map(sl => {
        const [x, y] = pt((RX + IRX) / 2, (RY + IRY) / 2, (sl.from + sl.to) / 2);
        const t = { textAnchor: 'middle' as const, dominantBaseline: 'central' as const, className: 'font-black', fontSize: 15 };
        return <g key={sl.c}><text x={x} y={y - 0.9} {...t} fill="#000" fillOpacity="0.6">{sl.n}</text><text x={x} y={y + 0.8} {...t} fill="#fff" fillOpacity="0.4">{sl.n}</text><text x={x} y={y} {...t} fill="#fff">{sl.n}</text></g>;
      })}
      {/* the score, in the middle of the ring (Julian): halfway down the dark of the hole — between the back wall's
          lower edge (CY − IRY + DEPTH) and the hole's front edge (CY + IRY) */}
      <text x={CX} y={CY + DEPTH / 2} textAnchor="middle" dominantBaseline="central" className="font-black" fontSize="17" fill="#f4f4f5">{score}/{total}</text>
    </svg>
  );
}

/** the ring and its legend. `pdf`: on a page of a PDF — its sizes in px, whatever the screen it is made on */
export function ResultChart({ score, total, blank = 0, pdf = false, points }: { score: number; total: number; blank?: number; pdf?: boolean; /** (it. 1241) questions with points of their own: made, out of; the overall score goes by them */ points?: readonly [number, number] }): ReactElement {
  const wrong = Math.max(0, total - score - blank);
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const all = points ? Math.round(points[0] / Math.max(1, points[1]) * 100) : pct(score), band = bandOf(all).stops;
  const row = (m: Metal, name: string, n: number) => (
    <li className={`flex items-center whitespace-nowrap ${pdf ? 'gap-[10px]' : 'gap-2.5'}`}>
      <span className={`${pdf ? 'w-[18px] h-[18px] rounded-[5px]' : 'w-5 h-5 rounded-[6px]'} shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_2px_3px_rgba(0,0,0,0.5)]`} style={{ background: `linear-gradient(90deg, ${m.top.join(', ')})` }} />
      <span className="text-zinc-300">{name}</span>
      <b style={{ color: m.ink }}>{n}</b>
      <span className="text-zinc-400">· {pct(n)}%</span>
    </li>
  );
  const rows = <>{row(RIGHT, 'Correct answers', score)}{row(WRONG, 'Wrong answers', wrong)}{blank > 0 && row(BLANK, 'No answer', blank)}</>;
  if (pdf) return (
    <div className="flex items-center gap-[36px]">
      <Ring score={score} total={total} blank={blank} style={{ width: 250, height: 'auto', flex: 'none' }} />
      <ul className="flex flex-col gap-[9px] text-[14px]">
        <li className="flex items-baseline gap-[12px] whitespace-nowrap"><span className="text-[18px] font-bold text-zinc-200">Overall score</span><span className="text-[28px] font-black leading-none" style={{ color: band[1] }}>{all}%</span></li>
        {rows}
      </ul>
    </div>
  );
  return (
    <div data-result-chart className="flex flex-wrap lg:flex-nowrap items-center gap-x-8 gap-y-3 max-md:flex-col max-md:items-start max-md:gap-y-[0.3125rem] max-md:-mt-[0.75rem]">
      {/* (phone, Julian) the legend first, 4px under the buttons and in line with the keys on the left, the ring 5px under it */}
      <Ring score={score} total={total} blank={blank} className="w-[18rem] max-w-full lg:min-w-0 h-auto" />
      <ul className="shrink-0 flex flex-col gap-2.5 text-sm sm:text-base max-md:order-first">
        {/* (Julian) the overall score first, in line with the two rows under it: big, 3D, coloured by how good it is */}
        <li className="flex items-center gap-3 whitespace-nowrap">
          <span className="text-zinc-200 font-bold text-[1.15rem] sm:text-[1.29rem]">Overall score</span>
          <span
            className="font-black text-[1.71rem] leading-none tracking-tight"
            style={{
              backgroundImage: `linear-gradient(180deg, ${band[0]} 0%, ${band[1]} 55%, ${band[2]} 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 -1px 0 rgba(255,255,255,0.35)) drop-shadow(0.5px 1.5px 0 rgba(0,0,0,0.55)) drop-shadow(0.5px 1.5px 0 rgba(0,0,0,0.45)) drop-shadow(1px 6px 6px rgba(0,0,0,0.6))',
            }}
          >
            {all}<span className="text-[1.6361rem] ml-[0.125rem]">%</span>
          </span>
        </li>
        {rows}
      </ul>
    </div>
  );
}
