// (it. 1116) an answer as it is written on paper: its roots with their bars, its fractions with a line, never a slash —
// "3/4", "(√5 + 1)/4", "7√3"
import type { ReactNode } from 'react';
import { fracNodes } from '../math/inlineFrac';
import { radText } from '../operations/grade8/pyGeo';

// (one fraction and nothing else, with a letter, a root or a bracket in it; digits over digits are drawn by fracNodes, "km/h" stays)
const ONE = /^(\([^()]+\)|\d*x?[²³]?|\d*√\d+)\/(\([^()]+\)|\d*x?[²³]?|\d*√\d+)$/;
const bare = (t: string) => t.replace(/^\((.*)\)$/, '$1');
export const drawn = (s: string): ReactNode => {
  const m = /[x√(]/.test(s) ? s.match(ONE) : null;
  if (!m || !m[1] || !m[2]) return fracNodes(radText(s));
  return (
    <span className="inline-flex flex-col items-center align-middle leading-none text-[0.86em] mx-[0.1em] whitespace-nowrap">
      <span className="px-[0.2em] pb-[0.14em]">{radText(bare(m[1]))}</span>
      <span className="self-stretch text-center px-[0.2em] pt-[0.14em] border-t-[1.5px] border-current">{radText(bare(m[2]))}</span>
    </span>
  );
};
