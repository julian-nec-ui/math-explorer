// (it. 1146, Julian: "5 px left, right and at the foot, its 3D edge counted") a computer: a board's window takes all the page's room — how wide and how
// high it is then. Volume and Areas had it at the foot only (it. 1094); the common shell has it too now. The page's part: explorer/css/volume.css
import { isHand } from './CalcWindow';
import { useEffect, useState, type RefObject } from 'react';

/** px between the window and the page's edge; how high its 3D edge is */
export const EDGE = 5, STEPS_3D = 15;
/** how wide it is; `available`: what a board is given (BoardView: the area less 16px, counted at 16px letters), `k`: how much bigger the letters are */
export const roomW = (available: number, k: number): number => Math.floor((available + 16) * k - 2 * EDGE);
export const isRoomy = (): boolean => typeof window !== 'undefined' && window.matchMedia('(min-width: 64rem) and (min-height: 37.5rem)').matches && !isHand();
/** how high the card is when its edge ends EDGE px over the page's end */
export const cardRoom = (card: HTMLElement): number | null => {
  const sc = card.closest<HTMLElement>('.steps-scroll'), p = card.closest('[data-panel]')?.getBoundingClientRect();
  return sc && p ? Math.floor(p.bottom - 2 - EDGE - STEPS_3D - (card.getBoundingClientRect().top + sc.scrollTop)) : null;
};
/** (it. 1102) the page may still settle after a board is drawn (the keys over it, a tab changed): its top moved = its height is counted again */
export function useSettles(on: boolean, cardRef: RefObject<HTMLElement | null>): void {
  const [, again] = useState(0);
  useEffect(() => {
    if (!on) return;
    let was = NaN;
    const look = () => { const c = cardRef.current, sc = c?.closest('.steps-scroll'); if (!c || !sc) return; const y = Math.round(c.getBoundingClientRect().top + sc.scrollTop); if (y !== was) { was = y; again(n => n + 1); } };
    const id = window.setInterval(look, 200), stop = window.setTimeout(() => window.clearInterval(id), 4500);
    return () => { window.clearInterval(id); window.clearTimeout(stop); };
  }, [on, cardRef]);
}
