import type { Detail } from '../build.ts';
import type { P } from '../city.ts';
import { inRing } from '../../../src/geometry/planar.ts';
import type { Vector3 } from 'three';
import { v3, type MeshKit } from './modernParts.ts';

// What grew on the Arcos do Jardim about 1960: thin boughs of a creeper on the pier west of the arch of honour and over its shoulder, the whole wall east of it under leaves with pink flowers near the top, and hanging
// under the channel tufts of grass, mostly dry. The outlines are read off slide arquin-24625 (1951-53), its camera fitted to the arches and to the white corner house behind them (good to 0.3 m on the wall); the
// tufts farther west off arquin-24624; what lies beyond the edge of the slide, to s 280, goes on as it began. Dossier: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md, ticket 1201.

/** One growth: its outline in metres along the line of the aqueduct and over the sea, how far it stands out, on which side (1 to the garden, -1 to the town). */
export type Growth = { ring: readonly P[]; d: number; side: 1 | -1; /** flowers above this height */ bloom?: number; /** hanging grass, its share of dry blades */ dry?: number; /** the share of the wall it hides */ cover?: number };
const oval = (s: number, y: number, a: number, h: number): P[] => Array.from({ length: 10 }, (_, i) => [s + a * Math.cos(i * Math.PI / 5), y + h * Math.sin(i * Math.PI / 5)]);
export const GROWTH: readonly Growth[] = [
  // over the first of the round bushes before the piers (those are trees of the town: arcos-pier-bush in data/greens.json) it climbs on
  { ring: oval(208.5, 91.6, 1.4, 2.2), d: 0.4, side: 1, cover: 0.8 },
  // the pier west of the arch of honour: two thin masses from the same roots, the neck over the spring of the arch, the bough over the ledge and its loose end
  { ring: [[240.2, 93], [242.1, 93.6], [243.3, 93.2], [243.2, 91.7], [244, 90.7], [243.9, 89.7], [243.3, 88.1], [240.9, 88], [239.3, 89.6], [239, 90.9], [240.4, 91.7]], d: 0.55, side: 1, cover: 0.82 },
  { ring: [[244.3, 91.9], [245.4, 92], [245.9, 91], [245.6, 89.7], [244.7, 89.1], [244, 89.7], [244.1, 90.8]], d: 0.5, side: 1, cover: 0.85 },
  { ring: [[242.4, 94.5], [243.1, 95.7], [244.5, 96.3], [245.9, 95.7], [245.8, 94.5], [244.6, 93.9], [244.9, 92.9], [243.7, 92.5], [242.7, 93.4]], d: 0.5, side: 1, cover: 0.85 },
  { ring: [[244.5, 96.4], [245.4, 97], [247.5, 97.8], [248.3, 97.3], [248.2, 96.6], [247.7, 95.4], [246.4, 95.2], [245.5, 95.7]], d: 0.6, side: 1, cover: 0.8 },
  { ring: [[245.6, 97], [245.4, 98.3], [246, 99.6], [246.6, 98.4], [247.5, 97.8], [246.8, 97.3]], d: 0.3, side: 1, cover: 0.4 },
  { ring: [[238.6, 91.7], [239.2, 91.8], [239.4, 90.9], [239, 90.5]], d: 0.3, side: 1, cover: 0.8 },
  // east of the arch of honour: to the top of the wall and over it; by the niche a patch stays bare
  { ring: [[250.9, 99.2], [251.9, 99.7], [253.6, 99.9], [254.8, 100.3], [256.2, 100.2], [258.3, 100.5], [261, 100.5], [268, 100.7], [280, 100.6], [280, 89], [270, 88.4], [263, 88.9], [259, 89.6], [255.2, 89.4], [254.3, 88.9], [254.3, 91.2], [254.1, 92.4], [253.2, 93.5], [252.8, 94.3], [252.1, 94.8], [251.9, 95.6], [252.6, 96.9], [253.4, 96.6], [254, 97.2], [253.9, 98.2], [252.8, 98.5], [251.6, 98.2]], d: 0.6, side: 1, bloom: 95 },
  // hanging under the edge of the channel: one green over the crown of the arch before the last, the others brown
  { ring: [[236.5, 98.3], [238.4, 98.3], [238.9, 97.4], [238.5, 96.4], [237.4, 96.6], [236.7, 97.5]], d: 0.35, side: 1, dry: 0.15 },
  { ring: [[239.1, 97.6], [242.5, 97.5], [242.6, 96.7], [240.7, 96.3], [239.4, 96.8]], d: 0.25, side: 1, dry: 0.6, cover: 0.6 }, { ring: [[239.8, 95.8], [241.9, 95.8], [241.8, 95.1], [240.1, 95]], d: 0.2, side: 1, dry: 0.8, cover: 0.5 },
  { ring: [[230.2, 97.8], [231.8, 97.8], [231.9, 96.8], [230.5, 96.7]], d: 0.25, side: 1, dry: 0.85, cover: 0.7 }, { ring: [[226, 97.9], [229.2, 97.9], [229, 96.3], [227.9, 96.8], [226.8, 96]], d: 0.25, side: 1, dry: 0.85, cover: 0.6 }, { ring: [[215, 97.9], [217.7, 97.9], [217.4, 96.9], [215.4, 96.7]], d: 0.25, side: 1, dry: 0.7, cover: 0.6 },
  // towards the town (portugal-866, after 1959, and commons-126): a heavy mass on the pier by the arch of honour, from over a man's head to the top of the wall and out over the arch; low growth on two more piers
  { ring: [[239.4, 89], [241, 88.5], [244.5, 88.6], [245.8, 90], [245.9, 93], [247, 95], [247.6, 97.5], [247.1, 99.8], [241.5, 99.9], [240.2, 96.5], [239.3, 92.5]], d: 1, side: -1 }, { ring: oval(229.8, 87.6, 1.8, 1.6), d: 0.45, side: -1, cover: 0.85 }, { ring: oval(219.2, 87.4, 1.7, 1.5), d: 0.45, side: -1, cover: 0.85 },
  // and on the wall east of the arch strands that hang down from the other side, thin towards the foot (portugal-866); farther on only the edge: a guess
  { ring: [[254.4, 93], [256, 91.6], [259, 92.5], [263, 95.5], [272, 97], [280, 97.5], [280, 100.6], [254.6, 100.3]], d: 0.45, side: -1, bloom: 97.5, cover: 0.9 }, { ring: [[254.3, 89.2], [256.4, 88.4], [259.5, 89.6], [262.5, 91.5], [263, 95.5], [259, 92.6], [256, 91.7], [254.4, 93]], d: 0.22, side: -1, dry: 0.45, cover: 0.55 },
];
/** Bare stems from the ground to the leaves of the pier by the arch of honour: along the wall, height over the ground, out from its face, radius. */
export type Stem = readonly (readonly [s: number, h: number, out: number, r: number])[];
/** Towards the garden, arquin-24625. */
export const STEMS: readonly Stem[] = [
  [[241.7, -0.2, 0.25, 0.09], [241.65, 0.8, 0.22, 0.08], [241.4, 1.7, 0.2, 0.07], [241, 2.8, 0.2, 0.06], [241.2, 4, 0.25, 0.05]], [[242, -0.2, 0.28, 0.09], [242.5, 0.7, 0.25, 0.08], [242.7, 1.5, 0.2, 0.07], [242.6, 2.9, 0.2, 0.06], [243.2, 4.6, 0.25, 0.05]],
  [[244.1, -0.2, 0.25, 0.09], [244.05, 1.2, 0.22, 0.08], [244.15, 2.4, 0.2, 0.07], [244.6, 3.4, 0.22, 0.06], [245, 4.8, 0.25, 0.05]], [[242.2, -0.2, 0.3, 0.08], [242.7, 0.6, 0.26, 0.07], [243.4, 1.3, 0.22, 0.06], [243.8, 1.9, 0.2, 0.05]],
];
/** Towards the town the old wistaria of portugal-866: a thick short trunk that divides at a knot, one limb in a bend along the wall, the other out from it, a dead hook between them. (Seen from one side; how far each limb stands out is a guess.) */
export const TRUNK: readonly Stem[] = [
  [[242.85, -0.2, 0.8, 0.46], [242.82, 0.12, 0.76, 0.33], [242.8, 0.5, 0.68, 0.25], [242.75, 0.85, 0.6, 0.27], [242.72, 1.1, 0.56, 0.3], [242.72, 1.3, 0.55, 0.2]],
  [[242.72, 0.95, 0.56, 0.2], [243.05, 1.3, 0.42, 0.2], [243.4, 1.65, 0.34, 0.18], [243.45, 2.05, 0.4, 0.16], [243.25, 2.45, 0.46, 0.15], [243.4, 2.9, 0.4, 0.13], [243.9, 3.5, 0.35, 0.1]],
  [[242.72, 0.95, 0.58, 0.2], [242.45, 1.15, 0.8, 0.22], [242.1, 1.5, 0.98, 0.2], [241.85, 2, 1.05, 0.17], [241.8, 2.6, 0.98, 0.15], [242, 3.4, 0.8, 0.11]],
  [[243.3, 2.3, 0.45, 0.1], [243.55, 2.62, 0.46, 0.09], [243.85, 2.6, 0.46, 0.07], [243.95, 2.35, 0.45, 0.04]],
];
/** A round stem along a smooth line through its points. */
export function stem(kit: MeshKit, line: readonly { p: Vector3; r: number }[], detail: Detail) {
  const sides = detail ? 5 : 9, parts = detail ? 2 : 5, at = (i: number) => line[Math.min(line.length - 1, Math.max(0, i))], spine: { p: Vector3; r: number }[] = [];
  for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < parts + (i + 2 === line.length ? 1 : 0); k++) {
    const t = k / parts, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], mix = (w: number, x: number, y: number, z: number) => x + 0.5 * t * (y - w + t * (2 * w - 5 * x + 4 * y - z + t * (3 * (x - y) + z - w)));
    spine.push({ p: v3(mix(a.p.x, b.p.x, c.p.x, d.p.x), mix(a.p.y, b.p.y, c.p.y, d.p.y), mix(a.p.z, b.p.z, c.p.z, d.p.z)), r: b.r + (c.r - b.r) * t });
  }
  // (each ring is turned out of the one before it, so that the stem does not twist)
  let u = v3(1, 0, 0); const rings = spine.map(({ p, r }, i) => {
    const way = spine[Math.min(i + 1, spine.length - 1)].p.clone().sub(spine[Math.max(0, i - 1)].p).normalize(); u = u.clone().addScaledVector(way, -u.dot(way)); if (u.length() < 0.1) u = v3(0, 0, 1).addScaledVector(way, -way.z); u.normalize(); const w = way.clone().cross(u);
    return Array.from({ length: sides }, (_, k) => { const a = k * 2 * Math.PI / sides; return p.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r); });
  });
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++) { const m = (k + 1) % sides; kit.quad(rings[i][k], rings[i][m], rings[i + 1][m], rings[i + 1][k], rings[i][k].clone().add(rings[i + 1][m]).sub(spine[i].p).sub(spine[i + 1].p)); }
}

export type Face = (s: number, y: number, side: 1 | -1, out: number) => [P, number];
const rnd = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** How far a point lies inside the outline. */
const within = (p: P, ring: readonly P[]) => !inRing(p[0], p[1], ring as P[]) ? 0 : Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); }));

/** A dark ground of leaves close to the wall and before it many small tufts, each a star of leaves turned its own way; from afar the ground alone. */
export function creeper(kit: MeshKit, own: (p: P) => P, g: Growth, face: Face, floor: number, detail: Detail, key: number) {
  const at = (s: number, y: number, out: number) => { const [p, h] = face(s, y, g.side, out), [x, z] = own(p); return v3(x, h - floor, z); }, xs = g.ring.map((p) => p[0]), ys = g.ring.map((p) => p[1]), [s0, s1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const small = Math.min(s1 - s0, y1 - y0) < 2.4, deep = (s: number, y: number) => { const e = within([s, y], g.ring), wave = 0.72 + 0.28 * Math.sin(s * 2.3 + y * 1.1) * Math.sin(y * 1.9 - s * 0.7); return e ? g.d * Math.min(1, 0.25 + e / (small ? 0.7 : 1.4)) * wave : 0; };
  const away = (s: number, y: number) => at(s, y, 1).sub(at(s, y, 0)).add(v3(0, 0.25, 0)), cover = g.cover ?? 1;
  if (g.dry === undefined) {
    const c = detail === 2 ? 2 : detail ? 1.1 : 0.55; kit.material = detail === 2 ? 'leaf' : 'hedge';
    for (let i = 0, s = s0; s < s1; i++, s += c) for (let j = 0, y = y0; y < y1; j++, y += c) {
      if (within([s + c / 2, y + c / 2], g.ring) < (detail ? 0 : 0.3) || (!detail && rnd(key + i * 3, j + 40) > cover)) continue;
      const q = (a: number, b: number) => { const u = s + a * c + (detail === 2 ? 0 : (rnd(key + i + a, j + b) - 0.5) * c * 0.5), v = y + b * c + (detail === 2 ? 0 : (rnd(key + j + b, i + a + 9) - 0.5) * c * 0.5); return at(u, v, 0.04 + deep(s + a * c, y + b * c) * 0.55); };
      const [a, b, e, f] = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], n = away(s, y); if (detail && (i + j) % 3 === 0) kit.material = 'leaf'; kit.tri(a, b, e, n); kit.tri(a, e, f, n); kit.material = detail === 2 ? 'leaf' : 'hedge';
    }
  }
  if (detail === 2) return;
  const step = detail ? 1 : g.dry === undefined ? 0.36 : 0.26;
  for (let j = 0, y = y0 + step * 0.3; y < y1; j++, y += step) for (let i = 0, s = s0 + (j % 2 ? step * 0.8 : step * 0.3); s < s1; i++, s += step) {
    const k = key * 13 + i * 31 + j * 7, u = s + (rnd(k, 1) - 0.5) * step * 0.9, v = y + (rnd(k, 2) - 0.5) * step * 0.9; if (!within([u, v], g.ring) || rnd(k, 3) > cover) continue;
    const n = away(u, v), out = deep(u, v);
    if (g.dry !== undefined) {
      // blades that bow out from the joint of the stones and hang down
      for (let b = 0; b < (detail ? 2 : 4); b++) { const du = (rnd(k, b + 4) - 0.5) * step * 1.6, l = (detail ? 0.7 : 0.38) * (0.7 + 0.7 * rnd(k, b + 8)), w = detail ? 0.16 : 0.05; kit.material = rnd(k, b + 12) < g.dry ? (rnd(k, b + 16) > 0.5 ? 'ochreOlive' : 'timberWorn') : 'hedge'; kit.tri(at(u + du * 0.3 - w, v + l * 0.3, 0.03), at(u + du * 0.3 + w, v + l * 0.3, 0.03), at(u + du, v - l * 0.7, out * (0.6 + 0.6 * rnd(k, b + 20))), n); }
      continue;
    }
    const r = step * (0.62 + 0.45 * rnd(k, 5)), flower = g.bloom !== undefined && v > g.bloom + 1.4 * Math.sin(u * 0.9) && rnd(k, 6) > 0.62, leaves = detail ? 4 : 5;
    for (let m = 0; m < leaves; m++) {
      const a = (m + rnd(k, m + 20) * 0.7) / leaves * 2 * Math.PI, far = r * (0.75 + 0.5 * rnd(k, m + 30)), w = 0.5, tip = at(u + far * Math.cos(a), v + far * Math.sin(a) - r * 0.25, Math.max(0.03, out * 0.8 + (rnd(k, m + 40) - 0.35) * 0.16));
      kit.material = flower && m % 2 === 0 ? 'limeMadder' : rnd(k, m + 50) > 0.93 ? 'limeMoss' : rnd(k, m + 60) > 0.45 ? 'leaf' : 'hedge';
      kit.tri(at(u + far * 0.45 * Math.cos(a - w), v + far * 0.45 * Math.sin(a - w), out + 0.05), at(u + far * 0.45 * Math.cos(a + w), v + far * 0.45 * Math.sin(a + w), out + 0.05), tip, n.clone().add(at(u + Math.cos(a), v + Math.sin(a), 0).sub(at(u, v, 0)).multiplyScalar(0.3)));
    }
  }
}
