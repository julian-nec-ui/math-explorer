"use client";

// (it. 910, Julian — mock-up "Ratios board", his colours) Ratios, grade 6 (6.RP.1–3): a ratio a : b from New Numbers
// (N1 = a·10 + b, each 1 to 9). Explain to Me: groups of a blue marbles and b green stars come in, one by one ("for every
// a blue, b green"); the ratio table fills in, ×1 … ×4; the double number line shows the same pairs lined up; then the
// simplest form, the part of the whole and the unit rate. Every step's words in the balloon and read aloud, as on Place
// Value. One SVG in two shapes (wide; tall for a phone held upright)
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isUpright, useBoardWidth } from '../grade4/boardSize';

// (Julian) the marbles #005EEB, their words and numbers a step lighter (#4C8FF5); the stars #35A111; ×k in sand
export const RA_BLUE = { light: '#abcaf8', mid: '#005eeb', dark: '#00327e', edge: '#002866', text: '#5c9dff' };
export const RA_GREEN = { light: '#b9e5a0', mid: '#35a111', dark: '#1e5c0a', edge: '#174a06', text: '#8fcf6c' };
export const RA_K = '#e6d6a0';
const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);

export function decodeRatio(v: number): { a: number; b: number } {
  const a = Math.floor(v / 10) % 10, b = v % 10;
  return a >= 1 && b >= 1 ? { a, b } : { a: 3, b: 2 };
}

type Geo = { VW: number; VH: number; groups: number; gx: number; gy: number; gw: number; gh: number; ggap: number; tx: number; ty: number; cw: number; ch: number; lx: number; ly: number; lw: number };
const WIDE: Geo = { VW: 680, VH: 262, groups: 4, gx: 20, gy: 10, gw: 148, gh: 84, ggap: 12, tx: 20, ty: 122, cw: 62, ch: 36, lx: 372, ly: 160, lw: 290 };
const TALL: Geo = { VW: 340, VH: 384, groups: 2, gx: 14, gy: 6, gw: 150, gh: 92, ggap: 12, tx: 10, ty: 118, cw: 64, ch: 38, lx: 34, ly: 300, lw: 276 };

export function Marble({ x, y, r }: { x: number; y: number; r: number }): ReactElement {
  return <g><circle cx={x} cy={y} r={r} fill="url(#rag)" stroke={RA_BLUE.edge} strokeWidth={1.1} /><circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.22} fill="#fff" opacity={0.55} /></g>;
}
export function Star({ x, y, r }: { x: number; y: number; r: number }): ReactElement {
  let d = '';
  for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${(x + rr * Math.cos(t)).toFixed(1)} ${(y + rr * Math.sin(t)).toFixed(1)}`; }
  return <path d={`${d}Z`} fill="url(#rgs)" stroke={RA_GREEN.edge} strokeWidth={1} strokeLinejoin="round" />;
}
export const RaDefs = (): ReactElement => (
  <defs>
    <radialGradient id="rag" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor={RA_BLUE.light} /><stop offset=".55" stopColor={RA_BLUE.mid} /><stop offset="1" stopColor={RA_BLUE.dark} /></radialGradient>
    <linearGradient id="rgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={RA_GREEN.light} /><stop offset=".55" stopColor={RA_GREEN.mid} /><stop offset="1" stopColor={RA_GREEN.dark} /></linearGradient>
  </defs>
);
// one group: a marbles over b stars, in a rounded box
export function Group({ x, y, w, h, a, b }: { x: number; y: number; w: number; h: number; a: number; b: number }): ReactElement {
  const r = Math.min(11, (w - 14) / (Math.max(a, b) * 2.3)), step = r * 2.3;
  const row = (n: number, cy: number, star: boolean) => Array.from({ length: n }, (_, i) => { const cx = x + w / 2 + (i - (n - 1) / 2) * step; return star ? <Star key={i} x={cx} y={cy} r={r * 1.05} /> : <Marble key={i} x={cx} y={cy} r={r} />; });
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#0f1a20" stroke="#22333b" />
      {row(a, y + h * 0.32, false)}
      {row(b, y + h * 0.72, true)}
    </g>
  );
}

export default function RatiosBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const { a, b } = decodeRatio(Math.round(numberValue(num1)));
  const G = isUpright(availableWidth, availableHeight) ? TALL : WIDE;
  const w = useBoardWidth(G.VW, G.VH, availableWidth, availableHeight);
  const g = gcd(a, b), sa = a / g, sb = b / g;
  // what is shown: groups in, table columns filled, number line pairs, the last lines (1 equal ratios, 2 + part / rate)
  const [groups, setGroups] = useState(1);
  const [cols, setCols] = useState(1);
  const [line, setLine] = useState(0);
  const [end, setEnd] = useState(0);
  const numRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    const bl = (n: number) => `${n} blue`, gr = (n: number) => `${n} green`;
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setGroups(0); setCols(0); setLine(0); setEnd(0);
      await say(`Here is the ratio ${a} to ${b}. It means: for every ${a} blue ${a === 1 ? 'marble' : 'marbles'}, there ${b === 1 ? 'is' : 'are'} ${b} green ${b === 1 ? 'star' : 'stars'}.`, false, () => setGroups(1));
      if (!alive || !(await wait(1600))) return;
      for (let k = 2; k <= G.groups; k++) {
        await say(`${k} groups: ${bl(a * k)} and ${gr(b * k)}.`, false, () => setGroups(k));
        if (!alive || !(await wait(1200))) return;
      }
      await say(`Let us write it in a ratio table. One group: ${a} and ${b}.`, false, () => setCols(1));
      if (!alive || !(await wait(1300))) return;
      for (let k = 2; k <= 4; k++) {
        await say(`Times ${k}: ${a} × ${k} = ${a * k}, and ${b} × ${k} = ${b * k}. The same ratio.`, false, () => setCols(k));
        if (!alive || !(await wait(1300))) return;
      }
      await say('On a double number line, the pairs stand one over the other.', false, () => setLine(1));
      if (!alive) return;
      for (let k = 2; k <= 4; k++) { setLine(k); if (!(await wait(700))) return; }
      if (!(await wait(900))) return;
      if (g > 1) {
        await say(`${a} and ${b} can both be divided by ${g}. In its simplest form the ratio is ${sa} to ${sb}.`, false, () => setEnd(1));
      } else {
        await say(`${a} : ${b} = ${a * 2} : ${b * 2} = ${a * 3} : ${b * 3}. All equal ratios.`, false, () => setEnd(1));
      }
      if (!alive || !(await wait(1500))) return;
      const rate = Number.isInteger((a * 100) / b) ? String(a / b) : `${a}/${b}`;
      await say(`Blue is ${a} of every ${a + b} things: ${a}/${a + b} of all. And for every 1 green, there are ${rate} blue.`, false, () => setEnd(2));
      if (!alive || !(await wait(1600))) return;
      await say(`Done! ${a} : ${b} = ${a * 2} : ${b * 2} = ${a * 3} : ${b * 3} = ${a * 4} : ${b * 4}`, true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 0.7s' });
  const T = [['', '×1', '×2', '×3', '×4'], ['blue', a, a * 2, a * 3, a * 4], ['green', b, b * 2, b * 3, b * 4]] as const;
  const rate = Number.isInteger((a * 100) / b) ? String(+(a / b).toFixed(2)) : `${a}/${b}`;
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-2 desk:pt-[52px] pb-28" style={{ width: w }}>
      <svg data-ra-board viewBox={`0 0 ${G.VW} ${G.VH}`} width="100%" role="img" aria-label={`${a} to ${b}`} style={{ display: 'block' }}>
        <RaDefs />
        {Array.from({ length: G.groups }, (_, k) => (
          <g key={k} data-tour-avoid style={{ opacity: k < groups ? 1 : 0, translate: k < groups ? '0 0' : '0 10px', transition: 'opacity 0.7s, translate 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}>
            <Group x={G.gx + k * (G.gw + G.ggap)} y={G.gy} w={G.gw} h={G.gh} a={a} b={b} />
          </g>
        ))}
        <g data-tour-avoid>
          {T.map((row, ri) => row.map((v, ci) => {
            const X = G.tx + ci * G.cw, Y = G.ty + ri * G.ch, head = ri === 0, lab = ci === 0, on = lab || head || ci <= cols;
            return (
              <g key={`${ri}-${ci}`}>
                <rect x={X} y={Y} width={G.cw - 4} height={G.ch - 4} rx={8} fill={head ? '#1c1a12' : lab ? '#141b24' : '#0f1a20'} stroke={head ? '#4a4430' : '#22333b'} />
                <text x={X + (G.cw - 4) / 2} y={Y + (G.ch - 4) / 2 + 5} textAnchor="middle" fontSize={head || lab ? 12 : 16} fontWeight={800}
                  fill={head ? RA_K : ri === 1 ? RA_BLUE.text : RA_GREEN.text} style={fade(on)}>{v}</text>
              </g>
            );
          }))}
        </g>
        <g data-tour-avoid>
          {([[G.ly, RA_BLUE.text, a], [G.ly + 50, RA_GREEN.text, b]] as const).map(([Y, c, n], li) => (
            <g key={li} style={fade(line > 0)}>
              <line x1={G.lx} x2={G.lx + G.lw} y1={Y} y2={Y} stroke={c} strokeWidth={2.5} />
              {[0, 1, 2, 3, 4].map(k => { const X = G.lx + (k * G.lw) / 4; return (
                <g key={k} style={fade(k === 0 || k <= line)}>
                  <line x1={X} x2={X} y1={Y - 7} y2={Y + 7} stroke={c} strokeWidth={2} />
                  <text x={X} y={li === 0 ? Y - 12 : Y + 24} textAnchor="middle" fontSize={13} fontWeight={800} fill={c}>{n * k}</text>
                </g>); })}
            </g>
          ))}
          {[1, 2, 3, 4].map(k => { const X = G.lx + (k * G.lw) / 4; return <line key={k} x1={X} x2={X} y1={G.ly + 9} y2={G.ly + 41} stroke={RA_K} strokeWidth={1.4} strokeDasharray="4 4" style={fade(k <= line)} />; })}
        </g>
      </svg>
      <div ref={numRef} data-ra-num data-tour-avoid className="flex flex-col items-center gap-1 min-h-[4.5rem] text-center" aria-live="polite">
        {/* (it. 1078) a phone: the four equal ratios on one line (the last number stood alone on a second one) */}
        <div className={`${end >= 1 && g === 1 ? 'max-sm:text-[1.1rem] side:text-[1.2rem]! whitespace-nowrap' : 'max-sm:text-[1.45rem]'} sm:text-[1.8rem] font-extrabold leading-tight`}>
          <span style={{ color: RA_BLUE.text }}>{a}</span><span className="text-zinc-300"> : </span><span style={{ color: RA_GREEN.text }}>{b}</span>
          {end >= 1 && (g > 1
            ? <span style={{ animation: 'efCutIn 0.6s ease both' }}><span className="text-zinc-300"> = </span><span style={{ color: RA_BLUE.text }}>{sa}</span><span className="text-zinc-300"> : </span><span style={{ color: RA_GREEN.text }}>{sb}</span><span className="text-[0.6em] font-bold text-zinc-400"> (simplest)</span></span>
            : <span style={{ animation: 'efCutIn 0.6s ease both' }}>{[2, 3, 4].map(k => <span key={k}><span className="text-zinc-300"> = </span><span style={{ color: RA_BLUE.text }}>{a * k}</span><span className="text-zinc-300"> : </span><span style={{ color: RA_GREEN.text }}>{b * k}</span></span>)}</span>)}
        </div>
        <p className="text-[0.84rem] sm:text-[1.05rem] side:text-[0.84rem]! text-balance font-semibold text-zinc-300" style={fade(end >= 2)}>
          blue is <b style={{ color: RA_BLUE.text }}>{a}/{a + b}</b> of all · <b style={{ color: RA_BLUE.text }}>{rate}</b> blue for every <b style={{ color: RA_GREEN.text }}>1</b> green
        </p>
      </div>
    </div>
  );
}
