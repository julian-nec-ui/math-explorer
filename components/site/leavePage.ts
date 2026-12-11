// (it. 605–606, Julian) Going to another tab of the start site — by a swipe (useSwipeTabs) or a click on a tab
// (SiteTabs), on every screen —: the page we leave fades out first, a little to the side (`dir`: −1 to the left, as when
// going on to the next tab; +1 to the right), in LEAVE_MS; then the next page comes in with its own entrance, as before.
// The fade is taken off only once the new page is there (the frame, <main data-site-main>, may be the same element).
// While one page is leaving, another request is ignored
import type { useRouter } from 'next/navigation';

export const LEAVE_MS = 320;
let leaving = false;

export async function leavePage(router: ReturnType<typeof useRouter>, href: string, dir: number): Promise<void> {
  if (leaving) return;
  leaving = true;
  // (it. 610) the tabs start their move at once (tabSnake.ts, SiteTabs)
  window.dispatchEvent(new CustomEvent('mx-site-leave', { detail: { href, dir } }));
  try {
    const main = document.querySelector<HTMLElement>('[data-site-main]');
    const a = main?.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `${dir * 1.5}rem 0` }], { duration: LEAVE_MS, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
    await a?.finished.catch(() => {});
    const before = location.pathname; // (on GitHub Pages the address has the repo's name in front: compared as it is)
    router.push(href);
    for (let t = 0; t < 2000 && location.pathname === before; t += 16) await new Promise(r => requestAnimationFrame(r));
    // (one more frame: the new page's own entrance has started, from transparent)
    await new Promise(r => requestAnimationFrame(r));
    a?.cancel();
  } finally {
    leaving = false;
  }
}
