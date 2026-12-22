// (it. 1023, Julian: "the shape must not leave the screen; the explanation goes on under it") a figure that stops at the top
// of the screen while the page scrolls (Volume: `data-stick-fig`, position: sticky). What moves the page asks here how far
// down it reaches there: nothing that has to be seen may stand higher (0: no such figure)

// (a tablet, a computer: the board's area scrolls by itself, not the page — globals.css `desk`)
export const OWN_SCROLL = '(width >= 48rem) and (height >= 37.5rem)';
const area = (): HTMLElement | null => (window.matchMedia(OWN_SCROLL).matches ? document.querySelector<HTMLElement>('.steps-scroll[data-enter="f"]') : null);
export const stuckBottom = (): number => {
  const el = document.querySelector<HTMLElement>('[data-stick-fig]');
  return el ? (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight + (area()?.getBoundingClientRect().top ?? 0) : 0;
};
/** the area that scrolls under such a figure, if it is not the page */
export const stuckArea = (): HTMLElement | null => (stuckBottom() ? area() : null);
/** what a line scrolled up goes behind: the figure that stays, or the top of the board's own area */
export const linesRoof = (): number => stuckBottom() || (area()?.getBoundingClientRect().top ?? 0);
