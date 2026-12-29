// (it. 917, Julian) a thick card's edge: the rounded rectangle's outline cut into short slabs, each square to the faces and lit by where it faces.
// T thick, R the corners, each cut in K. Explore math's cards (site/GradeCarousel.tsx) and the levels' card that turns over (testing/reel/turnCard.ts)
export type Slab = { x: number; y: number; l: number; th: number; lit: number; xc: number };
export function slabsOf(W: number, H: number, T: number, R: number, K: number): Slab[] {
  const segs: [number, number, number, number][] = [];
  const arc = (cx: number, cy: number, a0: number) => {
    for (let k = 0; k < K; k++) {
      const a = a0 + (k * Math.PI) / 2 / K, b = a + Math.PI / 2 / K;
      segs.push([cx + R * Math.cos(a), cy + R * Math.sin(a), cx + R * Math.cos(b), cy + R * Math.sin(b)]);
    }
  };
  // (it. 921) the top and bottom in 10 pieces each, so they can bend with the card
  const side = (x1: number, y1: number, x2: number, y2: number, n = 1) => {
    for (let k = 0; k < n; k++) segs.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n, x1 + ((x2 - x1) * (k + 1)) / n, y1 + ((y2 - y1) * (k + 1)) / n]);
  };
  side(R, 0, W - R, 0, 10); arc(W - R, R, -Math.PI / 2);
  side(W, R, W, H - R); arc(W - R, H - R, 0);
  side(W - R, H, R, H, 10); arc(R, H - R, Math.PI / 2);
  side(0, H - R, 0, R); arc(R, R, Math.PI);
  return segs.map(([x1, y1, x2, y2]) => {
    const l = Math.hypot(x2 - x1, y2 - y1) + 1.2, th = Math.atan2(y2 - y1, x2 - x1);
    // (it. 921, Julian: the left card's edge was brighter than the right one's) lit from above only: top bright, bottom dark,
    // both sides alike
    return { x: (x1 + x2) / 2 - l / 2, y: (y1 + y2) / 2 - T / 2, l, th, lit: 0.72 + 0.34 * Math.cos(th), xc: (x1 + x2) / 2 };
  });
}
