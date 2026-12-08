"use client";

// (it. 470, Julian: on a phone the screen goes dark after a minute or two while the child watches) the screen is kept
// on — the browser's Screen Wake Lock — only while something runs by itself: an explanation, the tour, Show me or the
// lessons' Autoplay. Each of them holds it under its own name; when none does (paused, finished), it is let go and the
// phone dims as usual. The browser drops the lock when the page is hidden: it is asked for again when it comes back.
// Where the browser can't (older ones, battery saver), nothing happens

type Sentinel = { release: () => Promise<void>; released?: boolean; addEventListener?: (t: string, f: () => void) => void };
type WakeNav = Navigator & { wakeLock?: { request: (type: 'screen') => Promise<Sentinel> } };

const holders = new Set<string>();
let sentinel: Sentinel | null = null;
let asking = false;

const want = (): boolean => holders.size > 0 && typeof document !== 'undefined' && document.visibilityState === 'visible';

const sync = async (): Promise<void> => {
  if (typeof navigator === 'undefined') return;
  const wl = (navigator as WakeNav).wakeLock;
  if (!wl) return;
  if (want()) {
    if ((sentinel && !sentinel.released) || asking) return;
    asking = true;
    try {
      sentinel = await wl.request('screen');
      sentinel.addEventListener?.('release', () => { sentinel = null; });
      if (!want()) { const s = sentinel; sentinel = null; await s?.release(); }
    } catch { sentinel = null; /* refused: battery saver, not allowed — the screen dims as usual */ }
    finally { asking = false; }
  } else if (sentinel) {
    const s = sentinel;
    sentinel = null;
    try { await s.release(); } catch { /* already gone */ }
  }
};

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { void sync(); });

export const wakeHold = (name: string, on: boolean): void => {
  if (on) holders.add(name); else holders.delete(name);
  void sync();
};
