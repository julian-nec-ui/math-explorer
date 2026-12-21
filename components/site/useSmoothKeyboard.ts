import { useEffect } from 'react';

// (it. 999, 1001, Julian: on a phone held upright the page flashed and jumped when the username or password was tapped)
// The keyboard's own slide is the system's; the page's move is ours. A tap on a field: the page first glides so the whole
// group — the fields and the card's button — stands centred in the part the keyboard will leave free, from wherever it
// was; then the field takes the keyboard, over a page that is already still (so the browser has nothing to scroll to).
// From one field to the other nothing moves. The keyboard gone, the page glides back.
// The other half is in app/(site)/layout.tsx: there the keyboard comes OVER the page and never resizes it
const PHONE = '(pointer: coarse) and (orientation: portrait) and (max-width: 47.99rem)';
const FIELD = '.site-card input, .site-card textarea';
const MS = 480;
/** the part of the screen a phone's keyboard takes, until it has been measured */
const KEYBOARD = 0.45;

const isIOS = (): boolean => /iP(hone|od|ad)/.test(navigator.userAgent);
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function useSmoothKeyboard(): void {
  useEffect(() => {
    const vv = window.visualViewport;
    let raf = 0, timer = 0, kb = 0, up = false;
    let downAt: [number, number] | null = null;
    /** where the page was before, and where it was taken (null: not moved by us) */
    let from: number | null = null, at = 0;

    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const glide = (to: number, then?: () => void) => {
      stop();
      const y0 = window.scrollY, d = to - y0;
      let t = 0, last = 0;
      if (Math.abs(d) < 2) { then?.(); return; }
      const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : MS;
      const step = (now: number) => {
        // (a frame that comes late — a busy phone — slows the glide a little; it never jumps ahead)
        t += last ? Math.min(34, now - last) : 0;
        last = now;
        const u = Math.min(1, t / ms);
        window.scrollTo({ top: y0 + d * ease(u), behavior: 'instant' });
        if (u < 1) raf = requestAnimationFrame(step); else { raf = 0; then?.(); }
      };
      raf = requestAnimationFrame(step);
    };

    // room under the page, so it can go up far enough. The background keeps its size (its gradients are in % of the
    // page: stretched, they would shift all at once), the room has the background's last colour
    const page = () => document.querySelector<HTMLElement>('.site-bg');
    let room = 0;
    const makeRoom = (to: number) => {
      const el = page(), need = Math.ceil(to - (document.documentElement.scrollHeight - window.innerHeight));
      if (!el || need <= 0) return;
      if (!room) { el.style.backgroundSize = `100% ${el.offsetHeight}px`; el.style.backgroundRepeat = 'no-repeat'; el.style.backgroundColor = '#0a0f14'; }
      room += need;
      el.style.paddingBottom = `${room}px`;
    };
    const dropRoom = () => {
      const el = page();
      room = 0;
      if (el) for (const p of ['padding-bottom', 'background-size', 'background-repeat', 'background-color']) el.style.removeProperty(p);
    };

    // the free part of the screen: under the tabs, above the keyboard
    const free = (): [number, number] => {
      const head = document.querySelector<HTMLElement>('[data-site-header]')?.offsetHeight ?? 0;
      return [head + 6, window.innerHeight - (kb || window.innerHeight * KEYBOARD) - 8];
    };
    /** where the page has to be for this field (where it is, when all is well already) */
    const placeFor = (el: HTMLInputElement): number => {
      const y = window.scrollY, [a, b] = free();
      const f = el.getBoundingClientRect(), label = (x: HTMLInputElement) => x.labels?.[0]?.getBoundingClientRect().top ?? x.getBoundingClientRect().top;
      if (from !== null && label(el) >= a - 2 && f.bottom <= b + 2) return y;
      const form = el.closest('form'), first = form?.querySelector<HTMLInputElement>('input, textarea'), btn = form?.querySelector('button[type="submit"]');
      // (the card's title too when there is room; a long form: the field alone, with its label)
      const end = btn?.getBoundingClientRect().bottom ?? f.bottom;
      const tops = form && first && btn ? [form.getBoundingClientRect().top, label(first)] : [];
      const t = tops.find(x => end - x <= b - a);
      const mid = t !== undefined ? (t + end) / 2 : (label(el) + f.bottom) / 2;
      return Math.max(0, Math.round(y + mid - (a + b) / 2));
    };
    const place = (el: HTMLInputElement, then?: () => void) => {
      window.clearTimeout(timer);
      const to = placeFor(el);
      if (from === null) from = window.scrollY;
      at = to;
      makeRoom(to);
      glide(to, then);
    };
    const back = () => {
      if (from === null) return;
      // (moved by hand meanwhile: it stays there, as far as the page reaches without the room)
      const max = Math.max(0, document.documentElement.scrollHeight - room - window.innerHeight);
      const to = Math.min(max, Math.abs(window.scrollY - at) > 40 ? window.scrollY : from);
      from = null;
      glide(to, dropRoom);
    };

    const field = (t: EventTarget | null): HTMLInputElement | null => {
      if (!(t instanceof Element) || !window.matchMedia(PHONE).matches) return null;
      const el = t.closest('label')?.control ?? t;
      return el.matches(FIELD) ? el as HTMLInputElement : null;
    };
    const start = (e: TouchEvent) => { stop(); downAt = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; };
    const end = (e: TouchEvent) => {
      const el = field(e.target), p = e.changedTouches[0];
      if (!el || !downAt || Math.hypot(p.clientX - downAt[0], p.clientY - downAt[1]) > 10) return;
      // (the one being typed in: the tap is the browser's — the caret, the keyboard back)
      if (el === document.activeElement) { place(el); return; }
      if (!e.cancelable) return;
      e.preventDefault();
      const take = () => { el.focus({ preventScroll: true }); try { el.setSelectionRange(el.value.length, el.value.length); } catch { /* (a kind of field without a caret) */ } };
      if (!isIOS()) { place(el, take); return; }
      // (iOS opens the keyboard only within the tap itself: focused at once, the field standing above the screen for that
      // instant so Safari finds nothing to scroll to)
      el.style.transform = 'translateY(-2000px)';
      take();
      requestAnimationFrame(() => { el.style.transform = ''; place(el); });
    };
    // (focused another way: Next on the keyboard. Not by the pointing hand, which moves the page itself — guideHand.ts)
    const focusin = (e: FocusEvent) => { const el = field(e.target); if (el && !raf && !el.style.transform && !document.querySelector('.site-hand')) place(el); };
    const focusout = (e: FocusEvent) => {
      if (from === null || !(e.target instanceof Element) || !e.target.closest('.site-card')) return;
      window.clearTimeout(timer);
      // (a moment: from one field to the other, or to the card's button, the keyboard may stay)
      timer = window.setTimeout(() => { if (!raf && !document.activeElement?.closest('.site-card')) back(); }, 150);
    };
    // the keyboard itself: how tall it is; put away without leaving the field (Android's back): the page goes back too
    const resized = () => {
      if (!vv || vv.scale > 1.05) return;
      const h = window.innerHeight - vv.height;
      if (h > 120) { up = true; kb = h; } else if (up) { up = false; back(); }
    };
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchend', end, { passive: false });
    document.addEventListener('focusin', focusin);
    document.addEventListener('focusout', focusout);
    vv?.addEventListener('resize', resized);
    return () => {
      stop(); window.clearTimeout(timer); dropRoom();
      document.removeEventListener('touchstart', start); document.removeEventListener('touchend', end);
      document.removeEventListener('focusin', focusin); document.removeEventListener('focusout', focusout);
      vv?.removeEventListener('resize', resized);
    };
  }, []);
}
