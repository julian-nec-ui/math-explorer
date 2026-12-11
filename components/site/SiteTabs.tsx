"use client";

// (it. 516, Julian) The start page's tabs — exactly like the operation tabs (the snake line, the chosen tab's coloured U,
// its tint sliding to a neighbour), with the operations' colours
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { leavePage } from './leavePage';
import { useEffect, useRef, type ReactElement } from 'react';
import { runTabSnake } from './tabSnake';
import { SnakeLines, useSnake, useTabSlide } from '../ui/snakeTabs';

export const SITE_TABS = [
  // (`short`: on a narrow phone)
  { href: '/', label: 'Home', short: 'Home', color: '#00cccc' },            // Addition's cyan
  { href: '/what-we-do', label: 'What we do', short: 'About', color: '#ff0066' }, // Subtraction's magenta
  { href: '/explore-math', label: 'Explore math', short: 'Explore', color: '#009900' }, // Multiplication's green
  { href: '/contact', label: 'Contact us', short: 'Contact', color: '#ff3300' },  // Fractions' orange
] as const;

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
  return (
    <nav ref={navRef} aria-label="Pages" className="relative grid grid-cols-4 gap-1 px-0.5 md:flex md:justify-end">
      <SnakeLines bare snake={snake} color={SITE_TABS[active].color} slideRef={slideRef} uRef={uRef} />
      {SITE_TABS.map((t, i) => {
        const on = i === active;
        return (
          // (it. 606, Julian) a click on another tab: the page we leave fades out first (as a swipe, it. 605), then the
          // next comes in; a click with Ctrl / ⌘ / Shift (a new tab or window) is the browser's
          <Link key={t.href} href={t.href} data-tab aria-current={on ? 'page' : undefined}
            onClick={e => { if (on || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); void leavePage(router, t.href, i > active ? -1 : 1); }}
            className={`site-tab relative min-w-0 flex items-center justify-center px-1 sm:px-2 py-1.5 rounded-md text-[13px] sm:text-[16px] font-bold ${on ? '' : 'site-tab-metal'}`}>
            {/* (it. 608, Julian) no background behind the chosen tab (the tint is gone): its colour and its U only */}
            {/* (it. 610) the words in two layers, one over the other: the metallic white and the tab's colour — the chosen
                tab shows the colour; going to another tab they cross-fade (tabSnake.ts) */}
            {([[t.short, 'sm:hidden'], [t.label, 'max-sm:hidden']] as const).map(([w, show]) => (
              <span key={show} className={`relative grid min-w-0 ${show}`}>
                <span data-metal className="site-tab-metal-text [grid-area:1/1] truncate" style={{ opacity: on ? 0 : 1 }}>{w}</span>
                <span data-color aria-hidden="true" className="site-tab-color-text [grid-area:1/1] truncate" style={{ color: t.color, opacity: on ? 1 : 0 }}>{w}</span>
              </span>
            ))}
          </Link>
        );
      })}
    </nav>
  );
}
