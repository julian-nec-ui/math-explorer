"use client";

// (refactor step D1, moved from TestPdf.tsx as it was) What a test's PDF holds: the result, every question, the last results, laid out off
// the screen on A4 pages (TestDoc). The window that makes the file: TestPdf.tsx
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { GAP, PAGE, PAD_X, PAD_Y, PH, PW, Pic, ROOM, SLACK, pageOver } from './pdfPage';
import { drawn } from '../drawn';
import { type Stamp } from '../../../lib/exportStamp';
import { PdfStampFoot } from './PdfStamp';
import { PdfContents, type ContentsRow } from './PdfContents';
import { HeadName, PdfHead, type Crumb } from './PdfHead';
import { fracNodes } from '../../math/inlineFrac';
import { ResultChart } from '../ResultChart';
import { clock as mmss, type Ending } from '../testEnding';
import { WorkLine, isWork, samePic, type Work } from '../lessons/work';

export type TestRow = { ask: ReactNode; pic?: ReactNode; given: string | null; right: string; ok: boolean; why?: ReactNode; whyPic?: ReactNode; work?: Work[]; note?: string };
export type TestRun = { op: string; level: { label: string; color: string; what?: string }; points?: [number, number]; total: number; ms: number; at: number; ending: Ending; rows: TestRow[]; hist: { at: number; score: number; total: number; ms: number }[] };

const when = (at: number) => new Date(at).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const who = (): string => { try { return localStorage.getItem('math-explorer-user') ?? ''; } catch { return ''; } };

// (how it ended, at the head of the pages: finished green, stopped amber, out of time red)
const END_LOOK = { done: { c: '#86efac', bg: '#0f2e1d', sign: '✓' }, early: { c: '#fcd34d', bg: '#33270b', sign: '!' }, time: { c: '#fda4af', bg: '#3a0f1c', sign: '!' } };
const Sign = ({ ok, size = 22 }: { ok: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" className="flex-none" role="img" aria-label={ok ? 'Right' : 'Not right'}>
    <circle cx="11" cy="11" r="10" fill={ok ? '#1d8354' : '#a92a52'} />
    <path d={ok ? 'M6 11.4 9.6 15 16 7.6' : 'M7 7l8 8M15 7l-8 8'} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// (a line with a fraction in it: room above and under)
const tall = (s: string): CSSProperties => (/\S\/\S/.test(s) ? { lineHeight: 2.1 } : {});

type Item = { kind: 'sum' } | { kind: 'sec'; label: string } | { kind: 'row'; i: number } | { kind: 'hist' };
function ItemView({ it, r }: { it: Item; r: TestRun }): ReactElement {
  const answered = r.rows.filter(x => x.given !== null).length, score = r.rows.filter(x => x.ok).length;
  if (it.kind === 'sum') {
    const e = END_LOOK[r.ending.kind];
    return (
      // (it. 1116, Julian) the test's name, how it ended, the summary, then the ring with the score
      <div className="rounded-[14px] bg-[#0f141b] text-zinc-200 overflow-hidden">
        <div className="flex items-center gap-[10px] px-5 py-[9px] text-[13px] leading-[1.4]" style={{ background: e.bg }} data-pdf-ending={r.ending.kind}>
          <b className="flex-none grid place-items-center w-[20px] h-[20px] rounded-full text-[12px] font-black" style={{ background: e.c, color: '#0b0d10' }}>{e.sign}</b>
          <span><b style={{ color: e.c }}>{r.ending.title}.</b> {r.ending.more}</span>
        </div>
        <div className="px-5 pt-4 pb-3">
          <div className="text-[22px] font-black leading-tight text-white">{r.op} test <span style={{ color: r.level.color }}>· {r.level.label}</span></div>
          {r.level.what && <div className="text-[12.5px] text-zinc-400">{r.level.what}</div>}
          <div className="mt-2 text-[13px] leading-[1.6]">{who() ? <>Name <b className="text-white">{who()}</b> · </> : null}{when(r.at)} · {r.points && <>Points <b className="text-white">{r.points[0]} of {r.points[1]}</b> · </>}Time <b className="text-white">{mmss(r.ms)}</b> · Answered <b className="text-white">{answered} of {r.total}</b></div>
          <div className="mt-2"><ResultChart pdf points={r.points} score={score} total={r.total} blank={r.total - answered} /></div>
        </div>
      </div>
    );
  }
  if (it.kind === 'sec') return <div className="pt-1 text-[12px] font-black uppercase tracking-[0.18em] text-violet-700">{it.label}</div>;
  if (it.kind === 'hist') return (
    <table className="w-full text-[13px] text-zinc-800 border-collapse">
      <thead><tr className="text-left text-zinc-500 text-[11px] uppercase tracking-wider"><th className="py-1">Date</th><th>Score</th><th>Time</th></tr></thead>
      <tbody>{r.hist.slice(0, 10).map(h => <tr key={h.at} className="border-t border-zinc-200"><td className="py-1">{when(h.at)}</td><td className="font-bold">{h.score} / {h.total}</td><td>{mmss(h.ms)}</td></tr>)}</tbody>
    </table>
  );
  const x = r.rows[it.i], n = it.i + 1;
  // (the solved picture only when it shows more than the question's)
  const more = x.whyPic && !isWork(x.whyPic) && !samePic(x.whyPic, x.pic) ? x.whyPic : null;
  return (
    // (it. 1116, Julian) one card for each question: what was asked (with its picture), the answer given, ✓ or ✗, the right
    // answer — and, when it isn't right, why, under it
    <div className="rounded-[14px] border border-[#2a2b33] bg-[#14151a] text-zinc-100 overflow-hidden">
      <div className="flex items-center gap-4 px-4 py-[9px]">
        <span className="flex-none grid place-items-center w-7 h-7 rounded-lg text-[12px] font-black" style={x.ok ? { background: '#14532d', color: '#86efac' } : { background: '#4c0519', color: '#fda4af' }}>{n}</span>
        {x.pic && <div className="flex-none w-[240px] py-[3px] flex justify-center overflow-hidden"><Pic most={150}>{x.pic}</Pic></div>}
        <div className="flex-1 min-w-0 text-[14px] leading-[1.6] [&_b:not([style])]:text-[#00ccff]">{fracNodes(x.ask)}</div>
        <div className="flex-none w-[150px] flex items-center gap-[10px] text-[12px] leading-[1.35] break-words">
          <Sign ok={x.ok} />
          <div className="min-w-0 flex flex-col gap-[5px]">
            {x.given === null ? <b className="text-[14px]" style={{ color: '#fda4af' }}>No answer</b> : <div><span className="text-zinc-400">Your answer</span><br /><b className="text-[15px]" style={{ color: x.ok ? '#86efac' : '#fda4af', ...tall(x.given) }}>{drawn(x.given)}</b></div>}
            {x.note ? <span style={{ color: '#fda4af' }}>{x.note}</span> : !x.ok && <div><span className="text-zinc-400">Correct answer</span><br /><b className="text-[15px]" style={{ color: '#86efac', ...tall(x.right) }}>{drawn(x.right)}</b></div>}
          </div>
        </div>
      </div>
      {!x.ok && (x.why || !!x.work?.length || more) && (
        <div className="flex items-center gap-4 px-4 py-[10px] border-t border-[#2a2b33] bg-[#191b22]">
          {more && <div className="flex-none w-[200px] flex justify-center overflow-hidden"><Pic most={132}>{more}</Pic></div>}
          <div className="flex-1 min-w-0 flex flex-col gap-[5px] text-[13px] leading-[1.6] [&_b:not([style])]:text-[#00ccff]">
            <span className="text-[10px] font-black uppercase tracking-[0.14em] text-amber-300">{x.given === null ? 'How it is solved' : 'Why it is not right'}</span>
            {x.why && <div>{fracNodes(x.why)}</div>}
            {!!x.work?.length && <div className="flex flex-col items-start gap-[5px] text-[13px]">{x.work.map((w, k) => <WorkLine key={k} w={w} small />)}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

// (it. 1125) the table of contents: the result, every question (✓ / ✗, and where it is), the last results
function contentsOf(r: TestRun, items: Item[], pages: number[][]): ContentsRow[] {
  const at = (i: number) => pages.findIndex(pg => pg.includes(i)) + 2; // (the contents are page 1)
  return items.flatMap((it, i): ContentsRow[] => {
    if (it.kind === 'sum') return [{ name: 'The result', about: 'how the test ended, the score', at: at(i) }];
    if (it.kind === 'hist') return [{ name: `Your last ${r.level.label} tests`, at: at(i) }];
    if (it.kind === 'sec') return items[i + 1]?.kind === 'row' ? [{ group: it.label }] : [];
    const x = r.rows[it.i];
    return [{ n: it.i + 1, tone: x.ok ? { bg: '#dcfce7', c: '#15803d' } : { bg: '#ffe4e6', c: '#be123c' }, name: `Question ${it.i + 1}`, about: x.ok ? 'right' : x.given === null ? 'no answer' : 'not right', at: at(i) }];
  });
}

export function TestDoc({ r, onlyMissed, crumbs, onLaid, stamp = null }: { r: TestRun; onlyMissed: boolean; crumbs: Crumb[]; onLaid: (n: number) => void; stamp?: Stamp | null }): ReactElement {
  const items = useMemo((): Item[] => {
    const idx = r.rows.map((_, i) => i).filter(i => !onlyMissed || !r.rows[i].ok);
    return [{ kind: 'sum' }, { kind: 'sec', label: onlyMissed ? 'The ones you missed' : 'The questions' }, ...idx.map((i): Item => ({ kind: 'row', i })),
      ...(r.hist.length ? [{ kind: 'sec', label: `Your last ${r.level.label} tests` } as Item, { kind: 'hist' } as Item] : [])];
  }, [r, onlyMissed]);
  const col = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][] | null>(null);
  // (it. 991) room kept free above the foot; a drawn page still running past it → more room, laid out again
  const [slack, setSlack] = useState(SLACK);
  const wrap = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!pages || !wrap.current) return;
    let over = 0;
    wrap.current.querySelectorAll<HTMLElement>('[data-pdf-page]').forEach(pg => over = Math.max(over, pageOver(pg)));
    if (over > 0 && slack < 400) { setSlack(x => x + over + 8); setPages(null); }
  }, [pages, slack]);
  useEffect(() => {
    let live = true;
    setPages(null);
    void (async () => {
      await document.fonts.ready;
      await new Promise(res => window.setTimeout(res, 250));
      if (!live || !col.current) return;
      const h = Array.from(col.current.children).map(c => (c as HTMLElement).offsetHeight);
      const out: number[][] = [];
      let cur: number[] = [], used = 0;
      items.forEach((it, i) => {
        const need = h[i] + (cur.length ? GAP : 0) + (it.kind === 'sec' && i + 1 < items.length ? h[i + 1] + GAP : 0);
        if (cur.length && used + need > ROOM - slack) { out.push(cur); cur = []; used = 0; }
        used += h[i] + (cur.length ? GAP : 0);
        cur.push(i);
      });
      if (cur.length) out.push(cur);
      setPages(out);
    })();
    return () => { live = false; };
  }, [items, slack]);
  useEffect(() => { if (pages) onLaid(pages.length + 1); }, [pages, onLaid]);
  if (!pages) return <div ref={col} className="flex flex-col" style={{ width: PW - 2 * PAD_X }}>{items.map((it, i) => <div key={i}><ItemView it={it} r={r} /></div>)}</div>;
  return (
    <div>
      <PdfContents crumbs={crumbs} line="Test results" rows={contentsOf(r, items, pages)} pages={pages.length + 1} stamp={stamp} size={PAGE}
        note={`Score ${r.rows.filter(x => x.ok).length} / ${r.total} · ${when(r.at)} · ${pages.length + 1} pages`} />
      <div ref={wrap}>{pages.map((pg, k) => (
        <div key={k} data-pdf-page={k + 1} className="flex flex-col bg-white text-zinc-900" style={{ width: PW, height: PH, padding: `${PAD_Y}px ${PAD_X}px`, boxSizing: 'border-box' }}>
          <PdfHead crumbs={crumbs} right={<><HeadName>Test results</HeadName><div>Test type: <b style={{ color: r.level.color }}>{r.level.label}</b></div><div className="font-bold" style={{ color: END_LOOK[r.ending.kind].c }}>{r.ending.title}</div></>} />
          <div className="flex flex-col flex-1" style={{ gap: GAP }}>{pg.map(i => <ItemView key={i} it={items[i]} r={r} />)}</div>
          <PdfStampFoot stamp={stamp} page={k + 2} pages={pages.length + 1} />
        </div>
      ))}</div>
    </div>
  );
}
