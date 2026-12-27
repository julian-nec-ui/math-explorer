"use client";

// (it. 1129–1130, Julian) A part of a PDF page whose letters are exactly as big as they are written here, from every browser: a minimum font size
// (Julian's Chrome: 18px) made the small words of the head and of the foot as big as the lesson's own. Its inside is laid out K times bigger and
// drawn at 1/K. Every size in it goes through px(): px(9) is 9 px of the page
import type { CSSProperties, ReactElement, ReactNode } from 'react';

export const K = 4;
export const px = (n: number): number => n * K;

/** fills its parent (position: relative, `h` px high, or as high as it is); `style`, `className`: of the big inside */
export function Fixed({ h, className = '', style, children }: { h?: number; className?: string; style?: CSSProperties; children: ReactNode }): ReactElement {
  return <div className={`absolute left-0 top-0 ${className}`} style={{ width: `${K * 100}%`, height: h === undefined ? `${K * 100}%` : px(h), transform: `scale(${1 / K})`, transformOrigin: '0 0', ...style }}>{children}</div>;
}
