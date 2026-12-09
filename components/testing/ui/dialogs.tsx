"use client";

// (it. 494, refactor) the test's dialogs, moved out of testUi.tsx unchanged
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { LEVELS } from '../additionModel';
import { type AdditionTest } from '../useAdditionTest';
import { discardProbUnfinished, loadProbUnfinished, type ProbUnfinished } from '../../../lib/testStore';
import { START_TEST, TIGHT, CLOSE, DIALOG_HOVER, Fit } from '../testUi';

// The test's dialogs (Julian): modal — a dark metal window (a gradient, a light top edge, a sheen) over a dimmed,
// blurred page. × (top right), the red button, Esc or a click outside it close it (back to the test); the green button
// does what it asks. Both darken under the pointer. The red one has the keyboard at first (the safe answer)
// `oneLine` (Julian, Cancel test): the title on one line — a wider window, on a phone the title on its own line under the
// sign, and if it still doesn't fit it is zoomed down (the browser's smallest font is too big for it on a phone)
export function TestDialog({ id, title, onClose, ok, okLabel, closeLabel, close, focusOk = false, oneLine = false, icon = '!', children }: { id: string; title: string; onClose: () => void; ok: () => void; okLabel: string; closeLabel?: string; close?: () => void; focusOk?: boolean; oneLine?: boolean; icon?: string; children: ReactNode }): ReactElement {
  const closeRef = useRef<HTMLButtonElement>(null);
  // (without a Close button — a help — the ok button gets the focus)
  const okRef = useRef<HTMLButtonElement>(null);
  // (once, when it opens: the test's clock re-renders it ten times a second)
  const closeFn = useRef(onClose);
  useEffect(() => { closeFn.current = onClose; });
  useEffect(() => {
    ((focusOk ? okRef.current : null) ?? closeRef.current ?? okRef.current)?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); closeFn.current(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return createPortal(
    <div className="animate-backdrop-in fixed inset-0 z-[100] flex overflow-y-auto overscroll-contain p-4 max-sm:p-2 bg-black/60 backdrop-blur-[3px]" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`}
        className={`animate-dialog-in relative m-auto w-full ${oneLine ? 'max-w-[36rem]' : 'max-w-[27rem]'} rounded-2xl border border-[#4a5059] bg-linear-[160deg,#3b4048_0%,#272b32_38%,#1b1e23_75%,#14161a_100%] p-4 sm:p-6 text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.5),0_1.5rem_3rem_rgba(0,0,0,0.6),0_0_0_1px_rgba(0,0,0,0.4)]`}>
        {/* the metal's sheen: a soft light band across the top */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 rounded-t-2xl bg-linear-[180deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0)_100%]" />
        <button type="button" aria-label="Close" title="Close" onClick={onClose}
          className="absolute z-10 top-3 right-3 flex items-center justify-center w-8 h-8 rounded-full border border-[#4a5059] bg-linear-[180deg,#3a3f46,#23262c] text-zinc-300 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_4px_rgba(0,0,0,0.4)] hover:text-white hover:brightness-125 active:scale-95 transition-[filter,transform]">
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
        <div className={`relative flex items-center gap-3 ${oneLine ? 'max-sm:flex-col max-sm:items-start sm:pr-9' : 'pr-9'}`}>
          <span aria-hidden="true" className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-amber-500/60 bg-amber-500/15 text-amber-300 text-xl font-black shadow-[0_0_14px_rgba(245,158,11,0.3)]"><span className="-translate-x-[0.045rem]" style={{ textShadow: '0.6px 0 0 currentColor, -0.6px 0 0 currentColor' }}>{icon}</span></span>
          {oneLine ? (
            <div className="min-w-0 flex-1 max-sm:w-full">
              <Fit dep={title}><h2 id={`${id}-title`} className="text-[1.15rem] sm:text-[1.3rem] font-black leading-tight text-white whitespace-nowrap">{title}</h2></Fit>
            </div>
          ) : (
            <h2 id={`${id}-title`} className="text-[1.15rem] sm:text-[1.3rem] font-black leading-tight text-white">{title}</h2>
          )}
        </div>
        <div id={`${id}-text`} className="relative">{children}</div>
        <div className="relative mt-5 flex flex-wrap justify-end gap-1.5 sm:gap-2">
          <button ref={okRef} type="button" className={`${START_TEST} ${TIGHT} ${DIALOG_HOVER} min-w-[4.5rem]`} onClick={ok}>{okLabel}</button>
          {closeLabel && <button ref={closeRef} type="button" className={`${CLOSE} ${TIGHT} ${DIALOG_HOVER} min-w-[4.5rem]`} onClick={close ?? onClose}>{closeLabel}</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
// Back to Learning while a test or a Show me how is under way (Julian): asked first, in the same dialog as Cancel test —
// the title on one line; Yes (green) leaves (the test is cancelled, nothing saved / the demo stops), No (red) stays
// `toTesting` (Julian, it. 314): ← Back to Testing — back to the test's set-up, not to Learning
export function LeaveTestDialog({ t, onStay, onLeave, toLabel, fromLabel = 'Addition', toTesting = false, count }: { t: AdditionTest; onStay: () => void; onLeave: () => void; toLabel?: string; fromLabel?: string; toTesting?: boolean; count?: { answered: number; total: number } }): ReactElement {
  // (it. 493) Probabilities' own test: its count, not the shared test's
  const answered = count ? count.answered : t.answered, total = count ? count.total : t.questions.length;
  // (Julian, it. 277) the question says where to: back to Learning here, or on to another operation (`toLabel`)
  const where = toLabel ? <>go to <b className="text-white">{toLabel}</b></> : toTesting ? <>go back to <b className="text-white">Testing</b></> : <>go to Learning</>;
  return t.demo && !count ? (
    <TestDialog id="leave-demo" title={toLabel ? `Stop Show me how and go to ${toLabel}?` : 'Do you want to exit this window?'} oneLine onClose={onStay} ok={onLeave} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300"><b className="text-[#66ffff]">Show me how</b> window will stop{toLabel ? <> and you {where}</> : null}. You can watch it again anytime.</p>
    </TestDialog>
  ) : (
    <TestDialog id="leave-test" title={toLabel ? `Leave the ${fromLabel} test and go to ${toLabel}?` : 'Do you really want to leave this test?'} oneLine onClose={onStay} ok={onLeave} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">
        {answered > 0
          ? <>You have answered <b className="text-white">{answered}</b> of <b className="text-white">{total}</b> questions. If you {where} now, the current test stops here and nothing gets saved.</>
          : <>If you {where} now, the current test stops here and nothing gets saved.</>}
      </p>
    </TestDialog>
  );
}

// (Julian, it. 226) a test left unfinished — the page closed or reloaded during it — offered back when the page opens:
// Continue (green) picks it up where it stopped, answers and clock; Discard (red) drops it; X / Esc / outside: later
// (it stays saved, offered again next time)
export function ResumeTestDialog({ t, onContinue }: { t: AdditionTest; onContinue: () => void }): ReactElement | null {
  const u = t.pending;
  const [hidden, setHidden] = useState(false);
  if (!u || hidden) return null;
  const done = u.answers.filter(v => v !== null && v !== undefined).length;
  const level = LEVELS.find(l => l.id === u.level);
  return (
    <TestDialog id="resume-test" title="Continue your unfinished test?" oneLine onClose={() => setHidden(true)} ok={onContinue} okLabel="Continue" closeLabel="Discard" close={t.discardPending} focusOk>
      {/* (Julian, it. 228) in short lines that never leave a word alone on a line: the groups kept together (nowrap),
          the lines balanced (text-wrap: balance) — on a phone too */}
      <div className="mt-3 flex flex-col items-center gap-2 text-center text-[0.95rem] leading-relaxed text-zinc-300 [text-wrap:balance]">
        <p>You left a <b style={{ color: level?.color }}>{level?.label}</b> test before finishing it.</p>
        <p className="flex flex-wrap justify-center gap-x-3 gap-y-1">
          <span className="whitespace-nowrap rounded-full border border-zinc-600/70 bg-black/25 px-2.5 py-0.5"><b className="text-white">{done}</b> of <b className="text-white">{u.questions.length}</b> answered</span>
          <span className="whitespace-nowrap rounded-full border border-zinc-600/70 bg-black/25 px-2.5 py-0.5">time <b className="text-white">{(() => { const sec = Math.round(u.elapsedMs / 1000), m = Math.floor(sec / 60); return m ? `${m} min ${sec % 60} s` : `${sec} s`; })()}</b></span>
        </p>
        <p><span className="whitespace-nowrap"><b className="text-[#66ffff]">Continue</b> goes on</span> <span className="whitespace-nowrap">where you stopped.</span></p>
        <p><span className="whitespace-nowrap"><b className="text-[#ff5c93]">Discard</b> drops it —</span> <span className="whitespace-nowrap">nothing is saved.</span></p>
      </div>
    </TestDialog>
  );
}

// (it. 492, Julian) Probabilities' test left unfinished: offered back on opening, as the others' (ResumeTestDialog)
export function ProbResumeDialog({ onContinue }: { onContinue: () => void }): ReactElement | null {
  const [u, setU] = useState<ProbUnfinished | null>(null);
  useEffect(() => { const id = window.setTimeout(() => setU(loadProbUnfinished()), 0); return () => window.clearTimeout(id); }, []);
  if (!u) return null;
  const sec = Math.round(u.elapsedMs / 1000), m = Math.floor(sec / 60);
  return (
    <TestDialog id="resume-prob-test" title="Continue your unfinished test?" oneLine onClose={() => setU(null)} ok={() => { setU(null); onContinue(); }} okLabel="Continue" closeLabel="Discard" close={() => { discardProbUnfinished(); setU(null); }} focusOk>
      <div className="mt-3 flex flex-col items-center gap-2 text-center text-[0.95rem] leading-relaxed text-zinc-300 [text-wrap:balance]">
        <p>You left a <b style={{ color: u.color }}>{u.label}</b> Probabilities test before finishing it.</p>
        <p className="flex flex-wrap justify-center gap-x-3 gap-y-1">
          <span className="whitespace-nowrap rounded-full border border-zinc-600/70 bg-black/25 px-2.5 py-0.5"><b className="text-white">{u.index}</b> of <b className="text-white">{u.total}</b> answered</span>
          <span className="whitespace-nowrap rounded-full border border-zinc-600/70 bg-black/25 px-2.5 py-0.5">time <b className="text-white">{m ? `${m} min ${sec % 60} s` : `${sec} s`}</b></span>
        </p>
        <p><span className="whitespace-nowrap"><b className="text-[#66ffff]">Continue</b> goes on</span> <span className="whitespace-nowrap">where you stopped.</span></p>
        <p><span className="whitespace-nowrap"><b className="text-[#ff5c93]">Discard</b> drops it —</span> <span className="whitespace-nowrap">nothing is saved.</span></p>
      </div>
    </TestDialog>
  );
}

// back from a lesson while its examples play: asked first
export function LeaveLessonDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }): ReactElement {
  return (
    <TestDialog id="leave-lesson" title="Leave this lesson?" oneLine onClose={onStay} ok={onLeave} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">The examples stop and you go back to the <b className="text-[#66ffff]">lessons</b>. You can come back to it anytime.</p>
    </TestDialog>
  );
}

// (it. 494, refactor) the running test's two dialogs, moved out of TestRunning.tsx unchanged
// Finish test with questions not answered yet (Julian): says so and lists them — a number opens that question; Finish
// anyway ends the test as it is (the unanswered ones count as wrong)
export function UnansweredDialog({ missing, total, onClose, onGo, onFinish }: { missing: number[]; total: number; onClose: () => void; onGo: (i: number) => void; onFinish: () => void }): ReactElement {
  const n = missing.length;
  return (
    <TestDialog id="unanswered" title="You have unanswered questions" onClose={onClose} ok={onFinish} okLabel="Finish anyway" closeLabel="Close">
      <p className="mt-3 text-[0.95rem] leading-relaxed text-zinc-300">
        You answered <b className="text-white">{total - n}</b> of <b className="text-white">{total}</b>. {n === 1 ? 'This question is' : `These ${n} questions are`} still waiting for you — tap one to go back to it:
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="list" aria-label="Unanswered questions">
        {missing.map(i => (
          <button key={i} type="button" role="listitem" onClick={() => onGo(i)} aria-label={`Question ${i + 1}`}
            className="w-9 h-9 rounded-md border border-amber-600 bg-amber-500/15 text-amber-300 text-[0.95rem] font-black cursor-pointer hover:bg-amber-500/30 active:scale-95 transition-[background-color,transform]">{i + 1}</button>
        ))}
      </div>
      <p className="mt-3 text-[0.85rem] text-zinc-400">If you finish now, they count as wrong.</p>
    </TestDialog>
  );
}
// Cancel test (Julian): asked first — Yes (green) cancels it, No (red) goes back to it
export function CancelDialog({ answered, total, onClose, onCancel }: { answered: number; total: number; onClose: () => void; onCancel: () => void }): ReactElement {
  return (
    <TestDialog id="cancel-test" title="Do you really want to cancel this test?" oneLine onClose={onClose} ok={onCancel} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-[0.95rem] leading-relaxed text-zinc-300">
        {answered > 0
          ? <>You have answered <b className="text-white">{answered}</b> of <b className="text-white">{total}</b> questions. If you cancel, the test stops here and nothing is saved.</>
          : <>If you cancel, the test stops here and nothing is saved.</>}
      </p>
    </TestDialog>
  );
}
