"use client";

// (it. 516, Julian) The start page's frame, shared by its pages (sign in, sign up, forgot…, what we do, explore math,
// contact, privacy): the background, the tabs at the top right, the title on the left (it comes in from the left, its
// words from the right), the card on the right (it grows out of the background; another page: its content slides in).
// A phone: the tabs on top, the title, then the card
import { usePathname } from 'next/navigation';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { GradeChips } from './GradeChips';
import { SITE_TABS, SiteTabs, tabOf } from './SiteTabs';
import './site.css';

export function SiteShell({ children }: { children: ReactNode }): ReactElement {
  const path = usePathname() ?? '/';
  const tab = tabOf(path);
  const accent = SITE_TABS[tab].color;
  const full = tab > 0;
  return (
    <div className="site-bg min-h-dvh text-zinc-100 overflow-x-clip">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 pt-3 md:pt-5 pb-10">
        <header className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <span className="hidden md:block text-[0.8rem] tracking-[0.2em] uppercase text-zinc-500 site-from-left">Learn · Explain · Explore</span>
          <div className="md:ml-auto site-from-right"><SiteTabs /></div>
        </header>
        {full ? (
          // (it. 518, Julian) What we do, Explore math, Contact us: pages of their own, the whole width
          <main className="mt-8 md:mt-12">
            <div key={path} className={`site-in-${tab}`}>{children}</div>
          </main>
        ) : (
        <main className="mt-[calc(2rem-20px)] md:mt-[calc(4rem-20px)] flex flex-col md:grid md:gap-10 md:grid-cols-[1fr_minmax(0,24rem)] md:items-start">
          {/* (it. 546, Julian) 20px higher (more room, phones above all); the title's letters start level with the card's top */}
          {/* (it. 549, Julian) a phone (narrower than md): the title, its words, then the card, then the grades under it —
              so Start Grade N's hand goes UP from the grade's panel to the card. (the section's children join the column:
              display: contents; its slide-in is given to the title instead, site.css .site-hero) */}
          <section className="site-from-left site-hero max-md:contents">
            <h1 className="site-title md:-mt-[0.15em] font-black leading-[0.95] text-[3.2rem] sm:text-[4rem] lg:text-[5rem]">Math<br />Explorer</h1>
            <p className="site-from-right mt-5 max-md:portrait:mt-2.5 max-w-md text-[1rem] leading-relaxed text-zinc-400">
              Addition, subtraction, multiplication, division, fractions and probabilities — explained step by step, with
              a voice, for grades 1 to 3.
            </p>
            <GradeChips />
          </section>
          <div className="site-grow site-card relative rounded-2xl p-5 sm:p-6 max-md:order-3 max-md:mt-8 max-md:portrait:mt-4" style={{ '--site-accent': accent } as CSSProperties}>
            <div key={path} className="site-swap">{children}</div>
          </div>
        </main>
        )}
      </div>
    </div>
  );
}
