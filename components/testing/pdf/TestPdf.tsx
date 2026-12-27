"use client";

// (it. 948, Julian — mock-up "Test results: Export PDF", 4fc1beb2) a test's results as a PDF, for every test (the column
// tests of Addition … Fractions and the question tests of Probability … Equations). Shown on the results of a test that
// was finished or stopped (Finish test / Stop test) with at least one answer — an empty stopped test has nothing to
// export. The pages (it. 1116, Julian): how the test ended, its name, level, who, when, the time, the ring with the score; every
// question with its picture, the answer given and ✓ / ✗ (or No answer), the right one and why; the last results of the level. The window as the lessons' one: All questions | Only the missed ones, Colour | Grey, the pages counted.
// Made as the lessons' PDF (ExportPdf): the pages laid out off the screen, drawn at 300 dpi, put into a PDF
import { KeyWords } from '../../ui/KeyIcon';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { CloseX } from '@/components/ui/CloseX';
import { TestDialog } from '../ui/dialogs';
import { DIALOG_CANCEL, DIALOG_YES } from '../testUi';
import { DPI_RATIO, GAP, PAGE, PAD_X, PAD_Y, PH, PW, PdfIcon, Pic, ROOM, SLACK, freezeSvgs, pageLinks, pageOver, pageWords, schoolOf, toGrey } from './ExportPdf';
import { drawn } from '../drawn';
import { FULL_MS, PdfProgress, barReady } from './PdfProgress';
import { TotalPages, usePagesShown } from './PdfCount';
import { gradeSuffix, useGrade } from '../../roadmap/grades';
import { A4_W, jpegPdf, type PdfPage } from '../../../lib/pdfWrite';
import { logExport, makeStamp, type Stamp } from '../../../lib/exportStamp';
import { signedIn } from '../../../lib/accounts';
import { PdfStampFoot } from './PdfStamp';
import { testFile } from './pdfName';
import { PdfContents, type ContentsRow } from './PdfContents';
import { HeadName, PdfHead, TEST_CRUMB, crumbsOf, type Crumb } from './PdfHead';
import { fracNodes } from '../../math/inlineFrac';
import { ResultChart } from '../ResultChart';
import type { Ending } from '../testEnding';
import { WorkLine, isWork, samePic, type Work } from '../lessons/work';

export type TestRow = { ask: ReactNode; pic?: ReactNode; given: string | null; right: string; ok: boolean; why?: ReactNode; whyPic?: ReactNode; work?: Work[]; note?: string };
export type TestRun = { op: string; level: { label: string; color: string; what?: string }; total: number; ms: number; at: number; ending: Ending; rows: TestRow[]; hist: { at: number; score: number; total: number; ms: number }[] };
void A4_W;

const mmss = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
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
          <div className="mt-2 text-[13px] leading-[1.6]">{who() ? <>Name <b className="text-white">{who()}</b> · </> : null}{when(r.at)} · Time <b className="text-white">{mmss(r.ms)}</b> · Answered <b className="text-white">{answered} of {r.total}</b></div>
          <div className="mt-2"><ResultChart pdf score={score} total={r.total} blank={r.total - answered} /></div>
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

function TestDoc({ r, onlyMissed, crumbs, onLaid, stamp = null }: { r: TestRun; onlyMissed: boolean; crumbs: Crumb[]; onLaid: (n: number) => void; stamp?: Stamp | null }): ReactElement {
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

type Phase = { at: 'idle' } | { at: 'run'; done: number; label: string } | { at: 'done' } | { at: 'error'; text: string };
function TestWindow({ r, opLabel, onClose }: { r: TestRun; opLabel: string; onClose: () => void }): ReactElement {
  const grade = useGrade();
  const crumb = `${grade ? `${schoolOf(grade)} › ${grade}${gradeSuffix(grade)} grade › ` : ''}${opLabel} › Test · ${r.level.label}`;
  const crumbs = useMemo(() => crumbsOf(grade, opLabel, [TEST_CRUMB, { t: r.level.label, c: r.level.color }]), [grade, opLabel, r]);
  const file = testFile(grade, opLabel, r.level.label, r.at);
  const score = r.rows.filter(x => x.ok).length, missed = r.rows.length - score;
  const [onlyMissed, setOnlyMissed] = useState(false);
  const [grey, setGrey] = useState(false);
  const [pages, setPages] = useState(0);
  const shown = usePagesShown(pages);
  const [phase, setPhase] = useState<Phase>({ at: 'idle' });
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
  const host = useRef<HTMLDivElement | null>(null);
  const root = useRef<Root | null>(null);
  const stop = useRef(false);
  const full = useRef<(() => void) | null>(null), onFull = useCallback(() => full.current?.(), []);
  useEffect(() => {
    const el = document.createElement('div');
    el.className = 'mx-pdf';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    host.current = el;
    root.current = createRoot(el);
    return () => { stop.current = true; const rr = root.current; window.setTimeout(() => { rr?.unmount(); el.remove(); }, 0); };
  }, []);
  useEffect(() => { setPages(0); root.current?.render(<TestDoc r={r} onlyMissed={onlyMissed} crumbs={crumbs} onLaid={setPages} />); }, [r, onlyMissed, crumbs]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !askRef.current) { e.preventDefault(); tryCloseRef.current(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const run = async () => {
    const el = host.current;
    if (!el || !pages || phase.at === 'run') return;
    stop.current = false;
    setPhase({ at: 'run', done: 0, label: `Exporting page 1 of ${pages}…` });
    try {
      // (it. 989) the stamp at the moment of the export: whose, when, its code — on every page
      const st = makeStamp();
      root.current?.render(<TestDoc r={r} onlyMissed={onlyMissed} crumbs={crumbs} onLaid={setPages} stamp={st} />);
      await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
      const { toCanvas, getFontEmbedCSS } = await import('html-to-image');
      const els = Array.from(el.querySelectorAll<HTMLElement>('[data-pdf-page]'));
      const fontEmbedCSS = await getFontEmbedCSS(els[0]);
      const out: PdfPage[] = [];
      for (let k = 0; k < els.length; k++) {
        if (stop.current) return;
        setPhase({ at: 'run', done: k, label: `Exporting page ${k + 1} of ${els.length}…` });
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
      const url = URL.createObjectURL(jpegPdf(out, `${opLabel} - test results (${r.level.label})`));
      const a = document.createElement('a');
      a.href = url; a.download = file;
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      logExport({ code: st.code, user: signedIn() ?? 'guest', what: `${opLabel} - test results (${r.level.label})`, at: new Date().toISOString(), pages: els.length });
      setPhase({ at: 'done' });
    } catch {
      if (!stop.current) setPhase({ at: 'error', text: "The PDF couldn't be made. Try again." });
    }
  };
  const pct = phase.at === 'run' && pages ? Math.round((phase.done / pages) * 100) : phase.at === 'done' ? 100 : 0;
  const key = (on: boolean) => `mx-cg-key ${on ? 'is-on' : ''}`;
  return createPortal(
    <div className="animate-backdrop-in fixed inset-0 z-[100] flex overflow-y-auto overscroll-contain p-4 max-sm:p-2 bg-black/60 backdrop-blur-[3px]" onMouseDown={e => { if (e.target === e.currentTarget) tryClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="tpdf-title" data-test-pdf
        className="animate-dialog-in relative m-auto w-full max-w-[27rem] rounded-2xl border border-[#4a5059] bg-linear-[160deg,#3b4048_0%,#272b32_38%,#1b1e23_75%,#14161a_100%] p-4 sm:p-5 text-zinc-200 text-[0.9rem] leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1.5rem_3rem_rgba(0,0,0,0.6)]">
        <CloseX corner onClick={tryClose} />
        <h2 id="tpdf-title" className="relative pr-9 text-[1.1rem] sm:text-[1.2rem] font-black leading-tight text-[#c4b5fd]">Export the results as PDF</h2>
        <div className="relative mt-1 text-[0.78rem] text-zinc-400">{crumb}</div>
        <ul className="relative mt-3 space-y-0.5">
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>A first page with the contents</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>Score {score} / {r.total}, time {mmss(r.ms)}, the date</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>How the test ended: {r.ending.title.toLowerCase()}</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>{onlyMissed ? `The ${missed} missed` : `All ${r.total} questions`}{r.rows.some(x => x.pic) ? ', with their pictures' : ''}</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>Your answer beside the right one</li>
          {missed > 0 && <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>Why, for the {missed} that {missed === 1 ? 'is' : 'are'} not right</li>}
        </ul>
        <div className="relative mt-4 grid grid-cols-2 gap-(--k-gap) text-[0.8rem]">
          <span role="radiogroup" aria-label="Questions" className="mx-cg-tray grid grid-cols-2">
            <button type="button" role="radio" aria-checked={!onlyMissed} disabled={phase.at === 'run'} className={`${key(!onlyMissed)} k-colour`} onClick={() => setOnlyMissed(false)}>All</button>
            <button type="button" role="radio" aria-checked={onlyMissed} disabled={phase.at === 'run' || missed === 0} className={`${key(onlyMissed)} k-grey`} onClick={() => setOnlyMissed(true)}>Missed</button>
          </span>
          <span role="radiogroup" aria-label="Colours" className="mx-cg-tray grid grid-cols-2">
            <button type="button" role="radio" aria-checked={!grey} disabled={phase.at === 'run'} className={`${key(!grey)} k-colour`} onClick={() => setGrey(false)}>Colour</button>
            <button type="button" role="radio" aria-checked={grey} disabled={phase.at === 'run'} className={`${key(grey)} k-grey`} onClick={() => setGrey(true)}>Grey</button>
          </span>
        </div>
        <div className="relative mt-5 flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <TotalPages n={shown} look="text-white" />
          </div>
          {phase.at !== 'done' && (
            <div className="flex gap-(--k-gap)">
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
        {phase.at === 'error' && <div className="relative mt-4 rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-red-300">{phase.text}</div>}
        {phase.at === 'done' && (
          <div className="relative mt-5 flex items-center gap-2.5" aria-live="polite">
            <span className="flex-none flex items-center justify-center w-8 h-8 rounded-full border-[1.5px] border-green-400 bg-green-950 text-green-400 font-black" aria-hidden="true">✓</span>
            <span className="flex-1 min-w-0"><span className="block font-black text-green-300">Done</span><span className="block truncate text-[0.78rem] text-zinc-400" title={file}>Saved as {file}</span></span>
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

// the button on a test's results: only with at least one answer (an empty stopped test has nothing to export)
export function TestPdfButton({ run, opLabel }: { run: () => TestRun; opLabel: string }): ReactElement | null {
  const [open, setOpen] = useState<TestRun | null>(null);
  return (
    <>
      <button type="button" data-test-pdf-button onClick={() => setOpen(run())} title="Export PDF · Results" aria-label="Export PDF: the results"
        className="mxk mxk-push mxk-lp shrink-0">
        <PdfIcon /><span><span className="max-sm:hidden">Export </span>PDF<span className="max-sm:hidden"> · Results</span></span>
      </button>
      {open && <TestWindow r={open} opLabel={opLabel} onClose={() => setOpen(null)} />}
    </>
  );
}
