// (it. 1081, Julian: the plate arrow, "two faces that come up to the point", metal-white, its edges cut inwards) Sign in's arrow: a dart of
// brushed metal. Its upper face takes the light, the lower one is in shade, a ridge runs along the middle to the point; round it a cut edge,
// and it lies in the key's own metal: a dark line round it, a thin light on the lower lip, a little shadow (all drawn, no CSS filter: the
// gate, signInGate.ts, blurs it as it melts)
import { useId, type ReactElement } from 'react';

const SHAPE = 'M1.6 3.4L23.2 12L1.6 20.6L6.6 12z';

export function GateArrow(): ReactElement {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" overflow="visible">
      <defs>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="1" y2="0.55">
          <stop offset="0" stopColor="#e9f0f3" /><stop offset="0.38" stopColor="#ffffff" /><stop offset="0.7" stopColor="#dbe5e9" /><stop offset="1" stopColor="#f7fbfc" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="1" x2="1" y2="0.2">
          <stop offset="0" stopColor="#97a9b1" /><stop offset="0.45" stopColor="#bfcdd3" /><stop offset="1" stopColor="#e0e9ec" />
        </linearGradient>
      </defs>
      {/* its shadow on the key, the light on the lower lip, the dark line of the cut */}
      <path d={SHAPE} transform="translate(0.4 1.5)" fill="#04181b" stroke="#04181b" strokeWidth="1.6" strokeLinejoin="round" opacity="0.14" />
      <path d={SHAPE} transform="translate(0.3 1.1)" fill="#04181b" stroke="#04181b" strokeWidth="0.7" strokeLinejoin="round" opacity="0.22" />
      <path d={SHAPE} transform="translate(0 0.7)" fill="none" stroke="#c9f1ec" strokeOpacity="0.22" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={SHAPE} fill="#0d2c30" stroke="#0d2c30" strokeOpacity="0.8" strokeWidth="0.8" strokeLinejoin="round" />
      {/* the edge, cut inwards: each side as the light finds it */}
      <path d="M1.6 3.4L23.2 12L19.82 12L4.5 5.9z" fill="#ffffff" />
      <path d="M23.2 12L1.6 20.6L4.5 18.1L19.82 12z" fill="#768a93" />
      <path d="M6.6 12L1.6 3.4L4.5 5.9L8.05 12z" fill="#b4c3ca" />
      <path d="M1.6 20.6L6.6 12L8.05 12L4.5 18.1z" fill="#8799a2" />
      {/* the two faces, and the ridge between them */}
      <path d="M4.5 5.9L19.82 12L8.05 12z" fill={`url(#${id}u)`} />
      <path d="M8.05 12L19.82 12L4.5 18.1z" fill={`url(#${id}l)`} />
      <path d="M6.6 12.25H19.82" stroke="#4d626b" strokeOpacity="0.75" strokeWidth="0.55" />
      <path d="M6.6 11.75H19.82" stroke="#ffffff" strokeWidth="0.5" />
    </svg>
  );
}
