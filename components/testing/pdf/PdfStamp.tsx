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
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { Fixed, K, px } from './Fixed';
import { siteQr, type Stamp } from '../../../lib/exportStamp';

// (it. 1129, Julian: the words much smaller — no bigger than what the page teaches —, the QR code only a little; the page's room stays as it is)
// the sizes on the paper, in px of the page (794 wide): the words, the QR code, the page's number in the middle. A browser's minimum font size
// (Julian's Chrome: 18px) would make the small words big again: Fixed
type Sizes = { text: number; qr: number; num: number };
const SIZE: Sizes = { text: 9, qr: 63, num: 14.2 };
// (the foot's own height, unchanged: the pages keep their cards; STAMP_LINE: the line's own room above it)
export const STAMP_LINE = 0, STAMP_FOOT = 115;
// (it. 1131–1132, 1134, Julian: all of the foot lower, 4 px, 4 more, then 15) the grey line DOWN px under the foot's top, everything else as far under it; it reaches at most OUT past the page's content on each side
const DOWN = 19, OUT = 10;
/** (it. 1128, Julian: the line had another line right on it) the room between a page's last thing and the foot: AIR clear pixels over the grey line (it. 1134: 21, was 6:
 *  only the foot went down, what is over it stayed; AIR and DOWN change together, or the cards move).
 *  Every page of every export keeps it (pageOver, PdfContents) */
const AIR = 21;
export const FOOT_ROOM = AIR - DOWN;

export function PdfStampFoot({ stamp, page, pages }: { stamp: Stamp | null; page: number; pages: number }): ReactElement {
  const S = SIZE;
  const code = siteQr();
  const year = new Date().getFullYear();
  // (how far the widest text — the last page's number, the same on every page — goes past the QR code on each side: the line reaches that far,
  // and the QR code moves in from the corner by what is over OUT)
  const wide = useRef<HTMLSpanElement>(null);
  const [past, setPast] = useState(0);
  useLayoutEffect(() => { setPast(Math.max(0, Math.ceil(((wide.current?.offsetWidth ?? 0) / K - S.qr) / 2))); }, [pages, S.qr]);
  const line = Math.max(3, Math.min(OUT, past + 3)), inward = Math.max(0, past + 3 - line);
  // (from the top: "Visit us at:", the QR code, "Page n of N"; the three lines at the left start with the first; the number in the middle
  // 3 px lower than "Page n of N": Julian, it. 1132)
  const TOP = DOWN + 13, qrTop = TOP + S.text + 5, last = qrTop + S.qr + 6;
  const small: CSSProperties = { position: 'absolute', fontSize: px(S.text), lineHeight: 1, fontWeight: 700, whiteSpace: 'nowrap', left: '50%', transform: 'translateX(-50%)', color: '#3f3f46' };
  const dash: CSSProperties = { height: px(1.3), width: px(S.num * 0.72), borderRadius: 999, background: '#71717a' };
  return (
    <div className="relative" style={{ height: STAMP_FOOT + STAMP_LINE }}>
      <span aria-hidden="true" className="absolute h-[1.5px] rounded-full bg-zinc-300" style={{ top: DOWN, left: -line, right: -line }} />
      <Fixed h={STAMP_FOOT}>
        <div className="absolute left-0 flex flex-col text-zinc-500" style={{ top: px(TOP), fontSize: px(S.text), lineHeight: 1, gap: px(4 + S.text * 0.75), whiteSpace: 'nowrap', visibility: stamp ? 'visible' : 'hidden' }}>
          <span>Math Explorer · Prepared for <b className="font-bold text-zinc-700">{stamp?.name ?? 'x'}</b>{stamp?.email ? <> · {stamp.email}</> : null}</span>
          <span>Exported on {stamp?.when ?? 'x'} · Export ID: <b className="font-mono leading-[0] font-bold text-zinc-700">{stamp?.code ?? 'x'}</b></span>
          <span>Copyright © Math Explorer {year} — for the personal use of this account only.</span>
        </div>
        <div className="absolute top-0" style={{ right: px(inward), width: px(S.qr) }}>
          <span ref={wide} aria-hidden="true" style={{ ...small, visibility: 'hidden' }}>Page {pages} of {pages}</span>
          <span style={{ ...small, top: px(TOP) }}>Visit us at:</span>
          <svg viewBox={`0 0 ${code.n} ${code.n}`} width={px(S.qr)} height={px(S.qr)} className="absolute left-0 block" style={{ top: px(qrTop) }} shapeRendering="crispEdges" aria-hidden="true"><path d={code.d} fill="#111827" /></svg>
          <span style={{ ...small, top: px(last) }}>Page {page} of {pages}</span>
        </div>
        <span className="flex items-center text-zinc-700" style={{ position: 'absolute', left: '50%', top: px(last + S.text / 2 + 3), transform: 'translate(-50%, -50%)', gap: px(S.num * 0.5), fontSize: px(S.num), lineHeight: 1, fontWeight: 700 }}>
          <span aria-hidden="true" style={dash} />{page}<span aria-hidden="true" style={dash} />
        </span>
      </Fixed>
    </div>
  );
}
