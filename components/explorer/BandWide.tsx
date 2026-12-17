"use client";

// (it. 880, Julian) a control in the controls column (Draw line | Read graph, the formula, Bigger numbers) exactly as wide
// as the Explain to Me box above it: its left and right edges on the box's
import { useRef, type ReactElement, type ReactNode } from 'react';
import { useAlignToBand } from './alignToBand';

export function BandWide({ className = '', children }: { className?: string; children: ReactNode }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useAlignToBand(ref, true);
  return <div ref={ref} data-enter className={className}>{children}</div>;
}
