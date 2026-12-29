"use client";

// (it. 536, Julian) Log out, on every operation: no background of its own — a small red metallic plate with the
// "leave" icon and the words beside it; darker under the pointer, pressed down 2px. On a phone only the plate.
// It signs out, the app fades out, then the sign in page. Styles: .mx-logout in app/globals.css
// (it. 562, Julian) first "You are being logged out…" with the two turning rings (as in Sign in's Working) over the app
// for about a second; (it. 585) then the "You're logged out" window, until it is closed; the app fades out under it; the sign in page comes in under it and only then does it fade away
// slowly — one smooth passage. Drawn straight into <body> (it stays while the page changes), removed at the end
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { isBuiltIn, signedIn, signOut } from '@/lib/accounts';
import { TestDialog } from '@/components/testing/ui/dialogs';
import { hold, logoutCtx, type LogoutCtx } from './logoutGuard';
import { dropTest } from '../../lib/testStore';
import { voiceHush, voicePause, voiceResume } from './voice';

const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
// (it. 562) the veil: dark, a little blurred behind, two rings of colours turning (the inner one the other way, as in
// Sign in's Working) and the words pulsing. Its own inline styles: the app's page doesn't load the start site's CSS
// (it. 585, Julian — variant C of the mock-up) after about a second the rings and words give way to a window: a green ✓,
// "You're logged out" and the test-app note in an amber box (like "Under construction" on Forgot…). It stays until the
// red ✕ (.mx-close, the same as every window's), a click outside it, or Escape — so the note is read, not timed out
function loggingOut(): { veil: HTMLDivElement; showCard: () => Promise<void>; loggedOut: () => Promise<void> } {
  const veil = document.createElement('div');
  veil.setAttribute('role', 'status');
  veil.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;background:rgba(10,16,20,0.9);opacity:0;pointer-events:auto';
  const ring = (size: string, extra: string) => {
    const r = document.createElement('div');
    r.style.cssText = `width:${size};height:${size};border-radius:50%;background:conic-gradient(from 0deg, transparent 0deg, #22d3ee 120deg, #a78bfa 220deg, #34d399 320deg, transparent 360deg);-webkit-mask:radial-gradient(circle, transparent 58%, #000 60%);mask:radial-gradient(circle, transparent 58%, #000 60%);filter:drop-shadow(0 0 8px rgba(34,211,238,0.6));${extra}`;
    return r;
  };
  const rings = document.createElement('div');
  rings.style.cssText = 'position:relative;display:grid;place-items:center';
  const outer = ring('3.4rem', ''), inner = ring('2rem', 'position:absolute;opacity:0.7');
  rings.append(outer, inner);
  const text = document.createElement('p');
  text.textContent = 'Logging you out…'; // (it. 900, Julian) one line, start to end
  text.style.cssText = 'margin:0;font-size:0.9rem;color:#a5f3fc;font-family:inherit';
  veil.append(rings, text);
  document.body.append(veil);
  outer.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 1000, iterations: Infinity });
  inner.animate([{ rotate: '360deg' }, { rotate: '0deg' }], { duration: 1600, iterations: Infinity });

  // the window (the start site's card look, inline): ✓ in a dark disc, the title, the amber note, the red ✕ at the corner
  const card = document.createElement('div');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'mx-logout-title');
  card.style.cssText = 'position:relative;box-sizing:border-box;width:min(88vw,23rem);padding:1.6rem 1.4rem 1.4rem;border-radius:1rem;text-align:center;color:#e6ebef;font-family:inherit;border:1px solid rgba(34,211,238,0.45);background:linear-gradient(160deg,rgba(28,52,64,0.97),rgba(20,35,44,0.98));box-shadow:0 0 24px rgba(34,211,238,0.14),0 14px 30px rgba(0,0,0,0.55);opacity:0';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'mx-close mx-corner'; // (it. 593) set into the corner
  close.setAttribute('aria-label', 'Close');
  close.title = 'Close';
  close.style.setProperty('--win-r', '1rem');
  close.innerHTML = '<svg viewBox="0 0 12 12" width="15" height="15" aria-hidden="true"><path d="M2.3 2.3l7.4 7.4M9.7 2.3l-7.4 7.4" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>';
  const tick = document.createElement('div');
  tick.style.cssText = 'margin:0 auto 0.75rem;width:3.2rem;height:3.2rem;border-radius:50%;display:grid;place-items:center;background:#0a1210;border:1px solid rgba(52,211,153,0.55);box-shadow:0 0 18px rgba(52,211,153,0.35),inset 0 2px 6px rgba(0,0,0,0.6)';
  tick.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#34a85f" stroke-width="3.2"/></svg>';
  const title = document.createElement('p');
  title.id = 'mx-logout-title';
  title.textContent = 'You’re logged out';
  title.style.cssText = 'margin:0 0 0.6rem;font-size:1.05rem;font-weight:700';
  const note = document.createElement('p');
  note.style.cssText = 'margin:0;padding:0.55rem 0.75rem;border-radius:0.5rem;text-align:left;font-size:0.8rem;line-height:1.45;color:#fef3c7;border:1px solid rgba(251,191,36,0.45);background:rgba(251,191,36,0.1)';
  const strong = document.createElement('span');
  strong.textContent = 'Test application';
  strong.style.cssText = 'font-weight:600;color:#fcd34d';
  // (it. 586, Julian) one wording everywhere (Sign up too): what is kept, and where — this browser, this device
  note.append(strong, ' — you may lose your credentials. You can create a new account at any time, with any name you like. We don’t store your credentials: they’re saved only in this browser, on this device.');
  card.append(close, tick, title, note);

  // rings out, window in (springs a little); resolves when it is closed: ✕, a click outside, Escape
  const showCard = () => new Promise<void>(done => {
    rings.remove(); text.remove();
    veil.append(card);
    card.animate([{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 262, easing: 'cubic-bezier(0.34, 1.35, 0.5, 1)', fill: 'forwards' });
    close.focus({ preventScroll: true });
    let shut = false;
    const finish = () => {
      if (shut) return;
      shut = true;
      veil.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key, true);
      card.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.94)' }], { duration: 188, easing: 'ease-in', fill: 'forwards' });
      done();
    };
    const outside = (e: PointerEvent) => { if (!card.contains(e.target as Node)) finish(); };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      else if (e.key === 'Tab') { e.preventDefault(); close.focus(); } // the ✕ is the window's only control: focus stays on it
    };
    close.addEventListener('click', finish);
    veil.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key, true);
  });
  // (it. 590, Julian) a built-in account: no window — the rings keep turning and the words say it is done
  // (it. 899, Julian: on Log out the words blinked — two lines, one after the other, gone and back) the words don't pulse
  // any more and change once, softly: the old ones fade out, the new ones fade in; the rings keep turning till the end
  // (it. 900, Julian) the words stay as they are: only "Logging you out…", from start to end
  const loggedOut = async () => { /* (nothing changes) */ };
  return { veil, showCard, loggedOut };
}

// (it. 593) what Log out's question says, by what runs
// (it. 707) `doing`: what the person is about to do — log out, or go back to the Roadmap
export function logoutText(c: LogoutCtx, doing = 'log out'): ReactElement {
  const C = ({ children }: { children: ReactNode }) => <b className="text-[#66ffff]">{children}</b>;
  const W = ({ children }: { children: ReactNode }) => <b className="text-white">{children}</b>;
  switch (c.kind) {
    case 'explain': return <>The <C>{c.label}</C> explanation will stop. You can always come back and explain it again.</>;
    case 'test': return <>{c.answered > 0 ? <>You have answered <W>{c.answered}</W> of <W>{c.total}</W> questions. </> : null}If you {doing} now, this test stops and <W>your answers won’t be saved</W>. You can always come back and take it again.</>;
    case 'demo': return <><C>Show me how</C> will stop. You can always come back and watch it again.</>;
    case 'lesson': return <><C>{c.label} · Lesson {c.n}</C> will stop here. Lessons you’ve finished stay done — you can always come back and pick this one up again.</>;
    case 'tour': return <>The <C>tour</C> will stop. You can always come back and take it again.</>;
  }
}

export function LogoutButton(): ReactElement {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => { setUser(signedIn()); router.prefetch('/'); }, [router]);
  const [busy, setBusy] = useState(false);
  const out = async () => {
    if (busy) return;
    setBusy(true);
    const builtIn = isBuiltIn(signedIn()); // (asked before signing out)
    signOut();
    const { veil, showCard, loggedOut } = loggingOut();
    const ease = 'cubic-bezier(0.5, 0, 0.25, 1)';
    await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    // (it. 585) about a second of the rings, then the window — the rest waits until it is closed.
    // (it. 590, Julian) a built-in account (admin…): no window — "You've been logged out" for 2 s, then Home
    // (it. 912, Julian: quicker — ~4.2 s → ~2.4 s) the rings 0.5 s, then (a built-in account) 0.6 s more
    await wait(500);
    if (builtIn) { await loggedOut(); await wait(600); }
    else await showCard();
    // the app fades out under it, the veil darkens to the page's own dark
    // (it. 901, Julian: the Roadmap lit up a little at the end, then went) the darkening began at 0.85 while the veil
    // stood at 0.9 (it. 899) — one step brighter first. Now from where it is, a little slower, and the app under it isn't
    // faded on its own (a second layer changing under the veil): the veil alone hides it, softly
    await veil.animate([{ backgroundColor: 'rgba(10, 16, 20, 0.9)' }, { backgroundColor: 'rgba(10, 16, 20, 1)' }], { duration: 300, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    router.push('/');
    // the sign in page is there (or 3 s passed): its own entrance plays while the veil fades away slowly
    for (let t = 0; t < 3000 && !document.querySelector('.site-card'); t += 50) await wait(50);
    await wait(80);
    // (it. 899, Julian: a flicker of the background near the end) the sign in page's own entrance (the emblem fading in,
    // the title and the card sliding) used to play while the veil faded off it — under the veil it's now done at once,
    // so the veil leaves a page that's still; only the emblem's ring keeps turning
    document.getAnimations().forEach(an => { const d = an.effect?.getComputedTiming().endTime; if (typeof d === 'number' && Number.isFinite(d) && !veil.contains((an.effect as KeyframeEffect).target as Node)) an.finish(); });
    // (it. 901, Julian: a small glitch on a phone held upright, just before the start page) the page's heavy layers (the
    // emblem's mask, glow and filter — Repere R1) are drawn for the first time while still hidden: two frames and a short
    // rest under the veil, so Chrome on Android has them ready before the veil starts to lift
    await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    await wait(150);
    await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    veil.remove();
  };
  // (it. 593, Julian) something running: it all holds and Log out asks first — what stops, and that it can be done again
  const [ask, setAsk] = useState<LogoutCtx | null>(null);
  const press = () => {
    if (busy || ask) return;
    const c = logoutCtx();
    if (!c) { void out(); return; }
    hold(true); voicePause(); setAsk(c);
  };
  const stay = () => { setAsk(null); voiceResume(); hold(false); };
  const leave = () => { if (ask?.kind === 'test') dropTest(ask.op); setAsk(null); voiceHush(); void out(); };
  const label = user ? `Log out (signed in as ${user})` : 'Log out';
  return (
    <>
    {ask && (
      <TestDialog id="logout-ask" title="Log out now?" onClose={stay} ok={leave} okLabel="Yes" closeLabel="No">
        <p className="mt-3 mx-auto w-max flex items-center gap-1.5 rounded-full border border-amber-500/45 bg-amber-500/10 px-2.5 py-0.5 text-[0.75rem] font-extrabold uppercase tracking-[0.08em] text-amber-300"><svg viewBox="0 0 12 12" className="w-2.5 h-2.5" aria-hidden="true"><path d="M3 1.5h2.2v9H3zM6.8 1.5H9v9H6.8z" fill="currentColor" /></svg>Paused</p>
        <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">{logoutText(ask)}</p>
      </TestDialog>
    )}
    <button type="button" onClick={press} aria-label={label} title={label} className="mx-logout group">
      <span aria-hidden="true" className="mx-logout-plate">
        {/* (it. 539, Julian) turned 90° clockwise — the arrow points up — and bolder; (it. 540) bolder still */}
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="rotate-90">
          <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M9 8l-4 4 4 4" /><path d="M5 12h11" />
        </svg>
      </span>
      <span data-logout-label className="mx-word-wide">Log out</span>
    </button>
    </>
  );
}
