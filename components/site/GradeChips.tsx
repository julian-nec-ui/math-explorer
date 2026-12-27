"use client";

// (it. 1088, Julian) Learn · Explain · Explore: three pieces of brushed, pierced nickel (TabMetal.tsx). What follows tells how they began.
// (it. 524, Julian) Grade 1 · Grade 2 · Grade 3 under the title: three chips side by side with one border between
// each two — an arc, a little bulged, that fades from one grade's colour into the next one's (no gap). Grade 1 starts with
// the same inward curve (it. 526), Grade 3 is round on the right. A click opens a panel below with what the grade is (ages, difficulty, when a child
// is ready, what we learn, the operations in the app's colours, an example, Start); the chosen chip stays fuller.
// A click outside or on the red ✕ closes it with a fade. On a phone the panel scrolls
import { PlayCut } from './PlayCut';
import { TabMetal, TabMetalDefs, tabRise } from './TabMetal';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactElement } from 'react';
import { signedIn } from '@/lib/accounts';
import { CloseX } from '@/components/ui/CloseX';
import { glideScroll, guideToField, onPhone, quick } from './guideHand';
import { TABS } from './chipsParts';
import { chipsTurn } from './chipsTurn';

// the chips in a 352 × 40 box, drawn by TabMetal: they meet at x = 112 and 222, arcs 8 high (radius 26.6), the last end round
// (it. 602, Julian) the box is cut to the chips themselves (x 2.7 … 332.3, the strokes included: VB), so the row is
// exactly as wide as its box — on a phone as wide as the panel it opens (the same 26rem / full width)
const VB = '2.7 0 329.6 40';
// (it. 953, Julian) on a phone the three chips stand 2–3 px apart (the outer two moved out 2.5 units each)
// (it. 953 fix: 2.5 was eaten by the 2.6-wide borders — they touched) 5.5 units out: ~3 px clear between the borders;
// the outer names move with their chips
// (it. 1088: 2.5 again, the metal pieces have their own gap of 2.2)
const GAP = ['phone:-translate-x-[2.5px]', '', 'phone:translate-x-[2.5px]'];
const GAP_NAME = ['phone:-ml-[3px]', '', 'phone:ml-[3px]'];
const CUTS = ['0%', '33.16%', '66.54%', '100%']; // where each chip's click area starts and ends (the seams at 112, 222)
const LABEL_X = ['18.62%', '51.4%', '82.27%'];

export function GradeChips(): ReactElement {
  const router = useRouter();
  // (it. 560) the path without the site's base path: on GitHub Pages the address starts with the repo's name, so
  // location.pathname was never '/' there and Start went straight to the card, without the hand
  const pathname = usePathname();
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [down, setDown] = useState<number | null>(null);
  // (it. 1088) the word chosen: held down from the press on (`open` changes only after the window before it has faded), let go as its
  // window starts to close
  const [aim, setAim] = useState<number | null>(null);
  // (it. 1119–1120) another word pressed while a window is open: the SAME window goes on (`face`: the words in it) — it fades in AWAY ms,
  // takes the new words unseen, and shows again when the new one's halves have met over it. Before: it faded (blurred, 380 ms), was taken
  // out of the page and a new one was built in its place
  const [face, setFace] = useState(0);
  const [gen, setGen] = useState(0); // (a new window only when none is open, or the open one is closing)
  // an entrance under way, and what was pressed meanwhile (a word, or close): done when the halves have met, a little sooner (`hurry`)
  const busy = useRef(false), next = useRef<number | 'close' | null>(null), hurry = useRef<(() => void) | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // (it. 550, Julian) a phone (upright or sideways): the page first glides down until the whole panel shows, and only
  // then does the panel come in — not both at once. `go`: the panel's entrance may play
  const [go, setGo] = useState(false);
  // (it. 781, Julian) Learn's panel comes in from both sides: its left half from the left, its right half from the right,
  // meeting in the middle. (it. 782, Julian) Explain the same, up and down: its top half from above, its bottom half from
  // below; Explore cut along its diagonal: the top-right part from the top right (where it came from), the bottom-left
  // part from the opposite side. For the entrance only, two copies of the panel — each seen through its part — slide in
  // (moved, never redrawn: no flicker on phones, it. 775); the real panel shows when they meet
  useLayoutEffect(() => chipsTurn({ panelRef, open, go, face, setFace, hurry, busy, next, hideRef, swapRef }), [open, go]); // eslint-disable-line react-hooks/exhaustive-deps
  const panelRef = useRef<HTMLDivElement>(null);
  // (it. 599, Julian: closing was too abrupt) closing plays its own animation (gradeClose0/1/2 in site.css): back toward
  // the grade it came from, a little smaller, fading and blurring; the panel goes only when it has finished
  const [closing, setClosing] = useState(false);
  const closeMs = () => quick(onPhone() ? 700 : 550); // (it. 603: −100 ms on a phone / tablet, as all below)
  const closeId = useRef(0); // (a grade opened while one closes: that closing doesn't finish)
  const show = (i: number) => {
    setAim(i);
    if (busy.current) { next.current = i; hurry.current?.(); return; }
    if (open !== null && shown && !closingRef.current) { if (open !== i) swapTo(i); return; }
    open1(i);
  };
  // the window on show turns into another's
  const swapTo = (i: number) => {
    busy.current = true;
    setGo(false);
    setOpen(i);
  };
  const swapRef = useRef(swapTo);
  swapRef.current = swapTo;
  const open1 = (i: number) => {
    clearTimeout(timer.current);
    closeId.current++;
    closingRef.current = false;
    busy.current = true;
    next.current = null;
    setClosing(false);
    setGo(false);
    setShown(false);
    setGen(n => n + 1);
    setFace(i);
    setOpen(i);
  };
  useEffect(() => {
    if (open === null || go) return;
    let live = true;
    (async () => {
      const el = panelRef.current;
      if (el && onPhone()) {
        const r = el.getBoundingClientRect(), room = window.innerHeight;
        const dy = r.bottom + 16 > room ? Math.min(r.bottom + 16 - room, r.top - 12) : r.top < 0 ? r.top - 12 : 0;
        // (it. 785, Julian: on a phone held upright the page jerked up and down before the panel came) the page glides by our
        // own steps (ease-in-out, as when the panel closes), not the browser's smooth scroll — which, while the address bar
        // slid away under it, overshot and came back
        if (Math.abs(dy) > 2) await glideScroll(window.scrollY + dy, quick(750));
      }
      if (!live) return;
      setGo(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    })();
    return () => { live = false; };
  }, [open, go]);
  const closingRef = useRef(false);
  closingRef.current = closing;
  const hide = () => {
    if (closingRef.current) return;
    if (busy.current) { setAim(null); next.current = 'close'; hurry.current?.(); return; }
    closingRef.current = true;
    setAim(null);
    clearTimeout(timer.current);
    setClosing(true);
    const id = ++closeId.current;
    timer.current = setTimeout(() => { void glideBack(id).then(() => { if (id !== closeId.current) return; setOpen(null); setShown(false); setClosing(false); }); }, closeMs());
  };
  // (it. 600, Julian: on a phone / tablet the page then jumped) the panel below the card makes the page longer; when it
  // goes, the page is shorter and the browser would snap the scroll up at once. So, once it has faded, the page first
  // glides (slowly, eased) to where it will have to be — the panel's room still there, empty — and only then it goes
  function glideBack(id: number): Promise<void> {
    const el = panelRef.current;
    if (!el) return Promise.resolve();
    const lost = el.offsetHeight + (parseFloat(getComputedStyle(el).marginTop) || 0);
    const y0 = window.scrollY, to = Math.max(0, document.documentElement.scrollHeight - lost - window.innerHeight);
    if (to >= y0 - 1) return Promise.resolve();
    const ms = quick(onPhone() ? 900 : 750), t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    return new Promise(done => {
      const step = (now: number) => {
        if (id !== closeId.current) { done(); return; } // (a grade opened meanwhile: it stops here)
        const t = Math.min(1, (now - t0) / ms);
        window.scrollTo({ top: y0 + (to - y0) * ease(t), behavior: 'instant' });
        if (t < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }
  const hideRef = useRef(hide);
  hideRef.current = hide;
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (open === null) return;
    // (it. 1086, Julian: "a click outside the window closes it, always") outside = anything but the window itself and the three words
    // (they open / close it themselves). It was the whole row round them, wider than the window: a click at its right did nothing.
    // The page's own scroll bar is not a click outside
    const out = (e: PointerEvent) => {
      const t = e.target as Element;
      if (panelRef.current?.contains(t) || (box.current?.contains(t) && t.closest('button'))) return;
      if (t === document.documentElement && e.clientX >= t.clientWidth) return;
      hideRef.current();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') hideRef.current(); };
    document.addEventListener('pointerdown', out, true);
    window.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', out, true); window.removeEventListener('keydown', key); };
  }, [open]);

  const [leaving, setLeaving] = useState(false);
  const start = (e: MouseEvent<HTMLButtonElement>) => {
    if (signedIn()) { hide(); router.push('/roadmap'); return; }
    // not signed in yet: elsewhere, to the sign in page
    const field = document.querySelector<HTMLInputElement>('.site-card input');
    if (pathname !== '/' || !field) { hide(); router.push('/'); return; }
    // (it. 546, Julian) on the sign in page: the panel fades away (a little smaller, blurred), and a hand shows the way
    // to the first field — "You have to log in first" — then the caret stays there
    guide(e.currentTarget.getBoundingClientRect(), field);
  };
  // (it. 598, Julian: "n-are sens") the panel's red ✕ only closes it — always; the hand that shows the way to the sign in
  // card comes only after Start Grade N (it. 561 had it after the ✕ too)
  const closeX = () => { if (!leaving) hide(); };
  function guide(from: DOMRect, field: HTMLInputElement) {
    // (it. 550, Julian) a phone: the panel fades away slowly and all the way first; only then the page glides up to the
    // card and the hand comes (from where the panel was)
    const phone = onPhone(), fade = quick(phone ? 900 : 650);
    setLeaving(true);
    setAim(null);
    clearTimeout(timer.current);
    const gone = () => { busy.current = false; next.current = null; setOpen(null); setShown(false); setLeaving(false); };
    if (phone) {
      // (it. 551) the faded panel keeps its room until the page has glided up: taken away at once, the page got shorter
      // and the browser jumped up in one go
      window.setTimeout(() => { void guideToField(from, field, 'You have to log in first', true, gone); }, fade);
    } else {
      timer.current = setTimeout(gone, fade);
      void guideToField(from, field, 'You have to log in first');
    }
  }

  // (it. 774, Julian: on a phone the chip flickered — lit while pressed, dark again when the finger left (touch: the
  // pointer leaves at once), lit again only once the panel showed, ~0.7 s later, after the page had glided down) the
  // chosen grade's chip stays lit from the tap on
  const g = open === null ? null : TABS[face];
  return (
    <div ref={box} data-site-keep className="site-from-right mt-5 max-md:order-4 max-md:mt-8 max-md:portrait:mt-4">
      {/* (it. 570, Julian) a little wider (23rem, was 20), thicker walls (2.6, was 1.5) and seams (4, was 2.6, more
          diffused into the next colour), the words 55% bigger (1.24rem, was 0.8) */}
      {/* (it. 1120, Julian: "the shade the pressed one gets is part of that flash" — it was) a small layer of its own, as big as the three
          pieces. They were drawn on one with the window (its height changing with it): a press, its shade and its move broke that big one into
          ten and made it whole again 0.3 s later, all drawn anew just as the halves came in */}
      <div className="relative w-full max-w-[21.55rem] phone:max-w-[26rem] aspect-[329.6/40] [will-change:transform]">
        <svg viewBox={VB} className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
          <TabMetalDefs metals={TABS.map(t => t.metal)} />
          {TABS.map((t, i) => <TabMetal key={t.title} i={i} metal={t.metal} held={aim === i} any={aim !== null} over={hover === i} down={down === i} className={GAP[i]} />)}
        </svg>
        {TABS.map((gr, i) => (
          <button key={gr.title} type="button" aria-expanded={open === i} onClick={() => (open !== null && aim === i && shown && !closing ? hide() : show(i))}
            onPointerEnter={() => setHover(i)} onPointerLeave={() => { setHover(h => (h === i ? null : h)); setDown(null); }}
            onPointerDown={() => { setHover(i); setDown(i); }} onPointerUp={() => setDown(null)}
            className="absolute inset-y-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ left: CUTS[i], width: `calc(${CUTS[i + 1]} - ${CUTS[i]})`, outlineColor: gr.color }}>
            <span className="sr-only">{gr.title}</span>
          </button>
        ))}
        {TABS.map((gr, i) => (
          <span key={gr.title} aria-hidden="true" className={`${GAP_NAME[i]} site-grade-name site-tab-move pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[1.24rem] font-bold`}
            style={{ left: LABEL_X[i], transform: `translateY(${tabRise(hover === i, down === i, aim === i, aim !== null)}px)` }}>{gr.title}</span>
        ))}
      </div>
      {g && (
        // (it. 527, Julian) the panel comes in from its top-left corner, down the diagonal; the three grades' texts are
        // stacked in one grid cell, so it keeps one size whichever grade is open
        // (it. 528, Julian: keyed by the grade; it. 1119: by `gen` — the same window turns from one into another)
        <div key={gen} ref={panelRef} role="region" aria-label={g.title} className={`site-gpanel ${go ? `site-gpanel-${open}` : ''} relative mt-3 w-full max-w-[26rem] rounded-2xl flex flex-col phone:max-h-[60svh] text-[0.85rem] text-zinc-300`}
          style={leaving ? { animation: `gradeOut ${quick(onPhone() ? 900 : 650)}ms cubic-bezier(0.5, 0, 0.25, 1) forwards`, willChange: 'transform, opacity' } : closing ? { animation: `gradeClose${open} ${closeMs()}ms cubic-bezier(0.45, 0, 0.55, 1) forwards`, pointerEvents: 'none', willChange: 'transform, opacity' } : { opacity: shown ? 1 : 0, animationDuration: `${quick(1600)}ms` }}>
          {/* (it. 595, Julian) set into the panel's corner, as on Log out's window — a little smaller, the X a little bigger */}
          <CloseX corner className="mx-corner-grade" onClick={closeX} />
          {/* (it. 601, Julian) the title and the ✕ stay put (on every screen): only what is under the title scrolls, inside
              the panel (a phone: at most 60svh — it. 784: was 60dvh, which changed while the address bar slid away as the page
              glided down, and the panel grew / shrank under its entrance); the ✕ is on the panel itself, not in what scrolls */}
          <div data-gp-title className="shrink-0 px-4 pt-4 pr-12 text-[1.05rem] font-bold" style={{ color: g.color }}>{g.title}</div>
          <div data-gp-scroll className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pr-9 pt-1 [mask-image:linear-gradient(to_bottom,transparent,#000_0.45rem)]">
          <div className="grid">
            {TABS.map((gr, i) => (
              <div key={gr.title} data-gp-face={i} aria-hidden={i !== face || undefined} className={`[grid-area:1/1] flex flex-col ${i === face ? '' : 'invisible'}`}>
                <dl>
                  {gr.rows.map(([k, v]) => (
                    <div key={k}><dt className="mt-2 text-[0.75rem] text-[#7d8a96]">{k}</dt><dd>{v}</dd></div>
                  ))}
                  <dt className="mt-2 text-[0.75rem] text-[#7d8a96]">{gr.tagsLabel}</dt>
                  <dd className="flex flex-wrap gap-1.5 mt-0.5">
                    {Object.entries(gr.tags).map(([o, c]) => <span key={o} className="rounded-md px-2 py-0.5 text-[0.75rem]" style={{ color: c, border: `1px solid color-mix(in srgb, ${c} 45%, transparent)` }}>{o}</span>)}
                  </dd>
                  <dt className="mt-2 text-[0.75rem] text-[#7d8a96]">{gr.exampleLabel}</dt>
                  <dd className="font-mono">{gr.example}</dd>
                </dl>
                {/* (it. 596, Julian) Start Grade N the same distance from the bottom in all three: pushed down (mt-auto), at least 0.75rem under the text */}
                <span aria-hidden="true" className="h-6 shrink-0" /> {/* (it. 709, Julian) more room above the button: 1.5rem, was 0.75 */}
                <button type="button" tabIndex={i === face ? undefined : -1} onClick={start} className="mxk site-start mt-auto self-start" style={{ '--g': gr.color, '--gd': gr.dark } as CSSProperties}><PlayCut />{gr.start}</button>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
