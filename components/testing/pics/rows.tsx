// (it. 1181) the same small pieces the pictures of several subjects had, letter by letter: a row of numbers and signs, things one under the other, the coming in
import { type ReactElement, type ReactNode } from 'react';

export const Row16 = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[1.6rem] font-extrabold text-zinc-300 max-w-full">{children}</span>;
export const Row15 = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[1.5rem] font-extrabold text-zinc-300 max-w-full">{children}</span>;
export const Stack = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-col items-center gap-2.5 max-w-full">{children}</span>;
// (fractions and signs, as the board writes them)
export function FracRow({ children }: { children: ReactNode }): ReactElement {
  return <span className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-[1.5rem] font-black text-zinc-300">{children}</span>;
}
// a picture coming in: after `delay` seconds, or at once
export const fadeIn = (delay = 0) => ({ animation: `pvPicIn 0.8s ${delay}s cubic-bezier(0.22, 1, 0.36, 1) both` });
export const FADE_IN = { animation: 'pvPicIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both' };
