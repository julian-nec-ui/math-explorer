"use client";

// (it. 516, Julian) The start page's tabs — exactly like the operation tabs (the snake line, the chosen tab's coloured U,
// its tint sliding to a neighbour), with the operations' colours
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, type ReactElement } from 'react';
import { SnakeLines, TAB_INSET, tabMask, tabTint, useSnake, useTabSlide } from '../ui/snakeTabs';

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
  const snake = useSnake(navRef, 'a[data-tab]', active);
  const { slideRef, uRef } = useTabSlide(navRef, 'a[data-tab]', active, i => SITE_TABS[i].color);
  return (
    <nav ref={navRef} aria-label="Pages" className="relative grid grid-cols-4 gap-1 px-0.5 md:flex md:justify-end">
      <SnakeLines snake={snake} color={SITE_TABS[active].color} slideRef={slideRef} uRef={uRef} />
      {SITE_TABS.map((t, i) => {
        const on = i === active;
        return (
          <Link key={t.href} href={t.href} data-tab aria-current={on ? 'page' : undefined}
            className={`site-tab relative min-w-0 flex items-center justify-center px-1 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-[13px] font-semibold ${on ? 'font-bold translate-y-[0.045rem]' : 'text-zinc-400 hover:text-zinc-200'}`}
            style={on ? { color: t.color } : undefined}>
            {on && <span data-tab-tint aria-hidden="true" className="absolute inset-0 rounded-[inherit] pointer-events-none" style={{ background: tabTint(t.color), boxShadow: TAB_INSET, maskImage: tabMask(i) }} />}
            <span className="relative truncate sm:hidden">{t.short}</span>
            <span className="relative truncate max-sm:hidden">{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
