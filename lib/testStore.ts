// Where the tests are kept (Julian, it. 226): ONE place — the components never touch localStorage (or, later, the
// server) themselves. Now: the browser's localStorage (instant, works offline). Later: the same functions send to the
// Express server (server/index.ts, port 4000) through axios (lib/api.ts) — e.g. POST /api/tests/progress,
// GET /api/tests/unfinished, POST /api/tests/result — into a database, keeping localStorage as the offline buffer.
// Only this file changes then.
import type { AnswerMode, TestResult } from '../components/testing/useAdditionTest';
import type { CustomTest } from '../components/testing/custom/customModel';
import type { AnyLevel, Question } from '../components/testing/model/additionModel';

const HISTORY_KEY = 'math-explorer-test-history';
const UNFINISHED_KEY = 'math-explorer-test-unfinished';
// (it. 303) the results of every operation in one list, each marked with its operation: at most 10 of each, 40 in all

// A test under way, saved as it goes (every answer, and the clock every few seconds): if the page is closed or
// reloaded, it is offered again (continue / discard) when the page opens
export type UnfinishedTest = {
  v: 1;
  savedAt: number;
  level: AnyLevel; /** (it. 1241) a test made by hand */ custom?: CustomTest; /** (it. 1247) not a test: what was missed in one, practised */ drill?: boolean;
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
  if (left) return;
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

// (it. 1241) the tests made by a parent or a tutor (testing/custom), and the one being made: it waits, as it was, until it is taken up again
const CUSTOM_KEY = 'math-explorer-custom-tests', DRAFT_KEY = 'math-explorer-custom-draft';
const fine = (t: unknown): t is CustomTest => { const x = t as CustomTest | null; return !!x && x.v === 1 && typeof x.id === 'string' && Array.isArray(x.items) && !!x.time; };
export function loadCustom(op: string, grade: number | null): CustomTest[] {
  try { const v = JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? '[]'); return Array.isArray(v) ? v.filter(fine).filter(t => t.op === op && t.grade === grade) : []; } catch { return []; }
}
const allCustom = (): CustomTest[] => { try { const v = JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? '[]'); return Array.isArray(v) ? v.filter(fine) : []; } catch { return []; } };
/** kept, or put in the place of itself; the newest first. false: this browser keeps nothing */
export function saveCustom(t: CustomTest): boolean {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify([t, ...allCustom().filter(x => x.id !== t.id)].slice(0, 60))); return true; } catch { return false; }
}
export function dropCustom(id: string): void {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(allCustom().filter(x => x.id !== id))); } catch { /* storage off */ }
}
// (it. 1246) each operation its own draft: one begun in Subtraction doesn't push out the one of Addition (which keeps the first key)
// (it. 1251) and each grade, from the 2nd up
const draftKey = (op: string, grade: number | null): string => `${op === 'add' ? DRAFT_KEY : `${DRAFT_KEY}-${op}`}${grade && grade > 1 ? `-g${grade}` : ''}`;
export function loadDraft(op: string, grade: number | null): CustomTest | null {
  try { const t = JSON.parse(localStorage.getItem(draftKey(op, grade)) ?? 'null'); return fine(t) && t.op === op && t.grade === grade ? t : null; } catch { return null; }
}
export function saveDraft(op: string, grade: number | null, t: CustomTest | null): void {
  try { if (t) localStorage.setItem(draftKey(op, grade), JSON.stringify(t)); else localStorage.removeItem(draftKey(op, grade)); } catch { /* storage off */ }
}

// (it. 492, Julian) Probabilities' own test (probTry.tsx ProbTest): its results and the test under way, kept apart from
// the other operations' (its questions are pictures: what is kept is the seed they are made from again)
const PROB_HISTORY_KEY = 'math-explorer-prob-history';
const PROB_UNFINISHED_KEY = 'math-explorer-prob-unfinished';
// (it. 1161) `timed`: the test had a timer, `timeUp`: it ran out; `limitMs`, `late` (the answers told at the end): the test under way goes on as it was
export type ProbResult = { at: number; level: string; score: number; total: number; ms: number; timed?: boolean; timeUp?: boolean; /** (it. 1250) a custom test: its name, the points made and out of how many */ name?: string; pts?: [number, number] };
export type ProbUnfinished = { v: 1; savedAt: number; level: string; label: string; color: string; seed: number; index: number; marks: boolean[]; givens?: string[]; total: number; elapsedMs: number; limitMs?: number | null; late?: boolean; grade?: number | null; /** (it. 1250) a test made by hand; the questions whose own time ran out */ custom?: CustomTest; lost?: number[] };
export function loadProbHistory(): ProbResult[] {
  try {
    const v = JSON.parse(localStorage.getItem(PROB_HISTORY_KEY) ?? '[]');
    return Array.isArray(v) ? v.slice(0, 10) : [];
  } catch { return []; }
}
export function saveProbResult(r: ProbResult): void {
  try { localStorage.setItem(PROB_HISTORY_KEY, JSON.stringify([r, ...loadProbHistory()].slice(0, 10))); } catch { /* storage off */ }
}
export function saveProbProgress(t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void {
  try { localStorage.setItem(PROB_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ }
}
export function loadProbUnfinished(): ProbUnfinished | null {
  try {
    const t = JSON.parse(localStorage.getItem(PROB_UNFINISHED_KEY) ?? 'null');
    if (!t || t.v !== 1 || typeof t.seed !== 'number' || !Array.isArray(t.marks)) return null;
    return t as ProbUnfinished;
  } catch { return null; }
}
export function discardProbUnfinished(): void {
  try { localStorage.removeItem(PROB_UNFINISHED_KEY); } catch { /* storage off */ }
}
// (Continue in the dialog on opening: ProbTest picks the test up when it mounts)
export const probResume = { want: false };

// (it. 704) Slope & Lines' own test (the same kind as Probabilities': ProbTest with lineModel's questions), its own keys
const LINE_HISTORY_KEY = 'math-explorer-lines-history';
const LINE_UNFINISHED_KEY = 'math-explorer-lines-unfinished';
export const LINE_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(LINE_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(LINE_HISTORY_KEY, JSON.stringify([r, ...LINE_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(LINE_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(LINE_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(LINE_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 827) Place value's own test (ProbTest with pvModel's questions), its own keys
const PV_HISTORY_KEY = 'math-explorer-placevalue-history';
const PV_UNFINISHED_KEY = 'math-explorer-placevalue-unfinished';
export const PV_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(PV_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(PV_HISTORY_KEY, JSON.stringify([r, ...PV_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(PV_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(PV_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(PV_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 832) Money & Time's test: its own history and unfinished test
const MT_HISTORY_KEY = 'math-explorer-moneytime-history';
const MT_UNFINISHED_KEY = 'math-explorer-moneytime-unfinished';
export const MT_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(MT_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(MT_HISTORY_KEY, JSON.stringify([r, ...MT_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(MT_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(MT_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(MT_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 903) Equal Fractions' test: its own history and unfinished test
const EF_HISTORY_KEY = 'math-explorer-equalfrac-history';
const EF_UNFINISHED_KEY = 'math-explorer-equalfrac-unfinished';
export const EF_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(EF_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(EF_HISTORY_KEY, JSON.stringify([r, ...EF_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(EF_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(EF_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(EF_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 904) Tenths & Hundredths' test: its own history and unfinished test
const TH_HISTORY_KEY = 'math-explorer-tenths-history';
const TH_UNFINISHED_KEY = 'math-explorer-tenths-unfinished';
export const TH_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(TH_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(TH_HISTORY_KEY, JSON.stringify([r, ...TH_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(TH_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(TH_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(TH_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 910) Ratios' test: its own history and unfinished test
const RA_HISTORY_KEY = 'math-explorer-ratios-history';
const RA_UNFINISHED_KEY = 'math-explorer-ratios-unfinished';
export const RA_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(RA_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(RA_HISTORY_KEY, JSON.stringify([r, ...RA_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(RA_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(RA_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(RA_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 913) Proportions' test: its own history and unfinished test
const PP_HISTORY_KEY = 'math-explorer-proportions-history';
const PP_UNFINISHED_KEY = 'math-explorer-proportions-unfinished';
export const PP_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(PP_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(PP_HISTORY_KEY, JSON.stringify([r, ...PP_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(PP_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(PP_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(PP_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 943) Pythagoras' test: its own history and unfinished test
const PY_HISTORY_KEY = 'math-explorer-pythagoras-history';
const PY_UNFINISHED_KEY = 'math-explorer-pythagoras-unfinished';
export const PY_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(PY_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(PY_HISTORY_KEY, JSON.stringify([r, ...PY_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(PY_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(PY_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(PY_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 945) Functions' test: its own history and unfinished test
const FN_HISTORY_KEY = 'math-explorer-functions-history';
const FN_UNFINISHED_KEY = 'math-explorer-functions-unfinished';
export const FN_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(FN_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(FN_HISTORY_KEY, JSON.stringify([r, ...FN_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(FN_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(FN_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(FN_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 946) Equations' test: its own history and unfinished test
const EQ_HISTORY_KEY = 'math-explorer-equations-history';
const EQ_UNFINISHED_KEY = 'math-explorer-equations-unfinished';
export const EQ_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(EQ_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(EQ_HISTORY_KEY, JSON.stringify([r, ...EQ_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(EQ_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(EQ_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(EQ_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};

// (it. 949) Systems' test: its own history and unfinished test
const SY_HISTORY_KEY = 'math-explorer-systems-history';
const SY_UNFINISHED_KEY = 'math-explorer-systems-unfinished';
export const SY_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(SY_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(SY_HISTORY_KEY, JSON.stringify([r, ...SY_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(SY_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(SY_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(SY_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};
// (it. 950) Volume
const VO_HISTORY_KEY = 'math-explorer-volume-history';
const VO_UNFINISHED_KEY = 'math-explorer-volume-unfinished';
export const VO_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(VO_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(VO_HISTORY_KEY, JSON.stringify([r, ...VO_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(VO_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(VO_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(VO_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};
// (it. 1027) Areas of solids: its own history and unfinished test
const AR_HISTORY_KEY = 'math-explorer-areas-history';
const AR_UNFINISHED_KEY = 'math-explorer-areas-unfinished';
export const AR_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(AR_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(AR_HISTORY_KEY, JSON.stringify([r, ...AR_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(AR_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(AR_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(AR_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};
// (it. 1028) Intervals: its own history and unfinished test
const IV_HISTORY_KEY = 'math-explorer-intervals-history';
const IV_UNFINISHED_KEY = 'math-explorer-intervals-unfinished';
export const IV_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(IV_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(IV_HISTORY_KEY, JSON.stringify([r, ...IV_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(IV_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(IV_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(IV_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};
// (it. 1029) Union & intersection: its own history and unfinished test
const UN_HISTORY_KEY = 'math-explorer-unions-history';
const UN_UNFINISHED_KEY = 'math-explorer-unions-unfinished';
export const UN_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(UN_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(UN_HISTORY_KEY, JSON.stringify([r, ...UN_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(UN_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(UN_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(UN_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};
// (it. 1031) Inequalities: its own history and unfinished test
const IQ_HISTORY_KEY = 'math-explorer-inequal-history';
const IQ_UNFINISHED_KEY = 'math-explorer-inequal-unfinished';
export const IQ_STORE = {
  loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(IQ_HISTORY_KEY) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
  saveResult: (r: ProbResult): void => { try { localStorage.setItem(IQ_HISTORY_KEY, JSON.stringify([r, ...IQ_STORE.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
  saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(IQ_UNFINISHED_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
  loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(IQ_UNFINISHED_KEY) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
  discard: (): void => { try { localStorage.removeItem(IQ_UNFINISHED_KEY); } catch { /* storage off */ } },
  resume: { want: false },
};
// (it. 1065) the five new subjects of grade 8 (Like terms, Short formulas, Factoring, Algebraic fractions, Quadratic equations): each its
// own history and unfinished test, under its own keys
function probStore(op: string) {
  const H = `math-explorer-${op}-history`, U = `math-explorer-${op}-unfinished`;
  const st = {
    loadHistory: (): ProbResult[] => { try { const v = JSON.parse(localStorage.getItem(H) ?? '[]'); return Array.isArray(v) ? v.slice(0, 10) : []; } catch { return []; } },
    saveResult: (r: ProbResult): void => { try { localStorage.setItem(H, JSON.stringify([r, ...st.loadHistory()].slice(0, 10))); } catch { /* storage off */ } },
    saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>): void => { try { localStorage.setItem(U, JSON.stringify({ v: 1, savedAt: Date.now(), ...t })); } catch { /* storage off */ } },
    loadUnfinished: (): ProbUnfinished | null => { try { const t = JSON.parse(localStorage.getItem(U) ?? 'null'); return t && t.v === 1 && typeof t.seed === 'number' && Array.isArray(t.marks) ? t as ProbUnfinished : null; } catch { return null; } },
    discard: (): void => { try { localStorage.removeItem(U); } catch { /* storage off */ } },
    resume: { want: false },
  };
  return st;
}
export const G8_STORES: Record<string, ReturnType<typeof probStore>> = { liketerms: probStore('liketerms'), formulas: probStore('formulas'), factoring: probStore('factoring'), algfrac: probStore('algfrac'), quadratic: probStore('quadratic'), radicals: probStore('radicals'), shapes: probStore('shapes'), waves: probStore('waves'), twostep: probStore('twostep'), twoineq: probStore('twoineq'), simplify: probStore('simplify'), circles: probStore('circles'), boxes: probStore('boxes'), prisms: probStore('prisms'), percents: probStore('percents'), pchange: probStore('pchange'), numline: probStore('numline'), plane: probStore('plane'), angles: probStore('angles'), parallels: probStore('parallels'), scaledraw: probStore('scaledraw'), moves: probStore('moves'), powers: probStore('powers'), scinot: probStore('scinot'), data: probStore('data'), samples: probStore('samples'), scatter: probStore('scatter'), gcflcm: probStore('gcflcm'), onestep: probStore('onestep') };
export const PROB_STORE: ReturnType<typeof probStore> = { loadHistory: loadProbHistory, saveResult: saveProbResult, saveProgress: saveProbProgress, loadUnfinished: loadProbUnfinished, discard: discardProbUnfinished, resume: probResume };
/** (it. 1162) every subject's store, by its operation (the five operations have the shared one, above) */
export const STORES: Record<string, ReturnType<typeof probStore>> = { probability: PROB_STORE, lines: LINE_STORE, placevalue: PV_STORE, moneytime: MT_STORE, equalfrac: EF_STORE, tenths: TH_STORE, ratios: RA_STORE, proportions: PP_STORE, pythagoras: PY_STORE, functions: FN_STORE, equations: EQ_STORE, systems: SY_STORE, volume: VO_STORE, areas: AR_STORE, intervals: IV_STORE, unions: UN_STORE, inequal: IQ_STORE, ...G8_STORES };
// (it. 1162, Julian) the test left in the middle, of whichever subject: the last one. Until now only Probabilities' was offered back, and a test the
// child chose to leave stayed kept in the others: those old ones (no `limitMs`) are not offered
export function lastUnfinished(): { op: string; t: ProbUnfinished } | null {
  const all = Object.entries(STORES).flatMap(([op, st]) => { const t = st.loadUnfinished(); return t && t.index < t.total && (op === 'probability' || t.limitMs !== undefined) ? [{ op, t }] : []; });
  return all.sort((a, b) => b.t.savedAt - a.t.savedAt)[0] ?? null;
}
// (it. 1162) a test left by choice (Log out, back to the Roadmap: "your answers won't be saved"): dropped, and what it still writes on its way out
// isn't kept either, until the explorer opens again
let left = false;
export const dropTest = (op: string): void => { left = true; if (STORES[op]) STORES[op].discard(); else discardUnfinished(); };
export const testLeft = (): boolean => left;
export const keepTests = (): void => { left = false; };
