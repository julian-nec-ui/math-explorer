"use client";

// (it. 516, Julian) Forgot your username / password: an email, "Send email" → working → the end card (nothing is sent:
// lib/accounts; it. 580: both cards say "Under construction")
import { useState, type FormEvent, type ReactElement } from 'react';
import { checkEmail, sendReminder } from '@/lib/accounts';
import { Btn, Field, SiteLink, Title, Working } from './fields';
import { useOutsideBack } from './useOutsideBack';
import { CardClose } from '@/components/site/CardClose';

// (it. 580, Julian) not available yet: said plainly, in amber, under the title (the flow itself stays as it is)
function UnderConstruction({ children }: { children: string }): ReactElement {
  return (
    <p role="note" className="mb-4 rounded-lg border border-amber-400/45 bg-amber-400/10 px-3 py-2 text-left text-[0.8rem] leading-snug text-amber-100">
      <span className="font-semibold text-amber-300">Under construction</span> — {children}
    </p>
  );
}

export function ForgotForm({ what }: { what: 'username' | 'password' }): ReactElement {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  useOutsideBack(busy); // (it. 537) a click outside: back to Sign in
  // (it. 523, Julian) Send email only with a valid email; what is wrong shown in red as it is typed
  const check = checkEmail(email);
  const thing = what === 'password' ? 'a link to choose a new password' : 'your username';
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!check.ok || busy) return;
    setBusy(true);
    await sendReminder(email, what);
    setBusy(false);
    setSent(true);
  };
  if (sent) return (
    <div className="text-center py-4">
      <div className="mx-auto mb-4 grid place-items-center w-14 h-14 rounded-full bg-cyan-500/15 border border-cyan-400/50 shadow-[0_0_18px_rgba(34,211,238,0.4)] text-cyan-200 text-2xl">✉</div>
      <CardClose />
      <Title>Not available yet</Title>
      <UnderConstruction>{`no email was sent to ${email.trim()}. If you can’t sign in, you can create a new account at any time.`}</UnderConstruction>
      <Btn icon="back" href="/">Back to sign in</Btn>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate>
      <CardClose />
      <Title>Forgot your {what}?</Title>
      <UnderConstruction>this isn’t available yet: no email will be sent.</UnderConstruction>
      <p className="text-[0.85rem] text-zinc-400 mb-4">Enter the email of your account and we’ll send you {thing}.</p>
      <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" placeholder="Please enter your email here" note={check.message} />
      <div className="flex gap-3">
        <Btn icon="close" second href="/">Cancel</Btn>
        <Btn icon="send" type="submit" disabled={!check.ok || busy}>Send email</Btn>
      </div>
      <p className="mt-5 text-[0.8rem] text-zinc-400">Remembered it? <SiteLink href="/">Sign in</SiteLink></p>
      {busy && <Working text="Sending the email…" />}
    </form>
  );
}
