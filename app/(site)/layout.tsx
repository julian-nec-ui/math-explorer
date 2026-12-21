import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/site/SiteShell';

// (it. 1001, Julian: a flash of the whole page when a field was tapped on a phone held upright) here the keyboard comes
// over the page and does not resize it. Resized (app/layout.tsx, needed by the tests), the emblem — sized in vh — shrank
// at once, and the low page left could even count as a phone held sideways: another layout for a moment
export const viewport: Viewport = { interactiveWidget: 'resizes-visual' };

// (it. 516) The start page and its pages share one frame (kept while moving between them: the tabs slide)
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
