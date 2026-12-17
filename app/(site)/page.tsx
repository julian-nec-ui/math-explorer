"use client";

// (it. 516, Julian) Sign in: username or email, password (its eye), Sign in → working → the app (/explorer)
// (it. 518, Julian) no red here: the fields in a metallic blue; Sign in greyed until both are filled in, with
// "Enter your username and password" under it; a wrong pair: a quiet line under the button
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { lastUser, lockedFor, noteSignIn, signIn } from '@/lib/accounts';
import { Btn, Field, PasswordField, SiteLink, Title, Working } from '@/components/site/fields';
import { LinkIcon } from '@/components/site/LinkIcon';

export default function SignInPage() {
  const router = useRouter();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  // (it. 547) after 5 wrong tries in a row: 30 s to wait, counted down under the button
  const [wait, setWait] = useState(0);
  // (it. 579, Julian) the last username used in this browser, if that account is still here (after the first render:
  // the server has no localStorage). The browser's password manager fills the password, if it was saved there
  useEffect(() => { const u = lastUser(); if (u) setId(v => v || u); }, []);
  useEffect(() => {
    setWait(lockedFor());
    const t = window.setInterval(() => setWait(lockedFor()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const ready = id.trim().length > 0 && pw.length > 0;
  // (it. 522) the app is fetched beforehand, so the way into it is smooth
  useEffect(() => { router.prefetch('/roadmap'); }, [router]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || busy || lockedFor() > 0) return;
    setWrong(false);
    setBusy('Signing you in…');
    const [user] = await Promise.all([signIn(id, pw), new Promise(r => setTimeout(r, 1400))]);
    noteSignIn(!!user);
    if (!user) { setBusy(null); setWrong(true); setWait(lockedFor()); return; }
    // (it. 544, Julian) no "Welcome" and no wait here any more: the start page fades out at once and the app greets
    // instead (components/explorer/WelcomeGlide.tsx — the flag below)
    try { sessionStorage.setItem('mx-welcome', user); } catch { /* (storage off: no greeting) */ }
    // (it. 664) a new sign in starts on the whole roadmap: no grade from before
    try { sessionStorage.removeItem('mx-grade'); sessionStorage.removeItem('mx-grade-op'); sessionStorage.removeItem('mx-topic'); } catch { /* (no storage) */ }
    const page = document.querySelector<HTMLElement>('.site-bg');
    // (it. 897, Julian: a flash on phones) only its opacity: a filter (blur) over the whole page with the emblem's mask and
    // glow inside made Chrome on Android redraw the layers — one frame of the emblem over the card (see Repere R1)
    if (page) { page.style.transition = 'opacity 0.6s ease'; page.style.opacity = '0'; }
    await new Promise(r => setTimeout(r, 600));
    // (it. 662, Julian) to the Grades Roadmap first: a school, a grade, a topic — then the app
    router.push('/roadmap');
  };
  return (
    <form onSubmit={submit} noValidate>
      <Title>Sign in</Title>
      <Field label="Username or email" value={id} onChange={v => { setId(v); setWrong(false); }} autoComplete="username" state="blue" icon="user" placeholder="Enter your username …" />
      <PasswordField label="Password" value={pw} onChange={v => { setPw(v); setWrong(false); }} state="blue" icon="key" placeholder="Enter your password …" />
      <Btn type="submit" disabled={!ready || !!busy || wait > 0}>Sign in</Btn>
      {/* (it. 521, Julian) a wrong pair: in the Contact us tab's red-orange (#ff3300) */}
      <p aria-live="polite" className={`mt-2 min-h-5 text-[0.8rem] text-center transition-colors ${wrong || wait > 0 ? 'text-[#ff3300]' : 'text-zinc-400'}`}>
        {wait > 0 ? `Too many tries. Please wait ${wait} s and try again.` : wrong ? 'Invalid username or password. Please try again.' : ready ? '' : 'Enter your username and password'}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {/* (it. 614, Julian) as big as the links under it (0.9rem), a little room before the "?" and after it */}
        <p className="text-[0.9rem] text-zinc-400">Don’t have an account<span className="ml-[0.22em]">?</span> <SiteLink href="/signup" className="ml-[0.4em] text-[0.9rem]!">Click here</SiteLink></p>
        <SiteLink href="/forgot-username"><LinkIcon kind="user" />Forgot your username?</SiteLink>
        <SiteLink href="/forgot-password"><LinkIcon kind="key" />Forgot your password?</SiteLink>
        <SiteLink href="/privacy"><LinkIcon kind="shield" />Privacy note</SiteLink>
      </div>
      {busy && <Working text={busy} />}
    </form>
  );
}
