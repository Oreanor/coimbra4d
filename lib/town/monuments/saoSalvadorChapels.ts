import type { Builder, Detail, MeshKit } from '../build.ts';
import { boxFaces, facade, UP, v3 } from './medievalKit.ts';
import { corbels, flight, hole, hood, leanTo, orders, pierced, twin, under, wing, type Box, type Hole } from './medievalParts.ts';
import type { Ground } from '../city.ts';

// What stands round the four bays of São Salvador, in the church's own axes: x along its front, north at the left, z outward.
// Plans SIPA DES.00008343 (gaps1-134, with a scale) and DGEMN about 1930-70 (gaps1-520, each part marked with its century); years from
// SIPA 1599; heights LO-175361 of 2024. Dossier: sites/coimbra-timeline/dossiers/sao-salvador-church/README.md

/** The front of 1179: the door that still stands, in a forepart of its own; the sides of the wall lay a metre further back (gaps1-520, dotted). */
export function saoSalvadorDoor(kit: MeshKit, ground: Ground, detail: Detail) {
  const axis = .445, half = 3.24, back = -.5, front = .65, f = facade(kit, axis, front, 0, 1), foot = under(ground, [-3, -1, 4, 1]);
  const door = hole(0, 4.35, 1.04, 6.12), old = kit.material;
  kit.material = 'stoneOld';
  if (detail) f.panel(-half, half, foot, 7.06, 0); else f.wall(-half, half, foot, 7.06, [door], 10);
  orders(f, door, 3, .27, .34, detail, { shaft: 'stone', back: 'door' });
  hood(f, door, .19, .15, detail, 'stone');
  corbels(f, -half, half, 6.92, detail, { m: 'stone', h: .38, d: .29, shelf: .15, step: .63 });
  kit.material = 'stoneOld';
  for (const s of [-1, 1]) facade(kit, axis + s * half, (front + back) / 2, s, 0).panel((back - front) / 2, (front - back) / 2, foot, 7.06, 0);
  kit.quad(f.at(-half, 7.06, 0), f.at(half, 7.06, 0), f.at(half, 7.35, back - front), f.at(-half, 7.35, back - front), UP);
  for (const s of [-1, 1]) kit.tri(f.at(s * half, 7.06, 0), f.at(s * half, 7.06, back - front), f.at(s * half, 7.35, back - front), v3(s, 0, 0));
  // over it nothing old is left: a pair of lights and two slits by the general rule
  const g = facade(kit, axis, back, 0, 1); twin(g, 0, 1.5, 8.1, 10.1, detail);
  if (detail < 2) { kit.material = 'dark'; for (const s of [-1, 1]) g.fill(hole(s * 4.7, .4, 4.2, 5.7), .04, 5); }
  flight(f, 0, 2.5, 1.04, ground, detail, { landing: .7 });
  kit.material = old;
}

/** A plastered room against the church under one slope, its low side `low`. */
function shed(kit: MeshKit, b: Box, low: 'l' | 'r', y0: number, y1: number, ground: Ground, detail: Detail, holes: Partial<Record<'f' | 'r' | 'b' | 'l', readonly Hole[]>>, shut = '') {
  const foot = under(ground, b);
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    const name = 'frbl'[i] as 'f' | 'r' | 'b' | 'l'; if (shut.includes(name)) continue;
    const list = holes[name]; kit.material = 'white';
    pierced(f, -half, half, foot, y0, list?.length && detail < 2 ? [[...list]] : [], detail, { back: 'dark', trim: 'stone', w: .14, depth: .25 });
  }
  leanTo(kit, b, low, y0, y1, detail, { wall: 'white', over: .3 });
}
const light = (u: number, y0: number, w = .9, h = 1.3) => hole(u, w, y0, y0 + h, .12);

export const saoSalvadorChapels: Builder = (kit, it, ground, detail, year) => {
  const late = it.id === 'sao-salvador-chancel';
  // the chapel of the Barros, 1515; the chapel of São Marcos in the north apse, lengthened in 1540
  shed(kit, [6.9, -15, 11.2, -6.8], 'r', 7.2, 8.9, ground, detail, { f: [light(.6, 5, .7, 1.1)] }, 'l');
  // (the aisle beside it was lower before the church got one roof)
  if (!late) { kit.material = 'white'; facade(kit, 6.9, -10.9, -1, 0).panel(-4.1, 4.1, 7, 8.9, 0); if (year >= 1540) facade(kit, -3.1, -21.55, 1, 0).panel(-1.85, 1.85, 8.25, 9.3, 0); }
  if (year >= 1540) shed(kit, [-6.76, -23.4, -3.1, -19.7], 'l', late ? 7 : 8.25, late ? 8.6 : 9.3, ground, detail, { l: [light(0, 4.4, .6, 1)] }, late ? 'fr' : '');
  // the first vestry towards the square, of the 17th century; São Brás on the north side, 16th to 18th: known by its plan alone
  if (year >= 1650) {
    shed(kit, [6.9, -6.8, 11, -1.5], 'r', 3.7, 4.95, ground, detail, { f: [light(-.2, 1.5, 1.1, 1.3)] }, 'bl');
    // (by 1934 the house beside it, 1100533983, has the chapel within its own outline)
    if (year < 1934) shed(kit, [-10.4, -12.3, late ? -6.76 : -6.02, -9.6], 'l', 5.2, 6.4, ground, detail, {}, 'r');
  }
  if (!late) return;
  // of the 18th century: the deep chancel, the altar of the south apse, the second vestry
  wing(kit, [-3.2, -30.7, 3.1, -19.7], 9.65, 11, ground, detail, { wall: 'white', long: 'z', ends: ['gable', 'open'], faces: 'rbl', windows: '', over: .35 });
  if (detail < 2) {
    // its end is blind; one window in each side, by the steps of the altar (gaps1-520)
    for (const n of [-1, 1]) { const w = facade(kit, n < 0 ? -3.2 : 3.1, -24, n, 0), o = hole(0, .6, 6.6, 8.4); kit.material = 'dark'; w.fill(o, .05, 4); if (!detail) { kit.material = 'stone'; w.surround(o, .14, .07, 4); } }
    const e = facade(kit, -.05, -30.7, 0, -1);
    kit.material = 'stone'; for (const s of [-1, 1]) e.block(s < 0 ? -3.15 : 2.65, s < 0 ? -2.65 : 3.15, under(ground, [-3, -31, 3, -30]), 9.6, 0, .07);
  }
  shed(kit, [3.1, -21.9, 6.9, -19.7], 'r', 8.2, 9.2, ground, detail, {}, 'fl');
  shed(kit, [6.9, -23.1, 11.3, -15], 'r', 5.8, 7.1, ground, detail, { r: [light(-1.9, 3.2), light(1.9, 3.2)] }, 'f');
};
export const SALVADOR_KINDS: Record<string, Builder> = { saoSalvadorChapels };
