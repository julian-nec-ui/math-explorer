// (it. 1230) a power in a text: 2⁴ — the exponent is written with the small digits of the text itself, and a mark after it (U+2060, never seen or said) tells inlineFrac.tsx to
// draw it as one clear small number, the same in every font; the voice says "2 to the power of 4" (voice.ts)
const S = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** 10, −4 → 10⁻⁴; '?' is an exponent too: we look for it */
export const pw = (base: number | string, e: number | string): string => `${base}${String(e).replace(/[−-]/g, '⁻').replace(/\d/g, d => S[+d]).replace('?', 'ˀ')}\u2060`;
export const POWER = /([⁻⁰¹²³⁴⁵⁶⁷⁸⁹ˀ]+\u2060)/;
/** ⁻⁴ → −4 */
export const plainPower = (t: string): string => t.replace(/\u2060/g, '').replace(/⁻/g, '−').replace('ˀ', '?').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => `${S.indexOf(c)}`);
