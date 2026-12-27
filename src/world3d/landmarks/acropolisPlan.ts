import type { Landmark, LandmarkSolid } from './registry.ts';
import { box, post } from './parthenonPlan.ts';

// The other monuments of the Acropolis, pieces of the Parthenon's landmark: the Propylaia, the Erechtheion and the
// temple of Athena Nike, each in its own frame, +x to the east, +z to the south. The rock slopes under all three, so
// each stands level on deep foundations: `level` is its own y = 0 over the ground at its anchor.

type Ring = [number, number][];

/** The gate: a hall open to the west, a wall with five doors, a porch to the east 1.75 m higher; two wings before it. */
export const GATE = {
  level: -0.6,
  /** the axis of the way through and its half width: the rock itself climbs there, a car can drive through */
  z: 1.1, way: 1.95, foot: -9,
  half: 10.25, wall: 1.35,
  /** column axes from the middle of the way */
  columns: [2.72, 6.35, 9.62], r: 0.78,
  west: { x: -10.7, edge: -11.75, floor: 1.2, y1: 10, beam: { foot: 10, frieze: 11.15, geison: 12.3, top: 12.8 } },
  east: { x: 11.7, edge: 12.75, floor: 2.95, y1: 11.48, beam: { foot: 11.48, frieze: 12.63, geison: 13.78, top: 14.28 } },
  doors: { x0: 3, x1: 4.3, list: [{ z: 0, half: 2.05, top: 10.3 }, { z: 4.55, half: 1.46, top: 8.35 }, { z: 7.75, half: 0.75, top: 6.4 }], top: 11.6 },
  ionic: { x: [-7, -3.1, 0.6], z: 2.7, r: 0.5, y1: 11.5 },
  north: { x0: -19, z0: -26.4, x1: -6.6, z1: -11.1, wall: 0.9, cross: -16.3, columns: [-15.9, -12.8, -9.7], front: -11.75, r: 0.53, y1: 7.05, top: 8.95 },
  south: { x0: -16.1, z0: 13.45, x1: -6.1, z1: 20.3, wall: 0.9, columns: [-14.3, -11.4, -8.5], front: 14.1, r: 0.53, y1: 7.05, top: 8.95 },
} as const;

/** The house of Erechtheus: the east front and the south wall on the upper ground, the north porch 3 m lower. */
export const ERECHTHEION = {
  level: 0.8, foot: -9,
  body: { x0: -9.3, x1: 11.4, z0: -5, z1: 6.6, wall: 0.75, floor: 0.9, y1: 7.5, top: 9.15 },
  east: { x: 13.3, edge: 14.1, z: [-4.55, -2.43, -0.32, 1.8, 3.92, 6.03], r: 0.36 },
  west: { ledge: 1.3, half: 2.1 },
  north: { x0: -12.6, x1: -1, z0: -12.2, floor: -2.6, y1: 5.05, top: 6.7, ridge: 8.2, columns: [-11.8, -8.55, -5.2, -1.85], z: -11.4, side: -8.2, r: 0.41 },
  maids: { x0: -9.3, x1: -3.2, z1: 10.9, wall: 2.4, y1: 4.75, top: 5.95, x: [-8.55, -7, -5.45, -3.9], z: 10.35, side: 8.4 },
} as const;

/** The small temple on its bastion. */
export const NIKE = {
  level: 0.7, foot: -9,
  bastion: { x0: -5.4, x1: 4.9, z0: -4.2, z1: 3.9 },
  steps: { x: 0.25, z: 0.05, hx: 4.13, hz: 2.7, top: 0.8 },
  columnX: 3.7, z: [-2.26, -0.75, 0.75, 2.26], r: 0.26, y1: 4.86, top: 5.95, ridge: 6.9, cella: { hx: 2.1, hz: 2.45 },
} as const;

/** Bared foundations that the map draws as houses: low walls lying on the slope, [from x, z, to x, z] in the frame they belong to; `rise`: the ground under them over the anchor's. */
export const FOOTINGS = {
  /** the old temple of Athena, south of the Erechtheion */
  temple: {
    lines: [[-29, 14.3, 5, 12], [5.4, 12, 6, 24.5], [6, 24.7, -27.8, 26.6], [-28, 26.6, -29, 14.3], [-21, 15.6, -20.4, 24.4], [-16.9, 15.6, 1.7, 14.4], [2, 14.4, 2.6, 23.4], [2.4, 23.5, -16.4, 24.4], [-10.2, 15.2, -9.7, 24], [-9.9, 17.6, 2, 16.8]],
    rise: (x: number, z: number) => 1.6 + (x < 0 ? 0.083 : 0.045) * x + 0.075 * (z - 15),
  },
  /** the buildings behind the gate's north wing */
  court: {
    lines: [[-5.2, -16.4, 8.2, -16.2], [-5.3, -16.4, -5.4, -26], [-5.4, -26.2, 6.6, -26.6], [6.8, -26.6, 8.4, -16.4], [12.4, -28.5, 21.4, -18], [12.2, -28.7, 12, -34], [19, -35.2, 21.6, -18.2]],
    rise: (x: number, z: number) => 0.7 + 0.19 * x + 0.075 * (z + 10),
  },
} as const;

/** The tower the Frankish dukes built on the south wing of the gate; it stood until 1874. */
export const TOWER = { x0: -14.9, x1: -6.2, z0: 14.95, z1: 22.75, top: 26 } as const;

const lifted = (lift: number) => {
  const out: LandmarkSolid[] = [];
  return { out, add: (ring: Ring, base: number, top: number, hole?: Ring) => { out.push({ rings: hole ? [ring, hole] : [ring], base, top, lift }); } };
};

/** The first `count` of the low walls as solids, each on its own ground. */
function footings(out: LandmarkSolid[], f: { lines: readonly (readonly [number, number, number, number])[]; rise: (x: number, z: number) => number }, count: number) {
  for (const [x0, z0, x1, z1] of f.lines.slice(0, count)) {
    const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * 0.45, nz = (x1 - x0) / l * 0.45;
    out.push({ rings: [[[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]]], base: -1.5, top: 0.55, lift: f.rise((x0 + x1) / 2, (z0 + z1) / 2) });
  }
}

export function propylaiaSolids(old = false): LandmarkSolid[] {
  const G = GATE, { out, add } = lifted(G.level), c = G.z, { west: w, east: e, doors: d, north: n, south: s } = G;
  for (const k of [-1, 1]) {
    const band = (x0: number, x1: number, a: number, b: number): Ring => box(x0, Math.min(c + k * a, c + k * b), x1, Math.max(c + k * a, c + k * b));
    // the two halves of the floor either side of the way
    add(band(w.edge - 0.7, d.x0, G.way, G.half + 0.3), G.foot, w.floor); add(band(1.9, e.edge, G.way, G.half + 0.3), G.foot, e.floor);
    for (const z of G.columns) { add(post(w.x, c + k * z, G.r), w.floor, w.y1); add(post(e.x, c + k * z, G.r), e.floor, e.y1); }
    for (const x of G.ionic.x) add(post(x, c + k * G.ionic.z, G.ionic.r), w.floor, old || x < 0 ? G.ionic.y1 : 5);
    add(band(-9.3, 10.2, G.half - G.wall, G.half), w.floor, 10);
    // the wall with the doors: the piers between them; what is over them
    const [mid, side, last] = d.list;
    add(band(d.x0, d.x1, mid.half, side.z - side.half), 0, d.top); add(band(d.x0, d.x1, side.z + side.half, last.z - last.half), 0, d.top); add(band(d.x0, d.x1, last.z + last.half, G.half - G.wall), 0, d.top);
    add(band(d.x0, d.x1, side.z - side.half, side.z + side.half), side.top, d.top); add(band(d.x0, d.x1, last.z - last.half, last.z + last.half), last.top, d.top);
  }
  add(box(d.x0, c - d.list[0].half, d.x1, c + d.list[0].half), d.list[0].top, d.top);
  add(box(e.x - 0.8, c - G.half, e.x + 0.8, c + G.half), e.beam.foot, e.beam.top);
  if (old) { add(box(w.x - 0.8, c - G.half, d.x0, c + G.half), w.beam.foot, w.beam.top + 1.4); add(box(d.x1, c - G.half, e.x - 0.8, c + G.half), e.beam.foot, e.beam.top + 1.4); }
  // the wings
  add(box(n.x0 - 0.4, n.z0 - 0.4, n.x1, n.z1 + 0.5), G.foot, w.floor);
  add(box(n.x0, n.z0, n.x1, n.z0 + n.wall), w.floor, n.top); add(box(n.x0, n.z0, n.x0 + n.wall, n.z1), w.floor, n.top); add(box(n.x1 - n.wall, n.z0, n.x1, n.z1), w.floor, n.top);
  add(box(n.x0, n.cross - 0.45, -13.5, n.cross + 0.45), w.floor, n.top); add(box(-12.1, n.cross - 0.45, n.x1, n.cross + 0.45), w.floor, n.top);
  add(box(n.x0, n.front - 0.55, n.x1, n.front + 0.55), n.y1, n.top);
  for (const x of n.columns) add(post(x, n.front, n.r), w.floor, n.y1);
  add(box(s.x0 - 0.4, s.z0 - 0.5, s.x1, s.z1 + 0.4), G.foot, w.floor);
  add(box(s.x0, s.z1 - s.wall, s.x1, s.z1), w.floor, old ? s.top : 6.2); add(box(s.x1 - s.wall, s.z0, s.x1, s.z1), w.floor, s.top); add(box(s.x0, s.z0, s.x0 + 0.9, s.z0 + 1.2), w.floor, s.y1);
  for (const x of s.columns) add(post(x, s.front, s.r), w.floor, s.y1);
  add(box(s.x0, s.front - 0.55, s.x1, s.front + 0.55), s.y1, s.top);
  if (old) { add(box(n.x0, n.z0, n.x1, n.z1), n.top, n.top + 1.5); add(box(s.x0, s.z0, s.x1, s.z1), s.top, s.top + 1.2); } else footings(out, FOOTINGS.court, 7);
  return out;
}

export function erechtheionSolids(): LandmarkSolid[] {
  const E = ERECHTHEION, { out, add } = lifted(E.level), b = E.body, n = E.north, m = E.maids, w = b.wall;
  add(box(b.x0, b.z0 - 0.8, E.east.edge + 0.6, b.z1 + 0.8), E.foot, 0); add(box(b.x0, b.z0 - 0.3, E.east.edge, b.z1 + 0.3), 0, b.floor);
  add(box(b.x0, b.z0, b.x1, b.z0 + w), E.foot, b.top); add(box(b.x0, b.z1 - w, b.x1, b.z1), b.floor, b.top); add(box(b.x0, b.z0, b.x0 + w, b.z1), E.foot, b.top);
  add(box(b.x1 - w, b.z0, b.x1, -0.5), b.floor, b.top); add(box(b.x1 - w, 2, b.x1, b.z1), b.floor, b.top); add(box(b.x1 - w, -0.5, b.x1, 2), 6, b.top);
  for (const z of E.east.z) add(post(E.east.x, z, E.east.r), b.floor, b.y1);
  add(box(b.x1, b.z0, E.east.x + 0.45, b.z1, ), b.y1, b.top);
  add(box(n.x0 - 0.4, n.z0 - 0.4, n.x1 + 0.4, b.z0 + 0.3), E.foot, n.floor);
  for (const x of n.columns) add(post(x, n.z, n.r), n.floor, n.y1);
  for (const x of [n.columns[0], n.columns[3]]) add(post(x, n.side, n.r), n.floor, n.y1);
  add(box(n.x0, n.z0, n.x1, b.z0), n.y1, n.top + 0.6);
  add(box(m.x0, b.z1, m.x1, m.z1), E.foot, m.wall); add(box(m.x0, b.z1, m.x1, m.z1), m.y1, m.top);
  for (const x of m.x) add(post(x, m.z, 0.33), m.wall, m.y1);
  for (const x of [m.x[0], m.x[3]]) add(post(x, m.side, 0.33), m.wall, m.y1);
  footings(out, FOOTINGS.temple, 4);
  return out;
}

export function nikeSolids(): LandmarkSolid[] {
  const N = NIKE, { out, add } = lifted(N.level), b = N.bastion, s = N.steps, c = N.cella;
  add(box(b.x0, b.z0, b.x1, b.z1), N.foot, 0);
  add(box(s.x - s.hx, s.z - s.hz, s.x + s.hx, s.z + s.hz), 0, s.top);
  add(box(s.x - c.hx, s.z - c.hz, s.x + c.hx, s.z + c.hz), s.top, N.top);
  for (const k of [-1, 1]) for (const z of N.z) add(post(s.x + k * N.columnX, s.z + z, 0.31), s.top, N.y1);
  add(box(s.x - s.hx, s.z - s.hz, s.x + s.hx, s.z + s.hz), N.y1, N.top + 0.4);
  return out;
}

export function towerSolids(): LandmarkSolid[] {
  const { out, add } = lifted(GATE.level);
  add(box(TOWER.x0, TOWER.z0, TOWER.x1, TOWER.z1), GATE.foot, TOWER.top);
  return out;
}

const DEG = Math.PI / 180;
const shared = { part: 'parthenon', city: 'Athens', country: 'Greece', status: 'review_needed' as const, assetRequests: [] };

export const PROPYLAIA_ENTRY: Landmark = {
  ...shared, id: 'propylaia', name: 'Пропилеи',
  sourceRefs: [
    'Plan, turn, the walls, wings and columns: OSM building parts (OpenFreeMap tile 14/9271/6321)',
    'West porch 18.12 m wide, hall 15.24 m deep, six Doric columns 8.81 m high, Ionic ones 10.29 m: Dooge, The Acropolis of Athens, 1908 (digi.ub.uni-heidelberg.de/diglit/dooge1908/0208)',
    'Five doors, wings with three columns two thirds as large: en.wikipedia.org/wiki/Propylaea_(Acropolis_of_Athens)',
    'By eye: the doors\' sizes, how much of the beams and the south wing stands, the way through left as the bare slope of the rock',
  ],
  dimensionsMeters: [41.8, 23.3, 56.5], anchor: [23.725158, 37.971728], heading: 11.5 * DEG,
  bounds: [-19.8, -9, -35.4, 22, 14.3, 21.1], lods: [200, 900],
  clearRings: [[[-5.5, -15], [22.5, -15], [22.5, -36], [-5.5, -36]]],
  clear: [[-20.5, -28], [-5.6, -28], [-5.6, -11.5], [14, -11.5], [14, 12.5], [-5, 12.5], [-5, 21.5], [-17.5, 21.5]],
  collider: propylaiaSolids(),
};

export const ERECHTHEION_ENTRY: Landmark = {
  ...shared, id: 'erechtheion', name: 'Эрехтейон',
  sourceRefs: [
    'Plan and turn: OSM building outline (OpenFreeMap tile 14/9271/6321)',
    'Block 20.16 x 11.17 m, east columns 6.59 m: Dooge, The Acropolis of Athens, 1908 (digi.ub.uni-heidelberg.de/diglit/dooge1908/0231); north columns 7.63 m, six maidens on the south porch: worldhistory.org/Erechtheion, en.wikipedia.org/wiki/Erechtheion',
    'By eye: the maidens\' height (2.3 m), the entablatures, the step of 3 m between the upper and the lower ground, the windows of the west front',
  ],
  dimensionsMeters: [44.2, 19, 40], anchor: [23.726453, 37.972097], heading: 4.85 * DEG,
  bounds: [-29.4, -9, -12.9, 14.8, 10, 27.1], lods: [200, 900],
  clear: [[-14, -13.5], [1, -13.5], [1, -7], [15.5, -7], [15.5, 8.5], [-2, 8.5], [-2, 11.6], [-14, 11.6]],
  clearRings: [[[-30, 13], [5.6, 10.8], [7, 25.4], [-28.8, 27.8]]],
  collider: erechtheionSolids(),
};

export const NIKE_ENTRY: Landmark = {
  ...shared, id: 'athena_nike', name: 'Храм Ники Аптерос',
  sourceRefs: [
    'Place, turn and outline: OSM building part (OpenFreeMap tile 14/9271/6321)',
    'About 8.2 x 5.5 m, four Ionic columns before either end, 7 m from the top step to the ridge: ancient-greece.org/architecture/athena-nike.html; structurae.net/en/structures/temple-of-athena-nike',
    'By eye: the columns\' height, the bastion\'s outline and height over the map\'s ground',
  ],
  dimensionsMeters: [10.5, 16, 8.3], anchor: [23.724884, 37.97153], heading: -6.1 * DEG,
  bounds: [-5.5, -9, -4.3, 5, 7, 4], lods: [150, 700],
  clear: [[-5, -3.6], [5.4, -3.6], [5.4, 3.6], [-5, 3.6]],
  collider: nikeSolids(),
};
