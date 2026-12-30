// (it. 1181) the digit of a whole number in column k (0 = the ones), null past its first digit
export const digitAt = (n: number, k: number): number | null => { const s = String(n); return k < s.length ? Number(s[s.length - 1 - k]) : null; };
