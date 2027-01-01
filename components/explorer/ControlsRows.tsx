"use client";

// ——— The controls as rows over the exercise (it. 1073, Julian: "the keys drive the app — in line, at equal distances; the numbers under
// them, at the left edge, with room to grow") ———
// Learning, on a tablet, a desktop and a phone held upright (`rows` in MathExplorer). Two layers under Learning · Lessons · Testing:
//   1. what runs the explanation: Explain to Me · New Numbers · Stop in their frame, Step delay (its words and its drum one piece), Back
//   2. the subject's own choices (`more`: Money | Time, Draw line | Read graph …): in as many rows as they need
// The distances are the page's variables (app/globals.css, --k-…): none is written here
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode, type RefObject } from 'react';
import { CountDrum, STEP_DELAYS_MS, type NumberType } from '../math/shared';
import type { FracOp } from '../operations/fractions/model';
import type { DivisionMethod, DivisionResult } from '../operations/basic/DivisionBoard';
import { GROUP_BOX } from './ActionButtons';
import { BackKey } from './BoardBack';
import { EDGE_5 } from './constants';
import { FitScale, SlideToggle } from './ModeToggle';
import { PlusMinus } from './PlusMinus';
import { useGradeNumbers } from './useGradeNumbers';
import type { Problem, SignMode } from './useProblem';
import { useGrade } from '../roadmap/grades';
import { rawPx } from '../math/remK';

const MS = 900, EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const NUMBER_OPS = ['addition', 'subtraction', 'multiplication', 'division'];
/** a page variable (--k-…) in px */
export const px = (v: string): number => { const d = document.documentElement, n = parseFloat(getComputedStyle(d).getPropertyValue(v)) || 0; return n * (parseFloat(getComputedStyle(d).fontSize) || 16); };

// where the rows stand: `--k-layer` under the mode switch — or, on a wide window with room on that row, the first of them beside it, in
// line (the middle of its keys on the switch's middle), so the exercise has the height
function useRowsPlace(ref: RefObject<HTMLDivElement | null>): { top: number; left: number | null } {
  const [at, setAt] = useState<{ top: number; left: number | null }>({ top: 0, left: null });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = () => {
      const row = document.querySelector<HTMLElement>('[data-mode-row]'), sw = row?.querySelector<HTMLElement>('[role="switch"]'), run = el.firstElementChild as HTMLElement | null;
      if (!row || !sw || !run || !sw.offsetHeight || !el.offsetWidth) return;
      // (it. 1102) opened without a grade every subject has its tab, on a row of its own under the title, where the mode switch stands: the
      // switch goes under them, and the keys with it (they lay over the tabs)
      const tabs = document.querySelector<HTMLElement>('[data-head-row] button[data-op]')?.closest('nav')?.getBoundingClientRect(), was = parseFloat(row.style.marginTop) || 0, own = row.getBoundingClientRect(), y = own.top - was;
      const down = tabs && tabs.height && tabs.bottom > y - 4 && tabs.top < y + own.height && tabs.left < own.right ? Math.round(tabs.bottom + Math.max(px('--k-layer'), (run.offsetHeight - own.height) / 2 + px('--k-gap')) - y) : 0;
      if (Math.abs(down - was) > 1) row.style.marginTop = down ? `${down}px` : '';
      const s = sw.getBoundingClientRect(), box = el.getBoundingClientRect(), gap = px('--k-gap');
      const need = [...run.children].reduce((w, c) => w + (c as HTMLElement).offsetWidth, 0) + gap * (run.childElementCount - 1);
      const start = row.offsetWidth + 3 * gap;
      const left = window.matchMedia('(min-width: 64rem) and (min-height: 37.5rem)').matches && start + need <= el.offsetWidth ? start : null;
      const goal = left === null ? s.bottom + px('--k-layer') : s.top + s.height / 2 - run.offsetHeight / 2;
      setAt(p => { const top = Math.round((p.top + goal - box.top) * 2) / 2; return Math.abs(top - p.top) < 0.75 && left === p.left ? p : { top: Math.abs(top - p.top) < 0.75 ? p.top : top, left }; });
    };
    place();
    const ro = new ResizeObserver(place);
    [el, document.querySelector('[data-head-row]'), document.querySelector('[data-mode-row]')].forEach(e => { if (e) ro.observe(e); });
    window.addEventListener('resize', place);
    const later = [250, 1200].map(ms => window.setTimeout(place, ms));
    return () => { ro.disconnect(); window.removeEventListener('resize', place); later.forEach(window.clearTimeout); };
  }, [ref, at.top, at.left]);
  useEffect(() => () => { const row = document.querySelector<HTMLElement>('[data-mode-row]'); if (row) row.style.marginTop = ''; }, []);
  return at;
}

export function ControlsRows({ boxRef, problem, isAnimating, stepDelay, setStepDelay, actions, back, more, aside, draw, fold = false }: {
  boxRef: RefObject<HTMLDivElement | null>; problem: Problem; isAnimating: boolean; stepDelay: number; setStepDelay: (v: number) => void;
  /** Explain to Me · New Numbers · Stop (or Pause · Back · Next · Stop while it explains) */
  actions: ReactNode;
  /** Back to the roadmap: shown (its room is kept while it is not) */
  back: boolean;
  /** (it. 1144) Draw it, before Back: on the subjects that have it */
  draw?: ReactNode;
  /** the subject's own choices, after the numbers' */
  more?: ReactNode;
  /** a up: the choices fold away (while it explains) */
  fold?: boolean;
  /** beside or under the exercise (Multiplication's times table: TimesSeat) */
  aside?: ReactNode;
}): ReactElement {
  const { top, left } = useRowsPlace(boxRef);
  // (Pause · Back · Next · Stop are a little narrower than Explain to Me · New Numbers · Stop: the frame keeps its width, so Step delay
  // does not move when an explanation starts)
  const frame = useRef<HTMLDivElement>(null), [kept, setKept] = useState(0);
  useLayoutEffect(() => { const w = frame.current?.offsetWidth ?? 0; if (!isAnimating && w) setKept(k => (Math.abs(k - w) < 1 ? k : w)); });
  const grade = useGrade();
  const { activeOp: op, numberTypes, divisionMethod, effectiveDivisionResult, effectiveDecimals, changeDecimals, chooseType, chooseDivisionMethod, chooseDivisionResult } = problem;
  const { wholeOnly, naturalOnly } = useGradeNumbers(problem, isAnimating);
  const numbers = NUMBER_OPS.includes(op), frac = op === 'fractions', isFloat = numberTypes[op] === 'float';
  const toggle = 'w-[9.5rem] up:w-full up:min-w-0', half = 'up:flex-1 up:min-w-0';
  const pair = <T extends string>(label: string, on: T, opts: [T, string, string, boolean?][], pick: (v: T) => void) => (
    <div role="group" aria-label={label} className="mxp-tray up:w-full" style={{ gap: 'var(--k-group)' }}>
      {opts.map(([v, name, hint, off]) => (
        <button key={v} type="button" data-op-drop disabled={isAnimating || off} title={hint} aria-pressed={on === v} onClick={() => pick(v)} style={{ '--d': 0, '--p': '#1f5668' } as CSSProperties}
          className={`mxp px-2.5! text-[0.8rem]! up:flex-1 disabled:opacity-40 ${on === v ? 'is-on' : ''}`}>{name}</button>
      ))}
    </div>
  );
  const choices = [
    frac && <div key="fo" className={half}><SlideToggle<FracOp> value={problem.fracOp} options={['add', 'mul', 'div']}
      labels={[<FitScale key="a"><PlusMinus /></FitScale>,
        <svg key="m" viewBox="0 0 24 24" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-label="times"><path d="M4 4l16 16M20 4 4 20" /></svg>,
        <svg key="d" viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-label="divided by"><path d="M3 12h18" /><circle cx="12" cy="4.6" r="2.3" fill="currentColor" stroke="none" /><circle cx="12" cy="19.4" r="2.3" fill="currentColor" stroke="none" /></svg>]}
      onChange={problem.chooseFracOp} disabled={isAnimating} ms={MS} ease={EASE} ariaLabel="What the fractions do: add, multiply or divide" className={toggle} labelClass="text-[11px] tracking-wider" /></div>,
    numbers && !wholeOnly && <div key="w" className={half}><SlideToggle<NumberType> value={numberTypes[op]} options={['integer', 'float']} labels={[<FitScale key="w">Whole</FitScale>, <FitScale key="d">Decimal</FitScale>]}
      onChange={chooseType} disabled={isAnimating} ms={MS} ease={EASE} ariaLabel="Whole numbers or numbers with decimals" className={toggle} labelClass="text-[11px] tracking-wider" /></div>,
    (numbers || frac) && !naturalOnly && <div key="s" className={half}><SlideToggle<SignMode> value={problem.signMode} options={['natural', 'integer']} labels={[<FitScale key="n">Natural</FitScale>, <FitScale key="s"><PlusMinus /></FitScale>]}
      onChange={problem.chooseSignMode} disabled={isAnimating} ms={MS} ease={EASE} ariaLabel="Natural numbers or numbers with signs" className={toggle} labelClass="text-[11px] tracking-wider" /></div>,
    // (Decimal: how many places each number has. It. 1232, Julian: on an upright phone they shared the switches' row, which shrank to half and the words lay over
    // the numbers: there they have a row of their own under the switches, N1 under the first, N2 under the second, and the row opens and closes softly)
    numbers && !wholeOnly && <div key="dec" className={`mxr-dec ${isFloat ? '' : 'is-off'}`} inert={!isFloat}><div><div>{(['n1', 'n2'] as const).map(w => {
      const d = effectiveDecimals(w), step = 'w-6.5 h-6.5 flex items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 text-sm font-bold leading-none hover:border-cyan-700 hover:text-cyan-300 disabled:opacity-40 disabled:hover:border-zinc-700 disabled:hover:text-zinc-300';
      return (
        <div key={w} role="group" aria-label={`Decimal places in ${w.toUpperCase()}`} className={`mxr-field h-[var(--k-pick)] not-up:animate-pop-in up:justify-between ${half}`}>
          <span className={`mxr-label ${w === 'n1' ? 'text-cyan-500' : 'text-pink-500'}`}>{w.toUpperCase()} Decimals</span>
          <span className="flex items-center" style={{ gap: 'var(--k-group)' }}>
            <button type="button" className={step} onClick={() => changeDecimals(w, -1)} disabled={isAnimating || d <= 0} aria-label={`Fewer decimal places in ${w.toUpperCase()}`}>−</button>
            <span className={`w-5 text-center text-xs font-bold ${w === 'n1' ? 'text-cyan-400' : 'text-pink-400'}`} aria-live="polite">{d}</span>
            <button type="button" className={step} onClick={() => changeDecimals(w, 1)} disabled={isAnimating || d >= 4} aria-label={`More decimal places in ${w.toUpperCase()}`}>+</button>
          </span>
        </div>
      );
    })}</div></div></div>,
    op === 'division' && <span key="dm" className="up:w-full">{pair<DivisionMethod>('Decimal method', divisionMethod, [
      ['classic', 'CLASSIC', 'Move the decimal point by the divisor’s decimal places, so the divisor becomes a whole number'],
      ['equalize', 'EQUAL DECIMALS', 'Give both numbers the same number of decimal places, so both become whole numbers']], chooseDivisionMethod)}</span>,
    op === 'division' && <span key="dr" className="up:w-full">{pair<DivisionResult>('Division result', effectiveDivisionResult, [
      ['remainder', 'REMAINDER', isFloat ? 'Numbers with decimals always give a result with decimals' : 'Stop at the ones: the quotient is a whole number and what is left over is the remainder', isFloat],
      ['decimals', 'DECIMALS', 'Go on after the decimal point: the quotient gets up to 3 decimal places']], chooseDivisionResult)}</span>,
    more && <Fragment key="more">{more}</Fragment>,
  ].filter(Boolean);
  return (
    <div ref={boxRef} data-controls data-rows className={`mxr relative z-[21] shrink-0 ${EDGE_5} phone:portrait:mr-[-0.125rem]`} style={{ marginTop: top }}>
      <div className="mxr-row" style={left === null ? undefined : { marginLeft: left }}>
        <div ref={frame} data-enter data-band-col style={isAnimating && kept ? { minWidth: kept } : undefined} className={`${GROUP_BOX} shrink-0 rounded-2xl px-2.5 py-2 up:w-full up:px-2 up:py-1.5 up:rounded-xl`}>
          <div className={`flex items-center up:justify-between ${isAnimating ? 'justify-between' : ''}`} style={{ gap: 'var(--k-gap)' }}>{actions}</div>
        </div>
        <div data-enter data-step-delay role="group" aria-label="Step delay" className="mxr-field shrink-0">
          <span className="mxr-label text-cyan-500">Step delay</span>
          <CountDrum value={stepDelay} min={0} max={STEP_DELAYS_MS.length - 1} onChange={setStepDelay} grow={1.3} color="cyan" label={`Step delay: ${STEP_DELAYS_MS[stepDelay] / 1000} seconds`} format={i => String(STEP_DELAYS_MS[i] / 1000)}
            textStyle={i => (STEP_DELAYS_MS[i] === 2000 ? { fontSize: '26.75px' } : undefined)} />
        </div>
        {draw && <span data-enter className={`shrink-0 ${left === null ? 'up:ml-auto' : ''}`}>{draw}</span>}
        <span data-enter data-back-slot className={`shrink-0 ${left === null ? (draw ? 'ml-auto up:ml-0' : 'ml-auto') : ''}`} style={{ visibility: back ? undefined : 'hidden' }}><BackKey inline grade={grade} /></span>
      </div>
      {choices.length > 0 && <div className={`mxr-fold ${fold ? 'is-folded' : ''}`} inert={fold}><div key={op} data-enter data-choices className="mxr-row">{choices}</div></div>}
      {aside}
    </div>
  );
}

// the exercise under the rows: how far its area moves so that the first thing drawn in it stands `--k-exercise` under them (a board has
// some empty room of its own at its top, not the same on every subject). Found when the subject or the screen changes, then kept:
// nothing moves while the numbers change or an explanation runs. `asChoices`: it begins with the subject's own keys (Probability)
export function useExerciseTop(view: RefObject<HTMLElement | null>, box: RefObject<HTMLElement | null>, on: boolean, key: string, asChoices: boolean): number {
  const [m, setM] = useState(0);
  useLayoutEffect(() => {
    if (!on) return;
    const until = performance.now() + 3200;
    let raf = 0, t = 0;
    const FIRST = '[data-vo-board], [data-drum], [data-drumbox], [data-fracdrums], .rounded-md.border-2, [data-prob-key], [data-mt-coins], [data-mt-time] > *, [data-lines-up], [data-first]';
    const look = () => {
      const v = view.current, b = box.current;
      if (v && b && b.offsetHeight) {
        const scroll = v.scrollTop;
        let first = Infinity;
        const at = (e: HTMLElement): void => {
          if (e.closest('[data-drum-real], [data-drum-layer], [data-voice-dock]')) return;
          const r = e.getBoundingClientRect();
          if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') return;
          const ob = e.closest<HTMLElement>('[data-op-board]'), y = ob ? parseFloat(getComputedStyle(ob).translate.split(' ')[1] ?? '0') || 0 : 0;
          first = Math.min(first, r.top - y);
        };
        v.querySelectorAll<HTMLElement>(FIRST).forEach(at);
        // (a board that is a picture — Ratios, Tenths, Equal Fractions …: the first thing in it)
        if (first === Infinity) v.querySelectorAll<HTMLElement>('[data-say-left] > :first-child').forEach(at);
        if (first < Infinity && !scroll) {
          const d = b.getBoundingClientRect().bottom + px(asChoices ? '--k-layer' : '--k-exercise') - (v.querySelector('[data-vo-board]') ? px('--k-solids-up') + rawPx('--k-solids-foot') : 0) - first;
          if (Math.abs(d) >= 0.75) setM(x => Math.round((x + d) * 2) / 2);
        }
      }
      if (performance.now() < until) t = window.setTimeout(() => { raf = requestAnimationFrame(look); }, 60);
    };
    look();
    return () => { window.clearTimeout(t); cancelAnimationFrame(raf); };
  }, [view, box, on, key, asChoices]);
  return m;
}
