"use client";

// (it. 536, Julian) Log out, on every operation: no background of its own — a small red metallic plate with the
// "leave" icon and the words beside it; darker under the pointer, pressed down 2px. On a phone only the plate.
// It signs out, the app fades out, then the sign in page. Styles: .mx-logout in app/globals.css
// (it. 562, Julian) first "You are being logged out…" with the two turning rings (as in Sign in's Working) over the app
// for about a second; the app fades out under it; the sign in page comes in under it and only then does it fade away
// slowly — one smooth passage. Drawn straight into <body> (it stays while the page changes), removed at the end
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactElement } from 'react';
import { signedIn, signOut } from '@/lib/accounts';

const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
// (it. 562) the veil: dark, a little blurred behind, two rings of colours turning (the inner one the other way, as in
// Sign in's Working) and the words pulsing. Its own inline styles: the app's page doesn't load the start site's CSS
function loggingOut(): HTMLDivElement {
  const veil = document.createElement('div');
  veil.setAttribute('role', 'status');
  veil.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;background:rgba(10,16,20,0.85);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);opacity:0;pointer-events:auto';
  const ring = (size: string, extra: string) => {
    const r = document.createElement('div');
    r.style.cssText = `width:${size};height:${size};border-radius:50%;background:conic-gradient(from 0deg, transparent 0deg, #22d3ee 120deg, #a78bfa 220deg, #34d399 320deg, transparent 360deg);-webkit-mask:radial-gradient(circle, transparent 58%, #000 60%);mask:radial-gradient(circle, transparent 58%, #000 60%);filter:drop-shadow(0 0 8px rgba(34,211,238,0.6));${extra}`;
    return r;
  };
  const rings = document.createElement('div');
  rings.style.cssText = 'position:relative;display:grid;place-items:center';
  const outer = ring('3.4rem', ''), inner = ring('2rem', 'position:absolute;opacity:0.7');
  rings.append(outer, inner);
  const text = document.createElement('p');
  text.textContent = 'You are being logged out…';
  text.style.cssText = 'margin:0;font-size:0.9rem;color:#a5f3fc;font-family:inherit';
  // (it. 578, Julian) a testing app: the accounts made here live only in this browser — said once, calmly, under it
  const note = document.createElement('p');
  note.textContent = 'This is a test application, so you may lose your credentials. You can create a new account at any time, with any name you like — we don’t store your details: they stay only in this browser.';
  note.style.cssText = 'margin:0.25rem 1.5rem 0;max-width:26rem;text-align:center;font-size:0.8rem;line-height:1.45;color:#d4d4d8;font-family:inherit;opacity:0';
  veil.append(rings, text, note);
  note.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 250, easing: 'ease-out', fill: 'forwards' });
  document.body.append(veil);
  outer.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 1000, iterations: Infinity });
  inner.animate([{ rotate: '360deg' }, { rotate: '0deg' }], { duration: 1600, iterations: Infinity });
  text.animate([{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 1400, easing: 'ease-in-out', iterations: Infinity });
  return veil;
}

export function LogoutButton(): ReactElement {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => { setUser(signedIn()); router.prefetch('/'); }, [router]);
  const [busy, setBusy] = useState(false);
  const out = async () => {
    if (busy) return;
    setBusy(true);
    signOut();
    const veil = loggingOut();
    const ease = 'cubic-bezier(0.5, 0, 0.25, 1)';
    await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    // (it. 578) longer, so the note can be read (Julian: 2.3 s)
    await wait(2300);
    // the app fades out under it, the veil darkens to the page's own dark
    const app = document.querySelector<HTMLElement>('.explorer-in');
    app?.animate([{ opacity: 1, filter: 'none' }, { opacity: 0, filter: 'blur(4px)' }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
    await veil.animate([{ backgroundColor: 'rgba(10, 16, 20, 0.85)' }, { backgroundColor: 'rgba(10, 16, 20, 1)' }], { duration: 500, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    router.push('/');
    // the sign in page is there (or 3 s passed): its own entrance plays while the veil fades away slowly
    for (let t = 0; t < 3000 && !document.querySelector('.site-card'); t += 50) await wait(50);
    await wait(150);
    await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    veil.remove();
  };
  const label = user ? `Log out (signed in as ${user})` : 'Log out';
  return (
    <button type="button" onClick={() => void out()} aria-label={label} title={label} className="mx-logout group">
      <span aria-hidden="true" className="mx-logout-plate">
        {/* (it. 539, Julian) turned 90° clockwise — the arrow points up — and bolder; (it. 540) bolder still */}
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="rotate-90">
          <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M9 8l-4 4 4 4" /><path d="M5 12h11" />
        </svg>
      </span>
      <span data-logout-label className="mx-word-wide">Log out</span>
    </button>
  );
}
