"use client";

import type { ReactElement } from 'react';
import { GROUP_BOX } from './ActionButtons';
import { PauseNav } from './ControlsColumn';

// (it. 433, Julian) Pause / Back (Prev) / Next as a player bar at the bottom of the screen, in the middle — like How to
// use's own bar — shown while an explanation runs or can be stepped through. It frees the controls column (only the
// settings stay there). `lift`: a tour's bar takes the bottom, so this one sits above it. On a phone it stays above
// the steps bar at the screen's bottom edge
export function PlayerBar({ show, lift, ...nav }: { show: boolean; lift: boolean; isAnimating: boolean; seeking: boolean; paused: boolean; onTogglePause: () => void; canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void }): ReactElement {
  return (
    <div role="group" aria-label="Step controls" aria-hidden={!show || undefined} inert={!show}
      className={`fixed z-[60] left-1/2 -translate-x-1/2 ${lift ? 'bottom-[4.75rem] phone:bottom-[6.5rem]' : 'bottom-4 phone:bottom-[2.75rem]'} ${GROUP_BOX} bg-[#15181f]/95 rounded-2xl px-2 py-1.5 flex items-center gap-2 transition-[opacity,translate,bottom] duration-300 ease-out ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'}`}>
      <PauseNav header {...nav} />
    </div>
  );
}
