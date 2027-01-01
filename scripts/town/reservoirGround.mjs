// The ground before the wall of the reservoir in the wood of the Botanical Garden, built in 1889. The points of the relief lie 7.3 m apart and run on
// from the terrace to the way below it, so that the wall of 3.4 m stood half in the slope. Points under the terrace's south half and on the way go down
// to just under the way (laser survey of 2024, DGT), the others under the terrace to 1 m below it: until about 1965 its vaults were bare. The terrace and the
// bank behind it are drawn by the building itself (lib/town/monuments/botanicReservoir.ts, ticket 1130,
// sites/coimbra-timeline/dossiers/botanic-reservoir.md), and the relief is left out over them (reservoirCuts there): the points here count for what lies round it.
// The way runs on level past both ends of the wall. Only lower, never higher.
import { RESERVOIR, wayAt } from '../../lib/town/monuments/botanicReservoir.ts';

/** west, north, east, south, metres from the city origin */
export const RESERVOIR_BOX = [10, 283, 86, 332];
const a = RESERVOIR.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
export function reservoirGround(x, z, h) {
  const dx = x - RESERVOIR.at[0], dz = z - RESERVOIR.at[1], u = dx * oz - dz * ox, v = dx * ox + dz * oz;
  if (Math.abs(u) > RESERVOIR.half && Math.abs(u) < 32 && v > 0 && v < 4.5) return Math.min(h, RESERVOIR.floor + wayAt(u) - 0.3);
  if (Math.abs(u) > RESERVOIR.half || v > 4.5 || v < -RESERVOIR.deep - 2) return h;
  return Math.min(h, RESERVOIR.floor + (v > -9 ? wayAt(u) - 0.3 : -1));
}
