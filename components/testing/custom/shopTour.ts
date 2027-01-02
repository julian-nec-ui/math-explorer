// (it. 1243, How to use in Custom's workshop) the guide puts the workshop where a stop needs it, and back as it was at its end, through this (as
// lessons/lessonsTour.ts does for the lessons). `on`: nothing is kept as a draft meanwhile. Filled in by CustomShop; `start`: by the page
import type { Rule } from './customRules';
import type { CustomTest } from './customModel';
import type { Find } from '../model/additionModel';

export type Shop = { page: 'make' | 'list'; way: 'tiles' | 'hand' | 'made' | 'opts'; /** (it. 1251) Money or Time; the coins in the box */ side: number; purse: string[]; a: string; b: string; /** (it. 1252) the bottom of both fractions */ d: string; find: Find; on: 'a' | 'b' | 'd'; edit: string | null; kind: string; many: number; test: CustomTest };
export const shopTour: { on: boolean; /** the subject's rules and the grade: the guide takes its numbers from them */ rule?: Rule; grade?: number | null; start?: () => void; now?: () => Shop; set?: (s: Partial<Shop>) => void; /** (it. 1244) « Back to Testing »: as Exit, a test that is not saved is asked about */ leave?: () => void } = { on: false };
