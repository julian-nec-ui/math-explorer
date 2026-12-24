"use client";

import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';

// (Julian, it. 281) The + / − of NATURAL | + / −: drawn, not typed — both bigger and a little bold, and balanced: the minus's
// bar exactly as long (and as thick) as the plus's (the font's + was much smaller than its −). Sized from the label's
// font size as it is really drawn (a browser's minimum font size makes the words bigger than their 10px, and `em` would
// not follow it), so they stay in proportion to NATURAL on every screen
const PM_K = 1.25;
export function PlusMinus(): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  const [px, setPx] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setPx(PM_K * (parseFloat(getComputedStyle(el).fontSize) || 10));
  }, []);
  const size = px ? { width: px, height: px } : { width: `${PM_K}em`, height: `${PM_K}em` };
  const icon = (d: string) => (
    <svg viewBox="0 0 12 12" className="block shrink-0 overflow-visible" style={size} aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
  return (
    <span ref={ref} className="inline-flex items-center gap-[0.3em] align-middle" aria-label="plus or minus">
      {icon('M1.25 6h9.5M6 1.25v9.5')}
      <span aria-hidden="true" className="opacity-60 font-bold">/</span>
      {icon('M1.25 6h9.5')}
    </span>
  );
}
