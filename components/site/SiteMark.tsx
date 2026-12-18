"use client";

// (it. 916, Julian) The app's name on every tab but Home (What we do, Explore math, Contact us), in the header's first
// row in place of LEARN • EXPLAIN • EXPLORE — the tour's button stays after it. A computer / a tablet: "Math Explorer"
// small, in the title's metal, the h and the p with their red foot like the big title; a phone: the ME monogram —
// the M's left upright and the E's bottom bar red, rounded, set into the metal. A click on it: Home
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, type ReactElement } from 'react';
import { leavePage } from './leavePage';

const STOPS: [number, string][] = [[0, '#b6e5ea'], [0.22, '#6cc5cf'], [0.48, '#0e9cac'], [0.5, '#085c67'], [0.72, '#0896a6'], [1, '#0c4550']];

function Monogram(): ReactElement {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 92 48" className="site-mark-me" aria-hidden="true">
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="0" y2="1">{STOPS.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff4d8d" /><stop offset=".55" stopColor="#d1004f" /><stop offset="1" stopColor="#8a0036" /></linearGradient>
      </defs>
      <path d="M10 4h2l12 22L36 4h10v42h-9V20L27 38h-6L10 19z" fill={`url(#m${id})`} />
      <rect x="1.5" y="3.5" width="10" height="43" rx="3.5" fill={`url(#r${id})`} />
      <rect x="3" y="6" width="1.6" height="37" rx=".8" fill="#ffd1da" opacity=".45" />
      <path d="M54 4h34v8H63v9h22v8H63v10H54z" fill={`url(#m${id})`} />
      <rect x="53.5" y="37.5" width="35" height="9" rx="3.5" fill={`url(#r${id})`} />
      <rect x="56" y="39" width="30" height="1.5" rx=".75" fill="#ffd1da" opacity=".45" />
    </svg>
  );
}

export function SiteMark(): ReactElement {
  const router = useRouter();
  return (
    <Link href="/" aria-label="Math Explorer — Home" className="site-mark"
      onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); void leavePage(router, '/', 1); }}>
      {/* (it. 919, Julian) the red bars as on Home: thin, at the very foot — drawn on a copy of the word laid over it with no
          filter, so the metal's 3D edge doesn't show under them */}
      <span className="site-mark-stack max-md:hidden" aria-hidden="true">
        <span className="site-mark-word">Math Explorer</span>
        <span className="site-mark-word site-mark-ov">Mat<span className="site-mark-c site-mark-h">h</span> Ex<span className="site-mark-c site-mark-p">p</span>lorer</span>
      </span>
      <span className="md:hidden"><Monogram /></span>
    </Link>
  );
}
