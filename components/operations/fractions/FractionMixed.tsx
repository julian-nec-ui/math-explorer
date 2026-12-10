"use client";

import type { ReactElement } from 'react';
import { Eq, FracView, MAX_WHOLE_PIECES, Num, Paren, SignMark, Times } from './model';

// (it. 559) the mixed number explained, moved unchanged from FractionBoard.tsx: (8 + 7)/8 = 8/8 + 7/8 = 1 + 7/8
// (a plain function, not a component: the board's elements stay exactly as they were)
export type MixState = { stage: 1 | 2 | 3; parts: number; den: boolean; wholes: number; fw: boolean; adding: boolean; sum: boolean };

export function mixedSteps({ mix, whole, rem, rd, sign, reg }: { mix: MixState; whole: number; rem: number; rd: number; sign: number; reg: (k: string) => (el: HTMLElement | null) => void }): ReactElement {
  const few = whole <= MAX_WHOLE_PIECES;
  const ring = 'rounded-md ring-2 ring-green-400/80 shadow-[0_0_10px_rgba(74,222,128,0.45)]';
  const neg = sign < 0;
  return (
    <>
      <div className="flex items-center gap-4">
        <Eq />
        {neg && <SignMark s={-1} />}
        <FracView
          topRef={reg('m1top')}
          top={few ? (
            <>
              {[...Array(whole).fill(rd), rem].map((v: number, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  {i > 0 && <SignMark s={1} hidden={mix.parts <= i} />}
                  <div className={i < whole && mix.parts > i ? `${ring} p-1` : 'p-1'}><Num value={v} variant="computed" hidden={mix.parts <= i} /></div>
                </div>
              ))}
            </>
          ) : (
            <>
              <div className={`flex items-center gap-1.5 transition-opacity duration-500 ${mix.parts >= 1 ? `opacity-100 ${ring} p-1` : 'opacity-0'}`}>
                <Num value={whole} variant="computed" /><Times /><Num value={rd} variant="computed" />
              </div>
              <SignMark s={1} hidden={mix.parts < 2} />
              <Num value={rem} variant="computed" hidden={mix.parts < 2} />
            </>
          )}
          bottom={<Num value={rd} variant="computed" refFn={reg('m1den')} hidden={!mix.den} />}
        />
      </div>
      {mix.stage >= 2 && (
        <div className="flex items-center gap-3 animate-pop-in">
          <Eq />
          {neg && <SignMark s={-1} />}
          {neg && <Paren ch="(" />}
          {(few ? [...Array(whole).keys()] : [0]).map(i => (
            <div key={i} className="flex items-center gap-3">
              {i > 0 && <SignMark s={1} />}
              {/* the ring hugs the fraction: its own top/bottom room (py-7) is taken away inside the ring */}
              <div ref={reg(`m2w${i}`)} className={`${ring} px-1 [&_.frac-col]:py-1`}>
                <FracView top={<Num value={few ? rd : whole * rd} variant="computed" />} bottom={<Num value={rd} variant="computed" />} />
              </div>
            </div>
          ))}
          <SignMark s={1} />
          <FracView top={<Num value={rem} variant="computed" />} bottom={<Num value={rd} variant="computed" />} />
          {neg && <Paren ch=")" />}
        </div>
      )}
      {mix.stage >= 3 && (
        <div className="flex items-center gap-3 animate-pop-in">
          <Eq />
          {neg && <SignMark s={-1} />}
          {neg && <Paren ch="(" />}
          <div ref={reg('m3ws')} className="flex items-center gap-3">
            {(few ? [...Array(whole).keys()] : [0]).map(i => (
              <div key={i} className="flex items-center gap-3">
                {i > 0 && <SignMark s={1} hidden={mix.wholes <= i} />}
                <Num value={few ? 1 : whole} variant={mix.adding ? 'highlight' : 'result'} refFn={reg(`m3w${i}`)} hidden={mix.wholes <= i} />
              </div>
            ))}
          </div>
          <SignMark s={1} />
          <FracView top={<Num value={rem} variant="computed" />} bottom={<Num value={rd} variant="computed" />} />
          {neg && <Paren ch=")" />}
        </div>
      )}
      {/* The wholes added up (Julian): their sum, highlighted until it goes to the final result */}
      {mix.sum && (
        <div className="flex items-center gap-3 animate-pop-in">
          <Eq />
          {neg && <SignMark s={-1} />}
          {neg && <Paren ch="(" />}
          <Num value={whole} variant={mix.fw ? 'result' : 'highlight'} refFn={reg('m4w')} />
          <SignMark s={1} />
          <FracView top={<Num value={rem} variant="computed" />} bottom={<Num value={rd} variant="computed" />} />
          {neg && <Paren ch=")" />}
        </div>
      )}
    </>
  );
}
