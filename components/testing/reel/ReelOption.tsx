'use client';
// (it. 1151) one of the test's choices on the level's card. (it. 1161, Julian: "exactly as Learning · Lessons · Testing: a slider, on and off, for the
// click, the mouse, the trackpad and the finger") the two of them on one track, a knob that slides from one to the other: useSwitch.ts. Where there is
// no room for the words (reel.css `sg`) each is a sign, and the chosen one's word stands under them
import { useRef, type ReactElement, type ReactNode } from 'react';
import { useSwitch } from './useSwitch';

export type ReelChoice<T> = { v: T; label: string; short?: string; title?: string; sign: ReactNode };
const pic = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
export const SIGN = {
  write: pic('M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'), pick: pic('M4 6l1.500 1.500L8 5M4 12.500L5.500 14 8 11.500M4 19l1.500 1.500L8 18M12 6.500h8M12 13h8M12 19.500h8'),
  free: pic('M7 9a3 3 0 1 0 0 6c3 0 7-6 10-6a3 3 0 1 1 0 6c-3 0-7-6-10-6'), clock: pic('M12 5.500a7.500 7.500 0 1 0 0 15a7.500 7.500 0 0 0 0-15M12 9v4l2.500 1.500M9.500 2.500h5'),
};
export function ReelOption<T extends string | boolean>({ name, value, set, of }: { name: string; value: T; set: (v: T) => void; of: readonly [ReelChoice<T>, ReelChoice<T>] }): ReactElement {
  const box = useRef<HTMLDivElement>(null), at = value === of[1].v ? 1 : 0;
  useSwitch(box, at, k => set(of[k].v));
  return (
    <div className="opt2">
      <span className="ol">{name}</span>
      <div ref={box} className="sw" role="radiogroup" aria-label={name}
        onKeyDown={e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: 0, ArrowDown: 0 }[e.key]; if (d === undefined) return; e.preventDefault(); e.stopPropagation(); set(of[d].v); (e.currentTarget.querySelectorAll('button')[d] as HTMLElement).focus(); }}>
        <i className="kn" aria-hidden="true" />
        {of.map((o, i) => (
          <button key={String(o.v)} type="button" role="radio" aria-checked={at === i} aria-label={o.label} title={o.title} tabIndex={at === i ? 0 : -1} onClick={() => set(o.v)}>
            <span className="lg">{o.label}</span><span className="sm">{o.short ?? o.label}</span><span className="si">{o.sign}</span>
          </button>
        ))}
      </div>
      <span className="wd" aria-hidden="true">{of.map((o, i) => <span key={String(o.v)} className={at === i ? 'on' : ''}>{o.short ?? o.label}</span>)}</span>
    </div>
  );
}
