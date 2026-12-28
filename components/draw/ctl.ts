// (it. 1144) How to use works the drawing board through this: a good stroke, one too wavy, the other mode, closed
export type DrawCtl = { show: (how?: 'quick' | 'bad') => Promise<void>; any: (on: boolean) => void; close: () => void };
export const drawCtl: { now: DrawCtl | null } = { now: null };
