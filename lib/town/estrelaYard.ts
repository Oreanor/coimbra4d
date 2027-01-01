import type { House } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

/**
 * Couraça da Estrela 5804, 2026: no dwelling but the flat lid over the back of a parking yard, which lies as low as the avenue.
 * The orthophotos of 2021 and 2024 show one dark plain slab, 54 laser returns of 2024 put it at 25.08 m. Its front is not seen from
 * any street, so its walls are left plain. The drawn land, in cells of 14.6 m, covers most of it: the yard is cut into the slope.
 */
const SEED = 1420928906, TOP = 25.08, YARD = 21.9;
export const isEstrelaSlab = (h: House) => h.seed === SEED && h.front?.profile?.eaves === TOP;

export function estrelaSlab(kit: MeshKit, h: House) {
  const ring = h.outline!, n = ring.length, cx = ring.reduce((s, p) => s + p[0], 0) / n, cz = ring.reduce((s, p) => s + p[1], 0) / n;
  const turn = Math.sign(ring.reduce((s, p, i) => { const q = ring[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  const shape = ring.map((p) => [p[0] - cx, p[1] - cz] as [number, number]);
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], out = v3((b[1] - a[1]) * turn, 0, (a[0] - b[0]) * turn);
    for (const [matter, y0, y1] of [['limeOld', YARD, TOP - 0.22], ['stoneDark', TOP - 0.22, TOP]] as const) {
      kit.material = matter; kit.quad(v3(a[0], y0, a[1]), v3(b[0], y0, b[1]), v3(b[0], y1, b[1]), v3(a[0], y1, a[1]), out);
    }
  }
  kit.material = 'stoneDark';
  for (const [i, j, k] of triangles(shape)) kit.tri(v3(ring[i][0], TOP, ring[i][1]), v3(ring[j][0], TOP, ring[j][1]), v3(ring[k][0], TOP, ring[k][1]), v3(0, 1, 0));
}

/**
 * Couraça da Estrela 7070, 2026, off the street photographs of August 2025 (library/coimbra/photos/commons/couraca-da-estrela, 04, 10, 11):
 * one tall storey to the street, a stone cornice in three steps, tall windows under flat arches, a dark foot that follows the slope.
 * Two of the three windows are seen; the third, at the low end, is put by their distance.
 */
const HOUSE = 640699463;
export function estrelaHouse(kit: MeshKit, h: House, detail: Detail) {
  if (h.seed !== HOUSE || h.front?.wall !== 'limeTan' || !h.outline) return;
  const [a, b] = h.outline, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (a[1] - b[1]) / l, nz = (b[0] - a[0]) / l;
  const f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz), half = l / 2, eaves = h.front.profile!.eaves;
  // the street climbs from the low end by the corner house to the stair beside the yard
  const up = f.at(1, 0, 0).x > f.at(0, 0, 0).x ? 1 : -1, foot = (u: number) => 38.55 + up * u / half * .5;
  kit.material = 'limeDark'; kit.quad(f.at(-half, 35, .05), f.at(half, 35, .05), f.at(half, foot(half), .05), f.at(-half, foot(-half), .05), f.at(0, 0, 1).sub(f.at(0, 0, 0)));
  if (detail === 2) { kit.material = 'glass'; for (const u of [-3, 0, 3]) f.panel(u - .5, u + .5, 39.35, 41.3, .05); return; }
  // the tiles go out over the cornice and lie on its edge (photographs 10 and 11)
  kit.material = 'stone';
  for (const [y0, y1, out] of [[-1.05, -.9, .1], [-.9, -.55, .06], [-.55, -.41, .2], [-.41, -.29, .32]]) f.block(-half, half, eaves + y0, eaves + y1, 0, out);
  // the corners in dressed blocks one over another, all of one width, with open joints (photographs 04 and 07)
  for (const s of [-1, 1]) {
    const u0 = s > 0 ? half - .5 : -half, y0 = foot(s * half), rows = Math.round((eaves - 1.05 - y0) / .42), step = (eaves - 1.05 - y0) / rows;
    f.block(u0, u0 + .5, y0, eaves - 1.05, 0, .055);
    if (detail === 0) for (let i = 0; i < rows; i++) f.block(u0, u0 + .5, y0 + i * step + .02, y0 + (i + 1) * step - .02, .055, .1);
  }
  for (const u of [-3, 0, 3]) {
    const o = { u, half: .5, y0: 39.35, spring: 41.05, rise: .25 };
    kit.material = 'stone'; f.fill({ ...o, half: .69, y0: 39.35, spring: 41.12, rise: .37 }, .06, detail ? 4 : 8); f.block(u - .78, u + .78, 39.17, 39.35, 0, .16);
    kit.material = 'timber'; f.fill(o, .08, detail ? 4 : 8);
    kit.material = 'glass'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) f.panel(u + s * .24 - .18, u + s * .24 + .18, 39.45 + i * .52, 39.45 + i * .52 + .46, .1);
  }
}

/** the yard's plan turns inwards at one corner: ears cut off one by one */
function triangles(p: [number, number][]) {
  const cross = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const s = Math.sign(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0)), left = p.map((_, i) => i), out: [number, number, number][] = [];
  while (left.length > 3) {
    const at = left.findIndex((_, m) => {
      const [i, j, k] = [left[(m + left.length - 1) % left.length], left[m], left[(m + 1) % left.length]];
      return cross(p[i], p[j], p[k]) * s > 1e-6 && left.every((q) => q === i || q === j || q === k || !(cross(p[i], p[j], p[q]) * s >= 0 && cross(p[j], p[k], p[q]) * s >= 0 && cross(p[k], p[i], p[q]) * s >= 0));
    });
    if (at < 0) break;
    out.push([left[(at + left.length - 1) % left.length], left[at], left[(at + 1) % left.length]]); left.splice(at, 1);
  }
  out.push([left[0], left[1], left[2]]);
  return out;
}
