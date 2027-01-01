import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drape } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { bench, round, skirt, wallOf } from './cityPark.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The garden down the middle of Avenida Sá da Bandeira as it was in 1934. Its plan is off the vertical photograph of that year (alta-374), laid on the houses that
// still stand, good to about 1 m; where the lawns of today are the same their corners are those of OpenStreetMap (© OpenStreetMap contributors). Its east end is on
// sheet 11 of the town plan of 1934 (coimbra-47). What stands on it: the postcard "Marinho" from the west end (delcampe-1708784371), whose camera stood at (-153, 3),
// 2.6 m up, and the air view "Hilda" 6 (delcampe-301111520), both somewhat later; the square of grass round the monument: portugal-271 (1932).
// Dossier: sites/coimbra-timeline/dossiers/era-details.md. The trees are in data/greens.json, the walks are the square 'jardim-sa-da-bandeira' of data/streets.json.

/** From metres along the avenue (east of the monument to the dead) and across it (to the south) to the town's. */
export const along = ([s, d]: P): P => [340.8 + 0.8 * s - 0.6 * d, -158.4 + 0.6 * s + 0.8 * d];
/** The middle of the walks lies this far off the monument's own axis. */
const AXIS = -0.55;
/** A lawn that is the same on both sides of the middle, from the half of it. */
const both = (half: P[]): P[] => [...half.map(([s, t]): P => [s, AXIS + t]), ...[...half].reverse().map(([s, t]): P => [s, AXIS - t])];
const middle = (a: number, b: number) => both([[a, 3.4], [a + 1.2, 4.6], [a + 6.5, 4.6], [a + 7.3, 3.9], [b - 7.3, 3.9], [b - 6.5, 4.6], [b - 1.2, 4.6], [b, 3.4]]);
/** One at a corner between the round of a long lawn, which ends at `b`, and an open place that begins at `a`. */
const corner = (a: number, b: number, side: 1 | -1): P[] => { const e = Math.sign(b - a); return ([[a, 2], [b - e * 6, 2], [b - e * 6, 5.3], [b - e * 3.5, 7.7], [b, 7.7], [b, 10.9], [a, 10.9]] as P[]).map(([s, t]) => [s, AXIS + side * t]); };
const strip = (a: number, b: number, side: 1 | -1): P[] => ([[a, 7.7], [b, 7.7], [b, 10.9], [a, 10.9]] as P[]).map(([s, t]) => [s, AXIS + side * t]);
const pair = (of: (side: 1 | -1) => P[]) => [of(-1), of(1)];

/** The lawns from the west end to the east, along and across. */
export const LAWNS: P[][] = [
  // the head, between the two walks that come in from the corners
  [[-148.6, 0], [-147.6, -3.2], [-145, -4.9], [-141.8, -4.5], [-139.9, -1.7], [-139.6, 0], [-140.3, 1.4], [-142.8, 3.3], [-145.5, 4.7], [-147.6, 3.2]],
  [[-142, -7.2], [-138.6, -6.3], [-133, -4.4], [-128.1, -2.6], [-126, -3.3], [-122, -5.9], [-117.6, -7.2], [-117.6, -10.4], [-127, -10], [-136, -9]],
  [[-143.3, 6.3], [-135.2, 1.2], [-127.8, 1.1], [-126.4, 3], [-119.8, 5.8], [-112.9, 7.8], [-112.9, 10.6], [-120, 10.6], [-128, 9.7], [-134, 8.6], [-140, 7.2]],
  both([[-116.4, 3.2], [-110.5, 3.6], [-106.5, 0.9]]),
  [[-114.4, -10.4], [-114.4, -7.6], [-109.4, -6.8], [-105, -2.6], [-93.6, -2.6], [-93.6, -10.4]],
  [[-109.6, 10.6], [-109.6, 6.4], [-105, 1.5], [-93.6, 1.5], [-93.6, 10.6]],
  ...pair((k) => corner(-77, -59.5, k)), middle(-61.7, -20.9), ...pair((k) => strip(-56.5, -26, k)), ...pair((k) => corner(-8.4, -23, k)),
  // the square of grass round the monument
  [[-5.3, -4.8], [5.7, -4.8], [5.7, 6.2], [-5.3, 6.2]],
  ...pair((k) => corner(8.5, 22.8, k)), middle(20.5, 58), ...pair((k) => strip(26.5, 52.8, k)), ...pair((k) => corner(69, 55.5, k)),
  ...pair((k) => corner(82.5, 99, k)), middle(97.5, 121.5), ...pair((k) => strip(102, 121.5, k)),
  [[124.5, -11.4], [140.4, -12.2], [153.4, 10.2], [124.5, 10.3]],
];
/** A bed in its own round of walks: a sago palm among flowers. */
export const BED = { at: [-121.3, AXIS] as P, r: 2.9 };
/** Urns on their pedestals, clipped shrubs on a stem, benches (the way they look), lamps along the southern lawns. */
export const URNS: P[] = [[-145.8, -1.6], [-121, 9.2], [-121, -9.2]];
/** and how big against 1.5 m: 1 m in front, 1.75 m by the bench */
export const SHRUBS: [number, number, number][] = [[-145.4, 3.3, 0.67], [-133, 2.3, 1.17], [-137.6, 5.6, 1]];
export const BENCHES: [number, number, number, number][] = [[-124.3, 3.2, 0.4, -0.92], [-90.5, -9.6, 0, 1], [-81, -9.6, 0, 1], [-90.5, 8.6, 0, -1], [-81, 8.6, 0, -1], [72.5, -9.6, 0, 1], [79, -9.6, 0, 1], [72.5, 8.6, 0, -1], [79, 8.6, 0, -1]];
export const LAMPS: P[] = [-123, -101, -79, -57, -35, -13, 9, 31, 53, 75, 97, 119].map((s) => [s, 11.2]);
/** The kerb of it all: a pale open front in the west, between the two roadways, aslant along Praça da República in the east. */
export const OUTLINE: P[] = [[-176.8, 2.4], [-162.7, -5.5], [-150.2, -11.3], [-137.4, -15.4], [-120, -17], [-100, -17.5], [141.9, -17.5], [147.5, -9.6], [155.9, 3.3], [161.7, 12.4], [164.4, 17], [-145.8, 17], [-156, 14.8], [-168.2, 10.4]];

const WALKS = { id: 'jardim-sa-da-bandeira', kind: 'square', width: 0, line: [], from: 1890, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];

/** A lamp of 4.4 m: a slim post on a longer foot, a globe with a small cap (delcampe-1708784371). */
function lamp(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  kit.material = 'concrete';
  turned(kit, x, z, detail ? [[0.09, y - 0.2], [0.06, y + 3.8]] : [[0.16, y - 0.2], [0.16, y + 0.12], [0.12, y + 0.2], [0.1, y + 0.75], [0.065, y + 0.85], [0.055, y + 3.6], [0.11, y + 3.7], [0.11, y + 3.78], [0.07, y + 3.82]], detail ? 3 : 8);
  kit.material = 'white'; turned(kit, x, z, detail ? [[0.08, y + 3.8], [0.21, y + 4.05], [0, y + 4.34]] : [[0.09, y + 3.82], [0.19, y + 3.94], [0.215, y + 4.08], [0.17, y + 4.22], [0.08, y + 4.28]], detail ? 4 : 10);
  if (!detail) { kit.material = 'concrete'; turned(kit, x, z, [[0.1, y + 4.27], [0.08, y + 4.32], [0.02, y + 4.36], [0.02, y + 4.42], [0, y + 4.44]], 6); }
}
/** A square pedestal with a cap and a wide low urn on it, full of leaves: 1.9 m in all. */
function urn(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  const turn = Math.PI / 4 + Math.atan2(0.6, 0.8), q = Math.SQRT2;
  kit.material = 'stone';
  turned(kit, x, z, detail ? [[0.3 * q, y - 0.2], [0.26 * q, y + 0.95], [0, y + 0.95]] : [[0.31 * q, y - 0.2], [0.31 * q, y + 0.14], [0.25 * q, y + 0.18], [0.25 * q, y + 0.8], [0.31 * q, y + 0.86], [0.31 * q, y + 0.94], [0.22 * q, y + 0.96], [0.22 * q, y + 1.04], [0, y + 1.04]], 4, turn);
  turned(kit, x, z, detail ? [[0.14, y + 0.95], [0.36, y + 1.45]] : [[0.2, y + 1.03], [0.13, y + 1.09], [0.11, y + 1.13], [0.26, y + 1.2], [0.36, y + 1.32], [0.35, y + 1.4], [0.39, y + 1.45], [0.4, y + 1.49], [0.34, y + 1.49]], detail ? 6 : 14);
  kit.material = 'leaf'; turned(kit, x, z, [[0.35, y + 1.45], [0.44, y + 1.6], [0.28, y + 1.76], [0, y + 1.84]], detail ? 5 : 9);
}
/** Clipped into a goblet on a bare stem, 1.5 m if `size` is 1. */
function goblet(kit: MeshKit, [x, z]: P, y: number, size: number, detail: Detail) {
  const at = (rows: [number, number][]) => rows.map(([r, h]): [number, number] => [r * size, y + h * size]);
  kit.material = 'timber'; turned(kit, x, z, at([[0.05, -0.1], [0.04, 0.75]]), detail ? 3 : 5);
  kit.material = 'hedge'; turned(kit, x, z, at([[0, 0.62], [0.16, 0.68], [0.44, 1.24], [0.45, 1.38], [0.36, 1.46], [0, 1.5]]), detail ? 5 : 10);
}

const gardenBandeira: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 56.4, own = (p: P): P => { const [x, z] = along(p); return [x - x0, z - z0]; }, c = [4, 8, 20][detail];
  const town: Ground = (x, z) => ground(x - x0, z - z0) + floor, bed = bedOf(town, liftOf(WALKS, detail), c), walks = (x: number, z: number) => bed(x + x0, z + z0) - floor, over = [0.08, 0.14, 0.34][detail], lawn = (x: number, z: number) => walks(x, z) + over;
  kit.material = 'lawn';
  for (const l of LAWNS) { const ring = l.map(own); drape(kit, ring, lawn, detail === 2 ? 400 : c, x0, z0); if (!detail) skirt(kit, ring, lawn, over + 0.15, 4); }
  // the round bed: low flowers inside a rim of clipped box
  const [bx, bz] = own(BED.at), by = Math.max(...round([bx, bz], BED.r, 8).map((p) => walks(...p)));
  kit.material = 'hedge'; turned(kit, bx, bz, [[BED.r, by - 0.5], [BED.r, by + 0.3], [BED.r - 0.3, by + 0.34], [BED.r - 0.34, by + 0.24]], detail ? 8 : 20, Math.PI / 8);
  kit.material = 'leaf'; turned(kit, bx, bz, [[BED.r - 0.3, by + 0.24], [1.6, by + 0.4], [0, by + 0.46]], detail ? 8 : 16);
  if (detail === 2) return;
  // the kerb towards the roadways, in lengths that go with the land
  const step = detail ? 20 : 5, edge = OUTLINE.flatMap((p, i): P[] => { const q = OUTLINE[(i + 1) % OUTLINE.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / step)); return Array.from({ length: n }, (_, k): P => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
  kit.material = 'stone'; wallOf(kit, edge.map(own), walks, 0.12, 0.07, true);
  for (const p of LAMPS) { const q = own(p); lamp(kit, q, walks(...q), detail); }
  for (const p of URNS) { const q = own(p); urn(kit, q, lawn(...q), detail); }
  for (const [s, d, size] of SHRUBS) { const q = own([s, d]); goblet(kit, q, lawn(...q), size, detail); }
  if (detail) return;
  kit.material = 'rose'; for (const [i, p] of round([bx, bz], 2.05, 10, 0.3).entries()) if (i % 5) turned(kit, ...p, [[0.3, by + 0.25], [0.34, by + 0.52], [0, by + 0.66]], 6);
  for (const [s, d, u, v] of BENCHES) { const q = own([s, d]); bench(kit, [...q, 0.8 * u - 0.6 * v, 0.6 * u + 0.8 * v], walks(...q)); }
};
export const BANDEIRA_GARDEN_KINDS: Record<string, Builder> = { gardenBandeira };
