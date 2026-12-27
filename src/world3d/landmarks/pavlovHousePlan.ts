import type { Landmark, LandmarkSolid } from './registry.ts';

// Pavlov's House in Volgograd: the four storeys raised again in 1943, the wall of ruined brick on the end that faces
// Sovetskaya street (1985), and on the other side the half circle of colonnades round the square with the relief in its middle.
// x across the house, +z along it to the brick wall and the street. Outline from the tiles.

export const PAVLOV = {
  floor: 0.7, storey: 3.35, eaves: 14.3, ridge: 17, foot: -3,
  /** the long body and the wider end block */
  body: [-15, -0.9, -1.2, 41] as const, end: [-18.8, 39.8, -4.2, 58.1] as const,
  wall: { out: 1.6, top: 15.7 },
  /** the middle line of either colonnade, from its end pavilion to the house */
  arms: [
    [[28.4, -33], [28.65, -26.4], [27.05, -21.05], [25, -16.4], [22.25, -11.75], [18.55, -7.95], [14.5, -4.8], [9.75, -2.4], [-0.4, 0.3]],
    [[-46, -33], [-45.6, -25.7], [-44.05, -20.15], [-41.75, -15.55], [-39.1, -11.15], [-35.2, -7.35], [-31.1, -4.3], [-26.35, -2.1], [-15.4, 0.3]],
  ] as [number, number][][],
  half: 1.3, height: 8,
  stele: { x: -8.1, z: -1.9, half: 4.1, top: 10.2, thick: 1 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const S4 = PAVLOV.storey * 4 + PAVLOV.floor;
/** Where the pillars of an arm stand: [x, z, direction x, direction z], every four metres or so. */
export function pillars(arm: readonly (readonly [number, number])[], step = 4.1) {
  const out: [number, number, number, number][] = [], length = arm.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - arm[i][0], p[1] - arm[i][1]), 0), n = Math.round(length / step);
  for (let k = 0; k <= n; k++) {
    let left = length * k / n;
    for (let i = 1; i < arm.length; i++) {
      const [a, b] = [arm[i - 1], arm[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= l + 1e-6 || i === arm.length - 1) { const t = Math.min(1, left / l); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); break; }
      left -= l;
    }
  }
  return out;
}

export function pavlovSolids(): LandmarkSolid[] {
  const P = PAVLOV, out: LandmarkSolid[] = [{ rings: [box(...P.body)], base: 0, top: S4 }, { rings: [box(...P.end)], base: 0, top: S4 }];
  out.push({ rings: [box(-19, 58.1, -13, 59.7)], base: 0, top: 6 }, { rings: [box(-16.8, 58.1, -11.9, 59.4)], base: 0, top: 14 }, { rings: [box(-11.9, 58.1, -4.4, 58.8)], base: 0, top: 1.5 });
  const s = P.stele;
  out.push({ rings: [box(s.x - s.half, s.z - s.thick / 2, s.x + s.half, s.z + s.thick / 2)], base: 0, top: s.top });
  for (const arm of P.arms) {
    for (const [x, z, dx, dz] of pillars(arm)) for (const side of [-0.9, 0.9]) { const cx = x - dz * side, cz = z + dx * side; out.push({ rings: [box(cx - 0.42, cz - 0.42, cx + 0.42, cz + 0.42)], base: 0, top: P.height - 1.4 }); }
    const [x, z] = arm[0];
    out.push({ rings: [box(x - 2.6, z - 3.4, x + 2.6, z)], base: 0, top: P.height + 0.8 });
  }
  return out;
}

export const PAVLOV_ENTRY: Landmark = {
  id: 'pavlov_house', name: 'Дом Павлова', city: 'Volgograd', country: 'Russia', status: 'review_needed', assetRequests: [],
  sourceRefs: ['OpenFreeMap tile 14/10218/5646 (OSM): outlines of the house and both colonnades, the house 15 m high', 'Storeys, bays, the broken brick wall and the relief from photographs; the inscriptions are left out'],
  dimensionsMeters: [80, PAVLOV.ridge, 96.5],
  anchor: [44.531182, 48.716256],
  heading: 59 * Math.PI / 180,
  bounds: [-49.2, PAVLOV.foot, -37, 31.6, PAVLOV.ridge, 60],
  lods: [320, 1050],
  clear: box(-19.5, -4, -0.5, 58.5),
  clearRings: [[[-48, -36], [-14, -36], [-14, 3], [-48, 3]], [[-1, -36], [31, -36], [31, 3], [-1, 3]]],
  collider: pavlovSolids(),
};
