// (it. 546, Julian) Start Grade N before signing in: a yellow pointing hand comes up where the button was, glides to the
// sign in card's first field and presses it, "You have to log in first" shows over the field, then both go and the
// caret stays in the field. Drawn straight into <body> (nothing of React's), removed at the end. Styles: site.css
// .site-hand, .site-hand-tip
const EASE = 'cubic-bezier(0.5, 0, 0.25, 1)';
const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
/** a phone, upright or sideways (not the desk layout) */
export const onPhone = (): boolean => typeof window !== 'undefined' && !window.matchMedia('(width >= 48rem) and (height >= 37.5rem)').matches;
/** (it. 551, Julian: the browser's own smooth scroll came too fast) the page glides to `top` in `ms`, starting and
 *  stopping gently (ease-in-out) */
export function glideScroll(top: number, ms: number): Promise<void> {
  const from = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(max, top)), d = to - from;
  if (Math.abs(d) < 2) return Promise.resolve();
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  return new Promise(res => {
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      window.scrollTo({ top: from + d * ease(t), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
/** (it. 550) resolves once the page has stopped scrolling (or after 1.5 s) */
export async function scrollSettled(): Promise<void> {
  let last = window.scrollY, still = 0;
  for (let t = 0; t < 1500; t += 50) {
    await wait(50);
    if (Math.abs(window.scrollY - last) < 0.5) { if (++still >= 3) return; } else { still = 0; last = window.scrollY; }
  }
}
// the hand: Tabler's "hand-finger" (MIT), drawn in the hand's yellow
const HAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5"/><path d="M11 11.5v-2a1.5 1.5 0 1 1 3 0v2.5"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0v1.5"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/></svg>';

// `after` (it. 550, a phone): the panel has faded — first the page glides to the card, and only then the hand
// comes, from where the panel was (kept on the screen)
export async function guideToField(from: DOMRect, field: HTMLInputElement, text: string, after = false, scrolled?: () => void): Promise<void> {
  const hand = document.createElement('div');
  hand.className = 'site-hand';
  hand.innerHTML = HAND;
  const tip = document.createElement('div');
  tip.className = 'site-hand-tip';
  tip.setAttribute('role', 'status');
  tip.textContent = text;
  document.body.append(hand, tip);
  const size = hand.offsetWidth;
  const at = (x: number, y: number, s = 1) => `translate(${x}px, ${y}px) rotate(-20deg) scale(${s})`;
  let sx = from.left + from.width / 2 - size / 2, sy = from.top;
  if (after) {
    const y0 = window.scrollY, fr0 = field.getBoundingClientRect();
    // (up to the card slowly and gently — 1.2 s — so the hand starts on a still page)
    if (fr0.top < 0 || fr0.bottom > window.innerHeight) await glideScroll(window.scrollY + fr0.top + fr0.height / 2 - window.innerHeight / 2, 1200);
    scrolled?.(); // (now the faded panel may go: what is on the screen doesn't move)
    sy = Math.min(window.innerHeight - size - 8, Math.max(field.getBoundingClientRect().bottom + 40, Math.min(window.innerHeight - size - 24, from.top - (window.scrollY - y0))));
    sx = Math.max(8, Math.min(window.innerWidth - size - 8, sx));
  }
  hand.animate([{ transform: at(sx, sy, 0.6), opacity: 0 }, { transform: at(sx, sy), opacity: 1 }], { duration: 350, easing: EASE, fill: 'forwards' });
  if (after) await wait(350);
  else {
    // (the panel is fading away meanwhile — on a phone the card is under it and moves up when it goes: wait for the page
    // to settle; if the card is then off screen, the page glides to it — the hand stays where it is on the screen)
    await wait(700);
    const fr0 = field.getBoundingClientRect();
    if (fr0.top < 0 || fr0.bottom > window.innerHeight) { field.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(600); }
  }
  const fr = field.getBoundingClientRect();
  const ex = fr.left + 10, ey = fr.top + fr.height / 2 - size * 0.15;
  await hand.animate([{ transform: at(sx, sy), opacity: 1 }, { transform: at(ex, ey), opacity: 1 }], { duration: 1100, easing: EASE, fill: 'forwards' }).finished;
  // it presses the field
  hand.animate([{ transform: at(ex, ey) }, { transform: at(ex, ey + 3, 0.9) }, { transform: at(ex, ey) }], { duration: 300, fill: 'forwards' });
  field.focus({ preventScroll: true });
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const tx = Math.max(8, Math.min(window.innerWidth - tw - 8, fr.left + fr.width / 2 - tw / 2)), ty = fr.top - th - 10;
  tip.animate([{ transform: `translate(${tx}px, ${ty + 8}px)`, opacity: 0 }, { transform: `translate(${tx}px, ${ty}px)`, opacity: 1 }], { duration: 400, easing: EASE, fill: 'forwards' });
  await wait(1600);
  const out = { duration: 400, fill: 'forwards' as const };
  tip.animate([{ opacity: 1 }, { opacity: 0 }], out);
  await hand.animate([{ opacity: 1 }, { opacity: 0 }], out).finished;
  hand.remove();
  tip.remove();
  if (document.activeElement !== field) field.focus({ preventScroll: true });
}
