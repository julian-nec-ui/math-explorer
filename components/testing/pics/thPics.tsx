"use client";

// (it. 904) Tenths & Hundredths' pictures for the lessons and the test: the board's 10 × 10 square (tenths whole columns
// in teal, hundredths single squares in lavender), its Ones · Tenths · Hundredths chart and the number line from 0 to 1,
// small and still; the words coloured as on the board
import { type ReactElement, type ReactNode } from 'react';
import { G4_EDGE, G4_EMPTY, G4_HUND, G4_TENTH } from '../../operations/grade4/boardSize';

export const TenthC = ({ children }: { children: ReactNode }) => <b style={{ color: G4_TENTH.text }}>{children}</b>;
export const HundC = ({ children }: { children: ReactNode }) => <b style={{ color: G4_HUND.text }}>{children}</b>;
const fadeIn = (delay = 0) => ({ animation: `pvPicIn 0.8s ${delay}s cubic-bezier(0.22, 1, 0.36, 1) both` });

// a decimal 0.th, its digits in their colours
export function Dec({ t, h, big = false, hide = false }: { t: number; h?: number; big?: boolean; hide?: boolean }): ReactElement {
  return (
    <span className={`font-extrabold ${big ? 'text-[1.9rem]' : ''}`}>
      <span className="text-zinc-200">0.</span><span style={{ color: G4_TENTH.text }}>{t}</span>{h !== undefined && !hide && <span style={{ color: G4_HUND.text }}>{h}</span>}
    </span>
  );
}

// the square: `t` whole columns, then `h` single squares in the next one (`soft`: the tenths drawn as hundredths too)
export function Grid({ t, h, size = 170, delay = 0, lines = false }: { t: number; h: number; size?: number; delay?: number; lines?: boolean }): ReactElement {
  const c = 10, cells = [];
  for (let col = 0; col < 10; col++) for (let r = 0; r < 10; r++) {
    const tenth = col < t, hund = !tenth && col === t && r < h;
    cells.push(<rect key={`${col}-${r}`} x={4 + col * c} y={4 + r * c} width={c - 1} height={c - 1} rx={0.8} fill={tenth ? 'url(#thgt)' : hund ? 'url(#thgh)' : G4_EMPTY} />);
  }
  return (
    <span className="inline-block" style={fadeIn(delay)}>
      <svg viewBox="0 0 108 108" width={size} role="img" aria-label={`${t} tenths and ${h} hundredths`} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="thgt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={G4_TENTH.light} /><stop offset=".55" stopColor={G4_TENTH.mid} /><stop offset="1" stopColor={G4_TENTH.dark} /></linearGradient>
          <linearGradient id="thgh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={G4_HUND.light} /><stop offset=".55" stopColor={G4_HUND.mid} /><stop offset="1" stopColor={G4_HUND.dark} /></linearGradient>
        </defs>
        {cells}
        {lines && Array.from({ length: 9 }, (_, i) => <line key={i} x1={4 + (i + 1) * c - 0.5} x2={4 + (i + 1) * c - 0.5} y1={3} y2={105} stroke={G4_TENTH.mid} strokeWidth={0.8} opacity={0.7} />)}
        <rect x={2.5} y={2.5} width={103} height={103} rx={3} fill="none" stroke={G4_EDGE} strokeWidth={1.4} />
      </svg>
    </span>
  );
}

// the chart: ONES · TENTHS · HUNDREDTHS, its digits (or "?")
export function PlaceChart({ t, h, ask }: { t: number | string; h: number | string; ask?: 'tenths' | 'hundredths' }): ReactElement {
  const cols: [string, string | number, string][] = [['ONES', 0, '#d4d4d8'], ['TENTHS', ask === 'tenths' ? '?' : t, G4_TENTH.text], ['HUNDREDTHS', ask === 'hundredths' ? '?' : h, G4_HUND.text]];
  return (
    <span className="inline-flex items-end gap-1.5" style={fadeIn()}>
      {cols.map(([name, d, c], i) => (
        <span key={name} className="relative flex flex-col items-center justify-between w-[5.6rem] max-[360px]:w-[4.9rem] h-[5.4rem] rounded-xl border border-[#22333b] bg-[#0f1a20] py-1.5">
          <span className="text-[0.62rem] font-bold tracking-[0.06em]" style={{ color: c }}>{name}</span>
          <span className="text-[2rem] font-black leading-none" style={{ color: c }}>{d}</span>
          {i === 0 && <span className="absolute -right-[0.55rem] bottom-[1.05rem] w-2 h-2 rounded-full bg-zinc-200" />}
        </span>
      ))}
    </span>
  );
}

// the number line from 0 to 1 (tenths long, hundredths short), a mark at `v` hundredths (or none)
export function NumLine({ v, w = 300, mark = true, label = true }: { v?: number; w?: number; mark?: boolean; label?: boolean }): ReactElement {
  const X = 10, L = w - 20, y = 34;
  return (
    <span className="inline-block max-w-full" style={fadeIn()}>
      <svg viewBox={`0 0 ${w} 62`} width={w} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <line x1={X} x2={X + L} y1={y} y2={y} stroke="#94a3b8" strokeWidth={2} />
        {Array.from({ length: 101 }, (_, i) => { const x = X + (L * i) / 100, big = i % 10 === 0; return <line key={i} x1={x} x2={x} y1={y - (big ? 9 : 3)} y2={y + (big ? 9 : 3)} stroke={big ? G4_TENTH.mid : '#4b5a66'} strokeWidth={big ? 1.6 : 0.8} />; })}
        {[0, 50, 100].map(i => <text key={i} x={X + (L * i) / 100} y={y + 24} textAnchor="middle" fontSize={12} fill="#94a3b8">{i === 0 ? '0' : i === 100 ? '1' : '0.5'}</text>)}
        {mark && v !== undefined && <>
          <path d={`M${X + (L * v) / 100} ${y - 5} l-6 -11 h12z`} fill={G4_HUND.mid} />
          {label && <text x={X + (L * v) / 100} y={y - 20} textAnchor="middle" fontSize={13} fontWeight={800} fill="#f4f4f5">{(v / 100).toFixed(2)}</text>}
        </>}
      </svg>
    </span>
  );
}

export const ThRow = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[1.5rem] font-extrabold text-zinc-300 max-w-full">{children}</span>;
export const ThStack = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-col items-center gap-2.5 max-w-full">{children}</span>;
