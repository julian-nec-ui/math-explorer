"use client";

// (it. 964, Julian — mock-up "pyramid bases carousel") the pyramid's base on a small carousel: the picked card in the
// middle, the others turning away on both sides; ‹ › round buttons (a soft, faded red with a round gradient — no stripe
// —, a big chevron, pressed in when clicked, darker under the pointer); a swipe or a click on a card picks it too
import { type ReactElement } from 'react';
import { useCardRow } from './carouselMove';
import { PYR_BASES, type PyrBase } from './pyrBases';

// (it. 993, Julian: "exactly as the Explore math carousel") the arrows under the cards, beside a row of dots, as on Explore
// math: ‹ the base before, › the next (the same way as there); the row has two ends — at each its arrow goes grey. The
// dots: a click picks one; the row of dots can be grabbed and drawn (a finger, the mouse) — the cards follow
const Nav = ({ dir, onClick, small, off }: { dir: -1 | 1; onClick: () => void; small: boolean; off: boolean }) => (
  <button type="button" data-nav onClick={onClick} disabled={off} aria-label={dir < 0 ? 'Previous base' : 'Next base'}
    className={`relative flex-none ${small ? 'h-8 w-8' : 'h-9 w-9'} grid place-items-center rounded-full cursor-pointer border border-[#7a3343] bg-[radial-gradient(circle_at_38%_30%,#b5677a_0%,#8a3f50_45%,#5c2532_100%)] text-[#fde7ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_3px_0_#3a1620,0_5px_6px_rgba(0,0,0,0.4)] transition-[transform,box-shadow,filter,opacity] duration-150 enabled:hover:brightness-[0.88] enabled:hover:-translate-y-px enabled:active:translate-y-[2px] enabled:active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.35),0_1px_0_#3a1620] disabled:cursor-default disabled:opacity-35 disabled:grayscale`}>
    <svg viewBox="0 0 24 24" className={small ? 'h-5 w-5' : 'h-6 w-6'} aria-hidden="true"><path d={dir < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);

// (it. 971, Julian; it. 1092: one base a swipe, and past an end the row gives way a little and swings back — carouselMove) the
// cards follow a finger / the mouse while dragged, a two-finger
// swipe on a trackpad turns them too; a deeper arc (the side cards turn more, sink back and drop along a curve); the word
// "base" under the picked card
// (it. 1059: `list` — the frustum's bases, all but the parallelogram)
// (it. 1093, Julian) LIP: room above the cards, so the picked one, leaning as it goes, never slips under the edge; `over`: the figure stands
// partly behind the row (a computer) — only the cards, the arrows and the dots take the mouse, the rest is the figure's
const LIP = 7;
export const pyrRowH = (small: boolean): number => (small ? 78 + 30 + 40 : 100 + 34 + 46) + LIP;
export function PyrCarousel({ ix, onPick, small = false, list = PYR_BASES, over = false, away = false, k = 1 }: { ix: number; onPick: (i: number) => void; small?: boolean; list?: PyrBase[]; over?: boolean; away?: boolean; k?: number }): ReactElement {
  const n = list.length;
  // (`k`: the browser's letters bigger than 16px — the whole row as much bigger)
  const W = (small ? 74 : 96) * k, Hh = (small ? 78 : 100) * k, step = (small ? 80 : 104) * k, lip = LIP * k;
  const { go, dx, pull, dragging, box, row, hold, dots } = useCardRow(n, ix, onPick, step, small);
  return (
    <div ref={box} data-vo-bases data-no-swipe className={`relative z-[3] mx-auto mb-2 w-full max-w-[40rem] select-none transition-opacity duration-500 ${over || away ? 'pointer-events-none' : ''} ${away ? 'opacity-0' : ''}`} inert={away} style={{ height: Math.round(pyrRowH(small) * k), touchAction: 'pan-y' }}
      {...hold}>
      <div className="absolute top-0 inset-x-0 overflow-hidden" style={{ height: Hh + lip + (small ? 30 : 34) * k, perspective: 640 * k }}>
        {/* (it lies in front of the cards that lean back: it takes no clicks itself) */}
        <div ref={row} className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d', transform: pull ? `translateX(${pull.toFixed(1)}px)` : undefined }}>
        {list.map((b, i) => {
          const o0 = i - ix; // (it. 992: a row with two ends)
          const o = o0 + dx / step, a = Math.abs(o), on = o0 === 0;
          const P = b.pts(6), far = Math.max(...P.flatMap(q => [Math.abs(q[0]), Math.abs(q[1])])), s = (small ? 26 : 33) / far;
          return (
            <button key={b.id} type="button" onClick={() => go(i)} aria-pressed={on} aria-label={`${b.name} base`}
              className={`absolute left-1/2 flex flex-col items-center justify-center gap-1 rounded-[14px] border-[1.5px] font-extrabold cursor-pointer ${dragging ? '' : 'transition-[transform,opacity,border-color,box-shadow] duration-700 ease-[cubic-bezier(.3,.7,.3,1)]'} ${small ? 'text-[0.6rem]' : 'text-[0.78rem] tracking-tight'} ${on ? 'border-[#e6b85c] text-white shadow-[0_4px_0_#7a5a1e,0_0_0_3px_rgba(230,184,92,0.18)]' : 'border-[#3a4352] text-slate-300 shadow-[0_4px_0_#0a0e13] hover:border-[#c79a45] hover:text-[#f6dfa8] hover:bg-[linear-gradient(180deg,#3a3526,#241f17)]'} bg-[linear-gradient(180deg,#232c39,#161d27)]`}
              style={{ top: 6 * k + lip, width: W, height: Hh, marginLeft: -W / 2, transform: `translateX(${(o * step * (1 - Math.min(a, 3) * 0.06)).toFixed(1)}px) translateY(${(a * a * (small ? 3 : 4) * k).toFixed(1)}px) translateZ(${(-a * 110 * k).toFixed(1)}px) rotateY(${(-Math.sign(o) * Math.min(a, 1.4) * 40).toFixed(1)}deg) rotateZ(${(o * 3).toFixed(1)}deg) scale(${(1 + Math.max(0, 1 - a) * 0.06).toFixed(3)})`, opacity: a > 2.6 ? 0 : 1 - a * 0.2, zIndex: 10 - Math.round(a), pointerEvents: a > 2.6 || away ? 'none' : 'auto' }}>
              <svg width={(small ? 50 : 62) * k} height={(small ? 40 : 50) * k} viewBox="-36 -28 72 56" aria-hidden="true">
                <polygon points={P.map(q => `${(q[0] * s * 0.95).toFixed(1)},${(-q[1] * s * 0.72).toFixed(1)}`).join(' ')} fill="rgba(230,184,92,.28)" stroke="#e6b85c" strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
              {b.name}
            </button>
          );
        })}
        </div>
      </div>
      {/* the word under the picked card: what this row picks */}
      <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 -translate-x-1/2 font-extrabold uppercase tracking-[0.18em] text-[#e6b85c] transition-opacity duration-300 ${small ? 'text-[0.55rem]' : 'text-[0.75rem]'}`} style={{ top: Hh + lip + (small ? 14 : 16) * k, opacity: dragging || pull ? 0.35 : 1 }}>base</span>
      <div className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 ${away ? '' : '[&>*]:pointer-events-auto'}`} style={{ height: (small ? 40 : 46) * k }}>
        <Nav dir={-1} onClick={() => go(ix - 1)} small={small} off={ix <= 0} />
        <span data-dots role="group" aria-label="Bases" className="relative flex items-center gap-2 px-2 py-2 cursor-grab active:cursor-grabbing touch-none"
          {...dots}>
          {list.map((b, i) => <span key={b.id} aria-hidden="true" className="block rounded-full transition-[width,background-color,box-shadow] duration-300" style={{ width: i === ix ? 18 : 8, height: 8, background: i === ix ? '#e6b85c' : '#4b5563', boxShadow: i === ix ? '0 0 8px rgba(230,184,92,.55)' : 'none' }} />)}
        </span>
        <Nav dir={1} onClick={() => go(ix + 1)} small={small} off={ix >= n - 1} />
      </div>
    </div>
  );
}
