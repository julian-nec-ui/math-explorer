// (it. 546, Julian) Start Grade N before signing in: a yellow pointing hand comes up where the button was, glides to the
// sign in card's first field and presses it, "You have to log in first" shows over the field, then both go and the
// caret stays in the field. Drawn straight into <body> (nothing of React's), removed at the end. Styles: site.css
// .site-hand, .site-hand-tip
const EASE = 'cubic-bezier(0.5, 0, 0.25, 1)';
const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
// the hand: Tabler's "hand-finger" (MIT), drawn in the hand's yellow
const HAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5"/><path d="M11 11.5v-2a1.5 1.5 0 1 1 3 0v2.5"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0v1.5"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/></svg>';

export async function guideToField(from: DOMRect, field: HTMLInputElement, text: string): Promise<void> {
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
  const sx = from.left + from.width / 2 - size / 2, sy = from.top;
  hand.animate([{ transform: at(sx, sy, 0.6), opacity: 0 }, { transform: at(sx, sy), opacity: 1 }], { duration: 350, easing: EASE, fill: 'forwards' });
  // (the panel is fading away meanwhile — on a phone the card is under it and moves up when it goes: wait for the page
  // to settle; if the card is then off screen, the page glides to it — the hand stays where it is on the screen)
  await wait(700);
  const fr0 = field.getBoundingClientRect();
  if (fr0.top < 0 || fr0.bottom > window.innerHeight) { field.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(600); }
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
