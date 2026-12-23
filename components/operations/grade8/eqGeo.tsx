"use client";

// (it. 946, Julian — mock-up "Equations board", 570a6b3d) Equations, grade 8 (8.EE.7): ax + b = c as a balance — violet x
// boxes and gold weights on the left, gold weights on the right. Taking weights off one side tips it; the same off both
// sides levels it; the right side shared into a equal groups; one box left: x. Used by the board and the lessons
import { type ReactElement, type ReactNode } from 'react';

export const EQ_X = '#a78bfa', EQ_N = '#f2b84b', EQ_OK = '#3cc4b4';
export const EQS: [number, number, number][] = [[2, 3, 11], [3, 2, 14], [4, 1, 13], [2, 5, 13]];
const serif = "Georgia, 'Times New Roman', serif";

export const XB = ({ children }: { children: ReactNode }) => <b style={{ color: EQ_X, fontFamily: serif, fontStyle: 'italic' }}>{children}</b>;
export const NB = ({ children }: { children: ReactNode }) => <b style={{ color: EQ_N }}>{children}</b>;
// "2x + 3 = 11" in colour
export function EqText({ a, b, c, big = false }: { a: number; b: number; c: number | string; big?: boolean }): ReactElement {
  return (
    <span className={`whitespace-nowrap font-bold italic ${big ? 'text-[1.7rem]' : ''}`} style={{ fontFamily: serif }}>
      {a !== 1 && <span style={{ color: EQ_N }}>{a}</span>}<span style={{ color: EQ_X }}>x</span>{b !== 0 && <> + <span style={{ color: EQ_N }}>{b}</span></>} = <span style={{ color: EQ_N }}>{c}</span>
    </span>
  );
}

const box = 'grid place-items-center rounded-[7px] text-[17px] font-extrabold italic text-white transition-all duration-500';
const unit = 'rounded-[5px] transition-all duration-500';
const boxBg = { background: 'linear-gradient(160deg,#c4b5fd,#7c3aed 60%,#4c1d95)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.5),0 3px 0 #2e1065,0 5px 8px rgba(0,0,0,.5)', fontFamily: serif };
const unitBg = { background: 'linear-gradient(160deg,#ffe7a8,#f2b84b 60%,#9c6a12)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.6),0 2px 0 #5c3d07,0 3px 5px rgba(0,0,0,.5)' };
const gone = { opacity: 0, transform: 'translateY(-40px) scale(.6)' };

// rm: 0 nothing off, 1 b off the left, 2 b off both; tilt −1 / 0 / 1 (1: the left side up); grp: the right shared into a
// groups; one: one box left (and its share)
export function Balance({ a, b, c, rm = 0, tilt = 0, grp = false, one = false, scale = 1, near = false, low = false, big = false }: { a: number; b: number; c: number; rm?: number; tilt?: number; grp?: boolean; one?: boolean; scale?: number;
  /** (it. 1034, the lessons: "the boxes on the pans were too small") boxes 50 and weights 27 instead of 34 and 18, on wider pans */
  big?: boolean;
  /** (it. 1030) the pans closer to the post, for a phone: 460 wide instead of 640 */
  near?: boolean;
  /** (it. 1030) a short post: 196 high instead of 300, with something else under it */
  low?: boolean }): ReactElement {
  const W = near ? 460 : 640, H = low ? 196 : 300, x = (c - b) / a, t = tilt * 7, S = big ? 50 : 34, U = big ? 27 : 18, PW = big ? 236 : 180, G = big ? 4 : 3;
  const pan = (side: 'l' | 'r', load: ReactNode) => (
    <span className="absolute" style={{ top: 7, [side === 'l' ? 'left' : 'right']: near ? '19.3%' : big ? '18.5%' : '12%', transform: `rotate(${-t}deg)`, transition: 'transform 1s cubic-bezier(.3,1.4,.5,1)' }}>
      <span className="absolute -left-px top-0 h-[70px] w-0.5 bg-slate-400" style={{ transform: 'rotate(18deg)', transformOrigin: 'top' }} />
      <span className="absolute -left-px top-0 h-[70px] w-0.5 bg-slate-400" style={{ transform: 'rotate(-18deg)', transformOrigin: 'top' }} />
      <span className="absolute top-[66px] h-[18px]" style={{ left: -PW / 2, width: PW, borderRadius: `0 0 ${PW / 2}px ${PW / 2}px / 0 0 18px 18px`, background: 'linear-gradient(180deg,#d1d5db,#6b7280)', boxShadow: '0 8px 14px rgba(0,0,0,.5)' }}>
        <span className="absolute bottom-4 left-1.5 right-1.5 flex flex-wrap-reverse items-end justify-center" style={{ gap: G }}>{load}</span>
      </span>
    </span>
  );
  const left = <>
    {Array.from({ length: a }, (_, i) => <span key={`x${i}`} className={box} style={{ width: S, height: S, ...boxBg, ...(big ? { fontSize: 25, borderRadius: 9 } : {}), ...(one && i > 0 ? gone : {}) }}>x</span>)}
    {Array.from({ length: b }, (_, i) => <span key={`b${i}`} className={unit} style={{ width: U, height: U, ...unitBg, ...(rm >= 1 ? gone : {}) }} />)}
  </>;
  const right = grp
    ? Array.from({ length: a }, (_, g) => (
      <span key={g} className="mx-[5px] inline-grid content-end rounded-md p-0.5" style={{ gap: G, gridTemplateColumns: `repeat(${x > 4 ? 3 : 2}, ${U}px)`, outline: '2px dashed rgba(60,196,180,.8)', outlineOffset: 3, ...(one && g > 0 ? gone : {}) }}>
        {Array.from({ length: x }, (_, i) => <span key={i} className={unit} style={{ width: U, height: U, ...unitBg }} />)}
      </span>))
    : <>
      {Array.from({ length: c - b }, (_, i) => <span key={`c${i}`} className={unit} style={{ width: U, height: U, ...unitBg }} />)}
      {Array.from({ length: b }, (_, i) => <span key={`d${i}`} className={unit} style={{ width: U, height: U, ...unitBg, ...(rm >= 2 ? gone : {}) }} />)}
    </>;
  return (
    <span className="relative mx-auto block" style={{ width: W * scale, height: H * scale }} role="img" aria-label={`a balance: ${a}x + ${b} on one side, ${c} on the other`}>
      <span className="absolute left-0 top-0 block origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <span className="absolute bottom-5 left-1/2 -ml-[9px] w-[18px] rounded-md" style={{ height: low ? 124 : 190, background: 'linear-gradient(90deg,#6b7280,#d1d5db 45%,#4b5563)', boxShadow: '0 6px 12px rgba(0,0,0,.5)' }} />
        <span className="absolute bottom-1.5 left-1/2 -ml-[90px] h-[22px] w-[180px] rounded-[10px]" style={{ background: 'linear-gradient(180deg,#9ca3af,#4b5563)', boxShadow: '0 4px 0 #1f2937,0 12px 20px rgba(0,0,0,.5)' }} />
        <span className="absolute h-3.5" style={{ top: low ? 46 : 84, left: near ? '4%' : '8%', right: near ? '4%' : '8%', transform: `rotate(${t}deg)`, transition: 'transform 1s cubic-bezier(.3,1.4,.5,1)' }}>
          <span className="absolute inset-0 rounded-lg" style={{ background: 'linear-gradient(180deg,#e5e7eb,#9ca3af 50%,#4b5563)', boxShadow: '0 4px 8px rgba(0,0,0,.5)' }} />
          <span className="absolute left-1/2 top-1/2 -m-[13px] h-[26px] w-[26px] rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%,#fff,#f43f5e 50%,#7f1d1d)', boxShadow: '0 3px 6px rgba(0,0,0,.6)' }} />
          {pan('l', left)}
          {pan('r', right)}
        </span>
      </span>
    </span>
  );
}
