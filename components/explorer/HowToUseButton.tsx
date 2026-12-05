"use client";

import type { ReactElement } from 'react';

// How to use (Julian, it. 269): the button that starts the tour (the tour itself — HowToUse.tsx — is loaded only when
// it is needed, it. 333)
export function HowToUseButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }): ReactElement {
  return (
    <button type="button" data-howto onClick={onClick} disabled={disabled} title="A short tour of this page"
      className="shrink-0 flex items-center gap-1.5 h-[1.875rem] pl-1.5 pr-3 rounded-full border border-cyan-500/50 bg-zinc-900/80 text-[11px] font-black uppercase tracking-wider text-cyan-300 whitespace-nowrap cursor-pointer transition-[filter,translate] hover:brightness-125 hover:-translate-y-px disabled:opacity-40 disabled:cursor-default disabled:hover:translate-y-0">
      <span aria-hidden="true" className="w-5 h-5 rounded-full bg-cyan-500 text-zinc-950 flex items-center justify-center text-[12px] leading-none">?</span>
      How to use
    </button>
  );
}
