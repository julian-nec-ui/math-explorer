"use client";

// (it. 518, Julian) Contact us — a page of its own, in the tab's orange (Fractions'): made-up details, and a message
// form that only pretends to send for now
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Btn, Field, PageHead, Working } from '@/components/site/fields';
import { checkEmail } from '@/lib/accounts';
import { CardClose } from '@/components/site/CardClose';

// (it. 684, Julian) the tab's new light azure (was Fractions' orange #ff3300)
const C = '#66b2ff';
// (it. 628, Julian) after Send message the card's highlight a discreet metallic green (success), not the page's red-orange
const SENT_C = '#6fa58a';
const icon = (d: ReactNode) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const DETAILS: { k: string; v: string; i: ReactNode }[] = [
  { k: 'Customer service', v: 'Math Explorer Support', i: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>) },
  { k: 'Email', v: 'help@mathexplorer.com', i: icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>) },
  { k: 'Phone', v: '+1 (555) 014-2718', i: icon(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />) },
  { k: 'Hours', v: 'Monday to Friday, 9:00–17:00', i: icon(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>) },
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const mail = checkEmail(email);
  const ready = name.trim() && mail.ok && msg.trim();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    await new Promise(r => setTimeout(r, 1600));
    setBusy(false);
    setSent(true);
  };
  // (it. 560, Julian) the thank-you closes — its red ✕, or a click outside the card: it slides away to the right, then
  // the form comes back for another message — (it. 562, Julian) empty: name, email and message cleared
  const [closing, setClosing] = useState(false);
  const [again, setAgain] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeSent = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = setTimeout(() => { setSent(false); setClosing(false); setName(''); setEmail(''); setMsg(''); setAgain(true); }, 600);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  useEffect(() => {
    if (!sent || closing) return;
    const out = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || t.closest('.site-card, header, nav, a, button, [data-site-keep]')) return;
      closeSent();
    };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  });
  return (
    <div style={{ '--c': C } as CSSProperties}>
      <PageHead c={C} title="Contact us" lede="A question, an idea, something that didn’t work? Write to us — we read every message." />
      <div className="grid gap-6 lg:grid-cols-2">
        {/* (it. 758, Julian) two equal columns (was 1fr : 1.2fr — the form too wide) */}
        {/* (it. 584, Julian — variant B) two columns (lg+: desktop, tablet sideways): the 4 tiles share the form's height
            (rows 1fr, stretched: they end level with "Send us a message"), with a bigger icon and text to fill them */}
        <ul className="grid gap-3 content-start lg:content-stretch lg:auto-rows-fr">
          {DETAILS.map((d, n) => (
            <li key={d.k} className="site-tile rounded-2xl p-4 lg:px-5 flex items-center gap-4 lg:gap-5" style={{ animationDelay: `${0.15 + n * 0.08}s` }}>
              <span className="site-icon site-icon-gloss shrink-0 lg:!w-[3.25rem] lg:!h-[3.25rem] lg:[&>svg]:w-[25px] lg:[&>svg]:h-[25px]">{d.i}</span>
              <div>
                <p className="text-[0.72rem] lg:text-[0.78rem] uppercase tracking-wider text-zinc-500">{d.k}</p>
                <p className="site-contact-val font-semibold lg:text-[1.12rem]">{d.v}</p>
              </div>
            </li>
          ))}
        </ul>
        <form onSubmit={submit} noValidate className="site-card site-form-tile site-grow relative rounded-2xl p-5 sm:p-6" style={{ '--site-accent': C, '--c': sent ? SENT_C : C } as CSSProperties}>
          {sent ? (
            <div className={`relative text-center py-8 ${closing ? 'site-sent-out' : 'site-swap'}`}>
              <CardClose onClick={closeSent} />
              {/* (it. 562, Julian) a darker circle (the orange rim and glow kept); the ✓ a solid metallic green, a little faded,
                  with a hint of 3D: a soft shadow under it and a faint light along the top of the V */}
              <div className="mx-auto mb-4 grid place-items-center w-14 h-14 rounded-full bg-[#0a1210] border border-orange-400/50 shadow-[0_0_18px_rgba(251,146,60,0.4),inset_0_2px_6px_rgba(0,0,0,0.6)]">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="drop-shadow-[0_1.5px_0_rgba(0,0,0,0.55)]">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#34a85f" strokeWidth="3.2" />
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#c6f6d5" strokeWidth="0.9" opacity="0.35" transform="translate(-0.35 -0.75)" />
                </svg>
              </div>
              <p className="font-bold text-[1.1rem]">Thank you, {name.trim()}!</p>
              <p className="mt-1 text-[0.9rem] text-zinc-400">We’ll answer at {email.trim()}. (For now this is a preview: nothing is sent yet.)</p>
            </div>
          ) : (
            <div className={again ? 'site-swap' : undefined}>
              <p className="font-bold text-[1.1rem] mb-4">Send us a message</p>
              <Field label="Your name" value={name} onChange={setName} autoComplete="name" />
              <Field label="Your email" type="email" value={email} onChange={setEmail} autoComplete="email" placeholder="Please enter your email here" note={mail.message} />
              <Field label="Message" value={msg} onChange={setMsg} multiline />
              <Btn icon="send" type="submit" disabled={!ready || busy}>Send message</Btn>
            </div>
          )}
          {busy && <Working text="Sending your message…" />}
        </form>
      </div>
    </div>
  );
}
