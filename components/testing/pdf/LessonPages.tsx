"use client";

// (refactor step D1, moved from ExportPdf.tsx as it was) What the lessons' PDF holds: the lessons' parts, their cards, laid out off the
// screen on A4 pages (PdfDoc), and the contents page's rows. The window that makes the file: ExportPdf.tsx
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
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
import { g8MakeById } from '../model/askMakers';
import { fracNodes } from '../../math/inlineFrac';
import { radText } from '../../operations/grade8/pyGeo';
import { DemoCard, demoChunks, tryAnswer, tryCols, tryProbs, TryColsCard, TryProbCard, type DemoChunk, type TryCol, type TryEx, type TryProb } from './pdfDemo';
import { type Stamp } from '../../../lib/exportStamp';
import { PdfStampFoot } from './PdfStamp';
import { PdfContents, type ContentsRow } from './PdfContents';
import { HeadName, PdfHead, type Crumb } from './PdfHead';
import { PW, PH, PAD_X, PAD_Y, GAP, PAGE, ROOM, SLACK, pageOver, Pic } from './pdfPage';

// ——— what goes in ———
type Sec = { label: 'Learn' | 'Show me' | 'Try it'; pages: Page[]; demos?: DemoChunk[]; tries?: TryEx[] };
export type Doc = { lessons: { n: number; def: LessonDef; secs: Sec[] }[]; crumb: string; crumbs: Crumb[]; file: string; title: string };
// (it. 947, Julian: every export for every topic) the topics whose Show me / Try it are questions (probTry): their kinds
// and their maker — Equal Fractions, Tenths, Ratios, Proportions, Pythagoras, Functions and Equations were missing here
// (their PDF fell through to the column operations' worked examples)
const MAKERS: [keyof LessonDef, Maker | undefined][] = [['line', makeLine as Maker], ['pv', makePlace as Maker], ['mt', makeMt as Maker], ['ef', makeEf as Maker], ['th', makeTh as Maker], ['ra', makeRa as Maker], ['pp', makePp as Maker], ['py', makePy as Maker], ['fn', makeFn as Maker], ['eq', makeEq as Maker], ['sy', makeSy as Maker], ['vo', makeVo as Maker], ['ar', makeAr as Maker], ['iv', makeIv as Maker], ['un', makeUn as Maker], ['iq', makeIqQ as Maker], ['prob', undefined]];
export const sectionsOf = (def: LessonDef): Sec[] => {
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
// (a lesson with a Show me: its examples, as pages or as worked columns)
export const hasShow = (d: LessonDef): boolean => !!d.examples && !d.soon;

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
export function PdfDoc({ doc, onLaid, stamp = null }: { doc: Doc; onLaid: (pages: number) => void; stamp?: Stamp | null }): ReactElement {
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
