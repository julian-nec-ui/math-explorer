"use client";

// (it. 516, Julian) The start page's frame, shared by its pages (sign in, sign up, forgot…, what we do, explore math,
// contact, privacy): the background, the tabs at the top right, the title on the left (it comes in from the left, its
// words from the right), the card on the right (it grows out of the background; another page: its content slides in).
// A phone: the tabs on top, the title, then the card
import { usePathname } from 'next/navigation';
import { useEffect, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { GradeChips } from './GradeChips';
import { MathLogo } from './MathLogo';
import { SITE_TABS, SiteTabs, tabOf } from './SiteTabs';
import './site.css';

export function SiteShell({ children }: { children: ReactNode }): ReactElement {
  const path = usePathname() ?? '/';
  const tab = tabOf(path);
  const accent = SITE_TABS[tab].color;
  const full = tab > 0;
  // (it. 571, Julian) the tabs stay at the top while the page scrolls under them; their band shows only once it has
  // scrolled (data-stuck), so the page at rest looks as before
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 4);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="site-bg min-h-dvh text-zinc-100 overflow-x-clip">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 pt-3 md:pt-5 pb-10">
        <header data-site-header data-stuck={stuck || undefined} className="site-head sticky top-0 z-30 -mx-3 px-3 sm:-mx-6 sm:px-6 -mt-3 pt-3 md:-mt-5 md:pt-5 pb-2 -mb-2 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <span className="hidden md:block text-[0.8rem] tracking-[0.2em] uppercase text-zinc-500 site-from-left">Learn · Explain · Explore</span>
          <div className="md:ml-auto site-from-right"><SiteTabs /></div>
        </header>
        {full ? (
          // (it. 518, Julian) What we do, Explore math, Contact us: pages of their own, the whole width
          <main className="mt-8 md:mt-12">
            <div key={path} className={`site-in-${tab}`}>{children}</div>
          </main>
        ) : (
        <main className="relative isolate mt-[calc(2rem-20px)] md:mt-[calc(4rem-20px)] flex flex-col md:grid md:gap-10 md:grid-cols-[1fr_minmax(0,24rem)] md:items-start">
          {/* (it. 546, Julian) 20px higher (more room, phones above all); the title's letters start level with the card's top */}
          {/* (it. 549, Julian) a phone (narrower than md): the title, its words, then the card, then the grades under it —
              so Start Grade N's hand goes UP from the grade's panel to the card. (the section's children join the column:
              display: contents; its slide-in is given to the title instead, site.css .site-hero) */}
          {/* (it. 571, Julian) further right: md from the column's left edge (was 4rem before it), a phone 2.5rem in */}
          {/* (it. 569, Julian) the Math Explorer emblem behind the page: faint, a soft cyan glow and a shadow; it takes no
              room and no clicks. A phone: the simpler emblem (fewer, thicker parts), smaller, behind the title */}
          {/* (it. 573, Julian, varianta „mutată”) not under the words any more: md+ in the free room between the words and
              the card, under the grades' row, as big as the screen's height leaves room for (≤ 23rem, ≥ 11rem: no scrolling for it); a
              phone: small, in the top right corner beside the title */}
          <div aria-hidden="true" className="site-logo-bg pointer-events-none absolute -z-10 max-md:-right-2 max-md:-top-3 max-md:w-[7.5rem] md:right-[calc(24rem+1.5rem)] md:top-[19.5rem] md:w-[clamp(11rem,calc(100dvh-27rem),18rem)] lg:w-[clamp(11rem,calc(100dvh-27rem),23rem)]">
            {/* (it. 570, Julian) the ruler and the set square a little stronger (.site-logo-tools) than the rest */}
            <MathLogo simple part="tools" className="site-logo-tools absolute inset-0 w-full h-auto md:hidden" />
            <MathLogo simple part="rest" className="site-logo-rest relative block w-full h-auto md:hidden" />
            <MathLogo part="tools" className="site-logo-tools absolute inset-0 w-full h-auto max-md:hidden" />
            <MathLogo part="rest" className="site-logo-rest relative block w-full h-auto max-md:hidden" />
          </div>
          <section className="site-from-left site-hero max-md:contents">
            <h1 className="site-title md:-mt-[0.15em] font-black leading-[0.95] text-[3.2rem] sm:text-[4rem] lg:text-[5rem]">Math<br />Explorer</h1>
            <p className="site-lead site-from-right mt-5 max-md:portrait:mt-2.5 max-w-md text-[1rem] leading-relaxed">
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
