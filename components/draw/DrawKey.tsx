// (it. 1144, Julian) "Draw it": the same place on every subject that has it, on Step delay's row, just before Back
import type { ReactElement } from 'react';
import { KeyIcon } from '../ui/KeyIcon';

export function DrawKey({ on, off, hint, onClick }: { on: boolean; off: boolean; hint: string; onClick: () => void }): ReactElement {
  return <button type="button" data-draw-key aria-pressed={on} disabled={off} title={hint} onClick={onClick} className="mxk mxk-band mxk-dw"><KeyIcon n="pencil" />Draw it</button>;
}
