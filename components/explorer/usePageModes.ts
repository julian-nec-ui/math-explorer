"use client";

// (it. 332) What MathExplorer did by itself for the modes, as small hooks: the five tests, the page's leave guards, the
// frame's slide when the operation changes, and the entrance animations (back to Learning, another operation's board).
// The behaviour is the one described in MathExplorer and NOTES (it. 226, 261, 280, 303–311, 328, 329).

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import type { MathOp } from '../math/shared';
import { OPERATIONS } from '../operations/registry';
import { useAdditionTest } from '../testing/useAdditionTest';
import type { Mode } from './ModeToggle';
import type { Way } from './modeWay';
import type { Problem } from './useProblem';

// (it. 303–311) a test for every operation, each with its own state; (it. 328) Whole / Decimal chosen in its set-up
export function useTests(problem: Problem) {
  const setFloat = (f: boolean) => problem.chooseType(f ? 'float' : 'integer');
  const addTest = useAdditionTest(problem.numberTypes.addition === 'float', 'add', setFloat);
  const subTest = useAdditionTest(problem.numberTypes.subtraction === 'float', 'sub', setFloat);
  const mulTest = useAdditionTest(problem.numberTypes.multiplication === 'float', 'mul');
  const divTest = useAdditionTest(problem.numberTypes.division === 'float', 'div');
  const fracTest = useAdditionTest(false, 'frac');
  const op = problem.activeOp;
  const test = op === 'subtraction' ? subTest : op === 'multiplication' ? mulTest : op === 'division' ? divTest : op === 'fractions' ? fracTest : addTest;
  return { test, all: [[addTest, 'addition'], [subTest, 'subtraction'], [mulTest, 'multiplication'], [divTest, 'division'], [fracTest, 'fractions']] as const };
}

// (it. 227) the browser's "Leave site?" while `leave`; (it. 261) the phone's Back button while `back`: our own question
// (`onBack`), every time — an extra history entry catches it, taken away again when it is no longer needed
export function useLeaveGuards(leave: boolean, back: boolean, onBack: () => void): void {
  useEffect(() => {
    if (!leave) return;
    const ask = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [leave]);
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  useEffect(() => {
    if (!back) return;
    window.history.pushState({ mxGuard: true }, '');
    let ours = false;
    const onPop = () => {
      if (ours) return;
      window.history.pushState({ mxGuard: true }, '');
      onBackRef.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if ((window.history.state as { mxGuard?: boolean } | null)?.mxGuard) { ours = true; window.history.back(); }
    };
  }, [back]);
}

// (it. 329) another operation while Lessons or Testing is open: the frame slides in from the side of the tab chosen;
// entering the mode keeps the frame's own opening (null)
export function useFrameEnter(activeOp: MathOp, mode: Mode): 'l' | 'r' | null {
  const opMove = useRef<{ op: MathOp; mode: Mode; dir: 'l' | 'r' | null }>({ op: activeOp, mode, dir: null });
  if (opMove.current.mode !== mode) opMove.current = { op: activeOp, mode, dir: null };
  else if (opMove.current.op !== activeOp) {
    const was = OPERATIONS.findIndex(o => o.id === opMove.current.op), now = OPERATIONS.findIndex(o => o.id === activeOp);
    opMove.current = { op: activeOp, mode, dir: now < was ? 'l' : 'r' };
  }
  return opMove.current.dir;
}

// Back to Learning: each [data-enter] element slides in from its side (data-enter-dir: "l" / "r" / "f" given, or by
// where its centre is in the panel); `done` after (layouts measure again). (it. 1139) `way`: from another mode, all of them from
// that side (`sides`: each from its own); the switch and the tabs, there in every mode, stay where they are
// (it. 280) another operation in Learning: the panel's data-op-enter for `opMs` (PageStyles: opBoardIn …) — not on the
// way back from Testing / Lessons, nor at the start
export function useEnterAnimations(panelRef: RefObject<HTMLDivElement | null>, entering: boolean, way: Way | null, done: () => void, activeOp: MathOp, framed: boolean, opMs: number): void {
  const doneRef = useRef(done);
  doneRef.current = done;
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!entering || !panel) return;
    const p = panel.getBoundingClientRect();
    const mid = p.left + p.width / 2;
    const els = [...panel.querySelectorAll<HTMLElement>(way ? '[data-enter]:not([data-mode-row], nav), [data-enter-mode]' : '[data-enter]')];
    for (const el of els) {
      // (it. 1048: what is hidden there — the band waiting off the title's row — is not slid in: its slide showed it, behind the title)
      if (el.getAttribute('aria-hidden') === 'true' || getComputedStyle(el).opacity === '0' || getComputedStyle(el).visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (el.hasAttribute('data-enter-mode')) { el.dataset.enterDir = 'f'; continue; }
      if (way && way !== 'sides' && el.dataset.enter !== 'f') { el.dataset.enterDir = way; continue; }
      el.dataset.enterDir = ['l', 'r', 'f'].includes(el.dataset.enter ?? '') ? el.dataset.enter : r.left + r.width / 2 < mid - 1 ? 'l' : 'r';
    }
    const id = window.setTimeout(() => { doneRef.current(); window.dispatchEvent(new Event('resize')); }, 1700);
    return () => { window.clearTimeout(id); for (const el of els) delete el.dataset.enterDir; };
  }, [entering, way, panelRef]);
  const skip = useRef({ first: true, framed, entering });
  skip.current.framed = framed;
  skip.current.entering = entering;
  useLayoutEffect(() => {
    const s = skip.current;
    const panel = panelRef.current;
    if (s.first) { s.first = false; return; }
    if (!panel || s.framed || s.entering) return;
    panel.removeAttribute('data-op-enter');
    void panel.offsetWidth;
    // (it. 733, Julian) Addition opens out of its tab: the tab's middle across each board (PageStyles opBoardOpen)
    // (measured again for a few frames: a board may still be taking its size, its width 0 at first)
    let frames = 0, raf = 0;
    const aim = () => {
      const t = document.querySelector<HTMLElement>('button[data-op][aria-pressed="true"]')?.getBoundingClientRect();
      // (px from the board's left, and the circle's last radius: to the farthest corner of what it shows — addition's
      // board box may be narrower than its digits, even 0 wide)
      panel.querySelectorAll<HTMLElement>('[data-op-board]').forEach(b => {
        const r = b.getBoundingClientRect(), c = (b.firstElementChild ?? b).getBoundingClientRect();
        const L = c.width ? c.left : r.left, R = c.width ? c.right : r.right, H = Math.max(r.height, c.bottom - r.top);
        if (!t || R - L <= 0) return;
        const x = Math.min(R, Math.max(L, t.left + t.width / 2));
        const k = r.width && b.offsetWidth ? r.width / b.offsetWidth : 1; // (the board may be scaled)
        b.style.setProperty('--ox', `${((x - r.left) / k).toFixed(1)}px`);
        b.style.setProperty('--or', `${(Math.hypot(Math.max(x - Math.min(L, r.left), Math.max(R, r.right) - x), H) / k + 8).toFixed(1)}px`);
      });
      if (++frames < 12) raf = requestAnimationFrame(aim);
    };
    aim();
    panel.setAttribute('data-op-enter', '');
    const id = window.setTimeout(() => panel.removeAttribute('data-op-enter'), opMs);
    return () => { window.clearTimeout(id); cancelAnimationFrame(raf); panel.removeAttribute('data-op-enter'); };
  // (only when the operation changes)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOp]);
}
