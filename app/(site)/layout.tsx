import type { ReactNode } from 'react';
import { SiteShell } from '@/components/site/SiteShell';

// (it. 516) The start page and its pages share one frame (kept while moving between them: the tabs slide)
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
