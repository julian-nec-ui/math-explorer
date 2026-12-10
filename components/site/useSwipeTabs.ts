"use client";

// (it. 577, Julian) On a touch screen (phone, tablet — upright or sideways), on the start site’s pages: a swipe goes to the
// next / previous tab, round and round — right to left: the next one (… Contact → Home), left to right: the one
// before (Home → Contact). The page changes exactly as when its tab is tapped (same transitions). Only clear sideways
// swipes count (≥ 60px, 1.5 × more sideways than up / down, under ~0.9 s), not from the screen's edges (the browser's
// own back gesture there) and not in a text field
// (it. 581, Julian: it did nothing on his phone, on GitHub Pages) 1) no "signed in" check any more — this hook lives
// only on the start site's pages, and a session kept from an earlier sign in silently turned the swipe off there;
// 2) a real phone's browser may take the gesture over (it sends touchcancel, not touchend): the last touchmove is
// remembered and judged the same way, so the swipe still counts
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SITE_TABS, tabOf } from './SiteTabs';

const MIN_DX = 60;
const EDGE = 20;
const MAX_MS = 900;

export function useSwipeTabs(): void {
  const router = useRouter();
  const path = usePathname() ?? '/';
  useEffect(() => {
    let start: { x: number; y: number; t: number } | null = null;
    let last: { x: number; y: number } | null = null;
    const judge = (x: number, y: number) => {
      const s = start;
      start = null; last = null;
      if (!s) return;
      const dx = x - s.x, dy = y - s.y;
      if (Math.abs(dx) < MIN_DX || Math.abs(dx) < 1.5 * Math.abs(dy) || performance.now() - s.t > MAX_MS) return;
      const n = SITE_TABS.length, i = tabOf(path);
      router.push(SITE_TABS[dx < 0 ? (i + 1) % n : (i + n - 1) % n].href);
    };
    const down = (e: TouchEvent) => {
      start = null;
      if (e.touches.length !== 1) return;
      const el = e.target as Element | null;
      if (el?.closest('input, textarea, select, [contenteditable="true"], [data-no-swipe]')) return;
      const t = e.touches[0];
      if (t.clientX < EDGE || t.clientX > window.innerWidth - EDGE) return;
      start = { x: t.clientX, y: t.clientY, t: performance.now() };
      last = { x: t.clientX, y: t.clientY };
    };
    const move = (e: TouchEvent) => {
      if (!start || e.touches.length !== 1) { start = null; last = null; return; } // a second finger: not a swipe
      last = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const up = (e: TouchEvent) => {
      if (e.changedTouches.length !== 1) { start = null; last = null; return; }
      judge(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    };
    const cancel = () => { if (last) judge(last.x, last.y); else start = null; };
    document.addEventListener('touchstart', down, { passive: true });
    document.addEventListener('touchmove', move, { passive: true });
    document.addEventListener('touchend', up, { passive: true });
    document.addEventListener('touchcancel', cancel, { passive: true });
    return () => {
      document.removeEventListener('touchstart', down);
      document.removeEventListener('touchmove', move);
      document.removeEventListener('touchend', up);
      document.removeEventListener('touchcancel', cancel);
    };
  }, [router, path]);
}
