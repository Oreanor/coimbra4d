import type { Landmark, LandmarkSolid } from './registry.ts';

// The Jeppesen Terminal of Denver airport, metres; +x east, +z south to the plaza and the hotel.
// The block, the drop-off decks along its sides, the office wing to the north and the scalloped
// south edge of the roof follow the tiles' building outline (scripts/landmark-plan.mjs); the masts'
// places and heights, the ridges, valleys and the canopies' beat as published.
export const DENVER = {
  /** 17 pairs of masts 60 feet apart, 150 feet across; the first pair (north) */
  masts: 17, beat: 18.288, z0: -98.5, mast: 22.86,
  /** the masts' tops, those of the two tall pairs, and which these are */
  top: 36.8, tall: 42.9, high: [5, 11],
  /** the roof: over the hall's middle under a ridge and in a valley, at the edge; half its width in a valley and at a ridge */
  sag: 26.5, valley: 21.6, edge: 17.2, narrow: 36.5, wide: 43,
  north: -110.4, south: [195.2, 206.6],
  /** the side blocks: hall wall, front wall, ends, roof */
  hall: 32.5, wall: 62, zn: -93, zs: 185.4, block: 15,
  /** the drop-off decks: outer edge, ends, the top of the two levels */
  deck: 86.4, dn: -80, ds: 174, levels: [5, 10.4], slab: 0.8,
  canopy: { beat: 9.144, low: 13.6, high: 17.4, x0: 64.5, x1: 87.6 },
  office: { x0: -31.6, x1: 34.6, zn: -199, zs: -93, top: 14, head: [-57.5, -206.6, 59, -199] },
} as const;

type P2 = [number, number];
const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const denverMast = (i: number) => DENVER.z0 + i * DENVER.beat;
const mastTop = (i: number) => (DENVER.high as readonly number[]).includes(i) ? DENVER.tall : DENVER.top;
/** Where the roof ends to the south (or north) over a line x: pointed at the masts, drawn in between. */
export const denverEnd = (x: number, south: boolean) => {
  if (!south) return DENVER.north;
  const [a, b] = DENVER.south, d = Math.min(1, Math.abs(Math.abs(x) - DENVER.mast) / DENVER.mast);
  return a + (b - a) * (1 - d) ** 1.6;
};
/** How far out the roof reaches at a place between two masts (0 at a mast, 1 in the valley). */
export const denverReach = (d: number) => DENVER.narrow + (DENVER.wide - DENVER.narrow) * (1 - d) ** 2;

/**
 * The top of the fabric: `i` the mast pair, `d` 0 at it … 1 in the valley (or at the roof's end), `x`
 * across, `reach` the edge there.
 */
export function denverRoof(i: number, d: number, x: number, reach: number) {
  const D = DENVER, a = Math.abs(x), top = mastTop(i);
  // the ridge: hung between the masts, dropping away outside them to the tied-down edge
  const ridge = a <= D.mast ? D.sag + (top - D.sag) * (a / D.mast) ** 2.6 : D.edge + (top - D.edge) * Math.max(0, 1 - (a - D.mast) / (D.wide - D.mast)) ** 1.9;
  const valley = D.valley - (D.valley - D.edge) * Math.min(1, a / reach) ** 2;
  return valley + Math.max(0, ridge - valley) * (1 - d) ** 1.7;
}

export function denverSolids(): LandmarkSolid[] {
  const D = DENVER, O = D.office, out: LandmarkSolid[] = [];
  out.push({ rings: [box(-D.hall, D.zn, D.hall, D.zs)], base: 0, top: 17 });
  out.push({ rings: [box(-O.x1 + 3, O.zn, O.x1, O.zs)], base: 0, top: O.top });
  out.push({ rings: [box(O.head[0], O.head[1], O.head[2], O.head[3])], base: 0, top: 9 });
  for (const s of [-1, 1]) {
    const side = (x0: number, x1: number, z0: number, z1: number) => box(Math.min(s * x0, s * x1), z0, Math.max(s * x0, s * x1), z1);
    out.push({ rings: [side(D.hall, D.wall, D.zn, D.zs)], base: 0, top: D.block });
    for (const y of D.levels) out.push({ rings: [side(D.wall, D.deck, D.dn, D.ds)], base: y - D.slab, top: y });
    // the parapets of the decks, and the posts under them: a car drives between
    for (const y of D.levels) out.push({ rings: [side(D.deck - 0.35, D.deck, D.dn, D.ds)], base: y, top: y + 1 });
    for (const z of denverPosts()) for (const x of [74, D.deck - 1.2]) out.push({ rings: [side(x - 0.5, x + 0.5, z - 0.5, z + 0.5)], base: 0, top: D.levels[1] - D.slab });
    out.push({ rings: [side(D.canopy.x0, D.canopy.x1, D.dn + 2, D.ds - 2)], base: D.canopy.low, top: D.canopy.high });
  }
  out.push({ rings: [box(-D.narrow - 2, D.north, D.narrow + 2, D.south[0])], base: 17, top: D.valley });
  for (let i = 0; i < D.masts; i++) for (const s of [-1, 1]) {
    const z = denverMast(i), top = mastTop(i);
    out.push({ rings: [box(s * D.mast - 5, z - 5, s * D.mast + 5, z + 5)], base: D.valley, top: 27 });
    out.push({ rings: [box(s * D.mast - 2, z - 2, s * D.mast + 2, z + 2)], base: 27, top });
  }
  return out;
}
/** Where the posts under the decks stand along the building. */
export const denverPosts = () => Array.from({ length: 14 }, (_, i) => DENVER.dn + 8 + i * (DENVER.ds - DENVER.dn - 16) / 13);

export const DENVER_ENTRY: Landmark = {
  id: 'denver_airport',
  hub: 'airport',
  name: 'Аэропорт Денвера',
  city: 'Denver',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tile 14/3428/6211 (OSM building 0-22 m): anchor, turn, the block, the decks, the office wing, the roof\'s south edge (landmarks/denverPlan)',
    'Severud, Jeppesen Terminal Roof: masts in pairs 150 ft across and 60 ft along, two pairs taller by 16 ft at the thirds, valley cables over the 210 ft hall, canopies 880 ft long on masts 30 ft apart; IIBEC (Barden): 17 modules, mast tops 106 and 126 ft over the hall\'s floor; the floor\'s height over the ground, the decks and the walls by eye',
  ],
  dimensionsMeters: [175.2, DENVER.tall + 1.6, 413.2],
  anchor: [-104.67383, 39.84978],
  // +x east, +z south to the plaza
  heading: 0,
  bounds: [-88, -3, -207.2, 88, DENVER.tall + 1.6, 207],
  lods: [420, 1500],
  clear: box(-60, -60, 60, 60),
  collider: denverSolids(),
  status: 'review_needed',
  assetRequests: [],
};
