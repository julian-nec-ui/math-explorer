// (it. 1172) Write it: its own drawings — the speaker whose waves leave it while it speaks, the star, the rubber
import type { ReactElement } from 'react';

export const Horn = ({ talking, big = false, onClick }: { talking: boolean; big?: boolean; onClick: () => void }): ReactElement => (
  <button type="button" data-wr-horn className={`wr-horn ${talking ? 'is-on' : ''} ${big ? 'is-big' : ''}`} aria-label="Say it again" onClick={onClick}>
    <i /><i /><i />
    <svg viewBox="0 0 48 48" aria-hidden="true"><path className="b" d="M7 19v10h7l10 8V11l-10 8z" /><path className="w" d="M30 19q4 5 0 10" /><path className="w" d="M34.5 14q8 10 0 20" /><path className="w" d="M39 9q12 15 0 30" /></svg>
  </button>
);
// (Julian: "a white star, metallic, with its nice smile"; no light round it: it stands on the key's own metal, matt, with its shadow) its arms in two
// faces each, one lit and one in the shade; the middle smooth, under the face
const TIPS = [[24, 4.6], [29.7, 16.6], [42.8, 18.3], [33.2, 27.4], [35.6, 40.4], [24, 34.1], [12.4, 40.4], [14.8, 27.4], [5.2, 18.3], [18.3, 16.6]], OUTLINE = `M${TIPS.join('L')}z`;
export const Star = (): ReactElement => (
  <svg viewBox="0 0 48 48" className="wr-smile" aria-hidden="true">
    <defs>
      <linearGradient id="wr-star-m" x1="0.2" y1="0" x2="0.75" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#eff0f1" /><stop offset="1" stopColor="#d3d7dc" /></linearGradient>
      <radialGradient id="wr-star-v" gradientUnits="userSpaceOnUse" cx="24" cy="25" r="13.5"><stop offset="0.55" stopColor="#f3f4f4" /><stop offset="1" stopColor="#f3f4f4" stopOpacity="0" /></radialGradient>
    </defs>
    <path d={OUTLINE} fill="#d2bf8a" stroke="#d2bf8a" strokeWidth="2.2" strokeLinejoin="round" />
    <path d={OUTLINE} fill="url(#wr-star-m)" stroke="url(#wr-star-m)" strokeWidth="0.8" strokeLinejoin="round" />
    {TIPS.map((p, k) => <path key={k} d={`M24 24.6L${p}L${TIPS[(k + 1) % 10]}z`} fill={k % 2 ? '#fff' : '#5b6b80'} opacity={k % 2 ? 0.15 : 0.17} />)}
    <path d={OUTLINE} fill="url(#wr-star-v)" />
    <circle cx="19.3" cy="22.8" r="1.9" fill="#1b3f73" /><circle cx="28.7" cy="22.8" r="1.9" fill="#1b3f73" /><path d="M18.7 27.3q5.3 5 10.6 0" fill="none" stroke="#1b3f73" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
export const Rubber = (): ReactElement => <svg viewBox="0 0 48 48" className="ln" aria-hidden="true"><path d="M27 8l13 13-19 19h-8l-7-7a3 3 0 0 1 0-4zM17 18l13 13M14 40h27" /></svg>;
export const Undo = (): ReactElement => <svg viewBox="0 0 48 48" className="ln" aria-hidden="true"><path d="M17 10L7 20l10 10M8 20h20a11 11 0 0 1 0 22h-7" /></svg>;
