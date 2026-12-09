"use client";

// (it. 547, Julian: protection against attacks) Clickjacking: another site could show these pages inside its own,
// invisible, and trick a click. A static host (GitHub Pages) can't send the header that forbids it
// (X-Frame-Options / frame-ancestors, ignored in a <meta>), so: inside a frame of ANOTHER origin, the page hides itself
// and takes the whole window instead. Framed by our own origin (our own previews) it stays.
import { useLayoutEffect } from 'react';

export function FrameGuard(): null {
  useLayoutEffect(() => {
    if (window.top === window.self) return;
    let sameOrigin = false;
    try { sameOrigin = window.top?.location.origin === window.location.origin; } catch { sameOrigin = false; }
    if (sameOrigin) return;
    document.documentElement.style.visibility = 'hidden';
    try { if (window.top) window.top.location.href = window.location.href; } catch { /* (the frame forbids it: it stays hidden) */ }
  }, []);
  return null;
}
