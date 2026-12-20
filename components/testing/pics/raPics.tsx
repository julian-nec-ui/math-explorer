"use client";

// (it. 910) Ratios' pictures for the lessons and the test: the board's groups of blue marbles and green stars, its ratio
// table and double number line, small and still; the words coloured as on the board
import { type ReactElement, type ReactNode } from 'react';
import { Group, RaDefs, RA_BLUE, RA_GREEN, RA_K } from '../../operations/grade6/RatiosBoard';

export const BlueC = ({ children }: { children: ReactNode }) => <b style={{ color: RA_BLUE.text }}>{children}</b>;
export const GreenC = ({ children }: { children: ReactNode }) => <b style={{ color: RA_GREEN.text }}>{children}</b>;
export const KC = ({ children }: { children: ReactNode }) => <b style={{ color: RA_K }}>{children}</b>;
const fadeIn = { animation: 'pvPicIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both' };

// `n` groups of a blue and b green
export function Groups({ a, b, n = 1, size = 1 }: { a: number; b: number; n?: number; size?: number }): ReactElement {
  const gw = 112, gh = 70, gap = 10, W = n * gw + (n - 1) * gap + 8;
  return (
    <span className="inline-block max-w-full" style={fadeIn}>
      <svg viewBox={`0 0 ${W} ${gh + 8}`} width={W * size} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <RaDefs />
        {Array.from({ length: n }, (_, k) => <Group key={k} x={4 + k * (gw + gap)} y={4} w={gw} h={gh} a={a} b={b} />)}
      </svg>
    </span>
  );
}

// the ratio table: blue and green rows, columns ×1 … (a cell may be "?")
export function RTable({ a, b, ks, ask }: { a: number; b: number; ks: number[]; ask?: [0 | 1, number] }): ReactElement {
  const cell = 'inline-grid place-items-center w-[3.1rem] h-[2.1rem] rounded-lg border text-[1rem] font-extrabold';
  const rows: [string, number, string][] = [['blue', a, RA_BLUE.text], ['green', b, RA_GREEN.text]];
  return (
    <span className="inline-flex flex-col gap-1" style={fadeIn}>
      <span className="flex gap-1"><span className={`${cell} border-transparent`} />{ks.map(k => <span key={k} className={`${cell} border-[#4a4430] bg-[#1c1a12] text-[0.75rem]`} style={{ color: RA_K }}>×{k}</span>)}</span>
      {rows.map(([name, v, c], ri) => (
        <span key={name} className="flex gap-1">
          <span className={`${cell} border-[#22333b] bg-[#141b24] text-[0.72rem]`} style={{ color: c }}>{name}</span>
          {ks.map((k, i) => <span key={k} className={`${cell} border-[#22333b] bg-[#0f1a20]`} style={{ color: c }}>{ask && ask[0] === ri && ask[1] === i ? <span className="text-[#e6d6a0]">?</span> : v * k}</span>)}
        </span>
      ))}
    </span>
  );
}

// the double number line: a's multiples over b's, `n` steps
export function DLine({ a, b, n = 4, w = 300 }: { a: number; b: number; n?: number; w?: number }): ReactElement {
  const X = 14, L = w - 28;
  return (
    <span className="inline-block max-w-full" style={fadeIn}>
      <svg viewBox={`0 0 ${w} 92`} width={w} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        {([[28, RA_BLUE.text, a], [70, RA_GREEN.text, b]] as const).map(([Y, c, v], li) => (
          <g key={li}>
            <line x1={X} x2={X + L} y1={Y} y2={Y} stroke={c} strokeWidth={2.2} />
            {Array.from({ length: n + 1 }, (_, k) => { const x = X + (k * L) / n; return <g key={k}><line x1={x} x2={x} y1={Y - 6} y2={Y + 6} stroke={c} strokeWidth={1.8} /><text x={x} y={li ? Y + 20 : Y - 10} textAnchor="middle" fontSize={12} fontWeight={800} fill={c}>{v * k}</text></g>; })}
          </g>
        ))}
        {Array.from({ length: n }, (_, k) => { const x = X + ((k + 1) * L) / n; return <line key={k} x1={x} x2={x} y1={36} y2={62} stroke={RA_K} strokeWidth={1.2} strokeDasharray="3 3" />; })}
      </svg>
    </span>
  );
}

// a ratio written out: a : b in its colours (a side may be "?")
export const Ra = ({ a, b, big = false }: { a: ReactNode; b: ReactNode; big?: boolean }): ReactElement => (
  <span className={`font-extrabold ${big ? 'text-[1.8rem]' : ''}`}><span style={{ color: RA_BLUE.text }}>{a}</span><span className="text-zinc-300"> : </span><span style={{ color: RA_GREEN.text }}>{b}</span></span>
);
export const RaRow = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[1.6rem] font-extrabold text-zinc-300 max-w-full">{children}</span>;
export const RaStack = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-col items-center gap-2.5 max-w-full">{children}</span>;
