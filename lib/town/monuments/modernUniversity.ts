import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { buildCoimbraTower } from '../../../src/world3d/landmarks/coimbraTower.ts';
import { rect, swept, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { library } from './joanina.ts';
import { saoPedro } from './saoPedro.ts';
import { ironGate, gateVault } from './portaFerrea.ts';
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
  return a > -31 && a < 32.4 && b > -100.4 && b < 2.4 ? yard(a, b) : 0;
}
/** Where each volume's own front stands in the palace's frame, and its outline: at, turn, size and floor of its entry are placeOf(PALACE, …). */
export const PALACE_PARTS = {
  university: { u: -11.8, v: 2.6, nx: 0, nz: 1, size: [118.4, 123.8, 21] },
  viaLatina: { u: 3, v: -94, nx: 0, nz: 1, size: [58, 6.5, 15.5], floor: 99.3 },
  portaFerrea: { u: 45.4, v: -82.5, nx: 1, nz: 0, size: [10.4, 13, 13.5] },
  saoMiguel: { u: -28.8, v: -57.4, nx: 1, nz: 0, size: [37.6, 14.2, 18], floor: 98.3 },
  joanina: { u: -30, v: -25.3, nx: 1, nz: 0, size: [18.2, 35.7, 18], floor: 97.8 },
  universityTower: { u: -29, v: -94.2, nx: 0, nz: 1, size: [6, 6, 34], floor: 99.1 },
  minervaStair: { u: -45.4, v: -7, nx: 0, nz: 1, size: [28, 9.2, 5], floor: 97.5 },
  // two plans put it by the court's south wall, 41.5 by 9.3 m: in its middle (Raul Lino and Luis Benavente, 1934-36; Rosmaninho 2006, fig. 21),
  // 5 m to the west (Vilas Boas 2010, pp. 74 and 80); here half way
  observatory: { u: -3, v: -6.3, nx: 0, nz: -1, size: [41.5, 9.3, 25], floor: 97.7 },
} satisfies Record<string, Part>;
/** John III, 1950, by Francisco Franco: a `statue` of its own, look.who 'king'. */
export const KING: Part = { u: 2, v: -30, nx: 0, nz: -1, size: [6, 6, 8.5], floor: 98.1 };
/** at, turn, size, floor of each, for data/monuments.json. */
export const palacePlaces = () => Object.fromEntries([...Object.entries(PALACE_PARTS), ['king', KING] as const].map(([id, part]) => [id, placeOf(PALACE, part)]));

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
const UP = v3(0, 1, 0);

/** The row of little merlons along the palace's eaves. */
function teeth(f: Facade, u0: number, u1: number, y: number, detail: Detail) {
  if (detail) return;
  const n = Math.round((u1 - u0) / 1.35);
  f.kit.material = 'stone';
  for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * (u1 - u0) / n; f.block(u - 0.27, u + 0.27, y - 0.05, y + 0.62, 0.05, 0.42); }
}

/** The arches under the north passage: after Elsden's works of the 1770s (no exact year is known), so not yet in 1777. */
const ARCHES = 1778;
/** The passage between two towers of the north front: three arches on piers down to the ground, over them a row of doors on balconies, merlons at the top. */
function passage(kit: MeshKit, a: readonly [number, number], b: readonly [number, number], ground: (x: number, z: number) => number, detail: Detail, doors: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n: [number, number] = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], out = 1.75, half = len / 2 - 1.6, top = 11.35, sill = 6.1;
  const f = facade(kit, mid[0] + n[0] * out, mid[1] + n[1] * out, n[0], n[1]), foot = footOf(ground, [Math.min(a[0], b[0]), Math.min(a[1], b[1]) - 3, Math.max(a[0], b[0]), Math.max(a[1], b[1])]), bay = half * 2 / 3;
  const arches = [-1, 0, 1].map((k) => ({ u: k * bay, half: bay / 2 - 0.5, y0: foot, spring: sill - 0.45 - (bay / 2 - 0.5) * 0.62, rise: (bay / 2 - 0.5) * 0.62 }));
  if (detail === 2) { // from far off a plain block with dark arches
    kit.material = 'white'; f.block(-half, half, foot, top, -out - 0.6, 0); kit.material = 'stoneDark'; for (const o of arches) f.panel(o.u - o.half, o.u + o.half, foot, o.spring + o.rise * 0.8, 0.05); kit.material = 'glass'; f.panel(-half + 1, half - 1, sill + 0.6, sill + 2.8, 0.05);
    return;
  }
  kit.material = 'white'; f.wall(-half, half, foot, sill, arches, [8, 4][detail], { depth: out + 0.6, reveal: 'white' });
  front(f, -half, half, sill, top, [window(sill + 0.2, 2.9, 0.62, { bars: [2, 4], rail: detail === 0, head: 'ledge', frame: 0.16 })], WHITE, detail, { n: doors, cellar: false, far: 3 });
  kit.material = 'white'; for (const s of [-1, 1]) kit.quad(f.at(s * half, foot, 0), f.at(s * half, top, 0), f.at(s * half, top, -out - 0.6), f.at(s * half, foot, -out - 0.6), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  kit.material = 'stone'; kit.quad(f.at(-half, top, 0), f.at(half, top, 0), f.at(half, top, -out - 0.6), f.at(-half, top, -out - 0.6), UP);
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
  walling(kit, [-31.6, 2.6], [32.4, 2.6], 0.7, ground, 'white', detail, { top: [yard(-31.6, 2.6) + 0.95, yard(32.4, 2.6) + 0.95], cope: 'stone' });
  // open where Minerva's stair comes up
  const west: [number, number, number][] = T ? [[-38.8, 2.6, 0]] : [[-38.8, -16.2, 0.95], [-16.2, -7, year >= 1691 ? -0.02 : 0.95], [-7, 2.6, 0.95]];
  for (const [a, b, top] of west) walling(kit, [-31.4, a], [-31.4, b], 0.7, ground, 'white', detail, { top: [yard(-31.4, a) + top, yard(-31.4, b) + top], cope: 'stone' });
  // the great hall under its high roof, and the range to the corner; their fronts look on the gallery of the Via Latina
  const arched = year >= ARCHES;
  wing(kit, { box: [-34, -119, 1, -100.4], eaves: 12.2, rise: 8.2, skin: WHITE, step: 4.4, faces: { b: arched ? [] : [window(1.4, 1.2, .45, { minor: true }), window(6.4, 2.2)] }, bands: [[11.2, .35, .12]], hide: 'lf', cellar: false, far }, ground, detail);
  wing(kit, { box: [1, -116.6, 36, -100.4], eaves: 11.6, rise: 6.2, skin: WHITE, step: 4.4, faces: { b: [window(-1.2, 1.5, .5, { minor: true }), window(2.3, 2.1), window(6.35, 2.8, .65, { rail: true, head: 'ledge' })] },
    bands: [[10.7, .35, .12]], hide: 'lrf', cellar: false, far: 2, leave: (_, u) => arched && 18.5 - u < 17 }, ground, detail);
  // DES.00041363. Only the east half repeats the upper axes on the
  // gallery itself. West of the portico the wall is blind past the door.
  const hall = facade(kit, 0, -100.4, 0, 1), foot = footOf(ground, [-34, -101, 36, -100.4]);
  const upper = window(7.75, 2.22, .71, { bars: [4, 5], head: 'ledge' });
  for (const [a, b, h, east] of [[-26, -5, 12.2, 0], [7, 32, 11.6, 1]]) {
    const lower = window(3.66, 2.49, .69, east ? { bars: [4, 5] } : { back: 'door', only: i => i === 0 });
    front(hall, a, b, foot, h, [lower, upper], WHITE, detail, { n: 5, cellar: false, far: 2 });
  }
  kit.material = 'white';
  for (const [a, b, h] of [[-34, -26, 12.2], [-5, 1, 12.2], [1, 7, 11.6], [32, 36, 11.6]]) hall.panel(a, b, foot, h, 0);
  if (!T) {
    kit.material = 'stone';
    ledge(hall, -34, 1, 11.78, 12.2, .25, detail);
    ledge(hall, 1, 36, 11.18, 11.6, .25, detail);
  }
  // its end stands 2.6 m past the corner pavilion, over the easternmost tower
  { const f = facade(kit, 36, -115.3, 1, 0); kit.material = 'white'; f.panel(-1.3, 1.3, footOf(ground, [35, -116.6, 36, -114]), 11.6, 0); kit.material = 'stone'; if (!T) { ledge(f, -1.3, 1.3, 10.7, 11.05, 0.12, detail); ledge(f, -1.3, 1.3, 11.18, 11.6, 0.25, detail); } }
  // the ranges round the small court in the north-west: rectory, then the law school
  ring(kit, {
    box: [-71, -121.2, -31, -62.4], court: [-55, -105, -43.4, -89.6], eaves: 12.2, rise: 6, step: 5.85, skin: WHITE, rows: [], cellar: false, hide: 'r',
    // Five by four openings on DES.00041334. Portugal-174 shows the
    // proposal for the windows above the cloister, not a second arcade.
    arcades: T ? [] : [{ step: 3, spring: 2.35, rise: 1.22, top: 4.1, w: 1.28, deep: 2.3 }],
    innerStep: 3.8, inner: T ? [] : [window(4.85, 2.1, .6, { head: 'ledge' }), window(8.67, 1.74, .6)],
    bands: [[4.6, 0.3, 0.12], [11.2, 0.35, 0.12]], quoins: 0.9,
    faces: {
      l: [window(-3.2, 1.95, .53, { only: i => i < 6, minor: true }), window(1.5, 1.86, .65, { only: i => i > 1 }), window(6.2, 2.94, .74)],
      b: [window(-3.4, 1.92, .63), window(1.1, 1.85, .62), window(5.8, 3.1, .78, { bars: [4, 4] })],
    }, leave: (face, u) => face === 'b' && u < -6, far: T ? 2 : far,
  }, ground, detail);
  // DES.00041357. The only four paired axes on the court return are
  // between the ornate door and the clock tower. Keep both ends blank.
  const westFace = facade(kit, -31, 0, 1, 0), base = footOf(ground, [-32, -121.2, -31, -62.4]);
  kit.material = 'white';
  westFace.panel(62.4, 80.75, base, 12.2, 0); westFace.panel(96.75, 121.2, base, 12.2, 0);
  front(westFace, 80.75, 96.75, base, 12.2, [window(1, 1.6, .56), window(4.14, 3.04, .74, { head: 'ledge', bars: [3, 5] })],
    WHITE, detail, { n: 4, far: 1, cellar: false });
  if (!T) { kit.material = 'stone'; ledge(westFace, 62.4, 100.4, 11.76, 12.2, .24, detail); }
  if (!T) { const f = facade(kit, -31, -78.6, 1, 0); portal(f, { half: 1.1, top: 2.9, beam: 4.2, gable: 'none' }, 'stone', detail); if (detail === 0) balcony(f, 0, 2.2, 4.36, 'stone', 1); portal(f, { half: 0.8, top: 6.9, beam: 7.7, y0: 4.36, gable: 'round', columns: 0 }, 'stone', detail); kit.material = 'stone'; steps(f, 0, 1.4, 0, yard, detail, { landing: 0.9 }); }
  saoPedro(kit, ground, yard, detail, year);
  teeth(facade(kit, -15.5, -100.4, 0, 1), -10.5, 10.4, 12.2, detail); teeth(facade(kit, 20, -100.4, 0, 1), -12.8, 12, 11.6, detail); teeth(facade(kit, -31, -88, 1, 0), -11.6, 11.8, 12.2, detail); teeth(facade(kit, 32.4, -102, -1, 0), -1.4, 11.6, 12.8, detail);
  // the north: merlons along the eaves; between the round towers (older than all this: a volume of their own, alcacova 'towers') a passage built out on nine arches
  const N = [-43.1, -22.5, -2.8, 16.5], Z = [-121.5, -119.8, -118, -116.6];
  teeth(facade(kit, 27, -116.6, 0, -1), -5.2, 7.8, 11.6, detail); teeth(facade(kit, -58, -121.2, 0, -1), -11.8, 12.8, 12.2, detail);
  if (!arched) { teeth(facade(kit, -16.5, -119, 0, -1), -17.3, 14, 12.2, detail); teeth(facade(kit, 9, -116.6, 0, -1), -5.4, 7.8, 11.6, detail); }
  for (let i = 0; i < 3 && arched; i++) {
    passage(kit, [N[i], Z[i]], [N[i + 1], Z[i + 1]], ground, detail, [6, 5, 6][i]);
    // Narrow lights recessed behind the arcade. Place them within
    // each clear span, not on the axes of a different range behind it.
    if (!T) for (let k = -1; k <= 1; k++) {
      const x = (N[i] + N[i + 1]) / 2 + k * (N[i + 1] - N[i] - 3.2) / 3;
      const z = x < -31 ? -121.2 : x < 1 ? -119 : -116.6;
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
  const { kit, at, out } = f, n = detail ? 1 : Math.max(1, Math.round(Math.abs(u1 - u0) / 0.32)), y = (t: number) => y0 + (y1 - y0) * t, u = (t: number) => u0 + (u1 - u0) * t, both = (a: number, b: number, lo: number, hi: number) => { for (const s of [1, -1]) kit.quad(at(u(a), y(a) + lo, d + s * 0.02), at(u(b), y(b) + lo, d + s * 0.02), at(u(b), y(b) + hi, d + s * 0.02), at(u(a), y(a) + hi, d + s * 0.02), out.clone().multiplyScalar(s)); };
  kit.material = 'iron'; both(0, 1, h - 0.07, h); if (!detail) both(0, 1, 0.12, 0.17);
  if (!detail) for (let i = 0; i <= n; i++) { const t = i / n, w = 0.016 / Math.abs(u1 - u0); both(Math.max(0, t - w), Math.min(1, t + w), 0, h); }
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
export const viaLatina: Builder = (own, it, land, detail) => within(own, PALACE_PARTS.viaLatina, land, (kit) => {
  const from = -26, to = 32, cx = 1, deck = 3.6, T = detail === 2, face = facade(kit, 0, -97.2, 0, 1), old = it.look?.state === 'old', gap: [number, number] = old ? [cx - 3, cx + 3] : [cx - 8.6, cx + 8.6];
  const slab = (y: number, matter: string, down = false) => { kit.material = matter; kit.quad(v3(from, y, -100.7), v3(to, y, -100.7), v3(to, y, -97), v3(from, y, -97), down ? v3(0, -1, 0) : UP); };
  if (old) front(face, from, to, -1.5, deck, [{ y: 0.05, t: 1.7, w: 1.35, rise: 0.8, back: 'stoneDark', frame: 0.25 }], WHITE, detail, { step: 4.1, cellar: false, inset: 0.7, hide: (u) => Math.abs(u - cx) < 4 });
  else {
    // The two flights against the end walls flank the low barred lights.
    // DES.00041363 and 40837, Chiado 596 and Novais (makers-107).
    for (const [a, b, count, door] of [[from, -7.6, 4, 0], [9.6, to, 5, 4]]) {
      front(face, a, b, -1.5, deck, [window(.62, 1.79, .76, { rise: .24, bars: [4, 5], only: i => i !== door })], WHITE, detail, { n: count, cellar: false, far: 2 });
      portal(face, { u: a + (b - a) * (door + .5) / count, half: .76, top: 2.22, beam: 2.82, columns: 0, gable: 'none' }, 'stone', detail);
    }
    kit.material = 'white'; face.panel(-7.6, 9.6, -1.5, deck, 0);
  }
  kit.material = 'white';
  for (const [u, s] of [[from, -1], [to, 1]]) kit.quad(v3(u, -1.5, -100.7), v3(u, deck, -100.7), v3(u, deck, -97.2), v3(u, -1.5, -97.2), v3(s, 0, 0));
  slab(deck, 'paving');
  const posts = (each: (u: number) => void) => { for (const [a, b] of [[from, gap[0]], [gap[1], to]]) for (let i = 0, n = Math.round((b - a) / 3.3); i <= n; i++) each(a + 0.25 + (b - a - 0.5) * i / n); };
  for (const [a, b] of [[from, gap[0]], [gap[1], to]]) {
    if (old) rail(face, a, b, deck, .95, -.12, 'timber', detail, false);
    else {
      const centre = a===from ? -23.6 : 29.4;
      galleryRail(face, a, centre-1.4, deck, -.12, detail);
      galleryRail(face, centre+1.4, b, deck, -.12, detail);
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
  slab(7.5, 'stone'); if (!T) slab(7.15, 'plaster', true);
  kit.material = 'stone'; face.block(from, to, 7.15, 7.5, -0.3, 0.25);
  for (const [u, s] of [[from, -1], [to, 1]]) kit.quad(v3(u, 7.15, -100.7), v3(u, 7.5, -100.7), v3(u, 7.5, -97), v3(u, 7.15, -97), v3(s, 0, 0));
  for (const [a, b] of [[from, gap[0] + 2.3], [gap[1] - 2.3, to]]) galleryRail(face, a, b, 7.5, .1, detail);
  if (!T) posts((u) => { kit.material = 'stone'; if (detail) { face.panel(u - 0.13, u + 0.13, deck, 7.15, -0.12); return; } face.block(u - 0.22, u + 0.22, deck, deck + 0.95, -0.34, 0.1); turned(kit, u, -97.32, [[0.18, 4.55], [0.14, 6.85], [0.24, 7.15]], 8); });
  // three arches under a gable before the doors of the great hall
  const z0 = -96.3, p = facade(kit, cx, z0, 0, 1), h = 6.1, D = 4.4;
  kit.material = 'stone';
  p.panel(-h, h, -1, deck, 0);
  p.wall(-h, h, deck, 10.2, [-3.75, 0, 3.75].map((u) => ({ u, half: u ? 1.35 : 1.5, y0: deck, spring: u ? 7.9 : 8.1, rise: u ? 1.35 : 1.5 })), detail ? 4 : 10, T ? { back: 'stoneDark', depth: 0.3 } : { depth: 0.75, reveal: 'stone' });
  for (const s of [-1, 1]) {
    const g = facade(kit, cx + s * h, z0 - D / 2, s, 0);
    kit.material = 'stone'; g.panel(-D / 2, D / 2, -1, deck, 0);
    g.wall(-D / 2, D / 2, deck, 10.2, [{ u: s * 0.35, half: 1.15, y0: deck, spring: 7.9, rise: 1.15 }], detail ? 3 : 8, { depth: 0.6, reveal: 'stone', ...(T ? { back: 'stoneDark' } : {}) });
    for (const u of [1.88, 5.6]) pilaster(p, s * u, 0.3, deck, 10.1, 0.18, detail);
    finial(kit, cx + s * 5.7, z0 - 0.3, 11.1, 1.8, detail, true);
  }
  kit.material = 'stone';
  swept(kit, rect(cx - h, z0 - D, cx + h, z0), [[0.12, 10.1], [0.12, 10.5], [0.45, 10.7], [0.45, 11.1]]);
  shaped(p, 0, [[h + 0.45, 11.1], [0, 14.1]], -D - 1, 0.4);
  if (!T) {
    kit.material = 'plaster'; kit.quad(v3(cx - h, 9.9, z0 - 0.7), v3(cx + h, 9.9, z0 - 0.7), v3(cx + h, 9.9, -100.6), v3(cx - h, 9.9, -100.6), v3(0, -1, 0));
    kit.material = 'paving'; kit.quad(v3(cx - h, deck + 0.02, z0), v3(cx + h, deck + 0.02, z0), v3(cx + h, deck + 0.02, -97.2), v3(cx - h, deck + 0.02, -97.2), UP);
    kit.material = 'marble'; shaped(p, 0, [[0.5, 11.4], [0.95, 12], [0.85, 12.5], [0.3, 13.2]], 0.35, 0.6);
    const top = p.at(0, 0, -0.2); robed(kit, top.x, top.z, 14, 1.6, detail);
    for (const s of [-1, 1]) finial(kit, cx + s * 3, z0 - 0.3, 12.5, 1.5, detail, true);
    // two doors with windows over them, and between them the group: a medallion held up by Justice and Fortitude
    const back = facade(kit, cx, -100.4, 0, 1);
    for (const s of [-1, 1]) { portal(back, { u: s * 3.75, half: 0.85, top: 6.4, rise: 0.25, beam: 7.1, y0: deck, gable: 'none', columns: 0, out: 0.3 }, 'stone', detail); kit.material = 'glass'; back.panel(s * 3.75 - 0.6, s * 3.75 + 0.6, 7.7, 9.3, 0.06); }
    kit.material = 'marble'; shaped(back, 0, [[1.2, deck], [1.3, 5.2], [0.95, 6.2], [1.15, 7.4], [0.8, 8.7], [0.3, 9.5]], 0, 0.3);
    if (!detail) { kit.material = 'stoneOld'; for (const s of [-1, 1]) { const q = back.at(s * 0.85, 0, 0.5); robed(kit, q.x, q.z, 5.6, 1.7, detail); } kit.material = 'stoneDark'; back.fill({ u: 0, half: 0.45, y0: 6.3, spring: 7, rise: 0.45 }, 0.33, 8); }
  }
  // the steps: a fan up to half height, then a flight to either hand along the front
  const top = 1.7, r0 = 2.6, r1 = 5.8, zc = z0 + 2.1;
  if (T) { kit.material = 'paving'; kit.quad(v3(cx - 5.8, 0, zc + 4), v3(cx + 5.8, 0, zc + 4), v3(cx + 2.6, top, zc), v3(cx - 2.6, top, zc), v3(0, 1, 1)); kit.material = 'stone'; for (const s of [-1, 1]) kit.quad(v3(cx + s * r0, -1, zc), v3(cx + s * 8.6, -1, zc), v3(cx + s * 8.6, deck, zc), v3(cx + s * r0, top, zc), v3(0, 0, 1)); kit.quad(v3(cx - 8.6, deck, -97.2), v3(cx - 8.6, deck, zc), v3(cx + 8.6, deck, zc), v3(cx + 8.6, deck, -97.2), UP); return; }
  kit.material = 'paving'; fan(facade(kit, cx, zc, 0, 1), 0, r0, r1, 0, top, detail);
  kit.quad(v3(cx - r0 - 0.4, top, z0), v3(cx + r0 + 0.4, top, z0), v3(cx + r0 + 0.4, top, zc), v3(cx - r0 - 0.4, top, zc), UP);
  // an oval light behind the landing
  kit.material = 'iron'; kit.fan(Array.from({ length: 12 }, (_, i) => p.at(Math.cos(i * Math.PI / 6) * 0.85, 2.55 + Math.sin(i * Math.PI / 6) * 0.45, 0.03)), p.out);
  const f = facade(kit, cx, zc, 0, 1), w = zc - z0, k = detail ? 4 : 11;
  for (const s of [-1, 1]) {
    const span = (a: number, b: number, y: number, matter: string) => { kit.material = matter; f.block(Math.min(s * a, s * b), Math.max(s * a, s * b), -1, y, -w - 0.02, 0); };
    for (let i = 0; i < k; i++) span(r0 + 0.4 + i * 3.6 / k, r0 + 0.4 + (i + 1) * 3.6 / k, top + (deck - top) * (i + 1) / k, 'stone');
    span(6.6, 8.6, deck, 'stone'); kit.material = 'stone'; f.block(Math.min(s * 6.1, s * 8.6), Math.max(s * 6.1, s * 8.6), deck - 0.4, deck, -w - 0.95, -w + 0.02);
    kit.material = 'door'; f.panel(s * 7.6 - 0.5, s * 7.6 + 0.5, 0, 2, 0.03);
    slant(f, s * (r0 + 0.4), top + 0.1, s * 6.6, deck + 0.05, 0.95, -0.1, detail); rail(f, Math.min(s * 6.6, s * 8.6), Math.max(s * 6.6, s * 8.6), deck, 0.95, -0.1, 'iron', detail, false);
    const end = facade(kit, cx + s * 8.5, zc - w / 2 - 0.45, s, 0); rail(end, -w / 2 - 0.4, w / 2 + 0.4, deck, 0.95, 0, 'iron', detail, false);
    kit.material = 'stone'; for (const [u, y] of [[r0 + 0.4, top], [6.6, deck], [8.5, deck]] as const) f.block(s * u - 0.18, s * u + 0.18, y, y + 1.15, -0.3, 0.06);
  }
  // a flight at either end of the gallery
  for (const x of [-23.6, 29.4]) {
    const g = facade(kit, x, -97.2, 0, 1);
    // Straight between the two existing parapets, even for this 3.6 m rise.
    // The generic high-door fallback would turn it across the facade.
    kit.material = 'stone';
    for (let i=0;i<20;i++) g.block(-1.4,1.4,-.6,deck-i*.18,0,.3+i*.3375);
    for (const s of [-1, 1]) walling(kit, [x + s * 1.5, -97.2], [x + s * 1.5, -90.4], 0.22, () => 0, 'stone', detail, { top: [deck + 0.75, 0.75] });
  }
});

/** portaFerrea: the gate with its passage, 1633-34, after Antonio Tavares's design, by Isidro Manuel (Pimentel, A Morada da Sabedoria). */
export const portaFerrea: Builder = (own, _it, land, detail, year) => within(own, PALACE_PARTS.portaFerrea, land, (kit) => {
  // The roof continues from São Pedro. The sculptures stand against
  // white masonry, not silhouetted against the sky (Bonney, world-308).
  for (const [x, nx] of [[32.4, -1], [45.4, 1]]) {
    const f = facade(kit, x, -82.5, nx, 0);
    kit.material = 'white';
    f.panel(-5.2, -1.9, -1.5, 6.2, 0);
    f.panel(1.9, 5.2, -1.5, 6.2, 0);
    f.panel(-5.2, 5.2, 6.2, 11.6, 0);
    if (nx < 0 && detail < 2) for (const u of [-2.7, 2.7]) {
      kit.material = 'stone'; f.panel(u - .48, u + .48, 9.968, 11.023, .05);
      kit.material = 'glass'; f.panel(u - .34, u + .34, 10.101, 10.89, .08);
      kit.material = 'white'; f.panel(u - .34, u + .34, 10.454, 10.516, .093);
    }
  }
  for (const s of [-1, 1]) {
    kit.material = 'white'; facade(kit, 38.9, -82.5 + s * 5.2, 0, s).panel(-6.5, 6.5, -1.5, 11.6, 0);
    kit.material = 'stone'; facade(kit, 38.9, -82.5 + s * 1.9, 0, -s).panel(-6.5, 6.5, -1.5, 6.2, 0);
  }
  gateVault(kit, detail);
  kit.material = 'tile';
  const joined = year >= 1698, end = joined ? -77.4 : -77, ridge = joined ? 39.15 : 38.9;
  // Set the eaves back behind the carved frieze. With a continuous
  // overhang the tiles pierced the head above the king's niche.
  for (const s of [-1, 1]) for (const [a, b, setback] of [[-88, -84.18, 0], [-84.18, -80.82, .099], [-80.82, end, 0]]) {
    const r = (z: number) => 38.9 + (ridge - 38.9) * (z + 88) / (end + 88);
    const lip = (z: number) => {
      const eave = r(z) + s * (6.9 + (joined ? .3 * (z + 88) / (end + 88) : 0));
      return v3(eave + (r(z) - eave) * setback, 11.6 + 3 * setback, z);
    };
    kit.quad(lip(a), v3(r(a), 14.6, a), v3(r(b), 14.6, b), lip(b), v3(s * .3, 1, 0));
    kit.material = 'white';
    kit.quad(lip(a), lip(b), v3(38.9, 11.6, b), v3(38.9, 11.6, a), v3(0, -1, 0));
    kit.material = 'tile';
  }
  kit.material = 'white';
  if (detail < 2) for (const [x, nx] of [[32.4, -1], [45.4, 1]]) {
    const f = facade(kit, x, -82.5, nx, 0);
    kit.material = 'stone'; ledge(f, -5.2, 5.2, 11.28, 11.611, .414, detail);
  }
  kit.material = 'white';
  kit.tri(v3(32.4, 11.6, -87.7), v3(45.4, 11.6, -87.7), v3(38.9, 14.6, -87.7), v3(0, 0, -1));
  // The adjoining wing can be culled or drawn at another level.
  const cap = joined ? end : -77.3;
  kit.tri(v3(32.4, 11.6, cap), v3(45.4, 11.6, cap), v3(ridge, 14.6, cap), v3(0, 0, 1));
  kit.material = 'paving'; kit.quad(v3(32.4, 0.02, -84.6), v3(45.6, 0.02, -84.6), v3(45.6, 0.02, -80.4), v3(32.4, 0.02, -80.4), UP);
  ironGate(kit, 45.4, -82.5, 1, 4.4, detail); ironGate(kit, 32.4, -82.5, -1, 4, detail);
});

/** saoMiguel: the palace's chapel, Marcos Pires from 1517; its Manueline door is on the flank to the court. */
export const saoMiguel: Builder = (own, _it, land, detail) => within(own, PALACE_PARTS.saoMiguel, land, (kit, ground) => {
  const box: Box = [-43, -76.2, -28.8, -38.6], f = facade(kit, -28.8, 0, 1, 0), foot = footOf(ground, box);
  wing(kit, { box, eaves: 12.7, rise: 5.2, skin: WHITE, hide: 'r', faces: { l: [window(5.5, 3, 0.5, { rise: 0.5 })], f: [window(6, 3, 0.6, { rise: 0.6 })], b: [] }, step: 9, cellar: false, foot }, ground, detail);
  // u runs to the north on a face that looks east: u = -z
  const wins = [44, 59.5, 66], half = 0.62;
  kit.material = 'white';
  if (detail === 0) f.wall(38.6, 76.2, foot, 12.7, wins.map((u) => ({ u, half, y0: 5.1, spring: 9.2, rise: 0.62 })), 7, { depth: 0.45, reveal: 'stone', back: 'glass' });
  else { f.panel(38.6, 76.2, foot, 12.7, 0); kit.material = 'glass'; for (const u of wins) f.fill({ u, half, y0: 5.1, spring: 9.2, rise: detail === 2 ? 0 : 0.6 }, 0.1, 3); }
  kit.material = 'stone';
  if (detail === 0) for (const u of wins) f.surround({ u, half, y0: 5.1, spring: 9.2, rise: 0.62 }, 0.35, 0.14, 7);
  // the Manueline door: ropes twisting up into three pinnacles
  portal(f, { u: 53, half: 1.25, top: 3.4, rise: 1.2, beam: 7, gable: 'none', columns: 0, out: 0.35 }, 'stone', detail);
  if (detail < 2) {
    kit.material = 'stone';
    for (const s of [-1, 1]) { const p = f.at(53 + s * 2, 0, 0.2); turned(kit, p.x, p.z, [[0.34, 0], [0.24, 0.5], [0.24, 6.6], [0.36, 6.9], [0.24, 7.2], [0, 9]], detail ? 4 : 7); }
    f.block(51, 55, 6.4, 6.8, 0, 0.35); shaped(f, 53, [[1.7, 6.8], [1.1, 7.4], [0.25, 8.4], [0.1, 9.6]], 0, 0.3); crossOn(f, 53, 9.4, 1.3, 0.15, detail);
    ledge(f, 38.6, 76.2, 12.25, 12.7, 0.35, detail);
    for (const u of [39, 49.4, 56.6, 70]) f.block(u - 0.55, u + 0.55, -1, 11, 0, 0.7);
    steps(f, 53, 1.8, 0.25, () => 0, detail, { landing: 0.9 });
  }
  // the turret of its stair, at the corner by the library
  kit.material = 'white'; turned(kit, -29.6, -37.6, [[1.25, -2], [1.25, 15.2]], [10, 6, 4][detail]);
  kit.material = 'stone'; turned(kit, -29.6, -37.6, [[1.25, 14.9], [1.55, 15.2], [1.55, 15.5], [1.1, 15.6], [0.95, 16.8], [0, 17.6]], [10, 6, 4][detail]);
  teeth(f, 40, 76, 12.7, detail);
});

/** joanina: John V's library, 1717-28 (Gaspar Ferreira): three rooms over the lower floors down the hill, its triumphal door to the court. */
export const joanina: Builder = (own, _it, land, detail) =>
  within(own, PALACE_PARTS.joanina, land, (kit, ground) => library(kit, ground, detail));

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
  const xg = -55.4, za = -16, zb = -7, zm = -11.6, low = Math.min(-3, Math.max(-8.5, ground(-58, zm))), sill = low + 1.5, R = 3.9, T = detail === 2, foot = low - 1.5, f = facade(kit, xg, zm, -1, 0);
  // the wall with the gate, sweeping up to it from both sides
  kit.material = 'stoneOld';
  const half = zb - zm;
  for (const s of [-1, 1]) for (const [a, b, ya, yb] of [[0, 1.6, 4.2, 4.2], [1.6, 2.4, 4.6, 4.4], [2.4, half, 4.4, 3.1]] as const) {
    const u0 = s * a, u1 = s * b, door = a === 0;
    for (const d of [0, -0.5]) { const out = d ? f.out.clone().negate() : f.out; if (door) { kit.quad(f.at(s * 1, foot, d), f.at(u1, foot, d), f.at(u1, sill + yb, d), f.at(s * 1, sill + ya, d), out); if (s > 0) { kit.quad(f.at(-1, foot, d), f.at(1, foot, d), f.at(1, sill, d), f.at(-1, sill, d), out); kit.quad(f.at(-1, sill + 2.8, d), f.at(1, sill + 2.8, d), f.at(1, sill + ya, d), f.at(-1, sill + ya, d), out); } } else kit.quad(f.at(u0, foot, d), f.at(u1, foot, d), f.at(u1, sill + yb, d), f.at(u0, sill + ya, d), out); }
    kit.quad(f.at(u0, sill + ya, 0), f.at(u1, sill + yb, 0), f.at(u1, sill + yb, -0.5), f.at(u0, sill + ya, -0.5), UP);
  }
  for (const s of [-1, 1]) kit.quad(f.at(s * half, foot, 0), f.at(s * half, sill + 3.1, 0), f.at(s * half, sill + 3.1, -0.5), f.at(s * half, foot, -0.5), v3(0, 0, s));
  kit.material = 'iron'; f.panel(-1, 1, sill, sill + 2.8, -0.25); kit.quad(f.at(-1, sill, -0.26), f.at(1, sill, -0.26), f.at(1, sill + 2.8, -0.26), f.at(-1, sill + 2.8, -0.26), f.out.clone().negate());
  if (!T) {
    kit.material = 'stone';
    for (const s of [-1, 1]) { f.block(Math.min(s, s * 1.5), Math.max(s, s * 1.5), sill, sill + 3.6, -0.6, 0.2); const p = f.at(s * 1.5, 0, 0); finial(kit, p.x, p.z, sill + 4.3, 1.1, detail, true); }
    f.block(-1.5, 1.5, sill + 2.8, sill + 3.6, -0.6, 0.2); f.block(-1.8, 1.8, sill + 3.6, sill + 4.2, -0.75, 0.35);
    shaped(f, 0, [...scroll(1.4, 0.55, sill + 4.2, sill + 5.2, detail ? 2 : 5), [0.55, sill + 5.6]], -0.5, 0.1, true);
    kit.material = 'marble'; const p = f.at(0, 0, -0.2); robed(kit, p.x, p.z, sill + 5.6, 2, detail);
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
