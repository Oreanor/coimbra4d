import * as THREE from 'three';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { LETTERS } from './dinis.ts';
import { drape } from '../draped.ts';

// Largo da Porta Férrea: the pale calçada before the gate with its dark courses, stars and the seal of the university, of the 1950s and there today. Every course is
// traced off the municipal orthophotographs of 2021 and 2024 (10 cm), the seal off a street view of 2018; the postcards delcampe-2077405599 and 2234126386 show the
// same in the time of the scene of 1960 (sites/coimbra-timeline/dossiers/year-1960/rua-larga.md). Metres from the forum, x east and z south.
const UP = v3(0, 1, 0);
export type P = readonly [number, number];
const line = (...n: number[]): P[] => Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]] as P);

/** The course beside the kerb, all round the carriageway: from Rua de São João by the gate to Rua de São Pedro. */
const KERB = line(68, 117, 68, 121.5, 67.4, 123.5, 66, 124.9, 63.9, 125.5, 50, 127.2, 40, 128.5, 29, 129.85, 26, 130.1, 24, 130.5, 22, 131.1, 20.5, 131.8, 19, 132.7, 17.6, 133.9, 16.5, 135.1, 15.6, 136.6, 14.9, 138.4, 14.4, 140.3, 14.1, 142.3,
  14, 144.3, 14.2, 146, 14.6, 147.3, 15.2, 148.7, 16, 149.9, 17, 151.2, 18.2, 152.5, 18.9, 153.2, 20, 154, 21.5, 154.7, 23, 155.3, 25, 155.7, 27, 155.8, 29, 155.6, 40, 154.2, 50, 152.9, 62.5, 151.2, 67, 150.7, 70, 151.3, 71.8, 152.8, 72.3, 154.5, 72.3, 156.5);
/** The courses behind it on the side of Letras and on the side of the library; the nearer ones run into the seal, the farther ones to the walls. */
const NORTH = [
  line(67.3, 117, 67.3, 121, 66.7, 122.9, 65, 124, 50, 125.9, 29, 128.5, 26.5, 128.7, 24, 129.1, 22.3, 129.6, 20, 130.6, 18.7, 131.3, 17, 132.7, 16, 133.8, 15, 135.2, 14.3, 136.3, 13.8, 137.5, 13.3, 139, 12.9, 141),
  line(66.7, 117, 66.7, 120.3, 66, 121.9, 64.4, 122.7, 50, 124.5, 29, 127.15, 26, 127.5, 23, 128, 21, 128.6, 19, 129.5, 17, 131.1, 16, 131.9, 15, 133, 14, 134.2, 13, 135.8, 12.4, 136.9, 11.9, 138.5, 11.4, 140.9),
  line(66.1, 117, 66.1, 119.5, 65.4, 120.8, 63.9, 121.4, 50, 123.2, 29, 125.85, 26, 126.15, 23, 126.6, 21, 127.2, 19, 128.1, 17.5, 128.9, 16.5, 129.8, 15.5, 130.6, 14, 131.9, 13, 133.1, 12.2, 134.3, 11.5, 136, 11, 137.5, 10.5, 139, 10.2, 141),
  line(65.6, 117, 65.5, 118.8, 64.8, 119.7, 63.4, 120.2, 50, 121.9, 29, 124.55, 26, 124.9, 23, 125.3, 21, 125.9, 19, 126.6, 17, 127.7, 15.5, 128.9, 14, 130.2, 13, 131, 12, 132.2, 11, 133.9, 10.3, 135.4, 10, 136.3),
  line(62, 119.05, 50, 120.6, 29, 123.25, 26, 123.5, 23, 123.95, 21, 124.5, 19, 125.3, 17, 126.3, 16, 127, 15, 127.5, 14, 128.3, 13, 129.5, 12, 130.5, 11, 131.5, 10.2, 132.5, 9.7, 133.8),
  line(15.8, 124.3, 15, 125, 14, 125.9, 12.5, 127.1, 11, 128.6, 9.8, 130, 9.2, 130.8), line(15, 124.5, 13.5, 125, 11, 126, 8.5, 126.9),
];
const SOUTH = [
  line(13.3, 147.5, 13.8, 148.7, 14.6, 150.2, 15.5, 151.5, 16.8, 152.9, 18, 154.1, 19.3, 155, 20.5, 155.6, 22, 156.2, 24, 156.8, 26, 157.1, 29, 157, 40, 155.6, 64, 152.5, 67, 152.1, 69.4, 152.6, 70.7, 153.8, 71.2, 155.2, 71.2, 156.5),
  line(12.2, 148.2, 12.7, 149.3, 13.4, 150.7, 14.4, 152.1, 15.5, 153.4, 16.6, 154.5, 18, 155.7, 19.7, 156.7, 21, 157.3, 23, 157.9, 25, 158.2, 27, 158.3, 29, 158.15, 40, 156.8, 64, 153.7, 67, 153.3, 68.8, 153.8, 69.9, 154.9, 70.2, 156.5),
  line(11, 148.4, 11.5, 149.7, 12.2, 151.2, 13, 152.4, 14.1, 153.9, 15.5, 155.4, 17, 156.6, 18.5, 157.6, 20, 158.3, 22, 159, 24, 159.5, 26, 159.6, 29, 159.5, 40, 158.1, 60, 155.5),
  line(9.7, 148.4, 10.2, 149.9, 10.9, 151.5, 11.8, 153, 13, 154.6, 14.3, 156, 15.8, 157.2, 17.5, 158.4, 19.5, 159.5, 22, 160.3, 25, 160.8, 29, 160.7, 40, 159.3, 54, 157.5),
  line(11, 154.1, 12, 155.2, 13.5, 156.9, 14.8, 158.1, 16, 159.1, 17.6, 159.9, 19.5, 160.8, 21, 161.4, 22.8, 161.8, 25, 161.95, 29, 161.7, 36, 160.8),
  line(12.8, 159.1, 14.2, 160.2, 16, 161.4, 18, 162.5, 19.5, 163),
];
/** the far side of the pale paving: steps and terrace of Letras, the college of São Pedro, the gate, the college again and the library */
const WALLS = line(66, 114.5, 62, 114.9, 29, 119, 16.2, 119.9, 15.2, 124.2, 8.3, 126.8, 9.1, 130.8, 9.9, 136.5, 10.2, 138.6, 7.6, 141, 6.9, 142.2, 7.3, 146.3, 8.2, 148.9, 9.9, 150, 11.2, 156.5, 12.7, 162, 13.1, 163.9, 20, 163.3, 69.5, 157.1, 69.5, 156.5);
/** The seal: its middle, the way up (to the gate) and to the right, the radius of its dark ring and of the pale one about it */
const MID: P = [10.9, 144.7], RISE: P = [-0.979, 0.204], ASIDE: P = [-0.204, -0.979], RING = 3.12, PALE = 3.7;
export const SEAL = { middle: MID, ring: RING };
/** the strip of darker setts along the middle of the square today */
const STRIP = line(22.5, 138, 70.5, 132.4, 71.5, 143, 23.5, 148.7);
/** The lamps of the 1950s, where they stand today */
export const LAMPS = line(26.3, 129.3, 54.4, 125.9, 29, 156.4, 57.5, 152.7);

/** Alma Mater enthroned under three arches, a book on her lap: dark shapes, then pale ones upon them, then dark again; metres from the middle of the seal, to the right and up. */
const round = (r: number, u: number, a: number, b = a, n = 10) => Array.from({ length: n }, (_, i): P => [r + a * Math.sin(i * 2 * Math.PI / n), u + b * Math.cos(i * 2 * Math.PI / n)]);
const FIGURE: readonly (readonly P[])[][] = [
  [
    round(0.15, 1.02, 0.34, 0.38), // hair
    line(-0.05, 0.72, 0.35, 0.72, 0.62, 0.42, 0.74, -0.2, 0.68, -0.9, 0.5, -1.5, 0.4, -1.95, -0.1, -2.05, -0.75, -1.98, -1.02, -1.75, -0.85, -1.2, -0.78, -0.6, -0.62, 0, -0.38, 0.5), // mantle
    line(0.78, 0.35, 0.95, 0.35, 0.95, -1.95, 0.78, -1.95), line(-0.98, 0.35, -0.82, 0.35, -0.84, -0.55, -0.98, -0.8), // the sides of the throne
    line(1.02, -1.2, 1.4, -1.2, 1.4, -1.36, 1.02, -1.36), line(1.02, -1.5, 1.5, -1.5, 1.5, -1.66, 1.02, -1.66), line(1.02, -1.8, 1.45, -1.8, 1.45, -1.94, 1.02, -1.94), // books beside it
    line(-1.5, -1.7, -1.4, -1.25, -1.22, -1.1, -1.08, -1.3, -1.12, -1.72), // the owl
    line(-1.55, -2, 1.5, -2, 1.3, -2.14, -1.38, -2.14), // her step
    ...[[-1.3, 1.35], [-0.52, 1.72], [0.68, 1.72], [1.42, 1.3]].map(([r, u]) => line(r - 0.06, u, r + 0.06, u, r + 0.06, u - 1, r - 0.06, u - 1)), // the shafts of the arches
    ...[[-1.3, 1.35, -0.9, 1.9], [-0.9, 1.9, -0.52, 1.72], [-0.52, 1.72, 0.08, 2.08], [0.08, 2.08, 0.68, 1.72], [0.68, 1.72, 1.06, 1.85], [1.06, 1.85, 1.42, 1.3]].map(([a, b, c, d]) => line(a, b - 0.06, c, d - 0.06, c, d + 0.07, a, b + 0.07)),
  ],
  [
    round(0.15, 0.98, 0.19, 0.25), line(0, 0.62, 0.3, 0.62, 0.42, 0.3, 0.32, -0.2, -0.05, -0.2, -0.18, 0.3), // face and breast
    line(-0.3, 0.38, -0.2, 0.15, -0.28, -0.4, -0.5, -0.62, -0.62, -0.5, -0.5, 0), line(0.5, 0.32, 0.62, -0.2, 0.54, -0.62, 0.42, -0.5, 0.42, 0), // sleeves
    line(-0.72, -1.05, -0.58, -0.95, -0.68, -1.88, -0.9, -1.78), line(-0.46, -1.02, -0.3, -1.06, -0.36, -1.93, -0.56, -1.9), line(-0.18, -1.08, -0.02, -1.08, -0.02, -1.95, -0.24, -1.94), line(0.1, -1.08, 0.26, -1.06, 0.3, -1.85, 0.1, -1.94), line(0.38, -1.02, 0.52, -0.95, 0.4, -1.6), // the folds of her skirt
  ],
  [line(-0.16, -0.36, 0.36, -0.36, 0.3, -0.88, -0.12, -0.88)], [line(-0.06, -0.44, 0.07, -0.44, 0.07, -0.8, -0.04, -0.8), line(0.13, -0.44, 0.27, -0.44, 0.22, -0.8, 0.13, -0.8)], // the open book
];
/** The words round her, clockwise with their tops outwards: from where to where, degrees from the top. */
const WORDS: readonly [string, number, number][] = [['VNIVERSITATIS', 42, 152], ['CONIMBRIGENSIS', 208, 330]];

/** The seal of the university and the courses of stars before its gate. `bed`: the square's surface. */
export function portaFerreaPaving(kit: MeshKit, bed: Ground, detail: Detail, year: number) {
  const lift = [0.1, 0.13, 0.2][detail], cell = [4, 8, 20][detail], at = ([x, z]: P, h = 0) => v3(x, bed(x, z) + lift + h, z);
  if (year >= 2000) { kit.material = 'cobbles'; drape(kit, STRIP as [number, number][], (x, z) => bed(x, z) + lift / 2, cell); }
  kit.material = 'setts'; drape(kit, [...KERB, ...[...WALLS].reverse()] as [number, number][], (x, z) => bed(x, z) + lift, cell);
  /** A band beside a course, `o` metres to its left, `w` broad. */
  const band = (way: readonly P[], o: number, w: number, h: number, pace = 1.6) => {
    const pts: P[] = []; for (let i = 0; i + 1 < way.length; i++) { const [p, q] = [way[i], way[i + 1]], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / pace)); for (let k = 0; k < n; k++) pts.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); } pts.push(way.at(-1)!);
    const off = pts.map(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [o - w / 2, o + w / 2].map((k): P => [x - dz / l * k, z + dx / l * k]); });
    for (let i = 0; i + 1 < off.length; i++) kit.quad(at(off[i][0], h), at(off[i + 1][0], h), at(off[i + 1][1], h), at(off[i][1], h), UP);
    return off;
  };
  // the kerb: a course of long pale stones, its face to the carriageway
  kit.material = 'stone';
  const stone = band(KERB, -0.28, 0.34, 0.02, detail ? 4 : 1.6);
  for (let i = 0; i + 1 < stone.length; i++) { const [a, b] = [at(stone[i][0], 0.02), at(stone[i + 1][0], 0.02)]; kit.quad(v3(a.x, a.y - lift - 0.1, a.z), v3(b.x, b.y - lift - 0.1, b.z), b, a, v3(b.z - a.z, 0, a.x - b.x).normalize()); }
  if (detail === 2) return;
  kit.material = 'settsDark';
  for (const way of [KERB, ...NORTH, ...SOUTH]) {
    if (detail) { band(way, 0, 0.3, 0.05, 4); continue; }
    band(way, 0, 0.15, 0.04); for (const o of [-0.2, 0.2]) if (way !== KERB || o > 0) band(way, o, 0.05, 0.04);
  }
  const radial = (a: number, r: number): P => { const s = r * Math.sin(a), u = r * Math.cos(a), x = MID[0] + s * ASIDE[0] + u * RISE[0]; return [x, MID[1] + s * ASIDE[1] + u * RISE[1]]; };
  const ring = (r0: number, r1: number, h: number, parts = detail ? 24 : 72) => { const inside = (p: P): P => [Math.min(p[0], 14.02), p[1]]; for (let i = 0; i < parts; i++) { const a = i * 2 * Math.PI / parts, b = (i + 1) * 2 * Math.PI / parts; kit.quad(at(inside(radial(a, r0)), h), at(inside(radial(b, r0)), h), at(inside(radial(b, r1)), h), at(inside(radial(a, r1)), h), UP); } };
  kit.material = 'setts'; for (const [a, b] of [[0, 1.3], [1.3, 2.5], [2.5, PALE]]) ring(a, b, 0.07);
  kit.material = 'settsDark'; ring(2.85, RING, 0.1); if (detail) return;
  ring(PALE - 0.07, PALE, 0.1); ring(2.1, 2.16, 0.1);
  const put = ([r, u]: P, h = 0.1) => at([MID[0] + r * ASIDE[0] + u * RISE[0], MID[1] + r * ASIDE[1] + u * RISE[1]], h);
  FIGURE.forEach((layer, i) => { kit.material = i % 2 ? 'setts' : 'settsDark'; for (const shape of layer) { const p = shape.map(([r, u]) => put([r * 0.86, u * 0.86 + 0.1], 0.1 + i * 0.008)); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(shape.map((q) => new THREE.Vector2(...q)), [])) kit.fan([p[a], p[b], p[c]], UP); } });
  kit.material = 'settsDark';
  for (const [word, from, to] of WORDS) { const step = (to - from) / word.length * Math.PI / 180; [...word].forEach((l, i) => {
    const mid = from * Math.PI / 180 + (i + 0.5) * step, spot = (x: number, y: number): P => { const a = mid + (x - 0.5) * step * 0.72, r = 2.28 + 0.45 * y; return [r * Math.sin(a), r * Math.cos(a)]; };
    for (const s of LETTERS[l]) for (let k = 0; k + 3 < s.length; k += 2) { const p = spot(s[k], s[k + 1]), q = spot(s[k + 2], s[k + 3]), d = Math.hypot(q[0] - p[0], q[1] - p[1]), a = -(q[1] - p[1]) / d * 0.035, b = (q[0] - p[0]) / d * 0.035; kit.quad(put([p[0] - a, p[1] - b]), put([q[0] - a, q[1] - b]), put([q[0] + a, q[1] + b]), put([p[0] + a, p[1] + b]), UP); }
  }); }
  // eight-pointed stars between the courses
  const walk = (way: readonly P[]) => { const s = [0]; for (let i = 1; i < way.length; i++) s.push(s[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1])); return { length: s.at(-1)!, spot: (d: number): P => { let i = 1; while (i < way.length - 1 && s[i] < d) i++; const t = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [way[i - 1][0] + (way[i][0] - way[i - 1][0]) * t, way[i - 1][1] + (way[i][1] - way[i - 1][1]) * t]; } }; };
  const near = (way: readonly P[], [x, z]: P) => { let best: P = way[0], d = 1e9; for (let i = 0; i + 1 < way.length; i++) { const [a, b] = [way[i], way[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), p: P = [a[0] + dx * t, a[1] + dz * t], e = Math.hypot(p[0] - x, p[1] - z); if (e < d) { d = e; best = p; } } return best; };
  for (const group of [[KERB, ...NORTH.slice(0, 5)], [KERB, ...SOUTH.slice(0, 5)]]) for (let i = 1; i < group.length; i++) {
    const w = walk(group[i]), [inner] = [group[i - 1]];
    for (let d = 1.3 + i % 2 * 1.1; d < w.length - 0.9; d += 2.2) {
      const p = w.spot(d), q = near(inner, p), m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], gap = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (gap < 0.8 || gap > 2.4 || Math.hypot(m[0] - MID[0], m[1] - MID[1]) < PALE + 0.4) continue;
      const long = Math.min(0.42, gap * 0.3), turn = Math.atan2(p[1] - q[1], p[0] - q[0]);
      for (let k = 0; k < 4; k++) { const a = turn + k * Math.PI / 4, l = k % 2 ? long * 0.62 : long, x = Math.cos(a), y = Math.sin(a), b = 0.04; kit.quad(at([m[0] - x * l, m[1] - y * l], 0.04), at([m[0] + y * b, m[1] - x * b], 0.04), at([m[0] + x * l, m[1] + y * l], 0.04), at([m[0] - y * b, m[1] + x * b], 0.04), UP); }
    }
  }
}

/**
 * Lamps of the 1950s, standing to this day (street view of December 2020): a dark round post, a flat dish and a ball on it, a pale arch like a U with an oval shield
 * in it, and on each end of the arch a tall faceted glass with a dark cap. delcampe-2234126386, 2077405599. The arch lies along the street. 12.5 m high by the eye
 * level of both the card and the street view, good to 1 m.
 */
export function portaFerreaLamps(kit: MeshKit, bed: Ground, detail: Detail, year: number) {
  if (detail === 2 || year < 1950) return;
  const [tx, tz] = [0.993, -0.118], n = detail ? 6 : 12;
  for (const [x, z] of LAMPS) {
    const y = bed(x, z) + 0.1, at = (u: number, h: number, d: number) => v3(x + tx * u - tz * d, y + h, z + tz * u + tx * d);
    /** A flat shape across the post, `t` thick either way. */
    const slab = (ring: readonly P[], t: number) => {
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(ring.map(([u, h]) => new THREE.Vector2(u, h)), [])) for (const s of [-1, 1]) kit.tri(at(ring[a][0], ring[a][1], s * t), at(ring[b][0], ring[b][1], s * t), at(ring[c][0], ring[c][1], s * t), v3(-tz * s, 0, tx * s));
      const area = ring.reduce((m, [u, h], i) => { const q = ring[(i + 1) % ring.length]; return m + u * q[1] - h * q[0]; }, 0) > 0 ? 1 : -1;
      ring.forEach(([u, h], i) => { const q = ring[(i + 1) % ring.length], a = (q[1] - h) * area, b = (u - q[0]) * area; kit.quad(at(u, h, -t), at(q[0], q[1], -t), at(q[0], q[1], t), at(u, h, t), v3(tx * a, b, tz * a).normalize()); });
    };
    kit.material = 'iron';
    turned(kit, x, z, [[0.3, y - 0.3], [0.3, y + 0.14], [0.19, y + 0.24], [0.17, y + 1.1], [0.12, y + 1.25], [0.095, y + 7.95], [0.14, y + 8.02], [0.45, y + 8.12], [0.45, y + 8.17], [0.06, y + 8.24], [0.06, y + 8.45]], n);
    turned(kit, x, z, detail ? [[0.06, y + 8.4], [0.2, y + 8.63], [0.05, y + 8.85], [0.05, y + 9.05]] : [[0.06, y + 8.44], [0.16, y + 8.51], [0.2, y + 8.63], [0.16, y + 8.75], [0.05, y + 8.84], [0.05, y + 9.05]], n);
    // the arch: half a ring and two short upright ends, each with a ledge
    const k = detail ? 6 : 14, arc = (r: number) => Array.from({ length: k + 1 }, (_, i): P => [-r * Math.cos(i * Math.PI / k), 9.85 - r * Math.sin(i * Math.PI / k)]);
    kit.material = 'white'; slab([[-0.83, 10.14], ...arc(0.83), [0.83, 10.14], [0.61, 10.14], ...arc(0.61).reverse(), [-0.61, 10.14]], 0.07);
    for (const s of [-1, 1]) slab([[s * 0.56, 10.08], [s * 0.96, 10.08], [s * 0.96, 10.2], [s * 0.56, 10.2]], 0.16);
    // the shield and its crown
    kit.material = 'bronze'; slab(round(0, 9.89, 0.4, 0.47, detail ? 8 : 18), 0.055);
    if (!detail) { slab([[-0.04, 9.05], [0.04, 9.05], [0.04, 9.46], [-0.04, 9.46]], 0.04); slab(line(-0.15, 10.38, 0.15, 10.38, 0.21, 10.66, 0.1, 10.56, 0, 10.72, -0.1, 10.56, -0.21, 10.66), 0.05); slab(round(0, 9.89, 0.27, 0.34, 14), 0.075); }
    for (const s of [-1, 1]) {
      const cx = x + tx * 0.72 * s, cz = z + tz * 0.72 * s, m = detail ? 6 : 8;
      kit.material = 'iron'; turned(kit, cx, cz, [[0.1, y + 10.15], [0.1, y + 10.35], [0.27, y + 10.55], [0.29, y + 10.66]], m); turned(kit, cx, cz, [[0.3, y + 12.02], [0.3, y + 12.12], [0.18, y + 12.2], [0.18, y + 12.48], [0, y + 12.5]], m);
      kit.material = 'white'; turned(kit, cx, cz, [[0.27, y + 10.64], [0.27, y + 12.04]], m);
      if (!detail) { kit.material = 'iron'; for (let i = 0; i < m; i++) { const a = i * 2 * Math.PI / m; kit.box(cx + 0.27 * Math.cos(a), cz + 0.27 * Math.sin(a), y + 10.64, y + 12.04, 0.018, 0.018); } }
    }
  }
}

/** The low whitewashed wall of the empty ground where physics and chemistry were built from 1966 on: delcampe-260631085. Its way along the street is a guess from that one view. */
const PLOT = line(179.5, 158, 179, 133.3, 130, 139, 85, 144.2);
export function largaWall(kit: MeshKit, ground: Ground, year: number) {
  if (year < 1950 || year >= 1966) return;
  kit.material = 'plaster';
  for (let i = 0; i + 1 < PLOT.length; i++) {
    const [a, b] = [PLOT[i], PLOT[i + 1]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(long / 4), nx = -(b[1] - a[1]) / long * 0.2, nz = (b[0] - a[0]) / long * 0.2;
    for (let k = 0; k < n; k++) {
      const p = [k, k + 1].map((j): P => [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]), y = p.map(([x, z]) => ground(x, z));
      const c = (j: number, s: number, h: number) => v3(p[j][0] + s * nx, y[j] + h, p[j][1] + s * nz);
      for (const s of [-1, 1]) kit.quad(c(0, s, -0.6), c(1, s, -0.6), c(1, s, 1.1), c(0, s, 1.1), v3(s * nx, 0, s * nz).normalize());
      kit.quad(c(0, -1, 1.1), c(1, -1, 1.1), c(1, 1, 1.1), c(0, 1, 1.1), UP);
      for (const j of [0, 1]) if ((j ? i === PLOT.length - 2 && k === n - 1 : !k)) kit.quad(c(j, -1, -0.6), c(j, 1, -0.6), c(j, 1, 1.1), c(j, -1, 1.1), v3((j ? 1 : -1) * (b[0] - a[0]) / long, 0, (j ? 1 : -1) * (b[1] - a[1]) / long));
    }
  }
}

/** Plain street lamps along Rua Larga on both sides, an arm slanting up over the carriageway: delcampe-2098424928, 260631085. Their spacing is a guess. */
export function largaLamps(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  if (detail === 2 || year < 1950 || year >= 1990) return;
  const [ax, az, bx, bz] = [75.4, 136.6, 188.5, 123.4], long = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / long, tz = (bz - az) / long;
  for (let s = 14, k = 1; s < 100; s += 14, k = -k) {
    const x = ax + tx * s - tz * 6.2 * k, z = az + tz * s + tx * 6.2 * k, y = ground(x, z) + 0.15, n = detail ? 5 : 8, ox = tz * k, oz = -tx * k;
    kit.material = 'concrete'; turned(kit, x, z, [[0.12, y - 0.4], [0.12, y + 1], [0.07, y + 8.2], [0, y + 8.22]], n);
    const at = (o: number, h: number, w: number) => v3(x + ox * o + tx * w, y + h, z + oz * o + tz * w);
    for (const [o, e, r, h0, h1, mat] of [[0, 1.7, 0.04, 7.8, 8.3, 'concrete'], [1.6, 2.8, 0.12, 8.22, 8.58, 'white']] as const) {
      kit.material = mat;
      kit.quad(at(o, h0 + r, -r), at(e, h1 + r, -r), at(e, h1 + r, r), at(o, h0 + r, r), UP); kit.quad(at(o, h0 - r, -r), at(e, h1 - r, -r), at(e, h1 - r, r), at(o, h0 - r, r), v3(0, -1, 0));
      for (const w of [-1, 1]) kit.quad(at(o, h0 - r, w * r), at(e, h1 - r, w * r), at(e, h1 + r, w * r), at(o, h0 + r, w * r), v3(tx * w, 0, tz * w));
      kit.quad(at(e, h1 - r, -r), at(e, h1 - r, r), at(e, h1 + r, r), at(e, h1 + r, -r), v3(ox, 0, oz));
    }
  }
}
