import type { MeshKit } from '../build.ts';
import type { Cut } from './cruzAccess.ts';
import { DOWN, facade, v3 } from './medievalKit.ts';
import { flat, type Box } from './medievalParts.ts';

// The cathedral owns the stairs. The adjoining volumes own the reveals of the cuts.
export const waxOpening = {
  cuts: [
    [11.17, -11.6, 13.03, -5.36, 9.74],
    [9.24, -7.21, 11.21, -5.37, 10.64],
  ] as Cut[],
  sill: 4.76,
};

export function lineWaxPassage(kit: MeshKit, [west, north, east]: Box, low: number, high: number) {
  const {
    cuts: [[left, , right, end], [, turn, , back]],
    sill,
  } = waxOpening;
  const roof = (x: number) => high + ((low - high) * (x - west)) / (east - west);
  function wall(x: number, z: number, u: number, v: number, nx: number, nz: number) {
    kit.quad(v3(x, sill, z), v3(u, sill, v), v3(u, roof(u), v), v3(x, roof(x), z), v3(nx, 0, nz));
  }
  kit.material = 'stone';
  flat(kit, [left, north, right, end], sill);
  flat(kit, [west, turn, left, back], sill);
  kit.material = 'plaster';
  wall(left, north, left, turn, 1, 0);
  wall(right, north, right, end, -1, 0);
  wall(left, end, right, end, 0, -1);
  wall(west, back, left, back, 0, -1);
  wall(west, turn, left, turn, 0, 1);
}

export const towerEntry = {
  cut: [-7.3, -7.92, -5.85, -5.7, 13.17] as Cut,
  sill: 10.37,
  line(kit: MeshKit, outer: number) {
    const {
      cut: [, north, , south, ceiling],
      sill,
    } = this;
    // Leave the north leg open for the flight to the bells.
    const turn = -5.64,
      end = -3.96;
    kit.material = 'stoneOld';
    facade(kit, end, 0, -1, 0).panel(-9.6, south, sill, ceiling, 0);
    facade(kit, 0, south, 0, -1).panel(-end, -outer, sill, ceiling, 0);
    facade(kit, 0, north, 0, 1).panel(outer, turn, sill, ceiling, 0);
    flat(kit, [outer, north, end, south], sill);
    flat(kit, [outer, north, end, south], ceiling, DOWN);
  },
};
