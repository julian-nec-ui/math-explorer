"use client";

// (it. 831) Money & Time's pictures for the lessons and the test: the board's own coins, clock, digital and 24-hour
// displays, small and still; the words coloured as on the board (money gold, the hour blue, the minutes orange, the
// 24-hour time violet)
import { useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { AMPM_C, ClockFace, CoinShape, Digital, HOUR_C, MIL_C, MIN_C, MONEY_C, Military, MoneyDefs, layoutCoins, type Clock, type Coin } from '../../operations/moneytime/MoneyTimeBoard';

export const MoneyC = ({ children }: { children: ReactNode }) => <b style={{ color: MONEY_C }}>{children}</b>;
export const HourC = ({ children }: { children: ReactNode }) => <b style={{ color: HOUR_C }}>{children}</b>;
export const MinC = ({ children }: { children: ReactNode }) => <b style={{ color: MIN_C }}>{children}</b>;
export const ApC = ({ children }: { children: ReactNode }) => <b style={{ color: AMPM_C }}>{children}</b>;
export const MilC = ({ children }: { children: ReactNode }) => <b style={{ color: MIL_C }}>{children}</b>;

const fadeIn = (delay = 0) => ({ animation: `pvPicIn 0.8s ${delay}s cubic-bezier(0.22, 1, 0.36, 1) both` });

// coins in rows (at most about 6 a row), each with its value — or its name (`face`) when the value is asked
export function CoinRow({ coins, face = 'value', delay = 0, label }: { coins: Coin[]; face?: 'value' | 'name'; delay?: number; label?: ReactNode }): ReactElement {
  const natural = coins.reduce((s, c, i) => s + (c === 'dollar' ? 112 : c === 'quarter' ? 50 : c === 'nickel' ? 44 : c === 'penny' ? 39 : 36) + (i ? 14 : 0), 0) + 24;
  const VW = Math.min(380, Math.max(50, natural));
  const lay = layoutCoins(coins, VW);
  return (
    <span className="inline-flex flex-col items-center gap-1" style={fadeIn(delay)}>
      {label && <span className="text-[0.8rem] font-bold text-zinc-300">{label}</span>}
      <svg viewBox={`0 0 ${VW} ${lay.VH - 26}`} width={Math.round(VW * (coins.length === 1 ? 1.6 : coins.length <= 3 ? 1.25 : 0.9))} role="img" aria-label={`${coins.length} coins`} style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
        <MoneyDefs />
        {coins.map((c, i) => <CoinShape key={i} coin={c} x={lay.pos[i].x} y={lay.pos[i].y} face={face} />)}
      </svg>
    </span>
  );
}
// a clock with hands, still
export function ClockPic({ c, size = 150, count = 0, label = '', delay = 0, litH = false, litM = false }: { c: { hour: number; min: number }; size?: number; count?: number; label?: string; delay?: number; litH?: boolean; litM?: boolean }): ReactElement {
  return <span className="inline-block" style={fadeIn(delay)}><ClockFace degH={(c.hour % 12) * 30 + c.min * 0.5} degM={c.min * 6} size={size} count={count} label={label} smooth={false} litH={litH} litM={litM} /></span>;
}
// a digital display (AM / PM lit unless `ap` is false)
export function DigiPic({ c, ap = true, delay = 0 }: { c: Clock; ap?: boolean; delay?: number }): ReactElement {
  return <span className="inline-block" style={fadeIn(delay)}><Digital hour={c.hour} min={c.min} pm={c.pm} showAP={ap} big={false} /></span>;
}
// the same time in 24 hours
export function MilPic({ c, delay = 0, show = true }: { c: Clock; delay?: number; show?: boolean }): ReactElement {
  return <span className="inline-block" style={fadeIn(delay)}><Military c={c} big={false} show={show} /></span>;
}
// side by side (wrapping on a narrow screen)
// (a row of pictures: always on one line, the whole row made smaller when the panel is narrower than it — a phone, the
// lessons' column beside the board)
// (`big`: a row of words and numbers only — 29¢ = $0.29 — as large as a picture)
export function MtRow({ children, big = false }: { children: ReactNode; big?: boolean }): ReactElement {
  const outer = useRef<HTMLSpanElement>(null), inner = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    // (the lesson's picture box may itself be zoomed and as wide as its content: the room is the narrowest box around
    // the row, measured on the screen)
    const fit = () => {
      i.style.zoom = '1';
      const want = i.getBoundingClientRect().width;
      let room = Infinity, e: HTMLElement | null = o;
      for (let k = 0; k < 10 && e; k++, e = e.parentElement) {
        const r = e.getBoundingClientRect();
        if (r.width > 0 && e.offsetWidth > 0) room = Math.min(room, e.clientWidth * (r.width / e.offsetWidth));
      }
      const k = Math.min(1, (room - 6) / Math.max(1, want));
      i.style.zoom = k < 0.995 ? String(k) : '1';
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={outer} className="flex w-full justify-center">
      <span ref={inner} className={`inline-flex flex-nowrap items-center justify-center gap-2 ${big ? 'text-[2.2rem] py-2' : 'text-[1.2rem]'} font-black text-zinc-100`}>{children}</span>
    </span>
  );
}
