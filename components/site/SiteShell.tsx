"use client";

// (it. 516, Julian) The start page's frame, shared by its pages (sign in, sign up, forgot…, what we do, explore math,
// contact, privacy): the background, the tabs at the top right, the title on the left (it comes in from the left, its
// words from the right), the card on the right (it grows out of the background; another page: its content slides in).
// A phone: the tabs on top, the title, then the card
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { GradeChips } from './GradeChips';
import { MathLogo } from './MathLogo';
import { SiteMark } from './SiteMark';
import { TitleArc } from './TitleArc';
import { SITE_TABS, SiteTabs, tabOf } from './SiteTabs';
import { useSwipeTabs } from './useSwipeTabs';
import { useSmoothKeyboard } from './useSmoothKeyboard';
import { useEmblemPicture } from './useEmblemPicture';
import { TourHost, openTour, prefetchTour } from './tour/TourHost';
import './css';

// (it. 615) set once the site's frame has been shown in this document: only its very first page may go back to Home
let openedOnce = false;
// (it. 618) the <main> hidden while that first page goes to Home
let hidAt: HTMLElement | null = null;

export function SiteShell({ children }: { children: ReactNode }): ReactElement {
  const path = usePathname() ?? '/';
  const tab = tabOf(path);
  const accent = SITE_TABS[tab].color;
  const full = tab > 0;
  // (it. 571, Julian) the tabs stay at the top while the page scrolls under them; their band shows only once it has
  // scrolled (data-stuck), so the page at rest looks as before
  // (it. 577, Julian) a touch screen, not signed in: swipe between the tabs, round and round
  useSwipeTabs();
  // (it. 999) a phone held upright: no jump when its keyboard comes or goes
  useSmoothKeyboard();
  // (it. 1248) a phone, a tablet: the emblem as two still pictures, or it flickered as the pages changed
  const emblemRef = useRef<HTMLDivElement>(null);
  useEmblemPicture(emblemRef);
  // (it. 615, Julian) the page loaded anew (a refresh, or opened straight) on What we do, Explore math or Contact us: it
  // starts on Home. Only for the document's own first page — a move inside the site (a tab, a swipe) is left alone
  const router = useRouter();
  useLayoutEffect(() => {
    const once = !openedOnce;
    openedOnce = true;
    if (tab <= 0 || !once) return;
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const first = nav ? new URL(nav.name).pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '') : true;
    if (!first) return;
    const main = document.querySelector<HTMLElement>('[data-site-main]');
    if (main) { main.style.opacity = '0'; hidAt = main; }
    router.replace('/');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // (it. 618, Julian: after such a reload Home's content didn't show) the two pages' <main> are the same element to React
  // (same place, same tag): the one hidden above stayed hidden on Home — shown again once Home is there
  useLayoutEffect(() => {
    if (tab !== 0 || !hidAt) return;
    hidAt.style.removeProperty('opacity');
    document.querySelector<HTMLElement>('[data-site-main]')?.style.removeProperty('opacity');
    hidAt = null;
  }, [tab]);
  // (it. 733, Julian) What we do opens out of its tab (site/css .site-in-1): where the tab's middle is, across the page
  const pageRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const page = pageRef.current;
    const tabEl = document.querySelectorAll<HTMLElement>('[data-site-header] a[data-tab]')[tab];
    if (!page || !tabEl || tab !== 1) return;
    const p = page.getBoundingClientRect(), t = tabEl.getBoundingClientRect();
    if (p.width) page.style.setProperty('--tx', `${Math.min(100, Math.max(0, ((t.left + t.width / 2) - p.left) / p.width * 100)).toFixed(2)}%`);
  }, [path, tab]);
  // (it. 756, Julian) the tabs centred over the card (a desktop): the card is 24rem + 15px from the column's left edge
  // of 24rem, so its middle is 12rem − 7.5px left of the column's right edge
  const tabsRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = tabsRef.current;
    const head = box?.parentElement;
    if (!box || !head) return;
    const fit = () => {
      box.style.marginRight = '';
      head.parentElement?.style.removeProperty('--site-tabs-shift');
      if (window.innerWidth < 768) return;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const right = head.getBoundingClientRect().right - (parseFloat(getComputedStyle(head).paddingRight) || 0);
      const want = box.offsetWidth / 2 - (12 * rem - 7.5);
      const room = window.innerWidth - right - 8;
      const shift = Math.max(0, Math.min(want, room));
      if (shift > 0) box.style.marginRight = `${(-shift).toFixed(1)}px`;
      // (it. 758) What we do, Explore math, Contact us: their content reaches as far right as the tabs (main, below)
      if (shift > 0) head.parentElement?.style.setProperty('--site-tabs-shift', `${shift.toFixed(1)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    window.addEventListener('resize', fit);
    void document.fonts?.ready.then(fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, []);
  // (it. 766, Julian) a phone too narrow for the whole row (LEARN • EXPLAIN • EXPLORE • ▶ HOW IT WORKS): the button
  // says "How to" — measured, so it changes only where the row would not fit
  const taglineRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const row = taglineRef.current;
    const head = row?.parentElement;
    if (!row || !head) return;
    const fit = () => {
      delete row.dataset.short;
      if (window.innerWidth >= 768) return;
      const cs = getComputedStyle(head);
      const room = head.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      if (row.scrollWidth > room) row.dataset.short = '';
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(head);
    void document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [full]);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    // (it. 805, Julian: a flicker while moving the page on a phone) the band comes at 12px down and goes only back at 2px —
    // with one edge at 4px a phone's bounce at the top (and a page that scrolls only a little) switched it on and off
    // again and again, its blur with it
    const on = () => setStuck(s => (s ? window.scrollY > 2 : window.scrollY > 12));
    on();
    // (it. 805) and while the page moves (a scroll, a finger on the screen) the emblem's turning ring and sphere hold
    // still (html.site-moving, site/css / MathLogo): each of their frames repainted the whole big background — its glow
    // and its fading edge — under a page being scrolled, the flicker on a phone; they go on 300ms after it stops
    const root = document.documentElement;
    let t = 0;
    const moving = () => {
      if (!root.classList.contains('site-moving')) root.classList.add('site-moving');
      window.clearTimeout(t);
      t = window.setTimeout(() => root.classList.remove('site-moving'), 300);
    };
    const scroll = () => { on(); moving(); };
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('touchmove', moving, { passive: true });
    return () => { window.removeEventListener('scroll', scroll); window.removeEventListener('touchmove', moving); window.clearTimeout(t); root.classList.remove('site-moving'); };
  }, []);
  // (it. 873, Julian asked to look it up — found: a site whose background flickered on Chrome for Android had z-index: -1
  // layers inside an isolate container; another fixed it by keeping a negative z-index from joining the page's root
  // "negative" group, which Chrome composites as one document-tall layer, re-drawn at any change) the emblem's three
  // layers are no longer behind the page at z-index −10: they sit at z-index 0, the page's content over them at 1 —
  // the same order on the screen, without a negative layer
  const logoZ = 'z-0';
  return (
    <div className="site-bg relative isolate min-h-dvh text-zinc-100 overflow-x-clip">
      <TourHost />
      {/* (it. 575, Julian) the Math Explorer emblem as the page's background: big, turned a little, faint (16%), its edges
          fading out — over the whole screen, on every size (it was a small emblem beside / under the title, it. 569–574).
          It takes no room and no clicks. (it. 576, Julian) on every tab: What we do, Explore math and Contact us fainter
          (12%, .site-logo-soft) — they have more words, in see-through cards */}
      <div ref={emblemRef} aria-hidden="true" className={`site-logo-full pointer-events-none fixed ${logoZ} ${full ? 'site-logo-soft' : ''}`}>
        <div className="site-logo-flat">
          <MathLogo part="tools" className="absolute inset-0 w-full h-auto" />
          <MathLogo part="rest" className="relative block w-full h-auto" />
        </div>
        {/* (it. 809) the turning ring in a layer of its own, turned as a whole (site/css .site-ring-layer) */}
        <div className="site-ring-layer absolute inset-0"><MathLogo part="ring" className="block w-full h-auto" /></div>
      </div>
      {/* (it. 779, Julian) the glass cube, sphere and pyramid in a layer of their own, brighter, with a soft light round them */}
      <div aria-hidden="true" className={`site-logo-full site-logo-solids pointer-events-none fixed ${logoZ} ${full ? 'site-logo-soft' : ''}`}>
        <MathLogo part="cube" /><MathLogo part="sphere" /><MathLogo part="pyramid" />
      </div>
      {/* (it. 1085, Julian) 1 + 1 and the abacus: a layer of their own, without the glass's glow; not on a phone (site/css) */}
      <div aria-hidden="true" className={`site-logo-full site-logo-first pointer-events-none fixed ${logoZ} ${full ? 'site-logo-soft' : ''}`}>
        <MathLogo part="first" />
      </div>
      {/* (it. 817, Julian) the sphere's dotted triangle in a layer of its own, at full strength, with a soft glow */}
      <div aria-hidden="true" className={`site-logo-full site-logo-rad pointer-events-none fixed ${logoZ}`}>
        <MathLogo part="rad" />
      </div>
      <div className={`mx-auto max-w-6xl px-3 sm:px-6 pt-3 md:pt-5 pb-10 ${logoZ === 'z-0' ? 'relative z-[1]' : ''}`}>
        <header data-site-header data-stuck={stuck || undefined} className="site-head sticky top-0 z-30 -mx-3 px-3 sm:-mx-6 sm:px-6 -mt-3 pt-3 md:-mt-5 md:pt-5 pb-2 -mb-2 flex flex-col md:flex-row md:items-center gap-3 md:gap-2.5 lg:gap-6">
          {/* (it. 687, Julian) a little bigger (0.93rem, was 0.8), a silver-cyan metal gradient, the dots as glossy beads 2.5× */}
          {/* (it. 765, Julian — variant 1) on a phone too (was hidden there): the row with the tour's button, smaller, one line */}
          <span ref={taglineRef} className="site-tagline inline-flex max-md:self-start items-center whitespace-nowrap text-[0.66rem] min-[400px]:text-[0.72rem] md:text-[0.93rem] font-semibold tracking-[0.14em] md:tracking-[0.115em] lg:tracking-[0.2em] uppercase site-from-left">
            {/* (it. 916, Julian) the other tabs: the app's name in place of the three words (SiteMark) */}
            {full ? <SiteMark /> : <><span className="site-tagline-w">Learn</span><i className="site-tagline-dot" aria-hidden="true" /><span className="site-tagline-w">Explain</span><i className="site-tagline-dot" aria-hidden="true" /><span className="site-tagline-w">Explore</span></>}
            {/* (it. 759, Julian) after Explore, one more glossy dot and the tour's button: a dark metal pill, a glossy play
                disc, shadows; under the pointer it lifts and its rim and disc light up (site/css .site-how). The tour itself
                comes next. A tablet (md to lg): the disc alone, so the tabs keep their room; a phone: the words too (the row
                is on its own line there, above the tabs) */}
            <i className="site-tagline-dot" aria-hidden="true" />
            <button type="button" className="site-how" aria-label="How it works — a short tour" onClick={openTour} onPointerEnter={prefetchTour} onFocus={prefetchTour}>
              <span className="site-how-ic" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.4 2.1c0-.7.8-1.1 1.4-.7l5.3 3.9c.5.4.5 1.1 0 1.4l-5.3 3.9c-.6.4-1.4 0-1.4-.7z" fill="currentColor" /></svg></span>
              <span className="site-how-w md:max-lg:sr-only"><span className="site-how-full">How it works</span><span className="site-how-short" aria-hidden="true">How to</span></span>
            </button>
          </span>
          {/* (it. 756, Julian) a desktop: the tabs centred over the sign-in card (15px wider to the right, below) — moved right
              by half their width less half the card's from the column's right edge, as far as the screen allows */}
          <div ref={tabsRef} className="md:ml-auto site-from-right"><SiteTabs /></div>
        </header>
        {full ? (
          // (it. 518, Julian) What we do, Explore math, Contact us: pages of their own, the whole width
          // (it. 758, Julian) on a desktop their content ends level with the tabs' right end (Contact us), as far right as
          // the tabs were moved (--site-tabs-shift, set with the tabs above); its left edge stays
          <main data-site-main className="mt-8 md:mt-12 md:mr-[calc(-1*var(--site-tabs-shift,0px))]">
            <div key={path} ref={pageRef} className={`site-in-${tab}`}>{children}</div>
          </main>
        ) : (
        <main data-site-main className="relative isolate mt-[calc(2rem-20px)] md:mt-[calc(4rem-20px)] flex flex-col md:grid md:gap-10 md:grid-cols-[1fr_minmax(0,24rem)] md:items-start">
          {/* (it. 546, Julian) 20px higher (more room, phones above all); the title's letters start level with the card's top */}
          {/* (it. 549, Julian) a phone (narrower than md): the title, its words, then the card, then the grades under it —
              so Start Grade N's hand goes UP from the grade's panel to the card. (the section's children join the column:
              display: contents; its slide-in is given to the title instead, site/css .site-hero) */}
          {/* (it. 571, Julian) further right: md from the column's left edge (was 4rem before it), a phone 2.5rem in */}
          <section className="site-from-left site-hero max-md:contents">
            {/* (it. 1170) the title is the inner block alone: the drawn « h » and « p » (TitleArc) stand beside it, or their letters were read as part of it */}
            <div className="site-title md:-mt-[0.15em] font-black leading-[0.95] text-[3.2rem] sm:text-[4rem] lg:text-[5rem]"><h1 aria-label="Math Explorer" className="site-title-in">Mat<TitleArc ch="h" arc={0.05} />{' '}<br />Ex<TitleArc ch="p" arc={0.08} ext={0.008} />lorer</h1></div>
            <p className="site-lead site-from-right mt-5 max-md:portrait:mt-2.5 max-w-md text-[1rem] leading-relaxed">
              {/* (it. 879, Julian: grades 1 to 12) */}
              Addition, subtraction, multiplication, division, fractions, probabilities and more — explained step by step,
              with a voice, for grades 1 to 12.
            </p>
            <GradeChips />
          </section>
          {/* (it. 756, Julian) a desktop: the card 15px wider, to the right (its left edge stays), and 10px higher */}
          <div className="site-grow site-card relative rounded-2xl p-5 sm:p-6 md:w-[calc(100%+15px)] md:-mt-[10px] max-md:order-3 max-md:mt-8 max-md:portrait:mt-4" style={{ '--site-accent': accent } as CSSProperties}>
            <div key={path} className="site-swap">{children}</div>
          </div>
        </main>
        )}
      </div>
    </div>
  );
}
