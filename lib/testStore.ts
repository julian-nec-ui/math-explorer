// Where the tests are kept (Julian, it. 226): ONE place — the components never touch localStorage (or, later, the
// server) themselves. Now: the browser's localStorage (instant, works offline). Later: the same functions send to the
// Express server (server/index.ts, port 4000) through axios (lib/api.ts) — e.g. POST /api/tests/progress,
// GET /api/tests/unfinished, POST /api/tests/result — into a database, keeping localStorage as the offline buffer.
// Only this file changes then.
import type { AnswerMode, TestResult } from '../components/testing/useAdditionTest';
import type { Level, Question } from '../components/testing/additionModel';

const HISTORY_KEY = 'math-explorer-test-history';
const UNFINISHED_KEY = 'math-explorer-test-unfinished';
// (it. 303) the results of every operation in one list, each marked with its operation: at most 10 of each, 40 in all

// A test under way, saved as it goes (every answer, and the clock every few seconds): if the page is closed or
// reloaded, it is offered again (continue / discard) when the page opens
export type UnfinishedTest = {
  v: 1;
  savedAt: number;
  level: Level;
  mode: AnswerMode;
  timerOn: boolean;
  minutes: number;
  questions: Question[];
  answers: (number | null)[];
  carries: string[][];
  index: number;
  elapsedMs: number;
};

export function loadHistory(): TestResult[] {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(v) ? v.slice(0, 40) : [];
  } catch { return []; }
}
export function saveHistory(h: TestResult[]): void {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, 40))); } catch { /* storage off */ }
}

export function saveProgress(t: Omit<UnfinishedTest, 'v' | 'savedAt'>): void {
  try { localStorage.setItem(UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ }
}
export function loadUnfinished(): UnfinishedTest | null {
  try {
    const t = JSON.parse(localStorage.getItem(UNFINISHED_KEY) ?? 'null');
    if (!t || t.v !== 1 || !Array.isArray(t.questions) || !t.questions.length || !Array.isArray(t.answers)) return null;
    return t as UnfinishedTest;
  } catch { return null; }
}
export function discardUnfinished(): void {
  try { localStorage.removeItem(UNFINISHED_KEY); } catch { /* storage off */ }
}
