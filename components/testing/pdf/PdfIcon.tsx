"use client";

// (refactor step D1, moved from ExportPdf.tsx as it was) The PDF sign on the export keys
import { useId, type ReactElement } from 'react';

// (it. 892, Julian) a detailed PDF sign, in relief: a white sheet (a light edge on its left, a shade along its foot) with
// its corner folded over (a shade under the fold), three grey lines of text, a red ribbon across it — PDF in white, a light
// band on its top half, its left end folded behind the sheet — and a round green badge with a white arrow down (the
// export). Its gradients get their own ids (useId): the same ids on two icons break when one of them is hidden
// (it. 906, Julian) 27px — the button only 1px taller: 2px of the icon each side hang over its line (-my-[2px])
export function PdfIcon({ size = 27 }: { size?: number }): ReactElement {
  const id = useId().replace(/:/g, '');
  const g = (n: string) => `${n}${id}`;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="shrink-0 -my-[2px] drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.6)]">
      <defs>
        <linearGradient id={g('s')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#eef1f4" /><stop offset="1" stopColor="#c6ced7" /></linearGradient>
        <linearGradient id={g('f')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7f9fb" /><stop offset="1" stopColor="#9aa4af" /></linearGradient>
        <linearGradient id={g('r')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6b60" /><stop offset="0.55" stopColor="#d6302a" /><stop offset="1" stopColor="#9a1714" /></linearGradient>
        <linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fd39a" /><stop offset="1" stopColor="#1d7a4c" /></linearGradient>
      </defs>
      {/* the sheet, its left edge lit, a shade at its foot */}
      <path d="M5.6 1.2h8.9l5.4 5.4v14.2a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2V3.2a2 2 0 0 1 2-2z" fill={`url(#${g('s')})`} stroke="#58636e" strokeWidth="0.85" />
      <path d="M4.5 3.4v17" stroke="rgba(255,255,255,0.9)" strokeWidth="0.7" strokeLinecap="round" />
      <path d="M5.2 22.1h12.6" stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" strokeLinecap="round" />
      {/* the folded corner, a shade under it */}
      <path d="M14.5 1.6 19.5 6.6 16.2 7.1z" fill="rgba(0,0,0,0.16)" />
      <path d="M14.5 1.2v3.9a1.5 1.5 0 0 0 1.5 1.5h3.9" fill={`url(#${g('f')})`} stroke="#58636e" strokeWidth="0.85" strokeLinejoin="round" />
      {/* lines of text */}
      {/* (it. 906, Julian: bigger and more detailed) four lines of text, a word lit in blue */}
      <path d="M6.6 4.2h5.4M6.6 6.2h7.6M6.6 8.2h10.2M6.6 10.2h6" stroke="#9aa5b1" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M15.8 9.6h2.2" stroke="#5aa9e6" strokeWidth="0.9" strokeLinecap="round" />
      {/* the ribbon: its left end folded behind the sheet, the band, a light top half, PDF */}
      <path d="M0.9 12.3 2.6 11.2v2.2z" fill="#6e0f0c" />
      <rect x="0.9" y="11.2" width="15.9" height="8" rx="1.3" fill={`url(#${g('r')})`} stroke="#6e0f0c" strokeWidth="0.6" />
      <rect x="1.5" y="11.7" width="14.7" height="3.3" rx="1" fill="rgba(255,255,255,0.22)" />
      <text x="8.85" y="17.55" textAnchor="middle" fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight="900" fontSize="6" letterSpacing="0.15"
        fill="#ffffff" stroke="#7a1210" strokeWidth="0.55" paintOrder="stroke" strokeLinejoin="round">PDF</text>
      {/* the export: a round green badge, a white arrow down */}
      <circle cx="19.2" cy="18.6" r="4.3" fill={`url(#${g('b')})`} stroke="#0f4f30" strokeWidth="0.7" />
      <path d="M16.4 16.9a3.6 3.6 0 0 1 5.6 0" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.6" strokeLinecap="round" />
      <path d="M19.2 16.2v4.2m-1.8-1.8 1.8 1.8 1.8-1.8" fill="none" stroke="#ffffff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
