// (it. 1248, Julian: "the picture behind flickers, on every page, at whatever I press") a phone and a tablet: the emblem's still part and its turning ring, drawn once into a picture each.
// As an SVG in a layer the browser draws them at the screen's full sharpness (on a phone, over 40 MB for the still part alone) and counts them in the 256 MB it has for the whole page;
// when another page came in, pieces of the emblem were left out for a moment (NOTES R14). A picture is drawn once, at a sharpness that is enough for something this faint, and is not
// counted there. Measured with claude-tools/phone-tiles.cjs. A computer keeps the SVG; if anything fails, so does a phone
import { useEffect, type RefObject } from 'react';

/** how many pixels across, and where its fading edge begins and ends (1: the box's own half) */
const PARTS = [{ box: '.site-logo-flat', size: 1500, fade: [0.55, 1] }, { box: '.site-ring-layer', size: 1100, fade: [0.825, 1.5] }] as const;
const load = (svg: SVGSVGElement, px: number): Promise<HTMLImageElement> => {
  const c = svg.cloneNode(true) as SVGSVGElement;
  c.removeAttribute('class'); c.removeAttribute('style');
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', String(px)); c.setAttribute('height', String(px));
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`;
  return img.decode().then(() => img);
};

export function useEmblemPicture(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = ref.current;
    if (!root || !window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;
    let off = false;
    const undo: (() => void)[] = [];
    const draw = async ({ box, size, fade }: (typeof PARTS)[number]) => {
      const el = root.querySelector<HTMLElement>(box), svgs = el ? [...el.querySelectorAll<SVGSVGElement>(':scope > svg')] : [];
      if (!el || !svgs.length) return;
      const imgs = await Promise.all(svgs.map(s => load(s, size)));
      const cv = document.createElement('canvas'), g = cv.getContext('2d');
      if (off || !g) return;
      cv.width = cv.height = size;
      for (const i of imgs) g.drawImage(i, 0, 0, size, size);
      const r = size / 2, m = g.createRadialGradient(r, r, r * fade[0], r, r, r * fade[1]);
      m.addColorStop(0, '#000'); m.addColorStop(1, 'transparent');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, size, size);
      Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
      el.append(cv);
      for (const s of svgs) s.style.visibility = 'hidden';
      undo.push(() => { cv.remove(); for (const s of svgs) s.style.removeProperty('visibility'); });
    };
    // (the formulas' size is measured first, MathLogo; two frames later it is set)
    const go = () => { if (!off) for (const p of PARTS) draw(p).catch(() => { /* (the SVG stays) */ }); };
    const raf = requestAnimationFrame(() => requestAnimationFrame(go));
    return () => { off = true; cancelAnimationFrame(raf); undo.forEach(f => f()); };
  }, [ref]);
}
