import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { wallOf } from './castro479.ts';
import { balusters } from './bandeira540.ts';
import { arc, band, curve, level } from './evenBand.ts';
import { w } from './flores483.ts';

// The corner house at the foot of the Escadas Monumentais (2230) after the works of 2026: its two walls to the stairs, the balcony round their hollow angle, the landing with the steps, and the fence.
// Places along the walls: the slide arquin-24622 of 1951-53 (see redHouse1960.ts); that all of it stands today, and what has changed since, the panoramas tzFDToiDn5Q-648_eVDqUw and oOssIriMEIPngc-uWvk6bg of
// September 2026. The posts and the steps: bearings from both panoramas and the slide, good to some 0.3 m. Dossier: sites/coimbra-timeline/dossiers/today/escadas-monumentais-1317/README.md.
// Metres along each wall from its left end, heights over the sea.

type P = readonly [number, number];
type Wall = ReturnType<typeof wallOf>;
export const CORNER_HOUSE = 48927218;
const LEFT = 6, RIGHT = 7, STONE = 'stoneAnca', DOOR = 78.05, UPPER = 81.3, HEAD = 83.94;
type Opening = readonly [u: number, half: number, y0: number, y1: number];
/** From the lower row to the upper. The three lights stand in one frame of stone, the arch over them is blind. */
export const LIGHTS: Record<6 | 7, readonly [readonly Opening[], readonly Opening[]]> = {
  6: [[[1.6, 0.22, 78.5, 80.66], [2.61, 0.45, 78.5, 80.66], [3.68, 0.23, 78.5, 80.66], [6.18, 0.52, DOOR, 80.5]], [[2.64, 0.5, 82.05, HEAD], [6.18, 0.5, UPPER, HEAD]]],
  7: [[[1.64, 0.52, DOOR, 80.5], [4.14, 0.23, 78.5, 80.66], [5.14, 0.44, 78.5, 80.66], [6.21, 0.24, 78.5, 80.66]], [[1.64, 0.5, UPPER, HEAD], [5.14, 0.5, 82.05, HEAD]]],
};
/** The front to the Rua Venâncio Rodrigues, on the same levels: windows by the panoramas, the door and its hood as in the record. */
export const FRONT: readonly (readonly (readonly [u: number, half: number, y0?: number, y1?: number])[])[] = [[[1.55, 0.5, 78.5, 80.66], [4.1, 0.5, 78.5, 80.66], [6.7, 0.66]], [[1.55, 0.5, 82.05, HEAD], [4.1, 0.5, undefined, HEAD], [6.7, 0.5, 82.05, HEAD]]];
/** The fence from the yard of the next house round to the corner by the Rua Venâncio Rodrigues; the gate is between the third and the fourth post. The ground at each. */
export const POSTS: readonly (readonly [number, number, number])[] = [[368.35, 90.3, 74.95], [369.4, 92.1, 75.05], [370.4, 93.9, 75.15], [371, 95.6, 75.3], [371.75, 97.5, 75.42], [372.45, 99.45, 75.48]];
const FENCE_ENDS = [[372.45, 86.3, 74.35], [377.7, 99.45, 75.52]] as const;
/** The last post stands against the corner of the house (oOssIriMEIPngc-uWvk6bg, heading 28). */
const WALL_POST = [377.45, 99.45, 75.52] as const;
/** The outer edge of the landing where the steps leave it, and the way they go down to the gate. */
export const STEPS = { top: [375.85, 92.2] as P, down: [-0.9, 0.436] as P, half: 0.74, run: 4.4, foot: 75.02 } as const;
const BALCONY = { from: 4.17, to: 3.6, out: 0.9, top: 82.23 } as const;
/** The balcony over the street is three times as wide as its window (same panorama: 2.5 to 5.75 m along the front). */
const STREET_BALCONY = { from: 2.5, to: 5.75 } as const;

const known = (h: House) => h.seed === CORNER_HOUSE && h.outline?.length === 8 && h.outline[0][0] === 377.8 && h.outline[7][1] === 91.9;
/** The fence of the record follows one street only; the whole of it is drawn here. */
export const redHouse2026Plot = (h: House): House => known(h) && h.front?.gardenWall ? { ...h, front: { ...h.front, gardenWall: undefined } } : h;

/** Jambs, a head with its shelf, and a sill. */
function frame(kit: MeshKit, f: Wall, [u, half, y0, y1]: Opening) {
  kit.material = STONE; const t = 0.2;
  for (const s of [-1, 1]) f.block(u + s * (half + t / 2) - t / 2, u + s * (half + t / 2) + t / 2, y0, y1, 0, 0.07);
  f.block(u - half - t, u + half + t, y1, y1 + 0.26, 0, 0.07); f.block(u - half - t - 0.07, u + half + t + 0.07, y1 + 0.26, y1 + 0.34, 0, 0.15);
  if (y0 > UPPER + 0.1) f.block(u - half - t - 0.06, u + half + t + 0.06, y0 - 0.13, y0, 0, 0.14);
}

/** Three lights in one frame: piers between them, a shelf over the side ones, a blind arch over the middle one and a scalloped apron under the sill. */
function triple(kit: MeshKit, f: Wall, [a, m, b]: readonly Opening[], detail: number) {
  const [, , y0, y1] = m, l = a[0] - a[1] - 0.12, r = b[0] + b[1] + 0.12, n = [16, 8, 4][detail], rim = 0.69, shelf = y1 + 0.4;
  kit.material = STONE;
  for (const [u, v] of [[l, a[0] - a[1]], [a[0] + a[1], m[0] - m[1]], [m[0] + m[1], b[0] - b[1]], [b[0] + b[1], r]]) f.block(u, v, y0, y1, 0, 0.07);
  f.block(l, r, y1, shelf, 0, 0.07); for (const [u, v] of [[l - 0.08, m[0] - rim], [m[0] + rim, r + 0.08]]) f.block(u, v, shelf, shelf + 0.1, 0, 0.17);
  const crown = arc(m[0], shelf, rim, Math.PI, 0, n), inner = arc(m[0], shelf, rim - 0.11, Math.PI, 0, n);
  band(kit, f, level(inner, shelf), inner, 0, 0.05); if (detail < 2) band(kit, f, inner, crown, 0, 0.09);
  f.block(l - 0.1, r + 0.1, y0 - 0.15, y0, 0, 0.17);
  const low = curve(l, r, n * 2, (u) => { const s = Math.abs(u - m[0]); return y0 - 0.15 - (s < 0.5 ? 0.12 + 0.62 * Math.sqrt(1 - (s / 0.5) ** 2) : 0.12 + 0.2 * Math.min(1, ((s - 0.5) / 0.55) ** 2)); });
  band(kit, f, low, level(low, y0 - 0.15), 0, 0.05);
}

/** A window of the basement: two lights in a flat frame. */
function cellar(kit: MeshKit, f: Wall, u: number) {
  const half = 0.48, [y0, y1] = [76.1, 76.95]; kit.material = STONE; f.block(u - half - 0.14, u + half + 0.14, y0 - 0.1, y1 + 0.14, 0, 0.03);
  kit.material = 'glass'; f.block(u - half, u + half, y0, y1, 0.03, 0.05); kit.material = 'white'; for (const x of [-half, -0.035, half - 0.07]) f.block(u + x, u + x + 0.07, y0, y1, 0.05, 0.08); for (const y of [y0, y1 - 0.07]) f.block(u - half, u + half, y, y + 0.07, 0.05, 0.08);
}

/** A scrolled bracket under the slab, its curve in the plane across the wall. */
function bracket(f: Wall, u: number, detail: number) {
  for (const [y0, y1, out] of detail ? [[0.62, 0.2, 0.55]] : [[0.66, 0.5, 0.2], [0.52, 0.34, 0.42], [0.36, 0.2, 0.7]]) f.block(u - 0.14, u + 0.14, UPPER - y0, UPPER - y1, 0, out);
}

/** The balcony round the hollow angle: a slab on brackets, turned balusters between solid piers, one of them in the angle. */
export function balcony(kit: MeshKit, walls: Record<6 | 7, Wall>, detail: number) {
  const near = BALCONY.out * Math.tan(Math.PI / 180 * 24), { out, top } = BALCONY; kit.material = STONE;
  for (const [f, a, b, angle] of [[walls[6], BALCONY.from, walls[6].l - near, walls[6].l], [walls[7], near, BALCONY.to, 0]] as const) {
    const first = f === walls[6], end = first ? a : b - 0.16, bend = first ? b - 0.16 : a;
    f.block(Math.min(a, angle), Math.max(b, angle), UPPER - 0.2, UPPER, 0, 0.5); f.block(a, b, UPPER - 0.2, UPPER, 0.5, out + 0.06);
    for (const u of first ? [a + 0.3, 6.95] : [0.85, b - 0.3]) bracket(f, u, detail);
    for (const u of [end, bend]) f.slab(u, u + 0.16, UPPER, top, out - 0.24, out);
    // the returns to the wall: a pier against it, a rail, two balusters
    f.slab(end, end + 0.16, top - 0.13, top, 0, out); f.slab(end, end + 0.16, UPPER, UPPER + 0.1, 0, out); f.slab(end, end + 0.16, UPPER, top, 0, 0.14); if (!detail) for (const d of [0.3, 0.5]) f.slab(end + 0.03, end + 0.13, UPPER + 0.1, top - 0.13, d - 0.05, d + 0.05);
    balusters(f, first ? a + 0.16 : a + 0.16, b - 0.16, UPPER, out - 0.12, detail, top - UPPER, 0.26);
  }
}

/** What the common balustrade leaves out over the Rua Venâncio Rodrigues: two scrolled brackets and the solid piers at the ends. */
function streetBalcony(kit: MeshKit, f: Wall, detail: number) {
  const { from: a, to: b } = STREET_BALCONY, edge = 0.73, pier = 0.42; kit.material = STONE;
  for (const u of [a + 0.35, b - 0.35]) bracket(f, u, detail);
  for (const [u, v] of [[a, a + pier], [b - pier, b]]) f.slab(u, v, UPPER + 0.06, UPPER + 0.98, edge - 0.2, edge);
}

/** The leaves are of four panes across: the bars the common window leaves out. */
function panes(kit: MeshKit, f: Wall, [u, half, y0, y1]: Opening, at: number) {
  const rail = y1 - Math.min(0.45, (y1 - y0) * 0.26); kit.material = 'white'; for (const s of half > 0.4 ? [-half / 2, half / 2] : [0]) f.slab(u + s - 0.017, u + s + 0.017, y0, rail, at, at + 0.012);
}

/** The landing before both doors, with an arched recess on either side under it, and the steps to the gate between two stone rails. */
export function stairs(kit: MeshKit, h: House, walls: Record<6 | 7, Wall>, detail: number) {
  const { top: [x, z], down: [dx, dz], half, run, foot } = STEPS, across: P = [-dz, dx], spot = (t: number, s: number): P => [x + dx * t + across[0] * s, z + dz * t + across[1] * s];
  const a = walls[6].point(5.15, 0), b = walls[6].point(5.15, 1.45), e = walls[7].point(2.65, 1.45), g = walls[7].point(2.65, 0), c = spot(0, half + 0.16), d = spot(0, -half - 0.16), corner = h.outline![RIGHT] as P;
  // (c is the end by the right wall or by the left one, whichever is nearer to it)
  const [p, q] = Math.hypot(c[0] - b[0], c[1] - b[1]) < Math.hypot(d[0] - b[0], d[1] - b[1]) ? [c, d] : [d, c], rim: P[] = [a, b, p, q, e, g];
  const flat = (ring: P[], y: number) => { for (let i = 1; i + 1 < ring.length; i++) kit.tri(...([ring[0], ring[i], ring[i + 1]].map(([u, v]) => new Vector3(u, y, v)) as [Vector3, Vector3, Vector3]), new Vector3(0, 1, 0)); };
  kit.material = STONE; flat([corner, ...rim], DOOR - 0.02);
  for (let i = 0; i + 1 < rim.length; i++) {
    const side = wallOf(kit, [rim[i], rim[i + 1], corner], 0), { l } = side; if (l < 0.05) continue;
    kit.material = 'white'; side.block(0, l, h.foot, DOOR - 0.2, -0.05, 0); kit.material = STONE; side.block(0, l, DOOR - 0.2, DOOR - 0.02, -0.05, 0.06);
    if (i === 2) continue;
    balusters(side, 0.14, l - 0.14, DOOR - 0.02, -0.12, detail, 0.9, 0.26); for (const u of [0, l - 0.2]) side.slab(u, u + 0.2, DOOR - 0.02, DOOR + 0.94, -0.22, 0);
    if (l > 0.9 && detail < 2) { const r = Math.min(0.5, l / 2 - 0.2), head = arc(l / 2, 76.55, r, Math.PI, 0, detail ? 6 : 12); kit.material = 'limeGrey'; band(kit, side, level(head, h.foot), head, 0, 0.02); kit.material = STONE; }
  }
  const n = Math.round((DOOR - foot) / 0.172), steps = detail === 2 ? 4 : n, left = wallOf(kit, [spot(0, -half), spot(run, -half), spot(1, 9)], 0), right = wallOf(kit, [spot(0, half), spot(run, half), spot(1, -9)], 0), tread = wallOf(kit, [spot(0, -half), spot(0, half), spot(-5, 0)], 0);
  for (let i = 1; i < steps; i++) tread.block(0, half * 2, foot - 0.4, DOOR - (DOOR - foot) * i / steps, run * (i - 1) / (steps - 1), run * i / (steps - 1));
  for (const side of [left, right]) {
    const flip = Math.hypot(side.point(0)[0] - x, side.point(0)[1] - z) > 2, at = (t: number) => flip ? side.l - t : t, fall = (t: number) => DOOR - (DOOR - foot) * t / run;
    const line = (up: number) => [0, run].map((t) => [at(t), fall(t) + up] as const).sort((i, j) => i[0] - j[0]);
    kit.material = 'white'; band(kit, side, level(line(0), foot - 0.4), line(0), 0, 0.16); kit.material = STONE; band(kit, side, line(0), line(0.14), -0.02, 0.18); band(kit, side, line(0.8), line(0.94), -0.02, 0.18);
    for (const t of [0.02, run - 0.24]) { const u = Math.min(at(t), at(t + 0.24)); side.slab(u, u + 0.24, fall(t + 0.24) - 0.1, fall(t) + 1.02, -0.04, 0.2); }
    if (detail > 1) continue;
    const count = detail ? 7 : 15; for (let i = 0; i < count; i++) { const t = 0.4 + (run - 0.8) * (i + 0.5) / count, u = at(t); side.slab(u - 0.06, u + 0.06, fall(t) + 0.08, fall(t) + 0.48, 0.02, 0.14); side.slab(u - 0.04, u + 0.04, fall(t) + 0.48, fall(t) + 0.84, 0.04, 0.12); }
  }
}

/** A low white wall with a stone coping, an iron rail with a row of rings on it, and stone posts with two discs on the face. */
export function fence(kit: MeshKit, h: House, detail: number) {
  const mid: P = [378.2, 91.9], line = [FENCE_ENDS[0], ...POSTS, FENCE_ENDS[1]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], f = wallOf(kit, [[p[0], p[1]], [q[0], q[1]], mid], 0), turned = Math.hypot(f.point(0)[0] - p[0], f.point(0)[1] - p[1]) > 0.1, [g0, g1] = turned ? [q[2], p[2]] : [p[2], q[2]], gate = i === 3;
    const along = (up: number, a = 0, b = f.l) => [a, b].map((u) => [u, g0 + (g1 - g0) * u / f.l + up] as const), base = gate ? 0.06 : 0.86, top = 1.68;
    if (!gate) { kit.material = 'white'; band(kit, f, along(-0.6), along(0.76), -0.11, 0.11); kit.material = STONE; band(kit, f, along(0.76), along(0.86), -0.17, 0.17); }
    kit.material = 'iron'; for (const y of [base + 0.1, top - 0.3, top - 0.12]) band(kit, f, along(y), along(y + 0.035), -0.015, 0.015);
    if (detail > 1) continue;
    const count = Math.round(f.l / (detail ? 0.3 : 0.14)); for (let k = 1; k < count; k++) { const u = f.l * k / count, y = g0 + (g1 - g0) * k / count; f.slab(u - 0.009, u + 0.009, y + base, y + top + (k % 2 ? 0.08 : 0), -0.009, 0.009); }
    if (!detail) for (let k = 0; k < count; k++) { const u = f.l * (k + 0.5) / count, y = g0 + (g1 - g0) * (k + 0.5) / count + top - 0.195, [o, r] = [arc(u, y, 0.07, 0, Math.PI, 5), arc(u, y, 0.052, 0, Math.PI, 5)], [o2, r2] = [arc(u, y, 0.07, 0, -Math.PI, 5), arc(u, y, 0.052, 0, -Math.PI, 5)]; band(kit, f, r, o, -0.008, 0.008, false); band(kit, f, o2, r2, -0.008, 0.008, false); }
  }
  const stand = [FENCE_ENDS[0], ...POSTS, WALL_POST, FENCE_ENDS[1]];
  [...POSTS, WALL_POST].forEach(([x, z, g], i) => {
    const [p, q] = [stand[i], stand[i + 2]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), e: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], f = wallOf(kit, [[x - e[0] * 0.23, z - e[1] * 0.23], [x + e[0] * 0.23, z + e[1] * 0.23], mid], 0);
    kit.material = STONE; f.slab(0, f.l, g - 0.6, g + 1.8, -0.21, 0.21); f.slab(-0.03, f.l + 0.03, g + 1.7, g + 1.8, -0.24, 0.24); f.slab(0.05, f.l - 0.05, g + 1.8, g + 1.9, -0.15, 0.15);
    if (!detail) for (const y of [g + 0.95, g + 1.45]) { const ring = (r: number, way: 1 | -1) => arc(f.l / 2, y, r, Math.PI, way < 0 ? Math.PI * 2 : 0, 10); band(kit, f, ring(0.13, 1), ring(0.18, 1), 0.2, 0.25, false); band(kit, f, ring(0.18, -1), ring(0.13, -1), 0.2, 0.25, false); band(kit, f, ring(0.07, -1), ring(0.07, 1), 0.2, 0.25, false); }
  });
}

/** The pavement from the fence to that of the Rua Oliveira Matos: pale setts with two dark courses along the fence (panoramas oOssIriMEIPngc-uWvk6bg and tzFDToiDn5Q-648_eVDqUw). It lies just under the pavements of both streets. */
export const PAVED = { from: 84, to: 101, edge: 363.2, courses: [0.6, 0.95] } as const;
const PALE = [FENCE_ENDS[0], ...POSTS];
export const fenceAt = (z: number) => { let i = 0; while (i < PALE.length - 2 && z > PALE[i + 1][1]) i++; const [a, b] = [PALE[i], PALE[i + 1]], t = Math.min(1, Math.max(0, (z - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * t; };
export function pavement(kit: MeshKit, h: House, ground: (x: number, z: number) => number, detail: number) {
  if (!known(h)) return;
  const { from, to, edge, courses } = PAVED, n = [34, 17, 9][detail], m = [6, 4, 2][detail], up = new Vector3(0, 1, 0), at = (x: number, z: number, y: number) => new Vector3(x, ground(x, z) + y, z), save = kit.material;
  for (let i = 0; i < n; i++) {
    const [z, v] = [from + (to - from) * i / n, from + (to - from) * (i + 1) / n], [x, u] = [fenceAt(z), fenceAt(v)]; kit.material = 'marble';
    for (let k = 0; k < m; k++) { const p = (e: number, j: number) => edge + (e - edge) * j / m; kit.quad(at(p(x, k), z, 0.05), at(p(x, k + 1), z, 0.05), at(p(u, k + 1), v, 0.05), at(p(u, k), v, 0.05), up); }
    if (detail < 2) { kit.material = 'settsDark'; const lean = Math.hypot(1, (u - x) / (v - z)); for (const d of courses) kit.quad(at(x - d * lean, z, 0.065), at(x - (d - 0.13) * lean, z, 0.065), at(u - (d - 0.13) * lean, v, 0.065), at(u - d * lean, v, 0.065), up); }
  }
  kit.material = save;
}

/** The white cornice under the tiles, one moulding run round the corners of the walls to the stairs and the street; its top just under the eaves. Heights under that top, lowest first. */
const MOULDING: readonly P[] = [[0.02, -0.5], [0.06, -0.5], [0.06, -0.44], [0.1, -0.42], [0.11, -0.34], [0.15, -0.25], [0.21, -0.18], [0.28, -0.14], [0.28, -0.09], [0.31, -0.08], [0.31, 0]];
export const CORNICE = { top: 85.15, edges: [5, 6, 7, 0, 1], from: 1.6, to: 0.5 } as const;
export function cornice(kit: MeshKit, ring: readonly P[], detail: number) {
  const n = ring.length, turn = ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * z, 0) > 0 ? 1 : -1, { edges, top } = CORNICE, save = kit.material;
  const side = edges.map((e) => { const [a, b] = [ring[e], ring[(e + 1) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, t, out: [t[1] * turn, -t[0] * turn] as P }; });
  const first = side[0], last = side[side.length - 1], lean = (i: number): P => { const u = side[i - 1].out, v = side[i].out, k = 1 + u[0] * v[0] + u[1] * v[1]; return [(u[0] + v[0]) / k, (u[1] + v[1]) / k]; };
  // the corners, each with the way one metre out goes there
  const line: readonly (readonly [P, P])[] = [[[first.a[0] + first.t[0] * CORNICE.from, first.a[1] + first.t[1] * CORNICE.from], first.out], ...side.slice(1).map((s, i) => [s.a, lean(i + 1)] as const), [[last.a[0] + last.t[0] * CORNICE.to, last.a[1] + last.t[1] * CORNICE.to], last.out]];
  const at = (k: number, [o, y]: P) => new Vector3(line[k][0][0] + line[k][1][0] * o, top + y, line[k][0][1] + line[k][1][1] * o), shape = detail === 2 ? [MOULDING[0], MOULDING[3], MOULDING[7], MOULDING[10]] : detail ? MOULDING.filter((_, i) => i % 2 === 0) : MOULDING;
  kit.material = 'white';
  for (let k = 0; k + 1 < line.length; k++) for (let i = 0; i + 1 < shape.length; i++) {
    const [p, q] = [shape[i], shape[i + 1]], o = side[k].out, face = new Vector3(o[0] * (q[1] - p[1]), p[0] - q[0], o[1] * (q[1] - p[1])); if (face.lengthSq() < 1e-9) continue;
    kit.quad(at(k, p), at(k + 1, p), at(k + 1, q), at(k, q), face.normalize());
  }
  // the tiles over it, from the foot of the slopes a little past the moulding
  const lip: readonly P[] = [[-0.12, 0.5], [0.4, 0.02], [0.4, -0.05], [0, 0.26]];
  for (let k = 0; k + 1 < line.length; k++) for (const [i, colour] of ['tile', 'tile', 'white'].entries()) {
    const [p, q] = [lip[i], lip[i + 1]], o = side[k].out, face = new Vector3(o[0] * (p[1] - q[1]), q[0] - p[0], o[1] * (p[1] - q[1])).normalize();
    kit.material = colour as 'tile'; kit.quad(at(k, p), at(k + 1, p), at(k + 1, q), at(k, q), face);
  }
  kit.material = 'tile'; for (const [k, s] of [[0, -1], [line.length - 1, 1]] as const) { const t = side[k ? side.length - 1 : 0].t; kit.quad(at(k, lip[0]), at(k, lip[1]), at(k, lip[2]), at(k, lip[3]), new Vector3(t[0] * s, 0, t[1] * s)); }
  kit.material = 'white';
  for (const [k, s] of [[0, -1], [line.length - 1, 1]] as const) { const t = side[k ? side.length - 1 : 0].t, face = new Vector3(t[0] * s, 0, t[1] * s); for (let i = 0; i + 1 < shape.length; i++) kit.quad(at(k, [0, shape[i][1]]), at(k, shape[i]), at(k, shape[i + 1]), at(k, [0, shape[i + 1][1]]), face); }
  kit.material = save;
}

export function redHouse2026(h: House, look: Look): Look {
  if (!known(h)) return look;
  // the storeys are given as they stand under the eaves of the laser, so that the fitting to those eaves leaves them where they are
  const eaves = h.lidar?.openingEaves ?? h.lidar?.eaves ?? 85.2, floors = [UPPER - 0.04 - h.floor, eaves - UPPER + 0.04], base = [h.floor, h.floor + floors[0]], { holes, opposite, front } = look;
  const rows = (k: 6 | 7, i: number, l: number, from = base[i]): Hole[] => LIGHTS[k][i].map(([u, half, y0, y1]) => w(u - l / 2, half, y0 - from, y1 - from, { frame: 'white', bayDetail: { diamondTransom: true } }));
  // what the record gives the front stays as it is: only the places are measured, and the leaves of the door are white boards now
  const facade = (own: Hole[], i: number, l: number): Hole[] => own.length !== 3 ? own : [...own].sort((a, b) => a.u - b.u).map((o, k) => { const [u, half, y0, y1] = FRONT[i][k]; return { ...o, u: u - l / 2, half, ...(y0 ? { y0: y0 - base[i] } : {}), ...(y1 ? { y1: y1 - base[i] } : {}), ...(i && k === 1 ? { bracketed: false, rail: [STREET_BALCONY.from - l / 2, STREET_BALCONY.to - l / 2] as const } : {}), ...(o.pane === 'door' && !i ? { colour: 'white', blind: true, glazed: undefined, fanlight: true, entryLeaf: 'lowFanlight' as const } : {}) }; });
  const white = { corners: undefined, base: undefined, cornice: look.cornice && 'white' } as const;
  const draw = (kit: MeshKit, detail: number) => {
    const walls = { 6: wallOf(kit, h.outline!, LEFT), 7: wallOf(kit, h.outline!, RIGHT) } as const, save = kit.material;
    for (const k of [6, 7] as const) {
      const f = walls[k], [low, high] = LIGHTS[k], door = low.find((o) => o[2] === DOOR)!;
      if (detail < 2) { for (const o of [door, ...high]) frame(kit, f, o); cellar(kit, f, k === LEFT ? 2.64 : 5.14); kit.material = 'white'; f.block(door[0] - door[1], door[0] + door[1], DOOR, DOOR + 0.5, -0.12, 0.01); }
      triple(kit, f, low.filter((o) => o !== door), detail);
      kit.material = 'iron'; if (detail < 2) { const u = k === LEFT ? 0.3 : f.l - 0.4; f.block(u, u + 0.1, h.foot, 85.1, 0.02, 0.12); }
    }
    if (detail < 2) { const f = wallOf(kit, h.outline!, 0); kit.material = STONE; for (const row of FRONT) for (const [u, half, , y1] of row) if (y1) { f.block(u - half - 0.2, u + half + 0.2, y1 + 0.02, y1 + 0.26, 0, 0.07); f.block(u - half - 0.27, u + half + 0.27, y1 + 0.26, y1 + 0.34, 0, 0.15); } }
    const street = wallOf(kit, h.outline!, 0), PANE = -0.122;
    if (!detail) { for (const k of [6, 7] as const) for (const o of LIGHTS[k].flat()) panes(kit, walls[k], o, PANE); for (const row of FRONT) for (const [u, half, y0, y1] of row) if (y1) panes(kit, street, [u, half, y0 ?? UPPER, y1], PANE); }
    streetBalcony(kit, street, detail); cornice(kit, h.outline!, detail); balcony(kit, walls, detail); stairs(kit, h, walls, detail); fence(kit, h, detail);
    // the dark chimney of 2026 over the slope to the Rua Venâncio Rodrigues
    kit.material = 'iron'; wallOf(kit, [[380.85, 98.1], [382.2, 98.15], [381.5, 90]], 0).slab(0, 1.35, 86, 88.6, -0.75, 0);
    kit.material = save;
  };
  // (the left wall has storeys of its own in the record: its openings are given there)
  return { ...look, ...white, floors, measuredStoreys: true, holes: (s, i, l) => s.edge === RIGHT && i < 2 ? rows(RIGHT, i, l) : s.edge === 0 && i < 2 ? facade(holes(s, i, l), i, l) : holes(s, i, l),
    opposite: opposite && ((s) => { const other = opposite(s); if (s.edge !== LEFT) return other; const own = other.look, from = (i: number) => h.floor + other.offset + own.floors.slice(0, i).reduce((a, b) => a + b, 0); return { ...other, look: { ...own, ...white, holes: (q, i, l) => i < 2 ? rows(LEFT, i, l, from(i)) : own.holes(q, i, l) } }; }),
    front: (f, heights, top, detail) => { front?.(f, heights, top, detail); draw(f.kit, detail); } };
}
