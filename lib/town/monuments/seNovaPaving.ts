import * as THREE from 'three';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { inRing } from '../../../src/geometry/planar.ts';
import type { Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { drape } from '../draped.ts';
import { pathOf } from '../walls.ts';

// Largo da Feira dos Estudantes before the New Cathedral: pale setts with dark courses round a loop of asphalt, as in front of Porta Férrea.
//   KNOWN: today's lines, off the air photograph of 2025 (0.5 m a pixel), to about half a metre; the courses lie 1.3 m apart there. The postcards delcampe-2414384829
//     and 441036733 show the same pale ground with curved dark lines before the college and the church, and the lamps, in the time of the scene of 1960.
//   GUESS: that the loop, its island and the two beds of grass by the Faculty of Medicine had today's outline in 1960: its roof hides them on the postcards.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1209. Metres from the forum, x east and z south.
const UP = v3(0, 1, 0);
const line = (...n: number[]): P[] => Array.from({ length: n.length / 2 }, (_, i): P => [n[2 * i], n[2 * i + 1]]);
/** The kerb round the asphalt, from Rua dos Estudos along the college and the church, round the loop and back. */
export const KERB = line(158.4, -38.6, 152, -37.6, 146, -36.7, 140, -35.6, 134, -34.4, 130, -33.3, 127, -32.2, 124.4, -30.7, 122, -28.7, 120, -26.2, 118.4, -23.2, 117.2, -20.4, 115.9, -18.1, 114, -16.5, 111.5, -15.7, 106, -14.7, 100, -13.7, 95.5, -12.8, 93, -11.7, 91.3, -9.9, 90.5, -7.5,
  90.4, -4, 90.6, 2, 91, 8, 91.6, 12.5, 92.7, 15.8, 94.8, 18, 97.8, 19.2, 101.5, 19.3, 108, 18.5, 116, 17.3, 124, 16, 128, 14.8, 131.2, 12.6, 134, 9.2, 136.2, 5.4, 137.2, 1.5, 137.1, -3, 136.3, -6.6, 134.6, -9, 131.6, -11, 129.3, -12.6, 128.3, -15, 128.5, -17.6, 129.9, -19.8, 132.5, -21.2, 137, -22.3, 143, -23.6, 150, -25, 159.8, -26.9);
/** The island in the middle of the loop. */
export const ISLAND = line(106, -4.8, 112, -5.1, 116.6, -4.6, 118.9, -2.8, 119.6, 0, 119, 2.8, 117, 4.6, 112, 5.1, 106.5, 5, 104, 3.8, 103, 1.4, 102.9, -1.6, 103.8, -3.8);
/** The far side of the setts: Rua dos Estudos, the college, the church, the head of the grass bank, the two wings of Medicine. */
const WALLS = line(158.3, -46.6, 153, -47, 111, -39, 112, -30, 84, -24, 81, -31, 76, -28.5, 79.4, -6, 86.7, 37.5, 90, 39.6, 153, 32.2, 143.5, 8, 138.6, -14, 160, -19);
/** Grass along the north wing and in the corner of the two. */
export const BEDS = [line(97.6, 30.6, 136.2, 23, 143.4, 30.4, 96.6, 36.4), line(141.4, 18.8, 147.6, 13.5, 150.4, 14, 152.2, 27.2, 149.2, 26.4)];
export const COURSE = 1.3;
const RING: P[] = [...KERB, ...WALLS.toReversed()], LOOP: P[] = [...KERB];

/** The strip behind the head of the bank lies on the level plate of seNovaTerrace.ts: its frame, how far the plate goes, and its height. */
const turn = 260.3 * Math.PI / 180, PLATE = { at: [71.65, 7.5] as P, x: [-34, 31.5], z: [-22, -9.8], y: 96.82 };
const inPlate = ([x, z]: P): P => { const [a, b] = [x - PLATE.at[0], z - PLATE.at[1]], c = Math.cos(turn), s = Math.sin(turn); return [-(a * c + b * s), a * s - b * c]; };
/** How far a place lies inside the plate past its eastern edge; negative: outside. */
export const onPlate = (p: P) => { const [x, z] = inPlate(p); return x < PLATE.x[0] || x > PLATE.x[1] || z > PLATE.z[1] + 0.3 ? -1 : z - PLATE.z[0]; };

/** The dark courses: at every 1.3 m from the kerb, as far as there are setts. */
export const COURSES: readonly P[][] = (() => {
  const way = pathOf(KERB), n = Math.ceil(way.length), out: P[][] = [[]];
  for (let k = 0; k < 11; k++) {
    const d = 0.1 + k * COURSE; out.push([]);
    for (let i = 0; i <= n; i++) {
      const q = way.spot(way.length * i / n), p: P = [q.x + q.nx * d, q.z + q.nz * d], near = way.nearest(p).away;
      if (inRing(p[0], p[1], RING) && near > d - 0.12 && !BEDS.some((b) => inRing(p[0], p[1], b))) out.at(-1)!.push(p); else if (out.at(-1)!.length) out.push([]);
    }
  }
  return out.filter((w) => w.length > 3);
})();

/** `bed`: the square's own surface. */
export function seNovaPaving(kit: MeshKit, bed: Ground, detail: Detail) {
  const lift = [0.1, 0.13, 0.2][detail], cell = [4, 8, 20][detail], level: Ground = (x, z) => Math.max(PLATE.y, bed(x, z)), high = (p: P) => (onPlate(p) > 0 ? level : bed)(...p), at = (p: P, h: number) => v3(p[0], high(p) + lift + h, p[1]);
  /** An area: on the plate not lower than it, with the land beyond it. */
  const lay = (ring: readonly P[], h: number) => {
    for (const face of THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), [])) {
      const t = face.map((i) => ring[i]), side = (keep: 1 | -1) => t.flatMap((p, i): P[] => { const q = t[(i + 1) % 3], a = (inPlate(p)[1] - PLATE.z[0]) * keep, b = (inPlate(q)[1] - PLATE.z[0]) * keep, k = a / (a - b); return [...(a >= 0 ? [p] : []), ...((a > 0 && b < 0) || (a < 0 && b > 0) ? [[p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k] as P] : [])]; });
      const [west, east] = [side(1), side(-1)];
      if (west.length > 2) drape(kit, west, (x, z) => level(x, z) + lift + h, cell);
      if (east.length > 2) drape(kit, east, (x, z) => bed(x, z) + lift + h, cell);
    }
  };
  /** A band along a course, `o` metres beside it, `w` broad. */
  const band = (way: readonly P[], o: number, w: number, h: number) => {
    const off = way.map(([x, z], i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [o - w / 2, o + w / 2].map((k): P => [x - dz / l * k, z + dx / l * k]); }), pace = detail ? 4 : 2;
    for (let i = 0; i + 1 < off.length; i += pace) { const j = Math.min(off.length - 1, i + pace); kit.quad(at(off[i][0], h), at(off[j][0], h), at(off[j][1], h), at(off[i][1], h), UP); }
    return off;
  };
  kit.material = 'asphalt'; lay(LOOP, -0.06);
  kit.material = 'setts'; lay(RING, 0); lay(ISLAND, 0);
  kit.material = 'lawn'; for (const b of BEDS) lay(b, 0.04);
  if (detail === 2) return;
  const fine = (ring: readonly P[], pace: number) => { const w = pathOf(ring as P[]), n = Math.ceil(w.length / pace); return Array.from({ length: n + 1 }, (_, i): P => { const q = w.spot(w.length * i / n); return [q.x, q.z]; }); };
  kit.material = 'stone';
  for (const ring of [KERB, [...ISLAND.toReversed(), ISLAND.at(-1)!]]) { const stones = band(fine(ring, 1), 0, 0.28, 0.02); for (let i = 0; i + 2 < stones.length; i += 2) for (const s of [0, 1]) { const [a, b] = [at(stones[i][s], 0.02), at(stones[i + 2][s], 0.02)], n = v3(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(s ? -1 : 1); kit.quad(v3(a.x, a.y - lift - 0.05, a.z), v3(b.x, b.y - lift - 0.05, b.z), b, a, n); } }
  kit.material = 'settsDark';
  for (const way of COURSES) { if (detail) { band(way, 0, 0.3, 0.05); continue; } band(way, 0, 0.15, 0.035); for (const o of [-0.2, 0.2]) band(way, o, 0.05, 0.035); }
}
