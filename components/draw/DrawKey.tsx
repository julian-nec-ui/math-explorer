// (it. 1144, Julian) "Draw it": the same place on every subject that has it, on Step delay's row, just before Back
import type { ReactElement } from 'react';
import './drawKey.css';
import { KeyIcon } from '../ui/KeyIcon';

// (it. 1172) "Write it", grade 1's sums: the same place, the same key
export function WriteKey({ on, off, onClick }: { on: boolean; off: boolean; onClick: () => void }): ReactElement {
  return <button type="button" data-write-key aria-pressed={on} disabled={off} title="Write a sum with your finger: the board reads it and answers" onClick={onClick} className="mxk mxk-band mxk-dw mxk-wr"><KeyIcon n="write" /><span>Write<span className="mxk-it"> it</span></span></button>;
}

export function DrawKey({ on, off, hint, onClick }: { on: boolean; off: boolean; hint: string; onClick: () => void }): ReactElement {
  return <button type="button" data-draw-key aria-pressed={on} disabled={off} title={hint} onClick={onClick} className="mxk mxk-band mxk-dw"><KeyIcon n="pencil" /><span>Draw<span className="mxk-it"> it</span></span></button>;
}
