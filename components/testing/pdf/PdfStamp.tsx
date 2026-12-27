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
import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { siteQr, type Stamp } from '../../../lib/exportStamp';

// (it. 1089, Julian: the QR code bigger, the page's number higher, everything further from the page's bottom edge, in harmony with the words)
// one square rules the foot: the QR code, 45% bigger (74px = 19.6mm; 8 printed dots a module), in the right corner. 33px
// (8.6mm) under it all to the page's edge (Julian: 35% less than the 50 of a moment before, to use more of the page): DROP of them past the
// foot's own box, in the page's bottom padding (PAD_Y 40); a whole number, or the line above comes out thinner
// (Julian, then) "Visit us at:" over the QR code and "Page n of N" under it, the same letters; on that last row, in the page's middle, the
// page's number between two dashes. The three lines at the left start on the row of "Visit us at:", a quarter of the way down to the last row
// between them (STEP), so the number in the middle stands clear of them
const QR = 74.24, CAP = 28, ROW = 20, DROP = 8;
// (the line's own room above the foot, the foot itself)
export const STAMP_LINE = 0, STAMP_FOOT = CAP + 75 + ROW - DROP;
const TOP = CAP - 17, STEP = (QR + 26) / 4;
// (it. 1127, Julian: "Visit us at:" too near the line, and not over the QR code's middle) the line LIFT higher; the two texts always centred
// on the QR code. A browser with a big minimum font size (Julian's: 18px) makes them wider than it: then the line reaches a little further
// (OUT at most, on both sides) and the QR code moves in from the corner by the rest, so nothing goes past the line's end
const LIFT = 4, OUT = 10;
/** (it. 1128, Julian: the line had another line right on it) the room between a page's last thing and the foot: AIR clear pixels over the grey line.
 *  Every page of every export keeps it (pageOver, PdfContents) */
const AIR = 6;
export const FOOT_ROOM = LIFT + AIR;
const SMALL = 'absolute text-[11px] leading-none font-bold whitespace-nowrap text-zinc-700';

export function PdfStampFoot({ stamp, page, pages }: { stamp: Stamp | null; page: number; pages: number }): ReactElement {
  const qr = siteQr();
  const year = new Date().getFullYear();
  // (how far the widest text — the last page's number, the same on every page — goes past the QR code on each side)
  const wide = useRef<HTMLSpanElement>(null);
  const [past, setPast] = useState(0);
  useLayoutEffect(() => { setPast(Math.max(0, Math.ceil(((wide.current?.offsetWidth ?? 0) - QR) / 2))); }, [pages]);
  const line = Math.max(3, Math.min(OUT, past + 3)), inward = Math.max(0, past + 3 - line);
  return (
    <div className="relative flex items-start justify-between" style={{ height: STAMP_FOOT + STAMP_LINE, paddingTop: CAP }}>
      <span aria-hidden="true" className="absolute h-[1.5px] rounded-full bg-zinc-300" style={{ top: -LIFT, left: -line, right: -line }} />
      <div className="flex flex-col text-[11px] leading-none text-zinc-500" style={{ marginTop: TOP - CAP, gap: STEP - 11, visibility: stamp ? 'visible' : 'hidden' }}>
        <span>Math Explorer · Prepared for <b className="font-bold text-zinc-700">{stamp?.name ?? 'x'}</b>{stamp?.email ? <> · {stamp.email}</> : null}</span>
        <span>Exported on {stamp?.when ?? 'x'} · Export ID: <b className="font-mono leading-[0] font-bold text-zinc-700">{stamp?.code ?? 'x'}</b></span>
        <span>Copyright © Math Explorer {year} — for the personal use of this account only.</span>
      </div>
      <div className="relative flex-none" style={{ width: QR, height: QR, marginRight: inward }}>
        <span ref={wide} aria-hidden="true" className={`${SMALL} invisible left-0 top-0`}>Page {pages} of {pages}</span>
        <span className={`${SMALL} left-1/2 -translate-x-1/2`} style={{ bottom: QR + 6 }}>Visit us at:</span>
        <svg viewBox={`0 0 ${qr.n} ${qr.n}`} width={QR} height={QR} className="block" shapeRendering="crispEdges" aria-hidden="true"><path d={qr.d} fill="#111827" /></svg>
        <span className={`${SMALL} left-1/2 -translate-x-1/2`} style={{ top: QR + 9 }}>Page {page} of {pages}</span>
      </div>
      <span className={`${SMALL} left-1/2 -translate-x-1/2 flex items-center gap-[9px]`} style={{ top: CAP + QR + 9 }}>
        <span aria-hidden="true" className="h-[1.5px] w-[13px] rounded-full bg-zinc-500" />{page}<span aria-hidden="true" className="h-[1.5px] w-[13px] rounded-full bg-zinc-500" />
      </span>
    </div>
  );
}
