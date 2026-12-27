"use client";

// (refactor step E1, moved from VolumeBoard.tsx as it was) What Volume's board shows at a moment (St), and how it starts on a tab
import { type VolT } from './volGeo';

// (sel: a tab picked by hand — that shape alone, with its formulas)
// (py: it. 994 — Explain to Me shows the shape in 3D again for its Pythagoras part)
export type St = { ex: number; t: VolT; fill: number; disk: boolean; cyl: boolean; pour: number; f: number; sel?: boolean; one?: boolean; py?: boolean };

export const tabState = (t: VolT, area = false): St => ({ ex: t === 3 ? 4 : t === 4 ? 5 : t === 5 ? 6 : t === 6 ? 7 : area ? t : 0, t, fill: 0, disk: false, cyl: t === 2, pour: 0, f: 99, sel: true });
