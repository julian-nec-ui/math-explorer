"use client";

// (it. 946, Julian — mock-up "Equations board", 570a6b3d) Equations, grade 8 (8.EE.7), on a balance. (it. 1030) on the shared shell, solved at rest by one big
// button, step by step. (it. 1207, Julian: "2x + 3 = 11 is 7th grade in America: put it right") x on both sides, parentheses, no solution, every x (eqBoth.tsx);
// (it. 1208) a part of x, a fraction or a decimal (eqPart.tsx). (it. 1209) the board itself: eqBoard.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from './boardShell';
import { EqBoard, eqCase, partCase } from './eqBoard';
import { EQ_COL, EQ_TABS, eqExamples } from './eqBoth';
import { partExamples } from './eqPart';

const mem = shellMem();
export default function EquationsBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo(() => {
    const [both, par, none, every] = eqExamples(seed).map((e, i) => eqCase(e, EQ_TABS[i], EQ_COL[i])), [fr, dec] = partExamples(seed);
    return [both, par, partCase(fr, 'Fractions', '#fb923c'), partCase(dec, 'Decimals', '#facc15'), none, every];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
