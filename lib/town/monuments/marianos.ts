// Colégio de São José dos Marianos, the barefoot Carmelites' house of 1606, the Ursulines' school of 1851, the military hospital of 1918.
// Local metres, x to the right from the garden on the west, z towards it. Heights in `H` are over 94.7 m, off the laser survey of 2024; the floor of the record is 95.65 m, the garden lies at 94.85.
// What stood when: the plans of 1845, 1893 and 1934; faces: photographs alta-303, coimbra-303 and a postcard of about 1960. Dossier: dossiers/marianos.md.
import type { Builder } from '../build.ts';
import { boxFaces, turned as turnedPart, type Opening } from '../../../src/world3d/landmarks/parts.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { arcade, facade, front, ledge, shaped, v3, window, wing, within, type Box, type Detail, type Facade, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

/** The Ursulines' south wing and the block before the cloister (on the plan of 1893, not on that of 1845). */
export const SISTERS = 1852;
/** The hospital's long range to the road (on the plan of 1934, not on that of 1893). */
export const HOSPITAL = 1920;
/** The bell tower, the higher south wing, the links (after the plan of 1934; the tower is on a postcard of about 1960). */
export const LATER = 1950;

export const WEST: Box = [-49.9, -27, 44.9, -16.35], VERANDA: Box = [-49.9, -16.6, -42.95, 1.35], SOUTH: Box = [34.4, -52.2, 44.9, -26.8];
export const CLOISTER: Box = [-7.4, -45, 16.4, -26.9], COURT: Box = [-1.3, -36.2, 7, -26.9];
export const NAVE: Box = [-15.4, -50, -7.4, -33.2], CHANCEL: Box = [-16.2, -33.4, -7.2, -25.8], AISLE: Box = [-21.8, -49.95, -15.4, -33.4];
export const CHAPLAIN: Box = [-27, -58, -19.5, -49.6], SISTERS_BLOCK: Box = [-4.6, -57.5, 2.95, -44.8];
/** The hospital's range has its own line, along the road; its box in its own frame, and that frame. */
export const RANGE: Box = [-28.8, -12.55, 32, 0], RANGE_AT = { x: 22.97, z: -68.7, nx: -0.1231, nz: -0.9924 };
export const TOWER = { x: -18.1, z: -61.9, half: 1.35 };
/** The paved yard before the church and its stairs. */
export const YARD: Box = [-19.5, -60, -4.6, -49.9], YARD_TOP = 3.05;
/** Two flights and a landing between them: `top` to `turn` the upper one, `land` to `z0` the lower and wider one (the landing and the upper flight by the survey, the lower by the postcard). */
export const STAIRS = { x0: -16.45, x1: -9, z0: -68.4, z1: -60, turn: -61.9, land: -64.4, wide: -19.7, level: YARD_TOP - 1.05 };

const UP = v3(0, 1, 0), H = (y: number) => y - 0.95, SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
/** From the ground up: low lights, tall barred windows, the cells' small ones (sills over the garden 0.4, 4.7 and 10 m, on alta-303 between the ground and the surveyed eaves). */
const LOW = window(-0.4, 1.5, 0.45, { frame: 0.16, bars: [2, 2], minor: true }), TALL = window(H(4.85), 2, 0.55, { frame: 0.2, bars: [2, 4] }), CELL = window(H(10.15), 1.25, 0.45, { frame: 0.16, bars: [2, 2] });
const WALL: Row[] = [LOW, TALL, CELL];
/** Where the eaves of the garden front broke before the hospital's later works, and by how much. */
const BREAK = 16.6, DROP = 0.85;
/** The south end of the garden front on alta-303: large windows with dark shutters, small gratings under the eaves. */
const SOUTH_FRONT: Row[] = [{ ...window(H(1.75), 1, 0.3, { frame: 0.12, bars: [1, 1], minor: true }), back: 'dark', only: (i) => i === 1 }, window(H(4.75), 2.4, 0.52, { frame: 0.1, bars: [2, 1], back: 'dark' }), { ...window(H(10.65), 0.6, 0.55, { frame: 0.16, bars: [5, 2] }), only: (i) => i < 2 }];

/** A volume with a line of its own: `x z` the middle of its front, `nx nz` the way it looks. (`within` turns the other way about.) */
function turned(kit: MeshKit, { x, z, nx, nz }: { x: number; z: number; nx: number; nz: number }, ground: Ground, draw: (kit: MeshKit, ground: Ground) => void) {
  within(kit, { u: nx * z - nz * x, v: -nx * x - nz * z, nx: -nx, nz, size: [0, 0, 0] }, ground, draw);
}
/** One slope of a roof. */
const slope = (kit: MeshKit, ...q: readonly (readonly [number, number, number])[]) => kit.fan(q.map(([x, y, z]) => v3(x, H(y), z)), UP);

/** A stone ball on a short neck. */
function ball(kit: MeshKit, x: number, z: number, y: number, detail: Detail, R = 0.48) {
  const m = detail ? 6 : 10, k0 = R / 0.48, line = (detail ? [[0.3, 0], [0.16, 0.2], [R / k0, 0.66], [0, 1.14]] : [[0.34, 0], [0.34, 0.06], [0.15, 0.16], [0.15, 0.24], [0.32, 0.32], [0.44, 0.48], [0.48, 0.68], [0.44, 0.88], [0.28, 1.06], [0, 1.14]]).map(([r, h]): [number, number] => [r * k0, y + h * k0]);
  for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < m; k++) {
    const a = k * 2 * Math.PI / m, b = (k + 1) * 2 * Math.PI / m, q = ([r, h]: [number, number], t: number) => v3(x + Math.cos(t) * r, h, z + Math.sin(t) * r), [p, n] = [line[i], line[i + 1]], out = v3(Math.cos((a + b) / 2) * (n[1] - p[1]), p[0] - n[0], Math.sin((a + b) / 2) * (n[1] - p[1]));
    if (n[0]) kit.quad(q(p, a), q(p, b), q(n, b), q(n, a), out); else kit.tri(q(p, a), q(p, b), q(n, a), out);
  }
}
/** A block on a face that is seen from behind too. */
function solid(f: Facade, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) {
  f.block(u0, u1, y0, y1, d0, d1); f.kit.quad(f.at(u0, y0, d0), f.at(u1, y0, d0), f.at(u1, y1, d0), f.at(u0, y1, d0), f.out.clone().negate());
}
type Line = readonly (readonly [number, number])[];
/** A stone band `w` wide along a line on a face, with all its four sides. */
function ribbon(f: Facade, line: Line, w: number, d0: number, d1: number) {
  const { kit, at } = f, side = at(1, 0, 0).sub(at(0, 0, 0)), n = line.length;
  const edge = line.map(([u, y], i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(n - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [nu, ny] = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2];
    return [[u + nu, y + ny], [u - nu, y - ny]] as const;
  });
  for (let i = 0; i + 1 < n; i++) {
    const [[a, b], [c, e]] = [edge[i], edge[i + 1]], way = side.clone().multiplyScalar(a[0] - b[0]).add(v3(0, a[1] - b[1], 0));
    kit.quad(at(a[0], a[1], d1), at(b[0], b[1], d1), at(e[0], e[1], d1), at(c[0], c[1], d1), f.out);
    kit.quad(at(a[0], a[1], d0), at(b[0], b[1], d0), at(e[0], e[1], d0), at(c[0], c[1], d0), f.out.clone().negate());
    kit.quad(at(a[0], a[1], d0), at(a[0], a[1], d1), at(c[0], c[1], d1), at(c[0], c[1], d0), way);
    kit.quad(at(b[0], b[1], d0), at(b[0], b[1], d1), at(e[0], e[1], d1), at(e[0], e[1], d0), way.clone().negate());
  }
  for (const [k, s] of [[0, -1], [n - 1, 1]]) {
    const [a, b] = edge[k], [p, q] = [line[Math.max(0, k - 1)], line[Math.min(n - 1, k + 1)]];
    kit.quad(at(a[0], a[1], d0), at(b[0], b[1], d0), at(b[0], b[1], d1), at(a[0], a[1], d1), side.clone().multiplyScalar(s * (q[0] - p[0])).add(v3(0, s * (q[1] - p[1]), 0)));
  }
}

/** The scrolls over the shoulders, off the photograph coimbra-303 set square to the front: u from the middle of the front, y over the yard. */
const CURL: Line = [[4.6, 9.5], [4.68, 9.38], [4.81, 9.41], [4.87, 9.57], [4.79, 9.77], [4.6, 9.86], [4.38, 9.79], [4.23, 9.58], [4.22, 9.32], [4.34, 9.05], [4.6, 8.82], [4.95, 8.68], [5.25, 8.68], [5.42, 8.8]];
const WAVE: Line = [[5.7, 8.94], [5.79, 8.86], [5.86, 8.98], [5.78, 9.12], [5.6, 9.12], [5.47, 8.95], [5.47, 8.7], [5.6, 8.42], [5.85, 8.2], [6.15, 8.05], [6.45, 8.01], [6.7, 8.12], [6.86, 8.38], [6.9, 8.66]];
const HOOK: Line = [[6.84, 8.72], [7.1, 8.6], [7.4, 8.38], [7.62, 8.08], [7.7, 7.75], [7.62, 7.45], [7.4, 7.3], [7.15, 7.35], [7.04, 7.58], [7.12, 7.8], [7.32, 7.86], [7.46, 7.7], [7.38, 7.56]];
/** The wall under them, and the round ends of the scrolls: middle and radius. */
const UNDER: Line = [[4, 9.2], [4.3, 9.1], [4.6, 8.82], [4.95, 8.68], [5.25, 8.68], [5.45, 8.75], [5.6, 8.42], [5.85, 8.2], [6.15, 8.05], [6.45, 8.01], [6.7, 8.12], [6.88, 8.5], [6.92, 8.68], [7.1, 8.6], [7.4, 8.38], [7.62, 8.08], [7.7, 7.75], [7.72, 7.1]];
const EYES = [[4.55, 9.5, 0.33], [5.66, 8.94, 0.2]] as const;

/** The front of the church, to the east: `u` runs to the north. Measured on coimbra-303 set square, against a postcard of about 1960. */
function church(kit: MeshKit, ground: Ground, detail: Detail) {
  const cx = (NAVE[0] + NAVE[2]) / 2, half = 4, z = NAVE[1], f = facade(kit, cx, z, 0, -1), y0 = YARD_TOP, foot = Math.min(-1, ground(cx, z) - 1), T = detail === 2, back = f.out.clone().negate();
  const eaves = y0 + 10, apex = y0 + 12.8, belt = y0 + 4.25, arches = [-2.05, 0, 2.05].map((u) => { const w = u ? 0.49 : 0.875; return { u, half: w, y0, spring: y0 + 2.8, rise: w }; });
  const niche = { u: 0, half: 0.4, y0: y0 + 4.64, spring: y0 + 5.68, rise: 0.3 };
  kit.material = 'white';
  if (T) { f.panel(-half, half, foot, eaves, 0); kit.material = 'dark'; for (const a of arches) f.panel(a.u - a.half, a.u + a.half, y0, a.spring + a.half * 0.7, 0.06); kit.material = 'stone'; for (const s of [-1, 1]) f.panel(s * 3.43 - 0.57, s * 3.43 + 0.57, foot, eaves, 0.07); }
  else {
    f.panel(-half, half, foot, y0, 0);
    if (detail) f.panel(-half, half, y0, eaves, 0); else f.wall(-half, half, y0, belt, arches, 12, { depth: 0.7, reveal: 'stone' });
    if (detail) { kit.material = 'dark'; for (const a of arches) f.fill(a, 0.06, 4); }
    else {
      // the porch behind the arches, with the door
      const D = -2.8, high = y0 + 4;
      kit.quad(f.at(-half + 1, high, -0.7), f.at(half - 1, high, -0.7), f.at(half - 1, high, D), f.at(-half + 1, high, D), v3(0, -1, 0));
      f.panel(-half + 1, half - 1, y0, high, D); for (const s of [-1, 1]) kit.quad(f.at(s * (half - 1), y0, -0.7), f.at(s * (half - 1), y0, D), f.at(s * (half - 1), high, D), f.at(s * (half - 1), high, -0.7), f.at(-s, 0, 0).sub(f.at(0, 0, 0)));
      // (the back of the arcade, seen from inside the porch)
      kit.material = 'paving'; kit.quad(f.at(-half + 1, y0 + 0.02, 0), f.at(half - 1, y0 + 0.02, 0), f.at(half - 1, y0 + 0.02, D), f.at(-half + 1, y0 + 0.02, D), UP);
      kit.material = 'stone'; f.surround({ u: 0, half: 0.8, y0, spring: y0 + 2.9, rise: 0 }, 0.22, 0, 1); f.block(-1.02, 1.02, y0, y0 + 3.12, D, D + 0.08); kit.material = 'door'; f.panel(-0.8, 0.8, y0, y0 + 2.9, D + 0.1); kit.material = 'stoneDark'; f.panel(-0.02, 0.02, y0, y0 + 2.9, D + 0.12);
      kit.material = 'stone'; for (const a of arches) f.surround(a, a.u ? 0.22 : 0.25, 0.06, 12, false);
      // the piers of stone, each with its impost
      for (const [a, b] of [[-2.86, -2.54], [-1.56, -0.875], [0.875, 1.56], [2.54, 2.86]]) { const [l, r] = [a < -2.8 ? 0 : 0.04, b > 2.8 ? 0 : 0.04]; f.block(a, b, y0, y0 + 2.62, 0, 0.06); f.block(a - l, b + r, y0 + 2.62, y0 + 2.7, 0, 0.09); f.block(a - l * 1.5, b + r * 1.5, y0 + 2.7, y0 + 2.8, 0, 0.13); }
      kit.material = 'white'; f.wall(-half, half, belt, y0 + 6.78, [niche], 8, { depth: 0.36, reveal: 'stone', back: 'stone' });
      front(f, -half, half, y0 + 6.78, eaves, [window(y0 + 7.25, 2.1, 0.8, { frame: 0.2, bars: [4, 5] })], SKIN, 0, { n: 1, cellar: false });
      // the iron before the window
      kit.material = 'iron'; for (let i = 0; i < 7; i++) f.block(-0.92 + i * 0.307 - 0.018, -0.92 + i * 0.307 + 0.018, y0 + 7.15, y0 + 9.42, 0.15, 0.185);
      for (let i = 0; i < 5; i++) f.block(-0.98, 0.98, y0 + 7.27 + i * 0.5, y0 + 7.31 + i * 0.5, 0.14, 0.195);
    }
  }
  if (detail) { kit.material = 'stone'; f.panel(-1, 1, y0 + 7.05, y0 + 9.55, 0.05); kit.material = 'glass'; f.panel(-0.8, 0.8, y0 + 7.25, y0 + 9.35, 0.09); }
  // the gable, open to the back over the roof
  kit.material = 'white'; shaped(f, 0, [[half, eaves], [half, eaves + 0.25], [0, apex]], -0.6, 0.02, true);
  kit.material = 'stone';
  if (T) {
    solid(f, -0.35, 0.35, apex - 0.5, y0 + 13.8, -0.55, 0.1); f.panel(-0.1, 0.1, y0 + 13.8, y0 + 15.3, -0.2);
    for (const s of [-1, 1]) { const [a, b] = [s * 3.38 - 0.6, s * 3.38 + 0.6]; f.panel(a, b, eaves, y0 + 12.3, 0); kit.quad(f.at(a, eaves, -0.02), f.at(b, eaves, -0.02), f.at(b, y0 + 12.3, -0.02), f.at(a, y0 + 12.3, -0.02), back); }
    kit.material = 'white'; for (const [s, end] of [[1, AISLE[2] - AISLE[0] + half], [-1, half + 2.75]]) { const u = (a: number, b: number) => [Math.min(s * a, s * b), Math.max(s * a, s * b)] as const, [a, b] = u(half, end); f.panel(a, b, foot, y0 + 7.1, -0.05); const m = half + Math.min(3.7, end - half - 0.1), rise = [f.at(s * half, y0 + 7.1, -0.05), f.at(s * m, y0 + 7.1, -0.05), f.at(s * m, y0 + 8, -0.05), f.at(s * half, y0 + 9.4, -0.05)]; kit.fan(rise, f.out); kit.fan([...rise].reverse(), back); }
    return;
  }
  // the two pilasters, with a head of plain mouldings
  for (const s of [-1, 1]) {
    const at = (w: number, a: number, b: number, d: number) => f.block(s > 0 ? half - w : -half - (w - 1.14), s > 0 ? half + (w - 1.14) : -half + w, a, b, 0, d, false);
    at(1.14, foot, y0 + 9.36, 0.14);
    if (!detail) { at(1.18, y0 + 9.2, y0 + 9.27, 0.18); at(1.2, y0 + 9.42, y0 + 9.56, 0.2); at(1.26, y0 + 9.56, y0 + 9.72, 0.26); }
  }
  ledge(f, -half - 0.1, half + 0.1, eaves - 0.3, eaves, 0.36, detail);
  for (const s of [-1, 1]) {
    const a = [s * (half + 0.3), eaves + 0.05] as const, b = [0, apex + 0.15] as const, side = f.at(s * 0.6, 0, 0).sub(f.at(0, 0, 0)).add(UP), rake = (d: number, e: number, t: number) => {
      kit.quad(f.at(a[0], a[1], d), f.at(b[0], b[1], d), f.at(b[0], b[1] - t, d), f.at(a[0] - s * t * 1.45, a[1], d), f.out);
      kit.quad(f.at(a[0] - s * t * 1.45, a[1], e), f.at(b[0], b[1] - t, e), f.at(b[0], b[1] - t, d), f.at(a[0] - s * t * 1.45, a[1], d), v3(0, -1, 0));
    };
    rake(0.36, 0.2, 0.2); rake(0.2, 0, 0.4);
    kit.quad(f.at(a[0], a[1], -0.7), f.at(b[0], b[1], -0.7), f.at(b[0], b[1], 0.36), f.at(a[0], a[1], 0.36), side);
    // a ball on its pedestal at each end
    const c = f.at(s * (half - 0.62), 0, -0.3), box = (h: number, d: number, p: number, q: number) => kit.box(c.x, c.z, p, q, h, d, [true, true]);
    kit.material = 'stone'; box(0.58, 0.4, eaves, y0 + 11.45); if (!detail) { box(0.63, 0.45, y0 + 11.45, y0 + 11.54); box(0.69, 0.51, y0 + 11.54, y0 + 11.68); } ball(kit, c.x, c.z, y0 + (detail ? 11.45 : 11.68), detail);
  }
  // the cross, on a waisted foot
  solid(f, -0.42, 0.42, apex - 0.35, y0 + 13.2, -0.62, 0.16);
  { const c = f.at(0, 0, -0.23); if (!detail) { solid(f, -0.48, 0.48, y0 + 13.2, y0 + 13.32, -0.68, 0.22); turnedPart(kit, c.x, c.z, [[0.36, y0 + 13.32], [0.19, y0 + 13.52], [0.16, y0 + 13.66], [0.27, y0 + 13.8], [0.27, y0 + 13.88]], 8); } else solid(f, -0.2, 0.2, y0 + 13.2, y0 + 13.88, -0.4, -0.06); }
  solid(f, -0.09, 0.09, y0 + 13.88, y0 + 15.35, -0.32, -0.14); solid(f, -0.52, 0.52, y0 + 14.72, y0 + 14.9, -0.32, -0.14);
  if (!detail) { for (const s of [-1, 1]) { solid(f, s * 0.52 - 0.05, s * 0.52 + 0.05, y0 + 14.67, y0 + 14.95, -0.35, -0.11); solid(f, s * 0.61 - 0.05, s * 0.61 + 0.05, y0 + 14.75, y0 + 14.87, -0.3, -0.16); } solid(f, -0.14, 0.14, y0 + 15.3, y0 + 15.4, -0.35, -0.11); solid(f, -0.06, 0.06, y0 + 15.4, y0 + 15.5, -0.3, -0.16); }
  // the string over the arches
  f.block(-half + 1.14, half - 1.14, y0 + 4.02, y0 + 4.2, 0, 0.09); if (!detail) f.block(-half + 1.14, half - 1.14, y0 + 4.2, y0 + 4.27, 0, 0.14);
  // the round light: a ring of stone with its lattice
  const n = detail ? 6 : 16, cy = y0 + 11, polar = (r: number, k: number, d: number) => f.at(Math.cos(k * 2 * Math.PI / n) * r, cy + Math.sin(k * 2 * Math.PI / n) * r, d);
  for (let i = 0; i < n; i++) {
    const out = polar(1, i + 0.5, 0).sub(f.at(0, cy, 0));
    kit.material = 'stone'; kit.quad(polar(0.43, i, 0.13), polar(0.65, i, 0.13), polar(0.65, i + 1, 0.13), polar(0.43, i + 1, 0.13), f.out);
    if (!detail) { kit.quad(polar(0.65, i, 0), polar(0.65, i, 0.13), polar(0.65, i + 1, 0.13), polar(0.65, i + 1, 0), out); kit.quad(polar(0.43, i, 0.13), polar(0.43, i, 0.03), polar(0.43, i + 1, 0.03), polar(0.43, i + 1, 0.13), out.clone().negate()); }
    kit.material = 'glass'; kit.tri(f.at(0, cy, 0.035), polar(0.44, i, 0.035), polar(0.44, i + 1, 0.035), f.out);
  }
  if (!detail) { kit.material = 'iron'; for (const s of [-1, 1]) for (const o of [-0.26, -0.09, 0.09, 0.26]) { const l = Math.sqrt(0.43 * 0.43 - o * o) * Math.SQRT1_2, m = o * Math.SQRT1_2, w = 0.012; const p = (t: number, q: number) => f.at(s * (t - (m + q)), cy + t + (m + q), 0.07); kit.quad(p(-l, -w), p(l, -w), p(l, w), p(-l, w), f.out); } }
  // the empty niche between its strips, under a gable broken for a small cross
  kit.material = 'stone';
  if (detail) { f.block(-0.62, 0.62, y0 + 4.45, y0 + 6.2, 0, 0.1); f.block(-0.85, 0.85, y0 + 6.2, y0 + 6.34, 0, 0.26); kit.material = 'stoneDark'; f.fill(niche, 0.13, 3); }
  else {
    f.surround(niche, 0.06, 0.05, 8); for (const s of [-1, 1]) { f.block(s * 0.57 - 0.1, s * 0.57 + 0.1, y0 + 4.66, y0 + 6.08, 0, 0.1); f.block(s * 0.57 - 0.13, s * 0.57 + 0.13, y0 + 4.62, y0 + 4.76, 0, 0.13); f.block(s * 0.57 - 0.13, s * 0.57 + 0.13, y0 + 5.96, y0 + 6.08, 0, 0.13); f.block(s * 0.52 - 0.12, s * 0.52 + 0.12, y0 + 4.3, y0 + 4.52, 0, 0.13); }
    f.block(-0.47, 0.47, y0 + 6.02, y0 + 6.1, 0, 0.07); f.block(-0.74, 0.74, y0 + 4.52, y0 + 4.64, 0, 0.2); shaped(f, 0, [[0.1, y0 + 4.3], [0.36, y0 + 4.52]], 0, 0.12);
    f.block(-0.7, 0.7, y0 + 6.08, y0 + 6.2, 0, 0.13); f.block(-0.78, 0.78, y0 + 6.2, y0 + 6.26, 0, 0.2); f.block(-0.88, 0.88, y0 + 6.26, y0 + 6.36, 0, 0.28);
    shaped(f, 0, [[0.76, y0 + 6.36], [0.24, y0 + 6.7]], 0, 0.1);
    for (const s of [-1, 1]) ribbon(f, [[0.86, 6.42], [0.62, 6.57], [0.4, 6.74], [0.27, 6.86], [0.2, 6.83]].map(([u, y]) => [s * u, y0 + y]), 0.13, 0, 0.24);
    f.block(-0.11, 0.11, y0 + 6.36, y0 + 6.6, 0, 0.22); f.block(-0.035, 0.035, y0 + 6.6, y0 + 7.02, 0.1, 0.17); f.block(-0.13, 0.13, y0 + 6.84, y0 + 6.91, 0.1, 0.17);
  }
  // the two arms, each in a frame
  for (const s of [-1, 1]) {
    const u = s * 1.75; kit.material = 'stone'; f.block(u - 0.5, u + 0.5, y0 + 4.5, y0 + 5.85, 0, 0.05); if (detail) continue;
    for (const [a, b, c, d] of [[-0.5, 0.5, 4.5, 4.6], [-0.5, 0.5, 5.75, 5.85], [-0.5, -0.4, 4.6, 5.75], [0.4, 0.5, 4.6, 5.75]]) f.block(u + a, u + b, y0 + c, y0 + d, 0.05, 0.1);
    shaped(f, u, [[0.06, y0 + 4.74], [0.2, y0 + 4.86], [0.26, y0 + 5.05], [0.26, y0 + 5.36], [0.3, y0 + 5.4], [0.3, y0 + 5.44]], 0.05, 0.11); shaped(f, u, [[0.2, y0 + 5.46], [0.24, y0 + 5.58], [0.16, y0 + 5.62], [0, y0 + 5.68]], 0.05, 0.11); shaped(f, u, [[0.04, y0 + 4.86], [0.14, y0 + 4.98], [0.17, y0 + 5.3]], 0.11, 0.135);
  }
  // the shoulders: a door and a blind frame in each, scrolls and a ball over them
  for (const [s, end] of [[1, AISLE[2] - AISLE[0] + half], [-1, half + 2.75]]) {
    const north = s > 0, k = north ? 1 : 0.63, g = facade(kit, cx, z + 0.05, 0, -1), at = (u: number) => s * (half + (u - 4) * k), top = y0 + 7.1, [a, b] = [Math.min(s * half, s * end), Math.max(s * half, s * end)];
    const u = north ? 6 : -5.62, w = north ? 0.48 : 0.62, high = y0 + (north ? 2.1 : 2.65);
    kit.material = 'white';
    if (detail) g.panel(a, b, foot, top, 0); else { g.panel(a, b, foot, y0, 0); g.wall(a, b, y0, y0 + 3.3, [{ u, half: w, y0, spring: high, rise: 0 }], 1, { depth: 0.3, reveal: 'stone', back: 'door' }); g.panel(a, b, y0 + 3.3, top, 0); }
    kit.material = 'stone'; ledge(g, a, b, top - 0.26, top, 0.24, detail);
    if (detail) { g.panel(u - 0.95, u + 0.95, y0, y0 + 3.1, 0.05); kit.material = 'door'; g.panel(u - w, u + w, y0, high, 0.09); kit.material = 'stone'; g.panel(u - 0.6, u + 0.6, y0 + 4.55, y0 + 5.9, 0.05); kit.material = 'white'; g.panel(u - 0.45, u + 0.45, y0 + 4.7, y0 + 5.75, 0.08); }
    else {
      // the frame of the door runs up round an oval on the north side
      const o = north ? 1.02 : 0.92; for (const [l, r, c, d] of [[-o, -w, 0, 3.1], [w, o, 0, 3.1], [-w, w, high - y0, high - y0 + 0.16], [-w, w, 2.94, 3.1]]) g.block(u + l, u + r, y0 + c, y0 + d, 0, 0.07); g.block(u - o - 0.06, u + o + 0.06, y0 + 3.1, y0 + 3.2, 0, 0.14);
      if (north) { const q = (r: number, i: number, d: number) => g.at(u + Math.cos(i * Math.PI / 6) * r, y0 + 2.6 + Math.sin(i * Math.PI / 6) * r * 0.82, d); for (let i = 0; i < 12; i++) { kit.material = 'stone'; kit.quad(q(0.27, i, 0.07), q(0.36, i, 0.07), q(0.36, i + 1, 0.07), q(0.27, i + 1, 0.07), g.out); kit.quad(q(0.27, i, 0.07), q(0.27, i, 0.02), q(0.27, i + 1, 0.02), q(0.27, i + 1, 0.07), g.at(u, y0 + 2.6, 0).sub(q(0.3, i + 0.5, 0))); kit.material = 'glass'; kit.tri(g.at(u, y0 + 2.6, 0.02), q(0.28, i, 0.02), q(0.28, i + 1, 0.02), g.out); } }
      kit.material = 'stone'; for (const [l, r, c, d] of [[-0.6, 0.6, 4.55, 4.69], [-0.6, 0.6, 5.76, 5.9], [-0.6, -0.46, 4.69, 5.76], [0.46, 0.6, 4.69, 5.76]]) g.block(u + l, u + r, y0 + c, y0 + d, 0, 0.07);
    }
    // the wall under the scrolls, seen from the roofs too
    const line = (detail ? UNDER.filter((_, i) => i % 3 === 0 || i === UNDER.length - 1) : UNDER).map(([p, y]) => [at(p), y0 + y] as const);
    kit.material = 'white';
    for (let i = 0; i + 1 < line.length; i++) for (const [d, o] of [[0, g.out], [-0.4, back]] as const) { const [p, q] = [line[i], line[i + 1]]; kit.quad(g.at(p[0], top - 2, d), g.at(q[0], top - 2, d), g.at(q[0], q[1], d), g.at(p[0], p[1], d), o); }
    { const [p, y] = line.at(-1)!, r = s * end; if (Math.abs(r - p) > 0.05) kit.quad(g.at(p, top - 2, -0.4), g.at(r, top - 2, -0.4), g.at(r, y, -0.4), g.at(p, y, -0.4), back); }
    kit.material = 'stone';
    if (detail) ribbon(g, line, 0.24, -0.45, 0.1); else for (const l of [CURL, WAVE, HOOK]) ribbon(g, l.map(([p, y]) => [at(p), y0 + y]), 0.2, -0.45, 0.12);
    for (const [p, y, r] of detail ? EYES.slice(0, 1) : EYES) for (const [d, o] of [[0, g.out], [-0.4, back]] as const) { const q = (i: number) => g.at(at(p) + Math.cos(i * Math.PI / 5) * r * (north ? 1 : 0.8), y0 + y + Math.sin(i * Math.PI / 5) * r, d); for (let i = 0; i < 10; i += detail ? 2 : 1) kit.tri(g.at(at(p), y0 + y, d), q(i), q(i + (detail ? 2 : 1)), o); }
    // a knob between the scrolls, a ball at the end
    const c = (p: number) => g.at(p, 0, -0.17); if (!detail) { const q = c(at(5.18)); turnedPart(kit, q.x, q.z, [[0.1, y0 + 8.74], [0.19, y0 + 8.95], [0.2, y0 + 9.05], [0.06, y0 + 9.16], [0.05, y0 + 9.28], [0.1, y0 + 9.38], [0, y0 + 9.48]], 8); }
    const q = c(north ? 8.2 : -6.48); kit.material = 'stone'; kit.box(q.x, q.z, top, y0 + 7.75, 0.25, 0.25, [true, true]); if (!detail) kit.box(q.x, q.z, y0 + 7.75, y0 + 7.85, 0.31, 0.31, [true, true]); ball(kit, q.x, q.z, y0 + (detail ? 7.75 : 7.85), detail, 0.33);
  }
}

/** The bell tower after the postcard of about 1960: plain, slender, light, its tiled roof bent out over the eaves. */
function tower(kit: MeshKit, ground: Ground, detail: Detail) {
  const { x, z, half: h } = TOWER, foot = Math.min(-1, ground(x, z) - 1), bells = H(13.05), y1 = H(15.75), tip = H(18.9), arch: Opening = { u: 0, half: 0.45, y0: bells + 0.3, spring: bells + 1.4, rise: 0.45 };
  for (const { f } of boxFaces(kit, x - h, z - h, x + h, z + h)) {
    if (detail) { kit.material = 'white'; f.panel(-h, h, foot, y1, 0); kit.material = 'dark'; f.fill(arch, 0.08, 4); if (detail === 1) { for (const y of LIGHTS) f.fill({ u: 0, half: 0.2, y0: H(y), spring: H(y) + 0.75, rise: 0.2 }, 0.06, 3); kit.material = 'stone'; f.block(-h, h, bells - 0.12, bells, 0, 0.1); f.block(-h, h, y1 - 0.25, y1, 0, 0.2); } continue; }
    kit.material = 'white'; let y = foot;
    for (const l of LIGHTS) { f.wall(-h, h, y, H(l) + 1.3, [{ u: 0, half: 0.2, y0: H(l), spring: H(l) + 0.75, rise: 0.2 }], 6, { depth: 0.3, reveal: 'white', back: 'dark' }); y = H(l) + 1.3; }
    f.panel(-h, h, y, bells, 0); f.wall(-h, h, bells, y1, [arch], 10, { depth: 0.42, reveal: 'white' });
    // the flat strips up the corners and under the string, the base, the broad band of the arch, a hollow moulding under the eaves
    for (const s of [-1, 1]) f.block(s > 0 ? h - 0.5 : -h, s > 0 ? h : -h + 0.5, foot, y1 - 0.3, 0, 0.05);
    f.block(-h + 0.5, h - 0.5, bells - 0.66, bells - 0.16, 0, 0.05); f.block(-h - 0.12, h + 0.12, bells - 0.16, bells - 0.06, 0, 0.12); f.block(-h - 0.2, h + 0.2, bells - 0.06, bells + 0.03, 0, 0.2);
    f.surround(arch, 0.32, 0.03, 10); for (const s of [-1, 1]) f.block(s * 0.61 - 0.17, s * 0.61 + 0.17, arch.spring - 0.07, arch.spring, 0, 0.07);
    for (const [[o0, a], [o1, b]] of [[[0.05, y1 - 0.36], [0.12, y1 - 0.2]], [[0.12, y1 - 0.2], [0.3, y1 - 0.07]], [[0.3, y1 - 0.07], [0.55, y1]]]) kit.quad(f.at(-h - o0, a, o0), f.at(h + o0, a, o0), f.at(h + o1, b, o1), f.at(-h - o1, b, o1), f.out.clone().add(v3(0, -1, 0)));
    kit.material = 'stone'; f.block(-h - 0.09, h + 0.09, foot, YARD_TOP + 0.75, 0, 0.09); for (const l of LIGHTS) f.block(-0.27, 0.27, H(l) - 0.08, H(l), 0, 0.09);
  }
  if (!detail) {
    // the bell chamber: its floor, its ceiling, the inner sides of its walls, the bell on its beam
    const i = h - 0.42; kit.material = 'stoneDark'; for (const [y, o] of [[bells + 0.28, UP], [y1 - 0.4, v3(0, -1, 0)]] as const) kit.quad(v3(x - i, y, z - i), v3(x + i, y, z - i), v3(x + i, y, z + i), v3(x - i, y, z + i), o);
    kit.material = 'white'; for (const { f } of boxFaces(kit, x - i, z - i, x + i, z + i)) { const g = facade(kit, 2 * x - f.at(0, 0, 0).x, 2 * z - f.at(0, 0, 0).z, f.out.x, f.out.z); g.wall(-i, i, bells + 0.28, y1 - 0.4, [arch], 10); }
    kit.material = 'door'; kit.box(x, z, bells + 1.75, bells + 1.87, 0.07, i, [true, true]);
    kit.material = 'iron'; turnedPart(kit, x, z, [[0.34, bells + 0.95], [0.26, bells + 1.12], [0.2, bells + 1.5], [0.1, bells + 1.68], [0.05, bells + 1.75]], 10);
  }
  kit.material = 'tile'; turnedPart(kit, x, z, detail === 2 ? [[(h + 0.4) * Math.SQRT2, y1], [0, tip]] : [[(h + 0.6) * Math.SQRT2, y1], [(h + 0.04) * Math.SQRT2, y1 + 0.22], [0.07, tip]], 4, Math.PI / 4);
  if (detail === 2) return;
  kit.material = 'stone'; const e = h + 0.6, y = y1 - 0.005; kit.quad(v3(x - e, y, z - e), v3(x + e, y, z - e), v3(x + e, y, z + e), v3(x - e, y, z + e), v3(0, -1, 0));
  if (!detail) {
    // the weather vane: a spike with a lyre round it
    turnedPart(kit, x, z, [[0.1, tip - 0.12], [0.12, tip + 0.02], [0.04, tip + 0.1]], 6); kit.material = 'iron'; turnedPart(kit, x, z, [[0.02, tip + 0.06], [0.02, tip + 1.1], [0, tip + 1.25]], 5);
    const f = facade(kit, x, z, 0, -1); for (const s of [-1, 1]) ribbon(f, [[0.02, 0.34], [0.12, 0.42], [0.16, 0.56], [0.13, 0.7], [0.03, 0.82]].map(([u, y]) => [s * u, tip + y]), 0.03, -0.012, 0.012);
  }
}
const LIGHTS = [5.2, 8.3, 11.35];

export const marianos: Builder = (kit, _it, ground, detail, year) => {
  const T = detail === 2, sisters = year >= SISTERS, hospital = year >= HOSPITAL, later = year >= LATER;
  const base = { skin: SKIN, step: 3.2, cellar: false, quoins: 0.8, far: T ? 2 : undefined } as const, block = (box: Box, eaves: number, ridge: number, rows: readonly Row[], more: Partial<Parameters<typeof wing>[1]> = {}) => wing(kit, { ...base, box, eaves: H(eaves), rise: ridge - eaves, rows: T && box !== WEST ? rows.slice(-1) : rows, ...more }, ground, detail);
  const raised = WALL.slice(1);

  // the long house over the garden, three floors to it and two to the courts, and the veranda wing across its north end
  const dark = { b: T ? [] : raised, l: T ? [] : WALL }, off = (rows: readonly Row[], d: number) => rows.map((r) => r === LOW ? r : { ...r, y: r.y - d, t: r.t - d });
  if (later) block(WEST, 12.7, 15.7, WALL, { faces: T ? { b: [], l: [] } : { b: raised }, far: T ? 4 : undefined, leave: (s, u) => s === 'b' && -u > COURT[0] - 6.5 + 2.5 && -u < CLOISTER[2] + 3.2 });
  else {
    // (alta-303: a break of 0.85 m in the eaves 28.3 m from the south corner; the south front by the same photograph)
    const [wx0, wz0, wx1, wz1] = WEST, o = 0.45, hip = (wz1 - wz0) / 2 + o, parts = [[wx0, BREAK, 12.7, 15.7, 0], [BREAK, wx1, 12.7 - DROP, 15.7 - DROP, DROP]] as const;
    for (const [l, r, eaves, ridge, d] of parts) {
      const south = l === BREAK, mid = (l + r) / 2;
      block([l, wz0, r, wz1], eaves, ridge, off(WALL, d), { roof: 'none', hide: south ? 'l' : 'r', far: T ? 4 : undefined, faces: { ...dark, b: T ? [] : off(raised, d), ...(south && !T ? { r: SOUTH_FRONT } : {}) }, leave: (s, u) => s === 'b' && mid - u > COURT[0] - 6.5 + 2.5 && mid - u < CLOISTER[2] + 3.2 });
      kit.material = 'tile'; steepRoof(kit, l - (south ? 0 : o), wz0 - o, r + (south ? o : 0.12), wz1 + o, H(eaves), H(ridge), 'x', south ? [0, hip] : [hip, 0]);
      if (!detail) { kit.material = 'stone'; const y = H(eaves) - 0.02; kit.quad(v3(l - (south ? 0 : o), y, wz0 - o), v3(r + (south ? o : 0.12), y, wz0 - o), v3(r + (south ? o : 0.12), y, wz1 + o), v3(l - (south ? 0 : o), y, wz1 + o), v3(0, -1, 0)); }
    }
    kit.material = 'white'; const zm = (wz0 + wz1) / 2; kit.fan([v3(BREAK, H(12.7 - DROP) - 0.3, wz0), v3(BREAK, H(12.7 - DROP) - 0.3, wz1), v3(BREAK, H(12.92), wz1), v3(BREAK, H(15.69), zm), v3(BREAK, H(12.92), wz0)], v3(1, 0, 0));
    if (hospital && !T) {
      // the kitchen's tall chimney and the closet hung on struts before a door of the top floor: alta-303 and portugal-955 (1942)
      kit.material = 'white'; kit.box(39.6, -18.9, H(12.5), H(17.2), 1, 0.8, [false, true]); kit.material = 'stone'; kit.box(39.6, -18.9, H(17.2), H(17.4), 1.12, 0.92, [true, true]);
      const f = facade(kit, 0, wz1, 0, 1), y = H(9.55 - 0.2); kit.material = 'white'; f.block(40.6, 42.7, y, y + 1.25, 0, 1.05); kit.material = 'stoneDark'; f.block(40.55, 42.75, y - 0.1, y, 0, 1.1); f.block(40.55, 42.75, y + 1.25, y + 1.33, 0, 1.1);
      if (!detail) { kit.material = 'iron'; for (const u of [40.75, 42.55]) { const q = (d: number, h: number, w: number) => f.at(u + w, h, d); for (const w of [-0.04, 0.04]) kit.quad(q(0, y - 1.6, w), q(0.12, y - 1.6, w), q(1.05, y - 0.1, w), q(0.93, y - 0.1, w), v3(Math.sign(w), 0, 0)); kit.quad(q(0.12, y - 1.6, -0.04), q(0.12, y - 1.6, 0.04), q(1.05, y - 0.1, 0.04), q(1.05, y - 0.1, -0.04), v3(0, -0.6, 1)); } }
    }
  }
  const view = window(H(9.6), 2.3, 1.12, { frame: 0.12, bars: [3, 3], back: hospital ? undefined : 'dark' });
  block(VERANDA, 12.7, 14.4, WALL, { step: 3, faces: { r: T ? [view] : [LOW, TALL, view], f: T ? [] : [LOW, TALL, view] }, hide: 'b', ...(T ? { far: 1 } : {}) });
  if (!T) block([-55, -20.6, -49.8, -14.6], 12.9, 13.9, WALL, { hide: 'r' });
  if (later && !T) block([-43.4, -32.7, -36.4, -26.8], 12.7, 14.4, raised, { hide: 'f' });

  // the cloister: its garden lies at the level of the yard, a floor over the ground on the west
  const [x0, z0, x1] = CLOISTER, [a0, b0, a1, b1] = COURT, foot = -1;
  const outer = [{ f: facade(kit, (x0 + x1) / 2, z0, 0, -1), h: (x1 - x0) / 2 }, { f: facade(kit, x1, (z0 + b1) / 2, 1, 0), h: (b1 - z0) / 2 }];
  for (const { f, h } of outer) { front(f, -h, h, foot, H(12.55), raised, SKIN, detail, { step: 3.4, cellar: false }); kit.material = 'stone'; if (!T) ledge(f, -h, h, H(12.15), H(12.55), 0.26, detail); }
  if (!T) {
    const cx = (a0 + a1) / 2, cz = (b0 + b1) / 2;
    for (const [f, h] of [[facade(kit, cx, b0, 0, 1), (a1 - a0) / 2], [facade(kit, a1, cz, -1, 0), (b1 - b0) / 2], [facade(kit, cx, b1, 0, -1), (a1 - a0) / 2], [facade(kit, a0, cz, 1, 0), (b1 - b0) / 2]] as const) {
      arcade(f, h, YARD_TOP, { step: 2.8, spring: 2.2, rise: 0.9, w: 0.95, top: 4, deep: 2.6 }, SKIN, detail);
      front(f, -h, h, YARD_TOP + 4, H(13), [window(YARD_TOP + 5, 1.7, 0.5, { bars: [2, 3] })], SKIN, detail, { step: 2.8, cellar: false }); kit.material = 'stone'; if (!detail) ledge(f, -h, h, H(12.7), H(13), 0.2, detail, false);
    }
    kit.material = 'paving'; kit.quad(v3(a0 - 2.6, YARD_TOP, b0 - 2.6), v3(a1 + 2.6, YARD_TOP, b0 - 2.6), v3(a1 + 2.6, YARD_TOP, b1 + 2.6), v3(a0 - 2.6, YARD_TOP, b1 + 2.6), UP);
    kit.material = 'stone'; kit.box(cx, cz, YARD_TOP, YARD_TOP + 0.8, 0.8, 0.8, [false, true]);
  }
  kit.material = 'tile';
  const r = 15.45, e = 0.45, rx = 11.5, rz = -40.6, [i0, j0, i1, j1] = [a0 + e, b0 + e, a1 - e, b1 - e];
  slope(kit, [x0, 12.55, z0 - e], [x1 + e, 12.55, z0 - e], [rx, r, rz], [x0, r, rz]);
  slope(kit, [x1 + e, 12.55, z0 - e], [x1 + e, 12.55, -27], [rx, r, -22.6], [rx, r, rz]);
  slope(kit, [i1, 13, j0], [rx, r, rz], [rx, r, -22.6], [i1, 13, j1]);
  slope(kit, [i0, 13, j0], [x0, r, rz], [rx, r, rz], [i1, 13, j0]);
  slope(kit, [i0, 13, j0], [i0, 13, j1], [x0, 15.7, -21.9], [x0, r, rz]);
  if (T) { kit.material = 'dark'; slope(kit, [i0, 12.98, j0], [i1, 12.98, j0], [i1, 12.98, j1], [i0, 12.98, j1]); }
  // the wall where these roofs stand over the nave
  kit.material = 'white'; kit.fan([v3(x0, H(12.55), z0 - e), v3(x0, H(r), rz), v3(x0, H(15.7), -21.9), v3(x0, H(12.55), -21.9)], v3(-1, 0, 0));
  if (!detail) { kit.material = 'stone'; for (const [a, b, c, d] of [[a0, b0, a1, j0], [i1, b0, a1, b1], [a0, b0, i0, b1]]) kit.quad(v3(a, H(12.98), b), v3(c, H(12.98), b), v3(c, H(12.98), d), v3(a, H(12.98), d), v3(0, -1, 0)); for (const [a, b, c, d] of [[x0, z0 - e, x1 + e, z0], [x1, z0, x1 + e, -27]]) kit.quad(v3(a, H(12.53), b), v3(c, H(12.53), b), v3(c, H(12.53), d), v3(a, H(12.53), d), v3(0, -1, 0)); }

  // the church: its nave between the yard and the higher chancel, a low aisle to the north
  block([NAVE[0], NAVE[1] + 0.35, NAVE[2], NAVE[3]], 13.7, 15.8, [], { roof: 'gable', along: 'z', hide: 'fb', quoins: 0 });
  kit.material = 'white'; for (const [x, s] of [[NAVE[0], -1], [NAVE[2], 1]]) kit.quad(v3(x, foot, NAVE[1] - 0.02), v3(x, foot, NAVE[1] + 0.36), v3(x, YARD_TOP + 10.25, NAVE[1] + 0.36), v3(x, YARD_TOP + 10.25, NAVE[1] - 0.02), v3(s, 0, 0));
  block(CHANCEL, 16.1, 18.1, [], { along: 'z', quoins: 0, faces: { b: [], l: T ? [] : [{ ...window(H(13.6), 1.5, 0.6), only: (i, n) => i === n >> 1 }] } });
  const north = facade(kit, AISLE[0], (AISLE[1] + AISLE[3]) / 2, -1, 0), ah = (AISLE[3] - AISLE[1]) / 2;
  front(north, -ah, ah, foot, H(10.6), [TALL], SKIN, detail, { step: 4, cellar: false });
  kit.material = 'white'; for (const [z, s] of [[-49.54, -1], [AISLE[3], 1]]) { const d = s < 0 ? 0.55 : 0; kit.fan([v3(AISLE[0], foot, z), v3(AISLE[2], foot, z), v3(AISLE[2], H(13.2) - d, z), v3(AISLE[0], H(10.6), z)], v3(0, 0, s)); }
  kit.material = 'tile'; slope(kit, [AISLE[0] - e, 10.45, AISLE[1]], [AISLE[0] - e, 10.45, AISLE[3]], [AISLE[2], 13.2, AISLE[3]], [AISLE[2], 12.65, AISLE[1]]);
  kit.quad(v3(-7.4, H(12.45), -49.9), v3(-4.65, H(11.35), -49.9), v3(-4.65, H(11.9), z0), v3(-7.4, H(13), z0), UP);
  kit.material = 'white'; kit.fan([v3(-7.4, foot, -49.54), v3(-4.65, foot, -49.54), v3(-4.65, H(11.38), -49.54), v3(-7.4, H(12.5), -49.54)], v3(0, 0, -1));
  kit.material = 'white'; kit.fan([v3(-4.65, foot, -49.95), v3(-4.65, foot, z0), v3(-4.65, H(11.9), z0), v3(-4.65, H(11.35), -49.95)], v3(1, 0, 0));
  if (!T) block([-24.5, -33, -16.1, -26.8], 10, 10.6, [TALL], { hide: 'fr', quoins: 0 });
  church(kit, ground, detail);

  // the chaplain's house of two floors beside the yard
  block(CHAPLAIN, 11, 12.1, T ? [] : [window(H(4.8), 1.7, 0.5), window(H(8), 1.6, 0.5)], { step: 3.4, quoins: 0.5, faces: { f: [] } });
  // the yard and the stairs up to it
  const [yx0, yz0, yx1, yz1] = YARD;
  kit.material = 'stone';
  for (const [f, a, b] of [[facade(kit, 0, yz0, 0, -1), -yx1, -yx0], [facade(kit, yx1, 0, 1, 0), -yz1, -yz0], [facade(kit, yx0, 0, -1, 0), yz0, yz1]] as const) f.panel(a, b, foot, YARD_TOP, 0);
  kit.material = 'paving'; kit.quad(v3(yx0, YARD_TOP, yz0), v3(yx1, YARD_TOP, yz0), v3(yx1, YARD_TOP, yz1), v3(yx0, YARD_TOP, yz1), UP);
  kit.material = 'stone';
  const { x0: sx0, x1: sx1, wide, turn, land, level } = STAIRS, low = -0.35, run = (l: number, r: number, from: number, to: number, y0: number, y1: number, count: number) => {
    const f = facade(kit, 0, from, 0, -1), n = detail ? Math.ceil(count / 3) : count, step = (from - to) / n, d = from - to;
    // (from afar: a slope)
    if (detail === 2) { kit.quad(f.at(-r, y1, 0), f.at(-l, y1, 0), f.at(-l, y0, d), f.at(-r, y0, d), UP); if (y0 < level) f.panel(-r, -l, foot, y0, d); for (const [u, s] of [[-r, -1], [-l, 1]]) kit.quad(f.at(u, foot, 0), f.at(u, y1, 0), f.at(u, y0, d), f.at(u, foot, d), f.at(s, 0, 0).sub(f.at(0, 0, 0))); return; }
    for (let i = 0; i < n; i++) { const y = y1 - (y1 - y0) * (i + 1) / (n + 1); f.block(-r, -l, foot, y, i * step, (i + 1) * step); }
  };
  run(sx0, sx1, yz0, turn, level, YARD_TOP, 6); run(wide, sx1, land, STAIRS.z0, low, level, 14);
  { const f = facade(kit, 0, turn, 0, -1); f.block(-sx1, -wide, foot, level, 0, turn - land); }

  if (sisters) {
    const [low, high] = later ? [14.15, 17] : [12.7 - DROP, 14.7]; // (before: one line of eaves round the south corner, alta-303)
    block(SOUTH, low, high, WALL, { step: 3.1, hide: 'f', faces: T ? { b: [], l: [] } : later ? { b: raised, l: raised } : { l: raised } });
    if (later) { block([35.6, -27.4, 44.9, -26.7], low, low, [], { roof: 'none', quoins: 0 }); }
    block(SISTERS_BLOCK, 11, 13.1, T ? [] : [window(H(3), 2.1, 0.55), window(H(7.4), 2.2, 0.55)], { along: 'z', hide: 'f', step: 3.2 });
  }
  if (hospital) {
    const two = [window(H(2.7), 2.1, 0.55, { bars: [2, 4] }), window(H(7.4), 2.3, 0.55, { bars: [2, 4] })];
    turned(kit, RANGE_AT, ground, (own, land) => wing(own, { ...base, box: RANGE, eaves: H(10.95), rise: 3.05, rows: T ? two.slice(1) : two, faces: T ? { l: [], r: [] } : { r: [window(YARD_TOP + 0.9, 1.5, 0.5, { bars: [2, 3] }), two[1]] }, bands: [[H(6.2), 0.2, 0.08]] }, land, detail));
    if (!T) block([12.2, -60, 19.9, -52.4], 13.2, 13.9, [window(H(3), 1.6, 0.5), window(H(6.6), 1.6, 0.5), window(H(10.2), 1.6, 0.5)], { hide: 'b', quoins: 0 });
    // the courts between the wings lie a metre higher than the garden
    if (!T) { kit.material = 'paving'; const y = H(2); kit.quad(v3(3, y, -55), v3(34.4, y, -58.5), v3(34.4, y, -27), v3(3, y, -27), UP); }
  }
  if (later) {
    if (!T) block([36.8, -60, 44.4, -52.1], 10.3, 10.8, [window(H(3), 2, 0.55), window(H(7), 2, 0.55)], { hide: 'fb', quoins: 0 });
    tower(kit, ground, detail);
    // the rooms put up in the north yard
    if (!T) block([-27.4, -49.6, -21.9, -33.2], 8.2, 8.6, [window(H(4.8), 1.6, 0.6)], { hide: 'r', quoins: 0 });
    turned(kit, { x: -47, z: -46.2, nx: 0.42, nz: 0.9075 }, ground, (own, land) => wing(own, { ...base, box: [-16, -7, 16, 0], eaves: H(7.4), rise: 0.35, rows: T ? [] : [window(H(4.7), 1.7, 0.6)], quoins: 0 }, land, detail));
  }
};

/** Its walls for who walks: the house, the later wings, the tower. */
export const outlines = (year: number): (readonly [number, number])[][] => {
  const box = ([a, b, c, d]: Box): [number, number][] => [[a, b], [c, b], [c, d], [a, d]], { x, z, nx, nz } = RANGE_AT;
  const range = box(RANGE).map(([u, v]): [number, number] => [x + u * nz + v * nx, z - u * nx + v * nz]);
  return [box(WEST), box(VERANDA), box([AISLE[0], -50, CLOISTER[2], -26.8]), box(CHAPLAIN),
    ...(year >= SISTERS ? [box(SOUTH), box(SISTERS_BLOCK)] : []), ...(year >= HOSPITAL ? [range, box([12.2, -60, 19.9, -52.4])] : []),
    ...(year >= LATER ? [box([36.8, -60, 44.4, -52.1]), box([TOWER.x - TOWER.half, TOWER.z - TOWER.half, TOWER.x + TOWER.half, TOWER.z + TOWER.half]), box([-27.4, -49.6, -21.8, -33.2])] : [])];
};
/** How high one stands on the yard and its stairs, over the floor. */
export const YARD_RING: Box = [STAIRS.wide, STAIRS.z0, YARD[2], YARD[3]];
export const yardAt = (x: number, z: number) => {
  const { x0, x1, z0, z1, turn, land, wide, level } = STAIRS, mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));
  if (z >= YARD[1]) return YARD_TOP;
  if (z >= turn) return x > x0 && x < x1 ? mix(level, YARD_TOP, (z - turn) / (z1 - turn)) : x < x0 && x > wide ? level : -2;
  return x > wide && x < x1 ? z >= land ? level : mix(-0.35, level, (z - z0) / (land - z0)) : -2;
};
