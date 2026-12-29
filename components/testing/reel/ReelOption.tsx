'use client';
// (it. 1151) one of the test's choices beside the levels' drum: two keys that pick (keys.css mxp). (it. 1160, Julian: "the child doesn't
// know something else is there") On a phone too both are seen, one under the other; only where not even that has room (reel.css `sg`)
// each is a sign, and the chosen one's word stands under them
import { type ReactElement, type ReactNode } from 'react';

export type ReelChoice<T> = { v: T; label: string; short?: string; title?: string; sign: ReactNode };
const pic = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
export const SIGN = {
  write: pic('M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'), pick: pic('M4 6l1.500 1.500L8 5M4 12.500L5.500 14 8 11.500M4 19l1.500 1.500L8 18M12 6.500h8M12 13h8M12 19.500h8'),
  free: pic('M7 9a3 3 0 1 0 0 6c3 0 7-6 10-6a3 3 0 1 1 0 6c-3 0-7-6-10-6'), clock: pic('M12 5.500a7.500 7.500 0 1 0 0 15a7.500 7.500 0 0 0 0-15M12 9v4l2.500 1.500M9.500 2.500h5'),
};
export function ReelOption<T extends string | boolean>({ name, value, set, of, className = '' }: { className?: string; name: string; value: T; set: (v: T) => void; of: readonly [ReelChoice<T>, ReelChoice<T>] }): ReactElement {
  return (
    <div className={`opt2 ${className}`}>
      <span className="ol">{name}</span>
      <div className="mxp-tray" role="radiogroup" aria-label={name}>
        {of.map(o => (
          <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v} aria-label={o.label} title={o.title} className={`mxp ${value === o.v ? 'is-on' : ''}`} onClick={() => set(o.v)}>
            <span className="lg">{o.label}</span><span className="sm">{o.short ?? o.label}</span><span className="si">{o.sign}</span>
          </button>
        ))}
      </div>
      <span className="wd" aria-hidden="true">{of.map(o => <span key={String(o.v)} className={value === o.v ? 'on' : ''}>{o.short ?? o.label}</span>)}</span>
    </div>
  );
}
