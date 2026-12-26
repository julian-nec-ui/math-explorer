"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { runTabSnake } from '../site/tabSnake';
import { SnakeLines, useSnake, useTabSlide } from '../ui/snakeTabs';
import type { MathOp } from '../math/shared';
import { OPERATIONS } from '../operations/registry';
import { TOPIC_OPS, useGrade, useTopic } from '../roadmap/grades';

// (it. 669) a swipe past the last tab to the first (1) or before the first to the last (−1): the snake goes round the
// end (set by the swipe, MathExplorer, just before it chooses the tab)
export const snakeWrap = { v: 0 };

// Operation tabs: one equal column per operation below lg (it. 627: seven, with Slope & Lines; their short names there) (only the name, as on a tablet or desktop: no symbol on a phone, it saves room), one row on the right from lg up.
// The snake line (see `snake` above) is drawn over them, in an SVG the size of the tab row
// `hidden`: testing mode (Julian): not shown, but its room (and its width, which the steps window's lines up with) stays
export function OperationTabs({ navRef, activeOp: realOp, color, isAnimating, bandInline, onSelect, hidden = false, dim = false, askWhileBusy = false, none: noneProp = false, lead, all = false }: { navRef: RefObject<HTMLElement | null>; activeOp: MathOp; color: string; isAnimating: boolean; bandInline: boolean; onSelect: (op: MathOp) => void; hidden?: boolean; dim?: boolean; askWhileBusy?: boolean; none?: boolean; lead?: ReactNode; all?: boolean }): ReactElement {
  // (it. 456, Julian) the tour, telling about the tabs: the one the hand is on lit as if chosen — its stretch of the
  // line, its tint, its name in its colour, sliding from tab to tab — the page itself stays as it is ('mx-tour-tab')
  const [peek, setPeek] = useState<MathOp | null>(null);
  useEffect(() => {
    const on = (e: Event) => setPeek((e as CustomEvent<{ op: MathOp | null }>).detail?.op ?? null);
    window.addEventListener('mx-tour-tab', on);
    return () => window.removeEventListener('mx-tour-tab', on);
  }, []);
  const activeOp = peek ?? realOp;
  // (it. 663, Julian) opened from the Grades Roadmap: only that grade's parts (GRADE_OPS); `all`: every one, for Take a
  // Tour, which shows each part of the app
  const grade = useGrade();
  // (it. 671, Julian: "we are already on Addition") from the roadmap the topic is chosen: no tabs at all — in their
  // place the path, Grade 1 › Addition (the grade in its school's colour, the topic in its own); another topic: Roadmap
  // (it. 674) a topic of several operations (Decimals, Negative numbers): its operations as the tabs, no path
  const topic = useTopic();
  // (it. 1102) opened without a grade: every subject, on one row — where they do not fit (a phone, a tablet) they were a letter each, under the
  // keys: not shown there, as with a grade (Back goes to the roadmap, where a subject is chosen)
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const q = window.matchMedia('(max-width: 87rem)'), see = () => setNarrow(q.matches);
    see();
    q.addEventListener('change', see);
    return () => q.removeEventListener('change', see);
  }, []);
  const path = !all && !topic && (!!grade || narrow);
  const ops = path ? [] : grade && !all && topic ? OPERATIONS.filter(o => TOPIC_OPS[topic].includes(o.id)) : OPERATIONS;
  // (the general tour shows no tab chosen — but the one it tells about)
  const none = noneProp && !peek;
  // The snake line over the tabs and the move from tab to tab (it. 516: shared with the start page's tabs, see
  // ui/snakeTabs.tsx — unchanged)
  const activeIndex = none ? -1 : ops.findIndex(o => o.id === activeOp);
  const snake = useSnake(navRef, 'button[data-op]', activeIndex, ops.length);
  // (it. 669, Julian: "only the edge, like a snake, as before") another tab: the chosen tab's coloured outline moves along
  // the line to the new one like a snake, changing colour on the way (the start site's move, tabSnake.ts) — no tint box
  // sliding between the tabs; the new tab's tint fades in as the outline arrives
  const prevOp = useRef<MathOp | null>(none ? null : activeOp);
  useLayoutEffect(() => {
    const was = prevOp.current, now = none ? null : activeOp;
    prevOp.current = now;
    const wrap = snakeWrap.v;
    snakeWrap.v = 0;
    const nav = navRef.current;
    if (!nav || !was || !now || was === now) return;
    const i = ops.findIndex(o => o.id === was), j = ops.findIndex(o => o.id === now);
    if (i < 0 || j < 0) return;
    // (it. 670, Julian: a little faster) 650 ms here (the start site: SNAKE_MS, 630 since it. 672)
    // (it. 720, Julian) 30% faster again: 455 ms (the start site keeps its own pace)
    runTabSnake(nav, i, j, ops.map(o => o.tabEdge ?? o.color), wrap, 'button[data-op]', ['aria-pressed', 'true'], 455);
    const tint = nav.querySelectorAll<HTMLElement>('button[data-op]')[j]?.querySelector<HTMLElement>('[data-tab-tint]');
    tint?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 455, easing: 'ease-out' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOp, none]);
  const { slideRef, uRef } = useTabSlide(navRef, 'button[data-op]', ops.findIndex(o => o.id === activeOp), i => ops[i]?.color ?? color, true);

  return (
    <nav ref={navRef} data-enter aria-hidden={hidden || undefined} inert={hidden} className={`${hidden ? 'invisible max-md:hidden' : ''} ${dim ? 'opacity-45 hover:opacity-100 focus-within:opacity-100' : ''} transition-opacity duration-300 relative order-2 ${bandInline ? 'lg:order-3' : ''} w-full lg:w-auto land:w-auto! px-0.5 grid gap-1 lg:flex lg:justify-end`} style={{ gridTemplateColumns: path ? '1fr' : `repeat(${ops.length}, minmax(0, 1fr))` }} aria-label="Operations">
      <SnakeLines snake={snake} color={OPERATIONS.find(o => o.id === activeOp)?.tabEdge ?? color} slideRef={slideRef} uRef={uRef} />
      {/* (it. 414, Julian: "aliniată către o bază") on a desktop, Take a Tour stands just before the tabs, its bottom on
          their bottom edge; the room for it is kept on their left (lg:ml), and counted when the header measures them */}
      {lead && <span data-tour-lead className="hidden lg:flex land:flex invisible absolute right-full bottom-0 mr-3 w-max">{lead}</span>}
      {/* (it. 800, Julian) the path is now a breadcrumb on the left, under the title (GradePath). Its row keeps its height
          where the buttons at the top right (`lead`: ‹ 7th Grade, the user, Log out, Take a Tour) stand on it (lg up, and
          held sideways) — without it they rose above the frame (Julian); no width, so they go to the right edge */}
      {path && <span aria-hidden="true" className="hidden lg:block land:block w-0 overflow-hidden py-1.5 text-[11px] land:text-[13px] font-bold">{'\u00a0'}</span>}
      {ops.map(op => {
        const active = !none && activeOp === op.id;
        return (
          <button
            key={op.id}
            data-op={op.id}
            data-tab-label={op.label}
            type="button"
            // (Julian, it. 304) during an explanation the other tabs stay on: a click asks first (MathExplorer)
            disabled={isAnimating && (!askWhileBusy || active)}
            onClick={() => onSelect(op.id)}
            aria-pressed={active}
            className={`relative min-w-0 flex flex-row items-center justify-center gap-0.5 sm:gap-1 px-0 sm:px-2.5 lg:px-2 rounded-md text-[10.5px] sm:text-[11px] land:text-[13px] font-semibold cursor-pointer transition-all duration-300 hover:brightness-125 disabled:opacity-50 disabled:hover:brightness-100 py-1.5 ${active ? 'font-bold translate-y-[0.045rem]' : 'bg-transparent text-zinc-400 hover:text-zinc-200'}`}
            // The active tab is shown by its stretch of the line and its name, both in its colour — and (Julian) pushed in
            // a little, like a radio's band key: 1px lower, a shadow inside along its top and sides, a faint tint of its
            // colour, darker towards the middle
            style={active ? { color: op.color } : undefined}
          >
            {/* (Julian, it. 273) its tint and inner shadow fade out towards its open side (the side with no line: the top of
                the 1st, 3rd, 5th tab, the bottom of the 2nd, 4th) into the page's background, so no edge shows there */}
            {active && (
              <span data-tab-tint aria-hidden="true" className="absolute inset-0 rounded-[inherit] pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse 75% 90% at 50% 50%, rgba(0,0,0,0.38) 0%, color-mix(in srgb, ${op.color} 10%, transparent) 70%, color-mix(in srgb, ${op.color} 18%, transparent) 100%)`,
                  boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.6), inset 1px 0 2px rgba(0,0,0,0.35), inset -1px 0 2px rgba(0,0,0,0.35), inset 0 -1px 0 rgba(255,255,255,0.07)',
                  maskImage: `linear-gradient(${ops.indexOf(op) % 2 === 0 ? 'to top' : 'to bottom'}, #000 35%, transparent 100%)`,
                }} />
            )}
            {/* (it. 627, Julian) below lg the short name (Add., Subtr. …): seven full names don't fit a phone or a tablet */}
            {/* (it. 663) a grade's few tabs (3 at most): room for the full names everywhere */}
            {ops.length <= 3 ? <span className="relative max-w-full truncate">{op.label}</span> : <>
            {/* (it. 903) eleven tabs (Take a Tour, grade 4's two new ones): their full names didn't fit beside the title even on
                a 1456px desktop — the header's buttons went over the title; the short names up to 2xl (1536px) */}
            <span className={`relative max-w-full truncate ${ops.length > 9 ? '2xl:hidden' : 'lg:hidden'}`}>{op.short ?? op.label}</span>
            <span className={`relative max-w-full truncate hidden ${ops.length > 9 ? '2xl:inline' : 'lg:inline'}`}>{op.label}</span></>}
            {!op.board && <span className="relative hidden sm:inline text-[8px] font-bold uppercase tracking-wider px-1 py-px rounded bg-zinc-800 text-zinc-500 border border-zinc-700">Soon</span>}
          </button>
        );
      })}
    </nav>
  );
}
