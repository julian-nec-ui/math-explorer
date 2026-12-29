// (it. 593, Julian) Log out while something runs — an explanation, a test, Show me (how), a lesson, a tour —: everything
// holds (voice, words, the clock) and Log out asks first. MathExplorer tells what runs (setLogoutCtx); each part that runs
// listens to the hold (onHold): true = pause where it is, false = go on (only if it was the hold that paused it)
export type LogoutCtx =
  | { kind: 'explain'; label: string }
  | { kind: 'test'; op: string; answered: number; total: number }
  | { kind: 'demo' }
  | { kind: 'lesson'; n: number; label: string }
  | { kind: 'tour' };

let get: (() => LogoutCtx | null) | null = null;
export const setLogoutCtx = (f: () => LogoutCtx | null): (() => void) => { get = f; return () => { if (get === f) get = null; }; };
export const logoutCtx = (): LogoutCtx | null => get?.() ?? null;

const EVT = 'mx-hold';
export const hold = (on: boolean): void => { window.dispatchEvent(new CustomEvent<boolean>(EVT, { detail: on })); };
export const onHold = (fn: (on: boolean) => void): (() => void) => {
  const h = (e: Event) => fn((e as CustomEvent<boolean>).detail);
  window.addEventListener(EVT, h);
  return () => window.removeEventListener(EVT, h);
};
