// (it. 1070, Julian: "every key with its icon, the ones children know from other apps") the keys' icons, one set for the whole app; as
// big as the key's words make them (keys.css .mxk svg)
import './keys.css';
import { type ReactElement, type ReactNode } from 'react';

const line = (d: ReactNode) => ({ f: false, d }), full = (d: ReactNode) => ({ f: true, d });
const ICONS = {
  explain: line(<path d="M4 5.5h16v10.5h-9l-4.5 4v-4H4zM8.5 9.2h7M8.5 12.4h4.5" />),
  dice: line(<><rect x="4" y="4" width="16" height="16" rx="3.6" /><path d="M8.7 8.7h.01M15.3 8.7h.01M12 12h.01M8.7 15.3h.01M15.3 15.3h.01" strokeWidth="3.4" /></>),
  stop: full(<rect x="4.5" y="4.5" width="15" height="15" rx="2.6" />),
  pause: full(<><rect x="5" y="4" width="5" height="16" rx="1.4" /><rect x="14" y="4" width="5" height="16" rx="1.4" /></>),
  play: full(<path d="M7 4.2v15.6a.8.8 0 0 0 1.2.7l12.4-7.8a.8.8 0 0 0 0-1.4L8.2 3.5a.8.8 0 0 0-1.2.7z" />),
  user: line(<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5" />),
  send: line(<path d="M4 12 20 4l-5 16-3.5-6.5z" />),
  back: line(<path d="M12 5l-7 7 7 7M20 5l-7 7 7 7" />),
  next: line(<path d="M12 5l7 7-7 7M4 5l7 7-7 7" />),
  again: line(<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4L19.5 9M19.5 4v5h-5" />),
  check: line(<path d="M4.5 12.8l4.8 4.8L19.5 7" />),
  close: line(<path d="M6 6l12 12M18 6L6 18" />),
  eye: line(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></>),
  pencil: line(<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z" />),
  // (it. 1172, Julian: "the white wavy line under it, as writing")
  write: line(<path d="M6.5 14.6l.9-3.7L16 2.3a1.7 1.7 0 0 1 2.4 0l.9.9a1.7 1.7 0 0 1 0 2.4l-8.600 8.600zM14.300 4.100l3.300 3.300M3 20.300c1.700-2.900 3.300-2.900 4.500 0s2.800 2.900 4.500 0 3.300-2.900 4.500 0 2.800 2.400 4.500-.6" strokeWidth="2.2" />),
  flag: line(<path d="M5.5 21V4M5.5 4.5h12l-2.6 4 2.6 4h-12" />),
  download: line(<path d="M12 4v11M7.2 10.6L12 15.4l4.8-4.8M4.5 20h15" />),
  minus: line(<><circle cx="12" cy="12" r="8.5" /><path d="M8 12h8" /></>),
  plus: line(<><circle cx="12" cy="12" r="8.5" /><path d="M8 12h8M12 8v8" /></>),
  share: line(<><rect x="3" y="8" width="4.6" height="8" rx="1.2" /><rect x="9.7" y="8" width="4.6" height="8" rx="1.2" /><rect x="16.4" y="8" width="4.6" height="8" rx="1.2" /></>),
  box: line(<path d="M12 3l8 4.4v9.2L12 21l-8-4.400V7.400zM4.300 7.600L12 12l7.700-4.400M12 12v8.600" />),
  net: line(<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6zM9 9h6v6H9z" />),
  move: line(<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />),
  ask: line(<path d="M8.300 8.600a3.800 3.800 0 1 1 5.500 3.400c-1.200.7-1.800 1.300-1.800 2.700M12 19.400h.01" />),
  up: line(<path d="M12 15.500V4.500M7.200 9l4.800-4.800L16.800 9M4.500 20h15" />),
  exit: line(<path d="M12 14V3.500M7.500 7.800L12 3.300l4.500 4.500M4 12.500v6.300c0 .9.700 1.700 1.700 1.700h12.600c1 0 1.700-.8 1.700-1.700v-6.300" />),
  book: line(<path d="M12 6.5C10 4.8 7 4.5 3.5 4.8v13.4c3.5-.3 6.5 0 8.5 1.7 2-1.7 5-2 8.5-1.7V4.8C17 4.5 14 4.8 12 6.5zM12 6.5v13.4" />),
  list: line(<path d="M9 6h11M9 12h11M9 18h11M4.2 6h.01M4.2 12h.01M4.2 18h.01" />),
} as const;
export type KeyIconName = keyof typeof ICONS;
export function KeyIcon({ n }: { n: KeyIconName }): ReactElement {
  const { f, d } = ICONS[n];
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill={f ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={f ? 0 : 2.6} strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
}
// a key's icon and words. A « before the words or a » after them is drawn as the arrow, on that side
export function KeyWords({ n, t }: { n?: KeyIconName; t: string }): ReactElement {
  const on = t.endsWith('»'), back = t.startsWith('«');
  const icon = on ? 'next' : back ? 'back' : n;
  return <>{icon && !on && <KeyIcon n={icon} />}{t.replace(/^«\s*|\s*»$/g, '')}{on && <KeyIcon n="next" />}</>;
}
