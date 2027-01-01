import type { Builder } from '../build.ts';
import { claraChurch, claraGate, claraStores } from './claraNovaToday.ts';
import { within, type Part } from './modernParts.ts';

/**
 * Santa Clara-a-Nova is 266 m long and as good as a street of buildings, so each stands in data/monuments.json with an entry and a share
 * of triangles of its own: santaClaraNova (the dormitory and the long range by the cloister), and here the church with the choir and the
 * west ranges, the gate tower with the porch, and the later stores. All are drawn in the frame of CLARA (modernChurches.ts), datum 65.3 m.
 */
export const CLARA_PARTS = {
  claraChurch: { u: -71.8, v: -24.1, nx: 0, nz: 1, size: [88, 99.5, 27] },
  claraGate: { u: -29.3, v: 6.6, nx: 0, nz: 1, size: [27, 36, 23.6] },
  claraStores: { u: 53.2, v: -25.9, nx: 0, nz: 1, size: [139.6, 114.4, 8] },
} as const satisfies Record<string, Part>;

const part = (own: Part, draw: typeof claraChurch): Builder => (kit, _it, land, detail, year = 2026) => within(kit, own, land, (k, ground) => draw(k, ground, detail, year));

export const CLARA_NOVA_KINDS: Record<string, Builder> = {
  claraChurch: part(CLARA_PARTS.claraChurch, claraChurch),
  claraGate: part(CLARA_PARTS.claraGate, claraGate),
  claraStores: part(CLARA_PARTS.claraStores, claraStores),
};
