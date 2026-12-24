"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode, type RefObject } from 'react';
import { EDGE_5 } from './constants';

// Each operation's title is tinted with its tab's colour, fading from left to right
// The title's colours come from its tab (OPERATIONS[].color): from a lighter tint of it on the left to the colour itself
const tint = (hex: string, amount: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount).toString(16).padStart(2, '0');
  return `#${mix((n >> 16) & 255)}${mix((n >> 8) & 255)}${mix(n & 255)}`;
};

const TITLE_3D: CSSProperties = {
  // Letter face: bright at the top, clearly shaded towards the bottom (the colour layer is added per operation)
  backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #ececf2 38%, #a9a9b5 74%, #74747f 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  filter: [
    'drop-shadow(0 -1px 0 rgba(255, 255, 255, 0.95))',  // bright light on the top edge
    // extruded side: eight layers going down and slightly right (depth), each darker than the last
    ...['#9b9ba7', '#898995', '#777783', '#666671', '#55555e', '#45454d', '#36363d', '#28282e']
      .map(c => `drop-shadow(0.3px 1px 0 ${c})`),
    'drop-shadow(2px 12px 10px rgba(0, 0, 0, 0.8))',    // shadow cast on the panel
  ].join(' '),
};

// 3D title (same for every operation): metallic light-to-shade gradient on the letters, an extruded
// edge built from stacked 1px shadows that get darker downwards, and a soft cast shadow. Raised 5px
// `slotRef`: from lg up a slot as wide as the longest title (MULTIPLICATION), so the control band doesn't move between operations
// `under`: what sits 20px under the name (on a phone 0.3125rem, Julian: everything below moves up), aligned with it on the left (the learning / testing switch, Julian): in the flow on
// a phone; from desk up hanging under the title's row, so nothing else moves
// (it. 1032, Julian: "the Roadmap after the title, on the same level, on the left, as a breadcrumb") a tablet / laptop / desktop: the
// breadcrumb beside the title, as much of it as there is room for before what stands on the right of the title's row (the buttons,
// the tabs, the user): never on a second row while a shorter form fits (`data-lv`, globals.css .mx-crumbs-beside; it. 1073: 4 = only the grade, 5 = nothing — it no longer
// goes under the title, where it touched the mode switch: the Back key is there)
/** where the breadcrumb must stop: the left edge of the first thing on the title's row, after the title (it. 1068: the user's badge
 *  too — in Lessons and Testing, on a tablet held upright, it lay over it) */
function crumbStop(el: HTMLElement): number {
  const head = el.closest('[data-head-row]'), row = (el.parentElement ?? el).getBoundingClientRect();
  let stop = window.innerWidth - 12;
  head?.querySelectorAll<HTMLElement>('button, nav, .mx-user, [role="switch"], [data-band-head]').forEach(o => {
    if (el.contains(o) || o.closest('[aria-hidden="true"]') || getComputedStyle(o).visibility === 'hidden') return;
    const q = o.getBoundingClientRect();
    if (q.width && q.left > row.right - 2 && q.top < row.bottom + 6 && q.bottom > row.top - 10) stop = Math.min(stop, q.left);
  });
  return stop;
}
function CrumbBeside({ label, children }: { label: string; children: ReactNode }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [lv, setLv] = useState(0);
  const [w, setW] = useState('');
  useLayoutEffect(() => {
    // (it. 1068) measured again when what stands on its right moved too: a tablet turned over settles a moment after the resize
    const f = () => { const el = ref.current; setW(`${window.innerWidth} ${window.innerHeight} ${el ? Math.round(crumbStop(el)) : 0} ${Math.round(el?.parentElement?.getBoundingClientRect().right ?? 0)}`); };
    window.addEventListener('resize', f);
    const id = window.setInterval(f, 700);
    return () => { window.removeEventListener('resize', f); window.clearInterval(id); };
  }, []);
  useLayoutEffect(() => { setLv(0); }, [label, w]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !el.closest('[data-head-row]') || lv >= 5) return;
    const r = el.getBoundingClientRect(), nav = el.firstElementChild as HTMLElement | null, right = r.left + (nav?.scrollWidth ?? r.width);
    if (right > crumbStop(el) - 16) setLv(v => v + 1);
  });
  return <div ref={ref} data-lv={lv} className="mx-crumbs-beside hidden desk:block">{children}</div>;
}

export function Title({ slotRef, titleRef, label, color, under, crumb, beside, index = 0 }: { slotRef: RefObject<HTMLDivElement | null>; titleRef: RefObject<HTMLHeadingElement | null>; label: string; color: string; under?: ReactNode; crumb?: ReactNode; beside?: ReactNode; index?: number }): ReactElement {
  // (Julian, it. 320 — model B) another operation: the old name slides OUT to one side while the new one slides IN from
  // the other, like a page turning, in the same 0.8s and ease as the board. A tab to the right: the new name comes from
  // the right, the old one leaves to the left; a tab to the left: the other way round. Not when the page opens (only
  // once the operation has changed — Addition chosen again animates too; it. 319 missed it: it compared with the first
  // name)
  // (it. 1048, Julian: "on a refresh, other subjects' names move behind the title — only the current one's animation") the page
  // opening settles its subject in its first moments: a name changed then is not another subject chosen — the old one does not
  // leave over it (`settling`); the name the page opens on comes in from the right, alone
  const born = useRef(typeof performance !== 'undefined' ? performance.now() : 0);
  const last = useRef({ label, color, index, dir: 'r', n: 1, quiet: false });
  const [out, setOut] = useState<{ label: string; color: string; dir: string; n: number } | null>(null);
  if (last.current.label !== label) {
    const prev = last.current, settling = (typeof performance !== 'undefined' ? performance.now() : 0) - born.current < 1500;
    last.current = { label, color, index, dir: settling ? 'r' : index < prev.index ? 'l' : 'r', n: prev.n + 1, quiet: settling };
  }
  const { dir, n } = last.current;
  const prevRef = useRef<{ label: string; color: string }>({ label, color });
  useLayoutEffect(() => {
    const prev = prevRef.current;
    prevRef.current = { label, color };
    if (prev.label !== label && !last.current.quiet) setOut({ label: prev.label, color: prev.color, dir, n });
  // (only when the name changes)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label]);
  const anim = n > 0 ? (dir === 'l' ? 'animate-title-from-left' : 'animate-title-from-right') : '';
  // (it. 552, Julian) a phone (upright or sideways): smaller — 26px — with a thinner relief (globals.css .mx-title), so
  // the name with its edge is about as tall as the avatar; a tablet or a desktop: as before (43px, 50px from 2xl)
  const cls = `mx-title w-max -mt-1.25 ${EDGE_5} text-[26px] desk:text-[43px] desk:2xl:text-[50px] font-black tracking-[calc(-0.05em+3px)]`;
  // Light and shade from top to bottom (keeps the 3D look) over the operation's colours from left to right
  const look = (c: string): CSSProperties => ({ ...TITLE_3D, backgroundImage: `linear-gradient(180deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.15) 40%, rgba(0, 0, 0, 0.3) 100%), linear-gradient(90deg, ${tint(c, 0.45)}, ${c})` });
  return (
    <div ref={slotRef} className="relative order-1 shrink-0 lg:w-[24rem] 2xl:w-[27.5rem] side:flex side:flex-wrap side:items-center side:gap-x-3 side:gap-y-2 side:w-auto">
    {/* the old name, leaving (to the left when the new one comes from the right) */}
    {out && (
      <div key={`out${out.n}`} aria-hidden="true" onAnimationEnd={() => setOut(o => (o && o.n === out.n ? null : o))}
        className={`${out.dir === 'l' ? 'animate-title-to-right' : 'animate-title-to-left'} pointer-events-none absolute left-0 top-0 ${cls}`} style={look(out.color)}>
        {out.label.toUpperCase()}
      </div>
    )}
    {/* (it. 1077) an upright phone: a long name, made smaller, keeps the row's height, in its middle — the row of icons beside it ran over How to use and off the screen's top */}
    <div className="relative w-max up:grid up:content-center up:min-h-[1.5625rem]">
    <h1
      ref={titleRef}
      key={label}
      // 10px from the panel's left edge (Julian; see EDGE_5)
      className={`${anim} ${cls}`}
      style={look(color)}
    >
      {label.toUpperCase()}
    </h1>
    {beside && <CrumbBeside label={label}>{beside}</CrumbBeside>}
    </div>
    {/* (it. 326) hanging under the title only from lg up, where the tabs share the title's row; narrower (a tablet held
        upright, a 1280px desktop) the tabs have a row of their own under the title, and the switch hanging there lay
        over them — there it stays in the flow, between the title and the tabs */}
    {/* (it. 800, Julian) the breadcrumb (GradePath) under the name, on its left edge: in the gap over the switch where it
        hangs (desk, lg up), in the flow elsewhere */}
    {crumb && <div className={`mx-crumbs-slot ${EDGE_5}`}>{crumb}</div>}
    {under && <div className={`${EDGE_5} mt-5 max-md:mt-[0.3125rem] side:mt-0! desk:lg:absolute desk:lg:mt-0 desk:lg:left-0 desk:lg:top-[calc(100%+1.25rem)] desk:lg:z-30`}>{under}</div>}
    </div>
  );
}
