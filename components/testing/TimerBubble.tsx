"use client";

// (it. 895, Julian — macheta de386fd5) The timed test's bubble over the clock: at 2:00, 1:00 and 0:00 left. Garnet
// metal (Log out's / the ✕'s), its white words etched in metal, its arrow at the middle of the clock under it. Shown 5 s
// or until clicked (useAdditionTest.closeBubble: the clock stands still meanwhile). Styles: .mx-tbubble (globals.css)
// `align`: where it stands — centred on the clock, or from its left edge (the controls column, near the page's left)
// or its right edge (the phone's test frame, the clock on the right); the arrow always at the clock's middle; `below`:
// under the clock (the controls column: Learning · Lessons · Testing is above it)
import { useLayoutEffect, useRef, type ReactElement } from 'react';

const TEXT: Record<120 | 60 | 0, string> = { 120: '2 minutes left in your test', 60: '1 minute left in your test', 0: "Time's up — your test has ended" };

export function TimerBubble({ sec, onClose, small = false, align = 'center', below = false }: { sec: 120 | 60 | 0 | null; onClose: () => void; small?: boolean; align?: 'center' | 'start' | 'end'; below?: boolean }): ReactElement | null {
  const ref = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const b = ref.current, clock = b?.parentElement?.querySelector<HTMLElement>('[role="timer"]');
    if (!b || !clock) return;
    // the arrow over the clock's middle, measured from the bubble's own edge
    const c = clock.getBoundingClientRect(), r = b.getBoundingClientRect();
    b.style.setProperty('--ax', `${c.left + c.width / 2 - r.left}px`);
  }, [sec, align]);
  if (sec === null) return null;
  return (
    <button ref={ref} type="button" role="status" aria-live="polite" onClick={onClose} title="Close" className={`mx-tbubble mx-tbubble-${align} ${below ? 'mx-tbubble-below' : ''} ${small ? 'mx-tbubble-sm' : ''}`}>
      <span className="mx-tbubble-text">{TEXT[sec]}</span><span aria-hidden="true" className="mx-tbubble-x">✕</span>
    </button>
  );
}
