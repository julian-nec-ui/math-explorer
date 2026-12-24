"use client";

// (it. 516, Julian) The start page's tabs — exactly like the operation tabs (the snake line, the chosen tab's coloured U,
// its tint sliding to a neighbour), with the operations' colours
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { leavePage } from './leavePage';
import { useEffect, useLayoutEffect, useRef, type ReactElement } from 'react';
import { SILVER, TabIcon, huePal, type TabPal } from './TabIcon';
import { runTabSnake } from './tabSnake';
import { SnakeLines, useSnake, useTabSlide } from '../ui/snakeTabs';

export const SITE_TABS = [
  // (`short`: on a narrow phone)
  // (it. 684, Julian) each with an icon (TabIcon) and the glossy palette its icon and its chosen words are drawn in
  { href: '/', label: 'Home', short: 'Home', color: '#00cccc', icon: 'home', pal: huePal(180) },            // Addition's cyan
  // (it. 685, Julian) a softer magenta (was Subtraction's #ff0066 — too bright): colour, U, words and bulb toned down
  { href: '/what-we-do', label: 'What we do', short: 'About', color: '#b30047', icon: 'bulb',
    pal: { hi: '#ffd9e8', l: '#e8679b', m: '#b30047', d: '#6b002b', st: '#30000f' } }, // (it. 686, Julian) #b30047
  { href: '/explore-math', label: 'Explore math', short: 'Explore', color: '#009900', icon: 'compass', pal: huePal(120) }, // Multiplication's green
  // (it. 684, Julian) a light azure (was Fractions' orange #ff3300 — too orange)
  { href: '/contact', label: 'Contact us', short: 'Contact', color: '#66b2ff', icon: 'mail',
    pal: { hi: '#f4f9ff', l: '#a9d2ff', m: '#5aa8ff', d: '#2b6fc4', st: '#0f2f5c' } },
] as const;

// (it. 684) the chosen tab's words in the same light as its icon: the icon's shades, top to bottom
const glossText = (p: TabPal) => `linear-gradient(180deg, ${p.hi} 0%, ${p.l} 38%, ${p.m} 78%, ${p.l} 100%)`;

// Which tab a page belongs to: sign up, forgot…, privacy are part of Home
export const tabOf = (path: string): number => {
  const p = path.replace(/\/+$/, '') || '/';
  const i = SITE_TABS.findIndex(t => t.href !== '/' && p.endsWith(t.href));
  return i < 0 ? 0 : i;
};

export function SiteTabs(): ReactElement {
  const navRef = useRef<HTMLElement>(null);
  const active = tabOf(usePathname() ?? '/');
  const router = useRouter();
  const snake = useSnake(navRef, 'a[data-tab]', active);
  const { slideRef, uRef } = useTabSlide(navRef, 'a[data-tab]', active, i => SITE_TABS[i].color, true); // (it. 608: plain)
  // (it. 610, Julian) leaving for another tab (a click or a swipe — leavePage): the outline moves there like a snake and
  // the words cross-fade (tabSnake.ts), at once, while the page fades out
  // (it. 684, Julian) the tabs stay equal; if the longest one can't hold its icon, the gap and its words with 2 px to
  // spare on each side, the icons go on every tab (the words matter more) — measured, so it holds on any phone
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const fit = () => {
      delete nav.dataset.noic;
      const ok = Array.from(nav.querySelectorAll<HTMLElement>('a[data-tab]')).every(a => {
        const ic = a.querySelector<HTMLElement>('.site-tab-ic');
        const word = Array.from(a.querySelectorAll<HTMLElement>('.site-tab-color-text')).find(w => w.offsetParent);
        if (!ic || !word) return true;
        const gap = parseFloat(getComputedStyle(a).columnGap) || 0;
        // (it. 1077) a word cut short counts too (a tablet held upright)
        return ic.offsetWidth + gap + word.scrollWidth + 4 <= a.clientWidth && word.scrollWidth <= word.clientWidth;
      });
      if (!ok) nav.dataset.noic = '';
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(nav);
    void document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => {
    const on = (e: Event) => {
      const { href, dir } = (e as CustomEvent<{ href: string; dir: number }>).detail ?? {};
      const to = SITE_TABS.findIndex(t => t.href === href);
      const nav = navRef.current;
      if (!nav || to < 0 || to === activeRef.current) return;
      nav.dataset.snaked = '';
      // (it. 616) a swipe past the last tab to the first (or before the first to the last): round, not back across
      const from = activeRef.current;
      const wrap = dir < 0 && to < from ? 1 : dir > 0 && to > from ? -1 : 0;
      runTabSnake(nav, from, to, SITE_TABS.map(t => t.color), wrap);
    };
    window.addEventListener('mx-site-leave', on);
    return () => window.removeEventListener('mx-site-leave', on);
  }, []);
  // (it. 756, Julian) a desktop: the tabs ~8% smaller (14.75px, was 16; px 7, gap 3) and centred over the sign-in card (SiteShell)
  return (
    <nav ref={navRef} aria-label="Pages" className="relative grid grid-cols-4 gap-1 md:gap-[3px] px-0.5 md:flex md:justify-end">
      <SnakeLines bare snake={snake} color={SITE_TABS[active].color} slideRef={slideRef} uRef={uRef} />
      {SITE_TABS.map((t, i) => {
        const on = i === active;
        return (
          // (it. 606, Julian) a click on another tab: the page we leave fades out first (as a swipe, it. 605), then the
          // next comes in; a click with Ctrl / ⌘ / Shift (a new tab or window) is the browser's
          <Link key={t.href} href={t.href} data-tab aria-current={on ? 'page' : undefined}
            onClick={e => { if (on || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); void leavePage(router, t.href, i > active ? -1 : 1); }}
            className={`site-tab relative min-w-0 flex items-center justify-center gap-1.5 sm:gap-1 px-0 sm:px-2 md:px-[7px] py-1.5 rounded-md text-[13px] sm:text-[16px] md:text-[14.75px] font-bold ${on ? '' : 'site-tab-metal'}`}>
            {/* (it. 684, Julian) the icon, two layers like the words: silver, and the tab's colour when chosen */}
            <span className="site-tab-ic relative grid shrink-0" aria-hidden="true">
              <span data-metal className="[grid-area:1/1] grid" style={{ opacity: on ? 0 : 1 }}><TabIcon kind={t.icon} pal={SILVER} className="site-tab-svg" /></span>
              <span data-color className="[grid-area:1/1] grid" style={{ opacity: on ? 1 : 0 }}><TabIcon kind={t.icon} pal={t.pal} className="site-tab-svg" /></span>
            </span>
            {/* (it. 608, Julian) no background behind the chosen tab (the tint is gone): its colour and its U only */}
            {/* (it. 610) the words in two layers, one over the other: the metallic white and the tab's colour — the chosen
                tab shows the colour; going to another tab they cross-fade (tabSnake.ts) */}
            {([[t.short, 'sm:hidden'], [t.label, 'max-sm:hidden']] as const).map(([w, show]) => (
              <span key={show} className={`relative grid min-w-0 ${show}`}>
                <span data-metal className="site-tab-metal-text [grid-area:1/1] truncate" style={{ opacity: on ? 0 : 1 }}>{w}</span>
                <span data-color aria-hidden="true" className="site-tab-color-text [grid-area:1/1] truncate" style={{ backgroundImage: glossText(t.pal), opacity: on ? 1 : 0 }}>{w}</span>
              </span>
            ))}
          </Link>
        );
      })}
    </nav>
  );
}
