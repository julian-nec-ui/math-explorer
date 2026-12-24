"use client";

// (it. 516, Julian) The start page's fields and buttons: hover and focus with light, a password shown as glowing rounded
// squares (an eye to show / hide it), matching passwords framed in metallic green (red when they don't), buttons with a
// gradient that press in, links with a growing underline, a "working" overlay with a turning ring of colours
import { KeyIcon, type KeyIconName } from '../ui/KeyIcon';
import Link from 'next/link';
import { useId, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { FieldIcon, type FieldIconKind } from './FieldIcon';

// (it. 676) `icon`: a realistic icon inside the field, on its left (FieldIcon)
export function Field({ label, value, onChange, type = 'text', autoComplete, state, multiline = false, placeholder, note, icon }: { label: string; value: string; onChange: (v: string) => void; type?: string; autoComplete?: string; state?: 'ok' | 'bad' | 'blue'; multiline?: boolean; placeholder?: string; note?: string | null; icon?: FieldIconKind }): ReactElement {
  const id = useId();
  return (
    <div className={`mb-3 ${state === 'ok' ? 'site-ok' : state === 'bad' ? 'site-bad' : state === 'blue' ? 'site-blue' : ''}`}>
      <label htmlFor={id} className="block text-[0.75rem] text-zinc-200 mb-1">{label}</label>
      {multiline
        ? <textarea id={id} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} className="site-input site-textarea block" />
        // (it. 523) type="email" would strip the spaces before React sees them, so "only spaces" could not be told
        : (() => {
          const input = <input id={id} type={type === 'email' ? 'text' : type} inputMode={type === 'email' ? 'email' : undefined} spellCheck={type === 'email' ? false : undefined} value={value} placeholder={placeholder} autoComplete={autoComplete} onChange={e => onChange(e.target.value)} className="site-input" />;
          return icon ? <div className="site-has-ic relative"><FieldIcon kind={icon} />{input}</div> : input;
        })()}
      {/* (it. 523) what is wrong with it, in red, as it is typed (room kept, so nothing jumps) */}
      {note !== undefined && <p aria-live="polite" className={`text-[0.75rem] text-[#ff3300] mt-1 min-h-4 transition-opacity duration-200 ${note ? 'opacity-100' : 'opacity-0'}`}>{note}</p>}
    </div>
  );
}

const Eye = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    {open ? <circle cx="12" cy="12" r="3" /> : <path d="M4 4l16 16" />}
  </svg>
);

export function PasswordField({ label, value, onChange, autoComplete = 'current-password', state, note, icon, placeholder }: { label: string; value: string; onChange: (v: string) => void; autoComplete?: string; state?: 'ok' | 'bad' | 'blue'; note?: string; icon?: FieldIconKind; placeholder?: string }): ReactElement {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className={`mb-3 ${state === 'ok' ? 'site-ok' : state === 'bad' ? 'site-bad' : state === 'blue' ? 'site-blue' : ''}`}>
      <label htmlFor={id} className="block text-[0.75rem] text-zinc-200 mb-1">{label}</label>
      <div className={`relative ${icon ? 'site-has-ic' : ''}`}>
        {icon && <FieldIcon kind={icon} />}
        {/* (a text field always: the browser's own dots can't be squares; ours are drawn under the see-through letters) */}
        <input id={id} type={show ? 'text' : 'password'} value={value} placeholder={placeholder} autoComplete={autoComplete} spellCheck={false} autoCapitalize="none"
          onChange={e => onChange(e.target.value)} className={`site-input ${show ? '' : 'site-pw-hidden'}`} />
        {!show && (
          <div aria-hidden="true" className="pointer-events-none absolute left-[calc(0.75rem+1.5px)] right-10 top-0 bottom-0 site-dots flex items-center overflow-hidden">
            {Array.from(value, (_, i) => <span key={i} className="site-dot" />)}
          </div>
        )}
        <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide the password' : 'Show the password'} aria-pressed={show}
          className="site-eye absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5">
          <Eye open={show} />
        </button>
      </div>
      <p aria-live="polite" className={`text-[0.75rem] text-red-400 mt-1 min-h-4 transition-opacity duration-200 ${note ? 'opacity-100' : 'opacity-0'}`}>{note}</p>
    </div>
  );
}

// (it. 1077, Julian) the app's own bevelled key (ui/keys.css `mxk`): Sign in, Create, Send in a calm teal, Cancel as in the app's windows
export function Btn({ children, icon, onClick, type = 'button', second = false, disabled = false, href }: { children: ReactNode; icon: KeyIconName; onClick?: () => void; type?: 'button' | 'submit'; second?: boolean; disabled?: boolean; href?: string }): ReactElement {
  const cls = `mxk site-btn ${second ? 'mxk-no' : 'mxk-ho'} flex-1`;
  if (href) return <Link href={href} className={cls}><KeyIcon n={icon} />{children}</Link>;
  return <button type={type} onClick={onClick} disabled={disabled} className={cls}><KeyIcon n={icon} />{children}</button>;
}

export const SiteLink = ({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }): ReactElement => (
  <Link href={href} className={`site-link text-[0.8rem] ${className}`}>{children}</Link>
);

// Working: over the card, a ring of colours turning (another inside it, the other way) and what is being done
// (it. 897, Julian: it flashed on phones just before the app) no backdrop blur: the page fading out under it (opacity)
// made Chrome drop the blur at once — a flash; the dark plate is a little denser instead
export const Working = ({ text }: { text: string }): ReactElement => (
  <div role="status" className="absolute inset-0 z-10 rounded-[inherit] bg-[#0a1014]/90 flex flex-col items-center justify-center gap-4 site-swap">
    <div className="relative grid place-items-center">
      <div className="site-ring" />
      <div className="site-ring site-ring-in absolute !w-8 !h-8 opacity-70" />
    </div>
    <p className="text-[0.9rem] text-cyan-200 site-pulse">{text}</p>
  </div>
);

export const Title = ({ children }: { children: ReactNode }): ReactElement => <h2 className="text-[1.15rem] font-bold text-zinc-100 mb-4">{children}</h2>;

// (it. 518) A page of its own: its big title in its tab's colour (`c`), a line under it
export const PageHead = ({ title, lede, c }: { title: string; lede: string; c: string }): ReactElement => (
  <header className="mb-8 md:mb-10 max-w-2xl" style={{ '--c': c } as CSSProperties}>
    <h1 className="site-page-title site-from-left font-black text-[2.4rem] sm:text-[3.2rem] leading-[1.02]">{title}</h1>
    <p className="site-from-right mt-3 text-[1rem] leading-relaxed text-zinc-400">{lede}</p>
  </header>
);
