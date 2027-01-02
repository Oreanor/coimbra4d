import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { UP, v3 } from './medievalKit.ts';
import { railHeads } from './rails.ts';

// The line from Lisbon to Porto by the old station, over the old river bed and the Mondego (ticket 1146), since 10 April 1864.
//   KNOWN: where the bed lies and how high, every 20 m: the laser survey of 2024 (good to 0.3 m). The two bridges and the piers in the river: the plan in the study of
//   the fast line (Infraestruturas de Portugal, AIA 3624, 10.01.01, fig. 12). Lattice girders under the rails, on stone piers: photographs of 1872 (portugal-600, -777).
//   KNOWN: two tracks and two rows of piers side by side by the photograph with a train (coimbra-229, before 1925); two tracks with the rails between the girders, 1960 (commons-71).
//   North of the survey's edge, z -1910, the middle follows the cutting in today's relief, good to some 5 m.
//   RESTORED: off the spans of 1872, 43 m: girders of 3.7 m under a band of 0.7 m, some 18 crosses in a span, piers 3.4 m thick; uprights by the later photograph; the old line had today's bed, as the piers are the same.
//   KNOWN: today's deck from above, by the railway's own panorama of April 2015 (Google, ufaShkPHrZlkq7f27RT7QQ, over the third pier): ballast, a way of concrete slabs
//   on either side, two rails on posts, pale to the east and brown to the west, pale posts of the wires on ledges outside them. The girders of 1872 were painted pale (portugal-600).
//   GUESSED: the years of the second track and of today's deck, neither found; on which side the first track lay; how the yard was laid out before the survey;
//   today's girders from the side; the spans over the old river bed.
// Everything: sites/coimbra-timeline/dossiers/today/old-station/main-line.md

/** The second track: after the views of 1872, before 1925. Today's deck: after the view of 1960. Both years are guesses. */
export const DOUBLED = 1900, NEW_DECK = 1990;
/** The branch to the town: opened 18 October 1885, closed 12 January 2025. */
export const BRANCH = [1885, 2025] as const;

/** The wires: over the line by Coimbra since October 1963. */
export const WIRED = 1963;

type P = readonly [x: number, z: number, y: number];
/** The middle of the bed and its top, metres over the sea. North to south. */
const NORTH: readonly P[] = [[-1346, -2210, 21.4], [-1324, -2160, 21.3], [-1308.5, -2110, 21.2], [-1296, -2060, 21.1], [-1285.5, -2010, 21], [-1277.3, -1960, 20.9], [-1267.3, -1880, 20.85], [-1254.5, -1740, 20.85], [-1245.8, -1645.6, 20.85], [-1231.8, -1500.2, 20.95], [-1229.6, -1480.1, 21.02], [-1228.2, -1460.2, 21.11], [-1228.1, -1440.2, 21.27],
  [-1229, -1419.9, 21.43], [-1231.8, -1400.1, 21.67], [-1235.4, -1380.2, 21.87], [-1239.4, -1360.6, 22.1], [-1244.6, -1341, 22.3], [-1251.5, -1322, 22.57], [-1260, -1303.7, 22.88], [-1268.8, -1285.5, 23.07], [-1279, -1268.2, 23.27], [-1290.9, -1251.9, 23.34], [-1295.8, -1245, 23.36]];
/** Where the yard gives way to the bank. */
const YARD_END = NORTH.findIndex((p) => p[1] === -1500.2);
const MIDDLE: readonly P[] = [[-1354.6, -1162, 23.37], [-1360, -1154.2, 23.37], [-1371.6, -1137.9, 23.38], [-1382.6, -1121.4, 23.4], [-1394.2, -1104.8, 23.44], [-1408, -1084.8, 23.45]];
const SOUTH: readonly P[] = [[-1526.2, -916.5, 23.43], [-1532, -908.2, 23.42], [-1554.7, -875.4, 23.38], [-1578, -843, 23.36], [-1602, -811.4, 23.37], [-1627.3, -780.2, 23.37], [-1655.3, -751.8, 23.38], [-1686, -725.9, 23.36], [-1719, -703.1, 23.3],
  [-1753.2, -681.6, 23.25], [-1789, -663.5, 23.22], [-1826.1, -648.5, 23.14], [-1865, -636.3, 23.1], [-1904.6, -627.8, 23.14], [-1944.2, -622.4, 23.2], [-1984.6, -619.4, 23.21], [-2024.6, -618.4, 23.21], [-2084.6, -617.4, 23.3]];
/** Over the old river bed, and over the river: from the north end, where its piers stand (m). */
const CROSSINGS: readonly { from: P; to: P; piers: readonly number[] }[] = [
  { from: NORTH[NORTH.length - 1], to: MIDDLE[0], piers: [34, 68] },
  { from: MIDDLE[MIDDLE.length - 1], to: SOUTH[0], piers: [43, 86, 129.5, 174] },
];
/** Half the way between the two tracks, m. Half the bed. */
const PAIR = 1.85, BED = 4.4;

/** A line with places along it. */
function course(line: readonly P[]) {
  const ends = [0]; for (let i = 1; i < line.length; i++) ends.push(ends[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const turn = (i: number) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const; };
  const length = ends[ends.length - 1];
  /** `d`: to the right of who goes along it (west, for who goes south). */
  const spot = (s: number, d = 0) => {
    let i = 0; while (i < line.length - 2 && s > ends[i + 1]) i++;
    const t = (s - ends[i]) / (ends[i + 1] - ends[i]), a = line[i], b = line[i + 1], p = turn(i), q = turn(i + 1), dx = p[0] + (q[0] - p[0]) * t, dz = p[1] + (q[1] - p[1]) * t, l = Math.hypot(dx, dz);
    return { x: a[0] + (b[0] - a[0]) * t - dz / l * d, z: a[1] + (b[1] - a[1]) * t + dx / l * d, y: a[2] + (b[2] - a[2]) * t };
  };
  const cuts = (step: number) => { const n = Math.max(1, Math.ceil(length / step)); return Array.from({ length: n + 1 }, (_, i) => length * i / n); };
  return { length, spot, cuts };
}
type Course = ReturnType<typeof course>;
type Put = (x: number, y: number, z: number) => V3;

/** The bed with its two slopes down into the ground. */
function bank(kit: MeshKit, way: Course, put: Put, ground: Ground, detail: Detail, half: (s: number) => readonly [number, number]) {
  const side = (s: number, d: number) => { const p = way.spot(s, d), out = Math.sign(d) || 1; let low = ground(p.x, p.z), run = 0;
    for (let k = 0; k < 3; k++) { run = Math.max(0.3, (p.y - low) * 1.5); const q = way.spot(s, d + out * run); low = ground(q.x, q.z); }
    const q = way.spot(s, d + out * (run + 0.6)); return [put(p.x, p.y, p.z), put(q.x, Math.min(p.y - 0.1, low - 0.4), q.z)] as const; };
  const rows = way.cuts([10, 20, 40][detail]).map((s) => { const [l, r] = half(s), a = side(s, -l), b = side(s, r); return [a[1], a[0], b[0], b[1]] as const; });
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]], mid = a[1].clone().add(a[2]).multiplyScalar(0.5);
    kit.material = 'gravel'; kit.quad(a[1], a[2], b[2], b[1], UP);
    kit.material = 'earth';
    for (const [o, p] of [[0, 1], [3, 2]] as const) kit.quad(a[o], a[p], b[p], b[o], a[o].clone().sub(mid).setY(0).normalize().add(UP));
  }
  // its two ends
  kit.material = 'earth';
  for (const [i, j] of [[0, 1], [rows.length - 1, rows.length - 2]]) kit.quad(rows[i][0], rows[i][1], rows[i][2], rows[i][3], rows[i][1].clone().sub(rows[j][1]).setY(0));
}

/** One track; `off`: how far from the line it is drawn along. */
function track(kit: MeshKit, way: Course, put: Put, detail: Detail, off: number, lift = 0) {
  if (detail > 1) return;
  const at = (s: number, d: number, y: number) => { const p = way.spot(s, off + d); return put(p.x, p.y + y + lift, p.z); };
  if (!detail) { kit.material = 'timberDark'; for (let s = 0.5; s < way.length; s += 0.9) kit.quad(at(s - 0.13, -1.3, 0.05), at(s + 0.13, -1.3, 0.05), at(s + 0.13, 1.3, 0.05), at(s - 0.13, 1.3, 0.05), UP); }
  railHeads(kit, way.cuts(detail ? 20 : 10), detail, at);
}

/** Posts on both sides some 50 m apart, each with an arm over its own track, and the two wires of each track, which go on over the joints of the line's parts. `skip`: where the yard has other tracks beside; `spots`, `out`: where the posts stand along the way and how far from its middle. */
function wires(kit: MeshKit, way: Course, put: Put, detail: Detail, year: number, { skip, spots, out = 4.75 }: { skip?: (s: number) => boolean; spots?: readonly number[]; out?: number } = {}) {
  if (year < WIRED || detail > 1) return;
  const at = (s: number, d: number, y: number) => { const p = way.spot(s, d); return put(p.x, p.y + y, p.z); }, n = Math.max(1, Math.round(way.length / 50)), stand = spots ?? Array.from({ length: n }, (_, i) => way.length / n * (i + 0.5)), across = (s: number) => at(s, 1, 0).sub(at(s, 0, 0)).setY(0).normalize();
  for (const e of [-1, 1]) {
    for (const s of stand) {
      if (skip?.(s)) continue;
      kit.material = 'ironPale'; kit.beam(at(s, e * out, -0.6), at(s, e * out, 7.2), 0.26, 0.26, across(s), [false, true]);
      kit.material = 'iron'; kit.beam(at(s, e * (out - 0.1), 6.7), at(s, e * PAIR, 6.45), 0.07, 0.07, UP, [true, true]); kit.beam(at(s, e * (out - 0.1), 5.5), at(s, e * PAIR, 6.4), 0.05, 0.05, UP, [true, true]);
    }
    if (detail) continue;
    // from post to post; at the ends of a part the lowest place of the wire, where the next part takes it up
    const strung = [0, ...stand, way.length];
    for (let i = 1; i < strung.length; i++) {
      const [a, b] = [strung[i - 1], strung[i]], ends = i === 1 ? -1 : i === strung.length - 1 ? 1 : 0; if (skip?.(a) || skip?.(b)) continue;
      const hang = (t: number) => 0.75 * (ends < 0 ? 1 - t * t : ends > 0 ? 1 - (1 - t) ** 2 : 4 * t * (1 - t));
      for (const k of [1, 4]) for (let j = 0; j < k; j++) { const q = (t: number) => at(a + (b - a) * t, e * PAIR, k === 1 ? 5.35 : 6.4 - hang(t)); kit.beam(q(j / k), q((j + 1) / k), 0.025, 0.025, UP, [false, false]); }
    }
  }
}

/** Where the tracks lie beside the line's middle in a year. */
const offsets = (year: number) => (year < DOUBLED ? [-PAIR] : [-PAIR, PAIR]);

function crossing(kit: MeshKit, c: typeof CROSSINGS[number], put: Put, ground: Ground, detail: Detail, year: number) {
  const way = course([c.from, c.to]), L = way.length, stops = [0, ...c.piers, L], now = year >= NEW_DECK;
  const at = (s: number, d: number, y: number) => { const p = way.spot(s, d); return put(p.x, p.y + y, p.z); };
  const along = at(1, 0, 0).sub(at(0, 0, 0)).setY(0).normalize(), across = at(0, 1, 0).sub(at(0, 0, 0)).setY(0).normalize(), DOWN = UP.clone().negate();
  const box = (s0: number, s1: number, d0: number, d1: number, y0: number | ((s: number) => number), y1: number) => {
    const low = typeof y0 === 'number' ? () => y0 : y0, c = (s: number, d: number, top: boolean) => at(s, d, top ? y1 : low(s));
    kit.quad(c(s0, d0, true), c(s1, d0, true), c(s1, d1, true), c(s0, d1, true), UP); kit.quad(c(s0, d0, false), c(s1, d0, false), c(s1, d1, false), c(s0, d1, false), DOWN);
    for (const [d, s] of [[d0, -1], [d1, 1]]) kit.quad(c(s0, d, false), c(s1, d, false), c(s1, d, true), c(s0, d, true), across.clone().multiplyScalar(s));
    for (const [e, s] of [[s0, -1], [s1, 1]]) kit.quad(c(e, d0, false), c(e, d1, false), c(e, d1, true), c(e, d0, true), along.clone().multiplyScalar(s));
  };
  const bottom = (s: number) => { const p = way.spot(s); return Math.min(ground(p.x, p.z), 1e3) - p.y - 2; };
  const UNDER = now ? -2.7 : -4.4, TOP = -0.75, WALK = 4;
  // one pair of posts is seen over the third pier; the other of the long bridge, and those over the old bed, are set by it
  const posts = c.piers.length > 2 ? [c.piers[0], c.piers[2]] : [L / 4, L * 3 / 4];
  // abutments and piers of stone: one row for each track, a bed for both today
  kit.material = 'stoneOld';
  const rows = now ? [[-4.3, 4.3]] : offsets(year).map((o) => [o - 1.5, o + 1.5]);
  for (const [a, b] of rows) for (const s of c.piers) { const low = bottom(s); box(s - 1.7, s + 1.7, a, b, low, UNDER - 0.35); if (detail < 2) box(s - 1.85, s + 1.85, a - 0.15, b + 0.15, UNDER - 0.35, UNDER); else box(s - 1.7, s + 1.7, a, b, UNDER - 0.35, UNDER); }
  for (const [s, out] of [[0, 1], [L, -1]]) { const e = s + out * 0.6, low = bottom(s); box(Math.min(e, s - out * 3), Math.max(e, s - out * 3), -BED - 0.1, BED + 0.1, low, UNDER); box(Math.min(s, s - out * 3), Math.max(s, s - out * 3), -BED - 0.1, BED + 0.1, UNDER, -0.06); }
  if (now) {
    kit.material = 'concrete'; box(0, L, -5, 5, -0.55, -0.05);
    for (const d of [-2.4, 2.4]) box(0, L, d - 1.1, d + 1.1, UNDER, -0.55);
    kit.material = 'gravel'; kit.quad(at(0, -WALK, 0), at(L, -WALK, 0), at(L, WALK, 0), at(0, WALK, 0), UP);
    // ledges for the posts of the wires, outside the way
    kit.material = 'concrete'; for (const s of posts) for (const e of [-1, 1]) box(s - 0.8, s + 0.8, Math.min(e * 5, e * 6.3), Math.max(e * 5, e * 6.3), -0.5, -0.05);
  } else for (const o of offsets(year)) {
    // the lattice: an upper and a lower boom, crossed bars between them; the first bridge has plain posts over its piers alone (1872), the second an upright at every cross (coimbra-229)
    // (from afar the outer girders alone)
    for (const d of [o - 1.3, o + 1.3].filter((e) => detail < 2 || Math.abs(e) > 1.6 || offsets(year).length === 1)) for (let k = 1; k < stops.length; k++) {
      const [a, b] = [stops[k - 1] + 0.05, stops[k] - 0.05]; kit.material = 'ironPale';
      box(a, b, d - 0.17, d + 0.17, TOP, -0.02); box(a, b, d - 0.17, d + 0.17, UNDER, UNDER + 0.32);
      const old = o < 0, n = Math.round((b - a) / (detail > 1 ? 8.6 : old ? 2.4 : 3.6)), w = (b - a) / n;
      for (let i = 0; i <= n; i++) {
        if (detail < 2 && (!old || i === 0 || i === n)) { const t = old ? 0.5 : 0.12, s = Math.min(b - t / 2, Math.max(a + t / 2, a + w * i)); kit.beam(at(s, d, UNDER + 0.3), at(s, d, TOP + 0.02), t, 0.12, across, [false, false]); }
        if (i < n) for (const [y0, y1] of [[UNDER + 0.3, TOP + 0.02], [TOP + 0.02, UNDER + 0.3]]) kit.beam(at(a + w * i, d, y0), at(a + w * (i + 1), d, y1), 0.14, 0.05, across, [false, false]);
      }
    }
    // cross beams that carry the rails between the girders, seen from below and from the bank
    if (!detail) { kit.material = 'iron'; for (let s = 1.8; s < L; s += 3.6) kit.beam(at(s, o - 1.5, -0.3), at(s, o + 1.5, -0.3), 0.2, 0.3, UP, [false, false]); }
    else { kit.material = 'timberDark'; kit.quad(at(0, o - 1.4, -0.03), at(L, o - 1.4, -0.03), at(L, o + 1.4, -0.03), at(0, o + 1.4, -0.03), UP); }
  }
  // a footway of planks and a rail on the outer sides
  const edge = now ? [-5, 5] : [offsets(year)[0] - 2.5, offsets(year)[offsets(year).length - 1] + 2.5];
  if (!now) { kit.material = 'timber'; for (const [d, s] of [[edge[0], 1], [edge[1], -1]]) box(0, L, Math.min(d, d + s * 0.78), Math.max(d, d + s * 0.78), -0.1, -0.01); }
  if (detail < 2) {
    for (const d of edge.map((e) => e - Math.sign(e) * 0.06)) {
      kit.material = now ? (d < 0 ? 'ironWhite' : 'rust') : 'iron';
      // straight on, and today round the ledges of the posts
      const e = Math.sign(d) * 6.24, path = [[0.05, d], ...(now ? posts.flatMap((s) => [[s - 0.74, d], [s - 0.74, e], [s + 0.74, e], [s + 0.74, d]]) : []), [L - 0.05, d]];
      for (let i = 1; i < path.length; i++) {
        const [[s0, d0], [s1, d1]] = [path[i - 1], path[i]], n = Math.max(1, Math.round(Math.hypot(s1 - s0, d1 - d0) / (detail ? 6 : 2.2)));
        for (let k = i === 1 ? 0 : 1; k <= n; k++) { const s = s0 + (s1 - s0) * k / n, o = d0 + (d1 - d0) * k / n; kit.beam(at(s, o, -0.05), at(s, o, 1.02), 0.06, 0.06, across, [false, true]); }
        for (const y of [0.52, 1.02]) kit.beam(at(s0, d0, y), at(s1, d1, y), 0.05, 0.05, UP, [true, true]);
      }
    }
  }
  for (const o of offsets(year)) track(kit, way, put, detail, o, now ? 0 : -0.02);
  wires(kit, way, put, detail, year, now ? { spots: posts, out: 5.65 } : {});
}

/** The station's own measure: `u` west of its platform wall, `s` south of its middle. */
const yard = (u: number, s: number): P => [-1250 - 0.9947 * u + 0.1028 * s, -1740.7 + 0.1028 * u + 0.9947 * s, 20.85];
/** What lay in the yard besides the line itself: known in our day, guessed before. */
const YARD: readonly { from: number; to?: number; line: readonly P[] }[] = [
  // the loop along the platform of 1864, and a third track, by the photograph of the engine before the station
  { from: 1864, to: DOUBLED, line: [yard(8.3, -240), yard(8.3, 60), [-1231.9, -1500, 20.95]] },
  { from: 1864, to: DOUBLED, line: [yard(8.3, -200), yard(12.5, -150), yard(12.5, 40), yard(8.3, 90)] },
  // the two troughs beyond the second and the third platform, by the laser survey and the photograph of 2025
  { from: DOUBLED, line: [yard(8.4, -250), yard(22.8, -210), yard(22.8, 20), yard(22, 50), yard(19.6, 87), yard(8.6, 185)] },
  { from: DOUBLED, line: [yard(22.8, -230), yard(26.3, -180), yard(26.3, 0), yard(22.4, 46)] },
  { from: DOUBLED, line: [yard(22.8, -235), yard(37.5, -160), yard(36.8, 0), yard(33.5, 50), yard(27, 87), yard(19, 125), yard(8.8, 215)] },
  { from: DOUBLED, line: [yard(37.5, -170), yard(41, -130), yard(39.8, 10), yard(35.5, 50), yard(27.6, 85)] },
];
const TOWN_BRANCH: readonly P[] = [[-1247, -1907, 20.5], yard(-20, 0), [-1231.7, -1647, 20.7], [-1222.5, -1560, 20.7], [-1219.6, -1480, 20.7], [-1219.6, -1440, 20.7], [-1217.6, -1410, 20.65], [-1214.6, -1380, 20.64], [-1211.4, -1346.7, 20.62], [-1207.3, -1306.9, 20.6]];

const frame = (it: { at: readonly number[] }, floor: number): Put => (x, y, z) => v3(x - it.at[0], y - floor, z - it.at[1]);
/** Each part stands at its own middle, turned so that its own x and z are the town's. */
const part = (draw: (kit: MeshKit, put: Put, land: Ground, detail: Detail, year: number) => void): Builder => (kit, it, ground, detail, year) => {
  const floor = it.floor ?? 0; draw(kit, frame(it, floor), (x, z) => ground(x - it.at[0], z - it.at[1]) + floor, detail, year);
};

export const MAIN_LINE_KINDS: Record<string, Builder> = {
  mainLineYard: part((kit, put, land, detail, year) => {
    const way = course(NORTH.slice(0, YARD_END + 1)), middle = way.length - 242, wide = year < DOUBLED ? 15 : 42;
    // as broad as its tracks, no broader than the platform of the house on its east
    const grow = (s: number, a: number, b: number, c: number, d: number) => Math.max(0, Math.min(1, (s - a) / (b - a), (d - s) / (d - c)));
    bank(kit, way, put, land, detail, (s) => [s > middle - 60 && s < middle + 75 ? 2.6 : BED, BED + (wide - 6 - BED) * grow(s, middle - 260, middle - 190, middle + 20, middle + 200)]);
    for (const o of offsets(year)) track(kit, way, put, detail, o);
    wires(kit, way, put, detail, year, { skip: (s) => s > middle - 260 && s < middle + 215 });
    for (const t of YARD) if (year >= t.from && year < (t.to ?? Infinity)) track(kit, course(t.line), put, detail, 0);
    if (year >= BRANCH[0] && year < BRANCH[1]) { const b = course(TOWN_BRANCH); bank(kit, b, put, land, detail, () => [2.3, 2.3]); track(kit, b, put, detail, 0); }
  }),
  mainLineBridges: part((kit, put, land, detail, year) => {
    for (const line of [NORTH.slice(YARD_END), MIDDLE]) { const way = course(line); bank(kit, way, put, land, detail, () => [BED, BED]); for (const o of offsets(year)) track(kit, way, put, detail, o); wires(kit, way, put, detail, year); }
    for (const c of CROSSINGS) crossing(kit, c, put, land, detail, year);
  }),
  mainLineSouth: part((kit, put, land, detail, year) => { const way = course(SOUTH); bank(kit, way, put, land, detail, () => [BED, BED]); for (const o of offsets(year)) track(kit, way, put, detail, o); wires(kit, way, put, detail, year); }),
};

/** Whether a place is on the bed of the line, where its tracks lie: nothing grows there (ticket 1383). */
export function onLineBed(x: number, z: number, year: number) {
  if (year < 1864) return false;
  for (const line of [NORTH, MIDDLE, SOUTH]) for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = ((x - a[0]) * dx + (z - a[1]) * dz) / l / l;
    if (t > -0.02 && t < 1.02 && Math.abs((z - a[1]) * dx - (x - a[0]) * dz) / l < BED) return true;
  }
  return false;
}

/** The land under the line, for the relief: never over the bed, and rising from its edges one in one and a half. `h`: as it would else be. */
export function underLine(x: number, z: number, h: number, year: number) {
  if (year < 1864) return h;
  let low = h;
  for (const line of [NORTH, MIDDLE, SOUTH]) for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = ((x - a[0]) * dx + (z - a[1]) * dz) / l / l;
    if (t < -0.05 || t > 1.05) continue;
    const off = ((z - a[1]) * dx - (x - a[0]) * dz) / l, south = z + 1740.7;
    // between the platforms the yard is as broad as its tracks
    const west = line === NORTH && south > -190 && south < 100 ? (year < DOUBLED ? 15 : 42) : BED, over = Math.max(0, off > 0 ? off - west : -off - BED);
    low = Math.min(low, a[2] + (b[2] - a[2]) * t - 0.35 + Math.max(0, over - 3) / 1.5);
  }
  return low;
}
