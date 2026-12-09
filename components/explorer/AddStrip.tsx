"use client";

// (it. 494, refactor) the repeated addition beside the balloon, moved out of ExplainBalloon.tsx unchanged
import { type ReactElement } from 'react';
import { STRIP_STEP_MS, type Strip } from '../math/explain';

// (it. 489, Julian) "multiplying is adding the same number a certain number of times", with our numbers: the terms come
// one by one, each with its count under it (yellow), then "= result" (blue). Many terms: the first three, "…", the last
// (`under`, it. 507: on a phone, on its own under the operands' line — not under the balloon)
export function AddStrip({ s, phone, under = false }: { s: Strip; phone: boolean; under?: boolean }): ReactElement {
  const many = s.count > 6;
  const ks = many ? [1, 2, 3, 0, s.count] : Array.from({ length: s.count }, (_, i) => i + 1);
  const at = (i: number) => ({ animationDelay: `${i * STRIP_STEP_MS}ms` });
  return (
    <div data-add-strip data-under={under ? '' : undefined} aria-hidden="true" className={`${under ? '' : 'mt-2'} w-fit max-w-[calc(100vw-2rem)] flex flex-wrap items-start gap-x-1.5 gap-y-1 rounded-xl border border-white/10 bg-[#101820]/90 px-3 py-2 font-black leading-none ${phone ? 'text-[1.25rem]' : 'text-[1.6rem]'}`}>
      {ks.map((k, i) => (
        <span key={i} className="flex items-start gap-1.5">
          {i > 0 && <span className="animate-strip-in text-zinc-400" style={at(i)}>+</span>}
          <span className="animate-strip-in flex flex-col items-center gap-1" style={at(i)}>
            <span className="text-zinc-100">{k ? s.term : '…'}</span>
            <span className={`flex items-center justify-center min-w-[1.3rem] h-[1.3rem] px-1 rounded-full text-[0.65rem] ${k ? 'bg-[#ffcc00] text-[#2a1f00]' : 'text-[#ffcc00]'}`}>{k || '…'}</span>
          </span>
        </span>
      ))}
      <span className="animate-strip-in text-[#4aa8ff]" style={at(ks.length)}>= {s.result}</span>
    </div>
  );
}
