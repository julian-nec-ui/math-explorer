"use client";

// (it. 663, Julian) Back to the Grades Roadmap, before the avatar: a plate like Log out's (.mx-logout's look), in the
// roadmap's sky blue with the road on it, and its word beside it (folded away where Log out's is). Something running
// (an explanation, a test…): it asks first, as Log out does. Then the app fades out and the roadmap comes in
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactElement } from 'react';
import { TestDialog } from '@/components/testing/ui/dialogs';
import { hold, logoutCtx, type LogoutCtx } from './logoutGuard';
import { logoutText } from './LogoutButton';
import { voiceHush, voicePause, voiceResume } from './voice';
import { gradeSuffix as suffix, useGrade } from '../roadmap/grades';

export function RoadmapButton(): ReactElement {
  const router = useRouter();
  useEffect(() => { router.prefetch('/roadmap'); }, [router]);
  const [ask, setAsk] = useState<LogoutCtx | null>(null);
  const [busy, setBusy] = useState(false);
  const grade = useGrade();
  const go = () => {
    setBusy(true);
    const app = document.querySelector<HTMLElement>('.explorer-in');
    const a = app?.animate([{ opacity: 1, filter: 'none' }, { opacity: 0, filter: 'blur(3px)' }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
    window.setTimeout(() => router.push('/roadmap'), a ? 450 : 0);
  };
  const press = () => {
    if (busy || ask) return;
    const c = logoutCtx();
    if (!c) { go(); return; }
    hold(true); voicePause(); setAsk(c);
  };
  const stay = () => { setAsk(null); voiceResume(); hold(false); };
  const leave = () => { setAsk(null); voiceHush(); hold(false); go(); };
  return (
    <>
      {ask && (
        <TestDialog id="roadmap-ask" title="Back to the Roadmap?" onClose={stay} ok={leave} okLabel="Yes" closeLabel="No">
          <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">{logoutText(ask)}</p>
        </TestDialog>
      )}
      {/* (it. 673, Julian, macheta 1230033e) a grade chosen on the roadmap: "‹ 1st Grade" — back to it — in its school's
          colour (Elementary orange, Middle ruby, High sky): round and lit on the left (going back), straight on the right
          with only a faint sheen; on a phone held upright "‹ 1st" (the word folds away as Log out's). Styles: .mx-grade-back */}
      {grade ? (
        <button type="button" onClick={press} aria-label={`Back to ${grade}${suffix(grade)} Grade on the Roadmap`} title={`Back to ${grade}${suffix(grade)} Grade`} className={`mx-grade-back ${grade <= 5 ? 'is-el' : grade <= 8 ? 'is-mi' : 'is-hi'}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          <span>{grade}<sup>{suffix(grade)}</sup><span data-roadmap-label>{'\u00a0'}Grade</span></span>
        </button>
      ) : (
      <button type="button" onClick={press} aria-label="Grades Roadmap" title="Grades Roadmap" className="mx-roadmap group">
        <span aria-hidden="true" className="mx-roadmap-plate">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19c3-1 4-4 7-5s5 0 7-4" /><circle cx="18" cy="6" r="2.2" fill="currentColor" stroke="none" /><circle cx="4.5" cy="19" r="1.6" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span data-roadmap-label className="mx-word-wide">Roadmap</span>
      </button>
      )}
    </>
  );
}
