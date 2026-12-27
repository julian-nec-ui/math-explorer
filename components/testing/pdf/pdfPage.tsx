"use client";

// (refactor step D1, moved from ExportPdf.tsx as it was) The A4 page every PDF is made of, lessons' and tests': its size, a
// picture grown to its place, what is read off a drawn page (words, links), and what is done to it before it is drawn
import { useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { A4_W, type PdfLink, type PdfWord } from '../../../lib/pdfWrite';
import { FOOT_ROOM, STAMP_FOOT, STAMP_LINE } from './PdfStamp';
import { HEAD } from './PdfHead';
import { drawnWidth } from '../picFit';

export const schoolOf = (g: number): string => (g <= 5 ? 'Elementary School' : g <= 8 ? 'Middle School' : 'High School');

// ——— the A4 page: 794 × 1123 CSS pixels (96 a inch) ———
// (it. 989) FOOT: the stamp's room (PdfStampFoot: whose, when, the export code, the QR code) — was 28
export const PW = 794, PH = 1123, PAD_X = 44, PAD_Y = 40, FOOT = STAMP_FOOT + STAMP_LINE, GAP = 12;
/** a page's size and its margins, for the first page (PdfContents) */
export const PAGE = { w: PW, h: PH, x: PAD_X, y: PAD_Y };
export const ROOM = PH - 2 * PAD_Y - HEAD - FOOT;
// (it. 991) room kept free above the foot at first, and how far a drawn page's content runs past its foot (0: it fits)
export const SLACK = 16;
export function pageOver(pg: HTMLElement): number {
  const body = pg.children[1] as HTMLElement | undefined, foot = pg.lastElementChild as HTMLElement | null;
  if (!body || !foot) return 0;
  const top = foot.getBoundingClientRect().top;
  let bottom = 0;
  for (const c of Array.from(body.children)) bottom = Math.max(bottom, c.getBoundingClientRect().bottom);
  return Math.max(0, Math.ceil(bottom - top + FOOT_ROOM));
}
export const DPI_RATIO = 300 / 96;

// (Julian: the text selectable) a page's words, each where it is drawn — the graphs' numbers and labels too —, for the
// PDF's invisible text over the picture: its box on the page (in points), its size, and how much Helvetica must be
// stretched to cover it
export const pageWords = (el: HTMLElement): PdfWord[] => {
  const pr = el.getBoundingClientRect(), f = A4_W / PW;
  const ctx = document.createElement('canvas').getContext('2d');
  const range = document.createRange();
  const out: PdfWord[] = [];
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Node[] = [];
  for (let n = tw.nextNode(); n; n = tw.nextNode()) nodes.push(n);
  nodes.forEach((n, ni) => {
    const parent = n.parentElement, t = n.textContent ?? '';
    if (!parent || !t.trim()) return;
    const cs = getComputedStyle(parent);
    if (cs.visibility === 'hidden' || cs.opacity === '0') return;
    for (const m of t.matchAll(/\S+/g)) {
      range.setStart(n, m.index);
      range.setEnd(n, m.index + m[0].length);
      const r = range.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const s = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0];
      const size = r.height * 0.85 * f;
      let tz = 100;
      if (ctx) { ctx.font = `${size}px Helvetica, Arial, sans-serif`; const mw = ctx.measureText(s).width; if (mw > 0) tz = Math.max(20, Math.min(400, ((r.width * f) / mw) * 100)); }
      // (a space after it only where the words have one: "m, the slope" copies as it is written, not "m , the slope")
      const end = m.index + m[0].length;
      const sp = end < t.length ? /\s/.test(t[end]) : /^\s/.test(nodes[ni + 1]?.textContent ?? ' ');
      out.push({ x: (r.left - pr.left) * f, y: (r.bottom - pr.top - r.height * 0.2) * f, size, tz, s: sp ? `${s} ` : s });
    }
  });
  return out;
};

/** (it. 1126) the places of a page that jump to another one: what has data-pdf-to, the page's number (the rows of the contents) */
export const pageLinks = (el: HTMLElement): PdfLink[] => {
  const pr = el.getBoundingClientRect(), f = A4_W / PW;
  return Array.from(el.querySelectorAll<HTMLElement>('[data-pdf-to]'), a => { const r = a.getBoundingClientRect(); return { x: (r.left - pr.left) * f, y: (r.top - pr.top) * f, w: r.width * f, h: r.height * f, to: Number(a.dataset.pdfTo) }; });
};

// (html-to-image copies an <svg> whole, as it is written: what its parts look like by their classes (the page's styles)
// and by its own <style> isn't in the drawn copy, and the motions in that <style> start over there — the points and
// lines that come in with a motion were drawn invisible. So, before a page is drawn: each part's look, as it is now that
// every motion has ended, written on the part itself, and the pictures' <style>s taken out)
const SVG_LOOK = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'visibility', 'display', 'transform', 'transform-origin', 'transform-box', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor', 'dominant-baseline', 'paint-order', 'filter'];
export const freezeSvgs = (page: HTMLElement): void => {
  const parts = Array.from(page.querySelectorAll<SVGElement>('svg *')).filter(e => e.tagName.toLowerCase() !== 'style');
  const looks = parts.map(e => { const cs = getComputedStyle(e); return SVG_LOOK.map(p => [p, cs.getPropertyValue(p)] as const); });
  parts.forEach((e, i) => { looks[i].forEach(([p, v]) => { if (v) e.style.setProperty(p, v); }); e.style.setProperty('animation', 'none'); e.style.setProperty('transition', 'none'); });
  page.querySelectorAll('svg style').forEach(st => st.remove());
};

export function Pic({ children, most = 240 }: { children: ReactNode; most?: number }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  // (never wider than its place on the card)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // (and not taller than 240px, or `most`: three cards a page, a lesson's pictures not spread over more paper than needed)
    // (in a narrower place — three exercises side by side —: its width)
    const room = Math.min(400, el.parentElement?.clientWidth ?? 400);
    const zOf = (m: number) => Math.min(1, room / drawnWidth(el), m / el.getBoundingClientRect().height);
    // (it. 1116) a graph's little numbers: kept readable — then up to 240px (the solids' letters are big enough)
    const small = Math.min(99, ...Array.from(el.querySelectorAll('svg text'), t => t.getBoundingClientRect().height).filter(h => h > 0));
    const z = !el.querySelector('[data-vo-fig]') && small * zOf(most) < 9 ? zOf(240) : zOf(most);
    if (z < 1) el.style.zoom = String(z);
  }, [most]);
  return <div ref={ref}>{children}</div>;
}

// (it. 879) a page drawn in grey: each pixel's brightness (Rec. 601 weights) in all three colours
export function toGrey(c: HTMLCanvasElement): void {
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const y = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]); d[i] = d[i + 1] = d[i + 2] = y; }
  ctx.putImageData(img, 0, 0);
}
