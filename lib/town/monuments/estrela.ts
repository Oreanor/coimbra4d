import * as THREE from 'three';
import { ngon, swept, turned } from '../../../src/world3d/landmarks/parts.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import type { Builder } from '../build.ts';
import { crossOn, facade, finial, footOf, front, ledge, pilaster, rail, round, shaped, v3, window, wing, MeshKit, type Detail, type Facade, type Ground, type Row, type Skin } from './modernParts.ts';

/**
 * The house of Dr Angelo da Fonseca over the Portagem, by Raul Lino (begun as a hotel in 1923, a house by 1928), the seat of the governor of the district from 1946 to
 * 2011. Four rows of data/monuments.json: the house with its tower, the porch before its door, what it stands on, the chapel in its court.
 *   KNOWN: the outlines and which part is a deck (OpenStreetMap), the ground (laser survey of 2024), the parts and what they are (SIPA IPA.00017559; Anjinho 2008,
 *   pp. 8-10): four bodies at different heights, a square tower with a steep four-sided roof on the foot of the five-sided one of the town wall, a balcony of three sides
 *   there under a pergola, the porch in two wings of round arches, a garden over the old vaults, the friars' curved gate on the chapel.
 *   Plans and elevations: Anjinho vol. II, figs. 2.22-30, 2.32, 2.35-40. Built details: figs. 1.3, 1.5-17, 2.16-17 and 3.87.
 *   The footprint follows the extant building. The heights, stairs, planting and rear openings are approximate.
 */
type P = readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };

/** The face of an upright wall from `a` to `b`, left to right as one looks at it from outside; with half its length. */
export function faceOf(kit: MeshKit, a: P, b: P) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / l, dx / l), half: l / 2 };
}
const lowest = (ground: Ground, line: readonly P[]) => Math.min(...line.map(([x, z]) => ground(x, z))) - 1;
/** A level floor of any outline. */
export function deck(kit: MeshKit, ring: readonly P[], y: number, matter: string) {
  kit.material = matter;
  for (const t of THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) kit.tri(v3(ring[t[0]][0], y, ring[t[0]][1]), v3(ring[t[1]][0], y, ring[t[1]][1]), v3(ring[t[2]][0], y, ring[t[2]][1]), UP);
}
/** A steep roof of four sides that flattens at its foot, as Raul Lino drew them: middle, half its two sides, eaves, top. */
function hat(kit: MeshKit, x: number, z: number, hx: number, hz: number, y0: number, y1: number, over: number, detail: Detail) {
  const at = (k: number, y: number): THREE.Vector3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => v3(x + a * (k * hx + (k > 0.9 ? over : 0)), y, z + b * (k * hz + (k > 0.9 ? over : 0)))), rings = detail === 2 ? [at(1, y0)] : [at(1, y0), at(0.74, y0 + (y1 - y0) * 0.27)], top = v3(x, y1, z);
  kit.material = 'tile';
  for (let n = 0; n < 4; n++) {
    const m = (n + 1) % 4, out = rings[0][n].clone().add(rings[0][m]).multiplyScalar(0.5).sub(v3(x, y0 - hx, z));
    if (rings[1]) kit.quad(rings[0][n], rings[0][m], rings[1][m], rings[1][n], out);
    kit.tri(rings.at(-1)![n], rings.at(-1)![m], top, out);
  }
  if (!detail && hx > 2) {
    kit.material = 'clay';
    for (let i = 0; i < 4; i++) {
      kit.beam(rings[0][i], rings[1][i], 0.145, 0.12, UP);
      kit.beam(rings[1][i], top, 0.135, 0.11, UP);
    }
  }
  kit.material = 'stone'; kit.quad(rings[0][0], rings[0][1], rings[0][2], rings[0][3], DOWN);
}
/** Free-standing arch screens. Each bay is open through to the garden. The inner row
 * starts on round shafts and the outside one on the Tuscan piers of figs. 1.13-17. */
export function arcade(kit: MeshKit, a: P, b: P, n: number, floor: number, spring: number, top: number, detail: Detail, columns = false, sill = floor) {
  const { f, half } = faceOf(kit, a, b), step = half * 2 / n, w = step / 2 - (columns ? 0.145 : 0.195);
  const deep = columns ? 0.31 : 0.4, back = f.at(0, 0, -deep), rear = facade(kit, back.x, back.z, -f.out.x, -f.out.z);
  const openings = Array.from({ length: n }, (_, i) => ({ u: (i + 0.5) * step - half, y0: spring, half: w, spring, rise: w * 0.97 }));
  const m = detail === 0 ? 8 : 4;
  kit.material = 'white';
  if (detail === 2) {
    f.panel(-half, half, floor, top, 0);
    kit.material = 'dark';
    for (const o of openings) {
      f.fill(o, 0.07, 3);
      f.panel(o.u - w, o.u + w, sill, spring, 0.07);
    }
    return;
  }
  f.wall(-half, half, spring, top, openings, m, { depth: deep, reveal: 'stone' });
  rear.wall(-half, half, spring, top, openings, m);
  if (sill > floor) {
    f.panel(-half, half, floor, sill, 0);
    rear.panel(-half, half, floor, sill, 0);
    kit.material = 'stoneOld';
    f.block(-half, half, sill - 0.09, sill, -deep - 0.03, 0.04);
  }
  for (let j = 0; j <= n; j++) {
    const u = -half + step * j, p = f.at(u, 0, -deep / 2);
    kit.material = 'stone';
    if (columns && j > 0 && j < n && detail === 0) {
      turned(kit, p.x, p.z, [[0.21, sill], [0.21, sill + 0.13], [0.164, sill + 0.19], [0.135, spring - 0.21], [0.212, spring - 0.105]], 8);
    } else {
      const t = columns ? 0.15 : 0.195;
      f.block(u - t, u + t, sill, spring, -deep, 0);
      rear.panel(-u - t, -u + t, sill, spring, 0);
    }
    if (!detail) {
      kit.material = 'stoneOld';
      f.block(u - 0.26, u + 0.26, spring - 0.125, spring, -deep - 0.06, 0.065);
      f.block(u - 0.22, u + 0.22, sill, sill + 0.15, -deep - 0.02, 0.035);
    }
  }
  if (!detail) {
    kit.material = 'stone';
    for (const o of openings) {
      f.surround(o, 0.145, 0.045, m, false);
      const h = o.spring + o.rise;
      kit.material = 'stoneOld';
      kit.quad(f.at(o.u - 0.089, h - 0.03, 0.062), f.at(o.u + 0.089, h - 0.03, 0.062),
        f.at(o.u + 0.145, h + 0.22, 0.075), f.at(o.u - 0.145, h + 0.22, 0.075), f.out);
      kit.material = 'stone';
    }
    f.block(-half, half, top - 0.115, top, -0.02, 0.09);
  }
}

/** Stonework around the larger windows. The grilles on Rua da Estrela stand out from the wall. */
function grille(f: Facade, u: number, w: number, y: number, h: number, count: number) {
  const { kit } = f;
  kit.material = 'iron';
  for (let i = 0; i <= count; i++) {
    const t = u - w + i * w * 2 / count;
    f.panel(t - 0.017, t + 0.017, y - 0.07, y + h + 0.07, 0.225);
  }
  for (const t of [y, y + h * 0.48, y + h]) {
    f.panel(u - w - 0.045, u + w + 0.045, t - 0.022, t + 0.022, 0.228);
    for (const s of [-1, 1]) kit.quad(f.at(u + s * w, t - 0.022, 0), f.at(u + s * w, t + 0.022, 0),
      f.at(u + s * w, t + 0.022, 0.23), f.at(u + s * w, t - 0.022, 0.23), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
}

function fanlight(f: Facade, u: number, y: number, w: number) {
  const { kit } = f;
  kit.material = 'ironWhite';
  f.panel(u - w, u + w, y - 0.04, y + 0.04, -0.18);
  for (let i = 1; i < 6; i++) {
    const t = Math.PI * i / 6, x = w * Math.cos(t), h = w * Math.sin(t);
    kit.quad(f.at(u - 0.023, y, -0.18), f.at(u + 0.023, y, -0.18),
      f.at(u + x + 0.023, y + h, -0.18), f.at(u + x - 0.023, y + h, -0.18), f.out);
  }
  kit.material = 'stoneOld';
  f.block(u - 0.13, u + 0.13, y + w - 0.02, y + w + 0.33, 0, 0.105);
  for (const s of [-1, 1]) {
    const x = u + (w + 0.105) * s;
    f.block(x - 0.21, x + 0.21, y - 0.09, y + 0.05, 0, 0.14);
  }
}

export function clippedTree(kit: MeshKit, x: number, z: number, base: number, size: number, detail: Detail) {
  if (detail === 2) return;
  kit.material = 'timber';
  kit.box(x, z, base, base + size, 0.065, 0.065, [false, false]);
  kit.material = 'hedge';
  turned(kit, x, z, [[0.12, base + size * 0.48], [size * 0.84, base + size * 0.8], [size * 0.93, base + size * 1.38],
    [size * 0.66, base + size * 1.98], [0, base + size * 2.25]], detail ? 4 : 7, x);
}

/** Tiles that lean from a wall's head over the edge: a small roof of one, three or four sides over a box. */
const roofOver = (kit: MeshKit, x0: number, z0: number, x1: number, z1: number, eaves: number, rise: number, over = 0.4) => {
  const wide = x1 - x0 >= z1 - z0, hip = Math.min(x1 - x0, z1 - z0) / 2 + over;
  kit.material = 'tile'; steepRoof(kit, x0 - over, z0 - over, x1 + over, z1 + over, eaves, eaves + rise, wide ? 'x' : 'z', [hip, hip]);
  kit.material = 'stone'; kit.quad(v3(x0 - over, eaves - 0.02, z0 - over), v3(x1 + over, eaves - 0.02, z0 - over), v3(x1 + over, eaves - 0.02, z1 + over), v3(x0 - over, eaves - 0.02, z1 + over), DOWN);
};

/** Draws what stands askew in the building: (u, v) is where its own origin lies there, (nx, nz) the way its front looks. */
export function askew(kit: MeshKit, { u, v, nx, nz }: { u: number; v: number; nx: number; nz: number }, ground: Ground, draw: (kit: MeshKit, ground: Ground) => void) {
  const own = new MeshKit(); draw(own, (x, z) => ground(u + x * nz + z * nx, v - x * nx + z * nz));
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), at = (i: number) => v3(u + p.getX(i) * nz + p.getZ(i) * nx, p.getY(i), v - p.getX(i) * nx + p.getZ(i) * nz);
    kit.material = matter; for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
  }
}
// P893/25, approved second version. Sheet 2.23 gives consecutive spacings along 22 m
// of street front. The floor and ridge heights are scaled from the section 2.30.
const WING = { u: 18.5, v: -2.7, nx: Math.sin(14.5 * Math.PI / 180), nz: Math.cos(14.5 * Math.PI / 180) };
const EAVES = 7.32, BELT = 3.64;
const STREET_AXES = [2, 6, 8.9, 11.2, 14.05, 16.9, 20.65];
const UPSTAIRS = window(4.62, 1.67, 0.59, { frame: 0.175, bars: [4, 5], deep: true });
const french = { y: 0.03, t: 2.17, w: 0.82, rise: 0.82, frame: 0.19, bars: [4, 5] as const, deep: true };

function streetWing(kit: MeshKit, ground: Ground, detail: Detail) {
  const box = [-12.35, -22, 0, 0] as const, foot = footOf(ground, box);
  const east = facade(kit, 0, 0, 1, 0), west = facade(kit, -12.35, 0, -1, 0);
  // Long facades have different openings. The gallery enters between the two middle windows at the south.
  wing(kit, { box, foot, eaves: EAVES, rise: 3.21, over: 0.64, step: 3.1, cellar: false, hide: 'rl',
    bands: [[BELT, 0.19, 0.095]], faces: {
      f: [{ y: -0.02, t: 2.6, w: 0.83, back: 'door', frame: 0.2, only: i => i === 2 }, UPSTAIRS],
      b: [window(1.59, 1, 0.45), UPSTAIRS],
    } }, ground, detail);
  for (const [i, v] of STREET_AXES.entries()) {
    const start = i ? (v + STREET_AXES[i - 1]) / 2 : 0;
    const end = i === 6 ? 22 : (v + STREET_AXES[i + 1]) / 2;
    const w = i === 0 || i === 2 || i === 6 ? 0.39 : 0.62;
    const low = window(i ? 1.87 : 1.78, i ? 1.05 : 0.95, w, { frame: 0.175, bars: [2, 2] });
    const high = i === 2 ? window(5.35, 0.94, 0.37) : { ...UPSTAIRS, w: i === 6 ? 0.32 : UPSTAIRS.w };
    // Orient the front at each measured axis, so asymmetric margins cannot move the opening.
    const f = facade(kit, 0, -v, 1, 0), hw = Math.min(v - start, end - v);
    front(f, -hw, hw, foot, EAVES, [low, high], SKIN, detail, { n: 1 });
    kit.material = 'white';
    if (v - hw > start) east.panel(start, v - hw, foot, EAVES, 0);
    if (v + hw < end) east.panel(v + hw, end, foot, EAVES, 0);
    if (!detail) {
      grille(east, v, w + 0.115, low.y - 0.11, low.t - low.y + 0.22, w < 0.5 ? 5 : 8);
      kit.material = 'stone';
      east.block(v - high.w - 0.28, v + high.w + 0.28, 6.43, 6.54, 0, 0.135);
    }
  }
  // Facing the well: two high French windows at 4.75 m centres. The north end joins the cross wing.
  for (const v of [3, 7.75, 12.5]) {
    front(west, -v - 2.375, -v + 2.375, foot, EAVES, v === 12.5 ? [UPSTAIRS] : [french, UPSTAIRS], SKIN, detail, { n: 1 });
    if (!detail && v < 12.5) fanlight(west, -v, french.t, french.w);
  }
  kit.material = 'white';
  west.panel(-0.625, 0, foot, EAVES, 0);
  west.panel(-22, -14.875, foot, EAVES, 0);
  if (detail === 2) return;
  for (const [f, l, r] of [[east, 0, 22], [west, -22, 0]] as const) {
    kit.material = 'stone';
    ledge(f, l, r, EAVES - 0.36, EAVES, 0.36, detail);
    kit.material = 'stoneOld';
    f.block(l, r, BELT, BELT + 0.18, 0, 0.08);
    if (f === east) f.block(l, r, 0, 1.23, 0, 0.06);
  }
  if (detail === 0) {
    const south = facade(kit, 0, 0, 0, 1);
    for (let n = 0; n < 21; n++) {
      const w = n % 2 ? 0.65 : 0.88, y = 0.12 + n * 0.325;
      kit.material = n % 2 ? 'stoneOld' : 'stoneDark';
      east.panel(0, w, y, y + 0.315, 0.104);
      east.panel(22 - w, 22, y, y + 0.315, 0.104);
      south.panel(-w, 0, y, y + 0.315, 0.105);
      south.panel(-12.35, -12.35 + w, y, y + 0.315, 0.105);
    }
    for (const i of [0, 1, 2, 3]) {
      const u = -12.35 + (i + 0.5) * 12.35 / 4;
      kit.material = 'stone';
      south.block(u - 0.87, u + 0.87, 6.44, 6.58, 0, 0.16);
    }
    kit.material = 'stoneDark';
    west.panel(-10.2, 0, -0.3, 0, 0.48);
    for (const s of [0, 1, 2]) {
      kit.material = 'paving';
      west.block(-9.95, 0, -0.72 + 0.225 * s, -0.495 + 0.225 * s, 0, 1.02 - 0.32 * s);
    }
    kit.material = 'stoneOld';
    for (const x of [-12.25, -0.1]) finial(kit, x, -0.18, EAVES, 1.28, detail);
  }
}

function loggia(kit: MeshKit, ground: Ground, detail: Detail) {
  const f = facade(kit, 0, -10.6, 0, 1);
  // Section through the open terrace. Its parapet is pierced with pairs of brick triangles (fig. 3.87).
  const a = -10.1, b = 0.2, y = 3.65, cutoff = -12.82;
  arcade(kit, [a, -10.6], [b, -10.6], 4, 0, 2.03, y, detail);
  const land = Math.min(-1.5, ground(a, -10.6), ground(4, -10.6));
  kit.material = 'white';
  const cellar = { u: -11.93, half: 0.47, y0: -6.79, spring: -5.13, rise: 0.47 };
  f.wall(-13.8, 4.15, Math.min(land, -8.37), 0, detail === 2 ? [] : [cellar], 7, { depth: 0.31, reveal: 'stone', back: 'glass' });
  if (!detail) {
    kit.material = 'stoneOld';
    f.surround(cellar, 0.105, 0.05, 7);
    kit.material = 'iron';
    for (let i = -2; i <= 2; i++) f.panel(-11.95 + i * 0.17, -11.91 + i * 0.17, -6.8, -5.07, 0.055);
    for (let i = 0; i < 7; i++) f.panel(-12.4, -11.46, -6.65 + i * 0.24, -6.615 + i * 0.24, 0.06);
  }
  kit.material = 'white';
  f.panel(b, 4.15, 0, y, 0);
  const side = facade(kit, -13.8, -10.6, -1, 0);
  side.panel(-2.8, 0, Math.min(land, -8.37), y + 0.96, 0);
  front(f, -13.8, a, 0, y, [{ y: 1.15, t: 2.15, rise: 0.61, w: 0.63, bars: [4, 3] }], SKIN, detail, { n: 1 });
  if (detail !== 2) {
    kit.material = 'paving';
    kit.box(-4.84, -11.88, -0.15, 0, 5.61, 1.28);
    // Four shallow steps from the well garden up to the open gallery.
    for (let i = 0; i < 4; i++) f.block(-6.02, 0.35, -0.75 + 0.18 * i, -0.57 + 0.18 * i, -0.06, 1.16 - 0.285 * i);
    kit.material = 'plaster';
    kit.box(-5, -11.89, y - 0.16, y, 8.8, 1.27);
    const rear = facade(kit, 0, cutoff, 0, 1);
    front(rear, a, b, -0.1, y, [window(0, 2.65, 0.64, { back: 'doorGreen' })], SKIN, detail, { n: 3, lite: true });
    kit.material = 'tileGlazed';
    f.panel(0.25, 3.45, 0, 0.65, 0.018);
    if (!detail) {
      kit.material = 'ochre';
      for (let i = 0; i < 10; i++) {
        const u = 0.41 + i * 0.32;
        kit.quad(f.at(u - 0.145, 0.33, 0.027), f.at(u, 0.175, 0.027),
          f.at(u + 0.145, 0.33, 0.027), f.at(u, 0.485, 0.027), f.out);
      }
    }
  }
  kit.material = 'white';
  f.block(-13.8, 4.15, y, y + 0.91, -0.27, 0);
  facade(kit, 0, -10.87, 0, -1).panel(-4.15, 13.8, y, y + 0.91, 0);
  if (detail === 2) {
    // From far the terrace keeps its floor, or one looks down into the house.
    kit.material = 'plaster';
    kit.quad(v3(-13.8, y, -13.16), v3(4.15, y, -13.16), v3(4.15, y, -10.6), v3(-13.8, y, -10.6), UP);
    return;
  }
  kit.material = 'stone';
  f.block(-13.8, 4.15, y + 0.91, y + 1, -0.3, 0.08);
  for (let i = 0; i < 6; i++) {
    const u = a + (i - 0.5) * (b - a) / 4;
    kit.material = 'timberDark';
    f.panel(u - 0.71, u + 0.71, y + 0.42, y + 0.91, 0.02);
    if (detail) continue;
    kit.material = 'clay';
    f.panel(u - 0.71, u + 0.71, y + 0.64, y + 0.69, 0.035);
    for (let j = 0; j < 8; j++) {
      const left = u - 0.71 + j * 0.1775, v = y + (j % 2 ? 0.42 : 0.91), t = 2 * y + 1.33 - v;
      kit.quad(f.at(left, v, 0.037), f.at(left + 0.04, v, 0.037), f.at(left + 0.18, t, 0.037), f.at(left + 0.14, t, 0.037), f.out);
    }
  }
}

export const estrelaPalace: Builder = (kit, it, ground, detail, year) => {
  const near = detail === 0;
  const today=year===2026 && it.id==='estrela-palace';
  askew(kit, WING, ground, (own, land) => streetWing(own, land, detail));
  wing(kit, { box: [-7.2, -22.8, 5.45, -13.14], eaves: EAVES, rise: 3.17, over: 0.54, roof: 'gable', along: 'x', skin: SKIN, cellar: false, hide: 'rl',
    step: 5.6, faces: { f: [UPSTAIRS], b: [window(0, 2.25, 1.09, { back: 'door', rise: 0.36 }), UPSTAIRS] } }, ground, detail);
  loggia(kit, ground, detail);
  // The tower, roof and lookout over the pentagonal base of Belcouce.
  const T = [-14, -22.98, -5.55, -13.12] as const, X = -9.775, Z = -18.05, E = 9.63;
  const light = { ...french, y: 3.68, t: 5.83, w: 0.86, rise: 0.86, frame: 0.24 };
  wing(kit, { box: T, eaves: E, rise: 0, roof: 'none', over: 0.75, skin: SKIN, step: 11, cellar: false, quoins: 0.64, rows: [],
    faces: { f: [light], l: [light], b: [{ ...light, y: 4.5 }] } }, ground, detail);
  if (near) {
    fanlight(facade(kit, X, T[3], 0, 1), 0, light.t, light.w);
    fanlight(facade(kit, T[0], Z, -1, 0), 0, light.t, light.w);
  }
  hat(kit, X, Z, 4.225, 4.93, E, 15.26, 0.67, detail);
  if (detail < 2) {
    kit.material = 'lead';
    turned(kit, X, Z, [[0.24, 15], [0.14, 15.6], [0.28, 15.78], [0.08, 16.2], [0.044, 17.68], [0, 17.8]], near ? 7 : 4);
    kit.material = 'iron';
    const vane = facade(kit, X, Z, 0, 1);
    vane.block(-0.67, 0.67, 16.96, 17.03, -0.024, 0.024);
    vane.block(0.16, 0.66, 17.1, 17.42, -0.024, 0.024);
    kit.material = 'stoneDark';
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      finial(kit, X + a * 4.24, Z + b * 4.92, E, 1.56, detail);
      if (near) for (const [x, z] of [[3.48, 4.92], [4.24, 4.16]]) finial(kit, X + a * x, Z + b * z, E, 1.08, 1);
    }
    // Two tall stacks at the ends of the street wing, distinct from
    // the two short tile caps on the pitch above the street.
    const stacks=today ? [[-4.45,-15.05,12.54],[5.1,-22.55,11.91],[5.45,-4.36,10.24]]
      : [[-6.3,-15.1,12.05],[11.4,-6.5,11.88]];
    for (const [x, z, y] of stacks) {
      kit.material = 'white'; kit.box(x, z, today?7.22:8.3, y, 0.58, 0.4, [!today,!today]);
      kit.material = 'stoneOld'; kit.box(x, z, y, y + 0.22, 0.72, 0.53);
      kit.material = 'lead'; kit.box(x, z, y + 0.22, y + 0.36, 0.61, 0.42, [!today,true]);
    }
    if(today) {
      for(const [x,z,y] of [[10.61,-11.49,10.79],[12.18,-7,10.62]]) {
        kit.material='stoneDark'; kit.box(x,z,9.4,y-.13,.25,.19,[false,false]);
        kit.material='tile'; kit.box(x,z,y-.13,y,.36,.25);
      }
      kit.material='white';
      turned(kit,9.75,-8.45,[[.25,9.66],[.25,10.82],[.14,10.82]],near?7:5);
      kit.material='stoneDark';
      turned(kit,9.75,-8.45,[[.14,10.82],[0,10.78]],near?7:5);
    }
  }
  // the balcony of three sides on the foot of the wall's old tower, and its pergola
  const B: P[] = [[-14, -23.2], [-19.2, -18.7], [-13.8, -12.98]], y = 3.67, foot = lowest(ground, B);
  for (const [a, b] of [[B[0], B[1]], [B[1], B[2]]]) {
    const { f, half } = faceOf(kit, a, b);
    kit.material = 'wallRough'; f.panel(-half, half, foot, y - 0.35, 0);
    kit.material = 'stoneOld'; f.block(-half - 0.1, half + 0.1, y - 0.35, y, -0.1, 0.18);
    rail(f, -half, half, y, 1, -0.1, 'iron', detail, false);
    if (detail === 2) continue;
    kit.material = 'stone'; for (const u of [-half + 0.25, 0, half - 0.25]) { const p = f.at(u, 0, -0.3); turned(kit, p.x, p.z, [[0.17, y], [0.13, y + 0.3], [0.12, y + 2.85], [0.2, y + 3]], near ? (today?6:8) : 4); }
    kit.material = 'timber'; f.block(-half, half, y + 3, y + 3.2, -0.42, -0.2);
    // what lies on it, from the tower out
    if (near) for (let u = -half + 0.3; u < half; u += 0.64) {
      const p = f.at(u, y + 3.27, 0.35), q = v3(today?-13.91:-14, y + 3.27, Math.max(-21.7, Math.min(-12.7, p.z)));
      // Only omit the end face embedded in the tower wall.
      if (p.x < -14.2) kit.beam(p, q, 0.07, 0.14, UP, [true, !today || q.z>-13.2]);
    }
  }
  deck(kit, B, y, 'paving');
  if (near) {
    // Corner stones follow the two arrises of the surviving masonry.
    for (const [a, b] of [[B[0], B[1]], [B[1], B[2]]]) {
      const { f, half } = faceOf(kit, a, b);
      for (let i = 0; i < 25; i++) {
        const h = y - 0.36 - i * 0.38, w = i % 2 ? 0.62 : 0.38;
        kit.material = i % 3 ? 'stoneDark' : 'stoneOld';
        f.panel(-half, w - half, h - 0.37, h, 0.021);
        f.panel(half - w, half, h - 0.37, h, 0.021);
      }
    }
  }
};

/** The cloister reuses the friars' dressed stone. Three bays and the corner pavilion to
 * the west, four along Rua da Estrela. The two lower roofs turn round the open garden. */
export const estrelaPorch: Builder = (kit, it, ground, detail) => {
  // Work from the centre of the 10 m south arcade, inside the larger fenced plot.
  askew(kit, { u: -2.12, v: -1.52, nx: 0, nz: 1 }, ground, (own, land) => porch(own, land, detail, it.turn));
};

function porch(kit: MeshKit, ground: Ground, detail: Detail, turn: number) {
  const x = -5, t = x + 3.28, z = -8.6, e = 3.51;
  const row = (a: P, b: P, n: number, inner = false, sill = 0) =>
    arcade(kit, a, b, n, 0, 2.03, e, detail, inner, sill);
  // South and east outer screens, set back from the rail.
  row([t, 0], [4.8, 0], 3, false, 0.3);
  row([4.8, 0], [4.8, z], 4, false, 0.42);
  row([x, z], [x, -3.27], 3, true, 0.12);
  if (detail === 2) row([x, -3.27], [x, z], 3, true, 0.12); // (from far it has no thickness: its other face)
  // A low tiled coping, seen end-on above the three open garden bays in fig. 2.16.
  const length = -3.27 - z;
  kit.material = 'tile';
  kit.box(x + 0.16, z + length / 2, e, e + 0.085, 0.34, length / 2 + 0.06);
  if (!detail) {
    for (let j = 0; j < 31; j++) {
      const centre = z + (j + 0.5) * length / 31;
      kit.beam(v3(x - 0.21, e + 0.03, centre), v3(x + 0.51, e + 0.135, centre), 0.092, 0.092, UP, [true, true]);
    }
  }
  for (const [a, b] of [[[x, -3.27], [x, 0]], [[x, 0], [t, 0]]] as const)
    arcade(kit, a, b, 1, 0, 2.19, 3.84, detail);
  // Return the walls under the junction of the pavilion and its two lower roofs.
  kit.material = 'white';
  const inner = facade(kit, t, 0, 1, 0), back = facade(kit, t, -3.27, 0, -1);
  inner.panel(0, 3.27, e - 0.1, 3.84, 0);
  back.panel(0, 3.28, e - 0.1, 3.84, 0);
  // The cut-out of the two perpendicular corridors leaves a square bed in their angle.
  row([2, -3.27], [x, -3.27], 3, true);
  row([2, z], [2, -3.27], 3, true);
  const slab: P[] = [[x, z], [4.8, z], [4.8, 0], [x, 0]];
  deck(kit, slab, -0.02, 'marble');
  const foot = footOf(ground, [x, z, 4.8, 0]);
  kit.material = 'limeCream';
  for (const [a, b] of [[slab[0], slab[3]], [slab[3], slab[2]], [slab[2], slab[1]]]) {
    const { f, half } = faceOf(kit, a, b);
    f.panel(-half, half, Math.min(foot, -2.35), 0, 0);
    if (!detail) f.block(-half, half, -0.23, -0.025, 0, 0.12);
  }
  roofOver(kit, 1.94, z, 4.8, -0.01, e, 0.97, 0.32);
  roofOver(kit, t - 0.36, -3.27, 4.8, 0, e, 0.98, 0.32);
  hat(kit, x + 1.64, -1.635, 1.64, 1.635, 3.84, 5.57, 0.38, detail);
  if (detail === 2) return;
  kit.material = 'stoneDark';
  turned(kit, x + 1.64, -1.635, [[0.08, 5.48], [0.125, 5.72], [0, 5.88]], 5);
  // Pitched roof against the house and the exposed timber soffits in the corner.
  kit.material = 'timberDark';
  kit.box(0.13, -1.635, e - 0.12, e + 0.02, 4.76, 1.54);
  kit.box(3.43, -5.9, e - 0.12, e + 0.01, 1.29, 2.7);
  kit.material = 'lawn';
  kit.box(-1.48, -6.03, 0, 0.09, 3.24, 2.36);
  kit.material = 'hedge';
  for (const s of [-1, 1]) kit.box(-1.48 + s * 3.12, -6.03, 0.08, 0.37, 0.14, 2.3);
  clippedTree(kit, 0.18, -6.27, 0.05, 0.92, detail);
  if (detail === 1) return;
  kit.material = 'timber';
  for (let i = 0; i < 13; i++) kit.box(-4.57 + 0.75 * i, -1.64, e - 0.21, e - 0.115, 0.04, 1.53);
  for (let i = 0; i < 7; i++) kit.box(3.4, -3.54 - i * 0.78, e - 0.21, e - 0.115, 1.3, 0.04);
  // The capped garden wall in walls.ts runs level at 46.60 m above sea level.
  const p = (dx: number, dz: number): P => {
    const a = (180 - turn) * Math.PI / 180;
    return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];
  };
  const { f, half } = faceOf(kit, p(9.8, 0.6), p(5.4, -9.3));
  const strip = [p(9.8, 0.6), p(5.4, -9.3), [4.65,z], [4.65,0]] as const;
  deck(kit, strip, -0.035, 'lawn');
  kit.material = 'hedge';
  f.block(-half + 0.32, half - 0.3, -0.4, 0.68, -0.92, -0.33);
  for (let j = 0; j < 27; j++) {
    const u = -half + (j + 0.5) * 2 * half / 27;
    kit.material = 'doorGreen';
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, b = a + Math.PI / 4;
      const at = (t: number, r: number) => f.at(u + r * Math.cos(t), topAt(u) + 0.85 + r * Math.sin(t), 0.012);
      kit.quad(at(a, 0.17), at(a, 0.144), at(b, 0.144), at(b, 0.17), f.out);
    }
  }
  function topAt(u: number) {
    const q = f.at(u, 0, 0);
    return Math.max(1.09, ground(q.x, q.z) + 0.28);
  }
  kit.material = 'doorGreen';
  for (let i = 0; i < 54; i++) {
    const u = -half + i * half / 27, v = u + half / 27, h = topAt(u);
    f.panel(u - 0.019, u + 0.019, h, h + 1.15, 0);
    kit.tri(f.at(u - 0.053, h + 1.1, 0), f.at(u + 0.053, h + 1.1, 0), f.at(u, h + 1.24, 0), f.out);
    for (const y of [0.16, 1.02]) kit.quad(f.at(u, h + y, 0), f.at(v, topAt(v) + y, 0), f.at(v, topAt(v) + y + 0.045, 0), f.at(u, h + y + 0.045, 0), f.out);
  }
}

/** Couraça da Estrela. Three levels: consulting rooms, roof walk, well garden.
 * See Anjinho II, 1.8-12, 2.34-40, 3.87. The red additional floor on the 1942 application
 * is absent from both the 2003 air view and the 2008 photograph. */
const LOW = 8.15, HIGH = 15.48;
const HOUSE: P[] = [[-10, -29.6], [-13.6, -23.2], [-14.6, -15.9], [11.9, 0], [14.6, -4.1], [14.6, -6.8],
  [4.6, -14.6], [2.3, -20.5], [0.5, -22.3], [-3.6, -22.3]];
const VAULTS: P[] = [[-3.6, -22.3], [0.5, -22.3], [2.3, -20.5], [4.6, -14.6], [14.6, -6.8], [14.6, -3.9], [18.2, -0.9]];
const GARDEN: P[] = [...VAULTS, [17.2, -10.38], [13.35, -20.85], [-3.6, -20.85]];

/** A straight stair from low a to high b, including its sloping soffit and the two cheeks. */
export function flight(kit: MeshKit, a: P, b: P, bottom: number, top: number, w: number, detail: Detail, tiles = false) {
  const { f, half } = faceOf(kit, a, b), n = detail ? 1 : Math.round((top - bottom) / 0.175);
  const pos = (i: number, d: number, up = 0) => f.at(-half + 2 * half * i / n, bottom + (top - bottom) * i / n + up, d);
  const rise = (top - bottom) / n;
  kit.material = 'stone';
  for (let i = 0; i < n; i++) {
    const h = detail ? 0 : rise;
    kit.quad(pos(i, -w, h), pos(i + 1, -w), pos(i + 1, w), pos(i, w, h), UP);
    if (!detail) kit.quad(pos(i, -w), pos(i, w), pos(i, w, h), pos(i, -w, h), pos(0, 0).sub(pos(n, 0)));
  }
  kit.material = 'limeCream';
  kit.quad(pos(0, w, -0.3), pos(0, -w, -0.3), pos(n, -w, -0.3), pos(n, w, -0.3), DOWN);
  for (const s of [-1, 1]) {
    const normal = f.out.clone().multiplyScalar(s);
    kit.material = 'limeCream';
    kit.quad(pos(0, s*w, -0.3), pos(n, s*w, -0.3), pos(n, s*w, 0.18), pos(0, s*w, 0.18), normal);
    // the same cheek from the steps: the parapet has two faces and a top
    const inner = s * (w - 0.1), over = tiles ? 0.82 : 0.18, within = normal.clone().negate();
    kit.quad(pos(0, inner, -0.1), pos(n, inner, -0.1), pos(n, inner, over), pos(0, inner, over), within);
    kit.quad(pos(0, s*w, over), pos(n, s*w, over), pos(n, inner, over), pos(0, inner, over), UP);
    if (tiles) {
      kit.material = 'tileGlazed';
      kit.quad(pos(0, s*w, 0.18), pos(n, s*w, 0.18), pos(n, s*w, 0.82), pos(0, s*w, 0.82), normal);
      if (!detail) {
        kit.material = 'ochre';
        for (let i = 0; i < n; i++) for (const h of [0.35, 0.65]) {
          const d = s * (w + 0.006);
          kit.quad(pos(i + 0.5, d, h - 0.11), pos(i + 0.88, d, h), pos(i + 0.5, d, h + 0.11), pos(i + 0.12, d, h), normal);
        }
      }
    } else {
      kit.material = 'iron';
      kit.beam(pos(0, s*w, 1), pos(n, s*w, 1), 0.055, 0.065, UP);
      if (!detail) for (let i = 0; i <= n; i++) {
        const a = pos(i, s*w, 0.18), b = pos(i + 0.14, s*w, 0.18);
        const c = pos(i + 0.14, s*w, 1), d = pos(i, s*w, 1);
        kit.quad(a, b, c, d, normal);
        kit.quad(d, c, b, a, normal.clone().negate());
      }
    }
  }
}

function lowerHouse(kit: MeshKit, ground: Ground, detail: Detail) {
  const skin: Skin = { wall: 'limeCream', trim: 'stone', roof: 'paving' };
  const { f, half } = faceOf(kit, HOUSE[2], HOUSE[3]), foot = lowest(ground, [HOUSE[2], HOUSE[3]]);
  const bounds = [0, 2.55, 7.72, 10.96, 14.2, 17.44, 20.68, 23.92, 27.16, 29.08, 2 * half];
  for (let i = 1; i < bounds.length; i++) {
    const left = bounds[i-1] - half, right = bounds[i] - half, w = (right - left) / 2 - 0.56;
    const rows: Row[] = [];
    if (i !== 2 && i < 9) rows.push(window(2.34, 1.1, w, { bars: [4, 2], frame: 0.14 }));
    if (i < 9) rows.push(window(4.95, 1.74, i === 2 ? 0.97 : w, { bars: [3, 3], frame: 0.16, deep: true }));
    else if (i === 9) rows.push(window(3.42, 3.09, 0.57, { back: 'door', frame: 0.12 }));
    front(f, left, right, foot, LOW, rows, skin, detail, { n: i === 2 ? 2 : 1, cellar: false, inset: 0.19 });
    if (detail === 2) continue;
    kit.material = 'stone';
    f.block(left - 0.12, left + 0.12, foot, LOW - 0.4, 0, 0.1);
    if (i >= 9) continue;
    kit.material = 'limeCream';
    f.block(left - 0.185, left + 0.185, LOW, LOW + 0.86, -0.4, 0.05);
    const p = f.at(left, 0, -0.16);
    kit.material = 'stoneOld';
    finial(kit, p.x, p.z, LOW + 0.86, 0.79, detail, true);
  }
  if (detail < 2) {
    kit.material = 'stone';
    ledge(f, -half, half, LOW - 0.46, LOW, 0.29, detail);
    f.block(2.6 - half, 7.7 - half, -0.37, 3.86, 0, 0.12);
    kit.material = 'doorGreen'; f.panel(2.83 - half, 7.47 - half, -0.38, 3.59, 0.15);
    if (!detail) {
      kit.material = 'glass'; f.panel(2.83 - half, 7.47 - half, 2.24, 3.57, 0.17);
      kit.material = 'iron';
      for (let i = 0; i < 17; i++) f.panel(2.82 + i * 0.29 - half, 2.86 + i * 0.29 - half, 0, 3.57, 0.185);
    }
    kit.material = 'door'; f.panel(0.7 - half, 1.87 - half, -0.6, 1.98, 0.06);
    rail(f, -half, 7.72 - half, LOW, 0.85, -0.18, 'iron', detail, false);
  }
  kit.material = 'limeOld';
  f.block(7.72 - half, half, LOW, LOW + 0.72, -0.28, 0);
  const back = f.at(0, 0, -0.28);
  facade(kit, back.x, back.z, -f.out.x, -f.out.z).panel(-half, half - 7.72, LOW, LOW + 0.72, 0);
  for (const [a, b] of [[HOUSE[0], HOUSE[1]], [HOUSE[1], HOUSE[2]], [HOUSE[3], HOUSE[4]], [HOUSE[4], HOUSE[5]]]) {
    const e = faceOf(kit, a, b);
    e.f.panel(-e.half, e.half, lowest(ground, [a, b]), LOW + 0.72, 0);
    if (detail < 2) { e.f.block(-e.half, e.half, LOW, LOW + 0.72, -0.28, 0); const p = e.f.at(0, 0, -0.28); facade(kit, p.x, p.z, -e.f.out.x, -e.f.out.z).panel(-e.half, e.half, LOW, LOW + 0.72, 0); }
  }
  deck(kit, HOUSE, LOW, 'setts');
}

// Terrace coordinates are relative to the west garden, 5.8 m west and 8.3 m north
// of the full footprint's anchor. This keeps the roof plan independent of the outer garden.
export const estrelaTerraces: Builder = (kit, _it, ground, detail, year) => {
  askew(kit, { u: -5.8, v: -8.3, nx: 0, nz: 1 }, ground, (own, land) => terraces(own, land, detail, year));
};

function terraces(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  // Not present in the 1929 photograph. Its initial elevation is used provisionally for the 1934 snapshot.
  const lower = year >= 1934, landing = 11.03;
  if (lower) lowerHouse(kit, ground, detail);
  for (let i = 0; i + 1 < VAULTS.length; i++) {
    const { f, half } = faceOf(kit, VAULTS[i], VAULTS[i + 1]);
    const foot = Math.min(LOW, lowest(ground, [VAULTS[i], VAULTS[i + 1]]));
    const hole = (u: number, half: number, y0: number, spring: number, rise: number) => ({ u, half, y0, spring, rise });
    const holes = i === 2 ? [hole(-1.35, 0.62, landing, 13.42, 0.58), hole(0.97, 0.38, 12.77, 13.56, 0.32)]
      : i === 3 ? [hole(-0.88, lower ? 1.2 : 1.66, lower ? 12.48 : 10.52, 13.22, 0.47)] : [];
    kit.material = 'limeCream';
    if (detail === 2) {
      f.panel(-half, half, foot, HIGH + 0.1, 0);
      kit.material = 'dark'; for (const o of holes) f.fill(o, 0.1, 3);
      continue;
    }
    f.wall(-half, half, foot, HIGH - 0.08, holes, detail ? 4 : 9, { depth: 0.78, reveal: 'limeSand', back: 'dark' });
    kit.material = 'stoneOld'; f.block(-half, half, HIGH - 0.09, HIGH + 0.12, -0.28, 0.12);
    if (i >= 1 && i <= 3) rail(f, -half, half, HIGH + 0.12, 0.95, -0.12, 'iron', detail, false);
    if (lower && i === 2) {
      const p = f.at(-1.35, 0, 0.84), start = f.at(3.96, 0, 0.84), end = f.at(-0.6, 0, 0.84);
      kit.material = 'stone';
      f.block(-2.2, -0.56, landing - 0.27, landing, 0, 1.56);
      kit.box(p.x, p.z, LOW, landing, 0.49, 0.51);
      flight(kit, [start.x, start.z], [end.x, end.z], LOW, landing, 0.69, detail, true);
    }
  }
  // The return stair goes past the corner of the well garden. Two flights with a landing (1.10).
  if (lower && detail < 2) {
    flight(kit, [11.85, -2.17], [9.44, -6.68], LOW, 11.8, 0.64, detail, true);
    kit.material = 'stone';
    kit.box(9.46, -7.29, 11.47, 11.8, 1.06, 0.96);
    kit.box(9.46, -7.29, LOW, 11.5, 0.51, 0.46);
    const edge = facade(kit, 8.44, -7.29, -1, 0);
    rail(edge, -0.92, 0.92, 11.8, 1, 0, 'iron', detail, false);
    flight(kit, [10.26, -7.61], [14.89, -5.46], 11.8, HIGH, 0.66, detail);
    kit.material = 'paving'; kit.box(15.05, -5.4, HIGH - 0.3, HIGH, 0.75, 0.77);
  }
  deck(kit, GARDEN, HIGH, 'pathSand');
  // The raised garden to the right of the stair, above the bend in the Couraça.
  const east: P[] = [[12.2,-0.1], [17.3,4.5], [22.4,8.3], [27.7,7.63], [27.6,-4.32], [18,-1.23], [14.5,-4.1]];
  deck(kit, east, HIGH - 0.51, 'lawn');
  for (let i = 0; i < east.length; i++) {
    const { f, half } = faceOf(kit, east[i], east[(i + 1) % east.length]);
    kit.material = 'limeCream';
    f.panel(-half, half, Math.min(LOW, lowest(ground, east)), HIGH - 0.51, i < 4 ? -0.16 : 0);
    if (detail === 2 || i > 3) continue;
    kit.material = 'hedge';
    f.block(-half, half, HIGH - 0.55, HIGH + 0.18, -0.86, -0.41);
  }
  if (detail !== 2) for (const [x, z, s] of [[16.1,0.17,1.37],[20.86,2.38,1.1],[24.46,4,1.86],[22.75,0,1.27]])
    clippedTree(kit, x, z, HIGH - 0.51, s, detail);

  if (detail === 2) return;
  const bed: P[] = [[3.52, -19.28], [5.21, -14.92], [12.61, -9.43], [11.4, -14.83], [9.47, -19.32]];
  deck(kit, bed, HIGH + 0.045, 'lawn');
  for (const [x, z, s] of [[4.5,-18.48,1.02], [6.36,-15.18,0.63], [10.76,-12.01,1.07], [8.14,-18.47,0.57]]) clippedTree(kit, x, z, HIGH, s, detail);
  if (!detail) {
    for (let i = 1; i < bed.length; i++) {
      const { f, half } = faceOf(kit, bed[i-1], bed[i]);
      kit.material = 'hedge';
      f.block(-half, half, HIGH, HIGH + 0.39, -0.31, 0.03);
    }
    // Cistern disguised as a well. Iron lifting frame, stone lip and terracotta jar (3.87).
    const x = 8.44, z = -15.87, y = HIGH;
    kit.material = 'stoneOld';
    turned(kit, x, z, [[1.05,y], [1.05,y+0.12], [0.72,y+0.15], [0.7,y+0.91], [0.82,y+1], [0.82,y+1.12], [0.59,y+1.12], [0.59,y+0.33]], 10);
    kit.material = 'iron';
    for (const s of [-1,1]) kit.box(x + s * 0.83, z, y, y + 2.26, 0.038, 0.042);
    kit.box(x, z, y + 2.22, y + 2.29, 0.89, 0.046);
    kit.box(x, z, y + 0.82, y + 2.24, 0.015, 0.015);
    for (const s of [-1,1]) kit.beam(v3(x + s * 0.83, y + 1.87, z), v3(x + s * 0.47, y + 2.26, z), 0.035, 0.03, UP);
    kit.material = 'clay';
    turned(kit, x, z + 0.68, [[0.119,y+1.12],[0.2,y+1.32],[0.13,y+1.41],[0.145,y+1.51]], 7);
  }
}

/** estrelaCourtChapel: the chapel of about 1925 with the friars' gate of the 18th century, and the court it stands in, raised over the slope. After a photograph of about 1930 (sites/coimbra-timeline/images/alta/c1900-1938-door-of-the-estrela-college-on-a-newer-chapel-alta-305.jpg). */
export const estrelaCourtChapel: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, W = w / 2, E = 4.2, TOP = 6.6, near = detail === 0, f = facade(kit, 0, 0, 0, 1), foot = footOf(ground, [-W, -d, W, 0]);
  wing(kit, { box: [-W, -d, W, 0], eaves: E, rise: TOP - E, roof: 'gable', along: 'z', skin: SKIN, step: 4, cellar: false, foot, rows: [], faces: { l: [window(2.2, 1, 0.4)] } }, ground, detail);
  const COURT: P[] = [[-2.8, -15.1], [-2.8, 0], [2.3, 0], [2.3, 6.6], [-9.3, 10.3], [-11, -15.1]];
  deck(kit, COURT, -0.04, 'paving');
  const a = COURT[5], b = COURT[0], e = faceOf(kit, b, a);
  const cellar = Math.min(-3.85, lowest(ground, [a, b]));
  kit.material = 'limeSand';
  for (const i of [0, 2, 3, 4]) { const side = faceOf(kit, COURT[i + 1], COURT[i]); side.f.panel(-side.half, side.half, Math.min(-0.5, lowest(ground, [COURT[i], COURT[i + 1]])), -0.04, 0); }
  const vaults = [-2.64, 0, 2.64].map(u => ({ u, y0: -3.61, spring: -1.94, rise: 1.04, half: 1.025 }));
  e.f.wall(-e.half, e.half, cellar, 0.9, detail === 2 ? [] : vaults, near ? 10 : 4, { depth: 1.5, reveal: 'brick', back: 'timberDark' });
  // its parapet from the court
  { const p = e.f.at(0, 0, near ? -0.32 : 0); kit.material = 'limeSand'; facade(kit, p.x, p.z, -e.f.out.x, -e.f.out.z).panel(-e.half, e.half, -0.04, near ? 1.03 : 0.9, 0); }
  if (near) {
    kit.material = 'stone';
    for (const o of vaults) e.f.surround(o, 0.14, 0.065, 10);
    e.f.block(-e.half, e.half, 0.9, 1.03, -0.32, 0.1);
  }
  if (detail === 2) { kit.material = 'door'; f.panel(-0.8, 0.8, 0, 2.6, 0.1); return; }
  kit.material = 'stone';
  for (const s of [-1, 1]) f.block(s > 0 ? W - 0.5 : -W, s > 0 ? W : -W + 0.5, 0, E - 0.2, 0, 0.07);
  shaped(f, 0, [[W + 0.2, E - 0.05], [0, TOP + 0.25]], -0.3, 0.12); kit.material = 'white'; shaped(f, 0, [[W - 0.3, E - 0.05], [0, TOP - 0.15]], 0, 0.125);
  kit.material = 'stone'; crossOn(f, 0, TOP + 0.2, 1.5, -0.1, detail);
  // the friars' gate: a basket arch between piers with bulbs, the arms between scrolls, a curved gable
  const arch = { u: 0, half: 0.95, y0: 0, spring: 2.15, rise: 0.6 }, n = near ? 8 : 4;
  kit.material = 'door'; f.fill(arch, 0.05, n);
  kit.material = 'stoneOld'; f.surround(arch, 0.22, 0.12, n);
  if (near) {
    for (const s of [-1, 1]) {
      const c = 0.47 * s;
      kit.material = 'timber';
      for (const y of [0.19, 1.18]) {
        f.block(c - 0.365, c + 0.365, y, y + 0.88, 0.04, 0.075);
        kit.material = 'door';
        f.panel(c - 0.27, c + 0.27, y + 0.1, y + 0.79, 0.079);
        kit.material = 'timber';
      }
      kit.material = 'iron';
      for (const h of [0.34, 1.88]) f.block(c - 0.33, c + 0.33, h, h + 0.043, 0.082, 0.106);
      f.block(0.13 * s - 0.041, 0.13 * s + 0.041, 1, 1.22, 0.09, 0.163);
    }
    kit.material = 'timberDark';
    f.panel(-0.02, 0.02, 0, 2.74, 0.086);
    kit.material = 'stone';
    f.block(-1.27, 1.27, -0.07, 0.05, 0, 0.32);
    kit.material = 'stoneOld';
  }
  for (const s of [-1, 1]) { pilaster(f, s * 1.45, 0.2, 0, 2.9, 0.2, detail); const p = f.at(s * 1.45, 0, 0.12); turned(kit, p.x, p.z, [[0.16, 3], [0.28, 3.2], [0.1, 3.5], [0.2, 3.65], [0, 4.1]], near ? 7 : 4); }
  f.block(-1.7, 1.7, 2.85, 3, 0, 0.25); shaped(f, 0, [[0.95, 3], [0.6, 3.3], [0.7, 3.8], [0.9, 4.15]], 0, 0.12); shaped(f, 0, round(1.05, 4.15, 0.5, n), 0, 0.3);
  if (near) { kit.material = 'stone'; shaped(f, 0, [[0.2, 3.1], [0.42, 3.4], [0.42, 3.9], [0.2, 4.05]], 0.1, 0.2); swept(kit, ngon(f.at(0, 0, 0.15).x, f.at(0, 0, 0.15).z, 0.1, 6), [[0, 4.6], [0, 4.8]], true); crossOn(f, 0, 4.7, 0.75, 0.15, detail); }
};

export const ESTRELA_KINDS: Record<string, Builder> = { estrelaPalace, estrelaPorch, estrelaTerraces, estrelaCourtChapel };
