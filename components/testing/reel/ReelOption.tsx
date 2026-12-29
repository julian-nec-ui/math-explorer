'use client';
// (it. 1151) one of the test's choices beside the levels' drum: two keys that pick (keys.css mxp). Where there is little room (reel.css
// `cmp`: a phone) only the chosen one shows, and a press changes it for the other
import { type ReactElement, type ReactNode } from 'react';

export type ReelChoice<T> = { v: T; label: string; short?: string; title?: string };
export function ReelOption<T extends string | boolean>({ name, value, set, of, children, className = '' }: { className?: string; name: string; value: T; set: (v: T) => void; of: readonly [ReelChoice<T>, ReelChoice<T>]; children?: ReactNode }): ReactElement {
  return (
    <div className={`opt2 ${className}`}>
      <span className="ol">{name}</span>
      <div className="mxp-tray" role="radiogroup" aria-label={name}>
        {of.map((o, i) => (
          <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v} title={o.title} className={`mxp ${value === o.v ? 'is-on' : ''}`}
            onClick={e => set(value === o.v && e.currentTarget.closest('.cmp') ? of[1 - i].v : o.v)}>
            <span className="lg">{o.label}</span><span className="sm"><span className="w" data-other={of[1 - i].short ?? of[1 - i].label}>{o.short ?? o.label}</span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h13l-3.500-3.500M20 16H7l3.500 3.500" /></svg></span>
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
