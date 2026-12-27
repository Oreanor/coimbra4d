import type { Landmark, LandmarkSolid } from './registry.ts';

// St Basil's Cathedral (the Intercession on the Moat), metres; x to the west (the Kremlin), z to
// the north (Red Square), the great tent over the middle. Every wall, tower and dome stands where
// the tiles' building parts have it (OSM, turned into this frame by scripts/landmark-plan.mjs), the
// parts' heights too; 65 m to the great cross.
type Pt = [number, number];

/** A low part round the churches: its plan, eaves, how far its roof climbs, the sides seen from outside, whether it has the gallery's upper floor. */
export type BasilWing = { plan: Pt[]; top: number; rise: number; open: number[]; upper: boolean };
const box = (x0: number, z0: number, x1: number, z1: number): Pt[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Half an octagon standing out of the core towards (dx, dz): the foot of a church on an axis. */
const bay = (x: number, z: number, dx: number, dz: number): Pt[] =>
  ([[-4.1, 4.2], [-4.1, 0.2], [-1.8, -2.2], [1.8, -2.2], [4.1, 0.2], [4.1, 4.2]] as Pt[]).map(([u, v]) => [x + dz * u - dx * v, z - dx * u - dz * v]);

export const BASIL = {
  /** the walls of the inner gallery, seen over the outer one's roofs */
  core: [-12.2, -11.2, 12, 10.8] as [number, number, number, number], coreTop: 12.6,
  /** the basement's top (the floor above it) and the sill of the upper windows */
  floor: 5.6,
  wings: [
    { plan: box(3.4, 10.8, 11.9, 16), top: 9.8, rise: 1.8, open: [2], upper: true },
    { plan: box(-17.4, 10.8, -4.4, 15.6), top: 9.8, rise: 1.8, open: [2, 3], upper: true },
    { plan: box(-17.4, 15.6, -9.5, 20.8), top: 7.6, rise: 1.6, open: [1, 2, 3], upper: false },
    { plan: box(-19.6, 3.7, -13.1, 11.4), top: 9, rise: 1.4, open: [0, 3], upper: false },
    { plan: [[-17.3, 3.8], [-22.4, 3.9], [-24.1, 8], [-23.2, 13.8], [-21.6, 16.4], [-17.3, 16.4]], top: 5.8, rise: 1.4, open: [0, 1, 2, 3, 4], upper: false },
    { plan: box(-13.6, -13.8, -4.2, -4), top: 9.8, rise: 1.8, open: [0, 3], upper: true },
    { plan: box(-8.2, -16.7, -4.1, -13.8), top: 9.8, rise: 1, open: [0, 3], upper: true },
    { plan: box(-13.6, -17.2, -8.2, -13.7), top: 4.2, rise: 0.9, open: [0], upper: false },
    { plan: box(-20.6, -9.4, -13.6, -3.6), top: 5.8, rise: 1.2, open: [2, 3], upper: false },
    { plan: box(-19.4, -17.8, -13.6, -9.3), top: 6.6, rise: 1.2, open: [0, 1], upper: false },
    { plan: box(4.1, -16.5, 11.9, -11.2), top: 9.8, rise: 1.8, open: [0], upper: true },
    { plan: box(11.9, -11.2, 16.7, 10.9), top: 9.8, rise: 1.8, open: [1], upper: true },
    // the feet of the four churches on the axes: north, east, south, west
    { plan: bay(-0.5, 15.1, 0, 1), top: 12.9, rise: 0, open: [0, 1, 2, 3, 4], upper: true },
    { plan: bay(-16.3, -0.3, -1, 0), top: 12.9, rise: 0, open: [0, 1, 2, 3, 4], upper: true },
    { plan: bay(0, -16.2, 0, -1), top: 12.9, rise: 0, open: [0, 1, 2, 3, 4], upper: true },
    { plan: bay(17, -0.2, 1, 0), top: 12.9, rise: 0, open: [0, 1, 2, 3, 4], upper: true },
  ] as BasilWing[],
  /** the churches on the axes: middle, the dome's skin, how much higher it stands than its fellows */
  great: [
    { x: -0.5, z: 13.3, skin: 'cyprian', up: 0 }, { x: -14.3, z: -0.3, skin: 'trinity', up: 0 },
    { x: 0, z: -14.2, skin: 'nicholas', up: 0 }, { x: 14.8, z: -0.2, skin: 'entry', up: 1.4 },
  ],
  greatHalf: 3.95, greatTop: 19.2, greatDrum: 3.05, greatNeck: 27.4, greatDome: 4.55, greatTip: 36.9, greatCross: 43,
  /** the lesser ones on the diagonals */
  small: [
    { x: 8.4, z: 7.3, skin: 'gregory' }, { x: -8.6, z: 7.3, skin: 'patriarchs' },
    { x: -8.6, z: -7.6, skin: 'svirsky' }, { x: 8.4, z: -7.5, skin: 'varlaam' },
  ],
  smallHalf: 3.5, smallDrum: 2.2, smallNeck: 21, smallDome: 2.95, smallTip: 26.9, smallCross: 31.8,
  /** the chapel over St Basil's grave, at the north-east corner */
  grave: { x: -16.4, z: 7.4, drum: 1.75, foot: 9.6, neck: 14.2, dome: 2.65, tip: 18.9, cross: 24.6 },
  /** the middle tower: apothems of its two octagons, the star, the tent */
  mid: { low: 7.75, lowTop: 24.6, high: 6.4, highTop: 29.4, drum: 4.5, star: 40, tent: 4.15, tentTop: 51, lantern: 1.2, neck: 55.2, dome: 1.85, tip: 59.8, top: 65 },
  /** the bell tower: middle, half side, its turn, the tent */
  bells: { x: -22.5, z: -15.5, half: 4.15, turn: -0.22, top: 9.2, oct: 3.55, arches: 14.6, tentTop: 28.6, tip: 31.4, cross: 34 },
  /** the covered stairs at the west: x of the middle, |z| of the open porch below and the landing above */
  stairs: { x: 14.25, half: 2.75, porch: 22, run: 16.6, landing: 13.8 }, porchTop: 5.6, porchTent: 13.6, landingTop: 9.8, landingTent: 16.4,
} as const;

const oct = (x: number, z: number, apothem: number): Pt[] =>
  Array.from({ length: 8 }, (_, k) => [x + Math.cos((k + 0.5) * Math.PI / 4) * apothem * 1.0824, z + Math.sin((k + 0.5) * Math.PI / 4) * apothem * 1.0824]);
/** The bell tower's square, turned. */
export const bellSquare = (h: number): Pt[] => {
  const { x, z, turn } = BASIL.bells, c = Math.cos(turn), s = Math.sin(turn);
  return ([[-h, -h], [h, -h], [h, h], [-h, h]] as Pt[]).map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]);
};

export function stBasilsSolids(): LandmarkSolid[] {
  const B = BASIL, out: LandmarkSolid[] = [], M = B.mid, G = B.grave, L = B.bells, S = B.stairs;
  const add = (ring: Pt[], base: number, top: number) => out.push({ rings: [ring], base, top });
  for (const w of B.wings) add(w.plan, 0, w.top + w.rise / 2);
  add(box(...B.core), 0, B.coreTop);
  for (const t of B.great) {
    add(oct(t.x, t.z, B.greatHalf), 0, B.greatTop + t.up);
    add(oct(t.x, t.z, B.greatDrum + 0.3), B.greatTop + t.up, B.greatNeck + t.up);
    add(oct(t.x, t.z, B.greatDome * 0.95), B.greatNeck + t.up, B.greatNeck + t.up + 4.4);
    add(oct(t.x, t.z, B.greatDome * 0.4), B.greatNeck + t.up + 4.4, B.greatTip + t.up);
  }
  for (const t of B.small) {
    add(oct(t.x, t.z, B.smallHalf), B.coreTop, 14.4);
    add(oct(t.x, t.z, B.smallDrum + 0.2), 14.4, B.smallNeck);
    add(oct(t.x, t.z, B.smallDome * 0.95), B.smallNeck, B.smallNeck + 2.9);
    add(oct(t.x, t.z, B.smallDome * 0.4), B.smallNeck + 2.9, B.smallTip);
  }
  add(oct(G.x, G.z, G.drum), G.foot - 1, G.neck);
  add(oct(G.x, G.z, G.dome * 0.95), G.neck, G.neck + 2.4);
  add(oct(G.x, G.z, 1), G.neck + 2.4, G.tip);
  add(oct(0, 0, M.low), B.coreTop, M.lowTop);
  add(oct(0, 0, M.high), M.lowTop, 33);
  add(oct(0, 0, M.drum + 0.3), 33, M.star + 1);
  add(oct(0, 0, 3.1), M.star + 1, 46);
  add(oct(0, 0, 1.8), 46, M.tip);
  add(bellSquare(L.half), 0, L.top);
  add(oct(L.x, L.z, L.oct), L.top, L.arches + 1);
  add(oct(L.x, L.z, 2.2), L.arches + 1, 22);
  add(oct(L.x, L.z, 1), 22, L.tip);
  for (const s of [-1, 1]) {
    const x0 = S.x - S.half, x1 = S.x + S.half, slab = (z0: number, z1: number) => box(x0, Math.min(s * z0, s * z1), x1, Math.max(s * z0, s * z1));
    // the porch stands on four stout pillars; its floor, the flight and the landing climb behind them
    for (const x of [x0 + 0.6, x1 - 0.6]) for (const z of [S.porch - S.half + 0.6, S.porch + S.half - 0.6]) add(box(x - 0.6, s * z - 0.6, x + 0.6, s * z + 0.6), 0, B.porchTop);
    add(slab(S.porch - S.half, S.porch + S.half), 0, 0.5);
    add(slab(S.porch - S.half, S.porch + S.half), 4.4, 7.4);
    add(box(S.x - 1.5, Math.min(s * S.porch, s * S.porch) - 1.5, S.x + 1.5, s * S.porch + 1.5), 7.4, 10.6);
    add(slab(S.run, S.porch - S.half), 0, 7.4);
    add(slab(10.9, S.run), 0, B.landingTop);
    add(box(S.x - 1.5, s * S.landing - 1.5, S.x + 1.5, s * S.landing + 1.5), B.landingTop, 13.2);
  }
  return out;
}

export const ST_BASILS_ENTRY: Landmark = {
  id: 'st_basils',
  name: 'Собор Василия Блаженного',
  city: 'Moscow',
  country: 'Russia',
  sourceRefs: [
    'OpenFreeMap tile 14/9904/5121 (OSM building parts): anchor, turn, every wing, tower and dome with its place, width and height (landmarks/stBasilsPlan)',
    'State Historical Museum (shm.ru, the architecture of the Intercession Cathedral): the rows of kokoshniks, the star under the tent, the gilt ribs, the green tiles of the porches and the bell tower, the green head over the bells; 65 m to the cross (ru.wikipedia)',
    'The skins of the domes church by church from two written descriptions (expresstorussia.com, cannundrum.blogspot.com: the second has the plan mirrored); the rib and diamond counts, the walls\' dressing and the roofs\' colour by eye',
  ],
  dimensionsMeters: [47.4, BASIL.mid.top, 51.6],
  anchor: [37.623063, 55.752486],
  // +z to Red Square, +x to the Kremlin; the altars look the other way
  heading: 207.4 * Math.PI / 180,
  bounds: [-28.2, -3, -25.8, 20.2, BASIL.mid.top, 25.8],
  lods: [260, 900],
  clear: box(-30, -27, 21, 28),
  collider: stBasilsSolids(),
  status: 'review_needed',
  assetRequests: [],
};
