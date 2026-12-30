// (it. 1181, moved out of drum.ts) what the levels' drum is given, and what it can be asked to do
import type { Fact } from './aboutTest';
import type { ReelThing } from './reelWords';

export type DrumLevel = { label: string; color: string; icon: string; tag: string; say: string; k: readonly ReelThing[] };
export type DrumOptions = { /** the back of each card */ about: (level: number) => readonly Fact[]; root: HTMLElement; dock: HTMLElement; levels: readonly DrumLevel[]; /** the choices untouched */ plain: HTMLElement; /** other words the shields may have (decimals…): there is room for them from the start */ also: readonly DrumLevel[]; at: number; count: number; elem: boolean; time: string; intro: boolean; onLevel: (n: number) => void };
export type Drum = { count: (n: number) => void; to: (n: number) => void; time: (t: string) => void; words: (l: readonly DrumLevel[]) => void; fit: () => void; sync: () => void; stop: () => void };
