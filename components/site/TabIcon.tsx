// (it. 684, Julian) The site tabs' icons — realistic like the fields' (FieldIcon): no frame, no plate, a glossy
// metal body with a light along the top, a dark edge and a soft shadow. Home a house, What we do a bulb (a diffuse
// yellow light in its middle), Explore math a compass, Contact us an envelope. Silver on the tabs not chosen, the
// tab's own colour on the chosen one (SiteTabs draws both, cross-faded like the words).
import { useId, type ReactElement } from 'react';

export type TabIconKind = 'home' | 'bulb' | 'compass' | 'mail';
/** light → dark: highlight, light, middle, dark, edge */
export type TabPal = { hi: string; l: string; m: string; d: string; st: string };

export const SILVER: TabPal = { hi: '#ffffff', l: '#e6ebef', m: '#a9b4bd', d: '#6d7983', st: '#2e3840' };
/** a glossy palette from a hue (the mock's formula) */
export const huePal = (h: number, s = 100): TabPal => ({
  hi: `hsl(${h} ${s}% 92%)`, l: `hsl(${h} ${s * 0.95}% 70%)`, m: `hsl(${h} ${s * 0.88}% 46%)`,
  d: `hsl(${h} ${s * 0.85}% 26%)`, st: `hsl(${h} ${s * 0.8}% 13%)`,
});

export function TabIcon({ kind, pal, className }: { kind: TabIconKind; pal: TabPal; className?: string }): ReactElement {
  const id = useId().replace(/:/g, '');
  const A = `url(#${id}a)`, R = `url(#${id}r)`, S = pal.st;
  const defs = (
    <defs>
      <linearGradient id={`${id}a`} x1="0" y1="0" x2=".25" y2="1">
        <stop offset="0" stopColor={pal.hi} /><stop offset=".28" stopColor={pal.l} /><stop offset=".66" stopColor={pal.m} /><stop offset="1" stopColor={pal.d} />
      </linearGradient>
      <radialGradient id={`${id}r`} cx=".35" cy=".3" r=".8">
        <stop offset="0" stopColor={pal.hi} /><stop offset=".35" stopColor={pal.l} /><stop offset=".75" stopColor={pal.m} /><stop offset="1" stopColor={pal.d} />
      </radialGradient>
      <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f4f7fa" /><stop offset=".45" stopColor="#aab4bd" /><stop offset=".55" stopColor="#7c8892" /><stop offset="1" stopColor="#d5dbe0" />
      </linearGradient>
      <radialGradient id={`${id}g`} cx="24" cy="17" r="13" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#fffbe0" /><stop offset=".22" stopColor="#ffe680" stopOpacity=".95" /><stop offset=".5" stopColor="#ffd23f" stopOpacity=".55" />
        <stop offset=".8" stopColor="#ffc400" stopOpacity=".15" /><stop offset="1" stopColor="#ffc400" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
  const sil = `url(#${id}s)`;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      {defs}
      {kind === 'home' && <>
        <path d="M9.5 24L24 12l14.5 12v18.5h-10V31h-9v11.5h-10z" fill={A} stroke={S} strokeWidth="1" />
        <path d="M2.8 22.8L24 4.8l21.2 18-3 3.4L24 10.8 5.8 26.2z" fill={R} stroke={S} strokeWidth="1" strokeLinejoin="round" />
        <path d="M6.5 21.6L24 6.9" stroke="#fff" strokeOpacity=".8" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="31" y="7" width="5" height="9" rx=".8" fill={A} stroke={S} strokeWidth=".9" />
      </>}
      {kind === 'bulb' && <>
        <path d="M24 3.5a14 14 0 0 1 8.6 25c-1.7 1.4-2.6 3.2-2.6 5.3V35H18v-1.2c0-2.1-.9-3.9-2.6-5.3A14 14 0 0 1 24 3.5z" fill={R} stroke={S} strokeWidth="1" />
        <path d="M24 4.3a13.2 13.2 0 0 1 8.1 23.6c-1.6 1.3-2.5 3-2.5 5V34.3H18.4v-1.4c0-2-.9-3.7-2.5-5A13.2 13.2 0 0 1 24 4.3z" fill={`url(#${id}g)`} />
        <path d="M20 34.5V26l-3-5M28 34.5V26l3-5M17 21l3.5 2 3.5-2 3.5 2 3.5-2" fill="none" stroke={S} strokeOpacity=".55" strokeWidth="1.1" strokeLinejoin="round" />
        <ellipse cx="18.5" cy="11.5" rx="4" ry="2.6" fill="#fff" opacity=".75" transform="rotate(-38 18.5 11.5)" />
        <rect x="17.5" y="35.6" width="13" height="3.6" rx="1.4" fill={sil} stroke="#39434b" strokeWidth=".8" />
        <rect x="18.3" y="39.6" width="11.4" height="3.2" rx="1.3" fill={sil} stroke="#39434b" strokeWidth=".8" />
        <path d="M20.5 43.2h7l-1.4 2.4h-4.2z" fill="#4b5560" />
      </>}
      {kind === 'compass' && <>
        <circle cx="24" cy="24" r="20.5" fill={R} stroke={S} strokeWidth="1" />
        <circle cx="24" cy="24" r="15.2" fill="#0d1a20" stroke={S} strokeWidth=".9" />
        <circle cx="24" cy="24" r="15.2" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1.2" />
        <path d="M24 11.5v3M24 33.5v3M11.5 24h3M33.5 24h3" stroke="#cfd8de" strokeOpacity=".75" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M30.5 17.5L26.6 26.6 21.4 21.4z" fill={A} stroke={S} strokeWidth=".7" strokeLinejoin="round" />
        <path d="M17.5 30.5l3.9-9.1 5.2 5.2z" fill={sil} stroke="#2b343b" strokeWidth=".7" strokeLinejoin="round" />
        <circle cx="24" cy="24" r="1.7" fill="#f3f6f8" stroke="#2b343b" strokeWidth=".6" />
        <path d="M10.5 15.5a16 16 0 0 1 10-8" stroke="#fff" strokeOpacity=".8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </>}
      {kind === 'mail' && <>
        <rect x="4.5" y="10" width="39" height="28" rx="4" fill={A} stroke={S} strokeWidth="1" />
        <path d="M6.5 13.2L24 27l17.5-13.8" fill="none" stroke={S} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M6.8 12.2L24 25.8l17.2-13.6" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1" />
        <path d="M6.5 36l12.3-11.3M41.5 36L29.2 24.7" stroke={S} strokeOpacity=".5" strokeWidth="1.2" />
        <path d="M8 11.6h15" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </>}
    </svg>
  );
}
