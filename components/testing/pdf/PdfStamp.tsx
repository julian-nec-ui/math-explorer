"use client";

// (it. 989, Julian) The foot of every exported PDF page (lessons, tests): whose it is, when, its export code, the page,
// and a QR code to the site ("Please visit us"). `stamp` null: the same room kept (the pages are laid out before Export
// PDF is pressed; the stamp is made then, at the moment of the export)
import { type ReactElement } from 'react';
import { siteQr, type Stamp } from '../../../lib/exportStamp';

export const STAMP_FOOT = 66;

export function PdfStampFoot({ stamp, page, pages }: { stamp: Stamp | null; page: number; pages: number }): ReactElement {
  const qr = siteQr();
  return (
    <div className="flex items-end justify-between gap-4 border-t border-zinc-200 pt-1.5" style={{ height: STAMP_FOOT }}>
      <div className="flex flex-col text-[10.5px] leading-[1.5] text-zinc-500" style={{ visibility: stamp ? 'visible' : 'hidden' }}>
        <span>Math Explorer · Prepared for <b className="font-bold text-zinc-700">{stamp?.name ?? 'x'}</b>{stamp?.email ? <> · {stamp.email}</> : null}</span>
        <span>Exported {stamp?.when ?? 'x'} · Export <b className="font-mono font-bold text-zinc-700">{stamp?.code ?? 'x'}</b></span>
        <span>© Math Explorer — for the personal use of this account only · Page {page} of {pages}</span>
      </div>
      <div className="flex flex-none flex-col items-center gap-0.5">
        <svg viewBox={`0 0 ${qr.n} ${qr.n}`} width={44} height={44} shapeRendering="crispEdges" aria-hidden="true"><path d={qr.d} fill="#111827" /></svg>
        <span className="text-[8.5px] font-semibold whitespace-nowrap text-cyan-700">Please visit us</span>
      </div>
    </div>
  );
}
