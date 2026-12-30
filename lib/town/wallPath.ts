import type { P } from './city.ts';

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** From a to b. */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const chance = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ── lines ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** A place on a line: the way it runs, and its right hand, lengthened at a bend so that what runs beside it stays parallel. */
export type Spot = { x: number; z: number; tx: number; tz: number; nx: number; nz: number };
export type Path = {
  points: P[];
  at: number[];
  length: number;
  loop: boolean;
  spot: (s: number) => Spot;
  cuts: (a: number, b: number, step: number) => number[];
  nearest: (p: P) => { s: number; away: number };
};
export function pathOf(line: readonly P[], closed = false): Path {
  const far = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    points = line.filter((p, i) => !i || far(p, line[i - 1]) > 0.05);
  if (closed && far(points[0], points.at(-1)!) > 0.05) points.push(points[0]);
  const loop = points.length > 3 && far(points[0], points.at(-1)!) < 0.06,
    at = [0],
    dir: P[] = [];
  for (let i = 1; i < points.length; i++) {
    const l = far(points[i], points[i - 1]);
    at.push(at[i - 1] + l);
    dir.push([(points[i][0] - points[i - 1][0]) / l, (points[i][1] - points[i - 1][1]) / l]);
  }
  const length = at.at(-1)!,
    n = dir.length;
  const spot = (s0: number): Spot => {
    const s = loop ? ((s0 % length) + length) % length : clamp(s0, 0, length);
    // At a bend the incoming segment owns the endpoint.
    let i = 0,
      end = n - 1;
    while (i < end) {
      const mid = (i + end) >> 1;
      if (s > at[mid + 1]) i = mid + 1;
      else end = mid;
    }
    const k = s - at[i],
      [tx, tz] = dir[i],
      x = points[i][0] + tx * k,
      z = points[i][1] + tz * k;
    const near =
      k < 0.02
        ? i
          ? i - 1
          : loop
            ? n - 1
            : -1
        : at[i + 1] - s < 0.02
          ? i < n - 1
            ? i + 1
            : loop
              ? 0
              : -1
          : -1;
    if (near < 0) return { x, z, tx, tz, nx: -tz, nz: tx };
    const [bx, bz] = dir[near],
      mx = -tz - bz,
      mz = tx + bx,
      l = Math.hypot(mx, mz) || 1,
      long = Math.min(1.7, 2 / l);
    return { x, z, tx: mz / l, tz: -mx / l, nx: (mx / l) * long, nz: (mz / l) * long };
  };
  const cuts = (a: number, b: number, step: number) => {
    const marks = [a, ...at.filter((s) => s > a + 0.05 && s < b - 0.05), b],
      out = [a];
    for (let i = 1; i < marks.length; i++) {
      const m = Math.max(1, Math.ceil((marks[i] - marks[i - 1]) / step - 0.01));
      for (let k = 1; k <= m; k++) out.push(marks[i - 1] + ((marks[i] - marks[i - 1]) * k) / m);
    }
    return out;
  };
  // Long routes are queried at thousands of junction knots. Bounds include
  // the actual rounded projection at the segment end, not just its input.
  const stride = 8;
  let bounds: Float64Array | undefined;
  function sections() {
    const b = new Float64Array(4 * Math.ceil(n / stride));
    for (let i = 0, j = 0; i < n; j += 4) {
      let x0 = Infinity,
        z0 = Infinity,
        x1 = -Infinity,
        z1 = -Infinity;
      const end = Math.min(n, i + stride);
      for (; i < end; i++) {
        const [x, z] = points[i],
          l = at[i + 1] - at[i];
        const a = x + dir[i][0] * l,
          c = z + dir[i][1] * l;
        x0 = Math.min(x0, x, a);
        x1 = Math.max(x1, x, a);
        z0 = Math.min(z0, z, c);
        z1 = Math.max(z1, z, c);
      }
      b[j] = x0;
      b[j + 1] = z0;
      b[j + 2] = x1;
      b[j + 3] = z1;
    }
    return b;
  }
  // Successive junction knots normally lie near the same segment.
  // Test it first to give the section bounds a useful radius straight away.
  let hint = 0;
  const nearest = (p: P) => {
    const x = p[0],
      z = p[1];
    let s = 0,
      away = Infinity,
      limit = Infinity,
      best = 0;
    const boxes = n >= stride * 2 ? (bounds ??= sections()) : undefined;
    for (let scan = boxes && hint ? -1 : 0; scan < n; scan++) {
      const i = scan < 0 ? hint : scan;
      if (boxes && scan % stride === 0) {
        const j = (i / stride) * 4;
        if (
          boxes[j] - x > away ||
          boxes[j + 1] - z > away ||
          x - boxes[j + 2] > away ||
          z - boxes[j + 3] > away
        ) {
          scan += stride - 1;
          continue;
        }
      }
      const a = points[i],
        d = dir[i];
      const k = clamp((x - a[0]) * d[0] + (z - a[1]) * d[1], 0, at[i + 1] - at[i]);
      const dx = a[0] + d[0] * k - x,
        dz = a[1] + d[1] * k - z;
      // Only reject clear misses. For close calls keep the exact hypot
      // comparison and the original first-in-path tie break.
      if (dx * dx + dz * dz > limit) continue;
      const distance = Math.hypot(dx, dz);
      if (distance < away || (distance === away && i < best)) {
        away = distance;
        s = at[i] + k;
        best = i;
        limit = distance * distance * (1 + 1e-12);
      }
    }
    hint = best;
    return { s, away };
  };
  return { points, at, length, loop, spot, cuts, nearest };
}
