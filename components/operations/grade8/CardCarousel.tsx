"use client";

// (it. 1060, Julian: "a carousel for the cases that are too many to stand as tabs — as Explore math's, with its dots") the cases of a
// subject on cards: the picked one in front, the others turned away on both sides, sinking back along an arc; the row has two
// ends (it. 1101, Julian: "as at Volume, no endless scroll"): the first and the last each stop in the middle, their arrow grey, one swipe =
// one card, and past an end the row gives way a little and swings back (carouselMove); ‹ › round bevelled keys and a row of dots under it (a dot picked, or the dots drawn by a
// finger / the mouse); the cards follow a finger, the mouse or a trackpad's swipe. Each card: its own little picture and name
import { type ReactElement, type ReactNode } from 'react';
import { useCardRow } from './carouselMove';
import { remK } from '../../math/remK';

export type Card = { key: string; name: string; icon: ReactNode; c: string };

const Nav = ({ dir, onClick, small, off }: { dir: -1 | 1; onClick: () => void; small: boolean; off: boolean }) => (
  <button type="button" data-nav onClick={onClick} disabled={off} aria-label={dir < 0 ? 'The case before' : 'The next case'}
    className={`relative flex-none ${small ? 'h-8 w-8' : 'h-9 w-9'} grid place-items-center rounded-full cursor-pointer border border-[#3b6a8a] text-[#e0f2fe] bg-[radial-gradient(circle_at_38%_30%,#4f8db5_0%,#2b5e80_48%,#183a52_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_3px_0_#0f2536,0_5px_0_#070f17,0_7px_6px_rgba(0,0,0,.45)] transition-[transform,box-shadow,filter,opacity] duration-150 enabled:hover:brightness-[0.88] enabled:active:translate-y-[3px] enabled:active:shadow-[inset_0_2px_4px_rgba(0,0,0,.45),0_1px_0_#0f2536] disabled:cursor-default disabled:opacity-35 disabled:grayscale`}>
    <svg viewBox="0 0 24 24" className={small ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true"><path d={dir < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);

export function CardCarousel({ items, ix, onPick, small = false, word = 'case' }: { items: Card[]; ix: number; onPick: (i: number) => void; small?: boolean; word?: string }): ReactElement {
  const n = items.length;
  // (`k`: the browser's letters bigger than 16px — the whole row as much bigger, it. 1098)
  const k = small ? 1 : remK(), W = (small ? 84 : 104) * k, Hh = (small ? 80 : 98) * k, step = (small ? 88 : 110) * k;
  const { go, dx, pull, dragging, box, row, hold, dots } = useCardRow(n, ix, onPick, step, small);
  const cur = items[ix];
  return (
    <div ref={box} data-sh-cards data-no-swipe className="relative mx-auto mb-1 w-full max-w-[44rem] select-none" style={{ height: Math.round(Hh + ((small ? 26 : 30) + (small ? 40 : 46)) * k), touchAction: 'pan-y' }}
      {...hold}>
      <div className="absolute top-0 inset-x-0 overflow-hidden" style={{ height: Hh + (small ? 22 : 26) * k, perspective: 640 * k }}>
        {/* (it lies in front of the cards that lean back: it takes no clicks itself) */}
        <div ref={row} className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d', transform: pull ? `translateX(${pull.toFixed(1)}px)` : undefined }}>
        {items.map((it, i) => {
          const o = i - ix + dx / step, a = Math.abs(o), on = i === ix;
          return (
            <button key={it.key} type="button" data-sh-card={i} onClick={() => go(i)} aria-pressed={on} aria-label={it.name}
              className={`absolute left-1/2 top-1.5 flex flex-col items-center justify-center gap-1 rounded-[14px] border-[1.5px] px-1 text-center font-extrabold leading-tight cursor-pointer ${dragging ? '' : 'transition-[transform,opacity,border-color,box-shadow] duration-700 ease-[cubic-bezier(.3,.7,.3,1)]'} ${small ? 'text-[0.6rem]' : 'text-[0.72rem]'} ${on ? 'text-white' : 'border-[#3a4352] text-slate-300 shadow-[0_4px_0_#0a0e13]'} bg-[linear-gradient(180deg,#232c39,#161d27)]`}
              style={{ width: W, height: Hh, marginLeft: -W / 2, ...(on ? { borderColor: it.c, boxShadow: `0 4px 0 color-mix(in srgb, ${it.c} 45%, #0a0e13), 0 0 0 3px color-mix(in srgb, ${it.c} 22%, transparent)` } : {}), transform: `translateX(${Math.round(o * step * (1 - Math.min(a, 3) * 0.06))}px) translateY(${(a * a * (small ? 3 : 4) * k).toFixed(1)}px) translateZ(${(-a * 110 * k).toFixed(1)}px) rotateY(${(-Math.sign(o) * Math.min(a, 1.4) * 40).toFixed(1)}deg) rotateZ(${(o * 3).toFixed(1)}deg) scale(${(1 + Math.max(0, 1 - a) * 0.06).toFixed(3)})`, opacity: a > 2.6 ? 0 : 1 - a * 0.2, zIndex: 10 - Math.round(a), pointerEvents: a > 2.6 ? 'none' : 'auto' }}>
              <span className="grid place-items-center" style={{ height: (small ? 38 : 48) * k, color: it.c }}><span className="block" style={k === 1 ? undefined : { scale: k }}>{it.icon}</span></span>
              {it.name}
            </button>
          );
        })}
        </div>
      </div>
      {/* the word under the picked card: what this row picks */}
      <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-extrabold uppercase tracking-[0.18em] transition-opacity duration-300 ${small ? 'text-[0.55rem]' : 'text-[0.62rem]'}`} style={{ top: Hh + (small ? 10 : 12) * k, opacity: dragging || pull ? 0.35 : 1, color: `color-mix(in srgb, ${cur?.c ?? '#e6b85c'} 75%, white)` }}>{word} {ix + 1} of {n}</span>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3" style={{ height: (small ? 40 : 46) * k }}>
        <Nav dir={-1} onClick={() => go(ix - 1)} small={small} off={ix <= 0} />
        <span data-dots role="group" aria-label="Cases" className="relative flex items-center gap-2 px-2 py-2 cursor-grab active:cursor-grabbing touch-none"
          {...dots}>
          {items.map((it, i) => <span key={it.key} aria-hidden="true" className="block rounded-full transition-[width,background-color,box-shadow] duration-300" style={{ width: i === ix ? 18 : 8, height: 8, background: i === ix ? it.c : '#4b5563', boxShadow: i === ix ? `0 0 8px color-mix(in srgb, ${it.c} 60%, transparent)` : 'none' }} />)}
        </span>
        <Nav dir={1} onClick={() => go(ix + 1)} small={small} off={ix >= n - 1} />
      </div>
    </div>
  );
}
