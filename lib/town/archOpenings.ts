import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { archCurve, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';
import type { Gate } from './city.ts';
import { wedge } from './quoins.ts';

const DOWN = v3(0, -1, 0);

/** The outline of an arched opening, from its left foot up and over to its right one: [u, y]. `y0`: where its feet stand, `floor`: what its height is counted from. */
export function archHole(
  arch: Gate['arch'] | 'flat',
  half: number,
  height: number,
  floor: number,
  y0: number,
  n: number,
  u = 0,
  curve?: number,
): Plan {
  const legs = (top: Plan): Plan => [
    [u - half, y0],
    ...top.map(([a, b]): [number, number] => [u + a, floor + b]),
    [u + half, y0],
  ];
  if (arch === 'flat')
    return legs([
      [-half, height],
      [half, height],
    ]);
  if (arch === 'horseshoe') {
    // the arch goes on round below its middle
    const r = half * 1.13,
      low = Math.acos(half / r),
      c = Math.max(height - r, r * 0.6);
    return legs(
      Array.from({ length: n + 1 }, (_, i) => {
        const a = Math.PI + low - ((Math.PI + 2 * low) * i) / n;
        return [Math.cos(a) * r, c + Math.sin(a) * r];
      }),
    );
  }
  const rise =
    curve ?? (arch === 'pointed' ? Math.min(half * 1.35, height * 0.7) : Math.min(half, height * 0.8));
  return legs(archCurve(half, rise, n).map(([a, b]) => [a, height - rise + b]));
}
export const apexOf = (hole: Plan) => hole.reduce((m, p, i) => (p[1] > hole[m][1] + 1e-6 ? i : m), 0);
/** A face with an opening cut out of it, `u0` to `u1`, from the opening's feet to `y0`, `y1` at its two upper corners. */
export function pierced(f: Facade, u0: number, u1: number, y0: number, y1: number, hole: Plan, d = 0) {
  const { kit, at, out } = f,
    m = apexOf(hole),
    [um, ym] = hole[m],
    mid = y0 + ((y1 - y0) * (um - u0)) / (u1 - u0);
  for (const [edge, line] of [
    [u0, hole.slice(0, m + 1)],
    [u1, hole.slice(m).reverse()],
  ] as [number, Plan][])
    for (let i = 0; i + 1 < line.length; i++)
      kit.quad(
        at(edge, line[i][1], d),
        at(line[i][0], line[i][1], d),
        at(line[i + 1][0], line[i + 1][1], d),
        at(edge, line[i + 1][1], d),
        out,
      );
  kit.quad(at(u0, ym, d), at(um, ym, d), at(um, mid, d), at(u0, y0, d), out);
  kit.quad(at(um, ym, d), at(u1, ym, d), at(u1, y1, d), at(um, mid, d), out);
}
/** The sides and the underside of an opening, from depth `d0` back to `d1`. */
export function reveal(f: Facade, hole: Plan, d0: number, d1: number) {
  for (let i = 0; i + 1 < hole.length; i++) {
    const [a, b] = [hole[i], hole[i + 1]],
      o = f.at(0, 0, 0);
    f.kit.quad(
      f.at(...a, d0),
      f.at(...b, d0),
      f.at(...b, d1),
      f.at(...a, d1),
      f.at(b[1] - a[1], a[0] - b[0], 0).sub(o),
    );
  }
}
/** The dressed stones round an opening's head, `w` wide, `d` out of the face, in turn in the materials given. */
export function voussoirs(
  f: Facade,
  hole: Plan,
  w: number,
  d: number,
  tones: readonly string[],
  legs = false,
  laid = false,
) {
  const { kit, at, out } = f,
    keep = kit.material,
    line = legs ? hole : hole.slice(1, -1),
    way = (i: number): [number, number] => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    };
  const bevel = laid ? Math.min(0.025, d / 2) : 0;
  const outer = line.map((p, i): [number, number] => {
      const [a, b] = way(i);
      return [p[0] + a * w, p[1] + b * w];
    }),
    o = at(0, 0, 0);
  for (let i = 0; i + 1 < line.length; i++) {
    kit.material = tones[i % tones.length];
    const a = line[i],
      b = line[i + 1],
      c = outer[i + 1],
      p = outer[i];
    if (laid) wedge(kit, at, out, a, b, c, p, d, bevel);
    else {
      kit.quad(at(...a, d), at(...b, d), at(...c, d), at(...p, d), out);
      kit.quad(at(...a, 0), at(...b, 0), at(...b, d), at(...a, d), at(b[1] - a[1], a[0] - b[0], 0).sub(o));
      kit.quad(at(...p, d), at(...c, d), at(...c, 0), at(...p, 0), at(p[1] - c[1], c[0] - p[0], 0).sub(o));
    }
  }
  const endDepth = d - bevel;
  for (const i of [0, line.length - 1]) {
    const [a, b] = [line[i], outer[i]];
    kit.quad(at(...a, endDepth), at(...b, endDepth), at(...b, 0), at(...a, 0), DOWN);
  }
  kit.material = keep;
}
