"use client";

import type { ReactElement } from 'react';
import { RESULT_GRADIENT } from './StepsWindow';
import './PageStyles.css'; // (it. 558) the page's own CSS, was a <style> here

// The page's own CSS (PageStyles.css: keyframes of the boards' animations, the steps window's scrollbar) and the SVG
// gradients the arrows use
export function PageStyles(): ReactElement {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="upArrowGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#ecfccb" /><stop offset="30%" stopColor="#86efac" /><stop offset="60%" stopColor="#22c55e" /><stop offset="100%" stopColor="#14532d" /></linearGradient>
        <linearGradient id="stepArrowGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#d9653f" /><stop offset="100%" stopColor="#fdbca6" /></linearGradient>
        <linearGradient id="resultArrowGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={RESULT_GRADIENT[0]} /><stop offset="100%" stopColor={RESULT_GRADIENT[1]} /></linearGradient>
        <linearGradient id="downArrowGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fee2e2" /><stop offset="30%" stopColor="#fca5a5" /><stop offset="60%" stopColor="#ef4444" /><stop offset="100%" stopColor="#7f1d1d" /></linearGradient>
      </defs>
    </svg>
  );
}
