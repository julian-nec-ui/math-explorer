// (it. 1049, Julian: "on a phone, upright or sideways: a view, a spin, Build it / Print … pressed with the shape scrolled out of
// sight — bring it into view first, animated, gently, then start") a phone only (a tablet and a computer keep it in view
// already): the shape less than 90% on the screen → the page (or the area it scrolls in) glides until the whole shape is seen,
// eased in and out (0.45 … 0.9 s, by the way to go); the promise ends there, so what was pressed starts with the shape in view
const DESK = '(min-width: 48rem) and (min-height: 37.5rem)';

const scroller = (el: HTMLElement): HTMLElement | null => {
  for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
    const oy = getComputedStyle(e).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && e.scrollHeight > e.clientHeight + 2) return e;
  }
  return null;
};

// (it. 1051, Julian: "for Print and whatever builds the shape, the scroll slower") `slow`: 0.8 … 1.5 s (1.5 ms a px)
export function bringFigure(slow = false): Promise<void> {
  if (typeof window === 'undefined' || window.matchMedia(DESK).matches) return Promise.resolve();
  const fig = document.querySelector<HTMLElement>('[data-vo-board] [data-wand-zone="figure"]') ?? document.querySelector<HTMLElement>('[data-vo-board] svg');
  if (!fig) return Promise.resolve();
  const box = scroller(fig), r = fig.getBoundingClientRect();
  const top0 = box ? box.getBoundingClientRect().top : 0, H = box ? box.clientHeight : window.innerHeight;
  const seen = Math.max(0, Math.min(r.bottom, top0 + H) - Math.max(r.top, top0)) / Math.max(1, r.height);
  if (seen >= 0.9) return Promise.resolve();
  // (where to: the shape's top 10 px under the top — or, shorter than the screen, centred if it fits; a taller one: its top)
  const pad = 10, room = H - 2 * pad;
  const dy = r.height <= room ? r.top - top0 - pad - Math.max(0, (room - r.height) * 0.25) : r.top - top0 - pad;
  const from = box ? box.scrollTop : window.scrollY;
  const max = box ? box.scrollHeight - box.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(max, from + dy));
  if (Math.abs(to - from) < 2) return Promise.resolve();
  const dur = slow ? Math.min(1500, Math.max(800, Math.abs(to - from) * 1.5)) : Math.min(900, Math.max(450, Math.abs(to - from) * 0.9));
  return new Promise(res => {
    const t0 = performance.now();
    const step = (now: number) => {
      const u = Math.min(1, (now - t0) / dur), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const y = from + (to - from) * e;
      if (box) box.scrollTop = y; else window.scrollTo(0, y);
      if (u < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
