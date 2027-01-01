import type { GroundCut } from '../groundCut.ts';
import { ShapeUtils, Vector2 } from 'three';
import { boxFaces, facade, v3, type Detail, type MeshKit } from './medievalKit.ts';
import { corbels, flat, hood, type Box } from './medievalParts.ts';
import { belfry, gable, nave, roof } from './claraVelhaToday.ts';

// Santa Clara-a-Velha between the works of 1934-35 and the dig of 1995: the walls and roofs of today, the earth still 4.7 m over the floor of 1330.
//   MEASURED, each on a camera worked out from the surveyed church, good to some 0.3 m (dossiers/santa-clara-velha-ruin.md, 1960):
//   the ditch along the south wall and its water, the field and the fence of posts beside it, the yard of concrete with its shed at the south-west,
//   the deck at the open bay, the steps and the wall at the east end. Cards delcampe-2630805782 and 2523500537, photographs gaps1-489 (1958) and makers-169.
//   GUESS: the height of the land on the north side, the posts of the shed, the depth of the ditch.
// Frame: as in medievalClara.ts, heights over the church's own floor, which is 13 m over the sea.
export const FIELD = 4.7, WATER = 4.35, FENCE = 18.6, YEARS: readonly [number, number] = [1936, 1995];
/** The ditch: from the dry corner at the west to the steps at the east, the water under its western half. */
const DITCH: Box = [9, -51, 19.2, -3.5], POOL: readonly [number, number] = [-30.5, -9.5];
const YARD: Box = [18.9, -4, 27, 10.2], FLOOR = 5.6;

const TURN = 240.2 * Math.PI / 180, AT = [-682.6, 720.4] as const;
/** From the church's frame to metres from the forum. */
export const claraPoint = (x: number, z: number): [number, number] => [AT[0] - Math.cos(TURN) * x + Math.sin(TURN) * z, AT[1] - Math.sin(TURN) * x - Math.cos(TURN) * z];
const [x0, z0, x1, z1] = DITCH;
/** The relief is drawn in triangles of 14.6 m, wider than the ditch: it is left out there. */
export const claraCuts: readonly GroundCut[] = [{ from: YEARS[0], to: YEARS[1], above: 13, ring: [claraPoint(x0, z0), claraPoint(x1, z0), claraPoint(x1, z1), claraPoint(x0, z1)] }];

type Ground = (x: number, z: number) => number;
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));

function box(kit: MeshKit, b: Box, low: number, high: number, side: string, top = side) {
  for (const { f, half } of boxFaces(kit, ...b)) { kit.material = side; f.panel(-half, half, low, high, 0); }
  kit.material = top; flat(kit, b, high);
}

function ditch(kit: MeshKit, ground: Ground, detail: Detail) {
  // (along the field runs a low bank: it stands over the edge of the relief, which is cut in teeth, and goes down into the field behind it)
  const rows = [z1, -6, -8.6, -10.4, -12.8, -15.2, -17.6, -20, -22.4, -24.8, -27.2, -29.6, -31.4, -34, -36.8, -39.6, -42.4, -45.2, -48, z0 + 0.1, z0 - 1.1], across = [x0, 16.2, 17.5, x1 - 0.1, x1 + 1.1], last = across.length - 1;
  const bed = (z: number) => z > -9 ? 5.35 : z < -31 ? mix(4.6, 4.95, (-31 - z) / 18) : 3.9;
  const at = (i: number, k: number) => {
    const x = across[i], z = rows[k], rim = Math.max(ground(x, z), ground(x1, z), FIELD - 0.1) + 0.2;
    return v3(x, i === last || k === rows.length - 1 ? ground(x, z) - 0.25 : i === 3 ? rim : k === 0 || k === rows.length - 2 ? mix(rim, 5.4, k ? 0 : 1 - i / 3) : i === 2 ? Math.max(bed(z), FIELD - 0.05) : bed(z), z);
  };
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < last; i++) {
    kit.material = i === 1 && rows[k] < -8 && rows[k] > -31 ? 'earth' : 'lawn';
    const [a, b, c, d] = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)], up = v3(0, 1, 0);
    kit.tri(a, b, c, up); kit.tri(a, c, d, up);
  }
  // its bank outwards: under the field, and seen only where the relief of the field is not laid yet
  kit.material = 'lawn'; for (let k = 0; k + 1 < rows.length; k++) { const a = at(last, k), b = at(last, k + 1); kit.quad(v3(a.x, 0, a.z), v3(b.x, 0, b.z), b, a, v3(1, 0, 0)); }
  for (const k of [0, rows.length - 1]) for (let i = 0; i < last; i++) { const a = at(i, k), b = at(i + 1, k); kit.quad(v3(a.x, 0, a.z), v3(b.x, 0, b.z), b, a, v3(0, 0, k ? -1 : 1)); }
  kit.material = 'water'; flat(kit, [x0 + 0.5, POOL[0], 17, POOL[1]], WATER);
  if (detail === 2) return;
  // posts of cut willow with two wires, between the ditch and the field
  for (let z = -13; z > -57; z -= detail ? 5 : 2.2) { const y = ground(FENCE, z); box(kit, [FENCE - 0.07, z - 0.07, FENCE + 0.07, z + 0.07], y - 0.3, y + 1.25, 'timber'); }
  if (detail === 0) { kit.material = 'iron'; for (const h of [0.55, 1.05]) for (let z = -13; z > -55; z -= 4.4) kit.beam(v3(FENCE, ground(FENCE, z) + h, z), v3(FENCE, ground(FENCE, z - 4.4) + h, z - 4.4), 0.02, 0.02, v3(0, 1, 0)); }
}

/** The yard of concrete on its stone wall, with the open shed along the side of the church. */
function yard(kit: MeshKit, foot: number, detail: Detail) {
  const [a, b, c, d] = YARD;
  box(kit, YARD, foot, FLOOR, 'rough', 'concrete');
  box(kit, [c - 0.3, b, c, d], FLOOR, FLOOR + 0.25, 'rough', 'concrete'); box(kit, [a, b, c - 0.3, b + 0.3], FLOOR, FLOOR + 0.25, 'rough', 'concrete');
  const back = a - 1.1, front = a + 1.9, low = FLOOR + 2.15, high = FLOOR + 2.5, from = b + 0.4, to = d - 1.2;
  box(kit, [back - 0.15, from, back, to], foot, high - 0.05, 'white');
  for (const s of [0, 1]) { kit.material = 'lead'; kit.quad(v3(back - 0.3, high - s * 0.06, from - 0.3), v3(front + 0.3, low - s * 0.06, from - 0.3), v3(front + 0.3, low - s * 0.06, to + 0.3), v3(back - 0.3, high - s * 0.06, to + 0.3), v3(0, s ? -1 : 1, 0)); }
  if (detail < 2) for (let i = 0; i < 5; i++) { const z = from + 0.15 + (to - from - 0.3) * i / 4; box(kit, [front - 0.1, z - 0.1, front + 0.1, z + 0.1], FLOOR, low, 'white'); }
}

/** The plank deck at the open first bay, over the dry corner, and the ramp down from it. */
function deck(kit: MeshKit, detail: Detail) {
  if (detail === 2) return;
  const top = 6.85, [a, b, c, d]: Box = [9.7, -5.3, 12.9, -1.9], foot = 5;
  box(kit, [a, b, c, d], top - 0.12, top, 'timber');
  for (const x of [a + 0.2, c - 0.2]) for (const z of [b + 0.2, d - 0.2]) box(kit, [x - 0.07, z - 0.07, x + 0.07, z + 0.07], foot, top - 0.1, 'timber');
  kit.material = 'timber';
  for (const s of [0, 1]) kit.quad(v3(11.3, top - s * 0.1, d), v3(c, top - s * 0.1, d), v3(c, 5.35 - s * 0.1, 3.4), v3(11.3, 5.35 - s * 0.1, 3.4), v3(0, s ? -1 : 1, 0));
  if (detail) return;
  const rail = [[b, top], [d, top], [3.2, 5.4]];
  for (const [z, y] of rail) box(kit, [c - 0.1, z - 0.04, c - 0.02, z + 0.04], y - 0.1, y + 0.95, 'timber');
  kit.material = 'timber'; for (let i = 0; i < 2; i++) kit.beam(v3(c - 0.06, rail[i][1] + 0.93, rail[i][0]), v3(c - 0.06, rail[i + 1][1] + 0.93, rail[i + 1][0]), 0.07, 0.07, v3(0, 1, 0));
}

/** The end of the choir: the second arch of the middle chapel stands broken on its two piers, its vault to the church gone to a low dark recess (makers-169).
 *  The side chapels are low blocks with a cornice on brackets under a flat roof of slabs; the north one is GUESSED like the south. */
function choir(kit: MeshKit, foot: number, detail: Detail) {
  const L = -49.5, back = L - 1.3, front = L - 3.75, n = [9, 5, 2][detail], floor = 7.44, half = 2.85, spring = 7.3, rise = 3.15, R = (half * half + rise * rise) / (2 * half);
  const east = v3(0, 0, -1), at = (x: number, y: number, z: number) => v3(x, y, z);
  // the broken head, from the south round to the north: across, height before, height behind
  const head = ([[4.05, 9, 11.35], [3.75, 10.15, 11.6], [3.2, 11.05, 11.75], [2.2, 11.6, 11.95], [0.8, 11.95, 12.05], [-0.9, 11.85, 11.95], [-2.3, 11.35, 11.6], [-3.2, 10.6, 10.9], [-3.75, 9.5, 9.9]] as const).filter((_, i) => detail < 2 || i % 2 === 0);
  // the opening: a pointed arch, from its south foot over to the north
  const curve: [number, number][] = [-1, 1].flatMap((s) => Array.from({ length: n + (s > 0 ? 1 : 0) }, (_, i): [number, number] => { const k = s < 0 ? i / n : 1 - i / n, x = half * (1 - k); return [-s * x, spring + Math.sqrt(Math.max(0, R * R - (x - half + R) ** 2))]; }));
  const arch: [number, number][] = [[half, foot], ...curve, [-half, foot]], ring = [[head[0][0], foot], ...head.map(([x, y]) => [x, y]), [head.at(-1)![0], foot], ...[...arch].reverse()];
  for (const [z, dir] of [[front, 1], [back, -1]] as const) {
    const outline = z === front ? ring : [[head[0][0], foot], ...head.map(([x, , y]) => [x, y]), [head.at(-1)![0], foot], ...[...arch].reverse()];
    kit.material = 'stoneOld'; for (const t of ShapeUtils.triangulateShape(outline.map(([x, y]) => new Vector2(x, y)), [])) kit.tri(at(outline[t[0]][0], outline[t[0]][1], z), at(outline[t[1]][0], outline[t[1]][1], z), at(outline[t[2]][0], outline[t[2]][1], z), east.clone().multiplyScalar(dir));
  }
  kit.material = 'stoneDark'; for (let i = 0; i + 1 < arch.length; i++) { const [[a, b], [c, d]] = [arch[i], arch[i + 1]]; kit.quad(at(a, b, front), at(c, d, front), at(c, d, back), at(a, b, back), v3(-(a + c) / 2, spring - (b + d) / 2, 0)); }
  // rubble over it, uneven near by
  kit.material = 'rough'; const m = [4, 2, 1][detail], lump = (i: number, j: number) => { const q = Math.sin(i * 37.9 + j * 71.3) * 43758.5; return detail || j === 0 || j === m ? 0 : (q - Math.floor(q) - 0.4) * 0.45; };
  const top = (i: number, j: number) => { const [x, y0, y1] = head[i], t = j / m; return at(x + lump(i, j) * 0.3, y0 + (y1 - y0) * Math.sqrt(t) + lump(i, j), front + (back - front) * t); };
  for (let i = 0; i + 1 < head.length; i++) for (let j = 0; j < m; j++) { const up = v3((head[i][0] + head[i + 1][0]) * 0.3, 1, -0.4); kit.tri(top(i, j), top(i + 1, j), top(i + 1, j + 1), up); kit.tri(top(i, j), top(i + 1, j + 1), top(i, j + 1), up); }
  for (const i of [0, head.length - 1]) {
    const x = head[i][0], out = v3(Math.sign(x), 0, 0), low = head[i][1] - 0.15;
    kit.material = 'stoneOld'; kit.quad(at(x, foot, front), at(x, foot, back), at(x, low, back), at(x, low, front), out);
    kit.material = 'rough'; for (let j = 0; j < m; j++) { const a = top(i, j), b = top(i, j + 1); kit.quad(at(x, low, a.z), at(x, low, b.z), b, a, out); }
  }
  hood(facade(kit, 0, front, 0, -1), { u: 0, half, y0: foot, spring, rise }, 0.42, 0.08, detail, 'stone', true);
  // what is left between it and the church, set back in the shade
  box(kit, [-3.1, back, 3.1, L], foot, 11, 'stoneDark', 'rough');
  if (detail < 2) { kit.material = 'dark'; facade(kit, 3.1, (L + back) / 2, 1, 0).fill({ u: 0, half: 0.42, y0: floor, spring: 8.5, rise: 0.5 }, 0.03, 6); }
  // the side chapels, and a low floor of slabs between them
  for (const s of [-1, 1]) {
    const b: Box = s > 0 ? [3.5, L - 6.5, 9.15, L] : [-9.15, L - 6.5, -3.5, L];
    for (const [i, { f, half: w }] of boxFaces(kit, ...b).entries()) { if (i === 0) continue; kit.material = 'stoneOld'; f.panel(-w, w, foot, 7.3, 0); if (i === 2 || i === (s > 0 ? 1 : 3)) corbels(f, -w, w, 7.08, detail, { step: 0.62, d: 0.3, h: 0.3 }); }
    box(kit, [b[0] - 0.02, b[1] - 0.1, b[2] + 0.02, b[3]], 7.28, floor, 'stoneOld', 'slabWorn');
  }
  box(kit, [-3.5, front - 1.2, 3.5, L], foot, floor - 0.02, 'stoneOld', 'slabWorn');
}

/** The steps at the east end, up to the road behind the field, and the field's wall along it. */
function east(kit: MeshKit, ground: Ground, foot: number, detail: Detail) {
  const n = detail === 2 ? 1 : 11, z = -50.2, run = 6, base = 4.8, rise = 1.95, wall = -61.8;
  for (let i = 0; i < n; i++) box(kit, [12.2, z - run - 2.2, 13.9, z - run * i / n], foot, base + rise * (i + 1) / n, 'stoneOld');
  box(kit, [13.9, -58.4, 15.4, -53.4], foot, 6.95, 'rough', 'stoneOld');
  for (let x = 14; x < 62; x += 8) { const top = 6.05; box(kit, [x, wall - 0.3, x + 8, wall + 0.3], Math.min(foot, ground(x, wall) - 1), Math.max(top, ground(x + 4, wall) + 0.35), 'rough', 'stoneOld'); }
}

export function claraVelha1960(kit: MeshKit, foot: number, ground: Ground, detail: Detail) {
  for (const s of [-1, 1]) nave(kit, s, foot, detail);
  gable(kit, true, foot, detail, undefined, true); gable(kit, false, foot, detail);
  roof(kit, detail, false); belfry(kit, foot, detail); choir(kit, foot, detail);
  ditch(kit, ground, detail); yard(kit, Math.min(foot, 3), detail); deck(kit, detail); east(kit, ground, 3.5, detail);
}
