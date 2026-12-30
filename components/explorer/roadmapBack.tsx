"use client";

// (it. 707, Julian) Back — the browser's or the phone's — goes one step up the breadcrumb, as "‹ 7th Grade" does: from the
// app (Learning, Lessons, Testing) to its grade on the Roadmap. Something running (an explanation, a test, Show me how,
// a lesson, the tour): it all holds and it asks first, as Log out does; nothing running: it just goes.
// One extra history entry (mxGuard) sits over the app's own: Back takes it away, and that is caught here.
// Opened from the Roadmap (`mx-from-roadmap`): the Roadmap's own entry is right under the app's, so going there is going
// back in the history (the Roadmap after it then steps up by itself, roadmapScript.ts); otherwise the app's entry is
// replaced by the Roadmap
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { TestDialog } from '@/components/testing/ui/dialogs';
import { hold, logoutCtx, type LogoutCtx } from './logoutGuard';
import { dropTest } from '../../lib/testStore';
import { logoutText } from './LogoutButton';
import { voiceHush, voicePause, voiceResume } from './voice';

const FROM = 'mx-from-roadmap';
export const markFromRoadmap = (on: boolean): void => { try { if (on) sessionStorage.setItem(FROM, '1'); else sessionStorage.removeItem(FROM); } catch { /* no storage */ } };
// (taken once, when the app comes in, and kept in its own history entries: a later visit typed in has none)
const takeFromRoadmap = (): boolean => { try { const v = sessionStorage.getItem(FROM) === '1'; sessionStorage.removeItem(FROM); return v; } catch { return false; } };

// the Roadmap button asks the same way (RoadmapButton)
// (it. 1196, Julian) where on it: the grade we came from, already open (the grade in the path, the Back key, the browser's Back),
// or its first page, the three schools (Roadmap in the path)
export type RoadTo = 'grade' | 'road';
const EVT = 'mx-roadmap-ask', TO = 'mx-road-to';
export const askRoadmap = (to: RoadTo = 'grade'): void => { window.dispatchEvent(new CustomEvent(EVT, { detail: to })); };
const setRoadTo = (to: RoadTo): void => { try { sessionStorage.setItem(TO, to); } catch { /* no storage */ } };
/** (read, not taken: React's strict mode mounts the Roadmap twice) */
export const roadTo = (): RoadTo => { try { return sessionStorage.getItem(TO) === 'road' ? 'road' : 'grade'; } catch { return 'grade'; } };

const guarded = (): boolean => !!(window.history.state as { mxGuard?: boolean } | null)?.mxGuard;

export function RoadmapBack(): ReactElement | null {
  const router = useRouter();
  const [ask, setAsk] = useState<LogoutCtx | null>(null);
  const askRef = useRef(ask);
  askRef.current = ask;
  const busy = useRef(false);
  const onGuard = useRef(false);
  const leaving = useRef(false);
  const from = useRef(false);
  const to = useRef<RoadTo>('grade');
  const routerRef = useRef(router);
  routerRef.current = router;
  const go = () => {
    busy.current = true; setRoadTo(to.current);
    const app = document.querySelector<HTMLElement>('.explorer-in');
    const a = app?.animate([{ opacity: 1, filter: 'none' }, { opacity: 0, filter: 'blur(3px)' }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
    window.setTimeout(() => {
      if (from.current) { window.history.go(onGuard.current ? -2 : -1); return; }
      // (the guard first taken away, then the app's own entry becomes the Roadmap)
      if (onGuard.current) { leaving.current = true; window.history.back(); return; }
      routerRef.current.replace('/roadmap');
    }, a ? 450 : 0);
  };
  const goRef = useRef(go);
  goRef.current = go;
  const request = (where: RoadTo = 'grade') => {
    if (busy.current || askRef.current) return;
    to.current = where;
    const c = logoutCtx();
    if (!c) { goRef.current(); return; }
    hold(true); voicePause(); setAsk(c);
  };
  const requestRef = useRef(request);
  requestRef.current = request;
  useEffect(() => { router.prefetch('/roadmap'); }, [router]);
  useEffect(() => {
    // (React's strict mode mounts twice: the entry is put once)
    const st = (window.history.state ?? {}) as { mxFrom?: boolean };
    from.current = takeFromRoadmap() || !!st.mxFrom;
    if (from.current && !st.mxFrom) window.history.replaceState({ ...st, mxFrom: true }, '');
    if (!guarded()) window.history.pushState({ mxGuard: true, mxFrom: from.current }, '');
    onGuard.current = true;
    const onPop = () => {
      if (leaving.current) { leaving.current = false; onGuard.current = false; routerRef.current.replace('/roadmap'); return; }
      if (busy.current) return;
      if (guarded()) { onGuard.current = true; return; }
      if (!onGuard.current) return;
      onGuard.current = false;
      if (logoutCtx()) { window.history.pushState({ mxGuard: true, mxFrom: from.current }, ''); onGuard.current = true; }
      requestRef.current();
    };
    const onAsk = (e: Event) => requestRef.current((e as CustomEvent<RoadTo>).detail);
    window.addEventListener('popstate', onPop);
    window.addEventListener(EVT, onAsk);
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener(EVT, onAsk); };
  }, []);
  const stay = () => { setAsk(null); voiceResume(); hold(false); };
  const leave = () => { if (ask?.kind === 'test') dropTest(ask.op); setAsk(null); voiceHush(); hold(false); go(); };
  if (!ask) return null;
  return (
    <TestDialog id="roadmap-ask" title="Back to the Roadmap?" onClose={stay} ok={leave} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">{logoutText(ask, 'go back to the Roadmap')}</p>
    </TestDialog>
  );
}
