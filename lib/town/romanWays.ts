import type { Street } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Path } from './walls.ts';

// What lies on the streets of Aeminium about 100.
//   The drain: under the main street from east to west ran a vaulted sewer 1.6 to 1.7 m high and 0.8 m wide (Acero Pérez 2019, PDF 14; Alarcão 2008, pp. 58-59,
//     who has it in the middle of the street). KNOWN. Its cover stones in the paving and the inlets by the kerb are an assumption.
//   The stepping stones: an assumption after other Roman towns. Neither Aeminium nor the books on Conimbriga in the library have them.
//   The benches by the forum: an assumption.
type Bed = (x: number, z: number) => number;
type P = readonly [number, number];
const UP = v3(0, 1, 0), RIM = 0.32;
export const sewered = (id: string) => id.startsWith('decumanus-maximus');

/** Places along a main street where a walker crosses it: beside each street that ends on it, at least 24 m from one another and 4 m from its ends. */
export function crossings(way: Street, path: Path, others: readonly Street[]): number[] {
  if (!sewered(way.id) && way.id !== 'cardo-maximus') return [];
  const out: number[] = [];
  for (const o of others) if (o.id !== way.id && o.kind !== 'square' && o.line.length > 1 && !sewered(o.id)) for (const end of [o.line[0], o.line.at(-1)!]) {
    const { s } = path.nearest([end[0], end[1]]), p = path.spot(s); if (Math.hypot(p.x - end[0], p.z - end[1]) > way.width / 2 + 1) continue;
    const at = [s + o.width / 2 + 0.9, s - o.width / 2 - 0.9].find((t) => t > 4 && t < path.length - 4); if (at !== undefined) out.push(at);
  }
  return out.sort((a, b) => a - b).filter((s, i, all) => !i || all.slice(0, i).every((t) => s - t > 24));
}

/** A stone with its top along the street: `u` across it, `s` along, half its sizes, `h` over the paving. */
function stone(kit: MeshKit, path: Path, bed: Bed, s: number, u: number, along: number, across: number, h: number, sides: boolean) {
  const at = (a: number, b: number, y: number) => { const p = path.spot(s + a), x = p.x + p.nx * (u + b), z = p.z + p.nz * (u + b); return v3(x, bed(x, z) + y, z); };
  const ring: P[] = [[-along, -across], [along, -across], [along, across], [-along, across]], top = ring.map(([a, b]) => at(a, b, h));
  kit.quad(top[0], top[1], top[2], top[3], UP); if (!sides) return;
  const m = at(0, 0, 0);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, out = top[i].clone().lerp(top[j], 0.5).sub(m).setY(0).normalize(); kit.quad(at(...ring[i], -0.1), at(...ring[j], -0.1), top[j], top[i], out); }
}

export function romanStreet(kit: MeshKit, way: Street, path: Path, bed: Bed, detail: Detail, others: readonly Street[], free: (x: number, z: number) => boolean) {
  const edge = way.width / 2 - RIM, clear = (s: number) => { const p = path.spot(s); return free(p.x, p.z); };
  kit.material = 'stoneOld';
  const walk = crossings(way, path, others).filter(clear);
  for (const s of walk) { const n = Math.floor((edge * 2 - 0.3) / 1.02), from = -(n - 1) * 0.51; for (let k = 0; k < n; k++) stone(kit, path, bed, s, from + k * 1.02, 0.42, 0.3, 0.19, true); }
  if (detail || !sewered(way.id)) return;
  for (let s = 1; s < path.length - 1; s += 1.3) if (clear(s) && !walk.some((t) => Math.abs(t - s) < 1.2)) stone(kit, path, bed, s, 0, 0.63, 0.5, 0.018, false);
  for (let s = 9; s < path.length - 4; s += 17) if (clear(s) && !walk.some((t) => Math.abs(t - s) < 1.6)) {
    const p = path.spot(s), height = (u: number) => bed(p.x + p.nx * u, p.z + p.nz * u), side = height(edge) < height(-edge) ? 1 : -1, u = side * (edge - 0.36);
    kit.material = 'stoneDark'; stone(kit, path, bed, s, u, 0.42, 0.32, 0.02, false);
    kit.material = 'dark'; for (const a of [-0.22, 0, 0.22]) stone(kit, path, bed, s + a, u, 0.035, 0.21, 0.032, false);
    kit.material = 'stoneOld';
  }
}

/** Plain benches of stone along the outer edge of the place before the forum, clear of the street that crosses it. */
export const BENCHES: readonly P[] = [[-25.6, 1.6], [-27.9, -5.3], [-14.3, 35.6]];
export function forumBenches(kit: MeshKit, bed: Bed) {
  const l = Math.hypot(20, 60), tx = 20 / l, tz = 60 / l;
  for (const [x, z] of BENCHES) {
    const box = (a0: number, a1: number, b: number, y0: number, y1: number) => {
      const y = Math.max(bed(x, z), bed(x + tx * 0.9, z + tz * 0.9), bed(x - tx * 0.9, z - tz * 0.9)), c = ([[a0, -b], [a1, -b], [a1, b], [a0, b]] as const).map(([a, d]) => [x + tx * a + tz * d, z + tz * a - tx * d] as const), m = c.reduce(([p, q], [r, s]) => [p + r / 4, q + s / 4] as const, [0, 0] as readonly [number, number]);
      const up = (i: number, h: number) => v3(c[i][0], y + h, c[i][1]); kit.quad(up(0, y1), up(1, y1), up(2, y1), up(3, y1), UP); kit.quad(up(0, y0), up(1, y0), up(2, y0), up(3, y0), v3(0, -1, 0));
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(up(i, y0), up(j, y0), up(j, y1), up(i, y1), v3((c[i][0] + c[j][0]) / 2 - m[0], 0, (c[i][1] + c[j][1]) / 2 - m[1]).normalize()); }
    };
    kit.material = 'stoneOld'; for (const a of [-0.68, 0.68]) box(a - 0.14, a + 0.14, 0.17, -0.3, 0.36); kit.material = 'stone'; box(-0.95, 0.95, 0.23, 0.36, 0.47);
  }
}
