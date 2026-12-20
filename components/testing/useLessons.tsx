"use client";

import { useCallback, useEffect, useState } from 'react';
import { voiceHush } from '../explorer/voice';
import { lessonsTour } from './lessons/lessonsTour';
// ——— what is done (remembered) ———
export const LESSONS_KEY = 'math-explorer-lessons';
export type Progress = Record<string, { learn?: boolean; show?: boolean; try?: boolean }>;
export const loadProgress = (): Progress => { try { return JSON.parse(localStorage.getItem(LESSONS_KEY) ?? '{}') as Progress; } catch { return {}; } };

export type LessonsState = ReturnType<typeof useLessons>;
export function useLessons() {
  const [open, setOpen] = useState<number | null>(null);
  const [part, setPart] = useState<'learn' | 'show' | 'try'>('learn');
  // (a new seed: new random numbers — in the pictures and the examples)
  const [seed, setSeed] = useState(1);
  const [progress, setProgress] = useState<Progress>({});
  useEffect(() => { setProgress(loadProgress()); }, []);
  const mark = useCallback((id: string, what: 'learn' | 'show' | 'try') => {
    setProgress(p => {
      if (p[id]?.[what]) return p;
      const next = { ...p, [id]: { ...p[id], [what]: true } };
      try { localStorage.setItem(LESSONS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);
  // (it. 354, Julian) Reset progress: these lessons' ticks wiped (one operation's — the others keep theirs)
  const reset = useCallback((ids: string[]) => {
    setProgress(p => {
      const next = { ...p };
      for (const id of ids) delete next[id];
      try { localStorage.setItem(LESSONS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);
  const openLesson = useCallback((i: number, at: 'learn' | 'show' | 'try' = 'learn') => { if (!lessonsTour.on) voiceHush(); setOpen(i); setPart(at); setSeed(x => x + 1); }, []);
  const close = useCallback(() => { if (!lessonsTour.on) voiceHush(); setOpen(null); }, []);
  useEffect(() => { lessonsTour.open = openLesson; lessonsTour.close = close; lessonsTour.now = { open, part }; });
  return { open, part, setPart, seed, setSeed, progress, mark, reset, openLesson, close };
}
