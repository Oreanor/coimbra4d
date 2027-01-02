import { VIA_LATINA } from './altaWalk.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { MeshKit as Mesh } from '../../../src/world3d/landmarks/meshKit.ts';
import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { buildCoimbraTower } from '../../../src/world3d/landmarks/coimbraTower.ts';
import { rect, swept, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { carving, curl, leaf } from './carvingTools.ts';
import { APEX, GATE_TOP, gateSill, URNS } from './viaLatinaMarble.ts';
import { GATE } from './viaLatinaSites.ts';
import { library } from './joanina.ts';
import { lawRange, pavilion } from './saoPedro.ts';
import { GATE_AXIS, layGate, NORTH, laid, layNorth, layNorthEast, layPavilion, layWest, layWing } from './palaceLines.ts';
import { ironGate, gateVault } from './portaFerrea.ts';
import { flameUrn } from './flameUrn.ts';
import { escolas } from './escolas.ts';
import { balcony, belfry, boxFaces, crossOn, facade, fan, finial, footOf, front, ledge, pilaster, placeOf, portal, rail, ring, round, scroll, shaped, steps, v3, walling, window, wing, within, type Box, type Complex, type Detail, type Facade, type MeshKit, type Part, type Row, type Skin } from './modernParts.ts';

// Paco das Escolas, the palace the university has had since 1537: eight volumes, each with its own years, drawn in one frame off today's
// outline on the map, in metres, looked at from the open south side: the origin is in the middle of the court's south edge and the front
// looks to 168.2 degrees. So `size` does not stretch them. Heights are off photographs beside the tower, 34 m to its rail (Frith 2627;
// Novais 1930s; air views c. 1935 and 1964 in sites/coimbra-timeline/images).

export const PALACE: Complex = { at: [-18, 234], turn: 168.2, floor: 99.4 };
/**
 * The court is no floor: from the gate, where it is level with the ranges, it falls some 1.9 m to the river wall and the library. An even slope, by the laser survey
 * of 2024 (within 0.1 m); heights over the ranges' floor, in the palace's frame. So the volumes that stand in it have each a floor of their own.
 */
const yard = (x: number, z: number) => -1.74 + 0.0107 * x - 0.0169 * z;
/** The formal garden stands on the Paço's terrace, which can be several metres
 * above the terrain near the retaining walls. Same frame as the palace parts. */
export function courtPlantLevel(x: number, z: number, year: number) {
  if (year < 1870 || (year >= 1945 && year < 2012) || x < -65 || x > 24 || z < 130 || z > 237) return null;
  const a = PALACE.turn * Math.PI / 180, c = -Math.cos(a), s = Math.sin(a);
  const u = c * (x - PALACE.at[0]) - s * (z - PALACE.at[1]);
  const v = s * (x - PALACE.at[0]) + c * (z - PALACE.at[1]);
  const planted = year >= 2012 ? u >= 22 && u <= 29 && v >= -64 && v <= -5 : Math.abs(u - 1.5) <= 21 && Math.abs(v + 48) <= 35;
  return planted ? PALACE.floor + yard(u, v) + 0.1 : null;
}
/** The same for whoever shapes the relief, in the frame of the entry `university`: how far the ground of the court lies under the ranges' floor. */
export function courtFall(x: number, z: number) {
  const { u, v } = PALACE_PARTS.university, a = x + u, b = z + v;
  return a > -31 && a < 34.9 && b > -100.4 && b < 2.4 ? yard(a, b) : 0;
}
/** Where each volume's own front stands in the palace's frame, and its outline: at, turn, size and floor of its entry are placeOf(PALACE, …). */
export const PALACE_PARTS = {
  university: { u: -11.8, v: 2.6, nx: 0, nz: 1, size: [118.4, 123.8, 21] },
  // turned with the front of the great hall behind it (palaceLines.ts); it is drawn straight, from GALLERY
  viaLatina: { u: 3, v: -94.28, nx: -NORTH / Math.hypot(1, NORTH), nz: 1 / Math.hypot(1, NORTH), size: [58, 6.5, 15.5], floor: 99.3 },
  portaFerrea: { u: 45.4, v: -82.5, nx: 1, nz: 0, size: [10.4, 13, 13.5] },
  saoMiguel: { u: -28.8, v: -57.4, nx: 1, nz: 0, size: [37.6, 14.2, 18], floor: 98.3 },
  joanina: { u: -30, v: -25.3, nx: 1, nz: 0, size: [18.2, 35.7, 18], floor: 97.8 },
  universityTower: { u: -29, v: -94.2, nx: 0, nz: 1, size: [6, 6, 34], floor: 99.1 },
  minervaStair: { u: -45.4, v: -7, nx: 0, nz: 1, size: [28, 9.2, 5], floor: 97.5 },
  // two plans put it by the court's south wall, 41.5 by 9.3 m: in its middle (Raul Lino and Luis Benavente, 1934-36; Rosmaninho 2006, fig. 21),
  // 5 m to the west (Vilas Boas 2010, pp. 74 and 80); here half way
  observatory: { u: -3, v: -6.3, nx: 0, nz: -1, size: [41.5, 9.3, 25], floor: 97.7 },
} satisfies Record<string, Part>;
const GALLERY: Part = { u: 3, v: -94, nx: 0, nz: 1, size: [58, 6.5, 15.5], floor: 99.3 };
/** John III, 1950, by Francisco Franco: a `statue` of its own, look.who 'king'. */
export const KING: Part = { u: 2, v: -30, nx: 0, nz: -1, size: [6, 6, 8.5], floor: 98.1 };
/** at, turn, size, floor of each, for data/monuments.json. */
export const palacePlaces = () => Object.fromEntries([...Object.entries(PALACE_PARTS), ['king', KING] as const].map(([id, part]) => [id, placeOf(PALACE, part)]));

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
const UP = v3(0, 1, 0);

/** The row of little merlons along the palace's eaves, on one lip of the cornice. Their backs are seen over the roofs from across the court. */
function teeth(f: Facade, u0: number, u1: number, y: number, detail: Detail) {
  if (detail) return;
  const n = Math.round((u1 - u0) / 0.82), foot = y - .05, q = (a: number, b: number, lo: number, hi: number, d0: number, d1: number, out = f.out) => f.kit.quad(f.at(a, lo, d0), f.at(b, lo, d0), f.at(b, hi, d1), f.at(a, hi, d1), out); // eleven to 9.3 m on the court front (Coimbra 53561373126)
  f.kit.material = 'stone';
  q(u0, u1, foot - .1, foot, .42, .42); q(u0, u1, foot, foot, 0, .42, UP); q(u0, u1, foot - .1, foot - .1, 0, .42, v3(0, -1, 0));
  for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * (u1 - u0) / n; f.block(u - 0.28, u + 0.28, foot, y + 0.95, 0.05, 0.42, true, false); q(u - .28, u + .28, foot, y + .95, .05, .05, f.out.clone().negate()); }
}

/** A door of the great hall and the barred window with balusters over it: heights from DES.00041363, forms from Bonney's front view of 1940 (world-309). The scrolls on the lintel are left plain. */
function hallDoor(f: Facade, u: number, y0: number, detail: Detail) {
  const { kit } = f, n = detail ? 3 : 9, door = { u, half: 1.03, y0, spring: 7.1, rise: .25 }, light = { u, half: .63, y0: 8.08, spring: 10.25, rise: .2 };
  kit.material = 'door'; f.fill(door, .06, n);
  kit.material = 'glass'; f.fill(light, .06, n);
  kit.material = 'stone'; f.surround(door, .25, .14, n); f.surround(light, .22, .14, n);
  f.block(u - 1.4, u + 1.4, 7.6, 7.74, 0, .24); f.block(u - .85, u + .85, 7.96, 8.1, 0, .36); f.block(u - .18, u + .18, 7.3, 7.96, 0, .3);
  f.block(u - .85, u + .85, 8.86, 8.98, .08, .34);
  if (detail) { f.panel(u - .8, u + .8, 8.1, 8.86, .2); return; }
  for (let i = 0; i < 5; i++) { const p = f.at(u + (i - 2) * .31, 0, .21); turned(kit, p.x, p.z, [[.09, 8.1], [.045, 8.2], [.1, 8.42], [.05, 8.7], [.09, 8.86]], 6); }
  kit.material = 'door'; f.block(u - .02, u + .02, y0, 7.33, .06, .1);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) f.block(u + s * .52 - .32, u + s * .52 + .32, y0 + .25 + i * 1.1, y0 + 1.12 + i * 1.1, .06, .13);
  kit.material = 'ironWhite';
  for (const x of [-.31, 0, .31]) f.panel(u + x - (x ? .018 : .035), u + x + (x ? .018 : .035), 8.98, 10.42, .09);
  for (const y of [9.35, 9.68, 10.01]) f.panel(u - .63, u + .63, y - .018, y + .018, .095);
  f.panel(u - .63, u + .63, 10.22, 10.29, .1);
}

/** The arches under the north passage: after Elsden's works of the 1770s (no exact year is known), so not yet in 1777. */
const ARCHES = 1778;
/** The passage between two towers of the north front: three arches on piers down to the ground, over them a row of doors on balconies, merlons at the top. */
function passage(kit: MeshKit, a: readonly [number, number], b: readonly [number, number], ground: (x: number, z: number) => number, detail: Detail, doors: number, out: number, deep: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n: [number, number] = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], half = len / 2 - 1.6, top = 11.35, sill = 6.1;
  const f = facade(kit, mid[0] + n[0] * out, mid[1] + n[1] * out, n[0], n[1]), foot = footOf(ground, [Math.min(a[0], b[0]), Math.min(a[1], b[1]) - 3, Math.max(a[0], b[0]), Math.max(a[1], b[1])]), bay = half * 2 / 3;
  const arches = [-1, 0, 1].map((k) => ({ u: k * bay, half: bay / 2 - 0.5, y0: foot, spring: sill - 0.45 - (bay / 2 - 0.5) * 0.62, rise: (bay / 2 - 0.5) * 0.62 }));
  if (detail === 2) { // from far off a plain block with dark arches
    kit.material = 'white'; f.block(-half, half, foot, top, -deep, 0); kit.material = 'stoneDark'; for (const o of arches) f.panel(o.u - o.half, o.u + o.half, foot, o.spring + o.rise * 0.8, 0.05); kit.material = 'glass'; f.panel(-half + 1, half - 1, sill + 0.6, sill + 2.8, 0.05);
    return;
  }
  kit.material = 'white'; f.wall(-half, half, foot, sill, arches, [8, 4][detail], { depth: deep, reveal: 'white' });
  front(f, -half, half, sill, top, [window(sill + 0.2, 2.9, 0.62, { bars: [2, 4], rail: detail === 0, head: 'ledge', frame: 0.16 })], WHITE, detail, { n: doors, cellar: false, far: 3 });
  kit.material = 'white'; for (const s of [-1, 1]) kit.quad(f.at(s * half, foot, 0), f.at(s * half, top, 0), f.at(s * half, top, -deep), f.at(s * half, foot, -deep), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  kit.material = 'stone'; kit.quad(f.at(-half, top, 0), f.at(half, top, 0), f.at(half, top, -deep), f.at(-half, top, -deep), UP);
  ledge(f, -half, half, sill - 0.28, sill, 0.18, detail); ledge(f, -half, half, top - 0.5, top, 0.2, detail);
  for (const k of [-0.5, 0.5]) {
    kit.material = 'stoneDark'; f.block(k * bay - .5, k * bay + .5, foot, arches[0].spring, 0, .08);
    kit.material = 'stone'; f.block(k * bay - .63, k * bay + .63, arches[0].spring - .3, arches[0].spring, 0, .2);
  }
  teeth(f, -half, half, top, detail);
}

/** university: the palace's ranges round its court: great hall, rectory, law school, S. Pedro; the court with its walls over the river. */
export const university: Builder = (own, it, land, detail, year) => within(own, PALACE_PARTS.university, land, (kit, ground) => {
  const T = detail === 2, far = 3;
  // the court: gravel, with a stone walk along its sides, held up by a wall over the river and one over the lane under the library
  escolas(kit, yard, detail, year);
  walling(kit, [-31.6, 2.6], [34.9, 2.6], 0.7, ground, 'white', detail, { top: [yard(-31.6, 2.6) + 0.95, yard(34.9, 2.6) + 0.95], cope: 'stone' });
  // open where Minerva's stair comes up
  const west: [number, number, number][] = T ? [[-38.8, 2.6, 0]] : [[-38.8, -16.2, 0.95], [-16.2, -7, year >= 1691 ? -0.02 : 0.95], [-7, 2.6, 0.95]];
  for (const [a, b, top] of west) walling(kit, [-31.4, a], [-31.4, b], 0.7, ground, 'white', detail, { top: [yard(-31.4, a) + top, yard(-31.4, b) + top], cope: 'stone' });
  // the great hall under its high roof, and the range to the corner; their fronts look on the gallery of the Via Latina
  const arched = year >= ARCHES;
  laid(kit, layNorth, ground, (kit, ground) => {
  // LiDAR 2024 and DES.00041357: the hall's roof is steep, 22 m to its ridge, and runs to 7 m past the portico's middle.
  wing(kit, { box: [-34, -116.6, 7, -100.4], eaves: 12.2, rise: 9.7, roof: 'none', skin: WHITE, step: 4.4, faces: { b: arched ? [] : [window(1.4, 1.2, .45, { minor: true }), window(6.4, 2.2)] }, bands: [[11.2, .35, .12]], hide: 'lf', cellar: false, far }, ground, detail);
  { const f = facade(kit, -13.5, -116.6, 0, -1); kit.material = 'white'; f.panel(-20.5, 20.5, footOf(ground, [-34, -116.6, 7, -100.4]), 12.2, 0); }
  // Glazed since it was made, says the letter of 1773; still dark beside its neighbours about 1870 (dossiers/joanina.md).
  kit.material = year < 1900 ? 'tileSheen' : 'tile'; steepRoof(kit, -31, -116.9, 7.5, -101.5, 12.2, 22.1, 'x', [6, 6]);
  kit.material = 'stone'; kit.quad(v3(-34, 12.2, -101.5), v3(7, 12.2, -101.5), v3(7, 12.2, -100.4), v3(-34, 12.2, -100.4), UP);
  kit.material = 'tile'; kit.quad(v3(-34, 12.19, -116.6), v3(-30, 12.19, -116.6), v3(-30, 12.19, -101.5), v3(-34, 12.19, -101.5), UP);
  });
  laid(kit, layNorthEast, ground, (kit, ground) => {
  wing(kit, { box: [7, -115.6, 36, -100.4], eaves: 11.9, rise: 0, roof: 'none', skin: WHITE, step: 4.4, faces: { b: [window(-1.2, 1.5, .5, { minor: true }), window(2.3, 2.1), window(6.35, 2.8, .65, { rail: true, head: 'ledge' })] },
    bands: [[11, .35, .12]], hide: 'lrf', cellar: false, far: 2, leave: (_, u) => arched && 21.5 - u < 17 }, ground, detail);
  // Its ridge comes down in a hip at either end: to the hall's roof, and to the valley of the pavilion's two.
  kit.material = 'tile'; steepRoof(kit, 4.5, -115.9, 38.5, -100.1, 11.9, 17.3, 'x', [6, 7.2]);
  });
  laid(kit, layNorth, ground, (kit, ground) => {
  // DES.00041363. Only the east half repeats the upper axes on the
  // gallery itself. West of the portico the wall is blind past the door.
  const hall = facade(kit, 0, -100.4, 0, 1), foot = footOf(ground, [-34, -101, 36, -100.4]);
  const upper = window(7.97, 2, .71, { bars: [4, 5], head: 'ledge' });
  for (const [a, b, h, east] of [[-22.9, .1, 12.2, 0], [11.1, 27.35, 11.9, 1]]) {
    const lower = window(3.66, 2.49, .69, east ? { bars: [4, 5] } : { back: 'door', only: i => i === 0 });
    front(hall, a, b, foot, h, [lower, upper], WHITE, detail, { n: 5, cellar: false, far: 2 });
  }
  // over the flights at either end: a glazed door with a round light, a panelled door with a window
  if (!T) front(hall, -26, -22.9, foot, 12.2, [window(4.1, 2.4, .68, { bars: [2, 3] }), window(8.9, 1.15, .62, { rise: .62, bars: [3, 1] })], WHITE, detail, { n: 1, cellar: false, far: 1 });
  if (!T) front(hall, 27.35, 30.65, foot, 11.9, [window(3.66, 2.9, .72, { back: 'door' }), window(8.6, 2.1, .6, { bars: [4, 4] })], WHITE, detail, { n: 1, cellar: false, far: 1 });
  kit.material = 'white';
  for (const [a, b, h] of T ? [[-34, 7, 12.2], [7, 36, 11.9]] : [[-34, -26, 12.2], [.1, 7, 12.2], [7, 11.1, 11.9], [30.65, 36, 11.9]]) hall.panel(a, b, foot, h, T ? -.03 : 0);
  if (!T) {
    kit.material = 'stone';
    ledge(hall, -34, 7, 11.78, 12.2, .25, detail);
    ledge(hall, 7, 36, 11.48, 11.9, .25, detail);
  }
  });
  laid(kit, layNorthEast, ground, (kit, ground) => {
  // its end stands 2.6 m past the corner pavilion, over the easternmost tower
  { const f = facade(kit, 36, -115.3, 1, 0); kit.material = 'white'; f.panel(-2.6, .3, footOf(ground, [35, -115.6, 36, -113]), 11.9, 0); kit.material = 'stone'; if (!T) { ledge(f, -1.3, .3, 11, 11.35, 0.12, detail); ledge(f, -1.3, .3, 11.48, 11.9, 0.25, detail); } }
  });
  laid(kit, layNorth, ground, (kit) => {
  teeth(facade(kit, -15.5, -100.4, 0, 1), -10.5, 13.8, 12.2, detail); teeth(facade(kit, 20, -100.4, 0, 1), -8.8, 12, 11.9, detail);
  });
  laid(kit, layWest, ground, (kit, ground) => {
  // the ranges round the small court in the north-west: rectory, then the law school
  ring(kit, {
    // DES.00041360 gives 45 m of west front and nine axes. South of it stand only low rooms and the chapel.
    box: [-71, -121.2, -31, -73.8], court: [-55, -105, -43.4, -89.6], eaves: 12.2, rise: 6, step: 5.07, skin: WHITE, rows: [], cellar: false, hide: 'r',
    // Five by four openings on DES.00041334. Portugal-174 shows the
    // proposal for the windows above the cloister, not a second arcade.
    arcades: T ? [] : [{ step: 3, spring: 2.35, rise: 1.22, top: 4.1, w: 1.28, deep: 2.3 }],
    innerStep: 3.8, inner: T ? [] : [window(4.85, 2.1, .6, { head: 'ledge' }), window(8.67, 1.74, .6)],
    bands: [[4.6, 0.3, 0.12], [11.2, 0.35, 0.12]], quoins: 0.9,
    faces: {
      l: [window(-3.2, 1.95, .53, { only: i => i < 5, minor: true }), window(1.5, 1.86, .65, { only: i => i > 0 }), window(6.2, 2.94, .74)],
      b: [window(-3.4, 1.92, .63), window(1.1, 1.85, .62), window(5.8, 3.1, .78, { bars: [4, 4] })],
    }, leave: (face, u) => face === 'b' && u > -5, far: T ? 2 : far,
  }, ground, detail);
  // DES.00041357. The only four paired axes on the court return are
  // between the ornate door and the clock tower. Keep both ends blank.
  const westFace = facade(kit, -31, 0, 1, 0), base = footOf(ground, [-32, -121.2, -31, -57]);
  kit.material = 'white';
  westFace.panel(75.5, 75.95, base, 12.2, 0); westFace.panel(95.35, 121.2, base, 12.2, 0);
  front(westFace, 75.95, 95.35, base, 12.2, [window(1, 1.6, .56), window(4.14, 3.04, .74, { head: 'ledge', bars: [3, 5] })],
    WHITE, detail, { n: 4, far: 1, cellar: false });
  if (!T) { kit.material = 'stone'; ledge(westFace, 75.5, 100.4, 11.76, 12.2, .24, detail); }
  if (!T) { const f = facade(kit, -31, -73.5, 1, 0); // Coimbra (53561373126): the door stands on the pavement, a glazed light opens on a stone balustrade over it.
    portal(f, { half: .82, top: 2.25, beam: 3.3, y0: -.8, gable: 'none', columns: 0 }, 'stone', detail);
    portal(f, { half: .78, top: 6.45, rise: .75, beam: 7.75, y0: 3.75, gable: 'round', columns: 0 }, 'stone', detail);
    kit.material = 'stone'; f.block(-1.9, 1.9, 3.45, 3.75, 0, .95);
    if (detail === 0) {
      for (const u of [-1.3, 1.3]) f.block(u - .16, u + .16, 2.7, 3.45, 0, .6);
      f.block(-1.9, 1.9, 4.6, 4.75, .72, .95);
      for (let i = 0; i <= 10; i++) { const p = f.at(-1.75 + i * .35, 0, .84), wide = i % 5 ? .06 : .11; turned(kit, p.x, p.z, [[wide, 3.75], [wide * 1.5, 4.05], [wide, 4.6]], 5); }
      for (const s of [-1, 1]) { f.block(Math.min(s * 1.68, s * 1.9), Math.max(s * 1.68, s * 1.9), 4.6, 4.75, 0, .95); f.block(Math.min(s * 1.72, s * 1.86), Math.max(s * 1.72, s * 1.86), 3.75, 4.6, .1, .22); }
      kit.material = 'glass'; f.fill({ u: 0, half: .7, y0: 3.85, spring: 6.4, rise: .7 }, .12, 6);
      kit.material = 'white'; for (const u of [-.35, 0, .35]) f.panel(u - .025, u + .025, 3.85, 6.4 + (u ? .605 : .7), .16);
      for (const y of [4.6, 5.3, 6, 6.4]) f.panel(-.7, .7, y - .025, y + .025, .16);
    }
  }
  teeth(facade(kit, -31, -88, 1, 0), -11.6, 11.8, 12.2, detail);
  teeth(facade(kit, -58, -121.2, 0, -1), -11.8, 12.8, 12.2, detail);
  });
  laid(kit, layWing, ground, (k, land) => lawRange(k, land, (x, z) => yard(...layWing(x, z)), detail, year));
  laid(kit, layPavilion, ground, (k, land) => { pavilion(k, land, detail); teeth(facade(k, 32.4, -102, -1, 0), -1.4, 11.6, 12.5, detail); });
  lowRooms(kit, ground, detail, year);
  // the east wing's roof runs on to the chapel's, under one ridge
  kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(v3(-36.8 + s * 6.25, 12.22, -75.7), v3(-36.8, 18.22, -75.7), v3(-36.8, 18.22, -82.5), v3(-36.8 + s * 6.25, 12.22, -82.5), v3(s, 1, 0));
  // the north: merlons along the eaves; between the round towers (older than all this: a volume of their own, alcacova 'towers') a passage built out on nine arches
  const N = [-43.1, -22.5, -2.8, 16.5], Z = [-121.5, -119.8, -118, -116.6];
  laid(kit, layNorthEast, ground, (kit) => { teeth(facade(kit, 27, -115.6, 0, -1), -5.2, 7.8, 11.9, detail); if (!arched) teeth(facade(kit, 11, -115.6, 0, -1), -5.4, 4, 11.9, detail); });
  if (!arched) laid(kit, layNorth, ground, (kit) => teeth(facade(kit, -16.5, -116.6, 0, -1), -17.3, 14, 12.2, detail));
  for (let i = 0; i < 3 && arched; i++) {
    passage(kit, [N[i], Z[i]], [N[i + 1], Z[i + 1]], ground, detail, [6, 5, 6][i], [1.75, .1, .5][i], [2.8, 3.2, 4.9][i]);
    // Narrow lights recessed behind the arcade. Place them within
    // each clear span, not on the axes of a different range behind it.
    if (!T) for (let k = -1; k <= 1; k++) {
      const x = (N[i] + N[i + 1]) / 2 + k * (N[i + 1] - N[i] - 3.2) / 3;
      const z = x < -31 ? -121.2 : x < 7 ? layNorth(x, -116.6)[1] : layNorthEast(x, -115.6)[1];
      const f = facade(kit, x, z, 0, -1);
      for (const y of [-1, 2.35]) {
        if (ground(x, z - .4) > y || (y < 0 && k === 0 && i === 1)) continue;
        kit.material = 'stone'; f.panel(-.75, .75, y - .15, y + 1.68, .06);
        kit.material = 'glass'; f.panel(-.57, .57, y, y + 1.52, .09);
        kit.material = 'white'; f.panel(-.03, .03, y, y + 1.52, .12); f.panel(-.57, .57, y + .73, y + .79, .12);
      }
    }
  }
  if (!T) { const f = facade(kit, -58, -121.2, 0, -1); kit.material = 'stone'; f.block(-11.8, 12.9, 9.55, 9.8, 0, 0.7); rail(f, -11.8, 12.9, 9.8, 0.95, 0.6, 'iron', detail, false); }
});

/** An iron rail from one height to another along a face. */
function slant(f: Facade, u0: number, y0: number, u1: number, y1: number, h: number, d: number, detail: Detail) {
  if (detail === 2) return;
  const { kit, at, out } = f, y = (t: number) => y0 + (y1 - y0) * t, u = (t: number) => u0 + (u1 - u0) * t, both = (a: number, b: number, lo: number, hi: number) => { for (const s of [1, -1]) kit.quad(at(u(a), y(a) + lo, d + s * 0.02), at(u(b), y(b) + lo, d + s * 0.02), at(u(b), y(b) + hi, d + s * 0.02), at(u(a), y(a) + hi, d + s * 0.02), out.clone().multiplyScalar(s)); };
  kit.material = 'iron'; both(0, 1, h - 0.07, h); if (!detail) both(0, 1, 0.12, 0.17);
  if (detail) return;
  // the same lyres as along the gallery, sheared to the flight (Bonney, world-309)
  const m = Math.max(1, Math.round(Math.abs(u1 - u0) / .56)), line = [[0, .08], [.39, .37], [.43, .52], [.37, .65], [0, .91]], w = .026 / Math.abs(u1 - u0);
  for (let i = 0; i < m; i++) for (const s of [-1, 1]) for (let j = 1; j < line.length; j++) {
    const point = (k: number, side: number) => { const t = (i + .5 + s * line[k][0]) / m + side * w; return at(u(t), y(t) + line[k][1] * h / .95, d); };
    for (const o of [out, out.clone().negate()]) kit.quad(point(j - 1, -1), point(j - 1, 1), point(j, 1), point(j, -1), o);
  }
}

/** The inner face of a wall with arches, seen from under its ceiling and through the arches over against it. */
function arcadeBack(f: Facade, a: number, b: number, top: number, arches: readonly { u: number; half: number; y0: number; spring: number; rise: number }[], depth: number, n: number) {
  const { kit, at } = f, back = f.out.clone().negate(), piece = (u0: number, y0: number, u1: number, y1: number) => kit.quad(at(u0, y0, -depth), at(u1, y1, -depth), at(u1, top, -depth), at(u0, top, -depth), back);
  let from = a;
  for (const o of arches) {
    piece(from, o.y0, o.u - o.half, o.y0); from = o.u + o.half;
    const line = [[-o.half, o.spring], ...Array.from({ length: n }, (_, k) => { const w = Math.PI * (k + 1) / n; return [-Math.cos(w) * o.half, o.spring + Math.sin(w) * o.rise]; })];
    for (let k = 0; k < n; k++) piece(o.u + line[k][0], line[k][1], o.u + line[k + 1][0], line[k + 1][1]);
  }
  piece(from, arches[0].y0, b, arches[0].y0);
}

/** Curved lozenges between two rails, visible on world-82 and heritage at 00:16. */
function galleryRail(f: Facade, a: number, b: number, y: number, d: number, detail: Detail) {
  if (detail) return rail(f, a, b, y, .95, d, 'iron', detail, false);
  const { kit, at } = f, n = Math.round((b - a) / .56), pitch = (b - a) / n;
  kit.material = 'iron';
  for (const h of [.07, .91]) f.block(a, b, y + h - .036, y + h + .036, d - .045, d + .045);
  for (let i = 0; i < n; i++) {
    const u = a + (i + .5) * pitch;
    for (const s of [-1, 1]) {
      const line = [[0, .08], [.39, .37], [.43, .52], [.37, .65], [0, .91]];
      for (let j = 1; j < line.length; j++) {
        const point = (k: number, side: number) => at(u + s * line[k][0] * pitch + side * .026, y + line[k][1], d);
        const q = [point(j - 1, -1), point(j - 1, 1), point(j, 1), point(j, -1)] as const;
        kit.quad(...q, f.out);
        kit.quad(...q, f.out.clone().negate());
      }
    }
  }
}

/**
 * viaLatina: the gallery before the great hall. look.state 'old': on arches, as the Manueline one was (the measurement of 1522 in Pimentel,
 * A Morada da Sabedoria, p. 319: a gallery on five arches; what was over them is guessed); none: the present one, the portico with
 * Claude Laprade's group of 1700-02 behind three arches, Joseph I's arms in the gable since the 1770s.
 */
export const viaLatina: Builder = (own, it, land, detail, year = 2026) => within(own, GALLERY, land, (kit) => {
  // The portico stands nearer the gate than the tower: the survey of 2024 and DES.00041335. Where the first stair stood is not known.
  const old = it.look?.state === 'old', from = -26, to = 32, cx = old ? 1 : VIA_LATINA.cx + 3, reach = VIA_LATINA.reach, deck = 3.6, T = detail === 2, face = facade(kit, 0, -97.2, 0, 1), gap: [number, number] = old ? [cx - 3, cx + 3] : [cx - reach, cx + reach];
  /** where the arched bays over the end flights stop, and the middle of each flight: the parapets of 9.2 m in the survey of 2024 */
  const bays = [-22.3, 27.3], ends = [-24.4, 29];
  const slab = (y: number, matter: string, down = false, a = from, b = to) => { kit.material = matter; kit.quad(v3(a, y, -100.7), v3(b, y, -100.7), v3(b, y, -97), v3(a, y, -97), down ? v3(0, -1, 0) : UP); };
  if (old) front(face, from, to, -1.5, deck, [{ y: 0.05, t: 1.7, w: 1.35, rise: 0.8, back: 'stoneDark', frame: 0.25 }], WHITE, detail, { step: 4.1, cellar: false, inset: 0.7, hide: (u) => Math.abs(u - cx) < 4 });
  else {
    // The two flights against the end walls flank the low barred lights.
    // DES.00041363 and 40837, Chiado 596 and Novais (makers-107).
    for (const [a, b, doors] of [[-22.9, -7.7, [0, 3]], [13.6, 27.2, [3]]] as const) {
      front(face, a, b, -1.5, deck, [window(.62, 1.79, .76, { rise: .24, bars: [4, 5], only: i => !(doors as readonly number[]).includes(i) })], WHITE, detail, { n: 4, cellar: false, far: 2 });
      for (const door of doors) portal(face, { u: a + (b - a) * (door + .5) / 4, half: .76, top: 2.22, beam: 2.82, columns: 0, gable: 'none' }, 'stone', detail);
    }
    kit.material = 'white'; for (const [a, b] of [[from, -22.9], [-7.7, 13.6], [27.2, to]]) face.panel(a, b, -1.5, deck, 0);
  }
  kit.material = 'white';
  for (const [u, s] of [[from, -1], [to, 1]]) kit.quad(v3(u, -1.5, -100.7), v3(u, deck, -100.7), v3(u, deck, -97.2), v3(u, -1.5, -97.2), v3(s, 0, 0));
  slab(deck, 'paving');
  const posts = (each: (u: number) => void) => { if (!old) return [-19.9, -17.5, -15, -12.6, -10.1, -7.6, 16.3, 18.1, 20, 21.8, 23.7, 25.5].forEach(each); for (const [a, b] of [[from, gap[0]], [gap[1], to]]) for (let i = 0, n = Math.round((b - a) / 3.3); i <= n; i++) each(a + 0.25 + (b - a - 0.5) * i / n); };
  for (const [a, b] of [[from, gap[0]], [gap[1], to]]) {
    if (old) rail(face, a, b, deck, .95, -.12, 'timber', detail, false);
    else {
      galleryRail(face, Math.max(a, bays[0]), Math.min(b, bays[1]), deck, -.12, detail);
    }
  }
  if (old) {
    // posts under a lean-to roof, one straight stair in the middle
    kit.material = 'timber'; if (!T) posts((u) => { if (detail) face.panel(u - 0.1, u + 0.1, deck, 6.9, -0.12); else kit.box(u, -97.4, deck, 6.9, 0.1, 0.1, [false, false]); });
    kit.material = 'tile'; kit.quad(v3(from, 6.9, -96.8), v3(to, 6.9, -96.8), v3(to, 7.75, -100.7), v3(from, 7.75, -100.7), v3(0, 1, 0.3));
    if (!T) { kit.material = 'timber'; kit.quad(v3(from, 6.85, -96.8), v3(to, 6.85, -96.8), v3(to, 7.65, -100.7), v3(from, 7.65, -100.7), v3(0, -1, -0.3)); for (const [u, s] of [[from, -1], [to, 1]]) kit.tri(v3(u, 6.9, -96.8), v3(u, 6.9, -100.7), v3(u, 7.75, -100.7), v3(s, 0, 0)); }
    kit.material = 'stone'; steps(facade(kit, cx, -97.2, 0, 1), 0, 2.6, deck, () => 0, detail, { landing: 0.6, run: 0.3, rise: 0.17, spread: false });
    return;
  }
  // The walk over the gallery stops at the portico, which is open up to its ceiling. DES.00041363 and the survey of 2024:
  // its floor 7.9, the terraces over the ends 8.2, their parapets 9.3 m.
  const soffit = 7.2, walk = 7.9, terrace = 8.2;
  for (const [a, b] of [[bays[0], cx - 6], [cx + 6, bays[1]]]) {
    slab(walk, 'stone', false, a, b); if (!T) slab(soffit, 'plaster', true, a, b);
    kit.material = 'stone'; face.block(a, b, soffit, 7.45, -.3, .1); face.block(a, b, 7.45, walk, -.3, .28);
    if (!T) kit.quad(v3(a, soffit, -97.5), v3(b, soffit, -97.5), v3(b, walk, -97.5), v3(a, walk, -97.5), v3(0, 0, -1));
    for (const [u, s] of [[a, -1], [b, 1]]) kit.quad(v3(u, soffit, -100.7), v3(u, walk, -100.7), v3(u, walk, -97), v3(u, soffit, -97), v3(s, 0, 0));
  }
  for (const [a, b] of [[bays[0], cx - 6.3], [cx + 6.3, bays[1]]]) galleryRail(face, a, b, walk, .1, detail);
  // an arch under a plain parapet over each end flight
  for (const [a, b, u] of [[from, bays[0], ends[0]], [bays[1], to, ends[1]]]) {
    const arch = { u, half: 1.1, y0: deck, spring: 6.5, rise: 1.1 };
    slab(terrace, 'stone', false, a, b); kit.material = 'stone';
    if (T) { face.panel(a, u - 1.1, deck, 8.1, .02); face.panel(u + 1.1, b, deck, 8.1, .02); face.block(a, b, 8.1, 9.3, -.3, .27); continue; }
    slab(walk, 'plaster', true, a, b); kit.material = 'stone';
    face.wall(a, b, deck, 8.1, [arch], detail ? 4 : 9, { depth: .4, reveal: 'stone' });
    arcadeBack(face, a, b, 8.1, [arch], .4, detail ? 4 : 9);
    if (!detail) { face.surround(arch, .2, .06, 9); for (const s of [-1, 1]) face.block(u + s * 1.24 - .17, u + s * 1.24 + .17, 6.36, 6.52, 0, .11); }
    for (const [p, s] of [[a, -1], [b, 1]]) kit.quad(v3(p, deck, -97.6), v3(p, 8.1, -97.6), v3(p, 8.1, -97.2), v3(p, deck, -97.2), v3(s, 0, 0));
    // the side of the terrace over the lower walk
    const p = a === from ? b : a, s = a === from ? 1 : -1; kit.quad(v3(p, soffit, -100.7), v3(p, terrace, -100.7), v3(p, terrace, -97.2), v3(p, soffit, -97.2), v3(s, 0, 0)); kit.quad(v3(p, soffit, -100.7), v3(p, walk, -100.7), v3(p, walk, -97.6), v3(p, soffit, -97.6), v3(-s, 0, 0));
    face.block(a, b, 8.1, 8.4, -.36, .28); face.block(a, b, 8.4, 9.2, -.3, .14); face.block(a, b, 9.2, 9.3, -.36, .24);
    kit.quad(v3(a, terrace, -97.56), v3(b, terrace, -97.56), v3(b, 9.3, -97.56), v3(a, 9.3, -97.56), v3(0, 0, -1));
  }
  if (!T) for (const u of gap) { kit.material = 'stone'; face.block(u - .3, u + .3, deck, soffit, -.6, .06); face.block(u - .3, u + .3, walk, 9, -.3, .3); finial(kit, u, -97.2, 9, .9, detail, true); }
  if (!T) posts((u) => { kit.material = 'stone'; if (detail) { face.panel(u - 0.13, u + 0.13, deck, soffit, -0.12); return; } face.block(u - 0.22, u + 0.22, deck, deck + 0.95, -0.34, 0.1); turned(kit, u, -97.32, [[0.18, 4.55], [0.14, 6.9], [0.24, soffit]], 8); });
  // three arches under a gable before the doors of the great hall
  // Heights from the survey of 2024 (ridge 15.6), DES.00041363 and Bonney's front view of 1940 (world-309).
  const z0 = -96.3, p = facade(kit, cx, z0, 0, 1), h = 6.1, D = 4.4, spring = 9.32, wallTop = 11.45, ceiling = 11.1, eaves = 12.1, tip = 12.35, ridge = 15.6;
  const arches = [-4.01, 0, 4.01].map((u) => ({ u, half: u ? 1.3 : 1.36, y0: deck, spring, rise: u ? 1.34 : 1.38 }));
  kit.material = 'stone';
  p.panel(-h, h, -1, deck, 0);
  p.wall(-h, h, deck, wallTop, arches, detail ? 4 : 10, T ? { back: 'stoneDark', depth: 0.3 } : { depth: 0.75, reveal: 'stone' });
  if (!T) {
    arcadeBack(p, -h, h, ceiling, arches, .75, detail ? 4 : 10);
    for (const o of arches) galleryRail(p, o.u - o.half, o.u + o.half, deck, -.3, detail);
  }
  for (const s of [-1, 1]) {
    const g = facade(kit, cx + s * h, z0 - D / 2, s, 0);
    kit.material = 'stone'; g.panel(-D / 2, D / 2, -1, deck, 0);
    g.wall(-D / 2, D / 2, deck, wallTop, [{ u: s * 0.35, half: 1.15, y0: deck, spring, rise: 1.15 }], detail ? 3 : 8, { depth: 0.6, reveal: 'stone', ...(T ? { back: 'stoneDark' } : {}) });
    if (!T) arcadeBack(g, -D / 2, D / 2, ceiling, [{ u: s * .35, half: 1.15, y0: deck, spring, rise: 1.15 }], .6, detail ? 3 : 8);
    for (const u of [2.02, 5.68]) pilaster(p, s * u, 0.4, deck, wallTop, 0.18, detail);
  }
  kit.material = 'stone';
  swept(kit, rect(cx - h, z0 - D, cx + h, z0), [[0, 11.4], [0.12, 11.4], [0.12, 11.68], [0.45, 11.86], [0.45, eaves]]);
  shaped(p, 0, [[h + 0.45, eaves], [h + 0.45, tip], [0, ridge]], -D - 1, T ? .4 : .05);
  if (!T) {
    // the raking cornice stands out over the tympanum; the inner pilasters run up into it
    const k = (ridge - tip) / (h + .45), low = (u: number) => ridge - .42 - k * u;
    for (const s of [-1, 1]) {
      const a = h + .45, b = (ridge - .42 - eaves) / k, q = (u: number, y: number, d: number) => p.at(s * u, y, d), up = v3(s * k, 1, 0);
      kit.quad(q(b, eaves, .45), q(a, eaves, .45), q(a, tip, .45), q(b, ridge - k * b, .45), p.out);
      kit.quad(q(b, eaves, .45), q(b, ridge - k * b, .45), q(0, ridge, .45), q(0, ridge - .42, .45), p.out);
      kit.quad(q(a, eaves, .05), q(a, eaves, .45), q(a, tip, .45), q(a, tip, .05), v3(s, 0, 0));
      kit.quad(q(a, tip, .05), q(a, tip, .45), q(0, ridge, .45), q(0, ridge, .05), up);
      kit.quad(q(b, eaves, .05), q(b, eaves, .45), q(0, ridge - .42, .45), q(0, ridge - .42, .05), up.clone().negate());
      p.block(s * 2.02 - .36, s * 2.02 + .36, eaves, low(2.38), .05, .2);
    }
  }
  if (!T) {
    kit.material = 'plaster'; kit.quad(v3(cx - h, ceiling, z0 - 0.7), v3(cx + h, ceiling, z0 - 0.7), v3(cx + h, ceiling, -100.6), v3(cx - h, ceiling, -100.6), v3(0, -1, 0));
    kit.material = 'paving'; kit.quad(v3(cx - h, deck + 0.02, z0), v3(cx + h, deck + 0.02, z0), v3(cx + h, deck + 0.02, -97.2), v3(cx - h, deck + 0.02, -97.2), UP);
    // The marbles are meshes of their own near at hand, see viaLatinaMarble.ts. Their masses serve the distance.
    kit.material = 'marble'; p.block(-.34, .34, ridge - .25, APEX.y - .095, -.34, .28); kit.quad(p.at(-.34, ridge - .25, -.34), p.at(.34, ridge - .25, -.34), p.at(.34, APEX.y - .095, -.34), p.at(-.34, APEX.y - .095, -.34), p.out.clone().negate());
    if (detail) {
      shaped(p, 0, [[.6, 12.4], [1.2, 12.8], [1.05, 13.6], [.35, 14.5]], .05, .3);
      for (const s of [-1, 1]) shaped(p, s * 3.05, [[.5, 12.45], [.6, 12.8], [.3, 13.15]], .05, .2);
      const top = p.at(0, 0, APEX.z); robed(kit, top.x, top.z, APEX.y, 1.64, detail);
    }
    // the urns too, in the smooth stone: the walling would lay its joints over them
    kit.material = 'kerb'; if (detail) for (const [u, y] of URNS.at) flameUrn(kit, cx + u, z0 + URNS.z, y, detail);
    // two doors with windows over them, and between them the group: a medallion held up by Justice and Fortitude
    const back = facade(kit, cx, -100.4, 0, 1);
    for (const s of [-1, 1]) hallDoor(back, s * 3.83, deck, detail);
    if (detail) {
      kit.material = 'marble'; shaped(back, 0, [[1.27, deck], [1.27, 5.1], [1, 5.2], [1, 9.1], [1.38, 9.4], [.8, 10], [.35, 10.6]], 0, 1.05);
      kit.material = 'stoneDark'; back.fill({ u: 0, half: .5, y0: 6.9, spring: 7.5, rise: .5 }, 1.07, 8);
    }
  }
  // the steps: a fan up to half height, then a flight to either hand along the front
  const top = 1.7, r0 = 2.6, r1 = 5.8, zc = z0 + 2.1;
  if (T) { kit.material = 'paving'; kit.quad(v3(cx - 5.8, 0, zc + 4), v3(cx + 5.8, 0, zc + 4), v3(cx + 2.6, top, zc), v3(cx - 2.6, top, zc), v3(0, 1, 1)); for (const s of [-1, 1]) kit.tri(v3(cx + s * 5.8, 0, zc + 4), v3(cx + s * 2.6, top, zc), v3(cx + s * 5.8, 0, zc), v3(s, 1, 0)); kit.material = 'stone'; for (const s of [-1, 1]) kit.quad(v3(cx + s * r0, -1, zc), v3(cx + s * reach, -1, zc), v3(cx + s * reach, deck, zc), v3(cx + s * r0, top, zc), v3(0, 0, 1)); kit.quad(v3(cx - reach, deck, -97.2), v3(cx - reach, deck, zc), v3(cx + reach, deck, zc), v3(cx + reach, deck, -97.2), UP); return; }
  // Continue two paving courses below the bottom tread where the yard falls away.
  kit.material = 'paving'; fan(facade(kit, cx, zc, 0, 1), 0, r0, r1+.64, -.34, top, detail);
  kit.quad(v3(cx - r0 - 0.4, top, z0), v3(cx + r0 + 0.4, top, z0), v3(cx + r0 + 0.4, top, zc), v3(cx - r0 - 0.4, top, zc), UP);
  // an oval light behind the landing
  kit.material = 'iron'; kit.fan(Array.from({ length: 12 }, (_, i) => p.at(Math.cos(i * Math.PI / 6) * 0.85, 2.55 + Math.sin(i * Math.PI / 6) * 0.45, 0.03)), p.out);
  const f = facade(kit, cx, zc, 0, 1), w = zc - z0, k = detail ? 4 : 11;
  for (const s of [-1, 1]) {
    const span = (a: number, b: number, y: number, matter: string) => { kit.material = matter; f.block(Math.min(s * a, s * b), Math.max(s * a, s * b), -1, y, -w - 0.02, 0); };
    for (let i = 0; i < k; i++) span(r0 + 0.4 + i * 3.6 / k, r0 + 0.4 + (i + 1) * 3.6 / k, top + (deck - top) * (i + 1) / k, 'stone');
    span(6.6, reach, deck, 'stone'); kit.material = 'stone'; f.block(Math.min(s * 6.1, s * reach), Math.max(s * 6.1, s * reach), deck - 0.4, deck, -w - 0.95, -w + 0.02);
    // An arched door in each cheek of the stair on photographs of 1902 and 1930-67 and on DES.00041363.
    if (year < 1970) {
      const door = (grow: number, d: number) => f.fill({ u: s * 7.75, half: .68 + grow, y0: 0, spring: 1.75, rise: .55 + grow }, d, detail ? 3 : 9);
      kit.material = 'stone'; door(.16, .03); kit.material = 'door'; door(0, .06);
    } else {
    // Coimbra, Portugal (54247811639): a barred light in each cheek now, no door.
    kit.material = 'stone'; f.panel(s * 7.6 - .82, s * 7.6 + .82, .55, 2.55, .02); kit.material = 'glass'; f.panel(s * 7.6 - .65, s * 7.6 + .65, .72, 2.38, .04);
    if (detail === 0) { kit.material = 'iron'; for (let i = 1; i < 5; i++) f.panel(s * 7.6 - .65 + i * .26 - .018, s * 7.6 - .65 + i * .26 + .018, .72, 2.38, .07); for (let i = 1; i < 6; i++) f.panel(s * 7.6 - .65, s * 7.6 + .65, .72 + i * .277 - .018, .72 + i * .277 + .018, .07); }
    }
    slant(f, s * (r0 + 0.4), top + 0.1, s * 6.6, deck + 0.05, 0.95, -0.1, detail); galleryRail(f, Math.min(s * 6.6, s * reach), Math.max(s * 6.6, s * reach), deck, -0.1, detail);
    const end = facade(kit, cx + s * (reach - .1), zc - w / 2 - 0.45, s, 0); galleryRail(end, -w / 2 - 0.4, w / 2 + 0.4, deck, 0, detail);
    kit.material = 'stone'; for (const [u, y] of [[r0 + 0.4, top], [6.6, deck], [reach - .1, deck]] as const) f.block(s * u - 0.18, s * u + 0.18, y, y + 1.15, -0.3, 0.06);
  }
  // a flight at either end of the gallery
  for (const x of ends) {
    const g = facade(kit, x, -97.2, 0, 1);
    // Straight between the two existing parapets, even for this 3.6 m rise.
    // The generic high-door fallback would turn it across the facade.
    kit.material = 'stone';
    for (let i=0;i<=20;i++) g.block(-1.4,1.4,-.6,deck-i*.18,0,.3+i*.3375);
    for (const s of [-1, 1]) walling(kit, [x + s * 1.5, -97.2], [x + s * 1.5, -90.4], 0.22, () => 0, 'stone', detail, { top: [deck + 0.75, 0.75] });
  }
});

/** portaFerrea: the gate with its passage, 1633-34, after Antonio Tavares's design, by Isidro Manuel (Pimentel, A Morada da Sabedoria). */
export const portaFerrea: Builder = (own, _it, land, detail, year) => within(own, PALACE_PARTS.portaFerrea, land, (straight, ground) => laid(straight, layWing, ground, (kit) => {
  // The roof continues from São Pedro. The sculptures stand against
  // white masonry, not silhouetted against the sky (Bonney, world-308).
  for (const [x, nx] of [[32.4, -1], [45.4, 1]]) {
    const axis = nx < 0 ? GATE_AXIS.court : GATE_AXIS.street, f = facade(kit, x, axis, nx, 0), side = Math.sign(f.at(1, 0, 0).z - axis);
    const [a, b] = [side * (-87.7 - axis), side * (-77.3 - axis)].sort((p, q) => p - q);
    kit.material = 'white';
    f.panel(a, -1.9, -1.5, 6.2, 0);
    f.panel(1.9, b, -1.5, 6.2, 0);
    f.panel(a, b, 6.2, 11.9, 0);
    if (nx < 0 && detail < 2) for (const u of [-2.7, 2.7]) {
      kit.material = 'stone'; f.panel(u - .48, u + .48, 9.968, 11.023, .05);
      kit.material = 'glass'; f.panel(u - .34, u + .34, 10.101, 10.89, .08);
      kit.material = 'white'; f.panel(u - .34, u + .34, 10.454, 10.516, .093);
    }
  }
  for (const s of [-1, 1]) {
    kit.material = 'white'; facade(kit, 38.9, -82.5 + s * 5.2, 0, s).panel(-6.5, 6.5, -1.5, 11.9, 0);
  }
  laid(kit, layGate, ground, (kit) => {
    for (const s of [-1, 1]) { kit.material = 'stone'; facade(kit, 38.9, -82.5 + s * 1.9, 0, -s).panel(-6.5, 6.5, -1.5, 6.2, 0); }
    gateVault(kit, detail);
    kit.material = 'paving'; kit.quad(v3(32.4, 0.02, -84.6), v3(45.6, 0.02, -84.6), v3(45.6, 0.02, -80.4), v3(32.4, 0.02, -80.4), UP);
  });
  kit.material = 'tile';
  const joined = year >= 1698, end = joined ? -77.4 : -77, ridge = joined ? 39.15 : 38.9;
  const r = (z: number) => 38.9 + (ridge - 38.9) * (z + 88) / (end + 88);
  const eave = (s: number, z: number) => r(z) + s * (6.9 + (joined ? .3 * (z + 88) / (end + 88) : 0));
  // The eaves run on unbroken behind the figure at the top, the pediment ends under them (Bramão, portugal-441; world-308).
  // Of late the tiles stop short for a metre behind each figure (photographs of 2018, the laser of 2024).
  for (const s of [-1, 1]) for (const [a, b, back] of (axis => year >= 2000 ? [[-88, axis - .55, 0], [axis - .55, axis + .55, .09], [axis + .55, end, 0]] : [[-88, end, 0]])(s < 0 ? GATE_AXIS.court : GATE_AXIS.street)) {
    const lip = (z: number) => { const e = eave(s, z); return v3(e + (r(z) - e) * back, 11.9 + 2.85 * back, z); };
    // The skewed walls bend the cut ends of the tiles on either side a little apart: the piece between them reaches under both.
    const [c, d] = back ? [a - .08, b + .08] : [a, b];
    kit.quad(lip(c), v3(r(c), 14.75, c), v3(r(d), 14.75, d), lip(d), v3(s * .3, 1, 0));
    if (back) { // the stone head of the wall shows where the tiles stop, their cut edges close it on either side
      const low = (z: number) => v3(lip(z).x, 11.9, z), edge = (z: number) => v3(eave(s, z), 11.9, z);
      kit.material = 'stone';
      kit.quad(edge(a), edge(b), low(b), low(a), UP);
      kit.quad(low(a), low(b), lip(b), lip(a), v3(s, 0, 0));
      for (const [z, n] of [[a, 1], [b, -1]]) kit.tri(edge(z), low(z), lip(z), v3(0, 0, n));
    }
    kit.material = 'white';
    kit.quad(lip(a), lip(b), v3(38.9, 11.9, b), v3(38.9, 11.9, a), v3(0, -1, 0));
    kit.material = 'tile';
  }
  kit.material = 'white';
  if (detail < 2) for (const [x, nx] of [[32.4, -1], [45.4, 1]]) {
    const f = facade(kit, x, -82.5, nx, 0);
    kit.material = 'stone'; ledge(f, -5.2, 5.2, 11.58, 11.911, .414, detail);
  }
  kit.material = 'white';
  // Each end is closed over the whole roof, eaves and all.
  kit.tri(v3(eave(-1, -87.7), 11.9, -87.7), v3(eave(1, -87.7), 11.9, -87.7), v3(r(-87.7), 14.75, -87.7), v3(0, 0, -1));
  // The adjoining wing can be culled or drawn at another level.
  const cap = joined ? end : -77.3;
  kit.tri(v3(eave(-1, cap), 11.9, cap), v3(eave(1, cap), 11.9, cap), v3(r(cap), 14.75, cap), v3(0, 0, 1));
  ironGate(kit, 45.4, -82.5, 1, true, detail); ironGate(kit, 32.4, GATE_AXIS.court, -1, false, detail);
}));

/** Heights given over the ranges' floor, for a part that stands on one of its own. */
function overPalace(kit: MeshKit, ground: (x: number, z: number) => number, floor: number, draw: (kit: MeshKit, ground: (x: number, z: number) => number) => void) {
  const own = new Mesh(), by = PALACE.floor - floor;
  draw(own, (x, z) => ground(x, z) - by);
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), at = (i: number) => v3(p.getX(i), p.getY(i) + by, p.getZ(i));
    kit.material = matter;
    for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
  }
}
/** saoMiguel: the palace's chapel, Marcos Pires from 1517; its Manueline door is on the flank to the court. */
export const saoMiguel: Builder = (own, _it, land, detail, year) => within(own, PALACE_PARTS.saoMiguel, land, (part, below) => overPalace(part, below, PALACE_PARTS.saoMiguel.floor, (kit, ground) => {
  // Measured fronts DES.00041357, LiDAR 2024 and the photographs in dossiers/today/patio-das-escolas/117/pass-117.md.
  // The nave goes on in the plane of the palace. The crossing and the chancel are higher and stand out into the court.
  const EAST = -31, foot = footOf(ground, [-43.2, -75.6, -28.2, -37.8]), deep = foot;
  const f = facade(kit, EAST, 0, 1, 0), far = detail === 2;
  // u runs to the north on a face that looks east: u = -z
  const tall = [59.1, 68.4].map((u) => ({ u, half: 0.68, y0: 4.1, spring: 7.75, rise: 0.35 }));
  const glazed = (g: Facade, a: number, b: number, top: number, holes: { u: number; half: number; y0: number; spring: number; rise: number }[]) => {
    kit.material = 'white';
    if (detail === 0) {
      g.wall(a, b, deep, top, holes, 7, { depth: 0.45, reveal: 'stone', back: 'glass' });
      for (const o of holes) {
        g.surround(o, 0.3, 0.14, 7);
        kit.material = 'stoneDark';
        for (const k of [-1, 0, 1]) g.panel(o.u + k * o.half / 2 - .02, o.u + k * o.half / 2 + .02, o.y0, o.spring + o.rise * .6, -.4);
        for (let y = o.y0 + .5; y < o.spring; y += .5) g.panel(o.u - o.half, o.u + o.half, y - .015, y + .015, -.4);
      }
    } else { g.panel(a, b, deep, top, 0); kit.material = 'glass'; for (const o of holes) g.fill({ ...o, rise: far ? 0 : o.rise }, 0.1, 3); }
  };
  glazed(f, 57, 75.5, 12.2, tall);
  // The west wall meets the return of the crossing at z = -57.
  { const w = facade(kit, -42.6, 0, -1, 0); kit.material = 'white'; w.panel(-75.5, -57, deep, 12.2, 0); }
  // Its roof keeps the ridge of the wing north of it.
  kit.material = 'tile'; steepRoof(kit, -43.05, -75.7, -30.55, -56.8, 12.22, 18.22, 'z', [0, 2.6]);
  // its end to the north, which the palace covers since 1698
  kit.material = 'white'; facade(kit, -36.8, -75.6, 0, -1).panel(-5.8, 5.8, deep, 12.2, 0);
  kit.tri(v3(-43.05, 12.2, -75.68), v3(-30.55, 12.2, -75.68), v3(-36.8, 18.2, -75.68), v3(0, 0, -1));
  if (detail < 2) {
    kit.material = 'stone';
    ledge(f, 57, 75.5, 11.76, 12.2, 0.24, detail);
    for (const { u } of tall) { shaped(f, u, [[.95, 8.35], [.6, 8.75], [.12, 9.2]], 0, .2); crossOn(f, u, 9.1, .9, .1, detail); f.block(u - 1, u + 1, 3.6, 3.85, 0, .2); }
  }
  teeth(f, 57.3, 76, 12.2, detail);
  // Crossing with its two short arms, and the chancel up to the turret.
  const TOP = 14.3, arm = facade(kit, -28.15, 0, 1, 0), choir = facade(kit, -29.45, 0, 1, 0);
  const low = { u: 53.9, half: 0.5, y0: 2.7, spring: 5.85, rise: 0.25 }, high = { u: 45.2, half: 0.55, y0: 7.3, spring: 10.15, rise: 0.55 };
  glazed(arm, 49, 57, TOP, [low]); glazed(choir, 37.8, 49, TOP, [high]);
  kit.material = 'white';
  for (const [x, z, nx, nz, half] of [[-29.6, -57, 0, -1, 1.45], [-28.8, -49, 0, 1, .65], [-35.8, -37.8, 0, 1, 6.4], [-42.9, -57, 0, -1, .3], [-43.2, -53, -1, 0, 4], [-42.3, -49, 0, 1, .9], [-42.2, -43.4, -1, 0, 5.6]] as const) facade(kit, x, z, nx, nz).panel(-half, half, deep, TOP, 0);
  // above the roof of the nave
  facade(kit, -37.1, -57, 0, -1).panel(-6.1, 6.1, 12.2, TOP, 0);
  kit.material = 'tile';
  steepRoof(kit, -42.5, -57.2, -29.15, -37.5, TOP, 17.4, 'z', [0, 5.5]);
  steepRoof(kit, -43.5, -57.25, -27.85, -48.7, TOP, 16.7, 'x', [3.4, 3.4]);
  kit.material = 'white'; kit.tri(v3(-42.2, TOP, -57.15), v3(-29.45, TOP, -57.15), v3(-35.83, 17.35, -57.15), v3(0, 0, -1));
  if (detail < 2) {
    kit.material = 'stone';
    ledge(arm, 49, 57, TOP - .45, TOP, .32, detail); ledge(choir, 37.8, 49, TOP - .45, TOP, .32, detail);
    // long and short quoins at both corners of the arm
    for (const [side, s] of [[49, 1], [57, -1]]) for (let y = -1, k = 0; y < TOP - .6; y += .45, k++) {
      const w = k % 2 ? .75 : .5; arm.block(Math.min(side, side + s * w), Math.max(side, side + s * w), y, y + .43, 0, .05);
    }
    for (const u of [40.5, 43.4, 46.3]) { const p = choir.at(u, 0, .05); finial(kit, p.x, p.z, TOP, .85, detail); }
    for (const u of [49.5, 52, 54.4]) { const p = arm.at(u, 0, .05); finial(kit, p.x, p.z, TOP, .85, detail); }
    // the little bell gable at the corner by the nave
    const bell = facade(kit, -28.35, -56.45, 1, 0);
    kit.material = 'stone'; bell.block(-.55, -.33, TOP, 15.75, -.35, .1); bell.block(.33, .55, TOP, 15.75, -.35, .1); bell.block(-.7, .7, 15.75, 15.95, -.45, .2); shaped(bell, 0, [[.6, 15.95], [.1, 16.4]], -.35, .1);
    if (detail === 0) { kit.material = 'bronze'; turned(kit, bell.at(0, 0, -.12).x, bell.at(0, 0, -.12).z, [[.24, 14.95], [.2, 15.15], [.12, 15.4], [0, 15.5]], 8); }
    crossOn(facade(kit, -35.4, -53, 1, 0), 0, 17.2, 1.2, 0, detail);
  }
  // the Manueline door: ropes twisting up into pinnacles, a double leaf on a middle post
  portal(f, { u: 63.7, half: 1.4, top: 2.75, rise: 0.55, beam: 5.2, y0: -.45, gable: 'none', columns: 0, out: 0.35 }, 'stone', detail);
  if (detail < 2) {
    kit.material = 'stone';
    for (const s of [-1, 1]) { const p = f.at(63.7 + s * 2.1, 0, 0.25); turned(kit, p.x, p.z, [[0.34, -1], [0.22, -.5], [0.22, 4.7], [0.34, 4.9], [0.22, 5.2], [0, 6.6]], detail ? 4 : 8); }
    f.block(61.6, 65.8, 4.8, 5.15, 0, 0.35); shaped(f, 63.7, [[1.9, 5.15], [1.6, 5.7], [.5, 6.2], [0.12, 6.9]], 0, 0.3); crossOn(f, 63.7, 6.8, .9, 0.15, detail);
    if (detail === 0) f.block(63.6, 63.8, -.6, 3.2, .1, .3);
    steps(f, 63.7, 2.2, -.45, yard, detail, { landing: 0.9 });
  }
  // the turret of its stair, at the corner by the library: a round shaft on a spreading foot
  kit.material = 'white'; turned(kit, -29.7, -38.6, [[1.25, 3], [1.25, 14.5]], [12, 6, 4][detail]);
  {
    // Library and chapel (2024): the shaft grows out of a square buttress with a coved shoulder.
    const e = facade(kit, 0, 0, 1, 0), at = (k: number, y: number) => [v3(-30.6, y, -37.2 - .3 * k), v3(-27.9 - .7 * k, y, -37.2 - .3 * k), v3(-27.9 - .7 * k, y, -40.1 + .35 * k), v3(-30.6, y, -40.1 + .35 * k)];
    kit.material = 'white'; e.block(37.2, 40.1, deep, 3, -30.6, -27.9);
    const rise = detail ? [[0, 3], [1, 5.2]] : [[0, 3], [.35, 3.3], [.65, 3.8], [.88, 4.5], [1, 5.2]];
    for (let i = 1; i < rise.length; i++) for (let j = 0; j < 4; j++) {
      const p = at(rise[i - 1][0], rise[i - 1][1]), q = at(rise[i][0], rise[i][1]), n = [v3(0, 0, 1), v3(1, 0, 0), v3(0, 0, -1), v3(-1, 0, 0)][j];
      kit.quad(p[j], p[(j + 1) % 4], q[(j + 1) % 4], q[j], n);
    }
    const lid = at(1, 5.2); kit.quad(lid[0], lid[1], lid[2], lid[3], UP);
  }
  // the angel over the joint of the chapel and the palace, a plain figure on its block: on the drawing of about 1935-70, no word of its age
  if (detail < 2 && year >= 1934) { kit.material = 'stone'; kit.box(-36.9, -74, 17.8, 18.9, .28, .28); robed(kit, -36.9, -74, 18.9, 1.9, detail); }
  kit.material = 'stone'; turned(kit, -29.7, -38.6, [[1.25, 14.2], [1.55, 14.5], [1.55, 14.8], [1.15, 14.9], [1.15, 16.3], [1.3, 16.4], [1.2, 16.6], [.85, 17.3], [.18, 17.7], [.18, 18], [.32, 18.3], [0, 18.7]], [12, 6, 4][detail]);
  if (!detail) turned(kit, -29.7, -38.6, [[1.25, 9], [1.38, 9.1], [1.38, 9.25], [1.25, 9.35]], 12);
}));

/** The low rooms between the palace, the chapel and the library. Plans DES.00041334 and 41335, heights by LiDAR 2024. */
function lowRooms(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail, year: number) {
  if (year < 1934 || detail === 2) return;
  wing(kit, { box: [-55.6, -75.5, -42.7, -68], eaves: 11, rise: 1.7, skin: WHITE, rows: [], hide: 'br', cellar: false }, ground, detail);
  const lean = (x0: number, z0: number, x1: number, z1: number, a: number, b: number, ends: readonly number[] = [-1, 1]) => {
    const foot = footOf(ground, [x0, z0, x1, z1]);
    kit.material = 'white'; facade(kit, x0, (z0 + z1) / 2, -1, 0).panel(-(z1 - z0) / 2, (z1 - z0) / 2, foot, a, 0);
    for (const s of ends) { const z = s < 0 ? z0 : z1; kit.quad(v3(x0, foot, z), v3(x1, foot, z), v3(x1, b, z), v3(x0, a, z), v3(0, 0, s)); }
    kit.material = 'tile'; kit.quad(v3(x0 - .25, a - .08, z0 - .1), v3(x1, b, z0 - .1), v3(x1, b, z1 + .1), v3(x0 - .25, a - .08, z1 + .1), UP);
  };
  // the three lean-tos behind the chapel, by the laser of 2024
  lean(-48.6, -68, -42.6, -61, 7.3, 9.5);
  lean(-48.4, -61, -42.6, -48, 2.6, 4.6, []);
  lean(-48.4, -48, -42.2, -37.8, 3.6, 6.6);
  if (year >= 2010) wing(kit, { box: [-64.7, -75.5, -48.6, -61.5], eaves: 3.4, rise: 0, roof: 'flat', parapet: .4, skin: { ...WHITE, roof: 'stoneDark' }, rows: [], hide: 'br', cellar: false }, ground, detail);
}

/** joanina: John V's library, 1717-28 (Gaspar Ferreira): three rooms over the lower floors down the hill, its triumphal door to the court. */
export const joanina: Builder = (own, _it, land, detail, year) =>
  within(own, PALACE_PARTS.joanina, land, (kit, ground) => library(kit, ground, detail, year));

/** The engine's tower, in the town's colours. */
function clockTower(kit: MeshKit, z: number, detail: Detail) {
  const as: Record<string, string> = { stone: 'stone', trim: 'marble', shade: 'stoneDark', iron: 'iron', bronze: 'lead', enamel: 'white' };
  if (detail === 2) {
    for (const [m, half, y0, y1] of [['stone', 2.8, -3, 23.6], ['stone', 2.58, 23.6, 28.4], ['marble', 3, 28.4, 29], ['stone', 2.45, 29, 34]] as const) { kit.material = m; kit.box(0, z, y0, y1, half, half); }
    for (const { f } of boxFaces(kit, -2.6, z - 2.6, 2.6, z + 2.6)) { kit.material = 'dark'; f.panel(-0.95, 0.95, 23.8, 27, 0.05); kit.material = 'white'; f.panel(-1.1, 1.1, 30.2, 32.4, 0); }
    kit.material = 'iron'; kit.box(0, z, 34, 38.5, 0.08, 0.08);
    return;
  }
  kit.material = 'stone'; kit.box(0, z, -3, 0.05, 2.9, 2.9, [false, false]);
  for (const [key, geometry] of buildCoimbraTower(detail ? 2 : 0)) {
    const p = geometry.getAttribute('position'), at = (i: number) => v3(p.getX(i), p.getY(i), p.getZ(i) + z);
    kit.material = as[key] ?? 'stone';
    for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
  }
}
/**
 * universityTower: of 1728-33 (Antonio Canevari's design), 34 m to its rail; look.state 'old': Joao de Ruao's of 1561, an older turret built up:
 * its openings and ribbed dome are on record in a picture by Claude Laprade (Pimentel, A Morada da Sabedoria, p. 454), its height is not.
 */
export const universityTower: Builder = (kit, it, _ground, detail) => {
  if (it.look?.state !== 'old') { clockTower(kit, -3, detail); return; }
  belfry(kit, 0, -3, 2.7, -2, 17.5, 22.5, 'dome', 5, { ...WHITE, wall: 'stoneOld' }, detail, [window(6, 1.4, 0.35, { bars: [1, 1] }), window(12, 1.4, 0.35, { bars: [1, 1] })]);
};

/** minervaStair: from the lane under the library up to the court: a fan of steps, a gate with Wisdom over it (dated 1724), flights behind it. */
export const minervaStair: Builder = (own, _it, land, detail) => within(own, PALACE_PARTS.minervaStair, land, (kit, ground) => {
  const xg = -55.4, za = -16, zb = -7, zm = -11.6, sill = gateSill(ground(xg - GATE.fan, zm)), low = sill - 1.5, door = 3.85, head = 4.39, R = 3.9, T = detail === 2, foot = low - 1.5, f = facade(kit, xg, zm, -1, 0);
  // a block closed behind and below too: it is seen from the stair and from the lane under it
  const whole = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => { f.block(u0, u1, y0, y1, d0, d1); kit.quad(f.at(u0, y0, d0), f.at(u1, y0, d0), f.at(u1, y1, d0), f.at(u0, y1, d0), f.out.clone().negate()); kit.quad(f.at(u0, y0, d0), f.at(u1, y0, d0), f.at(u1, y0, d1), f.at(u0, y0, d1), v3(0, -1, 0)); };
  const way = (s: number) => f.at(s, 0, 0).sub(f.at(0, 0, 0));
  /** The rolled end of a scroll, an arc about (u, y) on the side s. */
  const rolled = (s: number, [u, y]: readonly [number, number], r: number, from: number, to: number, d0: number, d1: number) => {
    const n = detail ? 6 : 14, q = (a: number, l: number, d: number) => f.at(s * (u + l * Math.cos(a)), sill + y + l * Math.sin(a), d);
    for (let i = 0; i < n; i++) {
      const a = from + (to - from) * i / n, c = from + (to - from) * (i + 1) / n, mid = (a + c) / 2;
      kit.quad(q(a, r, d0), q(a, r, d1), q(c, r, d1), q(c, r, d0), way(s).multiplyScalar(Math.cos(mid)).add(v3(0, Math.sin(mid), 0)));
      kit.tri(q(a, 0, d1), q(a, r, d1), q(c, r, d1), f.out); kit.tri(q(a, 0, d0), q(a, r, d0), q(c, r, d0), f.out.clone().negate());
    }
  };
  // the wall with the gate, sweeping up to it from both sides
  kit.material = 'stoneOld';
  const half = zb - zm;
  for (const s of [-1, 1]) for (const [a, b, ya, yb] of [[0, 1.6, head, head], [1.6, 2.27, head, head], [2.27, 2.9, 4.76, 4.6], [2.9, half, 4.6, 3.1]] as const) {
    const u0 = s * a, u1 = s * b, gate = a === 0;
    for (const d of [0, -0.5]) { const out = d ? f.out.clone().negate() : f.out; if (gate) { kit.quad(f.at(s * 1, foot, d), f.at(u1, foot, d), f.at(u1, sill + yb, d), f.at(s * 1, sill + ya, d), out); if (s > 0) { kit.quad(f.at(-1, foot, d), f.at(1, foot, d), f.at(1, sill, d), f.at(-1, sill, d), out); kit.quad(f.at(-1, sill + door, d), f.at(1, sill + door, d), f.at(1, sill + ya, d), f.at(-1, sill + ya, d), out); } } else kit.quad(f.at(u0, foot, d), f.at(u1, foot, d), f.at(u1, sill + yb, d), f.at(u0, sill + ya, d), out); }
    kit.quad(f.at(u0, sill + ya, 0), f.at(u1, sill + yb, 0), f.at(u1, sill + yb, -0.5), f.at(u0, sill + ya, -0.5), UP);
  }
  for (const s of [-1, 1]) kit.quad(f.at(s * half, foot, 0), f.at(s * half, sill + 3.1, 0), f.at(s * half, sill + 3.1, -0.5), f.at(s * half, foot, -0.5), v3(0, 0, s));
  for (const s of [-1, 1]) rolled(s, [2.27, 4.56], .2, Math.PI / 2, 3 * Math.PI / 2, -.5, 0); // the raised part begins with a roll
  kit.material = 'iron';
  if (detail) { f.panel(-1, 1, sill, sill + door, -.25); kit.quad(f.at(-1, sill, -.26), f.at(1, sill, -.26), f.at(1, sill + door, -.26), f.at(-1, sill + door, -.26), f.out.clone().negate()); }
  else {
    // two leaves of bars and a fixed row over them, open to the stair behind
    for (const y of [.05, 1.75, 2.95, 3.07, 3.8]) whole(-1, 1, sill + y - .025, sill + y + .025, -.28, -.23);
    for (let i = 0; i < 10; i++) { const u = -.9 + i * .2; whole(u - .014, u + .014, sill, sill + door, -.27, -.24); }
    whole(-.035, .035, sill, sill + 3, -.285, -.225);
  }
  if (!T) {
    // The gate off a card of c. 1960 (postcards, delcampe 1307604200), its opening two metres wide as on DES.00041333.
    kit.material = 'stone';
    for (const s of [-1, 1]) whole(Math.min(s, s * 1.25), Math.max(s, s * 1.25), sill, sill + door, -.55, .08);
    whole(-1.25, 1.25, sill + door, sill + head, -.55, .08); whole(-1.28, 1.28, sill + 4.15, sill + 4.2, .06, .13);
    if (detail) whole(-1.47, 1.47, sill + head, sill + 4.72, -.6, .3);
    else for (const [y0, y1, out] of [[head, 4.48, .16], [4.48, 4.58, .22], [4.58, 4.66, .31], [4.66, 4.72, .35]]) whole(-1.2 - out + .08, 1.2 + out - .08, sill + y0, sill + y1, -.45 - out / 2, out);
    whole(-.95, .95, sill + 4.72, sill + 4.84, -.42, .14);
    whole(-.24, .24, sill + 4.84, sill + 5.1, -.42, .02); whole(-.29, .29, sill + 5.1, sill + 5.16, -.47, .07); whole(-.35, .35, sill + 5.16, sill + GATE_TOP, -.52, .12);
    for (const s of [-1, 1]) {
      // a console rolled at its head leans on the pedestal's side
      const D = -.3, F = .16, roll = [.69, 5.27] as const, outer = [[.8, 5.27], [.84, 5.13], [.93, 4.98], [1.07, 4.86], [1.24, 4.77], [1.42, 4.72]], inner = [[.58, 5.27], [.6, 5.1], [.65, 4.96], [.72, 4.85], [.8, 4.77], [.86, 4.72]];
      const q = ([u, y]: readonly number[], d: number) => f.at(s * u, sill + y, d);
      for (let i = 0; i < 5; i++) {
        for (const [d, side] of [[F, 1], [D, -1]]) kit.quad(q(inner[i], d), q(outer[i], d), q(outer[i + 1], d), q(inner[i + 1], d), f.out.clone().multiplyScalar(side));
        const rise = way(s).multiplyScalar(outer[i][1] - outer[i + 1][1]).add(v3(0, outer[i + 1][0] - outer[i][0], 0));
        kit.quad(q(outer[i], D), q(outer[i], F), q(outer[i + 1], F), q(outer[i + 1], D), rise);
        kit.quad(q(inner[i], D), q(inner[i], F), q(inner[i + 1], F), q(inner[i + 1], D), way(s).negate());
      }
      rolled(s, roll, .11, 0, Math.PI, D, F);
      if (!detail) { const c = carving(f); curl(c, s * roll[0], sill + roll[1], F + .004, .1, -s, .3, 14); leaf(c, outer.map(([u, y], i) => [s * (u + inner[i][0]) / 2, sill + y, F, .02 + .012 * i]), .02); }
      const b0 = f.at(s * 1.13, 0, -.36); whole(s * 1.13 - .15, s * 1.13 + .15, sill + 4.72, sill + 5.1, -.51, -.21);
      const vase = [[.13, 5.1], [.08, 5.16], [.15, 5.25], [.165, 5.32], [.12, 5.42], [.05, 5.49], [.07, 5.54], [.06, 5.6], [0, 5.64]] as const;
      if (detail) turned(kit, b0.x, b0.z, [[.12, sill + 5.1], [.16, sill + 5.32], [0, sill + 5.6]], 5); else turned(kit, b0.x, b0.z, vase.map(([r, y]) => [r, sill + y]), 12);
    }
    if (detail) { kit.material = 'marble'; const p = f.at(0, 0, -.2); robed(kit, p.x, p.z, sill + GATE_TOP, 1.64, detail); }
  }
  // the fan of steps before it
  kit.material = 'paving'; fan(f, 0, R - 2.7, R, low, sill, detail);
  // behind it a yard, two flights with a landing between them, and the terrace level with the court
  const go = 0.32, rise = -sill, k = T ? 1 : detail ? 3 : Math.round(rise / 2 / 0.165), run = Math.round(rise / 2 / 0.165) * go / k, a0 = -31.7 - 2.6, block = (xa: number, xb: number, y: number) => { kit.material = 'paving'; const g = facade(kit, (xa + xb) / 2, zb - 0.3, 0, 1), w = Math.abs(xb - xa) / 2; g.block(-w, w, Math.min(foot, y - 1), y, za - zb + 0.3, 0); };
  let x = a0; block(-31.2, x, 0);
  for (let j = 0; j < 2; j++) { for (let i = 1; i <= k; i++) { block(x, x - run, -rise * (j + i / k) / 2); x -= run; } if (j === 0) { block(x, x - 1.7, -rise / 2); x -= 1.7; } }
  if (x > xg + 0.4) block(x, xg + 0.4, sill);
  // the side to the slope: a wall that goes down with the steps
  const run2 = run * k, x1 = a0 - run2, x2 = x1 - 1.7, x3 = x2 - run2;
  for (const [a, b, ya, yb] of [[-31.4, a0, 0, 0], [a0, x1, 0, -rise / 2], [x1, x2, -rise / 2, -rise / 2], [x2, x3, -rise / 2, sill], [x3, xg + 0.4, sill, sill]] as const) if (a > b) walling(kit, [a, zb - 0.1], [b, zb - 0.1], 0.4, ground, 'white', detail, { top: [ya + 0.95, yb + 0.95], cope: 'stone' });
});

/** observatory: of 1790-99 (Manuel Alves Macomboa), pulled down in 1951: a low range on the court's south wall, a tower three times as high in its middle. */
export const observatory: Builder = (kit, _it, ground, detail) => {
  const skin: Skin = { wall: 'white', trim: 'stoneOld', roof: 'lead' }, tall = { bars: [2, 4] as const, frame: 0.22 }, W = 20.75, D = 9.3, t = 5.05, high: Row[] = [window(9.4, 3, 0.75, { ...tall, rise: 0.75 }), window(16.6, 3, 0.75, { ...tall, rise: 0.75 })];
  for (const s of [-1, 1]) {
    wing(kit, { box: s < 0 ? [-W, -D, -t, 0] : [t, -D, W, 0], eaves: 7.1, rise: 0, roof: 'flat', parapet: 1.1, skin, step: 5, rows: [window(1.7, 2.7, 0.65, { ...tall, rise: 0.3 })], bands: [[0, 0.7, 0.12], [6.5, 0.3, 0.2]], quoins: 0.8, hide: s < 0 ? 'r' : 'l' }, ground, detail);
    if (detail < 2) for (const z of [-D + 1.35, -1.35]) wing(kit, { box: [s * (W - 1.5) - 1.55, z - 1.4, s * (W - 1.5) + 1.55, z + 1.4], eaves: 10.6, rise: 0, roof: 'flat', parapet: 0.5, skin, foot: 6.6, cellar: false }, ground, detail);
  }
  wing(kit, { box: [-t, -D - 0.4, t, 0.5], eaves: 22.8, rise: 0, roof: 'flat', parapet: 1.2, skin, step: 9, rows: high, faces: { f: [{ y: 0.2, t: 3, w: 0.9, rise: 0.9, back: 'door', frame: 0.3 }, ...high] }, bands: [[7.4, 0.45, 0.35], [14.3, 0.6, 0.6]], quoins: 1 }, ground, detail);
  kit.material = 'lead'; turned(kit, 0, -D / 2, [[2.6, 22.6], [2.6, 23.4], [1.6, 24.7], [0, 25.1]], [12, 8, 5][detail]);
};
