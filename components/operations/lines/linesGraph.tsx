"use client";

// (refactor step E4, moved from LinesBoard.tsx as it was) The graph of Slope & Lines, drawn: the grid, the axes and their numbers, the line, its steps, a file's
// lines, the check, and the plaque of Read graph over it. A function that draws, not a component: nothing is mounted anew
import type { ReactElement, RefObject } from 'react';
import { type CSSProperties, type ReactNode } from 'react';
import { N, CELL, W, NX, X, C, LINE_MS, SANS, SERIF, Txt, PL, PB, PT, PR, H, NY, Y , planDraw, planRead } from './linesGeo';
import type { VB } from './linesFx';
import type { State as Uploaded } from './linesUploadStore';
import { TwiceBar, TwiceDefs, TwiceLegend } from '../grade8/twice';

/** how thick the same line twice is drawn (times `BOTH`'s sizes) */
export const TWICE = 0.62;

export type LinesGraph = {
  graphWrapRef: RefObject<HTMLDivElement | null>;
  tip: number;
  k: number;
  compact: boolean;
  side: boolean;
  graphRef: RefObject<SVGSVGElement | null>;
  z: number;
  zoomable: boolean;
  vb: VB;
  FULL: [number, number, number, number];
  read: boolean;
  m: number;
  b: number;
  nx: number;
  gx: number;
  fs: (px: number) => number;
  ny: number;
  gy: number;
  axisFs: number;
  tf: number;
  pinX: boolean;
  ticksX: number[];
  nearUpX: (n: number) => boolean;
  ticksY: number[];
  nearUpY: (n: number) => boolean;
  bOn: boolean;
  ly: number;
  axisAt: number;
  ln: (x1: number, y1: number, x2: number, y2: number, c: string, on: boolean, key: string, width?: number, dashed?: boolean, dash?: string, ms?: number) => ReactElement;
  r: ReturnType<typeof planRead>;
  stage: number;
  dotAt: (x: number, y: number, c: string, on: boolean, key: string, rad?: number) => ReactElement;
  near: boolean;
  zl: (x: number, y: number, dx: number, dy: number, t: string, c: string, key: string) => ReactElement;
  up: Uploaded;
  run: boolean;
  upPts: { x: number; y: number; }[];
  upCol: string;
  upLegend: { at: [number, number]; f: number; names: [string, string] } | null;
  upLabels: { x: number; y: number; t: string; }[];
  upFz: number;
  d: ReturnType<typeof planDraw>;
  chk: { v: number; h: number; };
  dl: ReturnType<typeof planDraw>;
  demo: { ms: number[]; grow: number; on: boolean; } | null;
  view: VB;
  plq: { rows: ReactNode[][]; n: number; color: string; on: boolean; };
  plaqueRef: RefObject<HTMLDivElement | null>;
  pPos: CSSProperties;
  pfs: number;
};

export function linesGraph({ graphWrapRef, tip, k, compact, side, graphRef, z, zoomable, vb, FULL, read, m, b, nx, gx, fs, ny, gy, axisFs, tf, pinX, ticksX, nearUpX, ticksY, nearUpY, bOn, ly, axisAt, ln, r, stage, dotAt, near, zl, up, run, upPts, upCol, upLegend, upLabels, upFz, d, chk, dl, demo, view, plq, plaqueRef, pPos, pfs }: LinesGraph) {
  return (
    <>
    {/* the graph */}
    <div ref={graphWrapRef} data-draw-here className="relative shrink-0" style={{ ...(tip ? { marginTop: Math.max(0, tip - 6 * k) } : {}), ...(compact && !side ? { marginInline: -8 } : {}) }}>
    {/* (it. 653) its size follows the room frame by frame while the steps window slides (see `fit`) */}
    {/* (it. 717) data-plot: where the plot is in it (left, top, right, bottom margins as parts of its size) — the
        explanation balloon goes inside it, where it covers least (explorer/balloonPlace.ts) */}
    <svg ref={graphRef} data-fit data-plot={`${PL / W},${PT / H},${PR / W},${PB / H}`} width={W * k} height={H * k} style={{ width: W * k, height: H * k, ...(k < 0.25 ? { overflow: 'visible', clipPath: z < 1.01 ? undefined : 'inset(0 0 -14px -14px)' } : {}) }} viewBox={(zoomable ? vb : FULL).join(' ')} className="block" role="img" aria-label={read ? 'A line to read m and b from' : `The graph of y = ${m}x + ${b}`}>
      <g shapeRendering="crispEdges">
        {zoomable ? <>
          {/* (each axis its own grid step: a line every 1, 2, 5 … units, never closer than 6px on the screen) */}
          {Array.from({ length: Math.floor(nx / gx) + 1 }, (_, i) => i * gx).map(i => <line key={`gx${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(NY)} stroke={i % (gx * 5) === 0 ? '#2a323c' : '#1c222a'} strokeWidth={fs(1)} />)}
          {Array.from({ length: Math.floor(ny / gy) + 1 }, (_, i) => i * gy).map(i => <line key={`gy${i}`} x1={X(0)} y1={Y(i)} x2={X(NX)} y2={Y(i)} stroke={i % (gy * 5) === 0 ? '#2a323c' : '#1c222a'} strokeWidth={fs(1)} />)}
        </> : Array.from({ length: N + 1 }, (_, i) => (
          <g key={`g${i}`} stroke={i % 5 === 0 ? '#2a323c' : '#1c222a'} strokeWidth="1">
            <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(NY)} />
            <line x1={X(0)} y1={Y(i)} x2={X(NX)} y2={Y(i)} />
          </g>
        ))}
        {/* the axes, on twice as far past the end, an arrow at each end */}
        <line x1={X(0)} y1={Y(0)} x2={X(NX) + 46} y2={Y(0)} stroke={C.axis} strokeWidth={zoomable ? fs(1.6) : 2} />
        <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(NY) - 46} stroke={C.axis} strokeWidth={zoomable ? fs(1.6) : 2} />
      </g>
      {/* (it. 722, Julian) the arrow heads twice as big (24 long, 24 wide — were 12), their tips where they were; zoomed in
          (the magnifier) they are left out */}
      {!(zoomable && vb[2] < W - 1) && <>
        {/* (a phone / tablet draws the graph smaller: twice as big there too, but never under 12px on the screen — a
            phone: their tips out at the graph's edge, clear of the 40s at the axes' ends) */}
        {(() => { const A = zoomable ? Math.max(24, fs(12)) : 24, hw = zoomable ? A * 0.46 : 12, tx = zoomable ? Math.min(PR - 2, Math.max(56, fs(21))) : 56, ty = zoomable ? Math.min(PT - 2, Math.max(56, fs(18))) : 56; return <>
          <polygon points={`${X(NX) + tx},${Y(0)} ${X(NX) + tx - A},${Y(0) - hw} ${X(NX) + tx - A},${Y(0) + hw}`} fill={C.axis} />
          <polygon points={`${X(0)},${Y(NY) - ty} ${X(0) - hw},${Y(NY) - ty + A} ${X(0) + hw},${Y(NY) - ty + A}`} fill={C.axis} />
        </>; })()}
      </>}
      {/* (it. 640, Julian) x / y as big as the numbers (a little bigger): x over the end of its arrow, y beside its tip
          (it. 722: clear of the bigger arrow heads) */}
      <text x={X(NX) + 30} y={Y(0) - fs(8) - (zoomable ? fs(5) : 12)} fill={C.tick} fontSize={axisFs} fontStyle="italic" fontWeight="700" fontFamily={SERIF}>x</text>
      <text x={X(0) + fs(9) + (zoomable ? fs(3) : 8)} y={Y(NY) - 56 + axisFs * 0.72} fill={C.tick} fontSize={axisFs} fontStyle="italic" fontWeight="700" fontFamily={SERIF}>y</text>
      {zoomable ? (
        // (the magnifier / the scales: each axis numbered every 1, 2, 5, 10, 20 … — as close as the screen allows; at 100
        // the 50 too; y's numbers near b, and under the pinned x-axis, left out)
        <g fill={C.tick} fontSize={tf} fontWeight="700" fontFamily={SANS}>
          {/* (it. 727: not when the pinned rule shows them — both drawn, a hair apart, they looked smudged) */}
          {!pinX && ticksX.filter(n => !nearUpX(n)).map(n => <text key={`tx${n}`} x={X(n)} y={Y(0) + tf * 1.3} textAnchor="middle">{n}</text>)}
          {ticksY.filter(n => !nearUpY(n) && !(bOn && (Math.abs(n - b) < ly * 0.6 || (n > b && Y(b) - Y(n) < tf * 2.4))) && Y(n) + tf * 0.5 < (pinX ? axisAt : Infinity) - fs(2)).map(n => <text key={`ty${n}`} x={X(0) - tf * 0.5} y={Y(n) + tf * 0.36} textAnchor="end">{n}</text>)}
          {!pinX && <text x={X(0) - tf * 0.5} y={Y(0) + tf * 1.3} textAnchor="end">0</text>}
        </g>
      ) : (
      <g fill={C.tick} fontSize="14" fontWeight="700" fontFamily={SANS}>
        {Array.from({ length: N }, (_, i) => i + 1).map(n => (
          <g key={`t${n}`}>
            <text x={X(n)} y={Y(0) + 20} textAnchor="middle">{n}</text>
            {/* (b's own number gives its place to "b = …"; the ones next to it fade) */}
            <text x={X(0) - 8} y={Y(n) + 5} textAnchor="end" style={{ opacity: bOn && (n === b || n === b + 1) ? 0 : bOn && n === b - 1 ? 0.4 : 1, transition: 'opacity 300ms' }}>{n}</text>
          </g>
        ))}
        <text x={X(0) - 8} y={Y(0) + 20} textAnchor="end">0</text>
      </g>
      )}

      {read ? <>
        {/* the line to read, there from the start */}
        {ln(0, b, r.xEnd, b + m * r.xEnd, C.line, true, 'line', zoomable ? fs(1.7) : 2.2)}
        {r.run > 0 && <>
          {ln(r.x1, r.y1, r.x2, r.y1, C.run, stage >= 4, 'run', zoomable ? fs(1.7) : 1.9)}
          {ln(r.x2, r.y1, r.x2, r.y2, C.m, stage >= 5, 'rise', zoomable ? fs(1.7) : 1.9)}
          {dotAt(r.x1, r.y1, C.p1, stage >= 2, 'p1', zoomable ? fs(4) : 5)}
          {dotAt(r.x2, r.y2, C.p2, stage >= 3, 'p2', zoomable ? fs(4) : 5)}
        </>}
        {r.xq > 0 && <>
          {ln(r.xq, 0, r.xq, r.yq, C.chk, stage >= 7, 'qx', zoomable ? fs(1.3) : 1.5, true, zoomable ? `${fs(4)} ${fs(3)}` : '5 4')}
          {ln(0, r.yq, r.xq, r.yq, C.chk, stage >= 7, 'qy', zoomable ? fs(1.3) : 1.5, true, zoomable ? `${fs(4)} ${fs(3)}` : '5 4')}
          {dotAt(r.xq, r.yq, C.chk, stage >= 7, 'q', zoomable ? fs(4.5) : 5.5)}
        </>}
        {zoomable ? (near && <>
          {/* (magnified: each label at a fixed place by its point, in screen px — the first under it, the run's under
              the run, the rise's and the others at their right) */}
          {stage >= 2 && r.x1 > 0 && zl(r.x1, r.y1, -2, 17, `(${r.x1}, ${r.y1})`, C.p1, 'zp1')}
          {stage >= 3 && zl(r.x2, r.y2, 7, 4, `(${r.x2}, ${r.y2})`, C.p2, 'zp2')}
          {stage >= 4 && zl((r.x1 + r.x2) / 2, r.y1, -22, 33, `run = ${r.run}`, C.run, 'zrun')}
          {stage >= 5 && zl(r.x2, (r.y1 + r.y2) / 2, 6, 4, `rise = ${r.y2 - r.y1}`, C.m, 'zrise')}
          {stage >= 7 && zl(r.xq, r.yq, 7, 4, `(${r.xq}, ${r.yq})`, C.chk, 'zq')}
        </>) : <>
          {stage >= 2 && <Txt l={r.p1} />}
          {stage >= 3 && <Txt l={r.p2} />}
          {stage >= 4 && <Txt l={r.runL} />}
          {stage >= 5 && <Txt l={r.riseL} />}
          {stage >= 7 && <Txt l={r.qL} />}
        </>}
      </> : <>
        {/* (it. 837) a file's lines, each in its colour, cut at the plot's edges: the one on the drums bold, the others
            faint; while it is explained only the others, fainter (the explanation draws its own) */}
        {up && <>
          <defs><clipPath id="lines-up-clip"><rect x={X(0)} y={Y(NY)} width={X(NX) - X(0)} height={Y(0) - Y(NY)} /></clipPath>{up.lines.some(l => l.twin) && <TwiceDefs id="lup" t={fs(TWICE)} />}</defs>
          <g clipPath="url(#lines-up-clip)" data-lines-up-graph>
            {up.lines.map((l, i) => {
              const on = l.m === m && l.b === b;
              if (on && run) return null;
              const x2 = Math.min(NX, (NY + 1 - l.b) / l.m);
              if (l.twin) return l.twin[0] === i ? <g key={`up${i}`} style={{ opacity: on ? 1 : run ? 0.18 : 0.5, transition: 'opacity 400ms' }}><TwiceBar id="lup" from={[X(0), Y(l.b)]} to={[X(x2), Y(l.b + l.m * x2)]} t={fs(TWICE)} /></g> : null;
              return <line key={`up${i}`} x1={X(0)} y1={Y(l.b)} x2={X(x2)} y2={Y(l.b + l.m * x2)} stroke={l.color} strokeWidth={zoomable ? fs(on ? 2.1 : 1.4) : on ? 2.8 : 1.8} strokeLinecap="round" style={{ opacity: on ? 0.95 : run ? 0.18 : 0.45, transition: 'opacity 400ms' }} />;
            })}
          </g>
          {upLegend && <TwiceLegend id="lup" {...upLegend} />}
          {upPts.length > 0 && <g data-lines-up-pts>
            {upPts.map(pt => <g key={`upp${pt.x}`}>
              <line x1={X(pt.x)} y1={Y(0)} x2={X(pt.x)} y2={Y(pt.y)} stroke={upCol} strokeWidth={fs(1.4)} strokeDasharray={`${fs(5)} ${fs(4)}`} />
              <line x1={X(0)} y1={Y(pt.y)} x2={X(pt.x)} y2={Y(pt.y)} stroke={upCol} strokeWidth={fs(1.4)} strokeDasharray={`${fs(5)} ${fs(4)}`} />
              <circle cx={X(pt.x)} cy={Y(pt.y)} r={fs(4.5)} fill={upCol} stroke="#0d1117" strokeWidth={fs(1.5)} />
              <text x={X(pt.x)} y={Y(0) + tf * 1.3} textAnchor="middle" fill={upCol} fontSize={tf} fontWeight={900} fontFamily={SANS}>{pt.x}</text>
              <text x={X(0) - tf * 0.5} y={Y(pt.y) + tf * 0.36} textAnchor="end" fill={upCol} fontSize={tf} fontWeight={900} fontFamily={SANS}>{pt.y}</text>
            </g>)}
            {upLabels.map(l => <text key={l.t} x={l.x} y={l.y} fill={upCol} fontSize={upFz} fontWeight={800} fontFamily={SANS}>{l.t}</text>)}
          </g>}
        </>}
        {/* the staircase: 1 to the right, m up */}
        {Array.from({ length: d.steps }, (_, i) => {
          const s = i + 1, y0 = b + m * i;
          return [
            ln(i, y0, s, y0, C.run, stage >= 2 + 2 * i, `r${s}`),
            ln(s, y0, s, y0 + m, C.m, stage >= 3 + 2 * i, `u${s}`),
            dotAt(s, y0 + m, C.line, stage >= 3 + 2 * i, `p${s}`, 4.5),
          ];
        })}
        {/* the line, through the steps */}
        {/* (it. 724, Julian) drawn slowly (LINE_MS), in 7th Grade's red */}
        {ln(0, b, d.xEnd, b + m * d.xEnd, C.drawn, stage >= 20, 'line', 2.5, false, '5 4', LINE_MS)}
        {/* the check: up from the x-axis to the point, then across to the y-axis, then the point and its (x, y) */}
        {d.xc > 0 && (() => { const yc = b + m * d.xc, dash = zoomable ? `${fs(6)} ${fs(4)}` : '6 4', w = zoomable ? fs(1.8) : 2; return <>
          {/* (it. 743, Julian: on a phone the balloon stood over the dashed line going up) the check's whole path, unseen,
              from the moment the line is drawn: the balloon keeps clear of where it will be drawn (balloonPlace:
              [data-curve]) */}
          {stage >= 20 && <path data-curve="key" d={`M ${X(d.xc)} ${Y(0)} L ${X(d.xc)} ${Y(yc)} L ${X(0)} ${Y(yc)}`} fill="none" stroke="none" />}
          {chk.v > 0 && <line x1={X(d.xc)} y1={Y(0)} x2={X(d.xc)} y2={Y(yc * chk.v)} stroke={C.chk} strokeWidth={w} strokeDasharray={dash} />}
          {chk.h > 0 && <line x1={X(d.xc)} y1={Y(yc)} x2={X(d.xc * (1 - chk.h))} y2={Y(yc)} stroke={C.chk} strokeWidth={w} strokeDasharray={dash} />}
          {dotAt(d.xc, yc, C.chk, stage >= 21, 'c', 5.5)}
          {stage >= 21 && <Txt l={dl.chkL} />}
          {/* (it. 744, Julian) its x on the x-axis as the dashed line leaves it, its y on the y-axis once the line gets
              there — in the check's colour, over the axis' own numbers */}
          {zoomable && chk.v > 0 && <text x={X(d.xc)} y={Y(0) + tf * 1.3} textAnchor="middle" fill={C.chk} fontSize={tf * 1.12} fontWeight="900" fontFamily={SANS} stroke="#10151c" strokeWidth={tf * 0.35} paintOrder="stroke">{d.xc}</text>}
          {zoomable && chk.h >= 1 && <text x={X(0) - tf * 0.5} y={Y(yc) + tf * 0.36} textAnchor="end" fill={C.chk} fontSize={tf * 1.12} fontWeight="900" fontFamily={SANS} stroke="#10151c" strokeWidth={tf * 0.35} paintOrder="stroke">{yc}</text>}
          {/* (and its (x, y), unseen until it is written: kept clear too) */}
          {stage === 20 && <g opacity={0} aria-hidden="true"><Txt l={dl.chkL} /></g>}
        </>; })()}
        {stage >= 2 && <Txt l={dl.one} />}
        {stage >= 3 && <Txt l={dl.rise} />}
        {dl.points.map((l, i) => (stage >= 3 + 2 * i ? <Txt key={`l${i}`} l={l} /> : null))}
      </>}
      {/* (it. 654, Julian) what m does: a line through b turned to m = 1, 2, 3 (dashed, cyan), each with its name */}
      {demo && (() => {
        const vRight = ((view[0] + view[2] - PL) * NX) / (CELL * N), vTop = NY - ((view[1] - PT) * NY) / (CELL * N);
        // (darker for the gentlest, lighter as it gets steeper)
        const shades = ['#0891b2', '#22d3ee', '#a5f3fc'];
        return (
          <g style={{ opacity: demo.on ? 1 : 0, transition: 'opacity 400ms' }}>
            {demo.ms.map((mm, i) => {
              const last = i === demo.ms.length - 1, g = last ? demo.grow : 1;
              const xe = Math.min(NX, (NY - b) / mm) * g;
              const xMax = Math.min(Math.min(NX, (NY - b) / mm), vRight, (vTop - b) / mm);
              const c = shades[Math.min(i, shades.length - 1)];
              // (it. 723, Julian) the steepest one's name on the left of its line (right under it, on a phone, the line
              // before it went through it); moved up its line until there is room for it right of the y-axis' numbers
              const lfs = zoomable ? fs(14) : 18, lw = `m = ${mm}`.length * lfs * 0.6;
              const left = i >= 2; // (only the third, steepest one: the others never change sides)
              const xl = left ? Math.min(xMax * 0.92, Math.max(xMax * 0.6, (lw + (zoomable ? fs(14) : 18) + tf * 2.2) / CELL))
                : Math.max(0.2, xMax * 0.72);
              return (
                <g key={mm}>
                  <line data-curve x1={X(0)} y1={Y(b)} x2={X(xe)} y2={Y(b + mm * xe)} stroke={c} strokeWidth={zoomable ? fs(1.8) : 2.1} strokeDasharray={zoomable ? `${fs(8)} ${fs(5)}` : '10 6'} strokeLinecap="round" />
                  {/* (its name once it has grown past it — the value itself, never a number in between) */}
                  <text x={left ? X(xl) - (zoomable ? fs(8) : 10) : X(xl) + (zoomable ? fs(8) : 10)} y={left ? Y(b + mm * xl) - (zoomable ? fs(2) : 3) : Y(b + mm * xl) + (zoomable ? fs(14) : 18)} textAnchor={left ? 'end' : 'start'}
                    fill={c} fontSize={lfs} fontWeight={900} fontFamily={SANS}
                    style={{ opacity: g >= 0.8 ? 1 : 0, transition: 'opacity 250ms' }}>m = {mm}</text>
                </g>
              );
            })}
          </g>
        );
      })()}
      {/* b: where it starts, on the y-axis */}
      {dotAt(0, b, C.b, bOn, 'b0', zoomable ? fs(4.5) : 6)}
      {zoomable
        // (it. 656, Julian) b on the y-axis: its number in the numbers' place (pink, bold), a small b over it — no
        // "b =" beside the axis (on a phone the axis is close to the edge)
        ? <g fill={C.b} fontFamily={SANS} style={{ opacity: bOn ? 1 : 0, transition: 'opacity 300ms' }}>
            <text x={X(0) - tf * 0.5} y={Y(b) + tf * 0.36} textAnchor="end" fontSize={tf * 1.12} fontWeight="900">{b}</text>
            <text x={X(0) - tf * 0.5 - (String(b).length * tf * 0.62) / 2} y={Y(b) - tf * 0.72} textAnchor="middle" fontSize={tf * 0.95} fontWeight="900" fontStyle="italic" fontFamily={SERIF}>b</text>
          </g>
        : <g fill={C.b} fontFamily={SANS} style={{ opacity: bOn ? 1 : 0, transition: 'opacity 300ms' }}>
            <text x={X(0) - 8} y={Y(b) + 5} textAnchor="end" fontSize="15" fontWeight="900">{b}</text>
            <text x={X(0) - 8 - String(b).length * 4.6} y={Y(b) - 10} textAnchor="middle" fontSize="13" fontWeight="900" fontStyle="italic" fontFamily={SERIF}>b</text>
          </g>}
      {/* (it. 633, Julian) the x-axis pinned to the bottom edge while the magnifier is high above it: a ruler with its
          numbers, so x stays in sight */}
      {pinX && (
        <g>
          <line x1={X(0)} y1={axisAt} x2={vb[0] + vb[2]} y2={axisAt} stroke={C.axis} strokeWidth={fs(1.6)} />
          <g fill={C.tick} fontSize={tf} fontWeight="700" fontFamily={SANS}>
            {ticksX.filter(n => X(n) > vb[0] && X(n) < vb[0] + vb[2]).map(n => (
              <g key={`px${n}`}>
                <line x1={X(n)} y1={axisAt - fs(3)} x2={X(n)} y2={axisAt + fs(3)} stroke={C.axis} strokeWidth={fs(1.2)} />
                <text x={X(n)} y={axisAt + tf * 1.3} textAnchor="middle">{n}</text>
              </g>
            ))}
            {/* (it. 654, Julian) 0 at the origin, always */}
            {X(0) >= vb[0] && <text x={X(0) - tf * 0.5} y={axisAt + tf * 1.3} textAnchor="end">0</text>}
          </g>
        </g>
      )}
    </svg>
    {/* (it. 637 / 640, Julian) the plaque: at the right, under the line, its size following the graph's */}
    {(read || plq.rows.length > 0) && (
      <div ref={plaqueRef} data-keep-clear aria-live="polite" className="pointer-events-none absolute rounded-md"
        style={{ ...pPos, fontSize: pfs, padding: `${pfs * 0.25}px ${pfs * 0.4}px`, color: '#e6ebef', fontFamily: SANS, fontWeight: 800, fontVariantNumeric: 'lining-nums tabular-nums', textShadow: '0 1px 2px #000', opacity: plq.on ? 1 : 0, transition: 'opacity 450ms' }}>
        {/* (it. 652, Julian) Draw line on a phone (the magnifier on): only the point being worked out, the row before
            giving it its place — the small graph has no room for the whole list */}
        {!read && zoomable ? (plq.n > 0 && plq.rows[plq.n - 1] && (
          <div key={plq.n} className="whitespace-nowrap flex items-center mx-row-in" style={{ lineHeight: 1.25 }}><span className="whitespace-pre">{plq.rows[plq.n - 1][0]}</span></div>
        )) : (() => { let seg = 0; return plq.rows.map((row, i) => (
          <div key={i} className="whitespace-nowrap flex items-center" style={{ lineHeight: 1.25, marginTop: i ? pfs * 0.3 : 0 }}>
            {row.map((part, j) => { const on = seg++ < plq.n; return <span key={j} className="inline-flex items-center" style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(4px)', transition: 'opacity 450ms, transform 450ms' }}><span className="whitespace-pre">{part}</span></span>; })}
          </div>
        )); })()}
      </div>
    )}
    </div>
  </>
  );
}
