import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { GATE, PROPYLAIA_ENTRY, propylaiaSolids, towerSolids } from './acropolisPlan.ts';
import { PARTHENON, PARTHENON_ENTRY, box, outerColumns, parthenonGround, post } from './parthenonPlan.ts';

// The Parthenon when it was finished in 432 BC, and as the mosque it was before the explosion of 1687, in today's frame
// on today's rock.

type Ring = [number, number][];

/** The top of the rock: the sheds, the old museum and the bared foundations of today are gone from it in the past. */
const ROCK: Ring = [[-100, -72], [-83, -90], [-14, -97], [71, -64], [128, -23], [141, 30], [130, 58], [43, 53], [-35, 34], [-100, 4], [-115, -28]];

/** The naos inside: its walls' inner faces, the two storeys of columns, the statue's base. */
export const NAOS = { x0: -7.9, x1: 22.1, half: 9.55, rowZ: 5.35, rowX: -3.3, columns: [-3.3, -0.5, 2.3, 5.1, 7.9, 10.7, 13.5, 16.3, 19.1], r: 0.55, mid: 8.7, top: 14.2, statue: { x: 1.6, hx: 2.05, hz: 4.02, y: 1.2, top: 11.3 } } as const;
/** The great roof of 432 BC: its eaves and its ridge; how high its acroteria stand. */
export const ROOF = { eaves: 15.34, ridge: 19.5, top: 22.4 } as const;

/** The mosque: the later roof over the inner building alone, the apse in the east porch, the minaret in the west one. */
export const MOSQUE = {
  walls: 14.6, ridge: 19, windows: [-3.5, 5, 13.5],
  apse: { x: 25.6, r: 4.6, top: 9.4 },
  minaret: { x: -26.5, z: 8.7, half: 1.6, foot: 16.6, r: 1.15, balcony: 25.6, cap: 28.4, top: 32 },
  screen: 5.2,
} as const;

/** The bronze Athena in the open between the gate and the temple: half the base's side, its height, the height in all. */
export const BRONZE = { half: 2.75, base: 1.6, top: 9 } as const;

const lifted = () => {
  const out: LandmarkSolid[] = [];
  return { out, add: (ring: Ring, base: number, top: number, hole?: Ring) => { out.push({ rings: hole ? [ring, hole] : [ring], base, top, lift: PARTHENON.level }); } };
};

/** The columns, the beams all round and the inner building's walls, which both looks have whole. */
function whole(add: ReturnType<typeof lifted>['add']) {
  const { beam: b, inner: n, column: c, door: d } = PARTHENON, wi = n.wall - n.thick;
  parthenonGround(add);
  for (const o of outerColumns()) add(post(o.x, o.z, c.r), c.y0, c.y1);
  for (const z of n.z) add(post(-n.columnX, z, n.r), n.y, n.y1);
  add(box(-b.hx, -b.hz, b.hx, b.hz), b.y.foot, b.y.top, box(-b.hx + b.thick, -b.hz + b.thick, b.hx - b.thick, b.hz - b.thick));
  for (const s of [-1, 1]) {
    add(s < 0 ? box(-25.6, -n.wall, 25.6, -wi) : box(-25.6, wi, 25.6, n.wall), n.y, 14.6);
    add(s < 0 ? box(d.x0, -wi, d.x1, -d.half) : box(d.x0, d.half, d.x1, wi), n.y, 14.6);
  }
  add(box(d.x0, -d.half, d.x1, d.half), d.top, 14.6);
}

export function parthenon432Solids(): LandmarkSolid[] {
  const { out, add } = lifted(), { inner: n, beam: b, door: d } = PARTHENON, S = NAOS.statue;
  whole(add);
  for (const z of n.z) add(post(n.columnX, z, n.r), n.y, n.y1);
  for (const s of [-1, 1]) add(s < 0 ? box(NAOS.x1, -9.55, 24.3, -d.half) : box(NAOS.x1, d.half, 24.3, 9.55), n.y, 14.6);
  add(box(NAOS.x1, -d.half, 24.3, d.half), d.top, 14.6);
  // the west room's door is shut; the wall between it and the naos
  add(box(-23.4, -d.half, -22.8, d.half), n.y, d.top); add(box(-9, -9.55, NAOS.x0, 9.55), n.y, 14.6);
  for (const s of [-1, 1]) add(box(NAOS.rowX - 0.6, s * NAOS.rowZ - 0.6, 19.7, s * NAOS.rowZ + 0.6), n.y, 14.2);
  add(box(S.x - S.hx, -S.hz, S.x + S.hx, S.hz), n.y, n.y + S.y); add(box(S.x - 1.4, -1.4, S.x + 1.4, 1.4), n.y, n.y + S.top);
  // the roof, in steps up to the ridge
  for (let i = 0; i < 5; i++) add(box(-b.hx - 0.7, -16.03 * (1 - i / 5), b.hx + 0.7, 16.03 * (1 - i / 5)), ROOF.eaves + (i ? (ROOF.ridge - ROOF.eaves) * i / 5 : 0), ROOF.eaves + (ROOF.ridge - ROOF.eaves) * (i + 1) / 5);
  return out;
}

export function parthenon1650Solids(): LandmarkSolid[] {
  const { out, add } = lifted(), { inner: n, beam: b } = PARTHENON, M = MOSQUE, m = M.minaret;
  whole(add);
  for (const x of [-b.hx, b.hx - 1.6]) { add(box(x, -5, x + 1.6, 5), b.y.top, b.y.top + 3.2); add(box(x, -11, x + 1.6, -5), b.y.top, b.y.top + 1.5); add(box(x, 5, x + 1.6, 11), b.y.top, b.y.top + 1.5); }
  // the west porch walled up between its columns but for a door; the apse and the walls beside it in the east one
  for (const s of [-1, 1]) {
    add(s < 0 ? box(-29.1, -10.05, -28.3, -2.07) : box(-29.1, 2.07, -28.3, 10.05), n.y, n.y + M.screen);
    add(s < 0 ? box(28.2, -10.72, 29.2, -4) : box(28.2, 4, 29.2, 10.72), n.y, n.y1);
  }
  add(box(M.apse.x - 0.4, -M.apse.r, M.apse.x + 3.4, M.apse.r), n.y, M.apse.top);
  add(box(NAOS.x1, -9.55, 24.3, 9.55), n.y, 14.6);
  for (let i = 0; i < 5; i++) add(box(-29.5, -10.9 * (1 - i / 5), 29.5, 10.9 * (1 - i / 5)), M.walls + (M.ridge - M.walls) * i / 5, M.walls + (M.ridge - M.walls) * (i + 1) / 5);
  add(box(m.x - m.half, m.z - m.half, m.x + m.half, m.z + m.half), n.y, m.foot); add(post(m.x, m.z, m.r), m.foot, m.top - 2);
  return out;
}

const base = { city: 'Athens', country: 'Greece', anchor: PARTHENON_ENTRY.anchor, heading: PARTHENON_ENTRY.heading, lods: [260, 1100] as [number, number], clear: ROCK, status: 'review_needed' as const, assetRequests: [] };

export const PARTHENON_432: Landmark = {
  ...base, id: 'parthenon@-432', name: 'Парфенон',
  sourceRefs: [
    'Eight by seventeen columns, two porches of six, the naos with two storeys of columns round three sides, marble roof tiles with palmettes at the eaves, acroteria on the gables, all sizes: de.wikipedia.org/wiki/Parthenon; Acropolis Restoration Service leaflet',
    'The statue of Athena Parthenos about 11.5 m high on a base of 4.09 x 8.04 m, gold and ivory: de.wikipedia.org/wiki/Parthenon; the windows beside the east door: en.wikipedia.org/wiki/Parthenon',
    'Guesses: the colours (blue triglyphs and red metope grounds are the usual reconstruction, their shades are not known), the figures as plain masses, the shape of the acroteria, where exactly the statue stood',
  ],
  // the temple of Nike, Agrippa's pedestal and the houses behind the gate came later
  clearRings: [box(-150, -40.5, -144, -34.5), box(-147, -68, -142, -62.5), box(-114, -82, -105, -73)],
  dimensionsMeters: [85.4, 34, 37.1], bounds: [-47.6, -11.5, -18.5, 37.8, 22.5, 18.6], collider: parthenon432Solids(),
};

export const PARTHENON_1650: Landmark = {
  ...base, id: 'parthenon@1650', name: 'Парфенон',
  sourceRefs: [
    'The roof laid again over the inner building only, steeper, in clay tiles, the colonnade open to the sky: en.wikipedia.org/wiki/Parthenon, en.wikipedia.org/wiki/Theotokos_Atheniotissa',
    'The apse in the east porch, the wall with one door between the west porch\'s columns, windows cut through the frieze: en.wikipedia.org/wiki/Theotokos_Atheniotissa; the stair in the west porch, later the minaret, at the south-west corner: Acropolis Restoration Service leaflet, en.wikipedia.org/wiki/Parthenon_mosque (which notes a doubt about the corner)',
    'Guesses: how high the minaret stood and its shape, the height of the later roof, the size and number of the windows, the missing middle of the east gable (as Carrey drew the figures in 1674). The houses of the garrison are left out: no plan with their outlines was found',
  ],
  dimensionsMeters: [85.4, 43.5, 37.1], bounds: [-47.6, -11.5, -18.5, 37.8, 32, 18.6], collider: parthenon1650Solids(),
};

const piece = { part: 'parthenon', city: 'Athens', country: 'Greece', status: 'review_needed' as const, assetRequests: [] };

/** The gate in its first year, never quite finished: both fronts with their gables, the wings roofed. */
export const PROPYLAIA_432: Landmark = {
  ...piece, id: 'parthenon@-432-propylaia', name: 'Пропилеи',
  sourceRefs: [...PROPYLAIA_ENTRY.sourceRefs.slice(0, 3), 'Guesses: the gables\' rise, the wings\' hipped roofs, the colours'],
  dimensionsMeters: [32.9, 26.2, 48.3], anchor: PROPYLAIA_ENTRY.anchor, heading: PROPYLAIA_ENTRY.heading,
  bounds: [-19.8, -9, -27.2, 13.1, 17.2, 21.1], lods: [200, 900], clear: PROPYLAIA_ENTRY.clear, collider: propylaiaSolids(true),
};

export const BRONZE_432: Landmark = {
  ...piece, id: 'parthenon@-432-athena', name: 'Афина Промахос',
  sourceRefs: [
    'The bronze Athena by Phidias, set up about 456 BC between the gate and the Parthenon, 7 to 9 m high: en.wikipedia.org/wiki/Athena_Promachos',
    'Guesses: the exact spot (about 40 m behind the gate, as the base found there is described) and her pose',
  ],
  dimensionsMeters: [5.6, 11, 5.6], anchor: [23.72566, 37.971865], heading: PROPYLAIA_ENTRY.heading,
  bounds: [-2.8, -2, -2.8, 2.8, 9, 2.8], lods: [120, 600],
  clear: box(-3, -3, 3, 3), collider: [{ rings: [box(-BRONZE.half, -BRONZE.half, BRONZE.half, BRONZE.half)], base: -2, top: BRONZE.base }, { rings: [box(-0.8, -0.8, 0.8, 0.8)], base: BRONZE.base, top: BRONZE.top - 0.6 }],
};

/** The dukes' tower on the south wing of the gate; the gate itself is left as the ruin of today. */
export const TOWER_1650: Landmark = {
  ...piece, id: 'parthenon@1650-tower', name: 'Франкская башня',
  sourceRefs: [
    '26 m high, 8.7 x 7.8 m, by the south wing of the Propylaia, stood from the 14th or 15th century until 1874: en.wikipedia.org/wiki/Frankish_Tower_(Acropolis_of_Athens)',
    'Guesses: the slits, the battlements, its exact place on the wing',
  ],
  dimensionsMeters: [9, 35, 8.1], anchor: PROPYLAIA_ENTRY.anchor, heading: PROPYLAIA_ENTRY.heading,
  bounds: [-15.1, GATE.foot, 14.8, -6, 26, 22.9], lods: [200, 1100], clear: box(-14.9, 15, -6.2, 22.7), collider: towerSolids(),
};

/** The Erechtheion and the temple of Nike were built after 432 BC; about 1650 both still stood, and the gate. */
export const PARTHENON_PAST: PastLook[] = [
  { of: 'parthenon', year: -432, shows: [PARTHENON_432, PROPYLAIA_432, BRONZE_432] },
  { of: 'parthenon', year: 1650, about: true, shows: [PARTHENON_1650, TOWER_1650], keeps: ['propylaia', 'erechtheion', 'athena_nike'] },
];
