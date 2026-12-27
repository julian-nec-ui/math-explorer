"use client";

// (it. 1122, Julian) "Total pages" in the two export windows. While the pages are counted: "Working on pages" and, under it,
// five small dots close together; a metallic white light goes through them, from one to the next — each glows and is 7% bigger
// as it passes — and bounces back and forth. Then "Total pages", the number and "Format A4" come softly from above, one after
// another, and Export PDF lights up. The light goes one way at least (COUNT_MS), so a short lesson shows it too.
// (opacity and transform only: the browser goes on with it even while it is busy laying the pages out)
import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react';

const DOTS = [0, 1, 2, 3, 4];
const COUNT_MS = 480; // (one way of the light: 4 steps of --step, globals.css .mx-pdf-dots)

/** the pages to show (0: still counting): `pages` once counted, but not before the light went one way */
export function usePagesShown(pages: number): number {
  const [shown, setShown] = useState(0);
  const since = useRef(0);
  useEffect(() => {
    if (!pages) { since.current = performance.now(); setShown(0); return; }
    const t = window.setTimeout(() => setShown(pages), Math.max(0, COUNT_MS - (performance.now() - since.current)));
    return () => window.clearTimeout(t);
  }, [pages]);
  return pages ? shown : 0;
}

export function TotalPages({ n, look }: { n: number; look: string }): ReactElement {
  return (
    // (both are always there, one over the other: nothing in the window moves as one gives its place to the other)
    <span className={`mx-pdf-count relative flex flex-col ${n ? 'is-done' : ''}`} role="status">
      <span className="mx-pdf-total flex flex-col" aria-hidden={!n}>
        <span className="text-[0.68rem] font-black uppercase tracking-[0.14em] text-zinc-500">Total pages</span>
        <span className={`mt-1 text-[1.5rem] leading-none font-black tabular-nums ${look}`}>{n || '0'}</span>
        <span className="mt-1.5 text-[0.78rem] text-zinc-400">Format A4</span>
      </span>
      <span className="mx-pdf-work absolute inset-x-0 top-0 flex flex-col" aria-hidden={!!n}>
        {/* (one line; a very narrow phone: two, so it stays clear of Cancel) */}
        <span className="text-[0.78rem] leading-[1.1rem] font-bold whitespace-nowrap text-zinc-300">Working <br className="min-[380px]:hidden" />on pages</span>
        <span className="mx-pdf-dots mt-1" aria-hidden="true">{DOTS.map(k => <i key={k} style={{ '--k': k } as CSSProperties} />)}</span>
      </span>
    </span>
  );
}
