import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drape } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { pathOf } from '../walls.ts';
import { bench, round, skirt, wallOf } from './cityPark.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The garden down the middle of Avenida Sá da Bandeira as it was in 1934. Its plan is off the vertical photograph of that year (alta-374), laid on the houses that
// still stand, good to about 1 m; where the lawns of today are the same their corners are those of OpenStreetMap (© OpenStreetMap contributors). Its east end is on
// sheet 11 of the town plan of 1934 (coimbra-47). What stands on it: the postcard "Marinho" from the west end (delcampe-1708784371), whose camera stood at (-153, 3),
// 2.6 m up, and the air view "Hilda" 6 (delcampe-301111520), both somewhat later; the square of grass round the monument: portugal-271 (1932).
// Dossier: sites/coimbra-timeline/dossiers/era-details.md. The trees are in data/greens.json, the walks are the square 'jardim-sa-da-bandeira' of data/streets.json.
// From about 1937 it has three ponds behind wire (delcampe-301352413, 2677196840, 2434641117), by 1960 two streets across it and a long island before it (the town plan of 1960):
// sites/coimbra-timeline/dossiers/year-1960/avenida-sa-da-bandeira-houses.md.

/** From metres along the avenue (east of the monument to the dead) and across it (to the south) to the town's. */
export const along = ([s, d]: P): P => [340.8 + 0.8 * s - 0.6 * d, -158.4 + 0.6 * s + 0.8 * d];
/** The middle of the walks lies this far off the monument's own axis. */
export const AXIS = -0.55;
/** A lawn that is the same on both sides of the middle, from the half of it. */
const both = (half: P[]): P[] => [...half.map(([s, t]): P => [s, AXIS + t]), ...[...half].reverse().map(([s, t]): P => [s, AXIS - t])];
const long = (a: number, b: number): P[] => [[a, 3.4], [a + 1.2, 4.6], [a + 6.5, 4.6], [a + 7.3, 3.9], [b - 7.3, 3.9], [b - 6.5, 4.6], [b - 1.2, 4.6], [b, 3.4]], middle = (a: number, b: number) => both(long(a, b));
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
/** The ponds: the middle of each and half of the lawn round it. Their outline, with its corners cut in a step, is off the card Passaporte, whose camera was found by the theatre. */
export const PONDS: { at: number; half: P[] }[] = [{ at: -113.5, half: [[-124.2, 1.6], [-122.4, 3.2], [-117.6, 4.4], [-109.8, 4.45], [-106.5, 3.9], [-104.6, 2]] }, { at: -41.3, half: long(-61.7, -20.9) }, { at: 40, half: long(20.5, 58) }];
const RIM: P[] = [[-5.7, 1.1], [-4.5, 2.25], [-2.7, 2.25], [-2.7, 3.5], [2.7, 3.5], [2.7, 2.25], [4.5, 2.25], [5.7, 1.1]];
export const pondRing = (s: number): P[] => both(RIM.map(([u, t]): P => [s + u, t]));
/** From which year on: the ponds, the islands between the streets across. */
export const PONDS_FROM = 1937, PARTED = 1955;
/** The lawns of a year: with the ponds the head of the garden has another bed of grass, and the corners keep off the streets across it. */
export const lawnsOf = (year: number): P[][] => year < PONDS_FROM ? LAWNS : LAWNS.map((l) => {
  const is = (a: number, d: number) => l[0][0] === a && Math.abs(l[0][1] - AXIS - d) < 1e-6, k = l[0][1] < AXIS ? -1 : 1;
  if (l === LAWNS[3]) return both(PONDS[0].half);
  if (l === LAWNS[4]) return [[-114.4, -10.4], [-114.4, -7.6], [-109.4, -6.8], [-106, -6.6], [-102.2, -2.6], [-93.6, -2.6], [-93.6, -10.4]];
  if (l === LAWNS[5]) return [[-109.6, 10.6], [-109.6, 6.4], [-106, 5.6], [-102.2, 1.5], [-93.6, 1.5], [-93.6, 10.6]];
  if (year < PARTED) return l;
  return is(-77, 2) || is(-77, -2) ? corner(-73.5, -59.5, k) : is(82.5, 2) || is(82.5, -2) ? corner(87.6, 99, k) : l;
});
/** A bed in its own round of walks: a sago palm among flowers. */
export const BED = { at: [-121.3, AXIS] as P, r: 2.9 };
/** Urns on their pedestals, clipped shrubs on a stem, benches (the way they look), lamps along the southern lawns. */
export const URNS: P[] = [[-145.8, -1.6], [-121, 9.2], [-121, -9.2]];
/** and how big against 1.5 m: 1 m in front, 1.75 m by the bench */
export const SHRUBS: [number, number, number][] = [[-145.4, 3.3, 0.67], [-133, 2.3, 1.17], [-137.6, 5.6, 1]];
export const BENCHES: [number, number, number, number][] = [[-124.3, 3.2, 0.4, -0.92], [-90.5, -9.6, 0, 1], [-81, -9.6, 0, 1], [-90.5, 8.6, 0, -1], [-81, 8.6, 0, -1], [72.5, -9.6, 0, 1], [79, -9.6, 0, 1], [72.5, 8.6, 0, -1], [79, 8.6, 0, -1]];
export const LAMPS: P[] = [-123, -101, -79, -57, -35, -13, 9, 31, 53, 75, 97, 119].map((s) => [s, 11.2]);
/** Once the streets go across, two lamps stand aside and the benches there are gone. */
export const lampsOf = (year: number): P[] => LAMPS.map(([s, d]): P => [year < PARTED ? s : s === -79 ? -73.6 : s === 75 ? 73.2 : s, d]), benchesOf = (year: number) => BENCHES.filter(([s]) => year < PARTED || (s !== -81 && s !== 79));
/** The kerb of it all: a pale open front in the west, between the two roadways, aslant along Praça da República in the east. */
export const OUTLINE: P[] = [[-176.8, 2.4], [-162.7, -5.5], [-150.2, -11.3], [-137.4, -15.4], [-120, -17], [-100, -17.5], [141.9, -17.5], [147.5, -9.6], [155.9, 3.3], [161.7, 12.4], [164.4, 17], [-145.8, 17], [-156, 14.8], [-168.2, 10.4]];

/** The same about 1960: three islands (data/streets.json has them too). */
export const ISLANDS: P[][] = [
  [[-240.5, 39.5], [-233, 35], [-205, 19.5], [-176, 4], [-159, -5], [-152, -9], [-135, -15.2], [-120, -17], [-100, -17.5], [-88.7, -17.5], [-86, -14.3], [-86, 13.8], [-89, 17], [-145.8, 17], [-159, 19.2], [-180, 26], [-200, 33.8], [-219, 40], [-237, 47.2], [-242, 45.5], [-243, 42]],
  [[-76, -12.5], [-72.9, -17.5], [71.8, -17.5], [75.7, -15.2], [75.7, 12], [70, 17], [-72, 17], [-75.5, 12.5]],
  [[85, -13.4], [87.1, -17.5], [147.3, -17], [150, -15.5], [165, 7.6], [164.3, 17], [88.5, 17], [85.3, 12]],
];

const UP = v3(0, 1, 0);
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

/** A pond behind a fence of wire on iron posts: a pale kerb, level water, a jet; clipped bushes in the four steps of its outline. */
function pond(kit: MeshKit, s: number, own: (p: P) => P, top: number, turf: Ground, detail: Detail) {
  const ring = pondRing(s).map(own), flat = (list: P[]) => list.map(own).map(([x, z]) => v3(x, top - 0.1, z)), t = (u: number, d: number): P => [s + u, AXIS + d];
  kit.material = 'water';
  kit.fan(flat([t(-2.7, -3.5), t(2.7, -3.5), t(2.7, 3.5), t(-2.7, 3.5)]), UP);
  for (const k of [-1, 1]) kit.fan(flat([t(k * 2.7, -2.25), t(k * 4.5, -2.25), t(k * 5.7, -1.1), t(k * 5.7, 1.1), t(k * 4.5, 2.25), t(k * 2.7, 2.25)]), UP);
  if (detail === 2) return;
  kit.material = 'stone'; wallOf(kit, ring, () => top - 0.3, 0.11, 0.3, true);
  const [x, z] = own([s, AXIS]); kit.material = 'white'; turned(kit, x, z, [[0.05, top - 0.12], [0.03, top + 0.38], [0.07, top + 0.42], [0, top + 0.46]], detail ? 3 : 6);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const q = own(t(a * 3.8, b * 3.05)), y = turf(...q); kit.material = 'hedge'; turned(kit, ...q, [[0.14, y - 0.1], [0.34, y + 0.14], [0.37, y + 0.36], [0.22, y + 0.56], [0, y + 0.62]], detail ? 5 : 9); }
  // posts at the corners and between them, a rail over and under, the wire a few strands crossing
  kit.material = 'iron';
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 2)), at = (u: number, y: number) => v3(p[0] + (q[0] - p[0]) * u / l, y, p[1] + (q[1] - p[1]) * u / l);
    for (const y of detail ? [0.68] : [0.06, 0.68]) kit.beam(at(0, top + y), at(l, top + y), 0.016, 0.016, UP, [false, false]);
    for (let k = 0; k < n; k++) kit.beam(at(l * k / n, top - 0.02), at(l * k / n, top + 0.74), 0.036, 0.036, v3(1, 0, 0), [false, true]);
    if (detail) continue;
    const step = 0.42, m = Math.max(1, Math.round(l / step));
    for (let k = 0; k < m; k++) for (const [a, b] of [[0.06, 0.68], [0.68, 0.06]]) kit.beam(at(l * k / m, top + a), at(l * (k + 1) / m, top + b), 0.005, 0.005, UP, [false, false]);
  }
}

const gardenBandeira: Builder = (kit, it, ground, detail, year) => {
  const [x0, z0] = it.at, floor = it.floor ?? 56.4, own = (p: P): P => { const [x, z] = along(p); return [x - x0, z - z0]; }, c = [4, 8, 20][detail];
  const town: Ground = (x, z) => ground(x - x0, z - z0) + floor, bed = bedOf(town, liftOf(WALKS, detail), c), walks = (x: number, z: number) => bed(x + x0, z + z0) - floor, over = [0.08, 0.14, 0.34][detail], lawn = (x: number, z: number) => walks(x, z) + over;
  const ponds = year < PONDS_FROM ? [] : PONDS.map(({ at, half }) => {
    const ring = pondRing(at).map(own), edge = pathOf(ring, true), top = Math.max(...ring.map((p) => walks(...p)), ...half.map(([s]) => s).filter((s) => Math.abs(s - at) < 6).map((s) => walks(...own([s, AXIS])))) + over + 0.04;
    return { at, half, top, turf: (x: number, z: number) => Math.max(lawn(x, z), top - 0.12 - 0.5 * edge.nearest([x, z]).away) };
  });
  kit.material = 'lawn';
  for (const l of lawnsOf(year)) {
    const ring = l.map(own), held = ponds.find(({ half }) => l[0][0] === half[0][0] && Math.abs(Math.abs(l[0][1] - AXIS) - half[0][1]) < 1e-6), y = held?.turf ?? lawn;
    // round a pond the grass goes up to the kerb: two halves, each with its side of the pond cut out
    const parts = held ? [-1, 1].map((k) => [[held.half[0][0], 0], ...held.half, [held.half.at(-1)![0], 0], [held.at + 5.7, 0], ...[...RIM].reverse().map(([u, t]) => [held.at + u, t]), [held.at - 5.7, 0]].map(([s, t]) => own([s, AXIS + k * t]))) : [ring];
    for (const part of parts) drape(kit, part, y, detail === 2 ? 400 : held && !detail ? 2 : c, x0, z0);
    if (!detail) skirt(kit, ring, y, over + 0.15 + (held ? 1 : 0), held ? 1 : 4);
  }
  for (const { at, top, turf } of ponds) pond(kit, at, own, top, turf, detail);
  // the round bed: low flowers inside a rim of clipped box
  const [bx, bz] = own(BED.at), by = Math.max(...round([bx, bz], BED.r, 8).map((p) => walks(...p)));
  if (!ponds.length) { kit.material = 'hedge'; turned(kit, bx, bz, [[BED.r, by - 0.5], [BED.r, by + 0.3], [BED.r - 0.3, by + 0.34], [BED.r - 0.34, by + 0.24]], detail ? 8 : 20, Math.PI / 8);
  kit.material = 'leaf'; turned(kit, bx, bz, [[BED.r - 0.3, by + 0.24], [1.6, by + 0.4], [0, by + 0.46]], detail ? 8 : 16); }
  if (detail === 2) return;
  // the kerb towards the roadways, in lengths that go with the land
  const step = detail ? 20 : 5, edges = (year < PARTED ? [OUTLINE] : ISLANDS).map((line) => line.flatMap((p, i): P[] => { const q = line[(i + 1) % line.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / step)); return Array.from({ length: n }, (_, k): P => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }));
  kit.material = 'stone'; for (const edge of edges) wallOf(kit, edge.map(own), walks, 0.12, 0.07, true);
  for (const p of lampsOf(year)) { const q = own(p); lamp(kit, q, walks(...q), detail); }
  for (const p of URNS) { const q = own(p); urn(kit, q, lawn(...q), detail); }
  for (const [s, d, size] of SHRUBS) { const q = own([s, d]); goblet(kit, q, lawn(...q), size, detail); }
  if (detail) return;
  kit.material = 'rose'; for (const [i, p] of round([bx, bz], ponds.length ? 1.5 : 2.05, 10, 0.3).entries()) if (i % 5) turned(kit, ...p, [[0.3, by + 0.25], [0.34, by + 0.52], [0, by + 0.66]], 6);
  for (const [s, d, u, v] of benchesOf(year)) { const q = own([s, d]); bench(kit, [...q, 0.8 * u - 0.6 * v, 0.6 * u + 0.8 * v], walks(...q)); }
};
export const BANDEIRA_GARDEN_KINDS: Record<string, Builder> = { gardenBandeira };
