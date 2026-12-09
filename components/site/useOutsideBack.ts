"use client";

// (it. 537, Julian) The windows that open from Sign in (Sign up, Forgot your username / password, Privacy note): a
// click outside the card goes back to Sign in. Not while `paused` (something is being sent); the tabs, links, buttons
// and the grade chips with their panel are left alone
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useOutsideBack(paused = false): void {
  const router = useRouter();
  useEffect(() => {
    if (paused) return;
    const out = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || t.closest('.site-card, header, nav, a, button, [data-site-keep]')) return;
      router.push('/');
    };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, [router, paused]);
}
