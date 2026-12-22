"use client";

// (it. 943) Pythagoras' pictures for the lessons and the test: the board's figure (squares on the sides), a plain right
// triangle with its sides named (a gold, b teal, c coral; "?" for the one asked), a ladder on a wall, two points on a
// grid; the words coloured as on the board
import { type ReactElement, type ReactNode } from 'react';
import { PY_A, PY_B, PY_C, PyFigure } from '../../operations/grade8/pyGeo';

export const AC = ({ children }: { children: ReactNode }) => <b style={{ color: PY_A }}>{children}</b>;
export const BC = ({ children }: { children: ReactNode }) => <b style={{ color: PY_B }}>{children}</b>;
export const CC = ({ children }: { children: ReactNode }) => <b style={{ color: PY_C }}>{children}</b>;
const fadeIn = { animation: 'pvPicIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both' };
const serif = "Georgia, 'Times New Roman', serif";

export function PyFig({ a, b, stage = 7, w = 250 }: { a: number; b: number; stage?: number; w?: number }): ReactElement {
  return <span className="inline-block max-w-full" style={{ ...fadeIn, width: w }}><PyFigure a={a} b={b} stage={stage} id={`pyp${a}x${b}s${stage}`} /></span>;
}

// a right triangle, its legs along the bottom and the left; each side's text (a number or "?")
export function PyTri({ a, b, c, w = 230 }: { a: ReactNode; b: ReactNode; c: ReactNode; w?: number }): ReactElement {
  const L = 30, R = 200, T = 22, Bo = 150;
  return (
    <span className="inline-block max-w-full" style={fadeIn}>
      <svg viewBox="0 0 240 178" width={w} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <polygon points={`${L},${Bo + 4} ${R},${Bo + 4} ${L},${T + 4}`} fill="#000" opacity={0.45} />
        <polygon points={`${L},${Bo} ${R},${Bo} ${L},${T}`} fill="rgba(244,63,94,.14)" stroke="#fda4af" strokeWidth={2.4} strokeLinejoin="round" />
        <path d={`M${L + 16} ${Bo} V${Bo - 16} H${L}`} fill="none" stroke="#fecdd3" strokeWidth={1.6} />
        <line x1={L} y1={Bo} x2={R} y2={Bo} stroke={PY_A} strokeWidth={4} strokeLinecap="round" />
        <line x1={L} y1={Bo} x2={L} y2={T} stroke={PY_B} strokeWidth={4} strokeLinecap="round" />
        <line x1={R} y1={Bo} x2={L} y2={T} stroke={PY_C} strokeWidth={4} strokeLinecap="round" />
        <text x={(L + R) / 2} y={Bo + 22} textAnchor="middle" fontSize={19} fontWeight={800} fontStyle="italic" fontFamily={serif} fill={PY_A}>{a}</text>
        <text x={L - 10} y={(T + Bo) / 2 + 6} textAnchor="end" fontSize={19} fontWeight={800} fontStyle="italic" fontFamily={serif} fill={PY_B}>{b}</text>
        <text x={(L + R) / 2 + 14} y={(T + Bo) / 2 - 6} textAnchor="start" fontSize={19} fontWeight={800} fontStyle="italic" fontFamily={serif} fill={PY_C}>{c}</text>
      </svg>
    </span>
  );
}

// a ladder against a wall: its foot `a` from the wall, `up` how high it reaches, `len` the ladder (each a number or "?")
export function PyLadder({ a, up, len, w = 230 }: { a: ReactNode; up: ReactNode; len: ReactNode; w?: number }): ReactElement {
  return (
    <span className="inline-block max-w-full" style={fadeIn}>
      <svg viewBox="0 0 240 190" width={w} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <rect x={20} y={10} width={30} height={160} fill="#3a2f2a" stroke="#5a4a40" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={20} x2={50} y1={20 + i * 20} y2={20 + i * 20} stroke="#4d3f37" />)}
        <line x1={10} x2={230} y1={170} y2={170} stroke="#475569" strokeWidth={3} />
        <line x1={50} y1={30} x2={190} y2={170} stroke={PY_C} strokeWidth={6} strokeLinecap="round" />
        <line x1={58} y1={36} x2={196} y2={174} stroke={PY_C} strokeWidth={2} opacity={0.5} />
        <line x1={50} y1={170} x2={190} y2={170} stroke={PY_A} strokeWidth={4} strokeDasharray="6 5" />
        <line x1={50} y1={170} x2={50} y2={30} stroke={PY_B} strokeWidth={4} strokeDasharray="6 5" />
        <text x={120} y={186} textAnchor="middle" fontSize={17} fontWeight={800} fill={PY_A}>{a}</text>
        <text x={58} y={104} fontSize={17} fontWeight={800} fill={PY_B}>{up}</text>
        <text x={132} y={92} fontSize={17} fontWeight={800} fill={PY_C}>{len}</text>
      </svg>
    </span>
  );
}

// two points on a grid, the right triangle between them (dx across, dy up)
export function PyGrid({ dx, dy, w = 240, showTri = false }: { dx: number; dy: number; w?: number; showTri?: boolean }): ReactElement {
  const n = Math.max(dx, dy) + 2, u = 200 / n, x0 = 20 + u, y0 = 220 - u;
  return (
    <span className="inline-block max-w-full" style={fadeIn}>
      <svg viewBox="0 0 240 240" width={w} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <rect x={20} y={20} width={200} height={200} rx={10} fill="#0d151b" stroke="#22333b" />
        {Array.from({ length: n - 1 }, (_, i) => <line key={`v${i}`} x1={20 + (i + 1) * u} x2={20 + (i + 1) * u} y1={20} y2={220} stroke="#1c2a33" />)}
        {Array.from({ length: n - 1 }, (_, i) => <line key={`h${i}`} y1={20 + (i + 1) * u} y2={20 + (i + 1) * u} x1={20} x2={220} stroke="#1c2a33" />)}
        {showTri && <>
          <line x1={x0} y1={y0} x2={x0 + dx * u} y2={y0} stroke={PY_A} strokeWidth={3} />
          <line x1={x0 + dx * u} y1={y0} x2={x0 + dx * u} y2={y0 - dy * u} stroke={PY_B} strokeWidth={3} />
          <text x={x0 + (dx * u) / 2} y={y0 + 16} textAnchor="middle" fontSize={14} fontWeight={800} fill={PY_A}>{dx}</text>
          <text x={x0 + dx * u + 8} y={y0 - (dy * u) / 2 + 5} fontSize={14} fontWeight={800} fill={PY_B}>{dy}</text>
        </>}
        <line x1={x0} y1={y0} x2={x0 + dx * u} y2={y0 - dy * u} stroke={PY_C} strokeWidth={3} strokeDasharray={showTri ? undefined : '6 5'} />
        <circle cx={x0} cy={y0} r={6} fill="#e2e8f0" />
        <circle cx={x0 + dx * u} cy={y0 - dy * u} r={6} fill="#e2e8f0" />
      </svg>
    </span>
  );
}

export const PyEq = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-wrap items-center justify-center gap-2 text-[1.45rem] font-bold italic text-zinc-100 max-w-full" style={{ fontFamily: serif }}>{children}</span>;
// (it. 1025: after a figure it is written under it — work.tsx)
(PyEq as unknown as { work: boolean }).work = true;
export const PyStack = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-col items-center gap-2.5 max-w-full">{children}</span>;

// a square of side n, filled with n × n little gold squares
export function PySquare({ n, w = 170 }: { n: number; w?: number }): ReactElement {
  const u = 160 / n;
  return (
    <span className="inline-block max-w-full" style={fadeIn}>
      <svg viewBox="0 0 180 186" width={w} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <rect x={10} y={16} width={160} height={160} fill="#000" opacity={0.45} rx={4} />
        <rect x={10} y={10} width={160} height={160} fill="rgba(242,184,75,.1)" stroke={PY_A} strokeWidth={2.4} rx={4} />
        {Array.from({ length: n * n }, (_, i) => <rect key={i} x={10 + (i % n) * u + u * 0.08} y={10 + Math.floor(i / n) * u + u * 0.08} width={u * 0.84} height={u * 0.84} rx={u * 0.14} fill="url(#pysq)" />)}
        <defs><linearGradient id="pysq" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#ffd98a" /><stop offset={1} stopColor="#d9921e" /></linearGradient></defs>
      </svg>
    </span>
  );
}
