"use client";

// (it. 903) Equal Fractions' pictures for the lessons and the test: the board's fraction bars (coloured parts in the
// grade 4 orange, the cuts in the calm cyan), small and still; a fraction written top over bottom; the words coloured as
// on the board
import { type ReactElement, type ReactNode } from 'react';
import { G4_CUT, G4_EDGE, G4_EMPTY, G4_GUIDE, G4_PART } from '../../operations/grade4/boardSize';

export const PartC = ({ children }: { children: ReactNode }) => <b style={{ color: G4_PART.text }}>{children}</b>;
export const CutC = ({ children }: { children: ReactNode }) => <b style={{ color: G4_CUT }}>{children}</b>;

const fadeIn = (delay = 0) => ({ animation: `pvPicIn 0.8s ${delay}s cubic-bezier(0.22, 1, 0.36, 1) both` });

// a fraction, top over bottom (inline in the words, or `big` in a picture)
export function Fr({ n, d, big = false, color = true }: { n: ReactNode; d: ReactNode; big?: boolean; color?: boolean }): ReactElement {
  return (
    <span className={`inline-flex flex-col items-center align-middle font-extrabold leading-[1.05] mx-[0.12em] ${big ? 'text-[1.9rem]' : 'text-[0.95em]'}`}>
      <span className="px-[0.15em]" style={color ? { color: G4_PART.text } : undefined}>{n}</span>
      <span className={`self-stretch rounded bg-zinc-300 ${big ? 'h-[2.5px] my-[3px]' : 'h-[1.5px] my-[1px]'}`} />
      <span className="px-[0.15em]" style={color ? { color: G4_PART.soft } : undefined}>{d}</span>
    </span>
  );
}

// a fraction bar: `d` parts, the first `n` coloured; every part cut into `cut` pieces (cyan lines); `guide`: the dashed
// line at the coloured part's end; `half`: a dashed line at the middle; `label`: the fraction beside it
export function FracBar({ n, d, cut = 1, guide = false, half = false, label, w = 300, delay = 0 }: { n: number; d: number; cut?: number; guide?: boolean; half?: boolean; label?: ReactNode; w?: number; delay?: number }): ReactElement {
  const H = 44, X = 4, W = w - 8, pw = W / d;
  return (
    <span className="inline-flex items-center gap-2.5 max-w-full" style={fadeIn(delay)}>
      {label && <span className="flex-none text-[1.15rem]">{label}</span>}
      <svg viewBox={`0 0 ${w} ${H + 8}`} width={w} role="img" aria-label={`${n} of ${d * cut} parts`} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <defs><linearGradient id="efpic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={G4_PART.light} /><stop offset=".55" stopColor={G4_PART.mid} /><stop offset="1" stopColor={G4_PART.dark} /></linearGradient></defs>
        {Array.from({ length: d }, (_, i) => <rect key={i} x={X + i * pw} y={4} width={pw} height={H} fill={i < n ? 'url(#efpic)' : G4_EMPTY} stroke="#0b0e13" strokeWidth={2.5} />)}
        {cut > 1 && Array.from({ length: d }, (_, i) => Array.from({ length: cut - 1 }, (_, j) => {
          const x = X + i * pw + ((j + 1) * pw) / cut;
          return <line key={`${i}-${j}`} x1={x} x2={x} y1={7} y2={H + 1} stroke={G4_CUT} strokeWidth={2} />;
        }))}
        <rect x={X} y={4} width={W} height={H} rx={5} fill="none" stroke={G4_EDGE} strokeWidth={2} />
        {guide && <line x1={X + (W * n) / d} x2={X + (W * n) / d} y1={0} y2={H + 8} stroke={G4_GUIDE} strokeWidth={2} strokeDasharray="5 4" />}
        {half && <line x1={X + W / 2} x2={X + W / 2} y1={0} y2={H + 8} stroke="#e4e4e7" strokeWidth={2} strokeDasharray="5 4" />}
      </svg>
    </span>
  );
}

// pictures one under the other, or in a row (the words and signs between)
export const EfStack = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-col items-center gap-2 max-w-full">{children}</span>;
export const EfRow = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[1.6rem] font-extrabold text-zinc-300 max-w-full">{children}</span>;
