// (it. 1083, Julian: "engraved a little on its edge, but discreet") the ▶ of Start learning / explaining / exploring, let into its key: its
// face lies lower than the key, so the cut's upper and left walls are in shade, and a thread of light lies on the lower lip. Plain shapes, no
// filter: the panel moves as one layer on a phone
import { type ReactElement } from 'react';

const SHAPE = 'M7 4.2v15.6a.8.8 0 0 0 1.2.7l12.4-7.8a.8.8 0 0 0 0-1.4L8.2 3.5a.8.8 0 0 0-1.2.7z';

export const PlayCut = (): ReactElement => (
  <svg viewBox="0 0 24 24" aria-hidden="true" overflow="visible">
    <path d={SHAPE} transform="translate(0.55 1.2)" fill="#ffffff" opacity="0.42" />
    <path d={SHAPE} transform="translate(-0.4 -0.5)" fill="#0a1218" opacity="0.36" />
    <path d={SHAPE} fill="#0a1218" opacity="0.72" />
    <path d={SHAPE} transform="translate(1.7 1.95) scale(0.89)" fill="#e9eef2" />
  </svg>
);
