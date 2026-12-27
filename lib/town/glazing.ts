import { archCurve, type Facade } from '../../src/world3d/landmarks/parts.ts';

// Glazing bars under an arch. A bar that ends at the springing line, or a little under the crown, leaves a strip of bare glass over it that shows from close by:
// every bar goes up to the arch itself, as the builder has drawn it, with its `n` straight pieces.

/** An arched opening: its middle, half its width, the springing line, the height of the arch over it. */
export type Bow = { u: number; half: number; spring: number; rise: number };
/** How high the arch is at `u`. */
export function archAt({ u: mid, half, spring, rise }: Bow, n: number, u: number) {
  if (rise <= 0) return spring;
  const curve = archCurve(half, rise, n), x = u - mid;
  for (let i = 0; i + 1 < curve.length; i++) { const [a, b] = [curve[i], curve[i + 1]]; if (x >= a[0] - 1e-6 && x <= b[0] + 1e-6 && b[0] - a[0] > 1e-9) return spring + a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); }
  return spring;
}
/** An upright bar from `y0` to the arch, between `u0` and `u1`, `d` before the wall. */
export function upright({ kit, at, out }: Facade, bow: Bow, n: number, u0: number, u1: number, y0: number, d: number) {
  kit.quad(at(u0, y0, d), at(u1, y0, d), at(u1, archAt(bow, n, u1), d), at(u0, archAt(bow, n, u0), d), out);
}
/** The frame along the arch, `t` wide. */
export function rim({ kit, at, out }: Facade, { u, half, spring, rise }: Bow, n: number, t: number, d: number) {
  const curve = archCurve(half, rise, n), k = (half - t) / half;
  for (let i = 0; i + 1 < curve.length; i++) { const [a, b] = [curve[i], curve[i + 1]]; kit.quad(at(u + a[0] * k, spring + a[1] - t, d), at(u + b[0] * k, spring + b[1] - t, d), at(u + b[0], spring + b[1], d), at(u + a[0], spring + a[1], d), out); }
}
