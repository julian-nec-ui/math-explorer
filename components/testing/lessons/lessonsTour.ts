// (it. 323, How to use for Lessons) the tour opens and closes lessons through this, and keeps the lessons quiet while
// it speaks (`on`: their own voice waits). Filled in by useLessons
export const lessonsTour: { on: boolean; open?: (i: number, at?: 'learn' | 'show' | 'try') => void; close?: () => void; now?: { open: number | null; part: string }; tryAt?: number; advanced?: string; tryWord?: string } = { on: false };
// (it. 339) `advanced`: what the Advanced lessons of this operation have (the tour says it); `tryWord`: what is lit in Try it
