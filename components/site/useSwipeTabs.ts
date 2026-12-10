"use client";

// (it. 577, Julian) On a touch screen (phone, tablet — upright or sideways), while not signed in: a swipe goes to the
// next / previous tab, round and round — right to left: the next one (… Contact → Home), left to right: the one
// before (Home → Contact). The page changes exactly as when its tab is tapped (same transitions). Only clear sideways
// swipes count (≥ 60px, 1.5 × more sideways than up / down, under ~0.9 s), not from the screen's edges (the browser's
// own back gesture there) and not in a text field
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { signedIn } from '@/lib/accounts';
import { SITE_TABS, tabOf } from './SiteTabs';

const MIN_DX = 60;
const EDGE = 20;
const MAX_MS = 900;

export function useSwipeTabs(): void {
  const router = useRouter();
  const path = usePathname() ?? '/';
  useEffect(() => {
    let start: { x: number; y: number; t: number } | null = null;
    const down = (e: TouchEvent) => {
      start = null;
      if (e.touches.length !== 1) return;
      const el = e.target as Element | null;
      if (el?.closest('input, textarea, select, [contenteditable="true"], [data-no-swipe]')) return;
      const t = e.touches[0];
      if (t.clientX < EDGE || t.clientX > window.innerWidth - EDGE) return;
      start = { x: t.clientX, y: t.clientY, t: performance.now() };
    };
    const up = (e: TouchEvent) => {
      const s = start;
      start = null;
      if (!s || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - s.x, dy = t.clientY - s.y;
      if (Math.abs(dx) < MIN_DX || Math.abs(dx) < 1.5 * Math.abs(dy) || performance.now() - s.t > MAX_MS) return;
      if (signedIn()) return;
      const n = SITE_TABS.length, i = tabOf(path);
      router.push(SITE_TABS[dx < 0 ? (i + 1) % n : (i + n - 1) % n].href);
    };
    const cancel = () => { start = null; };
    document.addEventListener('touchstart', down, { passive: true });
    document.addEventListener('touchend', up, { passive: true });
    document.addEventListener('touchcancel', cancel, { passive: true });
    return () => {
      document.removeEventListener('touchstart', down);
      document.removeEventListener('touchend', up);
      document.removeEventListener('touchcancel', cancel);
    };
  }, [router, path]);
}
