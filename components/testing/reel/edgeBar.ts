// (it. 1164) the back of a level's card: a small bar on its right edge says there is more below, as on Explore's cards (site/CardScroll.tsx). It goes with the
// words, and can be pulled with the mouse; nothing where everything fits
export function edgeBar(card: HTMLElement, box: HTMLElement): void {
  const bar = document.createElement('div'), knob = document.createElement('span'); bar.className = 'ebar'; bar.setAttribute('aria-hidden', 'true'); bar.append(knob); card.append(bar);
  const over = () => box.scrollHeight - box.clientHeight, way = () => bar.clientHeight - knob.offsetHeight;
  const look = () => { bar.classList.toggle('has', over() > 4); box.classList.toggle('end', over() - box.scrollTop < 6); const d = window.devicePixelRatio || 1; knob.style.transform = `translateY(${Math.round(way() * Math.min(1, box.scrollTop / Math.max(1, over())) * d) / d}px)`; }; // (on whole pixels: its ends stay sharp)
  look(); box.addEventListener('scroll', look, { passive: true });
  let hold = null as { y: number; top: number } | null;
  bar.addEventListener('pointerdown', e => {
    e.preventDefault(); const k = knob.getBoundingClientRect();
    if (e.clientY < k.top || e.clientY > k.bottom) box.scrollTop = (e.clientY - bar.getBoundingClientRect().top - k.height / 2) / Math.max(1, way()) * over();
    hold = { y: e.clientY, top: box.scrollTop }; bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', e => { if (hold) box.scrollTop = hold.top + (e.clientY - hold.y) / Math.max(1, way()) * over(); });
  const drop = () => { hold = null; };
  bar.addEventListener('pointerup', drop); bar.addEventListener('pointercancel', drop);
}
