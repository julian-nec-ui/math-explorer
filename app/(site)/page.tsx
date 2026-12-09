"use client";

// (it. 516, Julian) Sign in: username or email, password (its eye), Sign in → working → the app (/explorer)
// (it. 518, Julian) no red here: the fields in a metallic blue; Sign in greyed until both are filled in, with
// "Enter your username and password" under it; a wrong pair: a quiet line under the button
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { signIn } from '@/lib/accounts';
import { Btn, Field, PasswordField, SiteLink, Title, Working } from '@/components/site/fields';

export default function SignInPage() {
  const router = useRouter();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const ready = id.trim().length > 0 && pw.length > 0;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    setWrong(false);
    setBusy('Signing you in…');
    const [user] = await Promise.all([signIn(id, pw), new Promise(r => setTimeout(r, 1400))]);
    if (!user) { setBusy(null); setWrong(true); return; }
    setBusy(`Welcome, ${user}!`);
    window.setTimeout(() => router.push('/explorer'), 700);
  };
  return (
    <form onSubmit={submit} noValidate>
      <Title>Sign in</Title>
      <Field label="Username or email" value={id} onChange={v => { setId(v); setWrong(false); }} autoComplete="username" state="blue" />
      <PasswordField label="Password" value={pw} onChange={v => { setPw(v); setWrong(false); }} state="blue" />
      <Btn type="submit" disabled={!ready || !!busy}>Sign in</Btn>
      <p aria-live="polite" className={`mt-2 min-h-5 text-[0.8rem] text-center transition-colors ${wrong ? 'text-sky-300' : 'text-zinc-500'}`}>
        {wrong ? 'That username and password don’t match an account. Try again.' : ready ? '' : 'Enter your username and password'}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <p className="text-[0.8rem] text-zinc-400">Don’t have an account? <SiteLink href="/signup">Click here</SiteLink></p>
        <SiteLink href="/forgot-username">Forgot your username?</SiteLink>
        <SiteLink href="/forgot-password">Forgot your password?</SiteLink>
        <SiteLink href="/privacy">Privacy note</SiteLink>
      </div>
      {busy && <Working text={busy} />}
    </form>
  );
}
