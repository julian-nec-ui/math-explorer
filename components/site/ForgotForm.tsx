"use client";

// (it. 516, Julian) Forgot your username / password: an email, "Send email" → working → "check your email" (for now
// nothing is sent: lib/accounts)
import { useState, type FormEvent, type ReactElement } from 'react';
import { checkEmail, sendReminder } from '@/lib/accounts';
import { Btn, Field, SiteLink, Title, Working } from './fields';
import { useOutsideBack } from './useOutsideBack';
import { CardClose } from '@/components/site/CardClose';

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
      <Title>Check your email</Title>
      <p className="text-[0.9rem] text-zinc-400 mb-5">If an account uses {email.trim()}, we’ve sent {thing} there. (For now this is a preview: nothing is sent yet.)</p>
      <Btn href="/">Back to sign in</Btn>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate>
      <CardClose />
      <Title>Forgot your {what}?</Title>
      <p className="text-[0.85rem] text-zinc-400 mb-4">Enter the email of your account and we’ll send you {thing}.</p>
      <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" placeholder="Please enter your email here" note={check.message} />
      <div className="flex gap-3">
        <Btn second href="/">Cancel</Btn>
        <Btn type="submit" disabled={!check.ok || busy}>Send email</Btn>
      </div>
      <p className="mt-5 text-[0.8rem] text-zinc-400">Remembered it? <SiteLink href="/">Sign in</SiteLink></p>
      {busy && <Working text="Sending the email…" />}
    </form>
  );
}
