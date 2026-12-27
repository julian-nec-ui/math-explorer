"use client";

// (it. 1125, Julian) The first page of every exported PDF (one lesson, all of a subject's, a test's results): our brand, big — as at
// the head of the other pages —, what the file is ("8th grade · Volume · Lessons") and a table of contents: what is in it, how many
// pages each part has and at which page it starts (it. 1126: a click on a row, in the PDF, goes there: data-pdf-to, pageLinks). This page is page 1. The rows share the room there is: always one page
import { useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react';
import type { Stamp } from '../../../lib/exportStamp';
import { FOOT_ROOM, PdfStampFoot } from './PdfStamp';
import { Fixed, K, px } from './Fixed';
import { Brand, metal, type Crumb } from './PdfHead';

/** a row: `n` in the small square at its left, its name, a few words about it, how many pages, the page it starts at; or a group's name */
export type ContentsRow = { group: string } | { n?: ReactNode; tone?: { bg: string; c: string }; name: ReactNode; about?: ReactNode; pages?: number; at: number };

const PLATE = 232, GAP = 22, VIOLET = { bg: '#ede9fe', c: '#6d28d9' };
const many = (n: number) => `${n} page${n === 1 ? '' : 's'}`;

export function PdfContents({ crumbs, line, note, rows, pages, stamp, size }: { crumbs: Crumb[]; line?: ReactNode; note: ReactNode; rows: ContentsRow[]; pages: number; stamp: Stamp | null; size: { w: number; h: number; x: number; y: number } }): ReactElement {
  const school = /School$/.test(crumbs[0]?.t ?? '') ? crumbs[0] : null, what = school ? crumbs.slice(1) : crumbs;
  // (a fraction in a row's words, with a big minimum font size in the browser: made to fit between the row's lines)
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    body.current?.querySelectorAll<HTMLElement>('[data-about]').forEach(el => {
      const room = (el.parentElement?.clientHeight ?? 0) - 5, h = el.scrollHeight;
      el.style.transform = room > 0 && h > room ? `scale(${(room / h).toFixed(3)})` : '';
    });
  }, [rows.length]);
  // (the title in one line, however long the subject's name)
  const big = Math.min(34, 1080 / what.map(k => k.t).join(' · ').length);
  return (
    <div data-pdf-page={0} data-pdf-li={0} data-pdf-contents className="flex flex-col bg-white text-zinc-900" style={{ width: size.w, height: size.h, padding: `${size.y}px ${size.x}px`, boxSizing: 'border-box' }}>
      <div className="relative flex-none rounded-[18px] overflow-hidden" style={{ height: PLATE, marginBottom: GAP, background: 'linear-gradient(165deg, #1b2b34 0%, #111a21 55%, #0d1319 100%)', boxShadow: 'inset 0 1px 0 rgba(190, 236, 242, 0.28), inset 0 0 0 1px rgba(92, 195, 207, 0.28)' }}>
        <Fixed h={PLATE} className="flex flex-col items-center justify-center text-center" style={{ padding: `0 ${px(24)}px` }}>
        <Brand size={px(66)} k={K} />
        {school && <div className="font-bold uppercase" style={{ marginTop: px(14), fontSize: px(13), lineHeight: 1, letterSpacing: '0.14em' }}><span className="inline-block" style={metal(school.c)}>{school.t}</span></div>}
        <div className="flex items-center justify-center font-black whitespace-nowrap" style={{ marginTop: px(10), fontSize: px(big), lineHeight: 1.2 }}>
          {what.map((k, i) => <span key={i} className="inline-flex items-center">{i > 0 && <b className="mx-[0.3em]" style={{ color: '#6d828e' }}>·</b>}<span className="inline-block" style={metal(k.c)}>{k.t}</span></span>)}
        </div>
        {line && <div className="font-bold text-zinc-100" style={{ marginTop: px(5), fontSize: px(18), lineHeight: 1.3 }}>{line}</div>}
        <div className="text-zinc-400" style={{ marginTop: px(8), fontSize: px(13), lineHeight: 1 }}>{note}</div>
        </Fixed>
      </div>
      <div ref={body} className="flex-1 min-h-0 flex flex-col" style={{ paddingBottom: FOOT_ROOM }}>
        <div className="flex-none flex items-end justify-between pb-[7px] border-b-2 border-zinc-300">
          <span className="text-[24px] font-black leading-none text-zinc-900">Contents</span>
          <span className="text-[11px] font-black uppercase leading-none tracking-[0.14em] text-zinc-500">Page</span>
        </div>
        {rows.map((r, i) => 'group' in r
          ? <div key={i} className="flex-1 min-h-0 max-h-[38px] flex items-end pb-[5px] text-[12px] font-black uppercase leading-none tracking-[0.18em] text-sky-700">{r.group}</div>
          : (
            <div key={i} data-pdf-to={r.at} className="flex-1 min-h-0 max-h-[46px] flex items-center gap-[12px] border-b border-zinc-200 text-[15px] leading-[1.15]">
              {r.n !== undefined && <span className="flex-none grid place-items-center w-[24px] h-[24px] rounded-[7px] text-[12.5px] font-black" style={{ background: (r.tone ?? VIOLET).bg, color: (r.tone ?? VIOLET).c }}>{r.n}</span>}
              <span className="flex-none font-black text-zinc-900 whitespace-nowrap">{r.name}</span>
              {r.about && <span data-about className="min-w-0 origin-left text-[13px] text-zinc-500 whitespace-nowrap [overflow-x:clip]">{r.about}</span>}
              <span aria-hidden="true" className="flex-1 min-w-[20px] h-0 self-center translate-y-[5px] border-b-[2px] border-dotted border-zinc-300" />
              {r.pages !== undefined && <span className="flex-none text-[13px] text-zinc-500">{many(r.pages)}</span>}
              <span className="flex-none w-[34px] text-right text-[16px] font-black tabular-nums text-zinc-900">{r.at}</span>
            </div>
          ))}
      </div>
      <PdfStampFoot stamp={stamp} page={1} pages={pages} />
    </div>
  );
}
