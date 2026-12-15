"use client";

// (it. 763, Julian) "How it works": the site's short tour, like a film's trailer — first what is most striking, then how
// the app is used. Opened from the button after LEARN • EXPLAIN • EXPLORE (and on a phone under the words beside the
// title). The window and the voice are loaded only when it is first opened (or the pointer comes over its button), so
// the start page stays as light as it was on a phone
import dynamic from 'next/dynamic';
import { useEffect, useState, type ReactElement } from 'react';
// (the window's styles with the page's own — small; loaded with the window they could be lost when it was reloaded)
import './tour.css';

const HowItWorks = dynamic(() => import('./HowItWorks'), { ssr: false });
const OPEN = 'mx-tour-open';
export const openTour = (): void => { window.dispatchEvent(new Event(OPEN)); };
export const prefetchTour = (): void => { void import('./HowItWorks'); };

export function TourHost(): ReactElement | null {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setOpen(true);
    window.addEventListener(OPEN, f);
    return () => window.removeEventListener(OPEN, f);
  }, []);
  return open ? <HowItWorks onClose={() => setOpen(false)} /> : null;
}
