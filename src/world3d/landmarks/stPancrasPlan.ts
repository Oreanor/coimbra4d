import type { Landmark, LandmarkSolid } from './registry.ts';
import { vaultSolids } from './antwerpCentralPlan.ts';

// St Pancras International, metres; z south to Euston Road, x east to King's Cross. The outline of the
// tiles is one station 450 m long: the great shed (73 m between its walls), the hotel across its south
// end with its wing curving to Euston Road, the low west side, and the flat roof of the long platforms.
export const PANCRAS = {
  /** the shed: the vault's middle and half width, from the hotel's back wall to the northern screen */
  shed: { x: 37.3, half: 36.8, spring: 0, rise: 30.5, z0: -113.6, z1: 97.4, step: 8.94, wall: 7, open: 11.4, east: 75.8, west: -9.4, side: 9.5 },
  /** the hotel's main range and its storeys; the ridge */
  hotel: { x0: -3, x1: 76.4, z0: 97.6, z1: 121.6, floors: [0, 6.4, 11.6, 16.4], eaves: 21.4, ridge: 34 },
  /** the wing: its front line (concave) and the line behind, point against point */
  wing: {
    front: [[-3, 120.4], [-28, 115.4], [-43.4, 115.6], [-49.9, 121.9], [-56.2, 132.9], [-55.7, 147.6]],
    back: [[-3, 98], [-28, 98], [-51, 98.4], [-66.5, 104.3], [-76, 135.8], [-75.6, 147.6]],
  },
  porch: [-71.8, 147.6, -58.6, 152.8] as const,
  /** behind the wing: the old booking hall and the newer rooms along Midland Road */
  rooms: { plan: [[-9.4, 98], [-9.4, 35.2], [-29.7, 35], [-45.5, 31.9], [-55, 63.4], [-56.2, 70.3], [-66.5, 104.3]], top: 14.5 },
  /** the low west side over the Thameslink platforms */
  side: { plan: [[-9.4, 34.4], [-25.1, 31.5], [-25.4, -0.2], [-34.4, -0.7], [-28.6, -50.3], [-19.6, -108], [-9.4, -107.6]], top: 8 },
  /** the towers: the clock's to the east, the broad one over the western arch */
  clock: { x: 61.5, z: 116.4, half: 5.6, stage: 44, top: 53, spire: 77, r: 2.75 },
  west: { x: 4, half: 7, z0: 107, z1: 122.2, top: 40, ridge: 55 },
  /** the roof over the long platforms: its corners, its underside at both ends (the tracks climb to the canal), the columns between the tracks (none by z −342 and −248, where Goods Way and a service lane run under the tracks) */
  deck: { z0: -345, z1: -114.6, west: [-11.8, -13.4], east: [97.6, 92.6], under: [15.3, 10.1], thick: 1.1, rows: [-329, -288, -239, -200, -160, -121], columns: [[-10.4, -12], [3.2, 5.9], [16, 18.9], [30.2, 32.1], [45.1, 45.5], [60.5, 60.5], [77.8, 77.8], [94.6, 91.6]] },
} as const;

const S = PANCRAS;
type P = readonly [number, number];
const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const ring = (p: readonly P[]) => p.map(([x, z]): [number, number] => [x, z]);
/** How far along the platforms' roof, 0 at its north end; the underside's height there; a line across it. */
export const deckAt = (z: number) => {
  const D = S.deck, t = (z - D.z0) / (D.z1 - D.z0), mix = ([a, b]: readonly [number, number]) => a + (b - a) * t;
  return { under: mix(D.under), west: mix(D.west), east: mix(D.east), column: (i: number) => mix(D.columns[i]) };
};

export function stPancrasSolids(): LandmarkSolid[] {
  const H = S.hotel, B = S.shed, C = S.clock, W = S.west, D = S.deck, roof = (H.eaves + H.ridge) / 2;
  const out: LandmarkSolid[] = [
    { rings: [box(H.x0, H.z0, H.x1, H.z1)], base: 0, top: H.eaves },
    { rings: [box(H.x0, H.z0 + 6, H.x1, H.z1 - 6)], base: H.eaves, top: roof + 2 },
    { rings: [box(C.x - C.half, C.z - C.half, C.x + C.half, C.z + C.half)], base: 0, top: C.top },
    { rings: [box(C.x - 3, C.z - 3, C.x + 3, C.z + 3)], base: C.top, top: 66 },
    { rings: [box(C.x - 1.2, C.z - 1.2, C.x + 1.2, C.z + 1.2)], base: 66, top: C.spire },
    { rings: [box(W.x - W.half, W.z0, W.x + W.half, W.z1)], base: 0, top: W.top },
    { rings: [box(W.x - W.half / 2, W.z0, W.x + W.half / 2, W.z1)], base: W.top, top: W.ridge - 5 },
    { rings: [ring(S.rooms.plan)], base: 0, top: S.rooms.top },
    { rings: [ring(S.side.plan)], base: 0, top: S.side.top },
    { rings: [box(S.porch[0], S.porch[1], S.porch[2], S.porch[3])], base: 0, top: 8 },
    // the shed's walls, its corner towers, the glass over the way out
    { rings: [box(B.west, B.z0 + 6, B.x - B.half + 1.4, H.z0)], base: 0, top: B.side },
    { rings: [box(B.x + B.half - 1.4, B.z0, B.east, H.z0)], base: 0, top: B.side },
    ...[B.x - B.half, B.x + B.half].map((x) => ({ rings: [box(x - 2.2, B.z0 - 1.6, x + 2.2, B.z0 + 2.8)], base: 0, top: 21 })),
    ...vaultSolids(B.x, B.half, B.spring, B.rise, B.z0, B.z1, 10).filter((s) => s.top > 14),
    ...[[0.9, 19], [0.7, 26]].map(([k, top]) => ({ rings: [box(B.x - B.half * k, B.z0, B.x + B.half * k, B.z0 + 0.7)], base: B.open, top })),
  ];
  const { front, back } = S.wing;
  for (let i = 0; i < front.length - 1; i++) out.push({ rings: [ring([front[i], front[i + 1], back[i + 1], back[i]])], base: 0, top: roof - 1 });
  for (let i = 0; i < D.rows.length - 1; i++) {
    const z0 = i ? D.rows[i] : D.z0, z1 = i === D.rows.length - 2 ? D.z1 : D.rows[i + 1], a = deckAt(z0), b = deckAt(z1);
    out.push({ rings: [[[a.west, z0], [a.east, z0], [b.east, z1], [b.west, z1]]], base: b.under, top: a.under + D.thick });
  }
  for (const z of D.rows) for (let i = 0; i < D.columns.length; i++) { const x = deckAt(z).column(i); out.push({ rings: [box(x - 0.45, z - 0.45, x + 0.45, z + 0.45)], base: 0, top: deckAt(z).under }); }
  return out;
}

export const ST_PANCRAS_ENTRY: Landmark = {
  id: 'st_pancras',
  hub: 'station',
  name: 'Вокзал Сент-Панкрас',
  city: 'London',
  country: 'United Kingdom',
  sourceRefs: [
    'OpenFreeMap tile 14/8186/5446 (OSM building and rails): anchor, turn, the shed, the hotel with its curving wing, the west side, the platforms\' roof (landmarks/stPancrasPlan); shed 210 × 73 m, 30 m high, ribs 8.94 m apart, middle half glazed, clock dial 5.5 m as published (Wikipedia); the towers\' heights and the dressing from memory',
  ],
  dimensionsMeters: [175.6, 85.4, 499.4],
  anchor: [-0.1262, 51.5308],
  // +z to Euston Road, +x to King's Cross
  heading: 26.5 * Math.PI / 180,
  bounds: [-77.6, -3, -345.6, 98, 82.4, 153.8],
  lods: [480, 1500],
  clear: [[-40, -120], [80, -120], [80, 125], [-52, 125], [-55, 154], [-78, 154], [-77, 134], [-57, 60], [-40, 0]],
  collider: stPancrasSolids(),
  status: 'review_needed',
  assetRequests: [],
};
