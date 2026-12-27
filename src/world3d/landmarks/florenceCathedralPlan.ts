import type { Landmark, LandmarkSolid } from './registry.ts';

// Santa Maria del Fiore in Florence with Giotto's campanile and the baptistery, in metres in one frame: the middle of
// the dome at the origin, +x to the choir (east), +z south; the front looks to −x. The plan after the map's outlines,
// the heights after published ones; heights are over each building's own floor level.
//
// The map's relief holds the dome itself, a hill 12 m high that is not there: FLORENCE_LEVEL takes it out and leaves
// the ground a gentle fall from the south to the north-east. The heights below (the church's level, the towers', the
// ground at the side doors) are that ground's over the anchor's, 62.05 m above the sea.

type P2 = readonly [number, number];
export const FLORENCE = {
  level: 0.3, foot: -4,
  /** the church: its front, the nave's half width, the aisles', where the crossing begins */
  front: -107.4, nave: 10.9, aisle: 21.3, cross: -26.6,
  /** the aisles' cornice with its gallery; their roof at the nave's wall; the nave's eaves and ridge */
  gallery: 27.4, rail: 29, lean: 31.6, eaves: 40.6, ridge: 45.3,
  bays: [-106, -87, -67, -47, -28],
  /** the octagon: half its width, the drum's foot, the round windows, the cornice, the band over it */
  oct: 26.6, drum: 42, eye: 49.5, cornice: 53, band: 56.4,
  /** the dome's shell: the ribs' radius at its foot and at the lantern, where it springs and ends */
  dome: { r0: 27.7, r1: 5.4, y0: 55, y1: 91.6 },
  lantern: { top: 116.4 },
  /** a tribune in its own frame, +z out: its ring of chapels, the upper stage */
  tribune: { low: [[-18.4, 26.6], [-18.4, 37.7], [-7.7, 48.6], [7.7, 48.6], [18.4, 37.7], [18.4, 26.6]], high: [[-10.5, 26.6], [-10.5, 34], [-4.6, 39.8], [4.6, 39.8], [10.5, 34], [10.5, 26.6]], top: 36.4, cap: 43.4 },
  exedra: { r: 7.2, y0: 27.6, y1: 35, tip: 40.6 },
  /** the side doors: x, side (+1 south), the ground there over the anchor's */
  doors: [[-82, 1, 0.55], [-32.6, 1, 0.4], [-80, -1, 0.3], [-32.6, -1, 0.1]],
  steps: { x: -110, rise: 0.16, tread: 0.38, count: 8, half: 23 },
  tower: { x: -99.4, z: 33.4, level: 0.6, half: 6.5, corner: 5.7, r: 1.55, top: 84.7 },
  baptistery: { x: -152.2, z: 2.2, level: -0.2, r: 16.7, top: 25.8, roof: 31.8, tip: 36 },
} as const;

/** A tribune's frame turned to the south (0), east (1) or north (2). */
export const turnTribune = (k: number, [x, z]: P2): [number, number] => k === 0 ? [x, z] : k === 1 ? [z, -x] : [-x, -z];
export const octagon = (x: number, z: number, apothem: number): [number, number][] => Array.from({ length: 8 }, (_, k) => {
  const a = Math.PI / 8 + k * Math.PI / 4, r = apothem / Math.cos(Math.PI / 8);
  return [x + Math.cos(a) * r, z + Math.sin(a) * r];
});
/** The dome's shell: the ribs' distance from the axis at a height. */
export function domeRadius(y: number) {
  const { r0, r1, y0, y1 } = FLORENCE.dome, h = y1 - y0, c = (r0 * r0 - r1 * r1 - h * h) / (2 * (r1 - r0)), rho = r0 + c;
  return Math.sqrt(Math.max(0, rho * rho - (y - y0) ** 2)) - c;
}

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** `old`: before the dome (1420), without the round tribunes at the drum's corners and what stands on the drum. */
export function florenceSolids(old = false): LandmarkSolid[] {
  const F = FLORENCE, out: LandmarkSolid[] = [], { steps: s, tribune: t, exedra: e, tower: w, baptistery: b } = F;
  const add = (ring: [number, number][], base: number, top: number, lift: number = F.level) => out.push({ rings: [ring], base, top, lift });
  // the church below: nave with aisles, the crossing's corners, the three tribunes
  add(box(F.front - 0.9, -F.aisle - 0.6, F.cross, F.aisle + 0.6), F.foot, F.rail);
  add([[-26.6, -21.8], [-21.8, -26.6], [21.8, -26.6], [26.6, -21.8], [26.6, 21.8], [21.8, 26.6], [-21.8, 26.6], [-26.6, 21.8]], F.foot, F.gallery + 0.4);
  for (let k = 0; k < 3; k++) {
    const turn = (p: readonly P2[]) => p.map((q) => turnTribune(k, q));
    add(turn(t.low), F.foot, F.gallery + 1); add(turn(t.high), F.gallery, t.top + 0.6);
    add(turn(t.high.map(([x, z]): P2 => [x * 0.62, 26.6 + (z - 26.6) * 0.62])), t.top, t.cap - 1.4);
  }
  // the nave over the aisles, its roof; the front's gable
  add(box(F.front - 0.9, -F.nave - 0.4, F.cross, F.nave + 0.4), F.rail, F.eaves);
  add(box(F.front, -6.5, F.cross, 6.5), F.eaves, F.eaves + 2.4); add(box(F.front, -2.6, F.cross, 2.6), F.eaves + 2, F.ridge - 0.5);
  // the octagon, the drum's corners, the dome, the lantern
  add(octagon(0, 0, F.oct), F.gallery, F.band);
  if (!old) for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, c = Math.cos(a) * F.oct, d = Math.sin(a) * F.oct;
    add(Array.from({ length: 7 }, (_, i): [number, number] => { const q = a - Math.PI / 2 + Math.PI * i / 6; return [c + Math.cos(q) * (e.r + 0.4), d + Math.sin(q) * (e.r + 0.4)]; }), F.gallery, e.y1 + 1.2);
  }
  if (!old) for (const [y0, y1] of [[56, 63], [63, 70], [70, 76.5], [76.5, 82], [82, 87], [87, 91.6]]) add(octagon(0, 0, domeRadius(y0) * 0.93), y0, y1);
  if (!old) add(octagon(0, 0, 5.4), 91, 98.5), add(octagon(0, 0, 3.2), 98.5, 105), add(octagon(0, 0, 1.6), 105, 112.6);
  // the steps before the front, two drawn ones to a solid; the side doors' porches
  add(box(s.x, -s.half, F.front, s.half), F.foot, 1);
  for (let i = 0; i < s.count; i += 2) add(box(s.x - (i + 2) * s.tread, -s.half, s.x - i * s.tread, s.half), F.foot, 1 - (i + 1) * s.rise);
  for (const [x, side, ground] of F.doors) add(box(x - 3.3, Math.min(side * F.aisle, side * (F.aisle + 1.2)), x + 3.3, Math.max(side * F.aisle, side * (F.aisle + 1.2))), -4, 12, ground);
  // the campanile and the baptistery
  add(box(w.x - 7.2, w.z - 7.2, w.x + 7.2, w.z + 7.2), -4, 77, w.level); add(box(w.x - 8.4, w.z - 8.4, w.x + 8.4, w.z + 8.4), 78, 82.2, w.level);
  add(octagon(b.x, b.z, b.r + 0.3), -5, b.top + 0.4, b.level); add(box(b.x - b.r - 4, b.z - 5.6, b.x - b.r + 0.5, b.z + 6.6), -5, 14.4, b.level);
  add(octagon(b.x, b.z, b.r * 0.62), b.top, b.top + 3, b.level); add(octagon(b.x, b.z, b.r * 0.25), b.top + 2, b.roof, b.level); add(octagon(b.x, b.z, 1.7), b.roof - 1, b.tip - 1, b.level);
  return out;
}

/** The hill's foot all round, over the houses south of the square too, with the relief's own height there (terrarium, m above the sea). */
const FLORENCE_LEVEL = [
  [-200, -80, 60.7], [-160, -80, 61.6], [-120, -80, 62.5], [-80, -80, 63.1], [-40, -80, 62], [-20, -80, 61.5], [0, -100, 61.3], [20, -100, 62], [40, -100, 62.5], [60, -100, 62.4], [80, -100, 61.6], [100, -100, 60.6], [120, -80, 60.2],
  [140, -60, 59.7], [140, -20, 60.4], [140, 0, 60.7], [140, 20, 60.4], [140, 40, 59.6], [140, 60, 59.3], [140, 80, 59.9], [140, 100, 60.9], [140, 120, 61.5],
  [120, 140, 62], [100, 160, 62.3], [80, 160, 63.4], [40, 160, 64.1], [0, 160, 63.9], [-20, 160, 64.1], [-40, 160, 64.9], [-60, 160, 66], [-80, 160, 66.4], [-100, 160, 65.8], [-120, 160, 64.8], [-140, 140, 64.6], [-160, 120, 64.3], [-180, 100, 63.4],
  [-200, 80, 63.2], [-200, 40, 62.9], [-200, 20, 61.6], [-200, 0, 60.1], [-200, -40, 60.2],
] as const;

export const FLORENCE_CATHEDRAL_ENTRY: Landmark = {
  id: 'florence_cathedral', name: 'Санта-Мария-дель-Фьоре', city: 'Florence', country: 'Italy',
  sourceRefs: [
    'Place, turn and plan of the church, the campanile and the baptistery: OSM outlines and building parts (OpenFreeMap tile 14/8704/5971)',
    'Drum 13 m, dome from 55 m, 36.6 m tall: finestresullarte.info (La Cupola di Brunelleschi); eight ribs, lantern 21 m, 116.5 m with the cross, outer drum 54.8 m, nave 43 m wide and about 45 m high outside, gallery on the south-east side only: it.wikipedia.org/wiki/Cattedrale_di_Santa_Maria_del_Fiore',
    'Campanile 84.7 m, 14.45 m a side, five storeys, 16 niches, two storeys of paired two-light windows, one of three lights, eight-sided corner buttresses: it.wikipedia.org/wiki/Campanile_di_Giotto',
    'Baptistery: eight sides, three arches to a side, attic, pyramid roof and lantern, three bronze doors, square apse to the west: it.wikipedia.org/wiki/Battistero_di_San_Giovanni_(Firenze)',
    'By eye: the aisles\' height (27.4 m to the gallery), the storeys\' levels in the front and the campanile, the marble patterns, the baptistery\'s heights',
  ],
  dimensionsMeters: [222.8, 121.5, 99.2], anchor: [11.256949, 43.773118], heading: -2.1 * Math.PI / 180,
  bounds: [-173.2, -5, -49.6, 49.6, 116.5, 49.6], lods: [420, 1500],
  clear: [[-108.6, -23.4], [-27.5, -23.6], [-23, -29], [-19.4, -29], [-19.4, -38.5], [-8.6, -49.4], [8, -49.4], [19, -38.5], [19, -29], [22, -29], [27, -24.5], [27, -20], [38, -20], [48.8, -9], [48.8, 7.5], [37.5, 18.6], [27.5, 18.6], [27.5, 23], [22.5, 27.8], [19.4, 27.8], [19.4, 38], [9.5, 49.8], [-7, 49.8], [-19.6, 38.5], [-19.6, 27.6], [-23, 27.6], [-28, 23.8], [-108.6, 23.8]],
  clearRings: [[[-107.8, 25.4], [-91.2, 25.4], [-91.2, 41.8], [-107.8, 41.8]], [[-174.5, -5], [-170, -5], [-160.2, -16], [-145.4, -16.4], [-134, -5], [-134, 9], [-144, 20.4], [-159.4, 20.8], [-170, 10.6], [-174.5, 10.6]]],
  level: [FLORENCE_LEVEL],
  collider: florenceSolids(), status: 'review_needed', assetRequests: [],
};
