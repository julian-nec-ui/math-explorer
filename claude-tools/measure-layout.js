// notes/layout-standards.md is made from this: what stands where on a page of a subject, as it is now, in CSS px. Paste it whole in the console of the page
// (Learning, Lessons or Testing), at rest; it gives back an object. The window's size is the browser's: set it first (the sizes: §1 there)
(() => {
  const see = e => e.getClientRects().length > 0 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const one = q => [...document.querySelectorAll(q)].find(see), key = re => [...document.querySelectorAll('button')].find(b => re.test(b.textContent.trim()) && see(b));
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) }; };
  const framed = b => { for (let e = b?.parentElement; e; e = e.parentElement) if (parseFloat(getComputedStyle(e).borderTopWidth) > 0) return e; return null; };
  const css = getComputedStyle(document.documentElement), rem = parseFloat(css.fontSize), v = n => { const s = css.getPropertyValue(n).trim(); return s.endsWith('rem') ? Math.round(parseFloat(s) * rem * 10) / 10 : parseFloat(s); };
  const explain = key(/^Explain to Me$/), out = {
    window: `${innerWidth} × ${innerHeight}`, rem, gap: v('--k-gap'), layer: v('--k-layer'), exercise: v('--k-exercise'), pick: v('--k-pick'),
    panel: box(one('[data-panel]')), header: box(one('[data-head-row]')), title: box(one('.mx-title')), modes: box(one('[data-mode-row] [role="switch"]')), howTo: box(one('[data-howto]')),
    explainBox: box(framed(explain)), explain: box(explain), delay: box(one('[role="group"][aria-label="Step delay"]')), back: box(one('[data-board-back]')), choices: box(one('[data-choices]')), area: box(one('.steps-scroll')), board: box(one('[data-vo-board]')),
    frame: box(one('[data-test-frame]')), backTo: box(one('[data-test-frame] button[title^="Back to"]')), well: box(one('.mxdr .well')), card: box(one('.mxdr .solid')), ladder: box(one('.mxdr .rail')), start: box(one('.dk.live .keys button')),
  };
  return Object.fromEntries(Object.entries(out).filter(([, x]) => x !== null));
})()
