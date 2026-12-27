import type { ReactElement, ReactNode } from 'react';

// The question subjects (<xx>Model.tsx): how a part of a question is written (refactor step C1)
// the right answer, green
export const Ok = ({ children }: { children: ReactNode }): ReactElement => <b style={{ color: '#4ade80' }}>{children}</b>;
// what is asked for, underlined as with a marker in the subject's colour (`c`: its two classes, written whole so Tailwind finds them)
export const hlOf = (c: string) => function Hl({ children }: { children: ReactNode }): ReactElement {
  return <span data-ask className={`rounded-[0.3rem] px-[0.2em] -mx-[0.05em] ${c} [box-decoration-break:clone]`}>{children}</span>;
};
