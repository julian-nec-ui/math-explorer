// (it. 1172) How to use, and the board's own « ? », work the writing board through this: one demonstration, told in one place (demo.ts)
export type WriteCtl = { /** the demonstration's own page, the child's put aside */ begin: () => void; write: (what: 'sum' | 'answer') => Promise<void>; star: () => void; light: (i: number | null) => void; pick: (s: string) => void; done: () => boolean; /** the child's page again */ end: () => void; close: () => void };
export const writeCtl: { now: WriteCtl | null } = { now: null };
