"use client";

// (it. 948, Julian — mock-up "Test results: Export PDF", 4fc1beb2) a test's results as a PDF, for every test (the column
// tests of Addition … Fractions and the question tests of Probability … Equations). Shown on the results of a test that
// was finished or stopped (Finish test / Stop test) with at least one answer — an empty stopped test has nothing to
// export. The pages (it. 1116, Julian): how the test ended, its name, level, who, when, the time, the ring with the score; every
// question with its picture, the answer given and ✓ / ✗ (or No answer), the right one and why; the last results of the level. The window as the lessons' one: All questions | Only the missed ones, Colour | Grey, the pages counted.
// Made as the lessons' PDF (ExportPdf): the pages laid out off the screen, drawn at 300 dpi, put into a PDF
import { KeyWords } from '../../ui/KeyIcon';
import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { CloseX } from '@/components/ui/CloseX';
import { DIALOG_CANCEL, DIALOG_YES } from '../testUi';
import { schoolOf } from './pdfPage';
import { PdfIcon } from './PdfIcon';
import { CancelExport, ExportDone, ExportError, Holds } from './ExportParts';
import { mountPages, useEscape, useExportRun } from './useExportRun';
import { PdfProgress, barReady } from './PdfProgress';
import { TotalPages, usePagesShown } from './PdfCount';
import { gradeSuffix, useGrade } from '../../roadmap/grades';
import { testFile } from './pdfName';
import { TEST_CRUMB, crumbsOf } from './PdfHead';
import { clock as mmss } from '../testEnding';
import { type TestRun, TestDoc } from './TestPages';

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
  const { phase, pct, host, root, stop, onFull, ask, setAsk, askRef, tryClose, tryCloseRef, run } = useExportRun({
    pages, grey, title: `${opLabel} - test results (${r.level.label})`, file, onClose, draw: st => <TestDoc r={r} onlyMissed={onlyMissed} crumbs={crumbs} onLaid={setPages} stamp={st} />,
    first: `Exporting page 1 of ${pages}…`, label: (_, k, of) => `Exporting page ${k + 1} of ${of}…`,
  });
  useEffect(() => mountPages(host, root, stop), [host, root, stop]);
  useEffect(() => { setPages(0); root.current?.render(<TestDoc r={r} onlyMissed={onlyMissed} crumbs={crumbs} onLaid={setPages} />); }, [r, onlyMissed, crumbs, root]);
  useEscape(askRef, tryCloseRef);
  const key = (on: boolean) => `mx-cg-key ${on ? 'is-on' : ''}`;
  return createPortal(
    <div className="animate-backdrop-in fixed inset-0 z-[100] flex overflow-y-auto overscroll-contain p-4 max-sm:p-2 bg-black/60 backdrop-blur-[3px]" onMouseDown={e => { if (e.target === e.currentTarget) tryClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="tpdf-title" data-test-pdf
        className="animate-dialog-in relative m-auto w-full max-w-[27rem] rounded-2xl border border-[#4a5059] bg-linear-[160deg,#3b4048_0%,#272b32_38%,#1b1e23_75%,#14161a_100%] p-4 sm:p-5 text-zinc-200 text-[0.9rem] leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1.5rem_3rem_rgba(0,0,0,0.6)]">
        <CloseX corner onClick={tryClose} />
        <h2 id="tpdf-title" className="relative pr-9 text-[1.1rem] sm:text-[1.2rem] font-black leading-tight text-[#c4b5fd]">Export the results as PDF</h2>
        <div className="relative mt-1 text-[0.78rem] text-zinc-400">{crumb}</div>
        <ul className="relative mt-3 space-y-0.5">
          <Holds>A first page with the contents</Holds>
          <Holds>Score {score} / {r.total}, time {mmss(r.ms)}, the date</Holds>
          <Holds>How the test ended: {r.ending.title.toLowerCase()}</Holds>
          <Holds>{onlyMissed ? `The ${missed} missed` : `All ${r.total} questions`}{r.rows.some(x => x.pic) ? ', with their pictures' : ''}</Holds>
          <Holds>Your answer beside the right one</Holds>
          {missed > 0 && <Holds>Why, for the {missed} that {missed === 1 ? 'is' : 'are'} not right</Holds>}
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
            <PdfProgress pct={pct} label={phase.label} ready={barReady(phase.done, pages)} onFull={onFull} />
          </div>
        )}
        {phase.at === 'error' && <ExportError text={phase.text} />}
        {phase.at === 'done' && <ExportDone file={file} room="mt-5" onClose={onClose} />}
      </div>
      {ask && <CancelExport no={() => setAsk(false)} yes={() => { stop.current = true; setAsk(false); onClose(); }} />}
    </div>,
    document.body,
  );
}

// the button on a test's results. (it. 1168, Julian) `empty`: not one question answered, there is nothing to export: it is off
export function TestPdfButton({ run, opLabel, empty }: { run: () => TestRun; opLabel: string; empty: boolean }): ReactElement | null {
  const [open, setOpen] = useState<TestRun | null>(null);
  return (
    <>
      <button type="button" data-test-pdf-button disabled={empty} onClick={() => setOpen(run())} title={empty ? 'Nothing to export: no question was answered' : 'Export PDF · Results'} aria-label="Export PDF: the results"
        className="mxk mxk-push mxk-lp shrink-0">
        <PdfIcon /><span><span className="max-sm:hidden">Export </span>PDF<span className="max-sm:hidden"> · Results</span></span>
      </button>
      {open && <TestWindow r={open} opLabel={opLabel} onClose={() => setOpen(null)} />}
    </>
  );
}
