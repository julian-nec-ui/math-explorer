"use client";

// (it. 1122, Julian) "Total pages" in the two export windows. While the pages are counted: "Working on pages" and, under it,
// (it. 1124, Julian; five dots before) pages flying onto a pile: a small sheet — its corner folded, written on, a little turned
// in 3D — sets off at the left, grows as it goes over in an arc, and lands at the right. There they gather without growing: of
// the ones under it only an edge or two is seen, as in a book, and then they go out to the right. Then "Total pages", the
// number and "Format A4" come softly from above, one after another, and Export PDF lights up. It lasts a second
// at least (COUNT_MS), so a short lesson shows it too.
// How: two sheets take turns flying (.fly), three more are the pile (.pile): in each beat every one of the pile moves to the
// next one's place, and starts again as the flying one lands on it — always the same order, one over the other.
// (opacity and transform only: the browser goes on with it even while it is busy laying the pages out)
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactElement } from 'react';

// (Julian: a second at least, or with 3–5 pages it is over before it is seen) two sheets land (--beat 0.62 s, globals.css .mx-pdf-fly)
const COUNT_MS = 1300;

/** one sheet: its corner folded down, a title, lines of writing, a small triangle */
function Sheet({ id, cls, at }: { id: string; cls: string; at: number }): ReactElement {
  return (
    <span className={cls} style={{ '--i': at } as CSSProperties}><svg viewBox="0 0 26 34">
      <path d="M2.4 1.6h15.2l7 7V31.4a1.6 1.6 0 0 1-1.6 1.6H2.4a1.6 1.6 0 0 1-1.6-1.6V3.2a1.6 1.6 0 0 1 1.6-1.6z" fill="#0b0d12" opacity="0.45" />
      <path d="M2.2 0.6h15.2l7 7V30.6a1.6 1.6 0 0 1-1.6 1.6H2.2a1.6 1.6 0 0 1-1.6-1.6V2.2A1.6 1.6 0 0 1 2.2 0.6z" fill={`url(#${id}s)`} stroke="#6b7683" strokeWidth="0.7" />
      <path d="M1.5 2.8v27" stroke="#fff" strokeWidth="0.6" strokeLinecap="round" />
      <path d="M17.4 7.6 24.2 7.8 24.2 10.4z" fill="#000" opacity="0.13" />
      <path d="M17.4 0.6v5.4a1.6 1.6 0 0 0 1.6 1.6h5.4z" fill={`url(#${id}f)`} stroke="#6b7683" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M4 5.2h9.6" stroke="#7c5cf0" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M4 9.2h10.4M4 12h17M4 14.8h13.4" stroke="#8a95a3" strokeWidth="0.95" strokeLinecap="round" />
      <path d="M5 26.4V18.6l7.6 7.8z" fill="#bfe0f8" stroke="#3f86bd" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M15.6 19.4h5.4M15.6 22.2h5.4M15.6 25h3.4M4 29.2h17" stroke="#8a95a3" strokeWidth="0.95" strokeLinecap="round" />
    </svg></span>
  );
}
function Pages(): ReactElement {
  const id = useId().replace(/:/g, '');
  return (
    <span className="mx-pdf-fly mt-1" aria-hidden="true">
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#eef1f5" /><stop offset="1" stopColor="#c3cad4" /></linearGradient>
          <linearGradient id={`${id}f`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#f7f9fb" /><stop offset="1" stopColor="#95a0ac" /></linearGradient>
        </defs>
      </svg>
      {[2, 1, 0].map(k => <Sheet key={k} id={id} cls={k === 2 ? 'pile out' : 'pile'} at={k} />)}
      {[0, 1].map(k => <Sheet key={`f${k}`} id={id} cls="fly" at={k} />)}
    </span>
  );
}

/** the pages to show (0: still counting): `pages` once counted, but not before COUNT_MS */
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
        <Pages />
      </span>
    </span>
  );
}
