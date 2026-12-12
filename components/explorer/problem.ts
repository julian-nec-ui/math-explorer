// The problem's pieces that aren't state: the fractions' limits and labels, new random fractions, an empty number

import { FRAC_PARTS, computeNumber, numberValue, type FracPart, type FractionParts, type NumberData } from '../math/shared';

export interface DigitCounts { n1: number; n2: number; }

// Fractions: how many digits each numerator / denominator has (1 to 6, one slider each), and new random ones: never 0
// (no denominator 0, and no numerator 0 either, which would make an empty example)
// Up to 12 digits, as in the other operations (Julian)
export const FRACTION_MAX_DIGITS = 12;
export const FRACTION_LABELS: Record<FracPart, string> = { n1: 'Numerator 1', d1: 'Denominator 1', n2: 'Numerator 2', d2: 'Denominator 2' };
export const newFraction = (counts: Record<FracPart, number>): FractionParts => {
  let parts: FractionParts;
  let tries = 0;
  do {
    parts = { n1: computeNumber(counts.n1, 'integer'), d1: computeNumber(counts.d1, 'integer'), n2: computeNumber(counts.n2, 'integer'), d2: computeNumber(counts.d2, 'integer') };
  } while (FRAC_PARTS.some(k => numberValue(parts[k]) === 0) && ++tries < 100);
  return parts;
};
// (it. 667, Julian) First fractions (grade 3, from the Grades Roadmap): one-digit parts, the same denominator (2 … 9),
// numerators that together make at most one whole — 1/4 + 2/4 = 3/4
const one = (v: number): NumberData => ({ digits: [v], decimalCount: 0, sign: 1 });
export const newFirstFraction = (): FractionParts => {
  const d = 2 + Math.floor(Math.random() * 8);
  const n1 = 1 + Math.floor(Math.random() * (d - 1));
  const n2 = 1 + Math.floor(Math.random() * Math.max(1, d - n1));
  return { n1: one(n1), d1: one(d), n2: one(Math.min(n2, d - n1 || 1)), d2: one(d) };
};
export const EMPTY: NumberData = { digits: [], decimalCount: 0, sign: 1 };
