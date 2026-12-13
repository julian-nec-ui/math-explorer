// (it. 611, Julian — variant B of the mock-up; it. 612: no ring at all; it. 613: sized by the words, em — 15% bigger) the small round icons in front of Sign in's
// links: a dark, slightly domed button (a light from the top left, a shadow under it), its symbol in a colour that glows
// a little — Forgot your username? (a person with a question mark, cyan), Forgot your password? (a key, amber), Privacy
// note (a shield with a tick, green)
import type { ReactElement } from 'react';

const ICONS = {
  user: { c: '#67e8f9', g: '#0891b2', d: <><circle cx="12" cy="8.2" r="3.6" /><path d="M4.8 19.2c.9-3.6 3.7-5.4 7.2-5.4s6.3 1.8 7.2 5.4" /><path d="M17.6 3.6c.5-.9 1.4-1.3 2.3-1.1.9.2 1.5 1 1.4 1.9-.1 1-1.1 1.3-1.6 1.8-.3.3-.3.6-.3 1" strokeWidth="1.6" /><circle cx="19.4" cy="8.6" r=".25" strokeWidth="1.4" /></> },
  // (it. 678, Julian) a question mark too, as on the person — the two Forgot… links alike
  key: { c: '#fde68a', g: '#f59e0b', d: <><circle cx="8" cy="12" r="4" /><circle cx="8" cy="12" r="1.2" /><path d="M12 12h9M18 12v3M21 12v2.2" /><path d="M17.6 3.6c.5-.9 1.4-1.3 2.3-1.1.9.2 1.5 1 1.4 1.9-.1 1-1.1 1.3-1.6 1.8-.3.3-.3.6-.3 1" strokeWidth="1.6" /><circle cx="19.4" cy="8.6" r=".25" strokeWidth="1.4" /></> },
  shield: { c: '#6ee7b7', g: '#10b981', d: <><path d="M12 2.8l7.2 2.8v5.6c0 4.6-3 8.3-7.2 10-4.2-1.7-7.2-5.4-7.2-10V5.6z" /><path d="M8.6 12.2l2.4 2.4 4.6-4.8" /></> },
} as const;

export function LinkIcon({ kind }: { kind: keyof typeof ICONS }): ReactElement {
  const ic = ICONS[kind];
  return (
    <span aria-hidden="true" data-link-icon className="relative -top-px mr-[0.55em] inline-grid size-[1.75em] shrink-0 place-items-center rounded-full align-middle"
      style={{ background: 'radial-gradient(circle at 35% 30%, #3a4652 0%, #1b232b 70%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 2px rgba(0,0,0,0.6), 0 2px 4px rgba(0,0,0,0.6)' }}>
      <svg viewBox="0 0 24 24" className="size-[1.1em]" fill="none" stroke={ic.c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 3px ${ic.g})` }}>{ic.d}</svg>
    </span>
  );
}
