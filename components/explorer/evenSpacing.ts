// (it. 548, Julian) The avatar, Log out and Take a Tour side by side, as far from each other as can be seen: from the
// end of the avatar (its name, or its disc) to Log out's plate, and from the end of Log out (its word, or its plate)
// to the first thing drawn of Take a Tour (its words or its compass) — the same. The buttons' own paddings differ,
// so it is measured and Log out's right margin makes up the difference
const shown = (e: Element | null): e is HTMLElement => !!e && (e as HTMLElement).offsetParent !== null && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;

export function evenSpacing(box: HTMLElement | null | undefined): void {
  if (!box) return;
  const lo = box.querySelector<HTMLElement>('.mx-logout'), user = box.querySelector<HTMLElement>('[data-user]'), tour = box.querySelector<HTMLElement>('[data-take-tour]');
  if (!lo) return;
  lo.style.marginRight = '';
  if (!user || !tour) return;
  // (it. 553) Take a Tour with its words folded away: no empty padding left before its compass
  tour.style.paddingLeft = '';
  if (!shown(tour.querySelector('[data-tour-label]'))) tour.style.paddingLeft = '0px';
  const right = (els: (Element | null)[]) => Math.max(...els.filter(shown).map(e => e.getBoundingClientRect().right));
  const left = (els: (Element | null)[]) => Math.min(...els.filter(shown).map(e => e.getBoundingClientRect().left));
  const plate = lo.querySelector('.mx-logout-plate');
  // (it. 721, Julian) the avatar folded away (a long title on a phone): Log out → Take a Tour as far as the button
  // before Log out (‹ 7th Grade / Roadmap) → Log out
  const back = box.querySelector('.mx-grade-back, .mx-roadmap');
  const g1 = shown(user) ? left([plate]) - right([user.querySelector('[data-user-ring]'), user.querySelector('[data-user-name]')]) : left([plate]) - right([back]);
  const g2 = left([tour.querySelector('[data-tour-label]'), tour.querySelector('span[aria-hidden="true"]')]) - right([plate, lo.querySelector('[data-logout-label]')]);
  if (!Number.isFinite(g1) || !Number.isFinite(g2)) return;
  let d = Math.round((g1 - g2) * 2) / 2;
  // (it. 563, Julian) where Take a Tour's own background is drawn (tablet / desktop), it never reaches Log out: at
  // least 4px free between them (on a phone it has none — see TakeTourButton — so only its words and compass count)
  const bg = getComputedStyle(tour).backgroundColor;
  if (!/transparent|rgba\(0, 0, 0, 0\)|\/ 0\)$/.test(bg)) {
    const free = tour.getBoundingClientRect().left - right([plate, lo.querySelector('[data-logout-label]')]) - (d > 0 ? d : 0);
    if (free < 4) d = Math.max(d, 0) + Math.ceil(4 - free);
  }
  if (Math.abs(d) >= 0.5) lo.style.marginRight = `${d}px`;
}
