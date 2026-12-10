"use client";

// (it. 569, Julian) Math Explorer's emblem, behind the sign in page (see SiteShell, .site-logo-bg): a ring with formulas
// running along its dotted circle, πr² (π metallic green, r² red), √9 and 3 × 4, ∞ in metallic navy, the graph of
// y = ax + b, the four signs outside the ring (+ blue, − #ff1a75, × green, ÷ teal), a golden ruler and an orange set
// square in a V under it, a clear-glass cube and sphere in the top corners. `simple` (a phone): fewer, bigger, thicker
// parts — the fine ones (the formulas on the ring, the grids, the graph's label) can't be read that small.
// Original artwork (no outside images); decorative only (aria-hidden)
import { useId, type ReactElement } from 'react';

const INF = 'M0 0C2.2-4.2 8.6-4.2 8.6 0C8.6 4.2 2.2 4.2 0 0C-2.2-4.2-8.6-4.2-8.6 0C-8.6 4.2-2.2 4.2 0 0Z';
const MINUS = '#ff1a75';

// (it. 570) `part`: 'tools' (the ruler and the set square alone) or 'rest' (all but them) — so the page can show the
// tools a little stronger than the rest; 'all' by default
export function MathLogo({ simple = false, className, part = 'all' }: { simple?: boolean; className?: string; part?: 'all' | 'tools' | 'rest' }): ReactElement {
  const showTools = part !== 'rest', showRest = part !== 'tools';
  const p = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `${p}${n}`;
  const url = (n: string) => `url(#${id(n)})`;
  const s = simple;
  const inf = (k: number) => (
    <>
      <path d={INF} fill="none" stroke="#60a5fa" strokeOpacity={0.18} strokeWidth={5 * k} strokeLinejoin="round" />
      <path d={INF} fill="none" stroke="#60a5fa" strokeOpacity={0.28} strokeWidth={3.6 * k} strokeLinejoin="round" />
      <path d={INF} fill="none" stroke="#020617" strokeOpacity={0.75} strokeWidth={2.5 * k} strokeLinejoin="round" transform="translate(.35 .6)" />
      <path d={INF} fill="none" stroke={url('navy')} strokeWidth={2.4 * k} strokeLinejoin="round" />
      <path d={INF} fill="none" stroke="#dbeafe" strokeOpacity={0.6} strokeWidth={0.45 * k} strokeLinejoin="round" transform="translate(-.15 -.55)" />
    </>
  );
  // the clear-glass cube and sphere
  const cube = (
    <>
      <ellipse cx="0" cy="12.4" rx="11" ry="1.8" fill={url('shd')} />
      {!s && <path d="M0 2.5 0 -10.5 M0 2.5 -10 -2.2 M0 2.5 10 -2.2" fill="none" stroke="#e0f2fe" strokeOpacity={0.35} strokeWidth={0.3} strokeDasharray=".9 .9" />}
      <g fillOpacity={s ? 0.35 : 0.2} stroke="#e0f2fe" strokeOpacity={s ? 0.7 : 0.45} strokeWidth={s ? 0.9 : 0.35} strokeLinejoin="round">
        <path d="M0 -10.5 10 -5.5 0 -0.5 -10 -5.5Z" fill={url('lTop')} />
        <path d="M-10 -5.5 0 -0.5 0 11 -10 6Z" fill={url('lLeft')} />
        <path d="M10 -5.5 0 -0.5 0 11 10 6Z" fill={url('lRight')} />
      </g>
      {!s && <path d="M-3.33 -8.83 6.67 -3.83 M-6.67 -7.17 3.33 -2.17 M3.33 -8.83 -6.67 -3.83 M6.67 -7.17 -3.33 -2.17 M-6.67 -3.83V7.67 M-3.33 -2.17V9.33 M-10 -1.67 0 3.33 M-10 2.17 0 7.17 M6.67 -3.83V7.67 M3.33 -2.17V9.33 M10 -1.67 0 3.33 M10 2.17 0 7.17" fill="none" stroke="#f0f9ff" strokeOpacity={0.22} strokeWidth={0.25} />}
      <ellipse cx="-2.5" cy="-6.6" rx="3" ry="1.2" fill={url('hl')} transform="rotate(-26 -2.5 -6.6)" />
    </>
  );
  const sphere = (
    <>
      <ellipse cx="1" cy="11.2" rx="8" ry="1.6" fill={url('shd')} />
      <circle r="10" fill={url('lSph')} fillOpacity={s ? 0.35 : 0.2} />
      <g clipPath={url('sc')} fill="none" stroke="#f5f3ff" strokeOpacity={s ? 0.45 : 0.3} strokeWidth={s ? 0.6 : 0.25}>
        <ellipse rx="10" ry="2.6" transform="rotate(-18)" />
        {s ? <ellipse rx="4.5" ry="10" transform="rotate(-18)" /> : (
          <>
            <ellipse rx="9.2" ry="2.3" transform="translate(0 -4.2) rotate(-18)" />
            <ellipse rx="6.9" ry="1.8" transform="translate(0 -7.6) rotate(-18)" />
            <ellipse rx="9.2" ry="2.3" transform="translate(0 4.2) rotate(-18)" />
            <ellipse rx="6.9" ry="1.8" transform="translate(0 7.6) rotate(-18)" />
            <ellipse rx="2.8" ry="10" transform="rotate(-18)" />
            <ellipse rx="6.2" ry="10" transform="rotate(-18)" />
            <ellipse rx="8.9" ry="10" transform="rotate(-18)" />
          </>
        )}
      </g>
      <circle r="10" fill="none" stroke="#ede9fe" strokeOpacity={s ? 0.75 : 0.5} strokeWidth={s ? 0.9 : 0.35} />
      <ellipse cx="-3.6" cy="-4.4" rx="2.6" ry="1.6" fill={url('hl')} transform="rotate(-30 -3.6 -4.4)" />
    </>
  );
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id('rc')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#67e8f9" /><stop offset="1" stopColor="#0e7490" /></linearGradient>
        <linearGradient id={id('pm')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ecfdf5" /><stop offset=".45" stopColor="#6ee7a0" /><stop offset=".55" stopColor="#22c55e" /><stop offset="1" stopColor="#14532d" /></linearGradient>
        <linearGradient id={id('rl')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#b45309" /></linearGradient>
        <linearGradient id={id('sq')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a4d" /><stop offset="1" stopColor="#ff661a" /></linearGradient>
        <linearGradient id={id('navy')} gradientUnits="userSpaceOnUse" x1="0" y1="-4.6" x2="0" y2="4.6"><stop offset="0" stopColor="#bfdbfe" /><stop offset=".3" stopColor="#3b82f6" /><stop offset=".55" stopColor="#1d4ed8" /><stop offset=".8" stopColor="#1e3a8a" /><stop offset="1" stopColor="#172554" /></linearGradient>
        <linearGradient id={id('lTop')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0f9ff" /><stop offset="1" stopColor="#bae6fd" /></linearGradient>
        <linearGradient id={id('lLeft')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#7dd3fc" /></linearGradient>
        <linearGradient id={id('lRight')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7dd3fc" /><stop offset="1" stopColor="#38bdf8" /></linearGradient>
        <radialGradient id={id('lSph')} cx="38%" cy="32%" r="70%"><stop offset="0" stopColor="#f5f3ff" /><stop offset=".35" stopColor="#ddd6fe" /><stop offset=".75" stopColor="#a78bfa" /><stop offset="1" stopColor="#7c3aed" /></radialGradient>
        <radialGradient id={id('hl')} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff" stopOpacity=".4" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <radialGradient id={id('shd')} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#000" stopOpacity=".4" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <clipPath id={id('sc')}><circle cx="0" cy="0" r="10" /></clipPath>
        <marker id={id('ar')} viewBox="0 0 6 6" refX="5" refY="3" markerWidth={s ? 2.6 : 3.2} markerHeight={s ? 2.6 : 3.2} orient="auto"><path d="M0 0L6 3L0 6Z" fill="#cbd5e1" /></marker>
        <path id={id('rp')} d="M60 27 a33 33 0 1 1 -0.01 0" fill="none" />
      </defs>
      {s ? (
        <>
          {showTools && (
            <>
          <g transform="rotate(-28 34 92)"><rect x="4" y="85" width="64" height="12" rx="2" fill={url('rl')} opacity={0.95} /><path d="M12 85v5M24 85v5M36 85v5M48 85v5M60 85v5" stroke="#78350f" strokeWidth={1.4} /></g>
          <g transform="rotate(14 88 92)"><path d="M62 108 L112 108 L112 64 Z" fill={url('sq')} /><path d="M78 102 L106 102 L106 79 Z" fill="#0c1418" opacity={0.85} /><path d="M72 108v-5M84 108v-5M96 108v-5M112 96h-5M112 84h-5M112 72h-5" stroke="#1c0a02" strokeWidth={1.4} /></g>
            </>
          )}
          {showRest && (
            <>
          <circle cx="60" cy="60" r="40" fill="rgba(8,20,24,.6)" stroke={url('rc')} strokeWidth={3.6} />
          <circle cx="60" cy="60" r="33" fill="none" stroke={url('rc')} strokeWidth={1.6} strokeDasharray="3 5" />
          <text x="60" y="51" textAnchor="middle" fontFamily="Georgia,serif" fontWeight={900}><tspan fontSize="25" fill={url('pm')}>π</tspan><tspan fontSize="16" fill="#ef4444" fontStyle="italic" dx="1">r</tspan><tspan fontSize="10" fill="#ef4444" dy="-10.5">2</tspan></text>
          <path d="M30 63l2.4 3 3.4-10h9.5" fill="none" stroke="#facc15" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          <text x="40.5" y="65" textAnchor="middle" fontSize="9" fontWeight={900} fill="#facc15" fontFamily="sans-serif">9</text>
          <text x="82" y="65" textAnchor="middle" fontSize="9" fontWeight={900} fontFamily="sans-serif" fill="#e4e4e7">3<tspan fill="#4ade80">×</tspan>4</text>
          <g stroke="#cbd5e1" strokeWidth={1.5} fill="none"><path d="M44 87H75" markerEnd={url('ar')} /><path d="M50 91V70" markerEnd={url('ar')} /></g>
          <path d="M45 90L71 72" stroke="#3b82f6" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx="50" cy="86.5" r="1.9" fill="#ef4444" />
          <g strokeLinecap="round" strokeWidth={3.4} fill="none"><path d="M60 4v11M54.5 9.5h11" stroke="#3b82f6" /><path d="M54.5 110.5h11" stroke={MINUS} /><path d="M5 55l9 9M14 55l-9 9" stroke="#4ade80" /><path d="M104 60h11" stroke="#5feded" /></g>
          <circle cx="109.5" cy="53.5" r="2" fill="#5feded" /><circle cx="109.5" cy="66.5" r="2" fill="#5feded" />
          <g transform="translate(60 59) scale(1.15)">{inf(1.25)}</g>
          <svg x="1" y="0" width="30" height="32" viewBox="-13 -13 26 28">{cube}</svg>
          <svg x="90" y="1" width="28" height="30" viewBox="-12 -12 24 26">{sphere}</svg>
            </>
          )}
        </>
      ) : (
        <>
          {showTools && (
            <>
          <g transform="rotate(-28 34 92)"><rect x="4" y="86" width="64" height="10" rx="1.5" fill={url('rl')} opacity={0.92} /><path d="M9 86v4M14 86v2.5M19 86v4M24 86v2.5M29 86v4M34 86v2.5M39 86v4M44 86v2.5M49 86v4M54 86v2.5M59 86v4M64 86v2.5" stroke="#78350f" strokeWidth={0.8} /></g>
          <g transform="rotate(14 88 92)"><path d="M62 108 L112 108 L112 64 Z" fill={url('sq')} /><path d="M76 103 L107 103 L107 77 Z" fill="#0c1418" opacity={0.85} /><path d="M68 108v-3M74 108v-4.5M80 108v-3M86 108v-4.5M92 108v-3M98 108v-4.5M104 108v-3M112 100h-3M112 94h-4.5M112 88h-3M112 82h-4.5M112 76h-3M112 70h-4.5" stroke="#1c0a02" strokeWidth={0.8} /></g>
            </>
          )}
          {showRest && (
            <>
          <circle cx="60" cy="60" r="40" fill="rgba(8,20,24,.6)" stroke={url('rc')} strokeWidth={2.6} />
          <circle cx="60" cy="60" r="33" fill="none" stroke={url('rc')} strokeWidth={0.9} strokeDasharray="2 4" />
          <text fontSize="5.4" fontWeight={700} fill="#67e8f9" opacity={0.85} fontFamily="Georgia,serif" letterSpacing=".6"><textPath href={`#${id('rp')}`}>ax + b = 0 · ¾ + ¼ = 1 · √9 = 3 · 3 × 4 = 12 · 12 ÷ 3 = 4 ·</textPath></text>
          <text x="60" y="49" textAnchor="middle" fontFamily="Georgia,serif" fontWeight={900}><tspan fontSize="20" fill={url('pm')}>π</tspan><tspan fontSize="12.5" fill="#ef4444" fontStyle="italic" dx="1">r</tspan><tspan fontSize="7.5" fill="#ef4444" dy="-8.5">2</tspan></text>
          <path d="M34 60l1.8 2.3 2.6-7.4h7" fill="none" stroke="#facc15" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
          <text x="41.8" y="61.5" textAnchor="middle" fontSize="6.2" fontWeight={800} fill="#facc15" fontFamily="sans-serif">9</text>
          <text x="81" y="61.5" textAnchor="middle" fontSize="6.2" fontWeight={800} fontFamily="sans-serif" fill="#e4e4e7">3<tspan fill="#4ade80"> × </tspan>4</text>
          <g stroke="#cbd5e1" strokeWidth={0.8} fill="none"><path d="M44 85H76" markerEnd={url('ar')} /><path d="M50 89V65" markerEnd={url('ar')} /></g>
          <path d="M45 88.5L71 68" stroke="#3b82f6" strokeWidth={1.5} strokeLinecap="round" />
          <circle cx="50" cy="84.5" r="1.1" fill="#ef4444" />
          <text x="61" y="81" fontFamily="Georgia,serif" fontStyle="italic" fontSize="4.8" fontWeight={700} fill="#93c5fd">y = ax + b</text>
          <g strokeLinecap="round" strokeWidth={2.2} fill="none" opacity={0.9}><path d="M60 6v8M56 10h8" stroke="#3b82f6" /><path d="M56 110h8" stroke={MINUS} /><path d="M7 57l6 6M13 57l-6 6" stroke="#4ade80" /><path d="M106 60h8" stroke="#5feded" /></g>
          <circle cx="110" cy="55.5" r="1.2" fill="#5feded" opacity={0.9} /><circle cx="110" cy="64.5" r="1.2" fill="#5feded" opacity={0.9} />
          <g transform="translate(60 57.5) scale(.95)">{inf(1)}</g>
          <svg x="3" y="2" width="26" height="28" viewBox="-13 -13 26 28">{cube}</svg>
          <svg x="93" y="3" width="24" height="26" viewBox="-12 -12 24 26">{sphere}</svg>
            </>
          )}
        </>
      )}
    </svg>
  );
}
