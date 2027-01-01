// The page's breakpoints that code asks about, and how a component follows one (refactor step C7): useSyncExternalStore(onMedia(Q), …),
// the subscribe function made once, outside the component

// md: from a tablet up
export const MD_QUERY = '(min-width: 48rem)';
// lg
export const WIDE_QUERY = '(min-width: 64rem)';
// tablet / desktop: wide and tall enough for the fixed-height panel (`desk` in globals.css)
export const DESK_QUERY = '(min-width: 48rem) and (min-height: 37.5rem)';
// a phone held sideways: wide enough for md, too short for desk (`land`)
export const LAND_QUERY = '(min-width: 48rem) and (max-height: 37.49rem)';

// … the small ones too (`low`): Lessons and Testing
export const LOW_QUERY = '(min-width: 35rem) and (max-height: 37.49rem) and (orientation: landscape)';

export const onMedia = (query: string) => (cb: () => void): (() => void) => {
  const q = window.matchMedia(query);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
