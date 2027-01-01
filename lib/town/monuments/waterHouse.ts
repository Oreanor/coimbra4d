import type { Builder } from '../build.ts';
import { facade, footOf, v3 } from './modernParts.ts';

/**
 * The first inspection house (claraboia) of the old aqueduct of Santa Clara: a square box of rubble under a stone pyramid that stands back
 * behind a flat ledge. Sides, ledge and pyramid are off the laser survey of 2024 (sites/coimbra-timeline/fit/clara-water-house.py), the
 * stone cap off the town's air photograph of 2024. Its walls have not been seen close by, so no door is drawn. Datum: the terrace behind it.
 */
export const WATER_HOUSE = { half: 2.58, ledge: 2.6, cap: 1.72, rise: 3.2 } as const;

export const waterHouse: Builder = (k, _it, ground) => {
  const { half: a, ledge: y, cap: b, rise } = WATER_HOUSE, foot = footOf(ground, [-a, -a, a, a]) - 0.4, up = v3(0, 1, 0), tip = v3(0, y + rise, 0);
  for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) {
    const out = facade(k, nx * a, nz * a, nx, nz), cap = facade(k, nx * b, nz * b, nx, nz);
    k.material = 'wallRough'; out.panel(-a, a, foot, y, 0);
    k.material = 'stoneOld';
    k.quad(out.at(-a, y, 0), out.at(a, y, 0), cap.at(b, y, 0), cap.at(-b, y, 0), up);
    k.tri(cap.at(-b, y, 0), cap.at(b, y, 0), tip, v3(nx * rise, b, nz * rise).normalize());
  }
};

export const WATER_HOUSE_KINDS: Record<string, Builder> = { waterHouse };
