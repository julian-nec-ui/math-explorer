// The square layers the cube, the pyramid and the frustum are built from — in Learning (volPlay) and in the lessons' stills (volBuild)
type V3 = [number, number, number];

export const sqf = (s0: number, s1: number, y0: number, y1: number): { p: V3[]; n: V3 }[] => {
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return c.map(([x0, z0], i) => {
    const [x1, z1] = c[(i + 1) % 4], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, dy = y1 - y0, dr = s0 - s1, L = Math.hypot(dy, dr) || 1;
    return { p: [[x0 * s0, y0, z0 * s0], [x1 * s0, y0, z1 * s0], [x1 * s1, y1, z1 * s1], [x0 * s1, y1, z0 * s1]] as V3[], n: [(mx * dy) / L, dr / L, (mz * dy) / L] as V3 };
  });
};
export const sq = (s: number, y: number): V3[] => [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]];
