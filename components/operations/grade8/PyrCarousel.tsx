"use client";

// (it. 964, Julian — mock-up "pyramid bases carousel") the pyramid's base on a small carousel: the picked card in the
// middle, the others turning away on both sides; ‹ › round buttons (a soft, faded red with a round gradient — no stripe
// —, a big chevron, pressed in when clicked, darker under the pointer); a swipe or a click on a card picks it too
import { useRef, type ReactElement } from 'react';
import { PYR_BASES } from './pyrBases';

const Nav = ({ dir, onClick, small }: { dir: -1 | 1; onClick: () => void; small: boolean }) => (
  <button type="button" onClick={onClick} aria-label={dir < 0 ? 'Previous base' : 'Next base'}
    className={`absolute top-1/2 z-20 -translate-y-1/2 ${dir < 0 ? 'left-0' : 'right-0'} ${small ? 'h-8 w-8' : 'h-9 w-9'} grid place-items-center rounded-full cursor-pointer border border-[#7a3343] bg-[radial-gradient(circle_at_38%_30%,#b5677a_0%,#8a3f50_45%,#5c2532_100%)] text-[#fde7ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_3px_0_#3a1620,0_5px_6px_rgba(0,0,0,0.4)] transition-[transform,box-shadow,filter] duration-150 hover:brightness-[0.88] hover:-translate-y-[calc(50%+1px)] active:-translate-y-[calc(50%-2px)] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.35),0_1px_0_#3a1620]`}>
    <svg viewBox="0 0 24 24" className={small ? 'h-5 w-5' : 'h-6 w-6'} aria-hidden="true"><path d={dir < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);

export function PyrCarousel({ ix, onPick, small = false }: { ix: number; onPick: (i: number) => void; small?: boolean }): ReactElement {
  const n = PYR_BASES.length, go = (i: number) => onPick((i + n) % n);
  const down = useRef<number | null>(null);
  const W = small ? 74 : 96, Hh = small ? 78 : 100, step = small ? 80 : 104;
  return (
    <div data-vo-bases data-no-swipe className="relative mx-auto mb-2 w-full max-w-[40rem]" style={{ height: Hh + 18 }}
      onPointerDown={e => { down.current = e.clientX; }}
      onPointerUp={e => { if (down.current === null) return; const dx = e.clientX - down.current; down.current = null; if (Math.abs(dx) > 34) go(ix + (dx < 0 ? 1 : -1)); }}>
      <Nav dir={-1} onClick={() => go(ix - 1)} small={small} />
      <div className="absolute inset-y-0 overflow-hidden" style={{ left: small ? 36 : 42, right: small ? 36 : 42, perspective: 700 }}>
        {PYR_BASES.map((b, i) => {
          let o = i - ix; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
          const a = Math.abs(o), on = o === 0;
          const P = b.pts(6), far = Math.max(...P.flatMap(q => [Math.abs(q[0]), Math.abs(q[1])])), s = (small ? 26 : 33) / far;
          return (
            <button key={b.id} type="button" onClick={() => go(i)} aria-pressed={on} aria-label={`${b.name} base`}
              className={`absolute left-1/2 top-1.5 flex flex-col items-center justify-center gap-1 rounded-[14px] border-[1.5px] font-extrabold cursor-pointer transition-[transform,opacity,border-color,box-shadow] duration-700 ease-[cubic-bezier(.3,.7,.3,1)] ${small ? 'text-[0.6rem]' : 'text-[0.72rem]'} ${on ? 'border-[#e6b85c] text-white shadow-[0_4px_0_#7a5a1e,0_0_0_3px_rgba(230,184,92,0.18)]' : 'border-[#3a4352] text-slate-300 shadow-[0_4px_0_#0a0e13]'} bg-[linear-gradient(180deg,#232c39,#161d27)]`}
              style={{ width: W, height: Hh, marginLeft: -W / 2, transform: `translateX(${o * step}px) translateZ(${-a * 70}px) rotateY(${-o * 28}deg) scale(${on ? 1.06 : 1})`, opacity: a > 2.6 ? 0 : 1 - a * 0.18, zIndex: 10 - a, pointerEvents: a > 2.6 ? 'none' : undefined }}>
              <svg width={small ? 50 : 62} height={small ? 40 : 50} viewBox="-36 -28 72 56" aria-hidden="true">
                <polygon points={P.map(q => `${(q[0] * s * 0.95).toFixed(1)},${(-q[1] * s * 0.72).toFixed(1)}`).join(' ')} fill="rgba(230,184,92,.28)" stroke="#e6b85c" strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
              {b.name}
            </button>
          );
        })}
      </div>
      <Nav dir={1} onClick={() => go(ix + 1)} small={small} />
    </div>
  );
}
