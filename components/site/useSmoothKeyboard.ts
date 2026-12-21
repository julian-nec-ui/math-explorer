import { useEffect } from 'react';

// (it. 999, Julian: on a phone held upright the page jumped when the OS keyboard came for the username or password, and
// back when it left.) The keyboard's own slide is the system's; the page's move is ours: the browser is kept from jumping
// to the field, and the page glides — the card up under the tabs, clear of the keyboard — and glides back after
const PHONE = '(pointer: coarse) and (orientation: portrait) and (max-width: 47.99rem)';
const FIELD = '.site-card input, .site-card textarea';
const MS = 520;

export function useSmoothKeyboard(): void {
  useEffect(() => {
    let raf = 0, back: number | null = null, timer = 0, downAt: [number, number] | null = null;
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const glide = (to: number, then?: () => void) => {
      stop();
      const from = window.scrollY, t0 = performance.now(), d = to - from;
      const step = (now: number) => {
        const u = still() ? 1 : Math.min(1, (now - t0) / MS);
        window.scrollTo(0, from + d * ease(u));
        if (u < 1) raf = requestAnimationFrame(step);
        else { raf = 0; then?.(); }
      };
      raf = requestAnimationFrame(step);
    };
    const show = (el: HTMLElement) => {
      window.clearTimeout(timer);
      const card = el.closest<HTMLElement>('.site-card') ?? el;
      const head = document.querySelector<HTMLElement>('[data-site-header]');
      const top = (head?.offsetHeight ?? 0) + 8;
      const c = card.getBoundingClientRect(), f = el.getBoundingClientRect();
      // (the card's top under the tabs; a long card: the field itself, with its label above)
      const by = f.bottom - c.top < window.innerHeight * 0.4 ? c.top - top : f.top - top - 34;
      const to = Math.max(0, window.scrollY + by);
      back ??= window.scrollY;
      // (room to go there even when the page is no taller than the screen)
      document.body.style.paddingBottom = `${Math.ceil(Math.max(to, parseFloat(document.body.style.paddingBottom) || 0))}px`;
      glide(to);
    };
    const leave = () => {
      window.clearTimeout(timer);
      // (a moment: from one field to the other the keyboard stays)
      timer = window.setTimeout(() => {
        if (document.activeElement?.matches(FIELD) || back === null) return;
        const to = back;
        back = null;
        glide(to, () => { document.body.style.paddingBottom = ''; });
      }, 80);
    };
    const field = (t: EventTarget | null) => (t instanceof HTMLElement && t.matches(FIELD) && window.matchMedia(PHONE).matches ? t : null);
    const start = (e: TouchEvent) => { stop(); downAt = [e.touches[0].clientX, e.touches[0].clientY]; };
    const end = (e: TouchEvent) => {
      const el = field(e.target), p = e.changedTouches[0];
      if (!el || el === document.activeElement || !downAt || Math.hypot(p.clientX - downAt[0], p.clientY - downAt[1]) > 10) return;
      // (the field is focused by us: for that instant it stands far above the screen, so the browser finds nothing to
      // scroll to — the known way to stop a phone's jump)
      e.preventDefault();
      el.style.transition = 'none';
      el.style.transform = 'translateY(-2000px)';
      el.focus({ preventScroll: true });
      requestAnimationFrame(() => { el.style.transform = ''; el.style.transition = ''; show(el); });
    };
    const focusin = (e: FocusEvent) => { const el = field(e.target); if (el && !el.style.transform) show(el); };
    const focusout = (e: FocusEvent) => { if (e.target instanceof HTMLElement && e.target.matches(FIELD)) leave(); };
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchend', end, { passive: false });
    document.addEventListener('focusin', focusin);
    document.addEventListener('focusout', focusout);
    return () => {
      stop(); window.clearTimeout(timer); document.body.style.paddingBottom = '';
      document.removeEventListener('touchstart', start); document.removeEventListener('touchend', end);
      document.removeEventListener('focusin', focusin); document.removeEventListener('focusout', focusout);
    };
  }, []);
}
