// (it. 1181, moved out of drum.ts) the levels' drum, its shape: how a piece bends over the upper and the lower roll, and how the light falls on it

/** `H`: a shield's height; `S`: from one to the next; `flat`: half of what stands straight; `up`, `dn`: the rolls; `b`: where each strip begins; `top`: the front shield's; `HH`: the whole window's */
export type Geo = { H: number; S: number; flat: number; up: number; dn: number; b: number[]; top: number; HH: number };

// where a piece `s` above the middle of the front shield stands: straight up in front, then round the upper or the lower roll
export const place = (G: Geo, s: number): [number, number, number] => {
  const a = Math.abs(s) - G.flat; if (a <= 0) return [s, 0, 0];
  const r = s > 0 ? G.up : G.dn, t = a / r;
  return [Math.sign(s) * (G.flat + r * Math.sin(t)), -r * (1 - Math.cos(t)), Math.sign(s) * t];
};
// the light: a sheen where the metal begins to bend, then darker the more it turns away
const light = (v: number) => { const q = Math.abs(v), sheen = v > 0 ? Math.max(0, 1 - ((q - 0.36) / 0.42) ** 2) * 0.1 : 0, dark = Math.min(0.86, (q / 1.5) ** (v > 0 ? 2.1 : 1.4) * 0.9); return sheen > dark ? `rgba(255,255,255,${(sheen - dark).toFixed(3)})` : `rgba(0,0,0,${(dark - sheen).toFixed(3)})`; };
// (it depends only on where a piece stands in the window: drawn once, over the whole drum, so that turning it only moves the strips)
export const shadeOf = (G: Geo): string => {
  const mid = G.top + G.H / 2, oy = G.HH * 0.52, at = (t: number) => { const r = t > 0 ? G.up : G.dn, a = Math.abs(t), y = mid - Math.sign(t) * (G.flat + r * Math.sin(a)); return oy + (y - oy) * 1500 / (1500 + r * (1 - Math.cos(a))); };
  const ts = Array.from({ length: 13 }, (_, i) => 1.5 - i * 0.125), stop = (t: number) => `${light(t)} ${at(t).toFixed(1)}px`;
  return `linear-gradient(${[...ts.slice(0, 12).map(stop), `transparent ${(mid - G.flat).toFixed(1)}px`, `transparent ${(mid + G.flat).toFixed(1)}px`, ...ts.slice(0, 12).reverse().map(t => stop(-t))].join(',')})`;
};
