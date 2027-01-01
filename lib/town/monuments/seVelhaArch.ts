import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { lineWaxPassage, waxOpening } from './sePassageLining.ts';
import { DOWN, UP, boxFaces, facade, v3, type Facade } from './medievalKit.ts';
import { hole, leanTo, pierced, under, type Box, type P2 } from './medievalParts.ts';
import { pierce } from './cruzPassages.ts';
import { SE_SILL } from './seVelhaWalk.ts';
import { within } from './medievalVolumes.ts';
import type { Builder } from '../build.ts';

// The arch over the Rua da Ilha and the room on it, by the south-west corner of the old cathedral (ticket 1144).
//   G. Elsden's plan of the church (about 1773) has the room, the "Caza da Cera": five corners, a window to the square, and the long side next to the house over the way
//   left open. His plan of the ground of the Press has the street under it: the word "Arco" between the corner of the church and that house, and no room on the ground.
//   The view of 1870 (Vasconcelos, A Sé-Velha de Coimbra, pl. IV) and a print of after 1860 show both from the square: a round arch from the turret to the house, a white
//   house seen through it, over it a wall with one window under a roof that climbs to the house. The parish met there; from the room one went to the choir and the
//   cloister. Begun in the 18th century by common opinion, there in 1772, pulled down in 1896 (Loureiro, Toponímia I, pp. 110-111).
//   Heights are read off the view of 1870: the lines of the house beside it run on to the room, which lies 2-3 m deeper; ten standpoints on the square that fit the view give each
//   height within some 0.4 m, the middle is taken. GUESSED: the whole side away from the square, the walls of the passage, the steps up to the floor of the room.
// The frame is the church's: x to the south, z to the west, the sill of the west door at 0.

/** How high the passage to the choir stair lies. */
const LIFT = 67.6 - SE_SILL, SIDE = 9.95;
/** The corner of the church and the end of the passage; the corners of the house over the way on the square and on the lane behind (lib/town/altaLanes.ts). */
const TURRET: P2 = [9.9, -2], END: P2 = [14.9, -5], HOUSE: P2 = [10.06, 2.12], CORNER: P2 = [14.04, -1.6];
/** The room meets the wall of that house here and there. */
const NEAR: P2 = [11.82, 0.48], FAR: P2 = [14.9, -2.4];
const ROOM: readonly P2[] = [TURRET, NEAR, CORNER, FAR, END, [TURRET[0], END[1]]];
/** Crown of the arch over the street, top of the wall at the church, and at the house. */
const CROWN = 5.2, EAVES = 9.05, TOP = 9.5, SILL = 7.1, HEAD = 8.45;
/** The opening on the square and the one at the back, along their walls from the church's side, m. */
const FRONT = [0.28, 3], BACK = [0.25, 2.45];
const wallAt = (a: P2, b: P2, u: number): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l]; };
const PIERS: readonly P2[] = [wallAt(TURRET, NEAR, FRONT[0]), wallAt(END, FAR, BACK[0]), wallAt(END, FAR, BACK[1]), wallAt(TURRET, NEAR, FRONT[1])];

/** What stands in the way on the street, and the room over one's head; heights above the sea. */
export const archSolids = (): { ring: P2[]; low: number; high: number }[] => ([
  { ring: [[SIDE - 0.3, -11.3], [END[0], -11.3], END, [SIDE - 0.3, END[1]]], low: -4, high: LIFT + 4.8 },
  { ring: [[TURRET[0], END[1]], TURRET, PIERS[0], PIERS[1], END], low: -4, high: TOP },
  { ring: [NEAR, CORNER, FAR, PIERS[2], PIERS[3]], low: -4, high: TOP },
  { ring: [...ROOM], low: CROWN - 1, high: TOP },
] as { ring: P2[]; low: number; high: number }[]).map((s) => ({ ...s, low: SE_SILL + s.low, high: SE_SILL + s.high }));

export const seVelhaWaxHouse: Builder = (own, it, land, detail) => {
  const { kit, ground } = within('seVelhaWaxHouse', own, it, land), n = [12, 8, 4][detail];
  // the passage along the church, to the way up to the cloister
  const passage = pierce(kit, 0, 0, 0, 0, waxOpening.cuts, waxOpening.sill);
  const p: Box = [SIDE - 0.3, -11.3, END[0], END[1]], low = Math.min(under(ground, p), -0.5);
  for (const [i, { f, half }] of boxFaces(kit, ...p).entries()) { kit.material = 'plaster'; pierced(f, -half, half, low, LIFT + (i === 3 ? 4.8 : 3.6), i === 1 ? [[hole(-1.85, 0.8, LIFT + 1.2, LIFT + 2.6, 0), hole(1.85, 0.8, LIFT + 1.2, LIFT + 2.6, 0)]] : [], detail, { back: 'dark', trim: 'stone' }); }
  leanTo(kit, p, 'r', LIFT + 3.6, LIFT + 4.8, detail, { wall: 'plaster', over: 0.15 });
  passage?.();
  lineWaxPassage(kit, p, LIFT + 3.6, LIFT + 4.8);

  // the two faces over the street, each from the church's side to the house's
  const foot = Math.min(...ROOM.map(([x, z]) => ground(x, z))) - 0.8;
  const [dx, dz] = [HOUSE, CORNER].reduce((a, b) => [b[0] - a[0], b[1] - a[1]]), long = Math.hypot(dx, dz);
  /** the roof climbs evenly to the wall of the house */
  const roof = ([x, z]: P2) => TOP - (TOP - EAVES) * Math.max(0, (dz * (x - HOUSE[0]) - dx * (z - HOUSE[1])) / long) / 3.12;
  const face = (a: P2, b: P2) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), sign = (b[1] - a[1]) * ((a[0] + b[0]) / 2 - 12.5) - (b[0] - a[0]) * ((a[1] + b[1]) / 2 + 2.6) > 0 ? 1 : -1; return { l, sign, f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, sign * (b[1] - a[1]) / l, -sign * (b[0] - a[0]) / l) }; };
  const rings: V3[][] = [];
  for (const [a, b, [u0, u1], window] of [[TURRET, NEAR, FRONT, true], [END, FAR, BACK, false]] as const) {
    const { f, l, sign } = face(a, b), way = (u: number) => sign * (l / 2 - u), half = (u1 - u0) / 2, arch = { u: way((u0 + u1) / 2), half, y0: foot, spring: CROWN - half, rise: half }, [lo, hi] = [Math.min(roof(a), roof(b)), Math.max(roof(a), roof(b))], over = CROWN + 0.5;
    kit.material = 'plaster';
    f.wall(-l / 2, l / 2, foot, over, [arch], n, { depth: 0.02, reveal: 'plaster' });
    const light = hole(way(1.45), 1.05, SILL, HEAD, 0);
    pierced(f, -l / 2, l / 2, over, lo, window ? [[light]] : [], detail, { depth: 0.18, back: 'glass', reveal: 'plaster', trim: 'stone', w: 0.14 });
    if (hi > lo) { const u = way(roof(a) > roof(b) ? 0 : l); kit.tri(f.at(-l / 2, lo, 0), f.at(l / 2, lo, 0), f.at(u, hi, 0), f.out); }
    if (window && detail === 0) { kit.material = 'white'; for (const k of [-1, 0, 1]) f.block(light.u + k * 0.26 - 0.02, light.u + k * 0.26 + 0.02, SILL, HEAD, -0.17, -0.13); for (const k of [1, 2, 3]) { const y = SILL + k * (HEAD - SILL) / 4; f.block(light.u - 0.52, light.u + 0.52, y - 0.02, y + 0.02, -0.17, -0.13); } }
    const at = (k: number): V3 => { const t = Math.PI * (1 - k / n); return f.at(arch.u - sign * half * Math.cos(t), arch.spring + half * Math.sin(t), 0); };
    rings.push([f.at(way(u0), foot, 0), ...Array.from({ length: n + 1 }, (_, k) => at(k)), f.at(way(u1), foot, 0)]);
  }
  // under the room: the walls of the street and the vault from the one arch to the other
  const [front, back] = rings; kit.material = 'plaster';
  const middle = v3(12.4, CROWN - 1.6, -2.4);
  for (let i = 0; i + 1 < front.length; i++) { const q = [front[i], front[i + 1], back[i + 1], back[i]] as const, c = q.reduce((s, v) => s.add(v), v3(0, 0, 0)).multiplyScalar(0.25), side = i === 0 || i === front.length - 2; kit.quad(...q, side ? v3(middle.x - c.x, 0, middle.z - c.z) : middle.clone().sub(c)); }
  // the corner of the wall behind that no house covers, the strip over the roof of the passage, and the sides against the house and the church
  for (const [a, b, y] of [[CORNER, FAR, foot], [END, ROOM[5], LIFT + 3.4], [NEAR, CORNER, foot], [ROOM[5], TURRET, foot]] as const) { const { f, l, sign } = face(a, b), [s, e] = [sign * l / 2, -sign * l / 2]; kit.quad(f.at(s, y, 0), f.at(e, y, 0), f.at(e, Math.max(y, roof(b) + 0.1), 0), f.at(s, Math.max(y, roof(a) + 0.1), 0), f.out); }
  // one slope of tiles, its edge standing out over both faces
  const out = 0.16, tiles: P2[] = [[TURRET[0] - 0.79 * out, TURRET[1] + 0.61 * out], [NEAR[0] - 0.79 * out, NEAR[1] + 0.61 * out], CORNER, [FAR[0] + out, FAR[1]], [END[0] + out, END[1]], ROOM[5]], up = tiles.map((q) => v3(q[0], roof(q) + 0.1, q[1]));
  kit.material = 'tile';
  for (let i = 1; i + 1 < up.length; i++) kit.tri(up[0], up[i], up[i + 1], UP);
  if (detail === 2) return;
  for (const [i, j, nx, nz] of [[0, 1, -0.79, 0.61], [3, 4, 1, 0]] as const) {
    const a = up[i], b = up[j], drop = v3(0, -0.13, 0), [c, d] = [a.clone().add(drop), b.clone().add(drop)], in0 = v3(c.x - nx * out, c.y, c.z - nz * out), in1 = v3(d.x - nx * out, d.y, d.z - nz * out);
    kit.material = 'tile'; kit.quad(a, b, d, c, v3(nx, 0, nz)); kit.material = 'timber'; kit.quad(c, d, in1, in0, DOWN);
  }
};
