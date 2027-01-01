import type { AdjoiningRoof, CompoundRoof, House, P, RoofPart, RoofPlane } from './city.ts';

// Eight roofs by Rua das Padeiras, 2026, whose shape the general rules missed (ticket 467).
// Planes are fitted to the DGT laser survey of 2024, their edges and the dormers follow the CMC photograph of 2024.
// A plane counts from the first corner of its own ring. The fronts stay as they were.
type Ring = readonly P[];
/** A plane given from one corner, counted from another. */
const from = (o: P, p: P, [x, z, y]: RoofPlane): RoofPlane => [x, z, y + x * (p[0] - o[0]) + z * (p[1] - o[1])];

export function padeirasPlot(h: House): House {
  const r = h.outline, a = r?.[0];
  if (!r || !a || h.streetWalls || h.courts || h.lidar) return h;
  const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  const stack = (ring: P[], y: number) => ({ chimney: true, ring, plane: [0, 0, y] as RoofPlane });
  const { profile: _, ...face } = h.front ?? {};
  const whole = (eaves: number, ridge: number, compound: CompoundRoof, adjoining?: AdjoiningRoof[]): House =>
    ({ ...h, front: h.front && face, lidar: { eaves, ridge, compound }, ...(adjoining && { adjoining }) });
  const parted = (eaves: number, ridge: number, parts: RoofPart[]): House => ({ ...h, front: h.front && face, lidar: { eaves, ridge, parts } });
  const part = (ring: Ring, edges: number[], eaves: number, ridge: number, planes: RoofPlane[], more: Partial<RoofPart> = {}): RoofPart =>
    ({ ring: [...ring], edges, eaves, ridge, planes: planes.map((p) => from(a, ring[0], p)), ...more });
  switch (h.seed) {
    case 1714308348: // 2219: the range on the street, a lower one behind it at a right angle
      if (r.length !== 9 || a[0] !== -394.3) break;
      return whole(30.76, 34.05, {
        slopes: [[-0.221, -0.4128, 37.2947], [0.2539, 0.4459, 30.764], [-0.3901, 0.2033, 29.7723], [0.3713, -0.1783, 35.2123]],
        groups: [[0, 1], [2, 3, 1]], caps: [stack(box(-398.4, -77, -397, -75.7), 34.3)],
      }, [{ edge: 3, start: 0, end: 7.6, top: 31.6 }]);
    case 842587245: // 5312: a hip; its two dormers to the lane are in roofDetailsData.ts
      if (r.length !== 4 || a[0] !== -389.8) break;
      return whole(27.3, 29.6, {
        slopes: [[-0.3349, 0.1233, 30.7919], [-0.2832, -0.1605, 28.8796], [-0.1722, -0.3846, 27.261]], groups: [[0, 1, 2]],
      }, h.adjoining);
    case 982863727: { // 1661: sheds under grey sheets, each with a slope of its own
      if (r.length !== 13 || a[0] !== -379.7) break;
      const n: P = [-378.08, -50], m: P = [-378.9, -41.3], s: P = [-366.1, -41.3], e: P = [-366.1, -47.35], q: P = [-366.1, -37.93], grey = { finish: 'slate' as const };
      return parted(24.2, 27.2, [
        part([r[0], r[1], r[2], n, r[12]], [0, 1, -1, 11, 12], 24.2, 26.1, [[0.1967, 0.4961, 24.2149], [-0.1345, -0.2765, 27.1664]], grey),
        part([r[2], r[3], r[4], r[5], r[6], m, r[11], n], [2, 3, 4, 5, 6, -1, 11, -1], 25.2, 26.6, [[-0.0544, -0.3334, 30.5176], [0.0545, 0.3112, 22.9583]], grey),
        part([r[11], m, r[7], s, e], [-1, 6, -1, -1, 10], 24.9, 26.5, [[-0.0285, 0.2506, 22.4352]], grey),
        part([r[7], r[8], q, s], [7, 8, -1, -1], 26.1, 27.2, [[0.0075, 0.345, 20.512]], grey),
        part([e, q, r[9], r[10]], [-1, 8, 9, 10], 25.2, 25.2, [[0, 0, 25.2]], { finish: 'gravel' }),
      ]);
    }
    case 1350428639: // 7519: one tiled slope, low towards 1661
      if (r.length !== 5 || a[0] !== -385.7) break;
      return whole(23.6, 26.2, { slopes: [[-0.3442, 0.1792, 23.5817]], groups: [[0]], finish: 'tile' }, h.adjoining);
    case 775882863: // 2124: a ridge across the plot, a gable from it to the street
      if (r.length !== 6 || a[0] !== -338.7) break;
      return whole(34.2, 37.7, {
        slopes: [[0.3218, -0.0418, 40.5657], [-0.418, 0.067, 34.0877], [0.1668, 0.4564, 40.8039], [-0.0066, -0.3584, 36.1001]],
        groups: [[0, 1], [0, 2, 3]], caps: [stack(box(-352.9, -43, -351.4, -41.9), 38.9), stack(box(-349, -44, -347.6, -42.9), 39.75)],
      }, h.adjoining);
    case 420165005: { // 3886: the roof climbs to the south-west; a low block in the corner of the yard
      if (r.length !== 4 || a[0] !== -348.3) break;
      const p: P = [-346.4, -109.5], q: P = [-352.3, -105.4], s: P = [-350.6, -102.7];
      return parted(32.7, 36.8, [
        part([r[0], r[1], r[2], s, q, p], [0, 1, 2, -1, -1, 3], 32.7, 36.8, [[-0.317, 0.115, 32.7697], [0.1876, 0.2923, 32.9015]]),
        part([q, s, r[3], p], [-1, 2, 3, -1], 29.8, 31.9, [[-0.2611, 0.1459, 29.7544]]),
      ]);
    }
    case 341290778: // 7252: a storey under its own gable on the slope to the street
      if (r.length !== 4 || a[0] !== -360.1) break;
      return whole(28.65, 31.45, {
        // The gable runs on behind the dormer to the main ridge: two planes and a steep one that stops them at its back.
        slopes: [[0, -0.52, 28.65], [0, 0.2, 32.75], [0.375, 0, 30.8125], [-0.375, 0, 32.0875], [0, -30, -88.5]], groups: [[0, 1], [2, 3, 4, 1]],
        caps: [{ dormer: true, ring: [[-356.4, -19.3], [-356.4, -22.5], [-360.4, -22.5], [-360.4, -19.3]], plane: [0, 0, 30.7], gable: 0.75 }],
      }, h.adjoining);
  }
  return h;
}
