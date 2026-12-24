"use client";

// (it. 913, Julian — mock-up "Proportions board") Proportions, grade 7 (7.RP.2): a constant k and a story from New
// Numbers (N1 = k·10 + story). Explain to Me: the table fills in (x 1 … 4, y = k·x), under each column y ÷ x lights up —
// always k, the constant of proportionality; the points go on the graph one by one, on one straight line through 0; then
// y = kx. Every step's words in the balloon and read aloud, as on Place Value. One SVG in two shapes (wide; tall for a
// phone held upright)
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isLowBoard, isUpright, useBoardWidth } from '../grade4/boardSize';

// (Julian's mock-up) x warm gold, y coral, k and the line teal
export const PP_X = '#f2b84b', PP_Y = '#ef7d6d', PP_K = '#3cc4b4';
export const STORIES = [
  { x: 'pounds', y: 'dollars', one: 'pound', per: 'dollars for every pound', yUnit: (n: number) => `$${n}`, say: (k: number) => `Apples cost ${k} dollars a pound` },
  { x: 'hours', y: 'miles', one: 'hour', per: 'miles every hour', yUnit: (n: number) => `${n} mi`, say: (k: number) => `A bike goes ${k} miles every hour` },
  { x: 'days', y: 'pages', one: 'day', per: 'pages every day', yUnit: (n: number) => `${n} p`, say: (k: number) => `Mia reads ${k} pages every day` },
] as const;

export function decodeProp(v: number): { k: number; s: number } {
  const k = Math.floor(v / 10) % 10, s = v % 10;
  return k >= 2 && s <= 2 ? { k, s } : { k: 3, s: 0 };
}

type Geo = { fs: number; nfs?: number; short?: boolean; VW: number; VH: number; tx: number; ty: number; cw: number; lw: number; ch: number; gx: number; gy: number; gw: number; gh: number };
const WIDE: Geo = { fs: 11, VW: 700, VH: 290, tx: 10, ty: 24, cw: 62, lw: 74.5, ch: 44, gx: 404, gy: 8, gw: 280, gh: 256 };
// (a phone held sideways: the board narrow beside the buttons and low — fewer, bigger things: "x" / "y" for the rows'
// names (the story is in the words), bigger digits, no coordinates beside the points)
const LOW: Geo = { fs: 16, nfs: 22, short: true, VW: 520, VH: 290, tx: 4, ty: 22, cw: 46, lw: 64, ch: 50, gx: 300, gy: 8, gw: 210, gh: 252 };
// (a phone held upright: the board at ~85% — its small words a size bigger, never under ~11px on the screen)
const TALL: Geo = { fs: 13, VW: 340, VH: 418, tx: 4, ty: 4, cw: 58, lw: 86, ch: 44, gx: 42, gy: 156, gw: 284, gh: 232 };

// the graph: x 0 … 5, y 0 … 5k (gridlines every k), the points (i, k·i) and the line through 0
export function PGraph({ k, n = 4, line = true, x0, y0, w, h, show = 4, labels = true, fs = 11 }: { k: number; n?: number; line?: boolean; x0: number; y0: number; w: number; h: number; show?: number; labels?: boolean; fs?: number }): ReactElement {
  const top = k * (n + 0.8), sx = w / (n + 1), sy = h / top;
  const px = (x: number) => x0 + x * sx, py = (y: number) => y0 + h - y * sy;
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} rx={10} fill="#0d151b" stroke="#22333b" />
      {Array.from({ length: n }, (_, i) => <line key={`v${i}`} x1={px(i + 1)} x2={px(i + 1)} y1={y0} y2={y0 + h} stroke="#1c2a33" />)}
      {Array.from({ length: n }, (_, i) => <line key={`h${i}`} x1={x0} x2={x0 + w} y1={py(k * (i + 1))} y2={py(k * (i + 1))} stroke="#1c2a33" />)}
      <line x1={px(0)} y1={py(0)} x2={px(n + 0.6)} y2={py(k * (n + 0.6))} stroke={PP_K} strokeWidth={3} strokeLinecap="round"
        style={{ opacity: line ? 1 : 0, strokeDasharray: 1000, strokeDashoffset: line ? 0 : 1000, transition: 'stroke-dashoffset 1.4s ease, opacity 0.3s' }} />
      <circle cx={px(0)} cy={py(0)} r={4.5} fill={PP_K} />
      {/* (Julian) the origin's 0 outside the graph, at its corner — not on the line */}
      <text x={x0 - 6} y={y0 + h + 15} textAnchor="end" fontSize={fs} fontWeight={800} fill="#cbd5e1">0</text>
      {Array.from({ length: n }, (_, i) => <text key={`xl${i}`} x={px(i + 1)} y={y0 + h + 15} textAnchor="middle" fontSize={fs} fontWeight={700} fill={PP_X}>{i + 1}</text>)}
      {Array.from({ length: n }, (_, i) => <text key={`yl${i}`} x={x0 - 6} y={py(k * (i + 1)) + 4} textAnchor="end" fontSize={fs} fontWeight={700} fill={PP_Y}>{k * (i + 1)}</text>)}
      {Array.from({ length: n }, (_, i) => (
        <g key={`p${i}`} style={{ opacity: i < show ? 1 : 0, transition: 'opacity 0.5s' }}>
          <circle cx={px(i + 1)} cy={py(k * (i + 1))} r={6.5} fill={PP_Y} stroke="#7a2e24" strokeWidth={1.4} />
          {labels && <text x={px(i + 1) + 9} y={py(k * (i + 1)) + 4} fontSize={fs} fontWeight={800} fill="#e4e4e7">({i + 1}, {k * (i + 1)})</text>}
        </g>
      ))}
    </g>
  );
}

export default function ProportionsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const { k, s } = decodeProp(Math.round(numberValue(num1)));
  const S = STORIES[s];
  const G = isUpright(availableWidth, availableHeight) ? TALL : isLowBoard(false, availableWidth) ? LOW : WIDE;
  // (it. 913, Julian: a phone held sideways — the board was small, the room under it empty) less room kept under the
  // board there: the balloon goes to the left, under the buttons (data-say-left), so the board takes the height
  const w = useBoardWidth(G.VW, G === LOW ? G.VH * 0.7 : G.VH, availableWidth, availableHeight);
  const [cols, setCols] = useState(1);
  const [ratio, setRatio] = useState(0);
  const [pts, setPts] = useState(0);
  const [line, setLine] = useState(false);
  const [eq, setEq] = useState(false);
  const numRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setCols(0); setRatio(0); setPts(0); setLine(false); setEq(false);
      await say(`${S.say(k)}. Let us fill in a table: x is the ${S.x}, y is the ${S.y}.`, false, () => setCols(1));
      if (!alive || !(await wait(1400))) return;
      for (let i = 2; i <= 4; i++) {
        await say(`${i} ${S.x}: ${i} × ${k} = ${i * k} ${S.y}.`, false, () => setCols(i));
        if (!alive || !(await wait(1000))) return;
      }
      await say(`Now divide y by x in every column: ${k} ÷ 1, ${2 * k} ÷ 2, ${3 * k} ÷ 3, ${4 * k} ÷ 4. Always ${k}!`);
      if (!alive) return;
      for (let i = 1; i <= 4; i++) { setRatio(i); if (!(await wait(450))) return; }
      if (!(await wait(900))) return;
      await say(`This number, ${k}, is the constant of proportionality, k. It is the same in every column: ${k} ${S.per}.`);
      if (!alive || !(await wait(1500))) return;
      await say('Now each column is a point on the graph.');
      if (!alive) return;
      for (let i = 1; i <= 4; i++) { setPts(i); if (!(await wait(650))) return; }
      if (!(await wait(700))) return;
      await say('All the points lie on one straight line, and the line starts at 0. That is what proportional looks like.', false, () => setLine(true));
      if (!alive || !(await wait(1800))) return;
      await say(`So y is always ${k} times x. We write it y = ${k}x.`, false, () => setEq(true));
      if (!alive || !(await wait(1500))) return;
      await say(`Done! y = ${k}x, with k = ${k}`, true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 0.6s' });
  const rows: [string, (i: number) => number, string, (i: number) => boolean][] = [
    [G.short ? 'x' : `x · ${S.x}`, i => i, PP_X, i => i <= cols],
    [G.short ? 'y' : `y · ${S.y}`, i => i * k, PP_Y, i => i <= cols],
    ['y ÷ x', () => k, PP_K, i => i <= ratio],
  ];
  return (
        // (pt-5, it. 913: a tablet — a little room between the tabs and the table, it touched them)
    <div data-say-left className="flex flex-col items-center gap-2 pt-5 desk:pt-[52px] pb-28" style={{ width: w }}>
      <svg data-pp-board viewBox={`0 0 ${G.VW} ${G.VH}`} width="100%" role="img" aria-label={`y = ${k}x`} style={{ display: 'block' }}>
        <g data-tour-avoid>
          {rows.map(([name, val, c, on], ri) => (
            <g key={name}>
              {Array.from({ length: 5 }, (_, ci) => {
                const lab = ci === 0, cw = (lab ? G.lw : G.cw) - 4, x = lab ? G.tx : G.tx + G.lw + (ci - 1) * G.cw, y = G.ty + ri * G.ch;
                return (
                  <g key={ci}>
                    <rect x={x} y={y} width={cw} height={G.ch - 4} rx={8} fill={ri === 2 ? '#0f2422' : lab ? '#141b24' : '#0f1a20'} stroke={ri === 2 ? '#1f5a53' : '#22333b'} />
                    <text x={x + cw / 2} y={y + (G.ch - 4) / 2 + (G.nfs ? 7 : 5)} textAnchor="middle" fontSize={lab ? G.fs : G.nfs ?? 17} fontWeight={800} fill={c} style={lab ? undefined : fade(on(ci))}>{lab ? name : val(ci)}</text>
                  </g>
                );
              })}
            </g>
          ))}
        </g>
        <g data-tour-avoid><PGraph k={k} x0={G.gx} y0={G.gy} w={G.gw} h={G.gh} show={pts} line={line} fs={G.fs} labels={!G.short} /></g>
      </svg>
      <div ref={numRef} data-pp-num data-tour-avoid className="flex flex-col items-center gap-1 min-h-[4.5rem] text-center" aria-live="polite">
        <div className="text-[1.6rem] sm:text-[1.9rem] font-extrabold leading-tight" style={fade(eq)}>
          <span style={{ color: PP_Y }}>y</span><span className="text-zinc-300"> = </span><span style={{ color: PP_K }}>{k}</span><span style={{ color: PP_X }}>x</span>
        </div>
        <p className="text-[0.95rem] sm:text-[1.05rem] font-semibold text-zinc-300" style={fade(ratio >= 4)}>
          the constant of proportionality <b style={{ color: PP_K }}>k = {k}</b>: {k} {S.per}
        </p>
      </div>
    </div>
  );
}
