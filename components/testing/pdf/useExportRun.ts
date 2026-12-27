"use client";

// (refactor step D1) What the two export windows (the lessons' ExportPdf.tsx, a test's TestPdf.tsx) do in the same way: the pages kept off the
// screen, the export itself — each page drawn at 300 dpi, put into a PDF, saved — and the question before it is given up
import { useCallback, useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { signedIn } from '../../../lib/accounts';
import { logExport, makeStamp, type Stamp } from '../../../lib/exportStamp';
import { jpegPdf, type PdfPage } from '../../../lib/pdfWrite';
import { FULL_MS } from './PdfProgress';
import { DPI_RATIO, PH, PW, freezeSvgs, pageLinks, pageWords, toGrey } from './pdfPage';

export type Phase = { at: 'idle' } | { at: 'run'; done: number; label: string } | { at: 'done' } | { at: 'error'; text: string };

/** the place off the screen where the pages are laid out; gives back what takes it away (a run under way stops) */
export const mountPages = (host: RefObject<HTMLDivElement | null>, root: RefObject<Root | null>, stop: RefObject<boolean>): (() => void) => {
  const el = document.createElement('div');
  el.className = 'mx-pdf';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  host.current = el;
  const r = createRoot(el);
  root.current = r;
  return () => { stop.current = true; window.setTimeout(() => { r.unmount(); el.remove(); }, 0); };
};

export function useExportRun({ pages, grey, draw, first, label, title, file, onClose }: {
  pages: number; grey: boolean; draw: (st: Stamp) => ReactElement; first: string; label: (page: HTMLElement, k: number, of: number) => string; title: string; file: string; onClose: () => void;
}) {
  const [phase, setPhase] = useState<Phase>({ at: 'idle' });
  const host = useRef<HTMLDivElement | null>(null);
  const root = useRef<Root | null>(null);
  const stop = useRef(false);
  const full = useRef<(() => void) | null>(null), onFull = useCallback(() => full.current?.(), []);
  // (it. 990, Julian) while exporting, Colour / Grey and Export PDF are off and only Cancel answers — it asks first:
  // "Do you really want to cancel this export?" (Yes stops it and closes; No goes on). The ✕, Esc and a click outside
  // ask the same. Not exporting: they close at once, as before
  const [ask, setAsk] = useState(false);
  const askRef = useRef(false);
  askRef.current = ask;
  const runningRef = useRef(false);
  runningRef.current = phase.at === 'run';
  const tryClose = () => { if (runningRef.current) setAsk(true); else onClose(); };
  const tryCloseRef = useRef(tryClose);
  tryCloseRef.current = tryClose;
  const run = async () => {
    const el = host.current;
    if (!el || !pages || phase.at === 'run') return;
    stop.current = false;
    setPhase({ at: 'run', done: 0, label: first });
    try {
      // (it. 989) the stamp at the moment of the export: whose, when, its code — on every page
      const st = makeStamp();
      root.current?.render(draw(st));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const { toCanvas, getFontEmbedCSS } = await import('html-to-image');
      const els = Array.from(el.querySelectorAll<HTMLElement>('[data-pdf-page]'));
      const fontEmbedCSS = await getFontEmbedCSS(els[0]);
      const out: PdfPage[] = [];
      for (let k = 0; k < els.length; k++) {
        if (stop.current) return;
        setPhase({ at: 'run', done: k, label: label(els[k], k, els.length) });
        freezeSvgs(els[k]);
        const c = await toCanvas(els[k], { pixelRatio: DPI_RATIO, backgroundColor: '#ffffff', fontEmbedCSS, width: PW, height: PH });
        if (grey) toGrey(c);
        const blob = await new Promise<Blob | null>(res => c.toBlob(res, 'image/jpeg', 0.92));
        if (!blob) throw new Error('A page could not be drawn.');
        out.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height, words: pageWords(els[k]), links: pageLinks(els[k]) });
      }
      if (stop.current) return;
      setPhase(p => ({ at: 'run', done: els.length, label: p.at === 'run' ? p.label : '' }));
      // (it. 1127) the bar comes to its end first, then the file is saved
      await new Promise<void>(res => { full.current = res; window.setTimeout(res, FULL_MS); });
      if (stop.current) return;
      setPhase({ at: 'run', done: els.length, label: 'Saving…' });
      // (it. 990) the question still open: the file waits for the answer — Yes: nothing is saved; No: saved now
      while (askRef.current && !stop.current) await new Promise(res => window.setTimeout(res, 100));
      if (stop.current) return;
      const url = URL.createObjectURL(jpegPdf(out, title));
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      logExport({ code: st.code, user: signedIn() ?? 'guest', what: title, at: new Date().toISOString(), pages: els.length });
      setPhase({ at: 'done' });
    } catch {
      if (!stop.current) setPhase({ at: 'error', text: "The PDF couldn't be made. Try again." });
    }
  };
  const pct = phase.at === 'run' && pages ? Math.round((phase.done / pages) * 100) : phase.at === 'done' ? 100 : 0;
  return { phase, pct, host, root, stop, onFull, ask, setAsk, askRef, tryClose, tryCloseRef, run };
}

/** Esc closes the window (asked first while it exports), unless the question is open */
export function useEscape(askRef: RefObject<boolean>, tryCloseRef: RefObject<() => void>): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !askRef.current) { e.preventDefault(); tryCloseRef.current(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [askRef, tryCloseRef]);
}
