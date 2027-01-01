import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Detail } from '../build.ts';
import type { P } from '../city.ts';
import { v3, type MeshKit } from './modernParts.ts';

/** The tall lamp of the bridge of 1954 and of the square before it: a tapering post on a cone, and on it a funnel of milky panes between ribs under a wide flat lid. `high`: to the top of the lid, `wide`: the lid from its middle, m; `round`: how many sides it is turned with. */
export function tallLamp(kit: MeshKit, [x, z]: P, y: number, detail: Detail, high: number, wide = 0.8, round = 12) {
  const n = detail ? 5 : round, rim = y + high - 0.13, neck = rim - 1.07;
  kit.material = 'white';
  turned(kit, x, z, detail ? [[0.16, y - 0.1], [0.08, neck]] : [[0.24, y - 0.1], [0.23, y + 0.06], [0.15, y + 0.5], [0.125, y + 0.56], [0.082, neck - 0.12], [0.14, neck - 0.06], [0.15, neck + 0.02]], n);
  kit.material = 'limeSmoke'; turned(kit, x, z, [[0.14, neck], [0.42, rim]], n);
  kit.material = 'white'; turned(kit, x, z, detail ? [[0.45, rim], [wide, rim + 0.06], [0, rim + 0.13]] : [[0.44, rim], [wide - 0.02, rim + 0.03], [wide, rim + 0.07], [0.3, rim + 0.11], [0, rim + 0.13]], n);
  if (detail) return;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, [c, s] = [Math.cos(a), Math.sin(a)], at = (r: number, h: number, e: number) => v3(x + c * r - s * e, h, z + s * r + c * e); kit.quad(at(0.155, neck, -0.018), at(0.155, neck, 0.018), at(0.435, rim, 0.018), at(0.435, rim, -0.018), v3(c, -0.3, s)); }
}
/** Today's, in the same places: a dark post in a round block of stone, its arm bent in over the roadway (street panoramas of 2026). `to`: the way the arm reaches, or both ways. */
export function steelLamp(kit: MeshKit, [x, z]: P, y: number, detail: Detail, to: readonly P[]) {
  const n = detail ? 4 : 8, top = y + 10;
  kit.material = 'concrete'; if (!detail) turned(kit, x, z, [[0.47, y - 0.1], [0.47, y + 0.22], [0.1, y + 0.26]], 8);
  kit.material = 'iron'; turned(kit, x, z, [[0.1, y], [0.07, top - 0.3], [0, top - 0.28]], n);
  for (const [dx, dz] of to) {
    const on = (d: number, h: number) => v3(x + dx * d, h, z + dz * d), up = v3(0, 1, 0);
    kit.material = 'iron'; if (!detail) kit.beam(on(0, top - 0.7), on(0.5, top - 0.15), 0.06, 0.06, up); kit.beam(on(detail ? 0 : 0.5, top - 0.15), on(1.5, top), 0.06, 0.06, up);
    kit.beam(on(1.4, top), on(2, top + 0.06), 0.22, 0.09, up); kit.material = 'limeSmoke'; if (!detail) kit.beam(on(1.5, top - 0.055), on(1.95, top - 0.01), 0.16, 0.02, up);
  }
}
