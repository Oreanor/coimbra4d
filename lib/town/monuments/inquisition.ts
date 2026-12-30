import * as THREE from 'three';
import { frameOf, type Builder } from '../build.ts';
import { flat, leanTo, tiled, type Box, type Hole } from './medievalParts.ts';
import { boxFaces, facade, turned, UP, DOWN, v3, type Detail, type Facade, type V3 } from './medievalKit.ts';
import { balcony, fan, front, MeshKit, paved, rail, walling, type Ground, type Row, type Skin } from './modernParts.ts';

/**
 * The colleges of São Miguel and Todos-os-Santos, the first Colégio das Artes (1548), from 1566 the Inquisition.
 * Before 1826: the four plans of Mateus do Couto, 1634, laid on today's outlines at 0.313 m to a pixel, and J. C. Magne's view of 1796.
 * After it: the west wing and the court by its measured fronts and photographs (Martins 2019, figs 8-35), the corner by today's outline.
 * Table of sizes: sites/coimbra-timeline/dossiers/inquisition-brief.md
 *
 * All is measured in the frame of the row `inquisition-north`: x along Rua da Sofia to the south-east, z out to the street.
 * Heights are over the inner court (COURT) or, for what stands on the street, over the street (STREET), both over the sea. The court lies at 29 m:
 * so on the laser survey of 2024; the garden and the outer court then stand to it as on the measured fronts, and the upper cells to the street's roofs as on the plan of 1634.
 */
export const HOME = { at: [-328.8, -342] as [number, number], turn: 236.1 }, COURT = 29, STREET = 20.7, SOLD = 1826;
const WHITE = 'white', STONE = 'stoneOld', TILE = 'tileOld', DARK = 'dark', skin: Skin = { wall: WHITE, trim: STONE, roof: TILE };

/** Hands on what it is given, moved by a matrix. */
class Turned extends MeshKit {
  readonly to: MeshKit; readonly m: THREE.Matrix4;
  constructor(to: MeshKit, m: THREE.Matrix4) { super(); this.to = to; this.m = m; }
  override tri(a: V3, b: V3, c: V3, out?: V3) { this.to.material = this.material; const p = (v: V3) => v.clone().applyMatrix4(this.m); this.to.tri(p(a), p(b), p(c), out?.clone().transformDirection(this.m)); }
}
/** A frame inside another: its zero at x, z, its front looking to nx, nz. */
function inside(kit: MeshKit, ground: Ground, x: number, z: number, nx: number, nz: number, up = 0): [MeshKit, Ground] {
  return [new Turned(kit, new THREE.Matrix4().makeBasis(v3(nz, 0, -nx), UP, v3(nx, 0, nz)).setPosition(x, up, z)), (u, v) => ground(x + nz * u + nx * v, z - nx * u + nz * v) - up];
}

/** An opening: its middle, half its width, from y0 to y1. */
type Hole4 = { u: number; w: number; y0: number; y1: number; back?: string; frame?: number; bars?: readonly [number, number]; head?: boolean; rail?: number; big?: boolean };
const hole = (u: number, w: number, y0: number, y1: number, o: Partial<Hole4> = {}): Hole4 => ({ u, w, y0, y1, ...o });
/** A wall with openings anywhere in it: cut and framed near by, laid on it from farther off. */
function holed(f: Facade, u0: number, u1: number, y0: number, y1: number, list: readonly Hole4[], detail: Detail, wall = WHITE) {
  const { kit, panel, at } = f, deep = 0.22; kit.material = wall;
  if (detail > 0) {
    panel(u0, u1, y0, y1, 0);
    for (const h of list) if (detail === 1 || h.big) { const g = h.frame ?? 0.16; if (detail === 1 && g) { kit.material = STONE; panel(h.u - h.w - g, h.u + h.w + g, h.y0 - g, h.y1 + g, 0.06); } kit.material = h.back ?? 'glass'; panel(h.u - h.w, h.u + h.w, h.y0, h.y1, 0.12); }
    return;
  }
  const cuts = [...new Set([u0, u1, ...list.flatMap((h) => [h.u - h.w, h.u + h.w])])].filter((u) => u >= u0 && u <= u1).sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]], m = (a + b) / 2; let y = y0;
    for (const h of list.filter((q) => q.u - q.w < m && q.u + q.w > m).sort((p, q) => p.y0 - q.y0)) { if (h.y0 > y) panel(a, b, y, h.y0, 0); y = h.y1; }
    if (y1 > y) panel(a, b, y, y1, 0);
  }
  const side = at(1, 0, 0).sub(at(0, 0, 0));
  for (const h of list) {
    const [a, b] = [h.u - h.w, h.u + h.w], g = h.frame ?? 0.16, [across, up] = h.back ? [0, 0] : h.bars ?? [2, 3];
    kit.material = STONE;
    kit.quad(at(a, h.y0, 0), at(a, h.y1, 0), at(a, h.y1, -deep), at(a, h.y0, -deep), side); kit.quad(at(b, h.y0, 0), at(b, h.y1, 0), at(b, h.y1, -deep), at(b, h.y0, -deep), side.clone().negate());
    kit.quad(at(a, h.y0, 0), at(b, h.y0, 0), at(b, h.y0, -deep), at(a, h.y0, -deep), UP); kit.quad(at(a, h.y1, 0), at(b, h.y1, 0), at(b, h.y1, -deep), at(a, h.y1, -deep), DOWN);
    if (g) { panel(a - g, a, h.y0, h.y1, 0.04); panel(b, b + g, h.y0, h.y1, 0.04); panel(a - g, b + g, h.y1, h.y1 + g, 0.04); panel(a - g, b + g, h.y0 - g, h.y0, 0.04); }
    if (h.head) f.block(a - g - 0.12, b + g + 0.12, h.y1 + g, h.y1 + g + 0.2, 0, 0.26);
    kit.material = h.back ?? 'glass'; panel(a, b, h.y0, h.y1, -deep);
    kit.material = 'timberDark';
    for (let i = 1; i < across; i++) { const u = a + (b - a) * i / across; panel(u - 0.025, u + 0.025, h.y0, h.y1, -deep + 0.03); }
    for (let i = 1; i < up; i++) { const y = h.y0 + (h.y1 - h.y0) * i / up; panel(a, b, y - 0.025, y + 0.025, -deep + 0.05); }
    if (h.rail) balcony(f, h.u, h.w + Math.min(0.35, h.rail), h.y0, STONE, h.rail, 1);
  }
}
/** A row of arches in a wall and the walk behind it, `deep` metres to its back; its ceiling is the next floor. */
function arches(f: Facade, u0: number, u1: number, y0: number, y1: number, us: readonly (readonly [number, number])[], spring: number, detail: Detail, foot = y0, leave: readonly number[] = []) {
  const { kit } = f, holes: Hole[] = us.map(([u, half]) => ({ u, half, y0, spring: y0 + spring, rise: half }));
  kit.material = WHITE;
  if (foot < y0) f.panel(u0, u1, foot, y0, 0);
  if (detail > 0) { f.panel(u0, u1, y0, y1, 0); for (const [i, h] of holes.entries()) if (detail === 1 || i % 3 === 1) { if (detail === 1) { kit.material = STONE; f.fill({ ...h, half: h.half + 0.2, rise: h.rise + 0.2 }, 0.05, 4); } kit.material = DARK; f.fill(h, 0.1, detail === 1 ? 4 : 2); } return; }
  f.wall(u0, u1, y0, y1, holes, 8, { depth: 0.5, reveal: STONE });
  kit.material = STONE;
  for (const [i, h] of holes.entries()) { if (leave.includes(i)) continue; f.surround(h, 0.2, 0.06, 8); for (const s of [-1, 1]) { const u = h.u + s * h.half; f.block(Math.min(u - s * 0.07, u + s * 0.27), Math.max(u - s * 0.07, u + s * 0.27), h.spring - 0.2, h.spring + 0.02, -0.5, 0.13); } }
}
/** Where a lower roof runs into the slope of a higher one: its two last triangles, from `z` to `z1` under the ridge. */
function valley(kit: MeshKit, x0: number, x1: number, y0: number, y1: number, z: number, z1: number) { const m = (x0 + x1) / 2; kit.material = TILE; for (const x of [x0, x1]) kit.tri(v3(x, y0, z), v3(m, y1, z), v3(m, y1, z1), UP); }
/** The lowest ground along a wall, a metre down. */
const foot = (ground: Ground, ...p: readonly (readonly [number, number])[]) => Math.min(0, ...p.map(([x, z]) => ground(x, z))) - 1;
/** Plain walls round a box, `sides` of f r b l. */
function walls(kit: MeshKit, ground: Ground, b: Box, top: number, sides: string, detail: Detail, holes: Partial<Record<string, readonly Hole4[]>> = {}) {
  const low = foot(ground, [b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]);
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) if (sides.includes('frbl'[i])) holed(f, -half, half, low, top, holes['frbl'[i]] ?? [], detail);
}

// ---- the west wing: one house in all years --------------------------------------------------------------------------------------------------
/** Pixels of the measured front (Martins 2019, fig. 33) to z: 19.26 px a metre, which brings its length to that of today's outline. */
const Z = (px: number) => -0.3 - (px - 65) / 19.26;
export const WING_ARCHES = [89, 160, 213, 278, 330, 397, 449, 517, 568, 638].map(Z), WING_WINDOWS = [130, 188, 246, 304, 364, 424, 486, 545, 592, 638].map(Z);
const LOW: Box = [-12.9, -34.3, 7.1, 0], EAVES = 7.4, RIDGE = 10.4, TALL: Box = [-11, -82.3, 4.5, -34.3], TERRACE = 5.8;
/** Under one ridge the eaves of its southern part are 1.5 m higher, on both measured fronts. */
export const STEP = -54.6, SOUTH_EAVES = 14.7, NORTH_EAVES = 13.2;
const TALL_RIDGE = 17.45, LANDING = 3.6;
/** A court face that looks to +x or −x: the place along it of a z. */
const along = (f: Facade, z: number) => { const o = f.at(0, 0, 0), e = f.at(1, 0, 0); return (z - o.z) / (e.z - o.z); };

function wing(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const old = year < SOLD;
  // the low part: the gallery to the court with a row of windows over it
  const E = facade(kit, 7.1, -17.15, 1, 0), u = (z: number) => along(E, z);
  arches(E, u(0), u(-31.6), 0, 4.3, WING_ARCHES.map((z) => [u(z), 1.25] as const), 2.45, detail, -1);
  holed(E, u(0), u(-31.6), 4.3, EAVES, WING_WINDOWS.map((z, i) => hole(u(z), 0.62, 4.8, 6.4, { bars: [2, 2], big: i % 3 === 1 })), detail);
  if (detail === 0) {
    kit.material = WHITE; const back = facade(kit, 3.9, -17.15, 1, 0); holed(back, along(back, 0), along(back, -34.8), -0.3, 4.2, [-6, -15.8, -25.1].map((z) => hole(along(back, z), 0.6, 0.06, 2.5, { back: 'door' })), detail);
    kit.material = 'timber'; kit.quad(v3(3.9, 4.2, 0), v3(7.1, 4.2, 0), v3(7.1, 4.2, -34.8), v3(3.9, 4.2, -34.8), DOWN);
    kit.material = WHITE; kit.quad(v3(3.9, -0.3, -0.03), v3(7.1, -0.3, -0.03), v3(7.1, 4.2, -0.03), v3(3.9, 4.2, -0.03), v3(0, 0, -1)); // (the walk's south end)
    kit.material = STONE; flat(kit, [3.9, -34.8, 7.1, 0], 0.03);
  }
  // to the garden: rooms whose openings are only known from the plan, and before 1826 cells with small lights (their size a guess)
  walls(kit, ground, LOW, EAVES, 'fl', detail, { l: old ? Array.from({ length: 7 }, (_, i) => [1.6, 5.4].map((y) => hole(-14 + i * 4.4, 0.25, y, y + 0.6, { back: DARK, frame: 0.12 }))).flat() : Array.from({ length: 5 }, (_, i) => hole(-12.4 + i * 6.2, 0.6, 4.8, 6.4, { bars: [2, 2], big: i === 2 })) });
  tiled(kit, LOW, EAVES, RIDGE, 'z', detail, { ends: ['open', 'gable'], wall: WHITE, tile: year > 2003 ? 'tile' : TILE });
  // the tall part, the inquisitors' houses of 1634: a terrace before it
  const windows = { bars: [2, 3] as const, ...(old ? {} : { rail: 0.15, head: true }) }, [x0, z0, x1, z1] = TALL, M = facade(kit, x1, (z0 + z1) / 2, 1, 0), m = (z: number) => along(M, z), small = { bars: [2, 2] as const }, slot = { back: DARK, frame: 0 };
  holed(M, m(z1), m(STEP), -1, SOUTH_EAVES, [
    hole(m(Z(1080)), 0.65, 6.7, 8.5), hole(m(Z(1080)), 0.65, 10.3, 12.1, { big: true }), hole(m(Z(1080)), 0.6, 13.1, 13.9, small), hole(m(Z(957)), 0.55, 13.2, 13.9, small), hole(m(Z(938)), 0.5, LANDING + 0.03, 5.7, { back: 'door' }),
    ...(detail === 0 ? [[865, 13.8], [1015, 13.8], [985, 10.1], [1025, 10.7], [1025, 8.1]].map(([px, y]) => hole(m(Z(px)), 0.25, y, y + 0.2, slot)) : [])], detail);
  holed(M, m(STEP), m(-66.2), -1, NORTH_EAVES, [1145, 1193, 1257, 1306].map(Z).flatMap((z, i) => [hole(m(z), 0.62, TERRACE + 0.05, 8.3, { ...windows, rail: undefined, big: i === 1 }), hole(m(z), 0.62, 9.6, 12, { ...windows, big: i === 1 })]), detail);
  if (detail < 2) { // stone piers and courses round these four windows (measured front, photograph)
    kit.material = STONE; for (const z of [STEP - 0.36, Z(1222), -65.88]) M.block(m(z) - 0.28, m(z) + 0.28, TERRACE, NORTH_EAVES - 0.45, 0, 0.1);
    M.block(m(STEP) + 0.02, m(-66.2), 8.92, 9.18, 0, 0.14); M.block(m(STEP) + 0.02, m(-66.2), NORTH_EAVES - 0.45, NORTH_EAVES - 0.2, 0, 0.2);
  }
  walls(kit, ground, [x0, STEP, x1, z1], SOUTH_EAVES, 'f', detail, { f: [hole(4.6, 0.42, 12.4, 13.6), hole(-0.4, 0.25, 12.8, 13.4, { back: DARK, frame: 0.1 })] }); walls(kit, ground, [x0, z0, x1, STEP], NORTH_EAVES, 'b', detail);
  tiled(kit, [x0, STEP, x1, z1], SOUTH_EAVES, TALL_RIDGE, 'z', detail, { ends: ['gable', 'gable'], tile: TILE }); tiled(kit, [x0, z0, x1, STEP], NORTH_EAVES, TALL_RIDGE - 0.05, 'z', detail, { ends: ['hip', 'open'], tile: TILE });
  kit.material = WHITE; facade(kit, (x0 + x1) / 2, STEP, 0, -1).panel(-(x1 - x0) / 2, (x1 - x0) / 2, NORTH_EAVES - 0.4, SOUTH_EAVES, 0);
  if (detail < 2) { const a = facade(kit, (x0 + x1) / 2, z1, 0, 1); kit.material = STONE; a.panel(0.45, 1.45, 15.1, 16.3, 0.04); kit.material = 'glass'; a.panel(0.6, 1.3, 15.25, 16.15, 0.08); } // (the attic's window: photographs)
  // its back to the garden of São Bernardo, where the land lies higher (Martins 2019, fig. 34)
  const W = facade(kit, x0, (z0 + z1) / 2, -1, 0), w = (px: number) => along(W, -82.3 + (px - 120) / 18.86), back = Math.max(-1, Math.min(...[-80, -60, -40].map((z) => ground(-11.5, z))) - 1);
  holed(W, along(W, z0), along(W, STEP), back, NORTH_EAVES, [
    ...[240, 325, 407, 473, 573].flatMap((px, i) => [hole(w(px), 0.7, 10.1, 12.1, { big: i === 2 }), hole(w(px), 0.7, 7.2, 9.1, { big: i === 2 })]),
    ...[243, 353, 463, 570].map((px) => hole(w(px), 0.9, 4.9, 6.2))], detail);
  holed(W, along(W, STEP), along(W, z1), back, SOUTH_EAVES, [
    ...[660, 726, 793, 857].map((px) => hole(w(px), 0.45, 13.4, 14.2, small)),
    hole(w(660), 0.65, 10.8, 12.3), hole(w(723), 0.65, 10.8, 12.2), hole(w(792), 0.55, 10.8, 12.1), hole(w(660), 0.65, 8.7, 10), hole(w(757), 0.65, 8.6, 9.9), hole(w(723), 0.55, 7, 8.7), hole(w(793), 0.55, 7, 8.7)], detail);
  // the terrace: steps up the wall of the north range to a landing with a door, then up beside the house (measured front, photograph)
  const yard = 0.9, from = detail < 2 ? -51.2 : -47, side = -44.72, front0 = facade(kit, 9.5, -56.6, 1, 0), t = (z: number) => along(front0, z), low = foot(ground, [9.6, -47], [9.6, -66]);
  holed(front0, t(from), t(-66.2), low, TERRACE, old ? [] : [[1080, 1.4, 4.4], [1145, 1.15, 3.9], [1202, 1.15, 3.9], [1289, 1.55, 4.4]].map(([px, half, top]) => hole(t(Z(px)), half, yard, top, { back: 'doorGreen', big: px === 1145 })), detail);
  kit.material = STONE; flat(kit, [4.5, -66.2, 9.5, from], TERRACE);
  if (old) { kit.material = WHITE; front0.block(t(from), t(-66.2), TERRACE, TERRACE + 0.95, -0.3, 0); kit.quad(front0.at(t(from), TERRACE, -0.3), front0.at(t(-66.2), TERRACE, -0.3), front0.at(t(-66.2), TERRACE + 0.95, -0.3), front0.at(t(from), TERRACE + 0.95, -0.3), v3(-1, 0, 0)); }
  else rail(front0, t(from), t(-66.2), TERRACE, 1, -0.2, STONE, detail);
  if (detail === 2) walls(kit, ground, [4.5, -66.2, 9.5, from], TERRACE, 'f', detail);
  else {
    /** One flight: from `a` up to `b`, `n` steps, across from c to d; along x or along z. */
    const flight = (way: 'x' | 'z', a: number, b: number, y0: number, y1: number, c: number, d: number, n: number) => {
      const p = (l: number, o: number, y: number) => way === 'x' ? v3(l, y, o) : v3(o, y, l), out = p(Math.sign(a - b), 0, 0); kit.material = STONE;
      if (detail === 1) { kit.quad(p(a, c, y0), p(a, d, y0), p(b, d, y1), p(b, c, y1), UP); return; }
      for (let i = 0; i < n; i++) { const l = a + (b - a) * i / n, l1 = a + (b - a) * (i + 1) / n, y = y0 + (y1 - y0) * i / n, h = y0 + (y1 - y0) * (i + 1) / n; kit.quad(p(l, c, i ? y : y0 - 1.5), p(l, d, i ? y : y0 - 1.5), p(l, d, h), p(l, c, h), out); kit.quad(p(l, c, h), p(l, d, h), p(l1, d, h), p(l1, c, h), UP); }
    };
    flight('x', 14.3, 9.2, 0.7, LANDING, -47, side, 17); flight('z', -47, from, LANDING, TERRACE, 4.5, 9.2, 13); flat(kit, [4.5, -47, 9.2, side], LANDING);
    kit.material = WHITE; kit.quad(v3(14.3, low, -47), v3(9.5, low, -47), v3(9.5, 3.45, -47), v3(14.3, 0.7, -47), v3(0, 0, -1));
    // the wall beside the upper flight, rising with it
    for (const [x, y, s] of [[9.5, low, 1], [9.2, LANDING, -1]] as const) kit.quad(v3(x, y, -47), v3(x, y, from), v3(x, 6.7, from), v3(x, 5.2, -47), v3(s, 0, 0));
    kit.quad(v3(9.2, low, -47), v3(9.5, low, -47), v3(9.5, 5.2, -47), v3(9.2, 5.2, -47), v3(0, 0, 1)); kit.quad(v3(9.2, TERRACE, from), v3(9.5, TERRACE, from), v3(9.5, 6.7, from), v3(9.2, 6.7, from), v3(0, 0, -1));
    kit.material = STONE; kit.quad(v3(9.2, 5.2, -47), v3(9.5, 5.2, -47), v3(9.5, 6.7, from), v3(9.2, 6.7, from), UP);
    // the outer court before its doors, down to the land
    const y = Math.min(yard - 0.02, Math.max(0, ground(14, -56))); kit.material = year > 2003 ? 'setts' : 'paving'; kit.quad(v3(9.5, yard - 0.02, -66.2), v3(9.5, yard - 0.02, -47), v3(14, y, -47), v3(14, y, -66.2), UP); kit.quad(v3(14, low, -66.2), v3(14, low, -47), v3(14, y, -47), v3(14, y, -66.2), v3(1, 0, 0));
  }
  // a tall chimney on the low part (measured front and photographs of the 1990s and 2000s)
  if (!old && detail < 2) { const b: Box = [2.2, -29.4, 3.2, -28.6]; kit.material = WHITE; for (const { f, half } of boxFaces(kit, ...b)) f.panel(-half, half, 8, 11.8, 0); flat(kit, b, 11.8); }
}
/** The gabled wing at the north end of the inquisitors' houses, with a front of its own to the outer court, and a low house behind it. */
function gabled(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const old = year < SOLD, windows = { bars: [2, 3] as const, ...(old ? {} : { rail: 0.4, head: true }) };
  const g: Box = [1.8, -79.7, 15.5, -66.2], G = facade(kit, 15.5, -72.95, 1, 0), q = (px: number) => along(G, Z(px)), low = foot(ground, [15.6, -66], [15.6, -80]);
  holed(G, -6.75, 6.75, low, 14.4, [
    ...[1380, 1533].map((px) => hole(q(px), 0.75, 10.1, 12.1, { ...windows, rail: undefined })), hole(q(1455), 0.6, 9, 12, { ...windows, big: true }), hole(q(1380), 0.6, TERRACE, 8.3), hole(q(1533), 0.75, 6.4, 8.4), hole(q(1470), 0.35, 6.9, 8, { bars: [2, 2] }),
    ...[1368, 1525].map((px) => hole(q(px), 0.5, 1.35, 3.9, { back: 'door' }))], detail);
  if (detail < 2) { kit.material = STONE; G.block(-6.75, 6.75, TERRACE - 0.45, TERRACE - 0.2, 0, 0.1); G.panel(q(1455) - 0.7, q(1455) + 0.7, 14.75, 16.05, 0.04); kit.material = 'glass'; G.panel(q(1455) - 0.52, q(1455) + 0.52, 14.9, 15.9, 0.08); }
  // (the windows of its side to the terrace: a photograph)
  walls(kit, ground, g, 14.4, 'fb', detail, { f: [...[3.2, 6.7, 10.3].map((y) => hole(4.05, 0.5, y, y + 1.8)), hole(-1.75, 0.35, 10.4, 12)] });
  tiled(kit, [-3.25, -79.7, 15.5, -66.2], 14.4, TALL_RIDGE, 'x', detail, { ends: ['open', 'gable'], tile: TILE });
  walls(kit, ground, [4.5, -83.6, 17, -79.7], 8.4, 'frbl', detail); leanTo(kit, [4.5, -83.6, 17, -79.7], 'b', 8.4, 9.6, detail, { tile: TILE });
}

// ---- the inner court -----------------------------------------------------------------------------------------------------------------------
export const NORTH_ARCHES = [8.4, 11, 13.6, 16.2], PASSAGE = 19.55, WIDE = 1.4, BALCONIES = [11.2, 14, 16.85, 19.65, 22.5];
/** The east range: its bays from the north, which two of them are doors (photographs SIPA 00555508 and next to it). */
export const EAST_BAYS = 13, EAST_DOORS = [7, 8];
function court(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const old = year < SOLD, N: Box = [7.1, -44.7, 30.9, -31.6], S = facade(kit, 16.3, -31.6, 0, 1), u = (x: number) => x - 16.3, back = -34.8;
  // the north range: four arches, the wide one of the passage to the outer court, balconies above, the fourth over the passage (places along it off two photographs)
  const w = WIDE, mouth = Math.min(1.2, Math.max(0.04, ground(PASSAGE, -46))); // (the outer court lies higher, the passage climbs to it)
  arches(S, u(7.1), u(22.6), 0, 4.2, [...NORTH_ARCHES.map((x) => [u(x), 1.08] as const), [u(PASSAGE), w]], 2.4, detail, -1);
  holed(S, u(22.6), u(25.5), -1, 4.2, old ? [] : [hole(u(24.2), 0.42, 1.4, 3.2)], detail);
  holed(S, u(7.1), u(25.5), 4.2, 7.2, [hole(u(8.3), 0.55, 4.9, 6.5, { bars: [2, 2] }), ...BALCONIES.map((x, i) => hole(u(x), 0.58, 4.4, 6.6, { rail: old ? undefined : 0.3, big: i % 2 === 0 })), hole(u(24.5), 0.45, 5, 6.5, { bars: [2, 2] })], detail);
  if (detail === 0) {
    const B = facade(kit, 14.7, back, 0, 1); kit.material = WHITE; B.wall(-10.8, 10.8, -0.3, 4.1, [{ u: PASSAGE - 14.7, half: w, y0: 0, spring: 2.4, rise: w }], 8, { depth: 0.4, reveal: STONE });
    kit.material = 'timber'; kit.quad(v3(7.1, 4.1, back), v3(25.5, 4.1, back), v3(25.5, 4.1, -31.6), v3(7.1, 4.1, -31.6), DOWN);
    kit.material = STONE; flat(kit, [7.1, back, 25.5, -31.6], 0.03);
    for (const s of [-1, 1]) { const x = PASSAGE + s * w; kit.material = WHITE; kit.quad(v3(x, -0.3, back - 0.4), v3(x, -0.3, -44.3), v3(x, 3.9, -44.3), v3(x, 3.9, back - 0.4), v3(-s, 0, 0)); }
    kit.quad(v3(PASSAGE - w, 3.9, back - 0.4), v3(PASSAGE + w, 3.9, back - 0.4), v3(PASSAGE + w, 3.9, -44.3), v3(PASSAGE - w, 3.9, -44.3), DOWN);
    kit.material = STONE; kit.quad(v3(PASSAGE - w, 0.04, back), v3(PASSAGE + w, 0.04, back), v3(PASSAGE + w, mouth, -44.7), v3(PASSAGE - w, mouth, -44.7), UP);
    kit.material = WHITE; kit.quad(v3(25.48, -0.3, back), v3(25.48, -0.3, -31.6), v3(25.48, 4.1, -31.6), v3(25.48, 4.1, back), v3(-1, 0, 0));
    if (year > 2003) { kit.material = WHITE; for (const [a, b] of [[7.1, 7.65], ...NORTH_ARCHES.map((x) => [x - 1.08, x + 1.08])].slice(1)) S.block(u(a), u(b), 0, 0.85, -0.45, -0.05); } // (closed up to the knee on photographs since 2003)
  }
  const outer = facade(kit, 19, -44.7, 0, -1), low = foot(ground, [7.1, -45], [19, -45], [30.9, -45]);
  // (its outer side reaches to the tall house; windows on the upper floor by a photograph that shows two of them: their number and places are a guess)
  const gate: Hole = { u: 19 - PASSAGE, half: w, y0: mouth, spring: 2.4, rise: w }; kit.material = WHITE;
  if (detail === 0) { outer.wall(-11.9, 14.5, low, 4.2, [gate], 8, { depth: 0.4, reveal: STONE }); kit.material = STONE; outer.surround(gate, 0.28, 0.06, 8); }
  else { outer.panel(-11.9, 14.5, low, 4.2, 0); kit.material = DARK; outer.fill(gate, 0.08, 3); }
  holed(outer, -11.9, 14.5, 4.2, 7.2, [12, 15.2, 18.4, 21.6, 24.8].map((x, i) => hole(19 - x, 0.5, 4.9, 6.4, { bars: [2, 2], big: i % 3 === 1 })), detail);
  walls(kit, ground, N, 7.2, 'r', detail);
  tiled(kit, [4.55, -44.7, 30.9, -31.6], 7.2, 10.2, 'x', detail, { ends: ['gable', 'gable'], tile: TILE });
  // the east range: two rows of windows with low arched heads and two doors side by side up a flight of steps; what it had before 1826 is not known
  const R: Box = [25.5, -31.6, 30.9, 0], F = facade(kit, 25.5, -15.8, -1, 0), rows: Row[] = old ? [{ y: 5, t: 5.8, w: 0.3, frame: 0.12, back: DARK, minor: true, deep: true }] : [
    { y: 2.05, t: 3.3, w: 0.5, rise: 0.15, frame: 0.16, bars: [2, 3], only: (i) => !EAST_DOORS.includes(i) }, { y: 5, t: 6.2, w: 0.5, rise: 0.15, frame: 0.16, bars: [2, 3], deep: true }];
  front(F, -15.8, 15.8, foot(ground, [25, 0], [25, -31]), 7.2, rows, skin, detail, { n: EAST_BAYS, cellar: false });
  if (!old && detail < 2) { const [a, b] = EAST_DOORS.map((i) => -15.8 + (i + 0.5) * 31.6 / EAST_BAYS); for (const [k, d, m] of [[0.18, 0.05, STONE], [0, 0.08, 'glass']] as const) { kit.material = m; for (const u of [a, b]) F.fill({ u, half: 0.52 + k, y0: 0.95, spring: 3.3, rise: 0.15 + k }, d, detail === 0 ? 7 : 3); } kit.material = WHITE; for (const c of [a, b]) for (const e of [-1, 1]) F.panel(c + e * 0.25 - 0.23, c + e * 0.25 + 0.23, 0.96, 2.75, 0.14); kit.material = STONE; for (let k = 0; k < 5; k++) F.block(a - 0.95, b + 0.95, -0.5, 0.93 - k * 0.186, 0, 1 + k * 0.3);
    const c: Box = [27.9, -25.6, 29, -24.5]; kit.material = WHITE; for (const { f, half } of boxFaces(kit, ...c)) f.panel(-half, half, 7.8, 11.6, 0); flat(kit, c, 11.6); } // (its chimney: the same photographs)
  walls(kit, ground, R, 7.2, old ? 'r' : 'fr', detail);
  tiled(kit, R, 7.2, 8.8, 'z', detail, { ends: ['open', old ? 'open' : 'gable'], tile: TILE }); valley(kit, 25.5, 30.9, 7.2, 8.8, -31.6, -35.1);
  // The wall on the garden side stands behind Rua da Sofia plot 7208.
  // CMC 2021/24, DGT LO-174361, dossiers/today/rua-da-sofia/courts-2026.md.
  const end = year === 2026 ? -3.95 : -.4;
  paved(kit, [7.1, -31.6, 25.5, year === 2026 ? end : 0], ground, year > 2003 ? 'setts' : 'paving', detail, { level: true, over: 0.02 });
  if (old) {
    // one row of cells in the middle of the court, made when the Inquisition came; on the plans of 1634, its foundations dug up; two floors by the count of cells of 1826
    const c: Box = [15.4, -28.2, 19.9, -3], C = facade(kit, 21.6, -15.6, 1, 0), I = facade(kit, 15.4, -15.6, -1, 0), pitch = 25.2 / 9;
    front(I, -12.6, 12.6, -1, 6.4, [{ y: 1.9, t: 2.5, w: 0.25, frame: 0.12, back: DARK, minor: true }, { y: 5.1, t: 5.7, w: 0.25, frame: 0.12, back: DARK, minor: true, deep: true }], skin, detail, { n: 9, cellar: false });
    arches(C, -12.6, 12.6, 0, 6.4, Array.from({ length: 9 }, (_, i) => [-12.6 + (i + 0.5) * pitch, 0.95] as const), 2, detail, -1);
    if (detail === 0) { const D = facade(kit, 19.9, -15.6, 1, 0); holed(D, -12.6, 12.6, -0.3, 3.4, Array.from({ length: 9 }, (_, i) => hole(-12.6 + (i + 0.5) * pitch, 0.42, 0.06, 1.95, { back: 'timberDark' })), detail); kit.material = 'timber'; kit.quad(v3(19.9, 3.4, -28.2), v3(21.6, 3.4, -28.2), v3(21.6, 3.4, -3), v3(19.9, 3.4, -3), DOWN); kit.material = WHITE; for (const [z, s] of [[-28.17, 1], [-3.03, -1]] as const) kit.quad(v3(19.9, -0.3, z), v3(21.6, -0.3, z), v3(21.6, 3.4, z), v3(19.9, 3.4, z), v3(0, 0, s)); }
    walls(kit, ground, [c[0], c[1], 21.6, c[3]], 6.4, 'fb', detail);
    tiled(kit, [c[0], c[1], 21.6, c[3]], 6.4, 8.2, 'z', detail, { ends: ['hip', 'hip'], tile: TILE });
  } else walling(kit, [7.1, end], [25.5, end], 0.35, ground, WHITE, detail, { top: year === 2026 ? 4.1 : 3.4 }); // (the white wall on the south side: photograph of about 2003; before that a guess)
}

// ---- the front on Rua da Sofia, to 1826 -----------------------------------------------------------------------------------------------------
/** Bays of the street front from the corner, 2.75 m apart; which of them have a door: the shops of the plan of 1634, and Magne's second door by the corner. */
export const BAY = 2.75, FIRST = 58.4, SHOPS = [0, 1, 3, 5, 7, 9, 11, 12, 14, 16, 17, 19, 20, 22, 27, 29], GATE = 24;
const TOP = 12, DEEP = 14.7, SIDE = 60.8, LEFT = -24.6;
/** The three storeys on the street between two bays (`a` to the right of `b`), one strip of shops deep. */
function street(kit: MeshKit, ground: Ground, a: number, b: number, detail: Detail) {
  const x1 = FIRST - (a - 0.5) * BAY, x0 = FIRST - (b + 0.5) * BAY, n = b - a + 1, f = facade(kit, (x0 + x1) / 2, 20, 0, 1), half = (x1 - x0) / 2, low = foot(ground, [x0, 20.5], [x1, 20.5]);
  holed(f, -half, half, low, 3.7, Array.from({ length: n }, (_, i) => a + i).flatMap((k): Hole4[] => { const u = FIRST - k * BAY - (x0 + x1) / 2; return SHOPS.includes(k) ? [hole(u, 0.55, 0.05, 2.5, { back: 'door', frame: 0.18 })] : k === GATE ? [hole(u, 1.15, 0.06, 3.3, { back: 'timberDark', frame: 0.3 })] : k === 2 ? [hole(u, 0.42, 1.3, 2.3, { back: DARK })] : []; }), detail);
  front(f, -half, half, 3.7, TOP, [
    { y: 4.2, t: 6.4, w: 0.56, frame: 0.2, bars: [3, 4], deep: true }, { y: 8.1, t: 10.4, w: 0.56, frame: 0.2, bars: [3, 4], deep: true }], skin, detail, { n, cellar: false });
  const end = a === 0 ? SIDE : x1, start = b === 29 ? LEFT : x0;
  kit.material = WHITE; if (a === 0) f.panel(half, SIDE - (x0 + x1) / 2, low, TOP, 0); if (b === 29) f.panel(LEFT - (x0 + x1) / 2, -half, low, TOP, 0);
  if (detail < 2) { kit.material = STONE; f.block(start - (x0 + x1) / 2, end - (x0 + x1) / 2, TOP - 0.35, TOP - 0.02, 0, 0.3); }
  const last = a === 0 ? 48.5 : x1, under = a === 0 ? 51.4 : x1; // (the roof runs in under the corner's pyramid)
  kit.material = WHITE; facade(kit, (start + last) / 2, DEEP, 0, -1).panel(-(last - start) / 2, (last - start) / 2, low, TOP, 0);
  tiled(kit, [start, DEEP, under, 20], TOP, 13.5, 'x', detail, { ends: [b === 29 ? 'hip' : 'open', 'open'], tile: TILE });
  if (b === 29) { const g = facade(kit, LEFT, 17.35, -1, 0); kit.material = WHITE; g.panel(-2.65, 2.65, low, TOP, 0); }
}
/** The long part of it, and the rooms between it and the inner court. */
function sofia(kit: MeshKit, ground: Ground, detail: Detail) {
  const up = COURT - STREET, high = up + EAVES;
  street(kit, ground, 10, 29, detail);
  // the west wing runs on to the street range, a floor higher (plans of 1634)
  walls(kit, ground, [-12.9, 0, 7.1, DEEP], high, 'flr', detail); tiled(kit, [-12.9, 0.12, 7.1, DEEP], high, up + RIDGE, 'z', detail, { ends: ['open', 'hip'], tile: TILE });
  // rooms with the south walk of the court under them
  const N = facade(kit, 16.3, 0, 0, -1), n = (x: number) => 16.3 - x;
  kit.material = WHITE; N.panel(n(25.5), n(7.1), foot(ground, [8, -1], [25, -1]), up, 0);
  arches(N, n(25.5), n(7.1), up, up + 4.2, [8.75, 11.4, 14.05].map((x) => [n(x), 1.1] as const).reverse(), 2.4, detail);
  holed(N, n(25.5), n(7.1), up + 4.2, up + 6.8, [8.75, 11.4, 14.05, 24].map((x) => hole(n(x), 0.5, up + 4.8, up + 6.2, { bars: [2, 2] })), detail);
  if (detail === 0) { kit.material = WHITE; facade(kit, 11.3, 3, 0, -1).panel(-4.2, 4.2, up - 0.1, up + 4.2, 0); kit.material = 'timber'; kit.quad(v3(7.1, up + 4.1, 0), v3(15.5, up + 4.1, 0), v3(15.5, up + 4.1, 3), v3(7.1, up + 4.1, 3), DOWN); kit.material = STONE; flat(kit, [7.1, 0, 15.5, 3], up + 0.02); kit.material = WHITE; kit.quad(v3(15.5, up, 0), v3(15.5, up, 3), v3(15.5, up + 4.1, 3), v3(15.5, up + 4.1, 0), v3(-1, 0, 0)); }
  walls(kit, ground, [7.1, 0, 25.5, DEEP], up + 6.8, 'fr', detail); tiled(kit, [-1.5, 0, 25.5, DEEP], up + 6.8, up + 9.6, 'x', detail, { ends: ['open', 'hip'], tile: TILE });
  walls(kit, ground, [25.5, 0, 30.9, DEEP], up + 7.2, 'flr', detail); tiled(kit, [25.5, 0, 30.9, DEEP], up + 7.2, up + 8.8, 'z', detail, { ends: ['open', 'hip'], tile: TILE });
}
/** The little yard of São Miguel behind two bays of the front. */
const YARD = 1.8;
function miguel(kit: MeshKit, ground: Ground, detail: Detail) {
  street(kit, ground, 8, 9, detail);
  walls(kit, ground, [30.9, 9, 38.4, DEEP], 9.2, 'bl', detail, { b: [hole(1.6, 0.5, 6, 7.4, { bars: [2, 2] }), hole(-1.6, 0.5, 6, 7.4, { bars: [2, 2] }), hole(0, 0.6, YARD + 0.03, YARD + 2.3, { back: 'door' })] });
  leanTo(kit, [30.9, 9, 38.4, DEEP], 'b', 9.2, 11.4, detail, { tile: TILE });
  const n: Box = [30.9, -13, 38.4, -9], F = facade(kit, 34.65, -9, 0, 1); kit.material = WHITE; F.panel(-3.75, 3.75, foot(ground, [31, -8], [38, -8]), YARD, 0);
  arches(F, -3.75, 3.75, YARD, 8.6, [-2.4, 0, 2.4].map((u) => [u, 0.95] as const), 2.2, detail);
  if (detail === 0) { kit.material = DARK; facade(kit, 34.65, -11, 0, 1).panel(-3.75, 3.75, YARD - 0.1, 5.3, 0); kit.material = 'timber'; kit.quad(v3(30.9, 5.3, -11), v3(38.4, 5.3, -11), v3(38.4, 5.3, -9), v3(30.9, 5.3, -9), DOWN); kit.material = STONE; flat(kit, [30.9, -11, 38.4, -9], YARD); }
  walls(kit, ground, n, 8.6, 'brl', detail); tiled(kit, n, 8.6, 9.8, 'x', detail, { ends: ['gable', 'gable'], tile: TILE });
  paved(kit, [30.9, -9, 38.4, 9], ground, 'paving', detail, { level: true, over: YARD });
}

// ---- the corner -----------------------------------------------------------------------------------------------------------------------------
/** The terrace: the corner house's side, the wall behind it, the parapet to the lane with its gate. */
const FLOOR = 0.4, BACK = { x: 59.7, z: 8, nx: 0.2297, nz: 0.9733, long: 23.5 };
export const TERRACE_GATE = 9.4;
/** The corner of the Inquisition with its terrace: Magne's view of 1796; what stood behind the terrace in 1634 was a yard. */
function corner(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  street(kit, ground, 0, 7, detail);
  // the corner house: pyramid roof, the door under a niche, a second door, a balcony, a small and a latticed window
  const E = facade(kit, SIDE, 14, 1, 0), e = (s: number) => s - 6, low = foot(ground, [61, 20], [61, 9]), C: Box = [48.5, 8, SIDE, 20], sill = FLOOR + 0.7;
  holed(E, -6, 6, low, TOP, [hole(e(3.1), 0.62, 7.1, 9.9, { rail: 0.5, head: true, bars: [2, 4], big: true }), hole(e(6.5), 0.72, sill, 3.75, { back: 'door', frame: 0.3, big: true }), hole(e(6.7), 0.5, 9.2, 10.8, { bars: [3, 4] }), hole(e(10.6), 0.68, 6.6, 9.1, { back: 'slats' }), hole(e(10.5), 0.5, FLOOR + 0.55, 3.1, { back: 'door' })], detail);
  if (detail < 2) {
    kit.material = STONE; E.block(-6, 6, TOP - 0.35, TOP - 0.02, 0, 0.3); E.block(-5.98, -5.45, low, TOP - 0.35, 0, 0.07);
    E.block(e(5.35), e(7.65), 4.1, 4.5, 0, 0.4); fan(E, e(6.5), 1.15, 2.3, FLOOR, sill - 0.02, detail); for (let k = 0; k < 3; k++) E.block(e(9.7), e(11.4), FLOOR - 0.3, FLOOR + 0.52 - k * 0.17, 0, 0.7 + k * 0.32);
    // the niche with its figure between two scrolls
    const o: Hole = { u: e(6.5), half: 0.42, y0: 4.75, spring: 6.45, rise: 0.42 }; E.fill({ ...o, half: 0.75, rise: 0.75, y0: 4.5 }, 0.2, detail === 0 ? 8 : 3); for (const s of [-1, 1]) E.block(e(6.5) + Math.min(s * 0.75, s * 1.1), e(6.5) + Math.max(s * 0.75, s * 1.1), 4.5, 5.1, 0, 0.18);
    if (detail === 0) { E.surround({ ...o, half: 0.55, rise: 0.55 }, 0.2, 0.2, 8, false); kit.material = 'stoneDark'; E.fill(o, 0.22, 8); const p = E.at(e(6.5), 0, 0.3); kit.material = STONE; turned(kit, p.x, p.z, [[0.24, 4.75], [0.2, 4.95], [0.24, 5.45], [0.2, 6], [0.09, 6.1], [0.13, 6.25], [0, 6.4]], 7); }
  }
  kit.material = WHITE; facade(kit, (48.5 + SIDE) / 2, 8, 0, -1).panel(-6.15, 6.15, low, TOP, 0); facade(kit, 48.5, (8 + DEEP) / 2, -1, 0).panel(-3.35, 3.35, low, TOP, 0);
  tiled(kit, C, TOP, 15.4, 'x', detail, { ends: ['hip', 'hip'], tile: TILE, over: 0.5 });
  { const g = facade(kit, 48.5, 17.35, -1, 0); kit.material = TILE; if (detail < 2) g.panel(-2.65, 2.65, TOP - 0.1, TOP + 0.2, 0); }
  if (detail < 2) {
    // chimneys and two dormers on the roof, as Magne has them; how far down the street they went is not to be seen there
    for (const x of [46.2, 43.4, 40.6]) { const b: Box = [x - 0.45, 15.9, x + 0.45, 16.6]; kit.material = WHITE; for (const { f, half } of boxFaces(kit, ...b)) f.panel(-half, half, 12.5, 14.8, 0); kit.material = STONE; flat(kit, b, 14.8); for (const { f, half } of boxFaces(kit, ...b)) f.block(-half - 0.08, half + 0.08, 14.5, 14.8, 0, 0.08); }
    for (const x of [51.6, 47.4]) { const z = 18.7, y = 12.35, b: Box = [x - 0.6, z - 2, x + 0.6, z]; kit.material = WHITE; for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) if (i !== 2) f.panel(-half, half, y - 0.2, y + 1.5, 0); const f = facade(kit, x, z, 0, 1); kit.material = 'glass'; f.panel(-0.35, 0.35, y + 0.35, y + 1.25, 0.04); tiled(kit, b, y + 1.5, y + 1.95, 'z', detail, { ends: ['open', 'gable'], tile: TILE, over: 0.15 }); }
  }
  // behind it, rooms round the yard of São Miguel and a small light yard (plan of 1634; their look is not known)
  const A = facade(kit, 38.4, 0, -1, 0); kit.material = WHITE; A.panel(-9, 9, foot(ground, [38, -9], [38, 9]), YARD, 0); arches(A, -9, 9, YARD, 9.6, Array.from({ length: 7 }, (_, i) => [-7.5 + i * 2.5, 0.95] as const), 2.2, detail);
  if (detail === 0) { kit.material = DARK; facade(kit, 40.4, 0, -1, 0).panel(-9, 9, YARD - 0.1, 5.3, 0); kit.material = 'timber'; kit.quad(v3(38.4, 5.3, -9), v3(40.4, 5.3, -9), v3(40.4, 5.3, 9), v3(38.4, 5.3, 9), DOWN); kit.material = STONE; flat(kit, [38.4, -9, 40.4, 9], YARD); kit.material = WHITE; for (const s of [-1, 1]) kit.quad(v3(38.4, YARD - 0.1, s * 9), v3(40.4, YARD - 0.1, s * 9), v3(40.4, 5.3, s * 9), v3(38.4, 5.3, s * 9), v3(0, 0, -s)); }
  const B: Box = [38.4, -11.6, 48.5, DEEP]; walls(kit, ground, B, 9.6, 'rb', detail); kit.material = WHITE; { const g = facade(kit, 38.4, 11.85, -1, 0), h = facade(kit, 38.4, -10.3, -1, 0), y = foot(ground, [38, -11], [38, 14]); g.panel(-2.85, 2.85, y, 9.6, 0); h.panel(-1.3, 1.3, y, 9.6, 0); }
  tiled(kit, B, 9.6, 11.9, 'z', detail, { ends: ['hip', 'open'], tile: TILE });
  const D: Box = [48.5, -11.6, 59.7, -4]; walls(kit, ground, D, 9.6, 'frb', detail); tiled(kit, [45, -11.6, 59.7, -4], 9.6, 11.1, 'x', detail, { ends: ['open', 'hip'], tile: TILE });
  walling(kit, [59.5, -4], [59.5, 8], 0.4, ground, WHITE, detail, { top: 4.4 });
  // the terrace
  const at = (u: number, v: number): [number, number] => [BACK.x + BACK.nz * u + BACK.nx * v, BACK.z - BACK.nx * u + BACK.nz * v], far = at(20.9, 0), near: [number, number] = [78.6, 20], BREAST = FLOOR + 1.05;
  kit.material = 'paving'; for (const [a, b, c] of [[[SIDE, 20], near, far], [[SIDE, 20], far, [SIDE, 7.7]]] as const) kit.tri(v3(a[0], FLOOR, a[1]), v3(b[0], FLOOR, b[1]), v3(c[0], FLOOR, c[1]), UP);
  const s = Math.hypot(near[0] - far[0], near[1] - far[1]), R = facade(kit, near[0], near[1], (near[1] - far[1]) / s, (far[0] - near[0]) / s), base = foot(ground, near, far, [70, 20.5]), P = facade(kit, (SIDE + near[0]) / 2, 20, 0, 1), half = (near[0] - SIDE) / 2;
  const breast = (f: Facade, a: number, b: number) => { kit.material = WHITE; f.panel(a, b, base, BREAST, 0); if (detail < 2) { kit.quad(f.at(a, FLOOR, -0.35), f.at(b, FLOOR, -0.35), f.at(b, BREAST, -0.35), f.at(a, BREAST, -0.35), f.out.clone().negate()); for (const [u, k] of [[a, -1], [b, 1]] as const) kit.quad(f.at(u, FLOOR, 0), f.at(u, BREAST, 0), f.at(u, BREAST, -0.35), f.at(u, FLOOR, -0.35), f.at(k, 0, 0).sub(f.at(0, 0, 0))); kit.material = STONE; f.block(a, b, BREAST, BREAST + 0.15, -0.4, 0.06); } };
  breast(P, -half, half); breast(R, 0, TERRACE_GATE - 1.2); breast(R, TERRACE_GATE + 1.2, s);
  kit.material = STONE; R.panel(TERRACE_GATE - 1.2, TERRACE_GATE + 1.2, base, FLOOR, 0); if (detail < 2) { const p = R.at(TERRACE_GATE, 0, 1.5); fan(R, TERRACE_GATE, 1.2, 2.1, Math.min(ground(p.x, p.z), FLOOR - 0.4), FLOOR - 0.02, detail); }
  // small houses on the lane with stairs in them (plan of 1634)
  { const [own, land] = inside(kit, ground, 74.3, -15.4, 0.845, -0.535), h: Box = [-7, -4.6, 7, 0]; walls(own, land, h, 7, 'frbl', detail); tiled(own, h, 7, 8.3, 'x', detail, { ends: ['gable', 'gable'], tile: TILE }); }
  const [own, land] = inside(kit, ground, BACK.x, BACK.z, BACK.nx, BACK.nz, FLOOR - 1), T = facade(own, 0, 0, 0, 1), foot2 = foot(land, [2, -1], [BACK.long, -1], [BACK.long, 1]), t = (k: number) => k * BACK.long;
  if (year < 1700) { // two yards one behind the other in 1634, 26 years before; the height of their walls is a guess
    walling(own, [1.1, -0.2], [BACK.long, -0.2], 0.45, land, WHITE, detail, { top: 4.4 }); walling(own, [2.3, -10], [17.5, -10], 0.45, land, WHITE, detail, { top: 4.4 }); walling(own, [BACK.long - 0.2, -0.2], [BACK.long - 3, -9], 0.45, land, WHITE, detail, { top: 4.4 }); return;
  }
  const split = t(0.574), eaves = 8.9, high = 10.6, deep = -8.8, sill2 = 1.55, door = t(0.418);
  holed(T, 1.12, BACK.long, foot2, eaves, [
    ...[0.046, 0.107].map((k) => hole(t(k) + 0.4, 0.3, 7.4, 8, { back: DARK, frame: 0.12 })), ...[0.175, 0.307].map((k) => hole(t(k), 0.62, 5.8, 8.15, { rail: 0.5, head: true, bars: [2, 4], big: true })), hole(t(0.513), 0.6, 5.9, 8.15, { bars: [3, 4], head: true }),
    hole(door, 0.5, sill2, 3.9, { back: 'door', frame: 0.24, big: true }), hole(t(0.587) + 0.1, 0.8, 3.3, 5, { bars: [5, 5], frame: 0.24 })], detail);
  holed(T, split, BACK.long, eaves, high, [], detail);
  // (the two railed windows of the right part reach over the line of the left part's eaves)
  if (detail < 2) for (const k of [0.629, 0.802]) { own.material = STONE; T.panel(t(k) - 0.86, t(k) + 0.86, 6.95, 9.85, 0.04); own.material = 'glass'; T.panel(t(k) - 0.66, t(k) + 0.66, 7.1, 9.65, 0.07); if (detail === 0) { own.material = 'timberDark'; for (let i = 1; i < 4; i++) T.panel(t(k) - 0.66, t(k) + 0.66, 7.1 + i * 0.64 - 0.03, 7.1 + i * 0.64 + 0.03, 0.09); T.panel(t(k) - 0.03, t(k) + 0.03, 7.1, 9.65, 0.09); balcony(T, t(k), 1.05, 7.1, STONE, 0.6, 1); } }
  if (detail < 2) {
    own.material = STONE; fan(T, door, 1.1, 2.3, 1, sill2 - 0.02, detail); T.block(door - 1, door + 1, 4.3, 4.65, 0, 0.35); T.block(door - 0.62, door + 0.62, 4.65, 6, 0, 0.2); T.block(door - 0.8, door + 0.8, 6, 6.2, 0, 0.32);
    for (const x of [-0.6, 0, 0.6]) { const p = T.at(door + x, 0, 0.16), y = x ? 6.2 : 6.45; own.material = STONE; turned(own, p.x, p.z, [[0.1, 6.2], [0.08, y + 0.05], [0.17, y + 0.2], [0.12, y + 0.36], [0, y + 0.42]], detail === 0 ? 7 : 4); }
    for (const k of [0.328, 0.494]) for (const [g, d, m] of [[0.16, 0.05, STONE], [0, 0.08, DARK]] as const) { own.material = m; const c = detail === 0 ? 14 : 6; own.fan(Array.from({ length: c }, (_, i) => { const q = i / c * Math.PI * 2; return T.at(t(k) + Math.cos(q) * (0.4 + g), 3.95 + Math.sin(q) * (0.3 + g), d); }), T.out); }
    own.material = STONE; T.block(BACK.long - 0.5, BACK.long, foot2, high, 0, 0.07);
  }
  walls(own, land, [1.12, deep, split, 0], eaves, 'bl', detail); walls(own, land, [split, deep, BACK.long, 0], high, 'brl', detail);
  tiled(own, [1.12, deep, split, 0], eaves, 11.1, 'x', detail, { ends: ['hip', 'open'], tile: TILE }); tiled(own, [split, deep, BACK.long, 0], high, 12.8, 'x', detail, { ends: ['gable', 'hip'], tile: TILE });
  // the lookout over it
  const k: Box = [16.4, deep, 19.9, deep + 3.4], rows = [hole(-0.8, 0.45, 12.7, 14.2, { bars: [2, 3] }), hole(0.8, 0.45, 12.7, 14.2, { bars: [2, 3] })];
  for (const [, { f, half }] of boxFaces(own, ...k).entries()) holed(f, -half, half, 10.4, 14.7, detail < 2 ? rows : [], detail); tiled(own, k, 14.7, 15.9, 'x', detail, { ends: ['hip', 'hip'], tile: TILE });
}

/** The corner after 1826 on today's outline: its street side, round the corner, up the lane side; and the line of its inner walls. */
export const RING: readonly (readonly [readonly [number, number], readonly [number, number]])[] = [
  [[39, 19.9], [39, 10.4]], [[50.5, 19.7], [50.5, 10.2]], [[62, 19.6], [62, 10.1]], [[68.4, 19.5], [65.2, 10]], [[70.9, 18.6], [65.6, 9.8]], [[72.6, 16.9], [65.9, 9.3]], [[73.6, 14.8], [66.1, 8.7]], [[78.3, 3.9], [69.9, 0.2]], [[83, -7], [72.8, -6.6]], [[78.2, -14.9], [70, -11.7]], [[73.3, -22.9], [66.4, -19.4]]];
function ringed(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const bank = year > 2000, top = 12, n = RING.length - 1, mid = RING.map(([a, b]): [number, number] => bank ? [a[0] * 0.55 + b[0] * 0.45, a[1] * 0.55 + b[1] * 0.45] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), p = ([x, z]: readonly [number, number], y: number) => v3(x, y, z), columns = [2, 3, 4, 5, 6]; // (the sides that have the columns)
  // the eaves run round the corner in one line, over the edge of the cornice
  const way = (i: number) => { const [a, b] = [RING[i][0], RING[i + 1][0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as const; };
  /** A corner of the ring moved out by d, on the line that halves the angle; at the ends i0 and i1 of a part, square to its wall. */
  const off = (i: number, d: number, i0 = 0, i1 = n): [number, number] => { const [a] = RING[i], e = way(Math.max(i0, i - 1)), g = way(Math.min(i1 - 1, i)), k = d / (1 + e[0] * g[0] + e[1] * g[1]); return [a[0] + (e[0] + g[0]) * k, a[1] + (e[1] + g[1]) * k]; };
  /** A band round the ring from corner i0 to i1, d deep, closed at the corners and at both ends. */
  const band = (i0: number, i1: number, y0: number, y1: number, d: number) => {
    for (let i = i0; i < i1; i++) { const [a, b, c, e, w] = [RING[i][0], RING[i + 1][0], off(i, d, i0, i1), off(i + 1, d, i0, i1), way(i)], out = v3(w[0], 0, w[1]); kit.quad(p(c, y0), p(e, y0), p(e, y1), p(c, y1), out); kit.quad(p(a, y1), p(b, y1), p(e, y1), p(c, y1), UP); if (y0 > 1) kit.quad(p(a, y0), p(b, y0), p(e, y0), p(c, y0), DOWN); }
    for (const [i, s] of [[i0, -1], [i1, 1]] as const) { const w = way(s < 0 ? i0 : i1 - 1), [a, c] = [RING[i][0], off(i, d, i0, i1)]; kit.quad(p(a, y0), p(c, y0), p(c, y1), p(a, y1), v3(w[1] * s, 0, -w[0] * s)); }
  };
  const edge = RING.map((_, i) => off(i, 0.31));
  if (detail < 2) { kit.material = STONE; band(0, n, top - 0.4, top - 0.02, 0.3); }
  if (bank && detail < 2) { // tall columns under a beam, on steps
    const [i0, i1] = [columns[0], columns[columns.length - 1] + 1], low = foot(ground, ...RING.slice(i0, i1 + 1).map(([a]) => a)); kit.material = 'stone'; band(i0, i1, 8.7, 9.6, 0.75); for (let k = 0; k < 3; k++) band(i0, i1, low, 0.95 - k * 0.32, 1 + k * 0.34);
    for (let i = i0; i <= i1; i++) {
      const w = way(Math.min(i, i1 - 1)), l = i < i1 ? Math.hypot(RING[i + 1][0][0] - RING[i][0][0], RING[i + 1][0][1] - RING[i][0][1]) : 0, m = i < i1 ? i > 2 && i < 6 ? 1 : Math.round(l / 2.6) : 1, q = off(i, 0.45, i0, i1), shift = i === i0 ? 0.42 : i === i1 ? -0.42 : 0;
      for (let k = 0; k < m; k++) { const s = k ? k * l / m : shift, [x, z] = k ? [RING[i][0][0] + w[0] * 0.45, RING[i][0][1] + w[1] * 0.45] : q; turned(kit, x + w[1] * s, z - w[0] * s, [[0.42, 0.95], [0.42, 1.2], [0.32, 1.3], [0.28, 8.25], [0.42, 8.45], [0.42, 8.7]], detail === 0 ? 10 : 4); }
    }
  }
  for (let i = 0; i < n; i++) {
    const [a, c] = RING[i], [b, d] = RING[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz), h = l / 2, low = foot(ground, a, b), round = i > 2 && i < 6, open = bank && columns.includes(i), at = Math.max(1, Math.round(l / (bank ? 3 : 3.2)));
    if (open) { const m = round ? 1 : Math.round(l / 2.6); front(f, -h, h, low, top, [{ y: i === 4 ? 0.97 : 1.5, t: 8, w: 0.62, frame: 0, back: 'glass', deep: true }, { y: 9.9, t: 11.2, w: 0.5, frame: 0.12, bars: [2, 2], deep: true }], { ...skin, trim: 'stone', roof: 'tile' }, detail, { n: m, cellar: false, far: 1 }); }
    else front(f, -h, h, low, top, bank ? [{ y: 1, t: 2.9, w: 0.6, frame: 0.16, bars: [2, 3] }, { y: 4.8, t: 6.8, w: 0.6, frame: 0.16, bars: [2, 3], deep: true }, { y: 8.6, t: 10.5, w: 0.6, frame: 0.16, bars: [2, 3], deep: true }]
      : [{ y: 0.05, t: 2.9, w: round ? 0.5 : 0.75, frame: 0.2, back: 'door' }, { y: 4.5, t: 6.9, w: 0.55, frame: 0.18, bars: [2, 4], deep: true }, { y: 8.5, t: 10.4, w: 0.55, frame: 0.18, bars: [2, 3], deep: true }], skin, detail, { n: at, cellar: false, far: 1 });
    if (open && detail < 2) {
      const m = round ? 1 : Math.round(l / 2.6);
      if (i === 4) { kit.material = 'door'; f.panel(-0.62, 0.62, 0.97, 3.6, detail === 0 ? -0.2 : 0.14); } // (its door in the middle of the round corner: a guess)
      else if (detail === 0) { kit.material = 'iron'; for (let k = 0; k < m; k++) { const u = -h + (k + 0.5) * l / m; for (let r = -2; r <= 2; r++) f.panel(u + r * 0.22 - 0.015, u + r * 0.22 + 0.015, 1.5, 8, -0.06); for (const y of [2.6, 4.2, 5.8, 7.4]) f.panel(u - 0.62, u + 0.62, y - 0.02, y + 0.02, -0.04); } }
    }
    // a long balcony on the first floor of the corner house: photograph of about 1916 (Silva 2018, fig. 7); on which side is a guess
    if (year > 1900 && !bank && round && detail < 2) { if (i === 3) { kit.material = STONE; band(3, 6, 4.25, 4.45, 0.7); } const [q, r] = [off(i, 0.66, 3, 6), off(i + 1, 0.66, 3, 6)], w = Math.hypot(r[0] - q[0], r[1] - q[1]) / 2; rail(facade(kit, (q[0] + r[0]) / 2, (q[1] + r[1]) / 2, nx, nz), -w, w, 4.45, 1, 0, 'iron', detail, false); }
    // roof: tiles to both sides, or on the bank a flat outer strip and tiles to the yard behind it
    kit.material = WHITE; const inner = v3(-nx, 0, -nz); kit.quad(p(c, low), p(d, low), p(d, top), p(c, top), inner);
    const [m0, m1] = [mid[i], mid[i + 1]];
    if (bank) { kit.material = 'concrete'; kit.quad(p(a, top), p(b, top), p(m1, top), p(m0, top), UP); kit.material = WHITE; kit.quad(p(m0, top), p(m1, top), p(m1, 14), p(m0, 14), f.out); kit.material = 'tile'; kit.quad(p(m0, 14), p(m1, 14), p(d, top), p(c, top), UP); }
    else { kit.material = TILE; kit.quad(p(edge[i], top - 0.02), p(edge[i + 1], top - 0.02), p(m1, 14.4), p(m0, 14.4), UP); kit.quad(p(m0, 14.4), p(m1, 14.4), p(d, top), p(c, top), UP); }
  }
  // the two ends, against the neighbours
  for (const [i, sx, sz] of [[0, -1, 0], [n, -0.45, -0.9]] as const) { const [a, c] = RING[i], y = foot(ground, a, c), s = v3(sx, 0, sz), r = bank ? 14 : 14.4; kit.material = WHITE; kit.quad(p(a, y), p(c, y), p(c, top), p(a, top), s); if (bank) kit.tri(p(mid[i], top), p(mid[i], r), p(c, top), s); else kit.tri(p(a, top), p(mid[i], r), p(c, top), s); }
  // rooms on the yard's west side (town plan of 1875-88, today's outline); their look is not known
  const b: Box = bank ? [38.6, -14, 57, -4.5] : [54, -16.5, 66, -7]; walls(kit, ground, b, 8, 'frbl', detail); tiled(kit, b, 8, 10, 'x', detail, { ends: ['gable', 'gable'], tile: TILE });
  if (bank) { const w: Box = [38.6, -4.5, 45, 10.3]; walls(kit, ground, w, 8, 'rl', detail); tiled(kit, w, 8, 9.6, 'z', detail, { ends: ['open', 'open'], tile: TILE }); valley(kit, 38.6, 45, 8, 9.6, -4.5, -8.3); }
}

const PARTS = { wing: COURT, gable: COURT, court: COURT, street: STREET, yard: STREET, corner: STREET };
/** `look.part`: wing, gable, court (all stand), street, yard (to 1826), corner. */
export const inquisition: Builder = (kit, it, ground, detail, year) => {
  const part = String(it.look?.part ?? 'wing') as keyof typeof PARTS, later = part === 'corner' && year >= SOLD, floor = it.floor ?? PARTS[part], base = later ? floor : PARTS[part];
  const m = frameOf(it.at, it.turn, floor).invert().multiply(frameOf(HOME.at, HOME.turn, base)), p = v3(0, 0, 0), own = new Turned(kit, m), land: Ground = (x, z) => { p.set(x, 0, z).applyMatrix4(m); return ground(p.x, p.z) + floor - base; };
  if (part === 'wing') wing(own, land, detail, year); else if (part === 'gable') gabled(own, land, detail, year); else if (part === 'court') court(own, land, detail, year); else if (part === 'street') sofia(own, land, detail); else if (part === 'yard') miguel(own, land, detail); else if (later) ringed(own, land, detail, year); else corner(own, land, detail, year);
};
export const INQUISITION_KINDS: Record<string, Builder> = { inquisition };
