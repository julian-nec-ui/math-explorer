// Small sums used in many places, each written once (refactor step C). Letter by letter what the files had

// the greatest common divisor, never negative
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
// kept between 0 and 1
export const cl = (v: number): number => Math.max(0, Math.min(1, v));
// 0 → 1, slow at both ends: a soft one and a stronger one
export const ease = (v: number): number => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
export const easeCubic = (x: number): number => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
