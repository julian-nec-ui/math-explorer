// (it. 902) the grade 4 boards' size, as Place Value's: as big as the board area allows — its width, and its height with
// room for the words under the picture — never past 1400px (it. 1030); How to use's bar at the screen's bottom keeps its room
import { useEffect, useState } from 'react';
import { barsTop } from '../../explorer/balloonPlace';
import { remK } from '../../math/remK';

export function useBoardWidth(VW: number, VH: number, availableWidth?: number, availableHeight?: number): number {
  const [barRoom, setBarRoom] = useState(0);
  useEffect(() => {
    const f = () => { const t = barsTop(); const v = Number.isFinite(t) ? Math.max(0, window.innerHeight - t) : 0; setBarRoom(b => (Math.abs(b - v) < 4 ? b : v)); };
    f();
    const id = window.setInterval(f, 500);
    return () => window.clearInterval(id);
  }, []);
  // (it. 1102: the browser's letters bigger than 16px — Julian's Chrome, 22 — : `available…` are counted at 16px, the board in real px: all as much
  // bigger, or it stood small in the middle of an empty page)
  const k = remK(), avW = (availableWidth ?? 640) * k;
  const avH = availableHeight ? Math.max(200 * k, availableHeight * k - (barRoom ? barRoom + 12 : 0)) : availableHeight;
  const byH = avH ? ((avH - ((availableWidth ?? 640) < 480 ? Math.min(250 * k, avH * 0.3) : Math.min(290 * k, avH * 0.36))) * VW) / VH : Infinity;
  return Math.round(Math.max(barRoom ? 200 : 280, Math.min(1400 * k, avW - 16, byH)));
}

// a phone held upright: a narrow board, taller than wide
// (it. 1170) or simply held upright: on a short phone (375 × 553, an iPhone SE in Safari) the keys left the board's area lower than wide, and it took the
// arrangement of a phone on its side, the picture and the keys squeezed beside each other
export const isTall = (w?: number, h?: number): boolean => (w ?? 640) < 480 && (!h || h > (w ?? 640) * 1.1 || (typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.1));

// (it. 1030, Julian: "bigger, on a tablet held upright too, there is room") upright for a board with a figure over its lines: a
// phone, or a tablet higher than wide — the figure across the whole width, the lines under it
// (it. 1074) a low screen — a phone on its side: the board has the screen's width now (the keys stand over it), its height decides
export const isLowBoard = (tall: boolean, w?: number): boolean => !tall && ((w ?? 640) < 520 || (typeof window !== 'undefined' && window.innerHeight < 600));
export const isUpright = (w?: number, h?: number): boolean => isTall(w, h) || (!!w && w >= 480 && w < 1000 && typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.08);

// (it. 902, Julian — mock-up, softer colours) the grade 4 colours: each a little metal (light, colour, shade, edge, text)
export const G4_PART = { light: '#f8c5ae', mid: '#ec683c', dark: '#92351a', edge: '#6e2a14', text: '#f1865f', soft: '#f4b69f' };
export const G4_CUT = '#7fbfcc';
export const G4_TENTH = { light: '#c4e6df', mid: '#5fb3a6', dark: '#2f6b62', edge: '#24524b', text: '#7cc7ba' };
export const G4_HUND = { light: '#d6cfec', mid: '#9a8cc8', dark: '#54487e', edge: '#3f365f', text: '#b3a7dd' };
export const G4_GUIDE = '#e6d6a0';
export const G4_EMPTY = '#1a232b', G4_EDGE = '#33424d';
