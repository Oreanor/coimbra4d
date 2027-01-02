import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, Monument } from '../city.ts';
import { UP, boxFaces, facade, rect, swept, v3, type Facade } from './medievalKit.ts';
import { flat, hole, pierced, pyramid, under, type Box } from './medievalParts.ts';

// The Torre de Anto and what stood round it about 1960 (ticket 1200, dossiers/year-1960/torre-de-anto.md).
// Two postcards of the side of the lane, delcampe-301120166 (Hilda 8, the 1950s) and delcampe-532893767 (the 1960s), were solved together against the outline and the roof of the laser
// survey: the cameras stand on the cobbles at 24 and 30 m, every point within 2 px. The side of the slope is measured on delcampe-417448810. The levels are metres over the floor 54.8.
// The sides to the north and west: Temudo & Silva 2013, fig. 8 and 9, by eye.

type Hole = ReturnType<typeof hole>;
type Pane = 'gothic' | 'leaves' | 'lozenge' | 'grid' | 'plain';
/** An opening and what closes it. */
type Window = { o: Hole; pane: Pane };
const win = (pane: Pane, u: number, w: number, y0: number, top: number, rise = 0): Window => ({ o: hole(u, w, y0, top, rise), pane });

/** The door of the walk on the south side: its sill lies a storey over the walk. */
export const SIDE_DOOR = hole(3.04, 1.06, 6.4, 8.45, 0.72);
/** The openings by side (0 north, 1 west, 2 south, 3 east, on the lane), from the lowest row up. `late`: since the top storey and the double window of the late 19th century. */
export const openings = (side: number, late: boolean): Window[][] => {
  const top = (...w: Window[]) => late ? [w] : [];
  if (side === 3) return [late ? [win('gothic', -0.97, 0.8, 7.02, 9.1, 0.8), win('gothic', 0.05, 0.8, 7.02, 9.1, 0.8)] : [win('plain', -0.45, 0.8, 7.02, 8.95, 0.62)], ...top(win('leaves', -0.76, 0.74, 10.8, 12.08), win('lozenge', 2, 0.4, 10.87, 11.62))];
  if (side === 2) return [[win('leaves', -0.83, 0.8, 0.7, 1.84, 0.5)], [win('leaves', -0.96, 0.8, 3.3, 4.66, 0.5)], [win('leaves', -1.69, 0.8, 7.16, 8.45, 0.5), win('plain', 0.04, 0.17, 7.1, 7.95)], ...top(win('grid', 0.77, 1.2, 10.88, 12.06))];
  if (side === 1) return [[win('leaves', -0.1, 0.7, 3.4, 4.7, 0.48)], [win('leaves', -1.35, 0.6, 7.15, 8.5, 0.42), win('leaves', -0.35, 0.6, 7.15, 8.5, 0.42)]];
  return [[win('plain', 1.1, 0.6, 3.6, 4.9, 0.42)], ...top(win('plain', -2.94, 0.36, 10.81, 11.56), win('leaves', 2.63, 0.7, 10.78, 12.11))];
};
/** The marble tablet to António Nobre. */
export const TABLET = { u0: 1.45, u1: 2.43, y0: 7.72, y1: 8.98, since: 1915 } as const;

/** A white frame in an opening and what divides its glass. */
function sash(f: Facade, { o, pane }: Window, d: number) {
  const { kit } = f, { u, half: h, y0, spring: s, rise } = o, top = s + rise, bar = (a: readonly [number, number], b: readonly [number, number], w = 0.05) => kit.beam(f.at(a[0], a[1], d), f.at(b[0], b[1], d), w, 0.05, f.out);
  kit.material = 'white';
  const line = (...p: (readonly [number, number])[]) => p.slice(1).forEach((q, i) => bar(p[i], q));
  if (pane === 'lozenge') { kit.material = 'ironWhite'; for (const k of [0, 1]) { const y = y0 + (k + 0.5) * (top - y0) / 2, r = (top - y0) / 4; line([u, y - r], [u + h, y], [u, y + r], [u - h, y], [u, y - r]); } return; }
  const e = h - 0.03; line([u - e, s], [u - e, y0 + 0.03], [u + e, y0 + 0.03], [u + e, s]);
  // the two arcs of a pointed head, from the spring to the crown
  const arc = (side: number): [number, number][] => { const R = rise > h ? (h * h + rise * rise) / (2 * h) : h, a = Math.asin(Math.min(1, rise / R)); return Array.from({ length: 5 }, (_, i) => [u + side * (h - 0.03 - R + R * Math.cos(a * i / 4)), s + (R * Math.sin(a * i / 4)) * 0.97]); };
  if (rise > 0.1) for (const side of [-1, 1]) line(...arc(side)); else bar([u - e, top - 0.03], [u + e, top - 0.03]);
  if (pane === 'leaves' || pane === 'grid') { bar([u, y0], [u, rise > 0.1 ? s : top], 0.08); bar([u - e, y0 + (s - y0) * (pane === 'grid' ? 0.5 : 0.42)], [u + e, y0 + (s - y0) * (pane === 'grid' ? 0.5 : 0.42)]); if (rise > 0.1) bar([u - e, s], [u + e, s], 0.07); return; }
  // the double window: three rings in the head; below upright bars round a tall lozenge
  bar([u - e, s], [u + e, s], 0.09);
  const ring = (x: number, y: number, r: number) => line(...Array.from({ length: 7 }, (_, i) => [x + r * Math.sin(i * Math.PI / 3), y + r * Math.cos(i * Math.PI / 3)] as [number, number]));
  ring(u - 0.155, s + 0.2, 0.145); ring(u + 0.155, s + 0.2, 0.145); ring(u, s + 0.46, 0.145);
  const m = y0 + (s - y0) * 0.55, low = y0 + 0.14; line([u, m + 0.24], [u + 0.15, m], [u, m - 0.24], [u - 0.15, m], [u, m + 0.24]);
  bar([u, m + 0.24], [u, s]); bar([u, m - 0.24], [u, low]); bar([u - e, low], [u + e, low]);
  for (const k of [-1, 1]) { bar([u + k * 0.15, m], [u + k * 0.15, low]); bar([u + k * 0.15, m], [u + k * 0.26, m]); bar([u + k * 0.26, low], [u + k * 0.26, s]); }
}

/** torre: `anto-old` has the walls as they were before the top storey. */
export function torreDeAnto(kit: MeshKit, it: Monument, ground: Ground, detail: Detail, year: number) {
  const [w, d, h] = it.size, W = w / 2, b: Box = [-W, -d, W, 0], foot = under(ground, b), rise = 1.42, top = h - rise, late = it.id === 'anto';
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    const list = openings(i, late), rows = list.map((r) => r.map((q) => q.o)); if (i === 2) rows[2].push(SIDE_DOOR);
    kit.material = 'wallFoot'; f.panel(-half, half, foot, 0.56, 0);
    kit.material = 'dressed'; pierced(f, -half, half, 0.56, top, rows, detail, { ...(i === 1 || i === 2 ? { trim: 'stone', w: 0.14 } : {}), reveal: 'pillarStone', back: 'glass', depth: 0.38 });
    if (detail === 2) continue;
    // the corners: great pale blocks to the slope, on the lane dark old ones at its south end, flush masonry at its north end
    const corner = (s: number, m: string) => { kit.material = m; for (let k = 0; k < Math.floor((top - 0.65) / 0.55); k++) { const y = 0.56 + k * 0.55, q = (k + i) % 2 ? 0.62 : 0.38; f.block(s < 0 ? -half : half - q, s < 0 ? -half + q : half, y, y + 0.545, 0, 0.03); } };
    if (i === 0) corner(1, 'wallQuoin'); if (i === 1) { corner(-1, 'wallQuoin'); corner(1, 'wallQuoin'); } if (i === 2) corner(-1, 'wallQuoin'); if (i === 3) corner(-1, 'pillarStone');
    kit.material = 'stone'; f.block(-half, half, top - 0.2, top, 0, 0.07);
    if (i === 2) { kit.material = 'door'; f.fill(SIDE_DOOR, detail ? 0.08 : -0.3, 8); }
    if (i === 3 && year >= TABLET.since && late) { kit.material = 'marble'; f.block(TABLET.u0, TABLET.u1, TABLET.y0, TABLET.y1, 0, 0.06); if (detail === 0) for (const [a, c, e, g] of [[TABLET.u0, TABLET.u1, TABLET.y1 - 0.06, TABLET.y1], [TABLET.u0, TABLET.u1, TABLET.y0, TABLET.y0 + 0.06], [TABLET.u0, TABLET.u0 + 0.06, TABLET.y0, TABLET.y1], [TABLET.u1 - 0.06, TABLET.u1, TABLET.y0, TABLET.y1]]) f.block(a, c, e, g, 0.06, 0.09); }
    if (detail) continue;
    if (i === 3 && late) { kit.material = 'brick'; f.block(1.5, 1.8, 10.92, 11.62, 0, 0.012); f.block(2.2, 2.5, 10.92, 11.62, 0, 0.012); f.block(1.8, 2.2, 11.62, 11.74, 0, 0.012); kit.material = 'white'; f.block(1.78, 2.22, 10.82, 10.88, 0, 0.05); f.block(-1.15, -0.37, 10.74, 10.8, 0, 0.05); } // (the small window is set in brick)
    for (const r of list) for (const q of r) if (q.pane !== 'plain') sash(f, q, -0.3);
  }
  // the steps from the south door down to the walk on the wall, along it, with a parapet on either hand
  if (detail < 2) {
    const f = boxFaces(kit, ...b)[2].f, p = f.at(SIDE_DOOR.u, 0, 0), n = 14, go = 0.3, half = 0.58, dir = v3(0.24, 0, -0.97), side = v3(0.97, 0, 0.24), at = (t: number, y: number, s: number) => v3(p.x + dir.x * t + side.x * s, y, p.z + dir.z * t + side.z * s);
    const low = SIDE_DOOR.y0 - n * 0.18, base = Math.min(low - 0.5, ground(p.x, p.z), ground(at(4, 0, 0).x, at(4, 0, 0).z)) - 0.4;
    const box = (t0: number, t1: number, s0: number, s1: number, y0: number, y1: number, y2 = y1) => {
      const c = [[t0, s0, y1], [t0, s1, y1], [t1, s1, y2], [t1, s0, y2]] as const; kit.quad(at(c[0][0], y1, s0), at(c[1][0], y1, s1), at(t1, y2, s1), at(t1, y2, s0), UP);
      for (const [s, m] of [[s0, -1], [s1, 1]] as const) kit.quad(at(t0, y0, s), at(t1, y0, s), at(t1, y2, s), at(t0, y1, s), side.clone().multiplyScalar(m));
      kit.quad(at(t1, y0, s0), at(t1, y0, s1), at(t1, y2, s1), at(t1, y2, s0), dir);
    };
    kit.material = 'stoneOld'; const k = detail ? 4 : 1; for (let i = 0; i < n; i += k) { const t = i ? 0.9 + (i - 1) * go : -0.1; box(t, i ? t + go * k : 0.9, -half, half, base, SIDE_DOOR.y0 - i * 0.18); }
    const end = 0.9 + (n - 1) * go; for (const s of [-1, 1]) { const [s0, s1] = s < 0 ? [-half - 0.28, -half] : [half, half + 0.28]; kit.material = 'plaster'; box(0, 0.9, s0, s1, base, SIDE_DOOR.y0 + 0.75, SIDE_DOOR.y0 + 0.7); box(0.9, end + 0.2, s0, s1, base, SIDE_DOOR.y0 + 0.7, low + 0.65); }
  }
  // the chimney stands on the south wall and breaks its eave: three slots to the long sides, one to the short ones, a tiled barrel over its cornice
  const x = -2.29, z = -d + 0.36, rx = 0.7, rz = 0.36, y = 14.95; kit.material = 'plaster'; swept(kit, rect(x - rx, z - rz, x + rx, z + rz), [[0, top - 0.5], [0, y - 0.2], [0.1, y - 0.14], [0.1, y]]);
  kit.material = 'tileOld'; const k = detail ? 2 : 4, arch = (i: number): [number, number] => { const a = Math.PI * i / k; return [-Math.cos(a) * (rz + 0.08), y + Math.sin(a) * 0.36]; };
  for (let i = 0; i < k; i++) { const [p, q] = [arch(i), arch(i + 1)]; kit.quad(v3(x - rx - 0.08, p[1], z + p[0]), v3(x + rx + 0.08, p[1], z + p[0]), v3(x + rx + 0.08, q[1], z + q[0]), v3(x - rx - 0.08, q[1], z + q[0]), v3(0, 0.4, (p[0] + q[0]))); for (const s of [-1, 1]) kit.tri(v3(x + s * (rx + 0.08), y, z), v3(x + s * (rx + 0.08), p[1], z + p[0]), v3(x + s * (rx + 0.08), q[1], z + q[0]), v3(s, 0, 0)); }
  if (detail === 0) for (const [i, { f }] of boxFaces(kit, x - rx, z - rz, x + rx, z + rz).entries()) { kit.material = 'dark'; for (const u of i % 2 ? [0] : [-0.36, 0, 0.36]) f.panel(u - 0.06, u + 0.06, y - 0.72, y - 0.4, 0.015); }
  kit.material = year >= 2012 ? 'tile' : 'tileOld'; pyramid(kit, b, top, h, 0.45, detail);
}

// ── the lane before it ──
type P = readonly [x: number, z: number];
/** The corners of the tower on the lane, as the outline of the map has them (the roof on the laser survey lies 0.8 m further west). */
export const NORTH_EAST: P = [-217.7, -88.72], SOUTH_EAST: P = [-218.74, -82.3];
/** Cobbles before the tower: rows from its foot across the lane to the house over the way (as on the card Hilda 8) and to the foot of the garden wall (antoYard.ts), [x, z, metres over the sea]. By the tower off the cards; elsewhere the laser survey of 2024. */
export const COBBLES: readonly (readonly (readonly [number, number, number])[])[] = [
  [[-217.72, -91.9, 60.6], [-216, -91.2, 60.55], [-213, -90.2, 60.65], [-209.9, -89.6, 60.75], [-207, -89, 61.1], [-203.4, -89.4, 61.7]],
  [[-217.7, -88.7, 59.65], [-215.3, -88, 60.1], [-212.3, -87.4, 60.45], [-209.6, -87, 60.65], [-206.5, -86.6, 61.15], [-203.2, -86.6, 61.65]],
  [[-218.2, -85.6, 59.15], [-215.6, -85, 59.85], [-212.8, -84.6, 60.15], [-210, -84.4, 60.45], [-207, -84.2, 60.85], [-203.2, -84.2, 61.4]],
  [[-218.75, -82.3, 58.65], [-216.3, -82, 59.35], [-213.6, -81.8, 59.75], [-211, -81.8, 59.95], [-208.6, -81.8, 60.3], [-204.2, -81.8, 61.05]],
  [[-220.2, -79.3, 58.6], [-217.8, -79, 58.9], [-215.4, -78.8, 59.05], [-213, -78.7, 59.4], [-211, -78.6, 59.7], [-207.5, -78.4, 60.15]],
  [[-221.3, -75, 58.1], [-219, -74.8, 58.25], [-216.6, -74.6, 58.5], [-214, -74.4, 58.8], [-211, -74.3, 59.25], [-207.9, -74, 59.95]],
  [[-222.1, -72.7, 57.6], [-219.8, -72.4, 57.75], [-217.5, -72.2, 58], [-215, -72.1, 58.4], [-212.6, -72, 58.7], [-210.1, -71.9, 58.95]],
  [[-222.95, -70.3, 57.3], [-220.6, -70, 57.4], [-218.4, -69.8, 57.65], [-216.3, -69.6, 57.95], [-214.4, -69.6, 58.15], [-212.5, -69.6, 58.5]],
  [[-224.7, -65.8, 56.3], [-223, -65.4, 56.45], [-221.2, -65.1, 56.6], [-219.6, -64.9, 56.8], [-218.6, -64.8, 56.95], [-217.6, -64.7, 57]],
];
/** The garden wall down the lane from the corner of the tower: where it runs, how high the lane and its top lie. */
export const GARDEN: readonly (readonly [x: number, z: number, lane: number, top: number])[] = [
  [-218.75, -82.25, 58.65, 61.75], [-220.1, -79.5, 58.6, 61.25], [-220.95, -75.4, 58.1, 60.85], [-221.75, -72.8, 57.7, 60.25], [-222.75, -70.1, 57.25, 59.65], [-224.35, -66, 56.35, 58.65], [-226, -62, 55.55, 57.75], [-226.95, -59, 55, 57.35]];
/** The gate in it, by metres along the wall: 2.4 m high under a pent roof of tiles. */
export const WICKET = { s: 11, half: 0.48, high: 2.3 } as const;
/** The doorway from the cobbles to the yard north of the tower, metres from the tower's corner and over the sea. */
export const GATE = { from: 0.1, to: 1.08, out: 1.28, sill: 60.1, head: 62.1, lintel: 62.35, cap: 62.58, coping: 62.2, end: 3.85 } as const;

const lump = (i: number, j: number) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
/** antoLane: the cobbles up to the tower, the doorway to its yard, the garden wall under its creeper. Stands with turn 180: x east, z south. */
export const antoLane: Builder = (kit, it, ground, detail) => {
  const [X, Z] = it.at, Y = it.floor!, at = (x: number, z: number, y: number) => v3(x - X, y - Y, z - Z), land = (x: number, z: number) => ground(x - X, z - Z) + Y;
  // the cobbles lie on the land of the map wherever that is higher, and over the lane laid there (paving.ts, liftOf); down to it where they end
  const LIFT = [0.1, 0.21, 0.32][detail], R = COBBLES.map((r, i) => r.map(([x, z, y]) => at(x, z, i === COBBLES.length - 1 ? land(x, z) + LIFT : Math.max(y, land(x, z) + LIFT)))), N = detail === 2 ? 1 : detail ? 2 : 4;
  const spot = (i: number, j: number) => { const a = Math.min(R.length - 2, Math.floor(i)), b = Math.min(R[0].length - 2, Math.floor(j)), s = i - a, t = j - b, p = R[a][b].clone().lerp(R[a + 1][b], s).lerp(R[a][b + 1].clone().lerp(R[a + 1][b + 1], s), t); p.y = Math.max(p.y, ground(p.x, p.z) + LIFT); return p; };
  const I = (R.length - 1) * N, J = (R[0].length - 1) * N, g = (i: number, j: number) => spot(i / N, j / N);
  kit.material = 'cobbles'; for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { const [a, b, c, d] = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]; kit.tri(a, b, c, UP); kit.tri(a, c, d, UP); }
  kit.material = 'stoneOld'; const rim = (p: ReturnType<typeof v3>, q: ReturnType<typeof v3>, out: ReturnType<typeof v3>) => kit.quad(v3(p.x, ground(p.x, p.z) - 0.3, p.z), v3(q.x, ground(q.x, q.z) - 0.3, q.z), q, p, out);
  for (let i = 0; i < I; i++) { rim(g(i, J), g(i + 1, J), v3(1, 0, 0)); rim(g(i, 0), g(i + 1, 0), v3(-1, 0, 0)); }
  for (let j = 0; j < J; j++) { rim(g(0, j), g(0, j + 1), v3(0, 0, -1)); rim(g(I, j), g(I, j + 1), v3(0, 0, 1)); }

  // ── the doorway and the white wall from the tower to the college ──
  const [nx, nz] = NORTH_EAST, t = 9.2 * Math.PI / 180, out = [Math.cos(t), Math.sin(t)] as const; // off the face of the tower to the east
  const f = facade(kit, nx - X, nz - Z, out[0], out[1]); // (u runs north: seen from the lane that is to the right)
  const behind = f.at(0, 0, 0).sub(f.at(0, 0, 1)), y = (v: number) => v - Y, { from, to, out: jamb, sill, head, lintel, cap, coping, end } = GATE, low = y(58), block = (m: string, a: number, c: number, y0: number, y1: number, d0: number, d1: number) => { kit.material = m; f.block(a, c, y0, y1, d0, d1); kit.quad(f.at(a, y0, d0), f.at(c, y0, d0), f.at(c, y1, d0), f.at(a, y1, d0), behind); }; // (closed to the yard too)
  block('white', jamb, end, low, y(coping - 0.18), -0.32, 0); block('stoneOld', jamb, end, y(coping - 0.18), y(coping), -0.38, 0.07);
  block('stone', 0, from, low, y(head), -0.3, 0.05); block('stone', to, jamb, low, y(head), -0.3, 0.05); block('stone', from, to, low, y(sill), -0.3, 0.2);
  block('stone', -0.02, jamb + 0.02, y(head), y(lintel), -0.3, 0.06); block('stoneOld', -0.04, jamb + 0.3, y(lintel), y(lintel + 0.09), -0.45, 0.16); block('plaster', 0, jamb + 0.22, y(lintel + 0.09), y(cap), -0.4, 0.06);
  kit.material = 'brickRed'; f.panel(from, to, y(sill), y(head), -0.18); kit.quad(f.at(from, y(sill), -0.2), f.at(to, y(sill), -0.2), f.at(to, y(head), -0.2), f.at(from, y(head), -0.2), behind);
  if (detail === 0) { kit.material = 'doorMaroon'; for (const a of [0.1, 0.55]) for (const [p, q] of [[0.15, 0.85], [1, 1.85]]) { const u0 = from + a, u1 = u0 + 0.34; for (const [e, g0, h0, h1] of [[u0, u1, sill + p, sill + p + 0.03], [u0, u1, sill + q - 0.03, sill + q], [u0, u0 + 0.03, sill + p, sill + q], [u1 - 0.03, u1, sill + p, sill + q]]) f.panel(e, g0, y(h0), y(h1), -0.172); } }

  // ── the garden wall ──
  const S: number[] = [0]; for (let i = 1; i < GARDEN.length; i++) S.push(S[i - 1] + Math.hypot(GARDEN[i][0] - GARDEN[i - 1][0], GARDEN[i][1] - GARDEN[i - 1][1]));
  const on = (s: number) => { let i = 0; while (i + 2 < S.length && s > S[i + 1]) i++; const k = Math.max(0, Math.min(1, (s - S[i]) / (S[i + 1] - S[i]))), a = GARDEN[i], b = GARDEN[i + 1], L = S[i + 1] - S[i]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, lane: a[2] + (b[2] - a[2]) * k, top: a[3] + (b[3] - a[3]) * k, nx: (b[1] - a[1]) / L, nz: -(b[0] - a[0]) / L }; };
  const p3 = (s: number, h: number, d: number) => { const q = on(s); return at(q.x + q.nx * d, q.z + q.nz * d, h); }, off = (s: number) => { const q = on(s); return v3(q.nx, 0, q.nz); }, LEN = S[S.length - 1], { s: w0, half: wh, high } = WICKET;
  /** A band of the wall: between two heights given along it, from depth d1 (to the lane) back to d0. */
  const band = (m: string, a: number, c: number, lo: (s: number) => number, hi: (s: number) => number, d0: number, d1: number, ends = true) => {
    kit.material = m; const n = Math.max(1, Math.ceil((c - a) / (detail === 2 ? 9 : detail ? 4 : 1.6)));
    for (let i = 0; i < n; i++) {
      const u = a + (c - a) * i / n, v = a + (c - a) * (i + 1) / n, o = off((u + v) / 2);
      kit.quad(p3(u, lo(u), d1), p3(v, lo(v), d1), p3(v, hi(v), d1), p3(u, hi(u), d1), o); kit.quad(p3(u, lo(u), d0), p3(v, lo(v), d0), p3(v, hi(v), d0), p3(u, hi(u), d0), o.clone().negate()); kit.quad(p3(u, hi(u), d0), p3(v, hi(v), d0), p3(v, hi(v), d1), p3(u, hi(u), d1), UP);
      if (ends) for (const [e, s] of [[i === 0, u], [i === n - 1, v]] as const) if (e) { const q = p3(s, 0, 0).sub(p3(s + (s === u ? 0.1 : -0.1), 0, 0)).setY(0); kit.quad(p3(s, lo(s), d0), p3(s, lo(s), d1), p3(s, hi(s), d1), p3(s, hi(s), d0), q); }
    }
  };
  const foot = (s: number) => Math.min(on(s).lane, land(on(s).x, on(s).z)) - 0.5, top = (s: number) => on(s).top, sillAt = on(w0).lane + 0.12, headAt = sillAt + high;
  band('plaster', 0, w0 - wh, foot, top, -0.3, 0); band('plaster', w0 + wh, LEN, foot, top, -0.3, 0);
  band('plaster', w0 - wh - 0.3, w0 + wh + 0.3, () => headAt, () => headAt + 0.25, -0.3, 0.06); for (const s of [-1, 1]) band('plaster', w0 + s * (wh + 0.15) - 0.15, w0 + s * (wh + 0.15) + 0.15, foot, () => headAt, -0.3, 0.06);
  band('stoneOld', w0 - wh, w0 + wh, foot, () => sillAt, -0.3, 0.1);
  kit.material = 'door'; for (const k of [1, -1]) kit.quad(p3(w0 - wh, sillAt, -0.16), p3(w0 + wh, sillAt, -0.16), p3(w0 + wh, headAt, -0.16), p3(w0 - wh, headAt, -0.16), off(w0).multiplyScalar(k));
  { const a = w0 - 1.05, c = w0 + 1.05, y0 = headAt + 0.28, y1 = headAt + 0.72; kit.material = 'tileOld'; kit.quad(p3(a, y0, 0.5), p3(c, y0, 0.5), p3(c, y1, -0.35), p3(a, y1, -0.35), off(w0).setY(1)); kit.material = 'timberPale'; kit.quad(p3(a, y0 - 0.05, 0.5), p3(c, y0 - 0.05, 0.5), p3(c, y1 - 0.05, -0.35), p3(a, y1 - 0.05, -0.35), off(w0).negate().setY(-1)); kit.material = 'tileOld'; kit.quad(p3(a, y0 - 0.05, 0.5), p3(c, y0 - 0.05, 0.5), p3(c, y0, 0.5), p3(a, y0, 0.5), off(w0)); for (const s of [a, c]) kit.tri(p3(s, y0 - 0.05, 0.5), p3(s, y1, -0.35), p3(s, headAt, -0.35), p3(s, 0, 0).sub(p3(w0, 0, 0)).setY(0)); }
  // a framed panel at the top, by the tower
  if (detail === 0) for (const [a, c, lo, hi] of [[0.55, 1.95, 0.06, 0.1], [0.55, 1.95, 0.7, 0.74], [0.55, 0.59, 0.06, 0.74], [1.91, 1.95, 0.06, 0.74]]) band('stoneOld', a, c, () => top(1.25) - 0.78 + lo, () => top(1.25) - 0.78 + hi, 0, 0.03, false);

  // ── the creeper along its top, up the corner of the tower and hanging to the lane ──
  const M = detail === 2 ? 9 : detail ? 18 : 62, A = 0.06, leaf = (i: number, k: number) => {
    const s = A + (LEN - A - 1) * i / M, q = Math.max(0, s), high2 = 0.5 + 0.28 * (lump(i, 3) + lump(i + 1, 3)) + 0.45 * Math.max(0, 1 - Math.abs(q - 0.7) / 1.5) + 0.35 * Math.max(0, 1 - Math.abs(q - 5) / 4), hang = (0.25 + 0.2 * (lump(i, 7) + lump(i + 1, 7) + lump(i + 2, 7))) * (Math.abs(q - w0) < 1.2 ? 0 : Math.abs(q - 1.25) < 0.8 ? 0.1 : 1);
    const [h, d] = [[-0.25, -0.32], [0.35 * high2, -0.72], [high2, -0.2], [0.6 * high2, 0.28], [-0.3 * hang, 0.36], [-hang, 0.02]][k], own = k % 5 ? 1 : 0; return p3(s, top(q) + h + (Math.abs(q - w0) < 1.2 && k > 2 ? 0.55 : 0) + (lump(i, k + 11) - 0.5) * 0.18, d + own * (lump(i + 5, k) - 0.5) * 0.14);
  };
  for (let i = 0; i < M; i++) for (let k = 0; k < 5; k++) { kit.material = lump(i + 3, k + 5) > 0.62 ? 'leaf' : 'hedge'; const [a, b, c, e] = [leaf(i, k), leaf(i + 1, k), leaf(i + 1, k + 1), leaf(i, k + 1)], n = off(Math.max(0, LEN * i / M)), o = k < 2 ? n.clone().negate().setY(0.6) : n.clone().setY(k === 2 ? 1 : 0.2); kit.tri(a, b, c, o); kit.tri(a, c, e, o); }
  kit.material = 'hedge'; for (const [i, j] of [[0, 1], [M, M - 1]]) for (let k = 1; k < 5; k++) kit.tri(leaf(i, 0), leaf(i, k), leaf(i, k + 1), leaf(i, 0).sub(leaf(j, 0))); // (its ends; below, it lies on the wall)
};
export const ANTO_KINDS: Record<string, Builder> = { antoLane };
