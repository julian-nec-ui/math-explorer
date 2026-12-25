"use client";

// (it. 516, Julian) Sign in: username or email, password (its eye), Sign in → working → the app (/explorer)
// (it. 518, Julian) no red here: the fields in a metallic blue; Sign in greyed until both are filled in, with
// "Enter your username and password" under it; a wrong pair: a quiet line under the button
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { lastUser, lockedFor, noteSignIn, signIn } from '@/lib/accounts';
import { Btn, Field, PasswordField, SiteLink, Title, Working } from '@/components/site/fields';
import { LinkIcon } from '@/components/site/LinkIcon';
import { openGate } from '@/components/site/signInGate';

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
  const going = useRef(false);
  const [gated, setGated] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!ready || busy || going.current || lockedFor() > 0) return;
    going.current = true;
    setWrong(false);
    // (it. 1080, Julian) the arrow draws back while the words are checked; right: through the gate (signInGate.ts), then "Signing you
    // in…"; wrong: it springs home and the line under the key says so
    const [user, gate] = await Promise.all([
      new Promise(r => setTimeout(r, 60)).then(() => signIn(id, pw)), // (the arrow sets off first: without Web Crypto the check holds the page)
      openGate(form.querySelector<HTMLElement>('.site-btn-big')),
    ]);
    noteSignIn(!!user);
    if (!user) { await gate?.home(); going.current = false; setWrong(true); setWait(lockedFor()); return; }
    await gate?.through();
    // (it. 1082, Julian) the key's light becomes the ring of "Signing you in…"
    flushSync(() => { setGated(!!gate); setBusy('Signing you in…'); });
    void gate?.ring(form.querySelector<HTMLElement>('[role="status"]'));
    await new Promise(r => setTimeout(r, 1400));
    // (it. 544, Julian) no "Welcome" and no wait here any more: the start page fades out at once and the app greets
    // instead (components/explorer/WelcomeGlide.tsx — the flag below)
    try { sessionStorage.setItem('mx-welcome', user); } catch { /* (storage off: no greeting) */ }
    // (it. 664) a new sign in starts on the whole roadmap: no grade from before
    try { sessionStorage.removeItem('mx-grade'); sessionStorage.removeItem('mx-grade-op'); sessionStorage.removeItem('mx-topic'); } catch { /* (no storage) */ }
    // (it. 898, Julian: still a flicker on a phone held upright, between "Signing you in…" and the Roadmap) the page is not
    // faded itself any more (fading the page with the emblem's heavy layers inside made Chrome on Android redraw them, and
    // the change of page showed a frame in between): a dark veil over everything comes in, stays across the change of
    // page (it lives in <body>, as Log out's), and leaves only once the Roadmap is there — nothing in between is seen
    const veil = document.createElement('div');
    veil.setAttribute('aria-hidden', 'true');
    veil.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0b0e13;opacity:0;pointer-events:none';
    document.body.append(veil);
    await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 550, easing: 'ease', fill: 'forwards' }).finished.catch(() => {});
    // (it. 662, Julian) to the Grades Roadmap first: a school, a grade, a topic — then the app
    router.push('/roadmap');
    for (let t = 0; t < 3000 && !document.querySelector('.rm'); t += 50) await new Promise(r => setTimeout(r, 50));
    await new Promise(r => setTimeout(r, 120));
    await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease', fill: 'forwards' }).finished.catch(() => {});
    veil.remove();
  };
  return (
    <form onSubmit={submit} noValidate className="relative">
      <Title>Sign in</Title>
      <Field label="Username or email" value={id} onChange={v => { setId(v); setWrong(false); }} autoComplete="username" state="blue" icon="user" placeholder="Enter your username …" />
      {/* (it. 1079, Julian) the password, its words and its field together, 1px lower; nothing else moves */}
      <div className="relative top-px"><PasswordField label="Password" value={pw} onChange={v => { setPw(v); setWrong(false); }} state="blue" icon="key" placeholder="Enter your password …" /></div>
      <Btn big icon="gate" type="submit" disabled={!ready || !!busy || wait > 0}><span data-gate-word>Sign in</span></Btn>
      {/* (it. 521, Julian) a wrong pair: in the Contact us tab's red-orange (#ff3300) */}
      <p aria-live="polite" className={`mt-3.5 min-h-5 text-[0.85rem] md:text-[0.98rem] md:font-medium text-center transition-colors ${wrong || wait > 0 ? 'text-[#ff3300]' : 'text-zinc-400'}`}>
        {wait > 0 ? `Too many tries. Please wait ${wait} s and try again.` : wrong ? 'Invalid username or password. Please try again.' : ready ? '' : 'Enter your username and password'}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {/* (it. 614, Julian) as big as the links under it (0.9rem; it. 1079: all four 1px bigger), a little room before the "?" and after it */}
        <p className="text-[calc(0.9rem+1px)] text-zinc-400">Don’t have an account<span className="ml-[0.22em]">?</span> <SiteLink href="/signup" className="ml-[0.4em] text-[calc(0.9rem+1px)]!">Click here</SiteLink></p>
        <SiteLink href="/forgot-username"><LinkIcon kind="user" />Forgot your username?</SiteLink>
        <SiteLink href="/forgot-password"><LinkIcon kind="key" />Forgot your password?</SiteLink>
        <SiteLink href="/privacy"><LinkIcon kind="shield" />Privacy note</SiteLink>
      </div>
      {busy && <Working text={busy} gate={gated} />}
    </form>
  );
}
