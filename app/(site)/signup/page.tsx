"use client";

// (it. 516, Julian) Create an account: username, email, password twice — the two framed in metallic green when they
// match, in red with "Passwords don't match" under them when they don't. (it. 578) The account is kept in this
// browser (see lib/accounts)
import { useState, type FormEvent } from 'react';
import { useOutsideBack } from '@/components/site/useOutsideBack';
import { checkEmail, signUp } from '@/lib/accounts';
import { Btn, Field, PasswordField, SiteLink, Title, Working } from '@/components/site/fields';
import { CardClose } from '@/components/site/CardClose';

export default function SignUpPage() {
  const [user, setUser] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  useOutsideBack(!!busy); // (it. 537) a click outside: back to Sign in
  const match = pw.length > 0 && pw === pw2;
  const mismatch = pw2.length > 0 && !match;
  const pwState = match ? 'ok' : mismatch ? 'bad' : undefined;
  // (it. 523, Julian) Create only when everything is filled in right: a username, a valid email, the two passwords
  // the same; till then the button stays greyed
  const mail = checkEmail(email);
  const ready = user.trim().length > 0 && mail.ok && match;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    setError('');
    setBusy('Creating your account…');
    const r = await signUp(user, email, pw);
    setBusy(null);
    if (!r.ok) { setError(r.error); return; }
    setDone(true);
  };
  if (done) return (
    <div className="text-center py-4">
      <div className="mx-auto mb-4 grid place-items-center w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/50 shadow-[0_0_18px_rgba(52,211,153,0.4)] text-emerald-300 text-2xl">✓</div>
      <CardClose />
      <Title>Your account is ready</Title>
      <p className="text-[0.9rem] text-zinc-300 mb-2">Welcome, {user.trim()}! You can sign in now.</p>
      {/* (it. 578, Julian) a testing app: the account lives only in this browser */}
      <p className="text-[0.8rem] text-zinc-400 mb-5">Remember: this is a test application. You may lose your credentials. You can create a new account at any time, with any name you like. We don’t store your credentials: they’re saved only in this browser, on this device.</p>
      <Btn big icon="gate" href="/">Sign in</Btn>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate>
      <CardClose />
      <Title>Create an account</Title>
      <Field label="Username" value={user} onChange={v => { setUser(v); setError(''); }} autoComplete="username" icon="user" />
      <Field label="Email" type="email" value={email} onChange={v => { setEmail(v); setError(''); }} autoComplete="email" placeholder="Please enter your email here" note={mail.message} />
      <PasswordField label="Password" value={pw} onChange={v => { setPw(v); setError(''); }} autoComplete="new-password" state={pwState} icon="key" />
      <PasswordField label="Retype password" value={pw2} onChange={v => { setPw2(v); setError(''); }} autoComplete="new-password" state={pwState} icon="key"
        note={mismatch ? 'Passwords don’t match' : error} />
      <div className="flex gap-3">
        <Btn icon="close" second href="/">Cancel</Btn>
        <Btn icon="user" type="submit" disabled={!ready || !!busy}>Create</Btn>
      </div>
      {/* (it. 578, Julian) warned before the account is made: a test app, nothing kept on a server */}
      {/* (it. 586, Julian) the same wording as the logout window */}
      <p className="mt-4 text-[0.8rem] leading-snug text-zinc-400">This is a test application. You may lose your credentials. You can create a new account at any time, with any name you like. We don’t store your credentials: they’re saved only in this browser, on this device.</p>
      <p className="mt-3 text-[0.8rem] text-zinc-400">Already have an account? <SiteLink href="/">Sign in</SiteLink></p>
      {busy && <Working text={busy} />}
    </form>
  );
}
