"use client";

// (it. 839, Julian — mock-ups "Export PDF") Lessons as a PDF file. Never "print": the file is made here and downloaded.
// Two buttons, each where what it exports is: on the lessons' list "Export PDF · All N lessons", in an open lesson
// "Export PDF · This lesson" (a phone: the icon and "PDF"). A window says what goes in (the breadcrumb, the lessons, the
// pages), Export PDF makes it with a pulsing bar ("Exporting lesson 4 of 15…"), then Done · Saved as <name> and Close —
// to export again, the window is opened again.
// The pages: A4, white paper; each picture with its words on a dark card, as in the lesson; a header (where it is in
// the school, the lesson) and a footer (Page n of N). For now Learn, and Show me where its examples are pages
// (Probability, Slope & Lines, Place value, Money & Time); Show me's step-by-step examples and Try it come next.
// How: the pages are laid out off the screen (the cards measured, then put on pages), each page drawn to a picture at
// 300 dpi (html-to-image), and the pictures put into a PDF (pdfWrite)
import { KeyWords } from '../../ui/KeyIcon';
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { CloseX } from '@/components/ui/CloseX';
import { TestDialog } from '../ui/dialogs';
import { DIALOG_CANCEL, DIALOG_YES } from '../testUi';
import { type LessonDef, type Page } from '../lessons/lessonExamples';
import { WorkLine } from '../lessons/work';
import { makeRound, probShowPages, type Maker } from '../probTry';
import { makeLine } from '../model/lineModel';
import { makePlace } from '../model/pvModel';
import { makeMt } from '../model/mtModel';
import { makeEf } from '../model/efModel';
import { makeTh } from '../model/thModel';
import { makeRa } from '../model/raModel';
import { makePp } from '../model/ppModel';
import { makePy } from '../model/pyModel';
import { makeFn } from '../model/fnModel';
import { makeEq } from '../model/eqModel';
import { makeSy } from '../model/syModel';
import { makeVo } from '../model/voModel';
import { makeAr } from '../model/arModel';
import { makeIv } from '../model/ivModel';
import { makeUn } from '../model/unModel';
import { makeIqQ } from '../model/iqModel';
import { g8MakeById } from '../model/g8Model';
import { fracNodes } from '../../math/inlineFrac';
import { radText } from '../../operations/grade8/pyGeo';
import { DemoCard, demoChunks, tryAnswer, tryCols, tryProbs, TryColsCard, TryProbCard, type DemoChunk, type TryCol, type TryEx, type TryProb } from './pdfDemo';
import { gradeSuffix, useGrade } from '../../roadmap/grades';
import { A4_W, jpegPdf, type PdfLink, type PdfPage, type PdfWord } from '../../../lib/pdfWrite';
import { logExport, makeStamp, type Stamp } from '../../../lib/exportStamp';
import { signedIn } from '../../../lib/accounts';
import { FOOT_ROOM, PdfStampFoot, STAMP_FOOT, STAMP_LINE } from './PdfStamp';
import { FULL_MS, PdfProgress, barReady } from './PdfProgress';
import { TotalPages, usePagesShown } from './PdfCount';
import { lessonFile } from './pdfName';
import { PdfContents, type ContentsRow } from './PdfContents';
import { HEAD, HeadName, LESSONS_CRUMB, PdfHead, crumbsOf, type Crumb } from './PdfHead';

// ——— what goes in ———
type Sec = { label: 'Learn' | 'Show me' | 'Try it'; pages: Page[]; demos?: DemoChunk[]; tries?: TryEx[] };
type Doc = { lessons: { n: number; def: LessonDef; secs: Sec[] }[]; crumb: string; crumbs: Crumb[]; file: string; title: string };
// (it. 947, Julian: every export for every topic) the topics whose Show me / Try it are questions (probTry): their kinds
// and their maker — Equal Fractions, Tenths, Ratios, Proportions, Pythagoras, Functions and Equations were missing here
// (their PDF fell through to the column operations' worked examples)
const MAKERS: [keyof LessonDef, Maker | undefined][] = [['line', makeLine as Maker], ['pv', makePlace as Maker], ['mt', makeMt as Maker], ['ef', makeEf as Maker], ['th', makeTh as Maker], ['ra', makeRa as Maker], ['pp', makePp as Maker], ['py', makePy as Maker], ['fn', makeFn as Maker], ['eq', makeEq as Maker], ['sy', makeSy as Maker], ['vo', makeVo as Maker], ['ar', makeAr as Maker], ['iv', makeIv as Maker], ['un', makeUn as Maker], ['iq', makeIqQ as Maker], ['prob', undefined]];
const sectionsOf = (def: LessonDef): Sec[] => {
  const out: Sec[] = [{ label: 'Learn', pages: def.pages?.() ?? [] }];
  const hit = MAKERS.find(([k]) => Array.isArray(def[k]));
  // (it. 1065) the five new subjects: their maker by the lesson's id
  const kinds = hit ? (def[hit[0]] as string[]) : def.g8, make = hit ? hit[1] : def.g8 ? (g8MakeById(def.id) as Maker | undefined) : undefined;
  if (def.examples && kinds) out.push({ label: 'Show me', pages: probShowPages(kinds, def.plv ?? 1, 3, make) });
  // (it. 840) the column's operations: Show me how's steps, a few to a card, beside the column as they leave it
  else if (def.examples) out.push({ label: 'Show me', pages: [], demos: demoChunks(def) });
  // (it. 841) Try it: 3 exercises to solve on the paper; their answers on the last pages
  if (def.examples && !def.noTry) out.push({ label: 'Try it', pages: [], tries: kinds ? tryProbs(makeRound(kinds, 3, def.plv ?? 1, undefined, make)) : tryCols(def) });
  return out;
};
export const schoolOf = (g: number): string => (g <= 5 ? 'Elementary School' : g <= 8 ? 'Middle School' : 'High School');
// (a lesson with a Show me: its examples, as pages or as worked columns)
const hasShow = (d: LessonDef): boolean => !!d.examples && !d.soon;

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

// (how wide a picture is drawn, words sticking out of its SVG included — as Lessons' drawnWidth)
const drawnWidth = (el: HTMLElement): number => {
  const r = el.getBoundingClientRect();
  let l = r.left, rt = r.right;
  el.querySelectorAll('svg text, svg foreignObject').forEach(t => { const b = t.getBoundingClientRect(); if (b.width) { l = Math.min(l, b.left); rt = Math.max(rt, b.right); } });
  return r.width + 2 * Math.max(0, r.left - l, rt - r.right);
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

/** a page's picture with its working: under it, or beside it when the two come out bigger so (it. 1068: under a fraction's picture the lines
 *  were too small to read; a parabola's long lines are better under it) */
function PicWork({ page }: { page: Page }): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, [p, w] = el ? Array.from(el.children).map(c => c.getBoundingClientRect()) : [];
    if (!el || !p || !w) return;
    const z = (W: number, H: number) => Math.min(1, 400 / W, 240 / H);
    if (z(p.width + 16 + w.width, Math.max(p.height, w.height)) > z(Math.max(p.width, w.width), p.height + 6 + w.height) * 1.05) { el.style.flexDirection = 'row'; el.style.gap = '16px'; }
  }, []);
  return (
    <span ref={ref} className="inline-flex flex-col items-center gap-1.5">
      {page.pic && <span className="inline-flex flex-col items-center">{page.pic}</span>}
      {!!page.work?.length && <span className="inline-flex flex-col items-center gap-1.5">{page.work.map((w, i) => <WorkLine key={i} w={w} small />)}</span>}
    </span>
  );
}

type Item = { kind: 'title'; li: number } | { kind: 'sec'; li: number; label: string } | { kind: 'step'; li: number; page: Page } | { kind: 'demo'; li: number; c: DemoChunk }
  | { kind: 'trycols'; li: number; xs: TryCol[] } | { kind: 'tryprob'; li: number; x: TryProb } | { kind: 'anstitle'; li: number } | { kind: 'ans'; li: number; lines: string[] };
// (memo: a card made once stays as it is while the next ones come — PdfDoc)
const ItemView = memo(function ItemView({ it, doc }: { it: Item; doc: Doc }): ReactElement {
  const l = doc.lessons[it.li];
  if (it.kind === 'title') return (
    <div className="pb-1">
      <div className="text-[13px] font-black uppercase tracking-[0.16em] text-violet-700">Lesson {l.n}</div>
      <div className="text-[26px] font-black leading-tight text-zinc-900">{l.def.title}</div>
      <div className="text-[14px] text-zinc-500">{fracNodes(l.def.sub)}</div>
    </div>
  );
  if (it.kind === 'demo') return <DemoCard c={it.c} Pic={Pic} />;
  if (it.kind === 'trycols') return <TryColsCard xs={it.xs} Pic={Pic} />;
  if (it.kind === 'tryprob') return <TryProbCard x={it.x} Pic={Pic} />;
  // (the answers, after every lesson: on the white paper, a lesson's under its name)
  if (it.kind === 'anstitle') return <div className="pb-1"><div className="text-[26px] font-black leading-tight text-zinc-900">Answers</div><div className="text-[14px] text-zinc-500">Try it, lesson by lesson</div></div>;
  if (it.kind === 'ans') return (
    <div className="text-[14px] leading-[1.5] text-zinc-800">
      <div className="font-black text-violet-700">Lesson {l.n} · {l.def.title}</div>
      <div className="pl-3">{it.lines.map((t, i) => <div key={i}><span className="text-zinc-500">Exercise {i + 1}:</span> <b>{radText(t)}</b></div>)}</div>
    </div>
  );
  if (it.kind === 'sec') return <div className="pt-1 text-[12px] font-black uppercase tracking-[0.18em] text-sky-700">{it.label}</div>;
  // (the picture and its words on one dark card, as in the lesson; the words in the balloon's colours)
  return (
    <div className="flex items-center gap-4 rounded-[14px] border border-[#2a2b33] bg-[#14151a] px-4 py-3">
      {(it.page.pic || it.page.work) && <div className="flex-none max-w-[400px] flex justify-center"><Pic><PicWork page={it.page} /></Pic></div>}
      <div className="flex-1 min-w-[220px] text-[15px] leading-[1.45] text-zinc-100 [&_b:not([style])]:text-[#00ccff] [text-wrap:pretty]">{fracNodes(it.page.text)}</div>
    </div>
  );
});

const PageView = memo(function PageView({ pg, k, of, items, doc, stamp }: { pg: number[]; k: number; of: number; items: Item[]; doc: Doc; stamp: Stamp | null }): ReactElement {
  const l = doc.lessons[items[pg[0]].li];
  const answers = items[pg[0]].kind === 'anstitle' || items[pg[0]].kind === 'ans';
  return (
    <div data-pdf-page={k} data-pdf-li={items[pg[0]].li} data-pdf-answers={answers || undefined} className="flex flex-col bg-white text-zinc-900" style={{ width: PW, height: PH, padding: `${PAD_Y}px ${PAD_X}px`, boxSizing: 'border-box' }}>
      <PdfHead crumbs={doc.crumbs} right={answers ? <><HeadName>Answers</HeadName><div>Try it, lesson by lesson</div></> : <><HeadName>Lesson {l.n}</HeadName><div className="font-bold text-zinc-100">{l.def.title}</div></>} />
      <div className="flex flex-col flex-1" style={{ gap: GAP }}>{pg.map(i => <ItemView key={i} it={items[i]} doc={doc} />)}</div>
      <PdfStampFoot stamp={stamp} page={k + 1} pages={of} />
    </div>
  );
});

// (it. 1125) the table of contents, from the pages as they are laid out (`pages`: each one's cards; the contents are page 1, so the
// first of these is page 2): every lesson, then the answers; of one lesson alone, its parts
const PART_ABOUT: Record<Sec['label'], string> = { Learn: 'the idea, step by step', 'Show me': 'examples, worked out', 'Try it': 'exercises for you' };
function contentsOf(doc: Doc, items: Item[], pages: number[][]): ContentsRow[] {
  const pageOf = new Map<number, number>();
  pages.forEach((pg, k) => pg.forEach(i => pageOf.set(i, k + 2)));
  const on = (i: number) => pageOf.get(i) ?? 2;
  const ans = items.findIndex(it => it.kind === 'anstitle'), end = ans < 0 ? items.length : ans;
  const rows: ContentsRow[] = [];
  if (doc.lessons.length > 1) {
    const adv = doc.lessons.some(l => l.def.part === 'advanced');
    doc.lessons.forEach((l, li) => {
      const part = l.def.part === 'advanced' ? 'Advanced' : 'Basic';
      if (adv && (li === 0 || (doc.lessons[li - 1].def.part === 'advanced') !== (l.def.part === 'advanced'))) rows.push({ group: part });
      const from = items.findIndex(it => it.kind === 'title' && it.li === li), next = items.findIndex((it, i) => i > from && it.kind === 'title');
      const at = on(from), last = on((next < 0 ? end : next) - 1);
      rows.push({ n: l.n, name: l.def.title, about: fracNodes(l.def.sub), pages: last - at + 1, at });
    });
  } else {
    const secs = items.flatMap((it, i) => (it.kind === 'sec' ? [{ i, label: it.label as Sec['label'] }] : []));
    secs.forEach((s, k) => rows.push({ n: k + 1, name: s.label, about: PART_ABOUT[s.label], pages: on((secs[k + 1]?.i ?? end) - 1) - on(s.i) + 1, at: on(s.i) }));
  }
  if (ans >= 0) rows.push({ n: '✓', tone: { bg: '#dcfce7', c: '#15803d' }, name: 'Answers', about: 'to the Try it exercises', pages: on(items.length - 1) - on(ans) + 1, at: on(ans) });
  return rows;
}

// (it. 1122) how long one go at the pages may keep the browser busy
const BUSY_MS = 40;

// the whole document, off the screen: first the cards in one column (to measure them), then put on pages
function PdfDoc({ doc, onLaid, stamp = null }: { doc: Doc; onLaid: (pages: number) => void; stamp?: Stamp | null }): ReactElement {
  const items = useMemo(() => {
    const out = doc.lessons.flatMap((l, li): Item[] => [
      { kind: 'title', li },
      ...l.secs.flatMap((s): Item[] => {
        const cols = (s.tries ?? []).filter((x): x is TryCol => x.kind === 'col'), probs = (s.tries ?? []).filter((x): x is TryProb => x.kind === 'prob');
        const body: Item[] = [...s.pages.map((page): Item => ({ kind: 'step', li, page })), ...(s.demos ?? []).map((c): Item => ({ kind: 'demo', li, c })),
          ...(cols.length ? [{ kind: 'trycols', li, xs: cols } as Item] : []), ...probs.map((x): Item => ({ kind: 'tryprob', li, x }))];
        return body.length ? [{ kind: 'sec', li, label: s.label }, ...body] : [];
      }),
    ]);
    // (the answers last, from a page of their own)
    const ans = doc.lessons.flatMap((l, li): Item[] => { const t = l.secs.find(s => s.tries?.length)?.tries ?? []; return t.length ? [{ kind: 'ans', li, lines: t.map(tryAnswer) }] : []; });
    return ans.length ? [...out, { kind: 'anstitle', li: doc.lessons.length - 1 } as Item, ...ans] : out;
  }, [doc]);
  const col = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][] | null>(null);
  // (it. 991, Julian: on his phone a page's last card ran over the stamp) room kept free above the foot (`slack`), and once
  // the pages are drawn each is checked: a card still past the foot → more room kept, the pages laid out again
  const [slack, setSlack] = useState(SLACK);
  const wrap = useRef<HTMLDivElement>(null);
  // (it. 1122, Julian: 60 pages took seconds with nothing moving) the cards, then the pages, a few at a time (`upto`: made so
  // far) — all at once they held the browser for 1–2 seconds, three times: no dots, no Cancel. Each go is as many as fit in
  // about BUSY_MS, by how long the last one took
  const [upto, setUpto] = useState(0);
  const go = useRef({ at: 0, n: 0, size: 2 });
  const again = useRef(false); // (a page ran over its foot: this count isn't the one)
  const all = pages ? pages.length : items.length;
  useLayoutEffect(() => {
    if (!pages) { if (col.current && upto) void col.current.offsetHeight; }
    else if (wrap.current) {
      let over = 0;
      for (const pg of Array.from(wrap.current.children).slice(upto >= all ? 0 : go.current.n)) over = Math.max(over, pageOver(pg as HTMLElement));
      again.current = over > 0 && slack < 400;
      if (again.current) { setSlack(x => x + over + 8); setPages(null); setUpto(0); return; }
    }
    if (upto) { const ms = Math.max(1, performance.now() - go.current.at), g = go.current; g.size = Math.max(1, Math.min(g.size * 2, 10, Math.round(((upto - g.n) * BUSY_MS) / ms))); }
  }, [pages, slack, upto, all]);
  useEffect(() => {
    if (upto >= all) return;
    const t = window.setTimeout(() => { go.current.at = performance.now(); go.current.n = upto; setUpto(Math.min(all, upto + go.current.size)); }, 0);
    return () => window.clearTimeout(t);
  }, [upto, all, pages]);
  useEffect(() => {
    if (pages || upto < items.length) return;
    let live = true;
    void (async () => {
      await document.fonts.ready;
      await new Promise(r => window.setTimeout(r, 250));
      if (!live || !col.current) return;
      const h = Array.from(col.current.children).map(c => (c as HTMLElement).offsetHeight);
      // (each lesson on a new page; a part's name kept with its first card; a card never split)
      const out: number[][] = [];
      let cur: number[] = [], used = 0;
      const brk = () => { if (cur.length) out.push(cur); cur = []; used = 0; };
      items.forEach((it, i) => {
        const need = h[i] + (cur.length ? GAP : 0) + (it.kind === 'sec' && i + 1 < items.length ? h[i + 1] + GAP : 0);
        if (((it.kind === 'title' || it.kind === 'anstitle') && cur.length) || (cur.length && used + need > ROOM - slack)) brk();
        used += h[i] + (cur.length ? GAP : 0);
        cur.push(i);
      });
      brk();
      go.current.size = 1;
      setUpto(0);
      setPages(out);
    })();
    return () => { live = false; };
  }, [items, slack, pages, upto]);
  useEffect(() => { if (pages && upto >= pages.length && !again.current) onLaid(pages.length + 1); }, [pages, upto, onLaid]);
  if (!pages) return <div ref={col} className="flex flex-col" style={{ width: PW - 2 * PAD_X }}>{items.slice(0, upto).map((it, i) => <div key={i}><ItemView it={it} doc={doc} /></div>)}</div>;
  return (
    <div>
      <PdfContents crumbs={doc.crumbs} line={doc.lessons.length === 1 ? <>Lesson {doc.lessons[0].n} · {doc.lessons[0].def.title}</> : undefined} rows={contentsOf(doc, items, pages)} pages={pages.length + 1} stamp={stamp} size={PAGE}
        note={`${doc.lessons.length > 1 ? `${doc.lessons.length} lessons · ` : ''}${pages.length + 1} pages`} />
      <div ref={wrap}>{pages.slice(0, upto).map((pg, k) => <PageView key={k} pg={pg} k={k + 1} of={pages.length + 1} items={items} doc={doc} stamp={stamp} />)}</div>
    </div>
  );
}

// ——— the window ———
type Phase = { at: 'idle' } | { at: 'run'; done: number; label: string } | { at: 'done' } | { at: 'error'; text: string };
// (it. 892, Julian) a detailed PDF sign, in relief: a white sheet (a light edge on its left, a shade along its foot) with
// its corner folded over (a shade under the fold), three grey lines of text, a red ribbon across it — PDF in white, a light
// band on its top half, its left end folded behind the sheet — and a round green badge with a white arrow down (the
// export). Its gradients get their own ids (useId): the same ids on two icons break when one of them is hidden
// (it. 906, Julian) 27px — the button only 1px taller: 2px of the icon each side hang over its line (-my-[2px])
export function PdfIcon({ size = 27 }: { size?: number }): ReactElement {
  const id = useId().replace(/:/g, '');
  const g = (n: string) => `${n}${id}`;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="shrink-0 -my-[2px] drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.6)]">
      <defs>
        <linearGradient id={g('s')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#eef1f4" /><stop offset="1" stopColor="#c6ced7" /></linearGradient>
        <linearGradient id={g('f')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7f9fb" /><stop offset="1" stopColor="#9aa4af" /></linearGradient>
        <linearGradient id={g('r')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6b60" /><stop offset="0.55" stopColor="#d6302a" /><stop offset="1" stopColor="#9a1714" /></linearGradient>
        <linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fd39a" /><stop offset="1" stopColor="#1d7a4c" /></linearGradient>
      </defs>
      {/* the sheet, its left edge lit, a shade at its foot */}
      <path d="M5.6 1.2h8.9l5.4 5.4v14.2a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2V3.2a2 2 0 0 1 2-2z" fill={`url(#${g('s')})`} stroke="#58636e" strokeWidth="0.85" />
      <path d="M4.5 3.4v17" stroke="rgba(255,255,255,0.9)" strokeWidth="0.7" strokeLinecap="round" />
      <path d="M5.2 22.1h12.6" stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" strokeLinecap="round" />
      {/* the folded corner, a shade under it */}
      <path d="M14.5 1.6 19.5 6.6 16.2 7.1z" fill="rgba(0,0,0,0.16)" />
      <path d="M14.5 1.2v3.9a1.5 1.5 0 0 0 1.5 1.5h3.9" fill={`url(#${g('f')})`} stroke="#58636e" strokeWidth="0.85" strokeLinejoin="round" />
      {/* lines of text */}
      {/* (it. 906, Julian: bigger and more detailed) four lines of text, a word lit in blue */}
      <path d="M6.6 4.2h5.4M6.6 6.2h7.6M6.6 8.2h10.2M6.6 10.2h6" stroke="#9aa5b1" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M15.8 9.6h2.2" stroke="#5aa9e6" strokeWidth="0.9" strokeLinecap="round" />
      {/* the ribbon: its left end folded behind the sheet, the band, a light top half, PDF */}
      <path d="M0.9 12.3 2.6 11.2v2.2z" fill="#6e0f0c" />
      <rect x="0.9" y="11.2" width="15.9" height="8" rx="1.3" fill={`url(#${g('r')})`} stroke="#6e0f0c" strokeWidth="0.6" />
      <rect x="1.5" y="11.7" width="14.7" height="3.3" rx="1" fill="rgba(255,255,255,0.22)" />
      <text x="8.85" y="17.55" textAnchor="middle" fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight="900" fontSize="6" letterSpacing="0.15"
        fill="#ffffff" stroke="#7a1210" strokeWidth="0.55" paintOrder="stroke" strokeLinejoin="round">PDF</text>
      {/* the export: a round green badge, a white arrow down */}
      <circle cx="19.2" cy="18.6" r="4.3" fill={`url(#${g('b')})`} stroke="#0f4f30" strokeWidth="0.7" />
      <path d="M16.4 16.9a3.6 3.6 0 0 1 5.6 0" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.6" strokeLinecap="round" />
      <path d="M19.2 16.2v4.2m-1.8-1.8 1.8 1.8 1.8-1.8" fill="none" stroke="#ffffff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const ICON = <PdfIcon />;

// (it. 879) a page drawn in grey: each pixel's brightness (Rec. 601 weights) in all three colours
export function toGrey(c: HTMLCanvasElement): void {
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const y = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]); d[i] = d[i + 1] = d[i + 2] = y; }
  ctx.putImageData(img, 0, 0);
}

function ExportWindow({ list, at, opLabel, onClose }: { list: LessonDef[]; at: number | null; opLabel: string; onClose: () => void }): ReactElement {
  const grade = useGrade();
  // (the lessons, their random numbers made once: what is measured is what is exported)
  const doc = useMemo((): Doc => {
    const pick = at === null ? list.map((def, i) => ({ def, n: i + 1 })).filter(x => !x.def.soon) : [{ def: list[at], n: at + 1 }];
    const file = lessonFile(grade, opLabel, at === null ? null : { n: at + 1, title: list[at].title });
    return {
      lessons: pick.map(x => ({ ...x, secs: sectionsOf(x.def) })),
      crumb: grade ? `${schoolOf(grade)} › ${grade}${gradeSuffix(grade)} grade › ${opLabel}` : opLabel,
      crumbs: crumbsOf(grade, opLabel, [LESSONS_CRUMB]),
      file,
      title: at === null ? `${opLabel} - all lessons` : `${opLabel} - Lesson ${at + 1}: ${list[at].title}`,
    };
  }, [list, at, opLabel, grade]);
  const [pages, setPages] = useState(0);
  const shown = usePagesShown(pages);
  const [phase, setPhase] = useState<Phase>({ at: 'idle' });
  // (it. 879, Julian) A4 in colour or in grey (a black-and-white printer; a smaller file)
  const [grey, setGrey] = useState(false);
  const slide = useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const host = useRef<HTMLDivElement | null>(null);
  const root = useRef<Root | null>(null);
  const stop = useRef(false);
  const full = useRef<(() => void) | null>(null), onFull = useCallback(() => full.current?.(), []);
  // (laid out once, when the window opens: the pages counted before Export PDF is pressed)
  useEffect(() => {
    const el = document.createElement('div');
    el.className = 'mx-pdf';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    host.current = el;
    const r = createRoot(el);
    root.current = r;
    r.render(<PdfDoc doc={doc} onLaid={setPages} />);
    return () => { stop.current = true; window.setTimeout(() => { r.unmount(); el.remove(); }, 0); };
  }, [doc]);
  const closeFn = useRef(onClose);
  useEffect(() => { closeFn.current = onClose; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !askRef.current) { e.preventDefault(); tryCloseRef.current(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const lessonsN = doc.lessons.length;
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
    setPhase({ at: 'run', done: 0, label: at === null ? `Exporting lesson 1 of ${lessonsN}…` : `Exporting page 1 of ${pages}…` });
    try {
      // (it. 989) the stamp at the moment of the export: whose, when, its code — on every page
      const st = makeStamp();
      root.current?.render(<PdfDoc doc={doc} onLaid={setPages} stamp={st} />);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const { toCanvas, getFontEmbedCSS } = await import('html-to-image');
      const els = Array.from(el.querySelectorAll<HTMLElement>('[data-pdf-page]'));
      const fontEmbedCSS = await getFontEmbedCSS(els[0]);
      const out: PdfPage[] = [];
      for (let k = 0; k < els.length; k++) {
        if (stop.current) return;
        const li = Number(els[k].dataset.pdfLi ?? 0);
        setPhase({ at: 'run', done: k, label: at === null ? (els[k].dataset.pdfAnswers ? 'Exporting the answers…' : `Exporting lesson ${li + 1} of ${lessonsN}…`) : `Exporting page ${k + 1} of ${els.length}…` });
        freezeSvgs(els[k]);
        const c = await toCanvas(els[k], { pixelRatio: DPI_RATIO, backgroundColor: '#ffffff', fontEmbedCSS, width: PW, height: PH });
        if (grey) toGrey(c);
        const blob = await new Promise<Blob | null>(res => c.toBlob(res, 'image/jpeg', 0.92));
        if (!blob) throw new Error('A page could not be drawn.');
        out.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height, words: pageWords(els[k]), links: pageLinks(els[k]) });
      }
      if (stop.current) return;
      setPhase({ at: 'run', done: els.length, label: 'Saving…' });
      // (it. 1127) the bar comes to its end first, then the file is saved
      await new Promise<void>(res => { full.current = res; window.setTimeout(res, FULL_MS); });
      if (stop.current) return;
      // (it. 990) the question still open: the file waits for the answer — Yes: nothing is saved; No: saved now
      while (askRef.current && !stop.current) await new Promise(res => window.setTimeout(res, 100));
      if (stop.current) return;
      const url = URL.createObjectURL(jpegPdf(out, doc.title));
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      logExport({ code: st.code, user: signedIn() ?? 'guest', what: doc.title, at: new Date().toISOString(), pages: els.length });
      setPhase({ at: 'done' });
    } catch {
      if (!stop.current) setPhase({ at: 'error', text: "The PDF couldn't be made. Try again." });
    }
  };
  const pct = phase.at === 'run' && pages ? Math.round((phase.done / pages) * 100) : phase.at === 'done' ? 100 : 0;
  const what = at === null ? `All ${lessonsN} lessons${list.some(d => d.part === 'advanced') ? ' (Basic + Advanced)' : ''}` : `Lesson ${at + 1} · ${list[at].title}`;
  const tries = doc.lessons.some(x => x.secs.some(s => s.tries?.length));
  const parts = doc.lessons.some(x => hasShow(x.def)) ? (tries ? 'Learn, Show me and Try it' : 'Learn and Show me') : 'Learn';
  return createPortal(
    <div className="animate-backdrop-in fixed inset-0 z-[100] flex overflow-y-auto overscroll-contain p-4 max-sm:p-2 bg-black/60 backdrop-blur-[3px]" onMouseDown={e => { if (e.target === e.currentTarget) tryClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="pdf-title" data-pdf-export
        className="animate-dialog-in relative m-auto w-full max-w-[27rem] rounded-2xl border border-[#4a5059] bg-linear-[160deg,#3b4048_0%,#272b32_38%,#1b1e23_75%,#14161a_100%] p-4 sm:p-5 text-zinc-200 text-[0.9rem] leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.5),0_1.5rem_3rem_rgba(0,0,0,0.6),0_0_0_1px_rgba(0,0,0,0.4)]">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 rounded-t-2xl bg-linear-[180deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0)_100%]" />
        {/* (Julian: 20% smaller than the Upload window's ✕ — 32 × 29; a touch screen keeps its own) */}
        <CloseX corner onClick={tryClose} />
        <h2 id="pdf-title" className="relative pr-9 text-[1.1rem] sm:text-[1.2rem] font-black leading-tight text-[#c4b5fd]">{at === null ? 'Export lessons as PDF' : 'Export this lesson as PDF'}</h2>
        <div className="relative mt-1 text-[0.78rem] text-zinc-400">{doc.crumb}</div>
        <ul className="relative mt-3 space-y-0.5">
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>A first page with the contents</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>{what}</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>{parts}</li>
          {tries && <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>Try it answers on the last {at === null ? 'pages' : 'page'}</li>}
        </ul>
        {/* (it. 888, Julian) Colour | Grey exactly as wide as Cancel · Export PDF under it, its two halves equal, Colour over
            Cancel; 24px from the last line above, 24px to the buttons. (it. 889, Julian) the two stand 10px from the window's
            right edge and its bottom edge (the same both ways); at their left, Total pages — the number big, A4 under it.
            While the pages are counted: "Working on pages" and the dots (it. 1122, PdfCount) */}
        <div className={`relative mt-6 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-6 -mr-[6px] sm:-mr-[10px] ${phase.at === 'idle' ? '-mb-[6px] sm:-mb-[10px]' : ''}`}>
          <div className="row-span-2 self-stretch flex flex-col justify-center min-w-0">
            {/* (it. 889, Julian) 25% smaller (2 → 1.5rem), etched metallic white; "Format A4", so it says what it is */}
            <TotalPages n={shown} look="bg-linear-[180deg,#ffffff_0%,#d9dee5_55%,#a9b1bb_100%] bg-clip-text text-transparent [filter:drop-shadow(0_-1px_0_rgba(0,0,0,0.75))_drop-shadow(0_1px_0_rgba(255,255,255,0.18))]" />
          </div>
          {/* (it. 890, Julian: too flat — which one is pressed?) two keys in a sunken tray (globals.css .mx-cg-*): the one not
              chosen stands up (a key with its edge under it, faded); the chosen one is pressed in — down 2px, its edge
              gone, a shade inside, its colours full, its letters bold */}
          {/* (it. 891, Julian) it slides too: a finger (phone, tablet) or the mouse held down (desktop) drawn sideways over it —
              to the right: Grey, to the left: Colour, as soon as it has moved 14px; a click still picks a half as before
              (a slide does not also click) */}
          <span role="radiogroup" aria-label="Colours" className="mx-cg-tray col-start-2 row-start-1 grid grid-cols-2 text-[0.8rem] touch-pan-y select-none"
            onPointerDown={e => { if (phase.at === 'run') return; slide.current = { x: e.clientX, id: e.pointerId, moved: false }; }}
            onPointerMove={e => {
              const sl = slide.current;
              if (!sl || sl.id !== e.pointerId) return;
              const dx = e.clientX - sl.x;
              if (Math.abs(dx) < 14) return;
              if (!sl.moved) { sl.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* (none) */ } }
              setGrey(dx > 0);
              sl.x = e.clientX;
            }}
            onPointerUp={e => { const sl = slide.current; slide.current = null; if (sl?.moved) { dragged.current = true; window.setTimeout(() => { dragged.current = false; }, 0); } void e; }}
            onPointerCancel={() => { slide.current = null; }}
            onClickCapture={e => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); dragged.current = false; } }}>
            {([['Colour', false], ['Grey', true]] as const).map(([t, g]) => (
              <button key={t} type="button" role="radio" aria-checked={grey === g} disabled={phase.at === 'run'} onClick={() => setGrey(g)}
                className={`mx-cg-key ${g ? 'k-grey' : 'k-colour'} ${grey === g ? 'is-on' : ''}`}>{t}</button>
            ))}
          </span>
          {phase.at !== 'done' && (
            <div className="col-start-2 row-start-2 flex justify-end gap-(--k-gap)">
              <button type="button" className={DIALOG_CANCEL} onClick={tryClose}><KeyWords n="close" t="Cancel" /></button>
              <button type="button" disabled={!shown || phase.at === 'run'} className={DIALOG_YES} onClick={() => void run()}><KeyWords n="download" t={phase.at === 'run' ? 'Exporting…' : 'Export PDF'} /></button>
            </div>
          )}
        </div>
        {phase.at === 'run' && (
          <div className="relative mt-4" aria-live="polite">
            <PdfProgress pct={pct} ready={barReady(phase.done, pages)} onFull={onFull} />
            <div className="mt-1.5 flex justify-between text-[0.78rem] text-zinc-300"><span>{phase.label}</span><span className="tabular-nums">{pct}%</span></div>
          </div>
        )}
        {phase.at === 'done' && <div className="relative mt-4 mx-pdf-track"><div className="mx-pdf-fill mx-pdf-full" style={{ width: '100%' }} /></div>}
        {phase.at === 'error' && <div className="relative mt-4 rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-red-300">{phase.text}</div>}
        {phase.at === 'done' && (
          <div className="relative mt-6 flex items-center gap-2.5" aria-live="polite">
            <span className="flex-none flex items-center justify-center w-8 h-8 rounded-full border-[1.5px] border-green-400 bg-green-950 text-green-400 font-black" aria-hidden="true">✓</span>
            <span className="flex-1 min-w-0">
              <span className="block font-black text-green-300">Done</span>
              <span className="block truncate text-[0.78rem] text-zinc-400" title={doc.file}>Saved as {doc.file}</span>
            </span>
            <button type="button" className={DIALOG_CANCEL} onClick={onClose}><KeyWords n="close" t="Close" /></button>
          </div>
        )}
      </div>
      {ask && (
        <TestDialog id="cancel-export" title="Do you really want to cancel this export?" oneLine onClose={() => setAsk(false)} ok={() => { stop.current = true; setAsk(false); onClose(); }} okLabel="Yes" closeLabel="No">
          The PDF is not saved yet: the pages made so far will be lost.
        </TestDialog>
      )}
    </div>,
    document.body,
  );
}

// ——— the button: on the list (`at` null — every lesson) or in a lesson (`at` its place) ———
export function ExportPdfButton({ list, at = null, opLabel }: { list: LessonDef[]; at?: number | null; opLabel: string }): ReactElement {
  const [open, setOpen] = useState(false);
  const n = list.filter(d => !d.soon).length;
  const full = at === null ? `All ${n} lessons` : 'This lesson';
  return (
    <>
      <button type="button" data-pdf-button={at === null ? 'all' : 'one'} onClick={() => setOpen(true)} title={`Export PDF · ${full}`} aria-label={`Export PDF: ${full.toLowerCase()}`}
        className="mxk mxk-mini mxk-lp shrink-0">
        {ICON}<span><span className="max-sm:hidden land:hidden">Export </span>PDF<span className="max-sm:hidden land:hidden"> · {full}</span></span>
      </button>
      {open && <ExportWindow list={list} at={at} opLabel={opLabel} onClose={() => setOpen(false)} />}
    </>
  );
}
