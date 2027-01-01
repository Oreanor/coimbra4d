// The measured roofs are stored with the outline their house had that day. The build draws a front up to 3 m out to the edge of the street
// (plots.mjs) and begins the outline with the wall on it, so a street of another width gives the same house another outline, and the roof was
// dropped: 91 roofs when 57 streets got their measured width (ticket 1271). The house itself stays where the laser saw it, and so do the slopes.

/** As far as the build moves a front, what rounding adds, and how far another wall may have been set out by hand, m. */
const PUSH = 3.1, NEAR = 0.15, SET = 1.6;

/** Whether two outlines are the same walls, but for a front moved square to itself and another first corner. If so, how the heights of
 * slopes counted from the first corner of `stored` are counted from that of `ring`. */
export function sameWalls(ring, stored) {
  const n = ring?.length; if (!n || stored?.length !== n) return null;
  // how far corner p of one outline lies from corner q of the other along the front of the first
  const along = (front, p, q) => { const [a, b] = front, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((q[0] - p[0]) * (b[0] - a[0]) + (q[1] - p[1]) * (b[1] - a[1])) / l; };
  for (let turn = 0; turn < n; turn++) {
    if (!ring.every((p, i) => { const k = (i + turn) % n, q = stored[k], far = Math.hypot(p[0] - q[0], p[1] - q[1]); return far <= NEAR || far <= PUSH && (i < 2 && along(ring, p, q) <= NEAR * 2 || k < 2 && along(stored, p, q) <= NEAR * 2); })) continue;
    const dx = ring[0][0] - stored[0][0], dz = ring[0][1] - stored[0][1];
    return ([x, z, y]) => [x, z, y + x * dx + z * dz];
  }
  // Another wall than the front set out by hand, as the one of 1119 on the lane behind it: no more than two corners of the same outline moved, and not far.
  const off = ring.map((p, i) => Math.hypot(p[0] - stored[i][0], p[1] - stored[i][1]));
  if (off.some(d => d > SET) || off.filter(d => d > NEAR).length > 2) return null;
  const dx = ring[0][0] - stored[0][0], dz = ring[0][1] - stored[0][1];
  return ([x, z, y]) => [x, z, y + x * dx + z * dz];
}
