import type { Street } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Path } from './walls.ts';
import { sewered } from './romanWays.ts';

// The streets and the empty plots of Aeminium about 650. Nothing is known of them in the town itself. In Conimbriga, 15 km off, the paving was last mended in the
// 4th century, rubbish pits were dug outside the walls of a house, pits for grain and slight buildings came where a house had fallen, and Roman stones were
// built into later walls (Conimbriga diripitur, PDF 21, 150, 178, 187, 277-289, 313). So here, every place an assumption: holes in the slabs filled with earth,
// Roman stones put by against house walls, kitchen gardens on plots whose houses are gone since 100 (the fig trees on them are in data/greens.json).
type Bed = (x: number, z: number) => number;
type P = readonly [number, number];
const UP = v3(0, 1, 0);
const roll = (n: number, k: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(k + 17, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x27d4eb2d); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; };

/** Where slabs are gone: how far along, how far from the middle, how long and how wide, m. */
export function holes(way: Pick<Street, 'id' | 'width'>, length: number): { s: number; u: number; a: number; b: number; n: number }[] {
  if (!sewered(way.id) && way.id !== 'cardo-maximus') return [];
  const out = [], edge = way.width / 2;
  for (let s = 5, n = way.id.length * 31; s < length - 4; n++) {
    const b = 0.5 + 0.9 * roll(n, 1), a = 0.7 + 1.5 * roll(n, 2);
    out.push({ s, u: (roll(n, 3) * 2 - 1) * (edge - b - 0.25), a, b, n }); s += 5 + 11 * roll(n, 4);
  }
  return out;
}

/** Holes in the paving, earth trodden into them, and here and there a slab on end beside. `bed` is the top of the slabs. */
export function lateStreet(kit: MeshKit, way: Street, path: Path, bed: Bed, detail: Detail, free: (x: number, z: number) => boolean) {
  for (const { s, u, a, b, n } of holes(way, path.length)) {
    const at = (da: number, du: number, y: number) => { const p = path.spot(s + da), x = p.x + p.nx * (u + du), z = p.z + p.nz * (u + du); return v3(x, bed(x, z) + y, z); }, c = at(0, 0, 0.03);
    if (!free(c.x, c.z)) continue;
    const many = detail ? 7 : 11, ring = (k: number, y: number) => Array.from({ length: many }, (_, i) => { const t = 2 * Math.PI * i / many, r = k * (0.72 + 0.4 * roll(n, 20 + i)); return at(Math.cos(t) * a * r, Math.sin(t) * b * r, y); });
    const inner = ring(0.55, 0.026), outer = ring(1, 0.014); kit.material = 'earth';
    for (let i = 0; i < many; i++) { const j = (i + 1) % many; kit.tri(c, inner[i], inner[j], UP); kit.quad(inner[i], outer[i], outer[j], inner[j], UP); }
    if (detail || roll(n, 5) > 0.55) continue;
    // a slab lifted out of its place, askew on the edge of the hole
    const t = roll(n, 6) * Math.PI, da = a * 0.8, du = (u > 0 ? -1 : 1) * b * 0.6, w = 0.34 + 0.16 * roll(n, 7), d = 0.26, turn = (p: number, q: number, y: number) => at(da + Math.cos(t) * p - Math.sin(t) * q, du + Math.sin(t) * p + Math.cos(t) * q, y);
    const base: P[] = [[-w, -d], [w, -d], [w, d], [-w, d]], top = base.map(([p, q]) => turn(p, q, p > 0 ? 0.15 : 0.07)), low = base.map(([p, q]) => turn(p, q, -0.05));
    kit.material = 'slabWorn'; solid(kit, low, top);
  }
}

/** A body with a ring for its foot and one for its top. */
function solid(kit: MeshKit, low: V3[], top: V3[]) {
  const m = low.reduce((q, p) => q.add(p), v3(0, 0, 0)).multiplyScalar(1 / low.length);
  if (top.length === 4) kit.quad(top[0], top[1], top[2], top[3], UP); else for (let i = 1; i + 1 < top.length; i++) kit.tri(top[0], top[i], top[i + 1], UP);
  for (let i = 0; i < low.length; i++) { const j = (i + 1) % low.length; kit.quad(low[i], low[j], top[j], top[i], low[i].clone().add(low[j]).multiplyScalar(0.5).sub(m).setY(0).normalize()); }
}

/** Roman stones put by against a wall: where, which way the wall runs (as the turn of its house), and of what sort. */
export const STONES: readonly (readonly [number, number, number, 'blocks' | 'drum' | 'cornice'])[] = [
  [27, 45.7, 339, 'blocks'], [78.8, 30.6, 348, 'drum'], [134.5, 12.5, 167, 'cornice'], [161.6, 11.9, 347, 'blocks'], [211.2, -5.1, 167, 'drum'],
  [-47.5, 24.4, 358, 'cornice'], [-77.5, 18.6, 181, 'drum'], [-130.7, 18.3, 180, 'blocks'], [-221.2, 32.6, 354, 'blocks'], [-299.9, 24.7, 12, 'cornice'],
  [30.4, -45.1, 36, 'drum'], [70, 78.1, 80, 'blocks'], [87.1, 152.2, 72, 'cornice'], [113, 217.4, 251, 'blocks'],
];
function pile(kit: MeshKit, bed: Bed, [x, z, turn, kind]: (typeof STONES)[number], detail: Detail) {
  const a = turn * Math.PI / 180, tx = Math.cos(a), tz = Math.sin(a), at = (u: number, v: number, y: number) => v3(x + tx * u + tz * v, y, z + tz * u - tx * v);
  const land = Math.min(...[-0.6, 0, 0.6].map((u) => bed(x + tx * u, z + tz * u)));
  const box = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) => { const r = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const; solid(kit, r.map(([u, v]) => at(u, v, land + y0)), r.map(([u, v]) => at(u, v, land + y1))); };
  kit.material = 'stoneOld';
  if (kind === 'blocks') { box(-0.72, 0.12, -0.28, 0.24, -0.2, 0.42); box(0.18, 0.8, -0.24, 0.2, -0.2, 0.36); if (detail < 2) box(-0.5, 0.2, -0.24, 0.16, 0.42, 0.78); return; }
  if (kind === 'cornice') { box(-0.6, 0.55, -0.26, 0.1, -0.2, 0.2); box(-0.6, 0.55, -0.26, 0.17, 0.2, 0.28); box(-0.6, 0.55, -0.26, 0.26, 0.28, 0.4); return; }
  // the drum of a column, lying along the wall
  const n = detail ? 8 : 14, r = 0.27, rim = (u: number) => Array.from({ length: n }, (_, i) => { const t = 2 * Math.PI * (i + 0.5) / n; return at(u, Math.cos(t) * r, land + r - 0.04 + Math.sin(t) * r); });
  const p = rim(-0.62), q = rim(0.58), along = v3(tx, 0, tz);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, t = 2 * Math.PI * (i + 1) / n; kit.quad(p[i], p[j], q[j], q[i], v3(tz * Math.cos(t), Math.sin(t), -tx * Math.cos(t))); }
  for (let i = 1; i + 1 < n; i++) { kit.tri(p[0], p[i], p[i + 1], along.clone().negate()); kit.tri(q[0], q[i], q[i + 1], along); }
}

/** Plots whose houses of 100 are gone by 650, as in the town's data: middle of the front, turn, width, depth. */
export const GARDENS: readonly { id: string; of: number; at: P; turn: number; w: number; d: number }[] = [
  { id: 'decumanus-maximus-east', of: 1821114558, at: [108.5, 17.81], turn: 167.5, w: 13.47, d: 15.89 },
  { id: 'cardo-maximus', of: 1310347890, at: [79.16, 103.27], turn: 259.7, w: 13.46, d: 20.65 },
  { id: 'decumanus-maximus-west-low', of: 1176532085, at: [-311.86, 22.72], turn: 11.9, w: 6.47, d: 10.34 },
  { id: 'via-olisipo-bracara--20', of: 304538459, at: [-338.95, -52.98], turn: 83.4, w: 9.02, d: 13.57 },
];
function garden(kit: MeshKit, land: Bed, { of, at: [x, z], turn, w, d }: (typeof GARDENS)[number], detail: Detail) {
  const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number, y: number) => { const px = x + c * u - s * v, pz = z + s * u + c * v; return v3(px, land(px, pz) + y, pz); };
  const beds = Math.max(1, Math.floor((w - 1.4) / 1.7)), from = -(beds - 1) * 0.85, long = d * 0.62, parts = detail ? 5 : Math.ceil(long / 0.8);
  for (let k = 0; k < beds; k++) {
    const u = from + k * 1.7, v0 = 1.6 + 0.5 * roll(of, k), line = (b: number, y: number) => Array.from({ length: parts + 1 }, (_, i) => at(u + b, v0 + long * i / parts, y));
    const l0 = line(-0.55, -0.04), l1 = line(-0.4, 0.13), r1 = line(0.4, 0.13), r0 = line(0.55, -0.04), side = v3(c, 0, s);
    kit.material = 'bedEarth';
    for (let i = 0; i < parts; i++) { kit.quad(l1[i], r1[i], r1[i + 1], l1[i + 1], UP); kit.quad(l0[i], l1[i], l1[i + 1], l0[i + 1], side.clone().negate().setY(0.8).normalize()); kit.quad(r1[i], r0[i], r0[i + 1], r1[i + 1], side.clone().setY(0.8).normalize()); }
    for (const [e, n] of [[0, 1], [parts, -1]] as const) kit.quad(l0[e], l1[e], r1[e], r0[e], v3(s * n, 0.2, -c * n).normalize());
    if (detail > 1) continue;
    // low plants in two rows, a few places bare: each a tuft of leaves that bend outwards
    for (let v = v0 + 0.35, i = 0; v < v0 + long - 0.2; v += detail ? 0.75 : 0.48, i++) for (const row of [-0.2, 0.2]) {
      const q = roll(of + k * 97, i * 2 + (row > 0 ? 1 : 0)); if (q < 0.18) continue;
      const tall = k % 3 === 0, r = (tall ? 0.16 : 0.24) * (0.75 + 0.4 * q), h = (tall ? 0.34 : 0.13) * (0.75 + 0.4 * q), blades = detail ? 4 : 6;
      const spot = (t: number, out: number, y: number) => at(u + row + Math.cos(t) * out, v + Math.sin(t) * out, 0.12 + y), root = spot(0, 0, 0);
      kit.material = k % 2 ? 'hedge' : 'leaf';
      for (let b = 0; b < blades; b++) {
        const t = q * 7 + b * 2 * Math.PI / blades, l = spot(t - 0.5, r * 0.6, h), o = spot(t + 0.5, r * 0.6, h), tip = spot(t, r, h * 0.55), m = spot(t, r * 0.6, h).sub(root).setY(0).normalize();
        kit.tri(root, l, o, m.clone().multiplyScalar(-0.5).setY(1).normalize()); kit.tri(l, tip, o, m.clone().multiplyScalar(0.6).setY(1).normalize());
      }
    }
  }
}

/** What lies beside a street: each thing is drawn with the one street nearest to it. */
export function besideLate(kit: MeshKit, way: Street, path: Path, land: Bed, detail: Detail) {
  for (const g of GARDENS) if (g.id === way.id) garden(kit, land, g, detail);
  for (const stone of STONES) if (path.nearest([stone[0], stone[1]]).away < way.width / 2 + 2) pile(kit, land, stone, detail);
}
