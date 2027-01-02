import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { GroundCut } from './groundCut.ts';

// Rua Mendes dos Remédios 18, house 1572645769 (№286), 2026. The walk ends at a fence, and behind it the ground drops 11 to 14 m to a narrow yard along the wall
// (laser of 2024, moved onto the outlines: walk 78.3 to 77.0, ledge 66.3, yard 63.65). The land of the app, in triangles of 14.6 m, is one slope from the road to the wall there
// and covered the lowest row of windows: it is left out between the fence and the wall, and the edge of the road is laid again at its height. Tickets 518 and 1383.
// Not seen: what holds the bank and how the yard is paved. The laser has plants all over the bank.
/** East of the fence, and the ends of the wall, metres from the forum. */
const FENCE = -925.5, NORTH = 1046.4, SOUTH = 1070.1;
export const YARD286 = { ledge: 66.3, floor: 63.65, step: 1056.2 } as const;
/** The edge of the road, the kerb and the fence; the height of each from north to south, the first and the last of them on the drawn land. */
const ACROSS = [-930.2, -928.6, FENCE] as const;
const WALK: readonly (readonly [number, number, number, number])[] = [[1042, 78.5, 77.9, 76.2], [NORTH, 78.1, 78.14, 78.3], [1050, 77.97, 78, 78.12], [1054, 77.8, 77.82, 77.93], [1058, 77.6, 77.68, 77.79],
  [1062, 77.43, 77.46, 77.54], [1066, 77.17, 77.22, 77.32], [SOUTH, 76.94, 76.92, 77.05], [1074.5, 76.65, 75.95, 74.45]];
export const mendesCuts: readonly GroundCut[] = [{ from: 2026, to: 9999, above: YARD286.floor - .3, ring: [[FENCE, NORTH], [-921, NORTH], [-921.3, SOUTH], [FENCE, SOUTH]] }];
/** The walk by the fence. */
export const walkAt = (z: number) => { const i = Math.max(1, WALK.findIndex(r => r[0] >= z)), a = WALK[i - 1], b = WALK[i], t = (z - a[0]) / (b[0] - a[0]); return a[3] + (b[3] - a[3]) * t; };

export function mendesYard(kit: MeshKit, detail: number, door: number, sill: number) {
  const at = (x: number, y: number, z: number) => new Vector3(x, y, z), up = at(0, 1, 0), east = at(1, 0, 0), wall = (z: number) => -921.1 - .4 * (z - NORTH) / (SOUTH - NORTH);
  const { ledge, floor, step } = YARD286;
  for (let i = 1; i < WALK.length; i++) { const a = WALK[i - 1], b = WALK[i], low = i > 1 && i < WALK.length - 1;
    kit.material = 'asphalt'; kit.quad(at(ACROSS[0], a[1], a[0]), at(ACROSS[0], b[1], b[0]), at(ACROSS[1], b[2] - .1, b[0]), at(ACROSS[1], a[2] - .1, a[0]), up);
    kit.material = 'paving'; kit.quad(at(ACROSS[1], a[2], a[0]), at(ACROSS[1], b[2], b[0]), at(FENCE, b[3], b[0]), at(FENCE, a[3], a[0]), up);
    kit.material = 'kerb'; kit.quad(at(ACROSS[1], a[2] - .14, a[0]), at(ACROSS[1], b[2] - .14, b[0]), at(ACROSS[1], b[2], b[0]), at(ACROSS[1], a[2], a[0]), at(-1, 0, 0));
    if (!low) { kit.material = 'limeGrey'; kit.quad(at(FENCE, a[3] - 2.4, a[0]), at(FENCE, b[3] - 2.4, b[0]), at(FENCE, b[3], b[0]), at(FENCE, a[3], a[0]), east); } }
  // the bank under the fence: a strip of wall at the top and at the foot, plants between
  for (const [z0, z1, y] of [[NORTH, step, ledge], [step, SOUTH, floor]] as const) {
    const band = (finish: string, x0: number, x1: number, h0: (z: number) => number, h1: (z: number) => number) => { kit.material = finish; kit.quad(at(x0, h0(z0), z0), at(x0, h0(z1), z1), at(x1, h1(z1), z1), at(x1, h1(z0), z0), at(1, .2, 0)); };
    band('limeGrey', FENCE, FENCE, walkAt, z => walkAt(z) - 1); band('hedge', FENCE, -923.5, z => walkAt(z) - 1, () => 68); band('limeGrey', -923.5, -923.3, () => 68, () => y);
    kit.material = 'concrete'; kit.quad(at(-923.3, y, z0), at(-923.3, y, z1), at(wall(z1), y, z1), at(wall(z0), y, z0), up);
  }
  kit.material = 'limeGrey'; kit.quad(at(-923.5, floor, step), at(wall(step), floor, step), at(wall(step), ledge, step), at(-923.5, ledge, step), at(0, 0, 1));
  // what holds the land at both ends, up to the slope that is drawn beyond them
  for (const [z, y, tops, n] of [[NORTH, ledge, [78.3, 73.2], 1], [SOUTH, floor, [77.05, 72.6], -1]] as const) for (const s of [1, -1]) { const e = z + s * n * .1;
    kit.quad(at(FENCE, y, e), at(wall(z), y, e), at(wall(z), tops[1], e), at(FENCE, tops[0], e), at(0, 0, s * n)); kit.quad(at(FENCE, tops[0], z - .1), at(wall(z), tops[1], z - .1), at(wall(z), tops[1], z + .1), at(FENCE, tops[0], z + .1), up); }
  // the fence on its low wall, open at the entrance; the way in on its slab, the roof over it on two posts
  const box = (finish: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => { kit.material = finish; const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as const, out = [at(0, 0, -1), east, at(0, 0, 1), at(-1, 0, 0)];
    c.forEach((p, i) => { const q = c[(i + 1) % 4]; kit.quad(at(p[0], y0, p[1]), at(q[0], y0, q[1]), at(q[0], y1, q[1]), at(p[0], y1, p[1]), out[i]); }); for (const [y, n] of [[y1, up], [y0, at(0, -1, 0)]] as const) kit.quad(at(x0, y, z0), at(x1, y, z0), at(x1, y, z1), at(x0, y, z1), n); };
  const gate = [door - 1.6, door + 1.6] as const;
  for (const [a, b] of [[NORTH, gate[0]], [gate[1], SOUTH]] as const) { const n = Math.ceil((b - a) / 3.2);
    for (let i = 0; i < n; i++) { const z0 = a + (b - a) * i / n, z1 = a + (b - a) * (i + 1) / n, y = walkAt((z0 + z1) / 2); box('limeCream', FENCE - .1, FENCE + .1, y - .5, y + .45, z0, z1); if (detail > 1) continue;
      for (const v of [.6, 1.55]) box('iron', FENCE - .015, FENCE + .015, y + v, y + v + .035, z0, z1);
      const bars = detail ? 3 : Math.round((z1 - z0) / .22); for (let k = 0; k < bars; k++) { const z = z0 + (z1 - z0) * (k + .5) / bars; box('iron', FENCE - .01, FENCE + .01, y + .45, y + 1.85, z - .01, z + .01); } } }
  const inner = wall(door); box('limeGrey', FENCE - .1, inner, sill - .25, sill, gate[0], gate[1]); box('limeCream', FENCE + .1, inner, sill + 2.33, sill + 2.5, gate[0] - .1, gate[1] + .1);
  for (const z of [gate[0], gate[1] - .36]) box('limeCream', FENCE - .2, FENCE + .16, sill - .25, sill + 2.33, z, z + .36);
  if (detail < 2) for (const z of [gate[0] + .05, gate[1] - .09]) { for (const v of [.5, .95]) box('iron', FENCE + .16, inner, sill + v, sill + v + .04, z, z + .04); for (let x = FENCE + 1; x < inner - .3; x += 1) box('iron', x, x + .03, sill, sill + .95, z, z + .03); }
}
