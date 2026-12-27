import type { Landmark, LandmarkSolid } from './registry.ts';
import { pyramidGround } from './pyramidGround.ts';

// Egypt beyond Giza: the pyramids of Djoser, Meidum and Dahshur, the Colossi of Memnon, Abu Simbel, Karnak and
// the temple of Hatshepsut, metres. Outlines and turns: OSM's, from the tiles; heights: published figures,
// rounded; the dressing by eye. The four pyramids stand on ground levelled for them (pyramidGround: the relief had a hill
// under each), their feet `sink` metres in it; the two temples follow the baked relief (`reliefAt`), as the Kremlin does.

type Box = [number, number, number, number];
type Ring = [number, number][];
const ring = ([x0, z0, x1, z1]: Box): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
type Relief = { x0: number; z0: number; step: number; nx: number; heights: number[] };
/** The ground over the anchor's from a baked grid, bilinear, held at its edge. */
export function reliefAt(g: Relief, x: number, z: number) {
  const nz = g.heights.length / g.nx, fx = Math.min(g.nx - 1.0001, Math.max(0, (x - g.x0) / g.step)), fz = Math.min(nz - 1.0001, Math.max(0, (z - g.z0) / g.step));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, h = (a: number, b: number) => g.heights[b * g.nx + a];
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}
/** A point moved east and south of another (m). */
const moved = (lng: number, lat: number, east: number, south: number): [number, number] => [lng + east / (111320 * Math.cos(lat * Math.PI / 180)), lat - south / 111320];

/** [half along x, half along z, y] from the foot up: a pyramid's silhouette; equal heights make a step */
export type Slope = [number, number, number][];
export const DJOSER = { steps: [[52.6, 46.4, 0, 11], [44, 37.3, 11, 22], [34.2, 29, 22, 33], [24.4, 20.7, 33, 43.5], [17, 14.2, 43.5, 53.5], [9.8, 7.6, 53.5, 62.5]] as [number, number, number, number][], batter: 0.25,
  /** the restored stretch of the enclosure at its south-east corner (OSM's outline), with the way in: half its width */
  wall: { x: 132.2, z0: 205.5, z1: 249, x1: 120, h: 10.5, gate: 222, way: 1.7 } };
export const BENT: Slope = [[94.6, 94.6, 0], [61.7, 61.7, 47], [0.6, 0.6, 104.7]];
export const BENT_SMALL = { z: 175.4, slope: [[26.2, 26.2, 0], [2, 2, 25.6]] as Slope };
export const RED: Slope = [[106.6, 103.4, 0], [0.8, 0.8, 104]];
export const MEIDUM = { mound: [[71, 71, 0], [52, 52, 9], [36, 36, 22], [27, 27, 28.5]] as Slope, core: [[24.5, 24.5, 22], [20.5, 20.5, 47], [16.6, 16.6, 47], [13.6, 13.6, 63], [10, 10, 65]] as Slope };
/** the half widths of a silhouette at a height */
const halfAt = (s: Slope, y: number): [number, number] => { for (let i = 1; i < s.length; i++) if (y <= s[i][2] && s[i][2] > s[i - 1][2]) { const t = (y - s[i - 1][2]) / (s[i][2] - s[i - 1][2]); return [s[i - 1][0] + (s[i][0] - s[i - 1][0]) * t, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * t]; } const l = s[s.length - 1]; return [l[0], l[1]]; };
function slopeSolids(s: Slope, step: number): LandmarkSolid[] {
  const top = s[s.length - 1][2], from = s[0][2], n = Math.ceil((top - from) / step);
  return Array.from({ length: n }, (_, i) => { const y0 = from + (top - from) * i / n, y1 = from + (top - from) * (i + 1) / n, [hx, hz] = halfAt(s, (y0 + y1) / 2); return { rings: [ring([-hx, -hz, hx, hz])], base: i ? y0 : -14, top: y1 }; });
}

/** Seated, facing +z: x, z of the middle, the whole height with its pedestal, the pedestal's */
export type Seated = { x: number; z: number; h: number; foot: number };
export const MEMNON: Seated[] = [{ x: -8.6, z: 0, h: 18, foot: 4 }, { x: 8.6, z: 0, h: 18, foot: 4 }];
export const ABU = {
  /** the great temple's front: half width at the foot and the top, height, the colossi before it, the hill behind */
  great: { half: 17.8, top: 15.6, h: 31, colossi: [-12.6, -5.2, 5.2, 12.6], colossus: 21, depth: 70 },
  /** the small temple (Nefertari's): its middle, its turn clockwise from the great one's, half its width, height, six standing figures */
  small: { x: 108.5, z: 100.3, turn: 42.9, half: 14.2, h: 12.6, figures: [-11.4, -7.6, -3, 3, 7.6, 11.4], figure: 10 },
};

export const KARNAK_RELIEF: Relief = { x0: -210, z0: -60, step: 20, nx: 24, heights: [-3,-2.9,-2.9,-2.9,-2.9,-3.1,-4,-4.9,-5.2,-3.6,-2.1,-1.2,-2.7,-4.3,-5.4,-6.4,-6.9,-6.4,-5.9,-5.3,-4.4,-3.9,-3.3,-2.9,-3.5,-2.9,-2.7,-2.9,-2.9,-2.9,-3.6,-4.6,-5.1,-3.4,-1.6,-0.1,-1.6,-3.7,-4.8,-5.9,-6.2,-6.6,-5.9,-5.6,-4.8,-4.2,-3.7,-2.9,-4,-3,-2,-2.9,-2.9,-2.9,-3,-3.1,-3.5,-2.6,-1.1,0.1,-0.6,-2.8,-4.3,-5.5,-5.9,-5.9,-5.5,-4.9,-4.9,-4.7,-3.4,-2.9,-3.8,-2.6,-1.9,-2.4,-2.9,-2.9,-2.4,-2,-1.8,-1.6,-0.6,0.1,-0.5,-2.8,-4.5,-6.1,-6.7,-6.3,-5.9,-5.3,-5.7,-4.8,-3.8,-2.9,-3.5,-2.1,-1.9,-2,-2.4,-2,-1.9,-1.8,-1.3,-0.9,0,0.7,-0.4,-2.8,-5.3,-7.2,-7.4,-6.8,-6,-5.9,-5.9,-5.3,-4.3,-3.8,-2.5,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.4,-1.2,-1,-0.2,-0.4,-1.4,-3.3,-5.5,-7.7,-7.9,-7,-6.8,-6.4,-6,-5.8,-4.9,-4.9,-1.4,-1,-1.8,-1.9,-1.9,-1.9,-1.9,-2.1,-2.5,-2,-2.2,-2.4,-3.5,-4.7,-6.1,-7.3,-7.9,-7.3,-6.9,-6.9,-6.4,-5.9,-5.3,-4.9,-0.6,-0.9,-1.3,-1.9,-2.2,-2.5,-1.9,-2.5,-2.9,-3.2,-3.7,-4.5,-5.6,-6.2,-6.8,-6.9,-7,-6.9,-6.9,-6.9,-6.9,-6.4,-4.9,-4.3,0.6,0.3,-0.2,-1.5,-1.9,-2.6,-1.9,-2,-2.9,-3.9,-4.8,-5.9,-5.9,-6.1,-6.9,-6.9,-6.9,-6.5,-6.3,-7.1,-7.9,-7.2,-4.7,-2.7] };
/** Karnak along its axis: +x from the river gate into the temple, z = 7.5 the way through it */
export const KARNAK = {
  axis: 7.5, gate: 3.6,
  /** pylons: x0, x1, the towers' outer ends z0, z1, heights of the one at -z and the one at +z, the way through (half) */
  pylons: [{ x: [-122.5, -109], z: [-52, 61], h: [21.7, 31.6], gap: 3.7 }, { x: [-26, -14], z: [-48, 52], h: [16, 20], gap: 4.4 }, { x: [40, 50], z: [-39, 53], h: [12, 9], gap: 3.7 }, { x: [58, 65], z: [-34, 54], h: [9, 11], gap: 3.2 }, { x: [87, 94], z: [-30, 54], h: [7, 8], gap: 3 }],
  south: { x: [15, 78], z: [115, 128], gap: [43, 49.5], h: 13 },
  hall: { x: [-14, 40], z: [-45, 59], big: { r: 1.8, h: 21, off: 4.7 }, small: { r: 1.25, h: 13.5, from: 10.9, rows: 7, pitch: 5.6 } },
  court: { x: [-109, -26], north: [-50, -40], south: [51, 61], h: 11 },
  obelisks: [{ x: 54, z: 14, h: 21.8, r: 0.95 }, { x: 69, z: 0.6, h: 29.6, r: 1.25 }],
  kiosk: { x: -70, h: 19 }, avenue: { from: -190, to: -128, pitch: 5.6, off: 8.4 },
  blocks: [[-71, 47, -45, 102, 10], [-110, -30, -88, -13, 6.5], [101, -7, 136, 22, 8.5], [192, -14, 229, 40, 9]] as [number, number, number, number, number][],
  walls: [[58, 54, 236, 58, 8], [58, -39, 236, -35, 8], [232, -35, 236, 54, 8], [-14, -49, 40, -45, 12], [-14, 55, 40, 59, 12]] as [number, number, number, number, number][],
};
export const hallColumns = () => {
  const { x, big, small } = KARNAK.hall, out: { x: number; z: number; r: number; h: number }[] = [], a = KARNAK.axis;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) out.push({ x: x[0] + 7 + i * 8, z: a + s * big.off, r: big.r, h: big.h });
    for (let k = 0; k < small.rows; k++) for (let i = 0; i < 9; i++) if (k || (i > 0 && i < 8)) out.push({ x: x[0] + 4.6 + i * small.pitch, z: a + s * (small.from + k * small.pitch), r: small.r, h: small.h });
  }
  return out;
};
export const karnakGround = (x: number, z: number) => reliefAt(KARNAK_RELIEF, x, z);
/** the ground under the temple of Hatshepsut */
export const hatshepsutGround = (x: number, z: number) => reliefAt(HATSHEPSUT_RELIEF, x, z);
/** the ground a part of the temple stands level on */
const karnakLift = (b: readonly number[]) => karnakGround((b[0] + b[2]) / 2, (b[1] + b[3]) / 2);

export const HATSHEPSUT_RELIEF: Relief = { x0: -60, z0: -50, step: 10, nx: 22, heights: [81.7,75.7,65.5,52.3,38.4,26.7,18.5,13,8.6,4.1,-0.1,-2.7,-4.2,-4.9,-5,-5,-5.4,-5.9,-6.3,-6.4,-6.8,-8.1,71.4,63.8,53.5,41.4,29.7,20.5,14.5,10.5,7,3.2,-0.6,-3.4,-5.4,-6.9,-7.4,-8.1,-9.3,-9.9,-9.9,-9.4,-8.8,-9.7,64.2,54.5,43,31,20.6,13.7,9.9,7.4,5,2.1,-1,-3.5,-5.7,-7.6,-9,-10.6,-12.4,-13.5,-13.2,-12.8,-12.1,-12.4,61.7,50,36.2,22.9,12.6,7.2,5.7,5,3.4,0.9,-1.8,-3.8,-5.8,-7.9,-10,-13,-15.1,-16.6,-16.6,-16,-15.6,-15.7,63.3,50.5,34.7,19,7.6,2.5,2.5,3.1,1.8,-0.6,-2.8,-4.4,-6.1,-8.2,-11.1,-14.9,-18.1,-19.5,-19.9,-19.1,-18.3,-18.3,67.1,54.4,37.6,19.8,6.6,0.5,0,0.6,-0.7,-2.6,-4,-5.2,-6.5,-8.5,-12.1,-16.8,-21.2,-22.9,-22.7,-21.5,-20.4,-20.5,70.7,58.5,42.3,23.4,8.2,0.6,-1.3,-1.6,-2.8,-4,-4.9,-5.8,-6.8,-8.8,-12.9,-18.3,-22.8,-24.7,-24.2,-23.4,-22.2,-21.4,71.8,59.4,43.9,25.5,10,1.7,-1.2,-2.6,-4.1,-5,-5.4,-5.9,-6.5,-8.6,-13.3,-19,-23.6,-25.5,-25,-23.8,-22.7,-22.1,69.8,55.2,39.9,24.1,10.7,2.8,-0.6,-2.9,-5.3,-6.7,-6.8,-6.3,-6,-8.2,-13.2,-18.8,-23,-24.5,-24.4,-23.5,-22.5,-21.8,65.8,48.1,32.7,20.4,10.4,3.4,-0.6,-3.9,-7.1,-8.9,-8.7,-7.4,-6.3,-7.7,-12.4,-17.7,-21.7,-23.7,-23.8,-23,-21.7,-21.1,61.8,40.5,24.6,14.9,9,3.7,-1.3,-5.6,-9.2,-10.9,-10.5,-8.8,-7.3,-8.1,-11.8,-16.4,-20.4,-22.9,-23.4,-22.8,-21.5,-20.5] };
/** The temple under the cliffs: +x out to the river, z = 0 its axis. Levels over the anchor's ground. */
export const HATSHEPSUT = {
  lower: { x: [88, 97], z: [4.2, 32], floor: -21, top: -11.6 }, middle: { x: [2, 10.5], z: [4.2, 33], floor: -2.6, top: 5.4 }, upper: { x: [-6, -1], half: 31, floor: 5.4, top: 12.6 },
  ramps: [{ x: [134, 88], y: [-21.6, -11.6], half: 3.6 }, { x: [51, 2], y: [-6.4, 5.4], half: 3.6 }],
  terrace: { x: [-44, 10.5], half: 34 }, sanctuary: { x: [-44, -38], half: 12, top: 15 },
};

/** The place of a point of a model's frame (its turn in degrees), as fromLandmarkFrame has it. */
const turnedFrom = (at: [number, number], deg: number, x: number, z: number): [number, number] => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return moved(at[0], at[1], x * c + z * s, z * c - x * s); };
const DJOSER_AT = moved(31.21627, 29.87127, 30.5, 6.7), BENT_AT = moved(31.20939, 29.79042, 7.6, 20.4);
type Site = { part?: string;  id: string; name: string; city: string; anchor: [number, number]; heading: number; bounds: Landmark['bounds']; lods: [number, number]; clear: Ring; clearRings?: Ring[]; collider: LandmarkSolid[]; about: string; stone?: Ring; sink?: number; level?: Landmark['level'] };
const entry = ({ about, stone, heading, ...s }: Site): Landmark => ({
  ...s, heading: heading * Math.PI / 180, country: 'Egypt',
  sourceRefs: ['OpenFreeMap tiles (OSM): outlines and turn (landmarks/egyptPlan)', about],
  dimensionsMeters: [s.bounds[3] - s.bounds[0], s.bounds[4], s.bounds[5] - s.bounds[2]],
  ...(stone ? { stone: { ring: stone, rgb: [186, 166, 134] as [number, number, number] } } : {}), status: 'review_needed', assetRequests: [],
});

function djoserSolids(): LandmarkSolid[] {
  return DJOSER.steps.map(([hx, hz, y0, y1], i) => { const d = DJOSER.batter * (y1 - y0) / 2; return { rings: [ring([-hx + d, -hz + d, hx - d, hz - d])], base: i ? y0 : -14, top: y1 }; });
}
/** The enclosure's restored corner, in a frame with that corner in its middle. */
function djoserWallSolids(): LandmarkSolid[] {
  const W = DJOSER.wall, gate = W.gate - W.z1, box = (b: Box, base = -8): LandmarkSolid => ({ rings: [ring(b)], base, top: W.h });
  return [box([-3, W.z0 - W.z1, 0.7, gate - W.way]), box([-3, gate + W.way, 0.7, 0]), box([-3, gate - W.way, 0, gate + W.way], 6.6), box([W.x1 - W.x, -3, -3, 0.7]), ...[-1, 1].map((s) => box([0, gate + s * (W.way + 1.8) - 1.8, 1.6, gate + s * (W.way + 1.8) + 1.8]))];
}
function karnakSolids(): LandmarkSolid[] {
  const K = KARNAK, out: LandmarkSolid[] = [], put = (b: Box, top: number) => out.push({ rings: [ring(b)], base: -8, top, lift: karnakLift(b) });
  for (const p of K.pylons) { put([p.x[0], p.z[0], p.x[1], K.axis - p.gap], p.h[0]); put([p.x[0], K.axis + p.gap, p.x[1], p.z[1]], p.h[1]); }
  put([K.south.x[0], K.south.z[0], K.south.gap[0], K.south.z[1]], K.south.h); put([K.south.gap[1], K.south.z[0], K.south.x[1], K.south.z[1]], K.south.h);
  for (const [x0, z0, x1, z1, h] of [...K.blocks, ...K.walls]) put([x0, z0, x1, z1], h);
  for (const c of hallColumns()) put([c.x - c.r, c.z - c.r, c.x + c.r, c.z + c.r], c.h);
  for (const o of K.obelisks) put([o.x - o.r, o.z - o.r, o.x + o.r, o.z + o.r], o.h);
  put([K.court.x[0], K.court.north[0], K.court.x[1], K.court.north[1]], K.court.h); put([K.court.x[0], K.court.south[0], -72, K.court.south[1]], K.court.h); put([-44, K.court.south[0], K.court.x[1], K.court.south[1]], K.court.h);
  for (const s of [-1, 1]) put([K.avenue.from, K.axis + s * K.avenue.off - 1.2, K.avenue.to, K.axis + s * K.avenue.off + 1.2], 2.6);
  put([K.kiosk.x + 2, K.axis - 8.5, K.kiosk.x + 4, K.axis - 6.5], K.kiosk.h);
  return out;
}
function hatshepsutSolids(): LandmarkSolid[] {
  const H = HATSHEPSUT, out: LandmarkSolid[] = [], put = (b: Box, base: number, top: number) => out.push({ rings: [ring(b)], base, top, lift: 0 });
  for (const p of [H.lower, H.middle]) for (const s of [-1, 1]) put([p.x[0], Math.min(s * p.z[0], s * p.z[1]), p.x[1], Math.max(s * p.z[0], s * p.z[1])], p.floor - 8, p.top);
  put([H.terrace.x[0], -H.terrace.half, 2, H.terrace.half], -10, H.upper.floor); put([H.sanctuary.x[0], -H.sanctuary.half, H.sanctuary.x[1], H.sanctuary.half], H.upper.floor, H.sanctuary.top);
  for (const s of [-1, 1]) put([H.upper.x[0], Math.min(s * 2.4, s * H.upper.half), H.upper.x[1], Math.max(s * 2.4, s * H.upper.half)], H.upper.floor, H.upper.top);
  // the ramps in shallow steps a car rolls over
  for (const r of H.ramps) { const n = Math.ceil((r.y[1] - r.y[0]) / 0.3); for (let i = 0; i < n; i++) put([r.x[0] + (r.x[1] - r.x[0]) * (i + 1) / n, -r.half, r.x[0] + (r.x[1] - r.x[0]) * i / n, r.half], -40, r.y[0] + (r.y[1] - r.y[0]) * (i + 0.5) / n); }
  return out;
}
const seatedSolids = (s: Seated): LandmarkSolid[] => [{ rings: [ring([s.x - s.h * 0.17, s.z - s.h * 0.25, s.x + s.h * 0.17, s.z + s.h * 0.27])], base: -6, top: s.foot + (s.h - s.foot) * 0.5 }, { rings: [ring([s.x - s.h * 0.15, s.z - s.h * 0.24, s.x + s.h * 0.15, s.z + s.h * 0.02])], base: s.foot, top: s.h }];
function abuSolids(): LandmarkSolid[] {
  const { great: G, small: S } = ABU, a = S.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const at = (u: number, v: number): [number, number] => [S.x + u * c - v * s, S.z + u * s + v * c];
  return [{ rings: [ring([-G.half, -G.depth * 0.5, G.half, 0])], base: -14, top: G.h }, ...G.colossi.flatMap((x) => seatedSolids({ x, z: 4.6, h: G.colossus, foot: 1.2 })), { rings: [[at(-S.half, -14), at(S.half, -14), at(S.half, 0.8), at(-S.half, 0.8)]], base: -14, top: S.h }];
}

export const EGYPT_ENTRIES: Landmark[] = [
  entry({ id: 'pyramid_djoser', level: pyramidGround('pyramid_djoser'), name: 'Step Pyramid of Djoser', city: 'Saqqara', anchor: DJOSER_AT, heading: -4.25, bounds: [-56, -14, -50, 56, 62.5, 50], lods: [500, 1500], clear: ring([-56, -52, 56, 52]), stone: ring([-60, -120, 140, 270]), sink: 10, collider: djoserSolids(), about: 'height 62.5 m' }),
  entry({ id: 'djoser_enclosure', part: 'pyramid_djoser', name: 'Djoser enclosure wall', city: 'Saqqara', anchor: turnedFrom(DJOSER_AT, -4.25, DJOSER.wall.x, DJOSER.wall.z1), heading: -4.25, bounds: [-13, -8, -45, 2, 11.2, 2], lods: [260, 900], clear: ring([-6, -47, 4, 4]), collider: djoserWallSolids(), about: 'the restored stretch with the gate, to the outline' }),
  entry({ id: 'pyramid_bent', level: pyramidGround('pyramid_bent'), name: 'Bent Pyramid', city: 'Dahshur', anchor: BENT_AT, heading: 0, bounds: [-95, -16, -95, 95, 104.7, 95], lods: [700, 2200], clear: ring([-98, -98, 98, 98]), sink: 14, collider: slopeSolids(BENT, 6), about: 'height 104.7 m, the bend at 47 m' }),
  entry({ id: 'pyramid_bent_small', part: 'pyramid_bent', name: 'Bent Pyramid satellite', city: 'Dahshur', anchor: turnedFrom(BENT_AT, 0, 0, BENT_SMALL.z), heading: 0, bounds: [-27, -8, -27, 27, 25.6, 27], lods: [300, 1000], clear: ring([-29, -29, 29, 29]), sink: 6, collider: slopeSolids(BENT_SMALL.slope, 5), about: 'height 25.6 m' }),
  entry({ id: 'pyramid_red', level: pyramidGround('pyramid_red'), name: 'Red Pyramid', city: 'Dahshur', anchor: moved(31.20621, 29.80872, 3.3, 18.5), heading: 0.1, bounds: [-107, -16, -104, 107, 104, 104], lods: [700, 2200], clear: ring([-110, -107, 110, 107]), sink: 14, collider: slopeSolids(RED, 6), about: 'height 104 m' }),
  entry({ id: 'pyramid_meidum', level: pyramidGround('pyramid_meidum'), name: 'Pyramid of Meidum', city: 'Meidum', anchor: moved(31.15706, 29.38848, 6.8, 12.2), heading: 1.1, bounds: [-72, -16, -72, 72, 65, 72], lods: [500, 1500], clear: ring([-76, -76, 76, 76]), sink: 14, collider: [...slopeSolids(MEIDUM.mound, 5), ...slopeSolids(MEIDUM.core, 6)], about: 'height 65 m as it stands' }),
  entry({ id: 'colossi_of_memnon', name: 'Colossi of Memnon', city: 'Luxor', anchor: [32.61044, 25.72056], heading: 63, bounds: [-13, -6, -6, 13, 18, 7], lods: [220, 700], clear: ring([-16, -9, 16, 10]), collider: MEMNON.flatMap(seatedSolids), about: 'two statues 18 m high; their distance and turn by eye' }),
  entry({ id: 'abu_simbel', name: 'Abu Simbel', city: 'Abu Simbel', anchor: moved(31.62584, 22.33722, -26, 42), heading: 76.3, bounds: [-60, -16, -74, 158, 46, 122], lods: [420, 1300], clear: ring([-24, -60, 24, 12]), clearRings: [ring([84, 60, 140, 120])], collider: abuSolids(), about: 'front 33 m high, 38 m wide, the colossi 20 m; the small temple\'s front 28 by 12 m' }),
  entry({ id: 'karnak', name: 'Karnak', city: 'Luxor', anchor: [32.65785, 25.71867], heading: -26.9, bounds: [-192, -10, -54, 237, 33.3, 130], lods: [420, 1400], clear: ring([-124, -56, 240, 64]), clearRings: [ring([12, 112, 80, 131]), ring([-73, 40, -43, 104]), ring([-114, 58, -70, 104])], stone: ring([-330, -310, 320, 420]), collider: karnakSolids(), about: 'first pylon 113 m wide; the hall 53 by 102 m, 134 columns of 21 and 13 m; obelisks 21.8 and 29.6 m' }),
  entry({ id: 'temple_of_hatshepsut', name: 'Temple of Hatshepsut', city: 'Luxor', anchor: [32.60658, 25.73828], heading: -26.5, bounds: [-46, -34, -36, 136, 16, 36], lods: [420, 1300], clear: ring([-60, -36, 142, 36]), stone: ring([-90, -140, 130, 150]), collider: hatshepsutSolids(), about: 'three terraces with two ramps; the levels follow the relief' }),
];
