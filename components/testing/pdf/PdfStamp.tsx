"use client";

// (it. 989, Julian) The foot of every exported PDF page (lessons, tests): whose it is, when, its export ID, the page, and
// a QR code to the site. `stamp` null: the same room kept (the pages are laid out before Export PDF is pressed; the stamp
// is made then, at the moment of the export).
// (it. 991, Julian) a line of its own above it (never through the QR code), a little thicker and 3px wider than the page's
// content on each side, as far from the last card as the cards are from each other; the words in three lines —
// "… Prepared for …", "Exported on … · Export ID: …", "Copyright © Math Explorer 2026 — …" —; on the right "Please
// visit us" (smaller) over the QR code (15% bigger), and "Page n of N" under it
// (it. 996, Julian) "Visit at" over the QR code, "Page n of N" beside it (half way up, away from the page's edge), the
// page's number alone in the middle under the line
import { type ReactElement } from 'react';
import { siteQr, type Stamp } from '../../../lib/exportStamp';

// (the line's own room above the foot, the foot itself)
export const STAMP_LINE = 14, STAMP_FOOT = 84;
const QR = 51;

export function PdfStampFoot({ stamp, page, pages }: { stamp: Stamp | null; page: number; pages: number }): ReactElement {
  const qr = siteQr();
  const year = new Date().getFullYear();
  return (
    <div className="relative flex items-end justify-between gap-4" style={{ height: STAMP_FOOT + STAMP_LINE, paddingTop: STAMP_LINE }}>
      <span aria-hidden="true" className="absolute top-0 -left-[3px] -right-[3px] h-[1.5px] rounded-full bg-zinc-300" />
      <div className="flex flex-col self-end pb-[2px] text-[10.5px] leading-[1.55] text-zinc-500" style={{ visibility: stamp ? 'visible' : 'hidden' }}>
        <span>Math Explorer · Prepared for <b className="font-bold text-zinc-700">{stamp?.name ?? 'x'}</b>{stamp?.email ? <> · {stamp.email}</> : null}</span>
        <span>Exported on {stamp?.when ?? 'x'} · Export ID: <b className="font-mono font-bold text-zinc-700">{stamp?.code ?? 'x'}</b></span>
        <span>Copyright © Math Explorer {year} — for the personal use of this account only.</span>
      </div>
      {/* (it. 996, Julian) the page's own number in the middle, right under the line (where the words leave room) */}
      <span className="absolute left-1/2 -translate-x-1/2 text-[12px] font-bold text-zinc-600" style={{ top: STAMP_LINE + 2 }}>{page}</span>
      {/* (it. 996, Julian) "Page n of N" no longer under the QR code (too close to the page's bottom edge): beside it,
          half way up; "Visit at" over the QR code */}
      <div className="flex flex-none items-center gap-3">
        <span className="text-[9.5px] font-semibold whitespace-nowrap text-zinc-500">Page {page} of {pages}</span>
        <div className="flex flex-col items-center gap-[3px]">
          <span className="text-[7.5px] font-semibold whitespace-nowrap text-cyan-700">Visit at</span>
          <svg viewBox={`0 0 ${qr.n} ${qr.n}`} width={QR} height={QR} shapeRendering="crispEdges" aria-hidden="true"><path d={qr.d} fill="#111827" /></svg>
        </div>
      </div>
    </div>
  );
}
