"use client";

// (refactor step D1) The parts the two export windows share: a line of what goes in, what went wrong, "Done · Saved as …", and the question
// before an export is given up
import type { ReactElement, ReactNode } from 'react';
import { KeyWords } from '../../ui/KeyIcon';
import { DIALOG_CANCEL } from '../testUi';
import { TestDialog } from '../ui/dialogs';

export const Holds = ({ children }: { children: ReactNode }): ReactElement => <li className="flex gap-2"><span className="text-green-400" aria-hidden="true">✓</span>{children}</li>;

export const ExportError = ({ text }: { text: string }): ReactElement => <div className="relative mt-4 rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-red-300">{text}</div>;

/** (`room`: over it, mt-…) */
export const ExportDone = ({ file, room, onClose }: { file: string; room: string; onClose: () => void }): ReactElement => (
  <div className={`relative ${room} flex items-center gap-2.5`} aria-live="polite">
    <span className="flex-none flex items-center justify-center w-8 h-8 rounded-full border-[1.5px] border-green-400 bg-green-950 text-green-400 font-black" aria-hidden="true">✓</span>
    <span className="flex-1 min-w-0">
      <span className="block font-black text-green-300">Done</span>
      <span className="block truncate text-[0.78rem] text-zinc-400" title={file}>Saved as {file}</span>
    </span>
    <button type="button" className={DIALOG_CANCEL} onClick={onClose}><KeyWords n="close" t="Close" /></button>
  </div>
);

export const CancelExport = ({ no, yes }: { no: () => void; yes: () => void }): ReactElement => (
  <TestDialog id="cancel-export" title="Do you really want to cancel this export?" oneLine onClose={no} ok={yes} okLabel="Yes" closeLabel="No">
    The PDF is not saved yet: the pages made so far will be lost.
  </TestDialog>
);
