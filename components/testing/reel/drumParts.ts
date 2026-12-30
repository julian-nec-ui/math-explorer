// (it. 1181, moved out of drum.ts) the small pieces of the levels' drum: the kinds of screen, an icon, an element, a little arithmetic
import { REEL_ICONS } from './reelIcons';

export const is = (q: string) => window.matchMedia(q).matches;
export const icon = (n: string, w = 2, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${REEL_ICONS[n] ?? ''}</svg>`;
export const div = (cls: string, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const soft = (x: number) => x * x * (3 - 2 * x);
// a place in the layout, not where a coming-in frame draws it
export const topOf = (e: HTMLElement | null) => { let y = 0; for (let x = e; x; x = x.offsetParent as HTMLElement | null) y += x.offsetTop; return y; };
