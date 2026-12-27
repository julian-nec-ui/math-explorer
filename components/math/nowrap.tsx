import type { ReactElement, ReactNode } from 'react';

// words / a formula that stay on one line
export const nw = (x: ReactNode): ReactElement => <span className="whitespace-nowrap">{x}</span>;
