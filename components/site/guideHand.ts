// (it. 546, Julian) Start Grade N before signing in: a yellow pointing hand comes up where the button was, glides to the
// sign in card's first field and presses it, "You have to log in first" shows over the field, then both go and the
// caret stays in the field. Drawn straight into <body> (nothing of React's), removed at the end. Styles: site.css
// .site-hand, .site-hand-tip
const EASE = 'cubic-bezier(0.5, 0, 0.25, 1)';
const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
/** a phone, upright or sideways (not the desk layout) */
export const onPhone = (): boolean => typeof window !== 'undefined' && !window.matchMedia('(width >= 48rem) and (height >= 37.5rem)').matches;
/** (it. 603, Julian) a phone or a tablet (narrower than 75rem, or a touch screen): the Grade panel's animations 100 ms shorter */
export const compact = (): boolean => typeof window !== 'undefined' && (onPhone() || window.matchMedia('(width < 75rem), (pointer: coarse)').matches);
/** the time `ms`, 100 ms shorter on a phone / tablet */
export const quick = (ms: number): number => (compact() ? ms - 100 : ms);
/** (it. 551, Julian: the browser's own smooth scroll came too fast) the page glides to `top` in `ms`, starting and
 *  stopping gently (ease-in-out) */
export function glideScroll(top: number, ms: number): Promise<void> {
  const from = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(max, top)), d = to - from;
  if (Math.abs(d) < 2) return Promise.resolve();
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  // (it. 868, Julian: the flash at the card's lower part came as the emblem's animation started again — it pauses while
  // the page is scrolled (html.site-moving, SiteShell) and went on 300 ms after our own glide, in the middle of a panel's
  // entrance) our own glide doesn't pause it: html.site-glide while it moves, which SiteShell leaves alone
  const root = document.documentElement;
  root.classList.add('site-glide');
  return new Promise(res => {
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      window.scrollTo({ top: from + d * ease(t), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step); else { requestAnimationFrame(() => root.classList.remove('site-glide')); res(); }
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
    // (it. 564, Julian) high enough that the field sits near the top (room above it for the words): when the keyboard
    // comes up under the finger, the password and Sign in stay above it
    // (the page may be too short to go that far: room is made under it — kept while the keyboard is up, see makeRoom)
    const want = fr0.top - FIELD_TOP;
    holdRoom(field);
    makeRoom(field, want - (document.documentElement.scrollHeight - window.innerHeight - window.scrollY));
    if (Math.abs(want) > 2) await glideScroll(window.scrollY + want, quick(1200));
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
  await hand.animate([{ transform: at(sx, sy), opacity: 1 }, { transform: at(ex, ey), opacity: 1 }], { duration: quick(1100), easing: EASE, fill: 'forwards' }).finished;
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
  await keyboardFit(field);
}

// (it. 564) a phone: the field's top this far from the screen's top once the page has glided (the words go above it)
const FIELD_TOP = 96;
// (it. 564) Room under the page so it can glide up over the keyboard: the page's <main> keeps its height (the grade
// panel going away doesn't shorten it — the browser would jump) plus some empty room at its foot. When the keyboard
// goes down again, the page glides back gently and the room is taken away
type Room = { el: HTMLElement; pad: string; minH: string; basePad: number; px: number; seen: boolean; off: () => void };
let room: Room | null = null;
const keyboardUp = (): boolean => !!window.visualViewport && window.visualViewport.height < window.innerHeight - 80;
function roomFor(field: HTMLElement): Room {
  if (room && room.el.isConnected) return room;
  const el = field.closest<HTMLElement>('main') ?? document.body;
  const r: Room = { el, pad: el.style.paddingBottom, minH: el.style.minHeight, basePad: parseFloat(getComputedStyle(el).paddingBottom) || 0, px: 0, seen: false, off: () => {} };
  const vv = window.visualViewport;
  if (vv) {
    const onResize = () => { if (keyboardUp()) r.seen = true; else if (r.seen) void releaseRoom(); };
    vv.addEventListener('resize', onResize);
    r.off = () => vv.removeEventListener('resize', onResize);
  }
  room = r;
  return r;
}
function holdRoom(field: HTMLElement): void {
  const r = roomFor(field);
  if (!r.el.style.minHeight || r.el.style.minHeight === r.minH) r.el.style.minHeight = `${r.el.offsetHeight}px`;
}
function makeRoom(field: HTMLElement, px: number): void {
  if (px <= 1) return;
  const r = roomFor(field);
  r.px += Math.ceil(px);
  r.el.style.paddingBottom = `${r.basePad + r.px}px`;
  if (r.el.style.minHeight && r.el.style.minHeight !== r.minH) r.el.style.minHeight = `${parseFloat(r.el.style.minHeight) + Math.ceil(px)}px`;
}
async function releaseRoom(): Promise<void> {
  const r = room;
  if (!r) return;
  room = null;
  r.off();
  if (!r.el.isConnected) return;
  // (back down gently to where the page ends without the room, then the room goes — nothing jumps): the height the
  // room adds is measured by taking it away for a moment, within the same frame
  // (taking it away for that moment makes the browser pull the page up at once: where it was is put back straight away)
  const y = window.scrollY, withRoom = document.documentElement.scrollHeight, pad = r.el.style.paddingBottom, minH = r.el.style.minHeight;
  r.el.style.paddingBottom = r.pad;
  r.el.style.minHeight = r.minH;
  const without = document.documentElement.scrollHeight;
  r.el.style.paddingBottom = pad;
  r.el.style.minHeight = minH;
  window.scrollTo({ top: y, behavior: 'instant' });
  const limit = Math.max(0, Math.min(window.scrollY, without - window.innerHeight));
  if (withRoom > without && window.scrollY > limit) await glideScroll(limit, 500);
  r.el.style.paddingBottom = r.pad;
  r.el.style.minHeight = r.minH;
}
/** (it. 564, Julian) a phone or tablet: if the on-screen keyboard came up and still hides the card's button (Sign in),
 *  the page glides up just enough to show it — never so far that the first field goes out of sight */
export async function keyboardFit(field: HTMLElement): Promise<void> {
  const vv = window.visualViewport;
  if (!vv) return;
  const open = () => vv.height < window.innerHeight - 80;
  for (let t = 0; t < 800 && !open(); t += 50) await wait(50);
  if (!open()) return;
  await wait(250); // (the keyboard finishes sliding up)
  const btn = field.closest('.site-card')?.querySelector<HTMLElement>('button[type="submit"]');
  if (!btn) return;
  const top = (field.parentElement ?? field).getBoundingClientRect().top, bottom = btn.getBoundingClientRect().bottom;
  const seen = vv.offsetTop + vv.height - 12;
  // (it. 571) never under the tabs, which stay at the top now
  const head = document.querySelector('[data-site-header]')?.getBoundingClientRect().bottom ?? 0;
  const by = Math.min(bottom - seen, top - Math.max(vv.offsetTop, head) - 8);
  if (by <= 2) return;
  holdRoom(field);
  roomFor(field).seen = true;
  makeRoom(field, by - (document.documentElement.scrollHeight - window.innerHeight - window.scrollY));
  await glideScroll(window.scrollY + by, 600);
}
