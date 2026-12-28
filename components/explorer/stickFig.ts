// (it. 1023, Julian: "the shape must not leave the screen; the explanation goes on under it") a figure that stops at the top
// of the screen while the page scrolls (Volume: `data-stick-fig`, position: sticky). What moves the page asks here how far
// down it reaches there: nothing that has to be seen may stand higher (0: no such figure)

// (a tablet, a computer: the board's area scrolls by itself, not the page — globals.css `desk`)
export const OWN_SCROLL = '(width >= 48rem) and (height >= 37.5rem)';
/** (it. 1025) a lesson or a test open: its frame scrolls by itself, on every screen */
export const frameArea = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-test-frame] .steps-scroll');
/** what moves is the board's own area, not the page */
export const ownScroll = (): boolean => !!frameArea() || window.matchMedia(OWN_SCROLL).matches;
export const ownArea = (): HTMLElement | null => frameArea() ?? (window.matchMedia(OWN_SCROLL).matches ? document.querySelector<HTMLElement>('.steps-scroll[data-enter="f"]') : null);
export const stuckBottom = (): number => {
  const el = document.querySelector<HTMLElement>('[data-stick-fig]');
  return el ? (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight + (ownArea()?.getBoundingClientRect().top ?? 0) : 0;
};
/** the area that scrolls under such a figure, if it is not the page */
export const stuckArea = (): HTMLElement | null => (stuckBottom() ? ownArea() : null);
/** what a line scrolled up goes behind: the figure that stays, or the top of the board's own area */
export const linesRoof = (): number => calcWindow()?.getBoundingClientRect().top ?? (stuckBottom() || (ownArea()?.getBoundingClientRect().top ?? 0));
/** (it. 1137) Volume's window of the sums on a finger's screen: its lines move in it, the page stays */
export const calcWindow = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-vo-calc] [data-vo-scroll]');

/** what the wand points at now (WandPointer says it) */
export const wandAt: { el: Element | null } = { el: null };
/** (it. 1024, Julian: Resume "must bring back the last thing explained, over the box") where the page has to stand, `from`
    where it stood: the last line written clear of the voice's box, and the line the wand is on not behind the figure that
    stays — moved from `from` only as much as that takes. null: a board without the wand's lines */
export const linesPlace = (from: number): number | null => {
  const zone = document.querySelector<HTMLElement>('[data-wand-zone="lines"]');
  if (!zone || calcWindow()) return null;
  const lines = [...zone.children].filter(l => l.getBoundingClientRect().height > 1 && Number(getComputedStyle(l).opacity) > 0.4);
  const last = lines.at(-1);
  if (!last) return null;
  const box = ownArea(), now = box ? box.scrollTop : window.scrollY;
  const lr = last.getBoundingClientRect(), at = lines.find(l => wandAt.el && l.contains(wandAt.el)) ?? last;
  const dock = document.querySelector('[data-voice-dock]')?.getBoundingClientRect();
  const over = dock && dock.right > lr.left && dock.left < lr.right && dock.top > window.innerHeight / 3;
  const floor = Math.min(window.innerHeight, box?.getBoundingClientRect().bottom ?? Infinity, over ? dock.top : Infinity) - 16;
  const least = now + lr.bottom - floor; // (further up, the last line would be behind the box)
  // (further down, the wand's line would go behind the figure; the last line's own top never does)
  const most = now + Math.min(at.getBoundingClientRect().top, lr.top) - linesRoof() - 10;
  return Math.max(0, Math.min(most, Math.max(least, from)));
};
