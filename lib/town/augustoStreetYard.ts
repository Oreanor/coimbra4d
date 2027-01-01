import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { wall } from './melo616.ts';

// Rua Augusto Matos, 2026 (ticket 558): three places dug level into the slope, which the land of the app, in triangles of 14.6 m, goes over (laser of 2024).
// The yard of the block with the galleries lies at 79.6, up to three metres under the street behind a wall; the yard behind the white block at 81.7; the side lane by the corner house at 74.3.
// The drawn land is left out over them, its floor laid lower, with a bank or a wall at each edge up to the land as it is drawn there.
type Spot = readonly [x: number, z: number, land: number];
type Place = { floor: number; finish: string; quads: readonly (readonly [P, P, P, P])[]; banks: readonly (readonly [line: readonly Spot[], wide: number])[]; walls: readonly (readonly [line: readonly Spot[], over: number])[] };
export const GALLERY_YARD: Place = { floor: 79.62, finish: 'asphalt',
  quads: [[[-1308.8, 696.8], [-1296.2, 692.6], [-1290.8, 701.6], [-1305.6, 707.8]], [[-1305.6, 707.8], [-1290.8, 701.6], [-1287.3, 706.8], [-1287.2, 714.5]], [[-1305.6, 707.8], [-1287.2, 714.5], [-1288.5, 720.5], [-1316, 720.5]]],
  banks: [[[[-1308.8, 696.8, 79.5], [-1305.65, 695.75, 79.89], [-1302.5, 694.7, 80.27], [-1299.35, 693.65, 80.66], [-1296.2, 692.6, 80.98]], 1.4], [[[-1288.5, 720.5, 81.83], [-1291.56, 720.5, 81.24], [-1294.61, 720.5, 80.69], [-1297.67, 720.5, 80.47], [-1300.72, 720.5, 80.3], [-1306.83, 720.5, 79.96], [-1309.89, 720.5, 79.65], [-1316, 720.5, 79.75]], 2]],
  walls: [[[[-1296.2, 692.6, 80.98], [-1290.8, 701.6, 81.6], [-1287.3, 706.8, 82.38], [-1287.2, 714.5, 82.4], [-1288.5, 720.5, 81.9]], .35]] };
export const BACK_YARD: Place = { floor: 81.72, finish: 'asphalt',
  quads: [[[-1290, 725], [-1284, 722.5], [-1272, 746], [-1283.5, 747]]],
  banks: [[[[-1290, 725, 81.74], [-1287, 723.75, 82.19], [-1284, 722.5, 82.66]], 1], [[[-1283.5, 747, 84.92], [-1284.31, 744.25, 84.47], [-1285.13, 741.5, 83.98], [-1285.94, 738.75, 83.17], [-1286.75, 736, 82.7], [-1288.38, 730.5, 82.6], [-1289.19, 727.75, 82.17], [-1290, 725, 81.74]], 2.2]],
  walls: [[[[-1272, 746, 86.64], [-1274.88, 746.25, 86.16], [-1277.75, 746.5, 85.47], [-1283.5, 747, 84.92]], .5]] };
export const SIDE_LANE: Place = { floor: 74.3, finish: 'asphalt',
  quads: [[[-1337, 657], [-1319.5, 657], [-1318.4, 661.5], [-1332, 666]]],
  banks: [[[[-1337, 657, 74.06], [-1334, 657, 74.43], [-1331, 657, 74.66], [-1328, 657, 74.9], [-1325, 657, 75.15], [-1322, 657, 75.37], [-1319.5, 657, 75.5]], 1.2], [[[-1319.5, 657, 75.5], [-1318.95, 659.25, 75.65], [-1318.4, 661.5, 75.97]], 3.4], [[[-1332, 666, 75.3], [-1334.5, 661.5, 74.75], [-1337, 657, 74.06]], 1.6], [[[-1329.6, 665.2, 75.6], [-1332, 666, 75.3]], 1]], walls: [] };
const places = [GALLERY_YARD, BACK_YARD, SIDE_LANE];
export const augustoStreetCuts: readonly GroundCut[] = places.flatMap(p => p.quads.map(ring => ({ from: 2026, to: 9999, above: p.floor - .6, ring })));

export function sunken(kit: MeshKit, { floor, finish, quads, banks, walls }: Place, detail: number) {
  const up = v3(0, 1, 0), all = quads.flat(), mid: P = [0, 1].map(k => all.reduce((s, p) => s + p[k], 0) / all.length) as unknown as P;
  kit.material = finish; for (const q of quads) kit.fan(q.map(([x, z]) => v3(x, floor, z)), up);
  kit.material = 'lawn';
  for (const [line, wide] of banks) for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = (mid[0] - a[0]) * (b[1] - a[1]) - (mid[1] - a[1]) * (b[0] - a[0]) > 0 ? 1 : -1, n: P = [(b[1] - a[1]) / l * t, (a[0] - b[0]) / l * t];
    const edge = (s: Spot, d: number, y: number) => v3(s[0] + n[0] * d, y, s[1] + n[1] * d); kit.quad(edge(a, 0, a[2]), edge(b, 0, b[2]), edge(b, wide, floor + .01), edge(a, wide, floor + .01), up);
    kit.quad(edge(a, 0, a[2]), edge(b, 0, b[2]), edge(b, -.6, b[2] - .06), edge(a, -.6, a[2] - .06), up); // a lap under the land round it
  }
  for (const [line, over] of walls) for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; wall({ kit, detail, back: mid }, [a[0], a[1]], [b[0], b[1]], [floor - .5, floor - .5], [a[2] + over, b[2] + over], 'limeSmoke', 'limeSmoke'); }
}
