// What the tests of buildings share: a drawn volume is a flat list of numbers, nine to a triangle.

/** How far it reaches along one axis: from, to. */
export const bounds = (all: number[], axis: number) => { let a = Infinity, b = -Infinity; for (let i = axis; i < all.length; i += 3) { a = Math.min(a, all[i]); b = Math.max(b, all[i]); } return [a, b]; };

/** Looked at from one side in parallel rays: how much of what is seen over the ground is the back of a face, that is a hole. */
export function holes(all: number[], dir: readonly number[], cell = 0.4) {
  const l = Math.hypot(...dir), w = dir.map((v) => v / l), r = Math.hypot(w[2], w[0]), u = [w[2] / r, 0, -w[0] / r], v = [w[1] * u[2], w[2] * u[0] - w[0] * u[2], -w[1] * u[0]], n = all.length / 3, P = new Float64Array(all.length);
  let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
  for (let i = 0; i < n; i++) { const x = all[i * 3], y = all[i * 3 + 1], z = all[i * 3 + 2], p = x * u[0] + z * u[2], q = x * v[0] + y * v[1] + z * v[2]; P[i * 3] = p; P[i * 3 + 1] = q; P[i * 3 + 2] = x * w[0] + y * w[1] + z * w[2]; a = Math.min(a, p); b = Math.max(b, p); c = Math.min(c, q); d = Math.max(d, q); }
  const W = Math.ceil((b - a) / cell) + 1, H = Math.ceil((d - c) / cell) + 1, near = new Float32Array(W * H).fill(-Infinity), face = new Int8Array(W * H);
  for (let t = 0; t < all.length; t += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.subarray(t, t + 9), area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-9) continue;
    const i1 = Math.floor((Math.max(ax, bx, cx) - a) / cell - 0.5), j1 = Math.floor((Math.max(ay, by, cy) - c) / cell - 0.5);
    for (let j = Math.max(0, Math.ceil((Math.min(ay, by, cy) - c) / cell - 0.5)); j <= j1; j++) for (let i = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - a) / cell - 0.5)); i <= i1; i++) {
      const p = a + (i + 0.5) * cell, q = c + (j + 0.5) * cell, k = ((bx - p) * (cy - q) - (by - q) * (cx - p)) / area, m = ((cx - p) * (ay - q) - (cy - q) * (ax - p)) / area; if (k < 0 || m < 0 || k + m > 1) continue;
      const z = k * az + m * bz + (1 - k - m) * cz; if (q * v[1] + z * w[1] < 0.05) continue;
      if (z > near[j * W + i] + (area > 0 ? -1e-3 : 1e-3)) { near[j * W + i] = z; face[j * W + i] = area > 0 ? 1 : -1; }
    }
  }
  let seen = 0, bad = 0; for (const f of face) { if (f) seen++; if (f < 0) bad++; }
  return bad > 4 ? bad / seen : 0;
}
