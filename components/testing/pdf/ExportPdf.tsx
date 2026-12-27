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
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { CloseX } from '@/components/ui/CloseX';
import { DIALOG_CANCEL, DIALOG_YES } from '../testUi';
import { type LessonDef } from '../lessons/lessonExamples';
import { gradeSuffix, useGrade } from '../../roadmap/grades';
import { PdfProgress, barReady } from './PdfProgress';
import { TotalPages, usePagesShown } from './PdfCount';
import { lessonFile } from './pdfName';
import { LESSONS_CRUMB, crumbsOf } from './PdfHead';
import { schoolOf } from './pdfPage';
import { PdfIcon } from './PdfIcon';
import { CancelExport, ExportDone, ExportError, Holds } from './ExportParts';
import { mountPages, useEscape, useExportRun } from './useExportRun';
import { type Doc, sectionsOf, hasShow, PdfDoc } from './LessonPages';

// ——— the window ———
const ICON = <PdfIcon />;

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
  // (it. 879, Julian) A4 in colour or in grey (a black-and-white printer; a smaller file)
  const [grey, setGrey] = useState(false);
  const slide = useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const lessonsN = doc.lessons.length;
  const { phase, pct, host, root, stop, onFull, ask, setAsk, askRef, tryClose, tryCloseRef, run } = useExportRun({
    pages, grey, title: doc.title, file: doc.file, onClose, draw: st => <PdfDoc doc={doc} onLaid={setPages} stamp={st} />,
    first: at === null ? `Exporting lesson 1 of ${lessonsN}…` : `Exporting page 1 of ${pages}…`,
    label: (el, k, of) => { const li = Number(el.dataset.pdfLi ?? 0); return at === null ? (el.dataset.pdfAnswers ? 'Exporting the answers…' : `Exporting lesson ${li + 1} of ${lessonsN}…`) : `Exporting page ${k + 1} of ${of}…`; },
  });
  // (laid out once, when the window opens: the pages counted before Export PDF is pressed)
  useEffect(() => {
    const off = mountPages(host, root, stop);
    root.current?.render(<PdfDoc doc={doc} onLaid={setPages} />);
    return off;
  }, [doc, host, root, stop]);
  useEscape(askRef, tryCloseRef);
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
          <Holds>A first page with the contents</Holds>
          <Holds>{what}</Holds>
          <Holds>{parts}</Holds>
          {tries && <Holds>Try it answers on the last {at === null ? 'pages' : 'page'}</Holds>}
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
            <PdfProgress pct={pct} label={phase.label} ready={barReady(phase.done, pages)} onFull={onFull} />
          </div>
        )}
        {phase.at === 'done' && <div className="relative mt-4 mx-pdf-track"><div className="mx-pdf-fill mx-pdf-full" style={{ width: '100%' }} /></div>}
        {phase.at === 'error' && <ExportError text={phase.text} />}
        {phase.at === 'done' && <ExportDone file={doc.file} room="mt-6" onClose={onClose} />}
      </div>
      {ask && <CancelExport no={() => setAsk(false)} yes={() => { stop.current = true; setAsk(false); onClose(); }} />}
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
