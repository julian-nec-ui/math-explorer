// (it. 1172) Write it: its own drawings — the speaker whose waves leave it while it speaks, the star, the rubber
import type { ReactElement } from 'react';

export const Horn = ({ talking, big = false, onClick }: { talking: boolean; big?: boolean; onClick: () => void }): ReactElement => (
  <button type="button" data-wr-horn className={`wr-horn ${talking ? 'is-on' : ''} ${big ? 'is-big' : ''}`} aria-label="Say it again" onClick={onClick}>
    <i /><i /><i />
    <svg viewBox="0 0 48 48" aria-hidden="true"><path className="b" d="M7 19v10h7l10 8V11l-10 8z" /><path className="w" d="M30 19q4 5 0 10" /><path className="w" d="M34.5 14q8 10 0 20" /><path className="w" d="M39 9q12 15 0 30" /></svg>
  </button>
);
// (Julian: "a white star, metallic, soft, with its nice smile", on the cobalt key) its light around it, its face in the key's blue
export const Star = (): ReactElement => (
  <svg viewBox="0 0 48 48" className="wr-smile" aria-hidden="true">
    <defs>
      <linearGradient id="wr-star-m" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.45" stopColor="#fdfdfb" /><stop offset="0.62" stopColor="#e6e8ea" /><stop offset="0.78" stopColor="#ffffff" /><stop offset="1" stopColor="#efe3bf" /></linearGradient>
      <radialGradient id="wr-star-g"><stop offset="0.35" stopColor="#fff6d8" stopOpacity="0.5" /><stop offset="1" stopColor="#fff6d8" stopOpacity="0" /></radialGradient>
    </defs>
    <circle cx="24" cy="24" r="24" fill="url(#wr-star-g)" />
    <path d="M24 4.6l5.7 12 13.1 1.700-9.600 9.100 2.400 13L24 34.100l-11.600 6.300 2.400-13-9.600-9.100 13.100-1.700z" fill="url(#wr-star-m)" stroke="#e6c66e" strokeWidth="1.500" strokeLinejoin="round" />
    <path d="M24 7.400l4.600 9.700" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" opacity="0.9" />
    <circle cx="19.300" cy="22.600" r="1.900" fill="#1b3f73" /><circle cx="28.700" cy="22.600" r="1.900" fill="#1b3f73" /><path d="M18.700 27.300q5.300 5 10.600 0" fill="none" stroke="#1b3f73" strokeWidth="2.200" strokeLinecap="round" />
  </svg>
);
export const Rubber = (): ReactElement => <svg viewBox="0 0 48 48" className="ln" aria-hidden="true"><path d="M27 8l13 13-19 19h-8l-7-7a3 3 0 0 1 0-4zM17 18l13 13M14 40h27" /></svg>;
export const Undo = (): ReactElement => <svg viewBox="0 0 48 48" className="ln" aria-hidden="true"><path d="M17 10L7 20l10 10M8 20h20a11 11 0 0 1 0 22h-7" /></svg>;
