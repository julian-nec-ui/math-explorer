"use client";

// (it. 1117, Julian: "our brand has to be on every export") The head of every exported PDF page (lessons, tests): MATH EXPLORER in
// its metal, in 3D, with the red foot of the h and of the p (as on Home and SiteMark), on one line; under it where the page belongs —
// school › grade › subject › …, each in its own colour, as the breadcrumb of the app; on the right what it is. On a dark plate, so
// the colours are the app's own (on white paper the light ones could not be read). Its styles are here, not in site.css: the app
// doesn't load that one. Sizes in px: a page is the same whatever the screen it is made on
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { OPERATIONS } from '../../operations/registry';
import { gradeSuffix } from '../../roadmap/grades';

// (the plate, the room under it)
const PLATE = 74;
export const HEAD = PLATE + 12;

export type Crumb = { t: string; c: string };
const VIOLET = '#a78bfa', SILVER = '#a9bccb';
const schoolOf = (g: number): [string, string] => (g <= 5 ? ['Elementary School', '#ef964e'] : g <= 8 ? ['Middle School', '#fb7185'] : ['High School', '#38bdf8']);
/** where a page belongs: school, grade, subject, then `more` */
export const crumbsOf = (grade: number | null, opLabel: string, more: Crumb[]): Crumb[] => {
  const s = grade ? schoolOf(grade) : null;
  return [
    ...(grade && s ? [{ t: s[0], c: s[1] }, { t: `${grade}${gradeSuffix(grade)} grade`, c: `color-mix(in srgb, ${s[1]} 55%, #ffe9c7)` }] : []),
    { t: opLabel, c: OPERATIONS.find(o => o.label === opLabel)?.color ?? '#66d9ff' },
    ...more,
  ];
};
export const TEST_CRUMB: Crumb = { t: 'Test', c: SILVER }, LESSONS_CRUMB: Crumb = { t: 'Lessons', c: SILVER };

// a colour as a metal: lighter on top, the colour in the middle, a little darker at the foot (GradePath's)
export const metal = (c: string): CSSProperties => ({
  backgroundImage: `linear-gradient(180deg, color-mix(in srgb, ${c} 35%, #fff) 0%, ${c} 60%, color-mix(in srgb, ${c} 82%, #000) 100%)`,
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
});

// the red foot of a letter: from the left and the top of the letter, in its own em (SiteMark's, a little thicker for the paper)
const Foot = ({ x, y }: { x: number; y: number }) => (
  <i aria-hidden="true" style={{ position: 'absolute', left: `${x}em`, top: `${y}em`, width: '0.185em', height: '0.08em', visibility: 'visible', background: 'linear-gradient(180deg, #ff5c93 0%, #e0306f 30%, #b30047 65%, #7a0030 100%)' }} />
);
/** the brand in one line, its letters `size` px (31 at the head of a page, bigger on the first page, PdfContents) */
export function Brand({ size = 31 }: { size?: number }): ReactElement {
  const z = Math.max(1, size / 45); // (the letters' depth, thicker on the big one)
  const word: CSSProperties = { display: 'inline-block', fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: '-0.01em', whiteSpace: 'nowrap', paddingBottom: '0.22em' };
  return (
    <span style={{ position: 'relative', display: 'inline-block', height: Math.round((size * 37) / 31) }}>
      <span style={{ ...word, backgroundImage: 'linear-gradient(180deg, #d8f4f6 0%, #9fdfe6 25%, #5cc3cf 55%, #2a9fae 80%, #1f8a97 100%)', backgroundSize: '100% 1em', backgroundRepeat: 'no-repeat', backgroundColor: '#1f8a97',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        filter: `drop-shadow(0 ${z}px 0 #0a8795) drop-shadow(0 ${z}px 0 #0b545e) drop-shadow(0 ${z}px 0 #03252a) drop-shadow(0 ${3 * z}px ${4 * z}px rgba(0, 0, 0, 0.6))` }}>Math Explorer</span>
      {/* (a copy, unseen, that only places the two feet: outside the metal's filter; hidden words are not copied into the PDF's text) */}
      <span aria-hidden="true" style={{ ...word, position: 'absolute', left: 0, top: 0, visibility: 'hidden' }}>
        Mat<span style={{ position: 'relative' }}>h<Foot x={0.39} y={0.955} /></span> Ex<span style={{ position: 'relative' }}>p<Foot x={0.04} y={1.142} /></span>lorer
      </span>
    </span>
  );
}

export function PdfHead({ crumbs, right }: { crumbs: Crumb[]; right: ReactNode }): ReactElement {
  return (
    <div data-pdf-head className="flex-none flex items-center justify-between gap-[18px] rounded-[14px] px-[18px]" style={{ height: PLATE, marginBottom: HEAD - PLATE, background: 'linear-gradient(165deg, #1b2b34 0%, #111a21 55%, #0d1319 100%)', boxShadow: 'inset 0 1px 0 rgba(190, 236, 242, 0.28), inset 0 0 0 1px rgba(92, 195, 207, 0.28)' }}>
      <div className="flex-none flex flex-col gap-[6px]">
        <Brand />
        <div className="flex items-center text-[10.5px] font-bold uppercase leading-none tracking-[0.08em] whitespace-nowrap">
          {crumbs.map((k, i) => <span key={i} className="inline-flex items-center">{i > 0 && <b className="mx-[6px] text-[12px] font-bold" style={{ color: '#6d828e' }}>›</b>}<span className="inline-block text-center" style={metal(k.c)}>{k.t}</span></span>)}
        </div>
      </div>
      <div className="min-w-0 text-right text-[11.5px] leading-[1.45] text-zinc-300">{right}</div>
    </div>
  );
}
/** the first line of the right side: what the page is ("Test results", "Lesson 3") */
export const HeadName = ({ children }: { children: ReactNode }): ReactElement => <div className="text-[14px] font-black leading-[1.3]"><span style={metal(VIOLET)}>{children}</span></div>;
