"use client";

// (it. 536, Julian) Log out, on every operation: no background of its own — a small red metallic plate with the
// "leave" icon and the words beside it; darker under the pointer, pressed down 2px. On a phone only the plate.
// It signs out, the app fades out, then the sign in page. Styles: .mx-logout in app/globals.css
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactElement } from 'react';
import { signedIn, signOut } from '@/lib/accounts';

export function LogoutButton(): ReactElement {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => { setUser(signedIn()); router.prefetch('/'); }, [router]);
  const out = () => {
    signOut();
    const app = document.querySelector<HTMLElement>('.explorer-in');
    const go = () => router.push('/');
    if (!app) { go(); return; }
    app.animate([{ opacity: 1, filter: 'none' }, { opacity: 0, filter: 'blur(4px)' }], { duration: 500, easing: 'ease-in', fill: 'forwards' }).finished.then(go, go);
  };
  const label = user ? `Log out (signed in as ${user})` : 'Log out';
  return (
    <button type="button" onClick={out} aria-label={label} title={label} className="mx-logout group">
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
