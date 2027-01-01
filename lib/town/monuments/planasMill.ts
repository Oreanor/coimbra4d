import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, footOf, front, v3, window, wing, within, type Box, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The wool mill in and beside the convent of São Francisco. Drawn in the convent's own frame: x north along its river front, z out of it.
// Places off the mill's plans of 11 April 1939 at 1:100 (Freitas & Meunier 2019, pp. 92-93) and Gröer's plan; heights off the view of about
// 1900 (books-24), gaps1-522 and the air views portugal-400 and 567. What was built after 1939 is left out.
const white: Skin = { wall: 'white', trim: 'stoneOld', roof: 'tile' }, UP = v3(0, 1, 0);

/** The boiler's stack in the corner of the old cloister. */
export const STACK = { x: 95, z: -33.8, top: 45.5 } as const;

/** One slope of tiles against a higher wall: walls under it on the three free sides. `to`: where the high side stands. */
function lean(k: MeshKit, [x0, z0, x1, z1]: Box, low: number, high: number, to: 'back' | 'front', rows: readonly Row[], g: Ground, d: Detail) {
  const foot = footOf(g, [x0, z0, x1, z1]), back = to === 'back', a = back ? z1 : z0, b = back ? z0 : z1, s = back ? 1 : -1;
  front(facade(k, (x0 + x1) / 2, a, 0, s), -(x1 - x0) / 2, (x1 - x0) / 2, foot, low, rows, white, d, { step: 2.4, land: g, cellar: false, lite: true });
  k.material = 'white';
  for (const [x, n] of [[x0, -1], [x1, 1]] as const) k.quad(v3(x, foot, a), v3(x, foot, b), v3(x, high, b), v3(x, low, a), v3(n, 0, 0));
  k.material = 'tile';
  const e = 0.3, drop = low - (high - low) * e / Math.abs(z1 - z0);
  k.quad(v3(x0 - 0.15, drop, a + s * e), v3(x1 + 0.15, drop, a + s * e), v3(x1 + 0.15, high, b), v3(x0 - 0.15, high, b), UP);
}

/** A strip of glass on the slope towards the front of a roof whose ridge runs along x. */
function skylight(k: MeshKit, x0: number, x1: number, [z0, z1]: readonly [number, number], eaves: number, rise: number, d: Detail) {
  if (d === 2) return;
  const half = (z1 - z0) / 2 + 0.45, c = (z0 + z1) / 2, y = (z: number) => eaves + rise * (1 - (z - c) / half) + 0.05;
  k.material = 'glass';
  k.quad(v3(x0, y(c + half * 0.65), c + half * 0.65), v3(x1, y(c + half * 0.65), c + half * 0.65), v3(x1, y(c + half * 0.25), c + half * 0.25), v3(x0, y(c + half * 0.25), c + half * 0.25), UP);
}

/** Washing and dyeing: three naves side by side between the church and the cloister, behind the front range. */
function wetHalls(k: MeshKit, g: Ground, d: Detail) {
  const bays = [window(1, 2, 0.7, { bars: [3, 3], frame: 0.14 })];
  for (const [z0, z1, x1, eaves, rise] of [[-16.1, -10.51, 57.14, 4.3, 1.5], [-21.4, -16.1, 57.14, 4.3, 1.5], [-29, -21.4, 55.1, 4.1, 1.9]] as const) {
    const last = z0 === -29;
    wing(k, { box: [24.4, z0, x1, z1], eaves, rise, roof: 'gable', along: 'x', skin: white, rows: bays, step: 3.4, hide: last ? 'f' : 'fb', faces: { l: [], r: [] }, cellar: false, lite: true }, g, d);
    skylight(k, 25.4, x1 - 1, [z0, z1], eaves, rise, d);
  }
}

/** The three cisterns, the floor where wool dried and the pump house, up the yard behind the halls. */
function waterYard(k: MeshKit, g: Ground, d: Detail) {
  const tank = ([x0, z0, x1, z1]: Box, top: number) => {
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, foot = footOf(g, [x0, z0, x1, z1]), w = 0.35;
    k.material = 'stoneOld';
    if (d === 2) { k.box(x, z, foot, top, (x1 - x0) / 2, (z1 - z0) / 2); return; }
    for (const s of [-1, 1]) { k.box(x, s < 0 ? z0 + w / 2 : z1 - w / 2, foot, top, (x1 - x0) / 2, w / 2); k.box(s < 0 ? x0 + w / 2 : x1 - w / 2, z, foot, top, w / 2, (z1 - z0) / 2 - w); }
    k.material = 'water'; k.quad(v3(x0 + w, top - 0.4, z1 - w), v3(x1 - w, top - 0.4, z1 - w), v3(x1 - w, top - 0.4, z0 + w), v3(x0 + w, top - 0.4, z0 + w), UP);
  };
  tank([27.3, -45.6, 37.8, -41.2], 1.7); tank([38, -45.6, 48.8, -41.2], 1.7); tank([21.8, -56, 27, -46], 3.4); tank([41.5, -57.4, 49.5, -52.7], 1.9);
  if (d < 2) { k.material = 'paving'; k.box(39.5, -38.9, footOf(g, [32.6, -41, 46.4, -37]), 0.25, 6.9, 1.9); }
  wing(k, { box: [32.9, -58, 37.6, -52.7], eaves: 3.9, rise: 1, roof: 'gable', along: 'x', skin: white, rows: [window(1.3, 1.3, 0.5, { bars: [2, 2] })], step: 2.3, cellar: false, lite: true }, g, d);
}

/** Roofs over the cloister's yard, and the mending room over the walk at its back. */
function cloister(k: MeshKit, g: Ground, d: Detail) {
  const [x0, z0, x1, z1] = [74.95, -39.76, 98.61, -16.31];
  wing(k, { box: [x0, -26.2, 83.1, z1], eaves: 5.1, rise: 1.7, roof: 'gable', along: 'z', skin: white, rows: [window(1.2, 2.2, 0.7, { bars: [3, 3] })], step: 3.2, hide: 'lf', cellar: false, lite: true }, g, d);
  wing(k, { box: [83.1, -21.8, x1, z1], eaves: 4.7, rise: 1.4, roof: 'gable', along: 'x', skin: white, rows: [window(1.2, 2.2, 0.7, { bars: [3, 3] })], step: 3.2, hide: 'lrf', cellar: false, lite: true }, g, d);
  wing(k, { box: [94.4, -26, x1, -21.6], eaves: 3.6, rise: 0.8, roof: 'gable', along: 'z', skin: white, rows: [], hide: 'rf', cellar: false, lite: true }, g, d);
  lean(k, [x0, z0, 92.9, -35.8], 12.1, 13.2, 'back', [window(1.4, 2.4, 0.75, { bars: [3, 3] }), window(5.8, 1.9, 0.7, { bars: [3, 3] }), window(9.9, 1.6, 0.7, { bars: [3, 3] })], g, d);
  lean(k, [93.1, z0, x1, -36], 4.2, 5, 'back', [], g, d);
  // The stack: a square foot, a round shaft of brick, a collar.
  const { x, z, top } = STACK, n = [16, 10, 6][d];
  k.material = 'brick'; k.box(x, z, footOf(g, [x - 2, z - 2, x + 2, z + 2]), 2.4, 1.75, 1.75);
  turned(k, x, z, [[1.5, 2.4], [0.74, top - 1.1], [0.95, top - 0.8], [0.95, top - 0.2], [0.8, top]], n);
  k.material = 'dark'; turned(k, x, z, [[0.8, top], [0, top]], n);
}

/** Long low sheds before the river front, one roof over each, with the gate between them. */
function frontSheds(k: MeshKit, g: Ground, d: Detail) {
  const eaves = 1.9, rise = 1.4, arched = [window(-1.7, 2.4, 0.55, { rise: 0.3, bars: [2, 3], frame: 0.16 })], small = [window(0.55, 0.85, 0.42, { bars: [2, 2], frame: 0.12 })];
  for (const [a, b, z1, rows, step, hide] of [[16.7, 38, 8.2, arched, 3.1, 'r'], [38, 71.8, 8.2, small, 2.1, 'l'], [77.9, 108.5, 6.2, small, 2.1, '']] as const) {
    wing(k, { box: [a, 0.45, b, z1], eaves, rise, roof: 'gable', along: 'x', skin: white, rows, step, hide, faces: { l: [], r: [], b: [] }, cellar: false, lite: true }, g, d);
    if (d === 0) for (let x = a + 1.6; x < b - 1; x += 4.2) skylight(k, x, x + 0.9, [0.45, z1], eaves, rise, d);
  }
  wing(k, { box: [71.8, -0.35, 77.9, 8.8], eaves: 3.3, rise: 1.4, roof: 'gable', along: 'z', skin: white, frontCount: 1, faces: { f: [{ y: -0.2, t: 1.6, w: 1.5, rise: 1.3, frame: 0.3, back: 'dark' }], l: [], r: [] }, hide: 'b', cellar: false, lite: true }, g, d);
}

export const planasMill: Builder = (kit, it, ground, detail) => {
  within(kit, { u: 75, v: 8.8, nx: 0, nz: 1, size: it.size }, ground, (k, g) => {
    wetHalls(k, g, detail); waterYard(k, g, detail); cloister(k, g, detail); frontSheds(k, g, detail);
    // The narrow range that runs north from the cloister on Gröer's plan. Its height is a guess.
    wing(k, { box: [114.5, -27, 135.5, -22], eaves: 8, rise: 1.3, roof: 'gable', along: 'x', skin: white, rows: [window(5.7, 1.2, 0.5, { bars: [2, 2] })], step: 3.4, hide: 'l', faces: { r: [] }, cellar: false, lite: true }, g, detail);
  });
};
