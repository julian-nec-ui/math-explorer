// (it. 1151–1152) two fingers on a trackpad, or a mouse wheel: one push, one step, however long the push rolls on. `go(1)`: the next one;
// `go(-1)`: the one before. Up is the next one (the wheel up). `sideways`: left and right too, to the right the next one (Julian: "to the right I go
// right"). The browser tells which way it scrolls, not which way the fingers went: with macOS' natural scrolling these are opposite, and only
// Safari says so (`webkitDirectionInvertedFromDevice`); elsewhere it goes by the scroll
export function onePush(go: (d: 1 | -1) => void, sideways = false): (e: WheelEvent) => void {
  let acc = 0, was = 0, lastT = 0, went = 0, peak = 0, fell = false, rise = 0;
  const anew = () => { acc = 0; went = 0; peak = 0; fell = false; rise = 0; };
  return e => {
    if (e.ctrlKey) return; e.preventDefault();
    const turned = (e as WheelEvent & { webkitDirectionInvertedFromDevice?: boolean }).webkitDirectionInvertedFromDevice === true;
    const d = (sideways && Math.abs(e.deltaX) > Math.abs(e.deltaY) ? (turned ? e.deltaX : -e.deltaX) : e.deltaY) * (e.deltaMode === 1 ? 30 : 1), size = Math.abs(d), n = e.timeStamp;
    if (n - lastT > (went ? 260 : 160)) { anew(); was = 0; } lastT = n;
    if (went) { peak = Math.max(peak, size); if (size < peak * 0.6) fell = true; rise = size > was * 1.15 + 3 ? rise + 1 : 0; if ((fell && rise > 1) || (size > 3 && Math.sign(d) === -went)) anew(); }
    was = size; if (went) return; acc += d; if (Math.abs(acc) > 22) { went = acc > 0 ? 1 : -1; peak = size; go(went > 0 ? -1 : 1); }
  };
}
/** A hand that dragged something doesn't also press the key it began on */
export const noClick = (): void => { const no = (c: Event) => { c.preventDefault(); c.stopPropagation(); }; window.addEventListener('click', no, true); window.setTimeout(() => window.removeEventListener('click', no, true), 60); };
