"use client";

// (it. 1158, Julian: "down in the right corner it is very awkward; up, on the line of Learning · Lessons · Testing, a little to the right of them")
// Stop test, only while a test is under way: in the page's header, always in sight. The test draws it itself (probTry.tsx) into the place the
// page keeps for it ([data-stop-slot], MathExplorer.tsx). A small phone held sideways: the question alone is higher than the screen, the page
// goes down to it and the header is away, so there it stands on the test's own row, by the clock ([data-stop-here]). The window's own way of going takes it along (windowSwap.ts, modeWay.ts)
import { useLayoutEffect, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { KeyWords } from '../ui/KeyIcon';

/** `covers`: on a phone the test covers the whole screen, the header too (the five operations, for the keyboard): there it stands in the
 *  window's own first row, by « Back to Testing » ([data-stop-back], TestWindow.tsx) */
export function StopTest({ onStop, covers = false }: { onStop: () => void; covers?: boolean }): ReactElement | null {
  const [slot, setSlot] = useState<Element | null>(null);
  useLayoutEffect(() => {
    const low = window.matchMedia(covers ? '(max-width: 47.99rem)' : '(orientation: landscape) and (max-width: 47.99rem) and (max-height: 37.49rem)');
    const place = () => setSlot(document.querySelector(!low.matches ? '[data-stop-slot]' : covers ? '[data-stop-back]' : '[data-stop-here]'));
    place(); low.addEventListener('change', place);
    return () => low.removeEventListener('change', place);
  }, [covers]);
  return slot && createPortal(<button type="button" data-stop-test onClick={onStop} className="mxk mxk-stop-up mxk-st"><KeyWords n="stop" t="Stop test" /></button>, slot);
}
