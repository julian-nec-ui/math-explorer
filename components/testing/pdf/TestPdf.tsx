"use client";

// (it. 948, Julian — mock-up "Test results: Export PDF", 4fc1beb2) a test's results as a PDF, for every test (the column
// tests of Addition … Fractions and the question tests of Probability … Equations). Shown on the results of a test that
// was finished or stopped (Finish test / Stop test) with at least one answer — an empty stopped test has nothing to
// export. The pages: a score card (level, score, time, the date, who), every question with its picture, the answer
// given beside the right one (✓ / ✗ / not answered), then how to solve the missed ones, then the last results of the
// level. The window as the lessons' one: All questions | Only the missed ones, Colour | Grey, the pages counted.
// Made as the lessons' PDF (ExportPdf): the pages laid out off the screen, drawn at 300 dpi, put into a PDF
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { CloseX } from '@/components/ui/CloseX';
import { TestDialog } from '../ui/dialogs';
import { DIALOG_CANCEL, DIALOG_HOVER, DIALOG_YES_SOFT, TIGHT } from '../testUi';
import { DPI_RATIO, GAP, HEAD, PAD_X, PAD_Y, PH, PW, PdfIcon, Pic, ROOM, SLACK, freezeSvgs, pageOver, pageWords, schoolOf, slug, toGrey } from './ExportPdf';
import { radText } from '../../operations/grade8/pyGeo';
import { PdfProgress } from './PdfProgress';
import { gradeSuffix, useGrade } from '../../roadmap/grades';
import { A4_W, jpegPdf, type PdfPage } from '../../../lib/pdfWrite';
import { logExport, makeStamp, type Stamp } from '../../../lib/exportStamp';
import { signedIn } from '../../../lib/accounts';
import { PdfStampFoot } from './PdfStamp';

export type TestRow = { ask: ReactNode; pic?: ReactNode; given: string | null; right: string; ok: boolean; why?: ReactNode; whyPic?: ReactNode };
export type TestRun = { op: string; level: { label: string; color: string; what?: string }; total: number; ms: number; at: number; stopped: boolean; timeUp?: boolean; rows: TestRow[]; hist: { at: number; score: number; total: number; ms: number }[] };
void A4_W;

const mmss = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const when = (at: number) => new Date(at).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
/** (it. 1068) an answer with a root: its bar drawn, as on the page */
const rt = (v: ReactNode): ReactNode => (typeof v === 'string' ? radText(v) : v);
const who = (): string => { try { return localStorage.getItem('math-explorer-user') ?? ''; } catch { return ''; } };

type Item = { kind: 'sum' } | { kind: 'sec'; label: string } | { kind: 'row'; i: number } | { kind: 'solve'; i: number } | { kind: 'hist' };
function ItemView({ it, r, crumb }: { it: Item; r: TestRun; crumb: string }): ReactElement {
  void crumb;
  const answered = r.rows.filter(x => x.given !== null).length, score = r.rows.filter(x => x.ok).length;
  if (it.kind === 'sum') return (
    <div className="flex items-center gap-6 rounded-[14px] bg-[#0f141b] px-5 py-4 text-zinc-200">
      <div className="text-center"><div className="text-[40px] font-black leading-none text-white">{score}/{r.total}</div><div className="mt-1 text-[10px] font-black tracking-[0.14em] text-zinc-400">SCORE · {Math.round((score / r.total) * 100)}%</div></div>
      <div className="flex-1 text-[13px] leading-[1.6]">
        <div>Level <b style={{ color: r.level.color }}>{r.level.label}</b>{r.level.what ? <span className="text-zinc-400"> · {r.level.what}</span> : null}</div>
        <div>Time <b className="text-white">{mmss(r.ms)}</b> · {when(r.at)}{who() ? <> · <b className="text-white">{who()}</b></> : null}</div>
        {(r.stopped || r.timeUp) && <div className="text-[#fca5a5]">{r.timeUp ? "Time's up" : 'Stopped'} after {answered} of {r.total} answers{r.total - answered ? ` · ${r.total - answered} not answered` : ''}</div>}
        <div className="mt-1.5 h-2 rounded-full bg-[#1f2937] overflow-hidden"><div className="h-full" style={{ width: `${(score / r.total) * 100}%`, background: 'linear-gradient(90deg,#22c55e,#86efac)' }} /></div>
      </div>
    </div>
  );
  if (it.kind === 'sec') return <div className="pt-1 text-[12px] font-black uppercase tracking-[0.18em] text-violet-700">{it.label}</div>;
  if (it.kind === 'hist') return (
    <table className="w-full text-[13px] text-zinc-800 border-collapse">
      <thead><tr className="text-left text-zinc-500 text-[11px] uppercase tracking-wider"><th className="py-1">Date</th><th>Score</th><th>Time</th></tr></thead>
      <tbody>{r.hist.slice(0, 10).map(h => <tr key={h.at} className="border-t border-zinc-200"><td className="py-1">{when(h.at)}</td><td className="font-bold">{h.score} / {h.total}</td><td>{mmss(h.ms)}</td></tr>)}</tbody>
    </table>
  );
  const x = r.rows[it.i], n = it.i + 1;
  const badge = <span className="flex-none grid place-items-center w-7 h-7 rounded-lg text-[12px] font-black" style={x.ok ? { background: '#14532d', color: '#86efac' } : { background: '#4c0519', color: '#fda4af' }}>{n}</span>;
  if (it.kind === 'solve') return (
    <div className="flex items-center gap-4 rounded-[14px] border border-[#2a2b33] bg-[#14151a] px-4 py-3 text-zinc-100">
      {badge}
      {x.whyPic && <div className="flex-none w-[240px] flex justify-center overflow-hidden"><Pic>{x.whyPic}</Pic></div>}
      <div className="flex-1 min-w-0 text-[14px] leading-[1.45] [&_b:not([style])]:text-[#00ccff]">{x.why ?? <>The right answer: <b style={{ color: '#86efac' }}>{rt(x.right)}</b>.</>}</div>
    </div>
  );
  return (
    <div className="flex items-center gap-4 rounded-[14px] border border-[#2a2b33] bg-[#14151a] px-4 py-3 text-zinc-100">
      {badge}
      {x.pic && <div className="flex-none w-[240px] flex justify-center overflow-hidden"><Pic>{x.pic}</Pic></div>}
      <div className="flex-1 min-w-0 text-[14px] leading-[1.45] [&_b:not([style])]:text-[#00ccff]">{x.ask}</div>
      <div className="flex-none w-[128px] text-right text-[12.5px] leading-[1.5] break-words">
        {x.given === null ? <div className="text-zinc-400">Not answered</div> : <div>Your answer <b style={{ color: x.ok ? '#86efac' : '#fda4af', textDecoration: x.ok ? undefined : 'line-through' }}>{rt(x.given)}</b>{x.ok ? ' ✓' : ''}</div>}
        {!x.ok && <div>Right answer <b style={{ color: '#86efac' }}>{rt(x.right)}</b></div>}
      </div>
    </div>
  );
}

function TestDoc({ r, onlyMissed, crumb, onLaid, stamp = null }: { r: TestRun; onlyMissed: boolean; crumb: string; onLaid: (n: number) => void; stamp?: Stamp | null }): ReactElement {
  const items = useMemo((): Item[] => {
    const idx = r.rows.map((_, i) => i).filter(i => !onlyMissed || !r.rows[i].ok);
    const missed = r.rows.map((_, i) => i).filter(i => !r.rows[i].ok);
    return [{ kind: 'sum' }, { kind: 'sec', label: onlyMissed ? 'The ones you missed' : 'The questions' }, ...idx.map((i): Item => ({ kind: 'row', i })),
      ...(missed.length ? [{ kind: 'sec', label: 'How to solve the ones you missed' } as Item, ...missed.map((i): Item => ({ kind: 'solve', i }))] : []),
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
  useEffect(() => { if (pages) onLaid(pages.length); }, [pages, onLaid]);
  if (!pages) return <div ref={col} className="flex flex-col" style={{ width: PW - 2 * PAD_X }}>{items.map((it, i) => <div key={i}><ItemView it={it} r={r} crumb={crumb} /></div>)}</div>;
  return (
    <div ref={wrap}>
      {pages.map((pg, k) => (
        <div key={k} data-pdf-page={k} className="flex flex-col bg-white text-zinc-900" style={{ width: PW, height: PH, padding: `${PAD_Y}px ${PAD_X}px`, boxSizing: 'border-box' }}>
          <div className="flex items-start justify-between gap-4 border-b border-zinc-200 text-[11px] text-zinc-500" style={{ height: HEAD - 10, marginBottom: 10 }}>
            <span>{crumb}</span><span className="font-bold text-violet-700">Test results · {r.level.label}</span>
          </div>
          <div className="flex flex-col flex-1" style={{ gap: GAP }}>{pg.map(i => <ItemView key={i} it={items[i]} r={r} crumb={crumb} />)}</div>
          <PdfStampFoot stamp={stamp} page={k + 1} pages={pages.length} />
        </div>
      ))}
    </div>
  );
}

type Phase = { at: 'idle' } | { at: 'run'; done: number; label: string } | { at: 'done' } | { at: 'error'; text: string };
function TestWindow({ r, opLabel, onClose }: { r: TestRun; opLabel: string; onClose: () => void }): ReactElement {
  const grade = useGrade();
  const crumb = `${grade ? `${schoolOf(grade)} › ${grade}${gradeSuffix(grade)} grade › ` : ''}${opLabel} › Test · ${r.level.label}`;
  const d = new Date(r.at), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  const file = `${grade ? `grade${grade}-` : ''}${slug(opLabel)}-test-${slug(r.level.label)}-${stamp}.pdf`;
  const answered = r.rows.filter(x => x.given !== null).length, score = r.rows.filter(x => x.ok).length, missed = r.rows.length - score;
  const [onlyMissed, setOnlyMissed] = useState(false);
  const [grey, setGrey] = useState(false);
  const [pages, setPages] = useState(0);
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
  useEffect(() => {
    const el = document.createElement('div');
    el.className = 'mx-pdf';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    host.current = el;
    root.current = createRoot(el);
    return () => { stop.current = true; const rr = root.current; window.setTimeout(() => { rr?.unmount(); el.remove(); }, 0); };
  }, []);
  useEffect(() => { setPages(0); root.current?.render(<TestDoc r={r} onlyMissed={onlyMissed} crumb={crumb} onLaid={setPages} />); }, [r, onlyMissed, crumb]);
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
      root.current?.render(<TestDoc r={r} onlyMissed={onlyMissed} crumb={crumb} onLaid={setPages} stamp={st} />);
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
        out.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height, words: pageWords(els[k]) });
      }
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
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>Score {score} / {r.total}, time {mmss(r.ms)}, the date{r.stopped ? ` · stopped after ${answered}` : ''}</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>{onlyMissed ? `The ${missed} missed` : `All ${r.total} questions`}{r.rows.some(x => x.pic) ? ', with their pictures' : ''}</li>
          <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>Your answer beside the right one</li>
          {missed > 0 && <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>How to solve the {missed} you missed</li>}
        </ul>
        <div className="relative mt-4 grid grid-cols-2 gap-2 text-[0.8rem]">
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
            <span className="text-[0.68rem] font-black uppercase tracking-[0.14em] text-zinc-500">Total pages</span>
            <span className="mt-1 text-[1.5rem] leading-none font-black tabular-nums text-white">{pages || '…'}</span>
            <span className="mt-1.5 text-[0.78rem] text-zinc-400">Format A4</span>
          </div>
          {phase.at !== 'done' && (
            <div className="flex gap-1.5 sm:gap-2">
              <button type="button" className={`${DIALOG_CANCEL} ${TIGHT} ${DIALOG_HOVER}`} onClick={tryClose}>Cancel</button>
              <button type="button" disabled={!pages || phase.at === 'run'} className={`${DIALOG_YES_SOFT} ${TIGHT} ${DIALOG_HOVER} inline-flex items-center gap-1.5 disabled:opacity-50`} onClick={() => void run()}><PdfIcon />{phase.at === 'run' ? 'Exporting…' : 'Export PDF'}</button>
            </div>
          )}
        </div>
        {phase.at === 'run' && (
          <div className="relative mt-4" aria-live="polite">
            <PdfProgress pct={pct} />
            <div className="mt-1.5 flex justify-between text-[0.78rem] text-zinc-300"><span>{phase.label}</span><span className="tabular-nums">{pct}%</span></div>
          </div>
        )}
        {phase.at === 'error' && <div className="relative mt-4 rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-red-300">{phase.text}</div>}
        {phase.at === 'done' && (
          <div className="relative mt-5 flex items-center gap-2.5" aria-live="polite">
            <span className="flex-none flex items-center justify-center w-8 h-8 rounded-full border-[1.5px] border-green-400 bg-green-950 text-green-400 font-black" aria-hidden="true">✓</span>
            <span className="flex-1 min-w-0"><span className="block font-black text-green-300">Done</span><span className="block truncate text-[0.78rem] text-zinc-400" title={file}>Saved as {file}</span></span>
            <button type="button" className={`${DIALOG_CANCEL} ${TIGHT} ${DIALOG_HOVER}`} onClick={onClose}>Close</button>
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
        className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-[#a78bfa] bg-[#a78bfa]/10 text-[0.72rem] font-black uppercase tracking-wider text-[#c4b5fd] whitespace-nowrap cursor-pointer hover:bg-[#a78bfa]/20">
        <PdfIcon /><span className="max-sm:hidden">Export </span>PDF<span className="max-sm:hidden"> · Results</span>
      </button>
      {open && <TestWindow r={open} opLabel={opLabel} onClose={() => setOpen(null)} />}
    </>
  );
}
