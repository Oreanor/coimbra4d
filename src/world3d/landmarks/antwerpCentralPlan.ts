import type { Landmark, LandmarkSolid } from './registry.ts';

// Antwerp Central, metres; z north to the Koningin Astridplein's side, the train shed running back to −z.
// The outline (head building, the two round towers, the dome's block, the shed) from the tiles
// (scripts/landmark-plan.mjs). Rails lie 2–3.5 m over the anchor's ground and the square 2–3 m under it.
export const ANTWERP = {
  /** the head building's wings; the taller nave down its middle; the front standing out between the towers */
  x0: -37.4, x1: 39, z0: -29.4, z1: 28, wing: 19, foot: -6,
  nave: { x0: -14.3, x1: 14.3, eaves: 25, ridge: 31, front: 33 },
  /** the round towers of the front: x, z, radius, wall, cap */
  towers: { x: [-17.2, 17.2], z: 31.2, r: 4.6, wall: 29, bells: 36, top: 45 },
  /** the block under the dome, its corner turrets, the drum, the dome's apothem, the lantern */
  dome: { x: 0, z: 5.8, hx: 14.3, hz: 12.8, block: 35, r: 12.6, spring: 38, crown: 60, lantern: 3, lanternTop: 66, top: 73 },
  /** the side doors between two small pylons (z of the middle, half width) */
  door: { z: 1.4, half: 7.4, pylon: 2 },
  shed: { x: 1, half: 34.4, z0: -215, z1: -29.8, wall: 1.5, spring: 8, crown: 46, open: 13, step: 9.26 },
} as const;

const A = ANTWERP;
const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const oct = (x: number, z: number, r: number): [number, number][] =>
  Array.from({ length: 8 }, (_, k) => [x + Math.cos((k + 0.5) * Math.PI / 4) * r, z + Math.sin((k + 0.5) * Math.PI / 4) * r] as [number, number]);

/** The solids of a vault along z: `n` slabs across, each as thick as its slope, resting on nothing. */
export function vaultSolids(x: number, half: number, spring: number, rise: number, z0: number, z1: number, n = 8): LandmarkSolid[] {
  const at = (u: number) => spring + rise * Math.sqrt(Math.max(0, 1 - (u / half) ** 2));
  return Array.from({ length: n }, (_, i) => {
    const a = Math.cos(Math.PI * (1 - i / n)) * half, b = Math.cos(Math.PI * (1 - (i + 1) / n)) * half, ya = at(a), yb = at(b);
    return { rings: [box(x + a, z0, x + b, z1)], base: Math.min(ya, yb) - 0.6, top: Math.max(ya, yb, at((a + b) / 2)) };
  });
}

export function antwerpSolids(): LandmarkSolid[] {
  const N = A.nave, T = A.towers, D = A.dome, S = A.shed, out: LandmarkSolid[] = [
    { rings: [box(A.x0, A.z0, A.x1, A.z1)], base: A.foot, top: A.wing },
    { rings: [box(N.x0, A.z1, N.x1, N.front)], base: A.foot, top: N.eaves },
    { rings: [box(N.x0, A.z0, N.x1, A.z1)], base: A.wing, top: (N.eaves + N.ridge) / 2 },
    { rings: [box(D.x - D.hx, D.z - D.hz, D.x + D.hx, D.z + D.hz)], base: N.eaves, top: D.block },
    { rings: [oct(D.x, D.z, D.r)], base: D.block, top: 48 },
    { rings: [oct(D.x, D.z, D.r * 0.66)], base: 48, top: D.crown - 2 },
    { rings: [oct(D.x, D.z, D.lantern)], base: D.crown - 2, top: D.lanternTop + 1 },
    // the steps before the doors
    { rings: [box(N.x0 + 2, N.front, N.x1 - 2, N.front + 2.4)], base: A.foot, top: -0.9 },
  ];
  for (const x of T.x) out.push({ rings: [oct(x, T.z, T.r)], base: A.foot, top: T.bells });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push({ rings: [oct(D.x + sx * (D.hx - 0.6), D.z + sz * (D.hz - 0.6), 2)], base: A.wing, top: 42 });
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const x = s < 0 ? A.x0 : A.x1, z = A.door.z + e * A.door.half;
    if (e > 0) out.push({ rings: [box(s < 0 ? A.x0 : N.x1, A.door.z - A.door.half, s < 0 ? N.x0 : A.x1, z)], base: A.wing, top: 25 });
    out.push({ rings: [box(x - (s < 0 ? 1.9 : 0), z - 1.9, x + (s < 0 ? 0 : 1.9), z + 1.9)], base: A.foot, top: 24 });
  }
  // the shed: its side walls and end piers, the vault overhead, the glass of its far end
  for (const s of [-1, 1]) {
    const x = S.x + s * (S.half + S.wall / 2 - 0.2);
    out.push({ rings: [box(x - S.wall / 2, S.z0, x + S.wall / 2, S.z1)], base: A.foot, top: S.spring + 1 });
    out.push({ rings: [box(x - 1.9, S.z0 - 1.6, x + 1.9, S.z0 + 2.2)], base: A.foot, top: 22 });
  }
  out.push(...vaultSolids(S.x, S.half, S.spring, S.crown - S.spring, S.z0, S.z1));
  for (const [k, h] of [[0.96, 20], [0.8, 30], [0.55, 40]]) out.push({ rings: [box(S.x - S.half * k, S.z0, S.x + S.half * k, S.z0 + 0.8)], base: S.open, top: h });
  return out;
}

export const ANTWERP_CENTRAL_ENTRY: Landmark = {
  id: 'antwerp_central',
  hub: 'station',
  name: 'Центральный вокзал Антверпена',
  city: 'Antwerp',
  country: 'Belgium',
  sourceRefs: [
    'OpenFreeMap tile 14/8393/5469 (OSM building parts and rails): anchor, turn, the head building, its towers, the dome\'s block and lantern, the shed (landmarks/antwerpCentralPlan); shed 185 × 66 m, 43–44 m high as published (Wikipedia); 75 m to the lantern from the tiles; the dome\'s section and the dressing from memory',
  ],
  dimensionsMeters: [81.9, 81, 253.7],
  anchor: [4.42116, 51.21717],
  // +z to the north (the Keyserlei and the Astridplein), +x to the west
  heading: 177 * Math.PI / 180,
  bounds: [-40.1, A.foot, -217, 41.8, 75, 36.7],
  lods: [420, 1400],
  // with the canopies at the doors, and past the shed the platform roofs the map would draw as blocks on the tracks
  clear: box(-42, -217, 42, 40),
  clearRings: [box(-9, -272, -6, -269), box(10, -293, 13, -290)],
  collider: antwerpSolids(),
  status: 'review_needed',
  assetRequests: [],
};
