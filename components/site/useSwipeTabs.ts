"use client";

// (it. 577, Julian) On a touch screen (phone, tablet — upright or sideways), on the start site's pages: a swipe goes to
// the next / previous tab, round and round — right to left: the next one (… Contact → Home), left to right: the one
// before (Home → Contact). The page changes exactly as when its tab is tapped (same transitions). Not in a text field.
// (it. 581) No "signed in" check (a kept session turned it off); a touchcancel (the browser took the gesture over) is
// judged from the last touchmove.
// (it. 582, Julian: "too hard — I have to swipe from one end to the other"; "never go back to a page that isn't ours")
// - more sensitive: 30px and a bit slanted (|dx| ≥ 1.2 × |dy|) within 1 s — or longer when it's a quarter of the
//   screen — or a quick flick (20px at ≥ 0.4 px/ms);
// - the screen's edges are ours too: a swipe that starts there changes the tab as well, and its touchstart is
//   cancelled (unless it is on a link / button / field), so the browser's own back / forward swipe doesn't take the
//   page out of the site (works in Chrome / Android; iPhone Safari may still keep its own edge gesture). The
//   overscroll back / forward is off on these pages (site.css: html:has(.site-bg));
// - every tab's page is fetched beforehand, so the next one shows at once.
// (it. 583, Julian: the fields fill half the card, a swipe there did nothing) a swipe over a text field counts too —
// unless that field is the one being typed in (focused: the keyboard is up; the swipe is then the field's own — the
// cursor, a selection, a long text scrolling). A tap still opens the field; edges never cancel a touch on a field.
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SITE_TABS, tabOf } from './SiteTabs';

const MIN_DX = 30;      // px
const FLICK_DX = 20;    // px, a quick flick
const FLICK_V = 0.4;    // px per ms
const SLANT = 1.2;      // |dx| ≥ SLANT × |dy|
const MAX_MS = 1000;    // longer only if the swipe is a quarter of the screen
const EDGE = 24;        // px from the left / right edge: the browser's back / forward gesture zone
const LEAVE_MS = 320;   // (it. 605) the page we leave fades out in this time, then the next comes in

export function useSwipeTabs(): void {
  const router = useRouter();
  const path = usePathname() ?? '/';
  useEffect(() => { SITE_TABS.forEach(t => router.prefetch(t.href)); }, [router]);
  useEffect(() => {
    let start: { x: number; y: number; t: number } | null = null;
    let last: { x: number; y: number } | null = null;
    const judge = (x: number, y: number) => {
      const s = start;
      start = null; last = null;
      if (!s) return;
      const dx = x - s.x, dy = y - s.y, ax = Math.abs(dx), ms = performance.now() - s.t;
      if (ax < SLANT * Math.abs(dy)) return;
      const swipe = ax >= MIN_DX && (ms <= MAX_MS || ax >= window.innerWidth / 4);
      const flick = ax >= FLICK_DX && ax / Math.max(ms, 1) >= FLICK_V;
      if (!swipe && !flick) return;
      const n = SITE_TABS.length, i = tabOf(path);
      void leave(SITE_TABS[dx < 0 ? (i + 1) % n : (i + n - 1) % n].href, dx < 0 ? -1 : 1);
    };
    // (it. 605, Julian: the page went at once, only the new one was animated) the page we leave fades out first, a little
    // towards where the finger went (LEAVE_MS); then the next page comes in as before. Its animation is taken off only
    // once the new page is there (the frame, <main>, may be the same element)
    let leaving = false;
    const leave = async (href: string, dir: number) => {
      if (leaving) return;
      leaving = true;
      const main = document.querySelector<HTMLElement>('[data-site-main]');
      const a = main?.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `${dir * 1.5}rem 0` }], { duration: LEAVE_MS, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
      await a?.finished.catch(() => {});
      const before = location.pathname; // (on GitHub Pages the address has the repo's name in front: compared as it is)
      router.push(href);
      for (let t = 0; t < 2000 && location.pathname === before; t += 16) await new Promise(r => requestAnimationFrame(r));
      // (one more frame: the new page's own entrance has started, from transparent)
      await new Promise(r => requestAnimationFrame(r));
      a?.cancel();
      leaving = false;
    };
    const down = (e: TouchEvent) => {
      start = null; last = null;
      if (e.touches.length !== 1) return;
      const el = e.target as Element | null;
      if (el?.closest('[data-no-swipe]')) return;
      const field = el?.closest('input, textarea, select, [contenteditable="true"]');
      if (field && field === document.activeElement) return; // typing in it: the swipe is the field's
      const t = e.touches[0];
      // the edges: keep the browser's back / forward swipe out (a tap on a link or button there still works)
      if ((t.clientX < EDGE || t.clientX > window.innerWidth - EDGE) && e.cancelable && !field && !el?.closest('a, button, [role="button"], label')) e.preventDefault();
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
    // (touchstart not passive: it may cancel an edge swipe; it does nothing else, so scrolling isn't slowed)
    document.addEventListener('touchstart', down, { passive: false });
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
