import { inRing } from '../../../src/geometry/planar.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { surfaceOf } from '../laid.ts';
import { liftOf } from '../paving.ts';
import { pathOf } from '../walls.ts';
import { v3, type MeshKit } from './modernParts.ts';

// Avenida Navarro as made anew with the Metrobus in 2025: between the two red lanes a strip of small pale setts in granite kerbs, a low pale kerb along either edge of the red, and under the young trees
// by the park a narrow bed of earth with low grey-green bushes. Street panorama of June 2026 by no. 51 (40.20598, -8.42794); places and widths off the DGT orthophoto of 2025 laid straight along the
// avenue, good to 0.3 m. The heights and how close the bushes stand are a guess. Along the houses a bay of dark setts for cars, parted by squares of earth with a young tree between two stakes each; by
// no. 51 four round bins let into the pavement (four dark spots on the orthophoto; what they are is seen from the street); white paint on both roadways. Panoramas of June and September 2026 by nos. 37, 51 and 66.
// Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1312.

/** The middle of the red lanes and that of the roadway by the park, as in data/streets.json. */
export const LANES: P[] = [[-348.7, 228.1], [-324.3, 241.8], [-311.4, 250.2], [-298.8, 260], [-146.4, 400.5], [-57.6, 485.1], [-2.4, 534.7], [9.7, 546.4]];
export const ROADWAY: P[] = [[-332.8, 249.8], [-318.5, 256.2], [-302.4, 265], [-280, 285.1], [-267.5, 296.6], [-224.4, 339.2], [-151.5, 406.1], [-62.6, 490.5], [-7.8, 540.2], [3.5, 551.8]];
/** The middle of the roadway by the houses, as in data/streets.json, and how far off it its outer kerb lies, m. */
export const HOUSES: P[] = [[-321.5, 231], [-316.8, 234], [-309.7, 239.7], [-302.7, 245.6], [-285.6, 261.6], [-274.1, 272.8], [-264.2, 282.1], [-216.2, 327.9], [-146.5, 392.8], [-62.5, 470.9], [-28.7, 501.1], [15.9, 541.1], [30.5, 554]];
export const KERB = 4.34;
/** The bay: its lengths along the lanes, how deep it is from the kerb. The trees in it, along the lanes; `out`: how far behind the kerb. The first length (from 73.5) is known by the cars alone. */
export const BAY = { runs: [[73.5, 96], [131.5, 161.7], [179.4, 190.8], [203.3, 254.7], [279.6, 286], [295.6, 343], [396, 434.6], [443.2, 455.9]], deep: 2.3 } as const;
export const YOUNG = { at: [74.4, 132.3, 143.3, 154.6, 161, 190.1, 204, 220.5, 231.5, 242.7, 254, 285.3, 296.3, 307.5, 318.7, 331.2, 342.3, 422.8, 434, 443.9, 455.2], out: 1.2 } as const;
export const BINS = { at: [194.3, 196.4, 198.5, 200.6], out: 2.25 } as const;
/** The pavement between that of the street and the houses, in data/streets.json. (Not the first of them, in the north: there the land behind is the higher one.) */
const WALKS = new Set(['passeio-navarro-casas-2', 'passeio-navarro-casas-3']);
/** Paint, along the lanes: where people cross (between two lines), before it the line where the cars stop, and the lengths with an unbroken line; elsewhere 3 m of line and 4 m without. */
export const PAINT = {
  houses: { cross: [[36.6, 40.9], [163.1, 168.5], [265.8, 271], [387.9, 393.5]], stop: [42.8, 170.5, 273.1, 395.6], whole: [[43, 57], [170.7, 185], [273.3, 287], [371, 387.7], [395.8, 410]], broken: [[60, 162], [187, 265], [288, 370], [412, 455]], from: 318.6 },
  park: { cross: [[163.1, 168.5], [265.8, 271], [388.1, 393.3]], stop: [161, 263.5, 385.9], whole: [[147, 160.8], [248.5, 263.3], [370.5, 385.7]], broken: [[62, 146], [171, 247.5], [275, 369.5], [396, 445]], from: 312 },
} as const;
/** The pale strip: from where to where along the lanes, how far its middle goes off theirs on the way (+ to the houses), its half width, m. */
export const MIDDLE = { from: 152, to: 419, off: [-0.1, 0.1], half: 0.7, /** where people cross it is let down to the road */ low: [[162.7, 168.5], [265.6, 271.2], [387.8, 393.6]] } as const;
/** The kerbs of the red lanes: from the middle of the lanes, m; they leave off at the crossings, as the bed does. */
export const EDGE = { in: 3.5, out: 3.8, runs: [[54, 162.7], [168.7, 265.6], [271.2, 387.8], [393.6, 440]] } as const;
export const BED = { in: -3.45, out: -5.15, runs: [[73, 136.9], [142.3, 240.3], [245, 362], [367.4, 430]] } as const;
const UP = v3(0, 1, 0), HIGH = 0.11, LANE = { id: 'metrobus-cais', kind: 'road', width: 7 }, ROAD = { id: 'avenida-emidio-navarro-cais', kind: 'street', width: 10.5 }, FRONT = { id: 'avenida-emidio-navarro-2025', kind: 'street', width: 14 };
const toHouses = (path: ReturnType<typeof pathOf>, s: number) => { const p = path.spot(s), q = path.spot(s + 1); return (q.z - p.z) * p.nx - (q.x - p.x) * p.nz > 0 ? 1 : -1; };
/** How far the kerb by the houses lies from the middle of the lanes, at a place along them. */
export const kerbAt = (s: number) => { const p = pathOf(LANES).spot(s), n = pathOf(HOUSES).nearest([p.x, p.z]); return n.away + KERB; };
/** A place along the lanes, `out` behind that kerb. */
export const byHouses = (s: number, out: number): P => { const path = pathOf(LANES), p = path.spot(s), u = toHouses(path, 200) * (kerbAt(s) + out); return [p.x + p.nx * u, p.z + p.nz * u]; };

/** (Its heights are those of the paving as drawn, see laid.ts; by itself or from afar, those reckoned from the land.) */
const navarroToday: Builder = (kit, it, ground, detail, year, laid) => {
  const [x0, z0] = it.at, c = [4, 8, 20][detail], town: Ground = (x, z) => ground(x - x0, z - z0); // (turned by 180°, its own axes run as those of the town)
  const drawn = laid && detail < 2 ? surfaceOf(laid, it.outline!, detail, year) : null;
  const lay = (way: typeof LANE): Ground => { const land = drapedTop(bedOf(town, liftOf(way as Parameters<typeof liftOf>[0], detail), c), c); return drawn ? (x, z) => { const y = drawn(x, z); return y === null ? land(x, z) : y - (it.floor ?? 0); } : land; }, lane = lay(LANE), road = lay(ROAD), front = lay(FRONT);
  const own = (x: number, y: number, z: number) => v3(x - x0, y, z - z0), step = drawn ? [1, 3][detail] : [3, 9, 30][detail];
  /** A strip along a line between two offsets, `high` over the surface, with upright sides. */
  const band = (path: ReturnType<typeof pathOf>, y: Ground, s0: number, s1: number, u0: (t: number) => number, u1: (t: number) => number, high: number, of: string, flat = false, foot = 0.06) => {
    const n = Math.max(1, Math.ceil((s1 - s0) / step)), across = drawn ? Math.max(1, Math.ceil(Math.abs(u1(0) - u0(0)) / (step * 1.2))) : 1;
    const at = (i: number, out: boolean | number, e: number) => { const s = s0 + (s1 - s0) * i / n, p = path.spot(s), t = (s - s0) / (s1 - s0), k = Number(out), u = u0(t) + (u1(t) - u0(t)) * k, x = p.x + p.nx * u, z = p.z + p.nz * u; return own(x, y(x, z) + e, z); };
    kit.material = of as MeshKit['material'];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < across; j++) { const [a, b] = [j / across, (j + 1) / across]; kit.quad(at(i, a, high), at(i + 1, a, high), at(i + 1, b, high), at(i, b, high), UP); } if (detail === 2 || flat) continue;
      for (const out of [false, true]) { const a = at(i, out, 0), b = at(i, !out, 0); kit.quad(at(i, out, -foot), at(i + 1, out, -foot), at(i + 1, out, high), at(i, out, high), v3(a.x - b.x, 0, a.z - b.z)); }
    }
    if (detail < 2 && !flat) for (const i of [0, n]) { const a = at(i, false, 0), b = at(i ? n - 1 : 1, false, 0); kit.quad(at(i, false, -foot), at(i, true, -foot), at(i, true, high), at(i, false, high), v3(a.x - b.x, 0, a.z - b.z)); }
  };
  const lanes = pathOf(LANES), roadway = pathOf(ROADWAY);
  // (+ is towards the houses, in the north-east, whichever way the path's own normal looks)
  const k = toHouses(lanes, 200), r = toHouses(roadway, 200), off = (t: number) => MIDDLE.off[0] + (MIDDLE.off[1] - MIDDLE.off[0]) * t, lift = [1, 1.2, 2][detail];
  const edge = detail === 2 ? 0 : 0.2, inner = MIDDLE.half - edge;
  const cuts = [MIDDLE.from, ...MIDDLE.low.flat(), MIDDLE.to];
  for (let i = 0; i < cuts.length; i += 2) {
    const [a, b] = [cuts[i], cuts[i + 1]], mid = (t: number) => off((a + (b - a) * t - MIDDLE.from) / (MIDDLE.to - MIDDLE.from));
    band(lanes, lane, a, b, (t) => k * (mid(t) - inner), (t) => k * (mid(t) + inner), HIGH * lift, 'setts', true);
    if (edge) for (const e of [1, -1]) band(lanes, lane, a, b, (t) => k * (mid(t) + e * inner), (t) => k * (mid(t) + e * MIDDLE.half), HIGH * lift, 'kerb');
  }
  if (detail < 2) for (const [a, b] of MIDDLE.low) band(lanes, lane, a, b, () => -k * MIDDLE.half, () => k * MIDDLE.half, 0.035 * lift, 'slabPale', true);
  for (const [a, b] of EDGE.runs) for (const e of [1, -1]) if (detail < 2) band(lanes, lane, a, b, () => k * e * EDGE.in, () => k * e * EDGE.out, HIGH * lift, 'kerb');
  for (const [a, b] of BED.runs) band(roadway, road, a, b, () => r * BED.in, () => r * BED.out, [0.17, 0.2, 0.32][detail], 'bedEarth');
  // the bay for cars: it lies on the pavement, its low kerb goes down to the road
  const bay = drawn ? [0.035, 0.07][detail] : [0.155, 0.175, 0.32][detail], deep = BAY.deep;
  // (the kerb of the street as drawn is not to a hand where it is reckoned here, and behind its pavement another one begins, lower or higher: the bay lies over the highest of what is near)
  const near: Ground = (x, z) => { if (!drawn) return front(x, z); const p = lanes.spot(lanes.nearest([x, z]).s); return Math.max(...[-0.4, -0.2, 0, 0.2, 0.4].map((o) => front(x + p.nx * o, z + p.nz * o))); };
  for (const [a, b] of BAY.runs) {
    const edgeAt = (out: number) => (t: number) => k * (kerbAt(a + (b - a) * t) + out);
    if (detail === 2) { band(lanes, front, a, b, edgeAt(0.05), edgeAt(deep), bay, 'settsDark', true); continue; }
    const n = Math.ceil((b - a) / step), rows = drawn ? [0.06, 0.5, 1, 1.5, 1.9, deep] : [0.06, deep];
    const place = (j: number, out: number): P => { const s = a + (b - a) * j / n, p = lanes.spot(s), u = k * (kerbAt(s) + out); return [p.x + p.nx * u, p.z + p.nz * u]; };
    const high = (j: number, out: number) => bay + near(...place(j, out)), on = (j: number, out: number, y = high(j, out)) => { const [x, z] = place(j, out); return own(x, y, z); };
    kit.material = 'settsDark'; for (let i = 0; i < n; i++) for (let q = 0; q + 1 < rows.length; q++) kit.quad(on(i, rows[q]), on(i + 1, rows[q]), on(i + 1, rows[q + 1]), on(i, rows[q + 1]), UP);
    kit.material = 'slabGrey';
    // its low kerb, from the road up; from just before the kerb of the street on it is as high as the bay, or that kerb would stand out of it
    for (let i = 0; i < n; i++) {
      const low = (q: number) => on(q, -0.3, front(...place(q, -0.3)) + 0.005), up = (q: number, out: number) => on(q, out, high(q, 0.06) + 0.004);
      kit.quad(low(i), low(i + 1), up(i + 1, -0.06), up(i, -0.06), UP); kit.quad(up(i, -0.06), up(i + 1, -0.06), up(i + 1, 0.07), up(i, 0.07), UP);
    }
    band(lanes, near, a, b, edgeAt(deep), edgeAt(deep + 0.16), bay + 0.07, 'slabGrey', false, drawn ? 0.6 : 0.06);
  }
  // the pavement behind that of the street is drawn by itself, off the land, 0.1-0.4 m lower: one even slope goes from the edge of the one to the other before the houses, whose doors stay where they are
  if (drawn) for (const { id, line } of laid!.streets) if (WALKS.has(id)) {
    const ends = line.map((p) => lanes.nearest(p).s), from = Math.min(...ends) + 0.3, to = Math.max(...ends) - 0.3, n = Math.ceil((to - from) / step), m = [5, 2][detail];
    const rows = Array.from({ length: n + 1 }, (_, i) => {
      const s = from + (to - from) * i / n, p = lanes.spot(s), kerb = kerbAt(s), place = (u: number): P => [p.x + p.nx * k * (kerb + u), p.z + p.nz * k * (kerb + u)], level = (u: number) => drawn(...place(u));
      let edge = 2.28, wall = 0, most = 0.004; for (let u = 1.8; u < 9; u += 0.05) { if (inRing(...place(u), line)) wall = u; const [y, next] = [level(u), level(u + 0.05)]; if (u < 3.2 && y !== null && next !== null && y - next > most) { edge = u; most = y - next; } }
      if (wall - edge < 1.2) return null;
      const last = wall - 0.5, high = level(edge - 0.03), low = level(last); if (high === null || low === null || (level(edge + 0.3) ?? high) > high + 0.02) return null; // (where the land behind is the higher one, it stays as it is)
      return Array.from({ length: m + 1 }, (_, j) => { const u = edge - 0.03 + (last - edge + 0.03) * j / m, under = level(u) ?? low, [x, z] = place(u); return { top: own(x, Math.max(high + (low - high) * j / m, under) + [0.005, 0.04][detail] - (it.floor ?? 0), z), foot: own(x, Math.min(under, low) - 0.05 - (it.floor ?? 0), z) }; });
    });
    kit.material = 'marble';
    rows.forEach((row, i) => {
      const next = rows[i + 1], before = rows[i - 1]; if (!row) return;
      if (next) for (let j = 0; j < m; j++) kit.quad(row[j].top, next[j].top, next[j + 1].top, row[j + 1].top, UP);
      for (const [gone, e] of [[!before, -1], [!next, 1]] as const) if (gone && (before || next)) { const d = lanes.spot(from + (to - from) * i / n), face = v3(d.nz * e * k, 0, -d.nx * e * k); for (let j = 0; j < m; j++) kit.quad(row[j].foot, row[j + 1].foot, row[j + 1].top, row[j].top, face); }
    });
  }
  // white paint; from afar it is not seen
  if (detail < 2) {
    const thin = [0.03, 0.055][detail], parkAt = (s: number) => { const p = lanes.spot(s); return -(roadway.nearest([p.x, p.z]).away + 3.1); };
    const sides = [{ of: PAINT.houses, y: front, outer: (s: number) => kerbAt(s) - 0.3 }, { of: PAINT.park, y: road, outer: parkAt }];
    for (const { of, y, outer } of sides) {
      const near = (s: number) => Math.sign(outer(s)) * (EDGE.out + 0.1), middle = (s: number, e: number) => k * ((near(s) + outer(s)) / 2 + e);
      const line = (a: number, b: number) => band(lanes, y, a, b, (t) => middle(a + (b - a) * t, -0.07), (t) => middle(a + (b - a) * t, 0.07), thin, 'white', true), over = (s: number, wide: number) => band(lanes, y, s - wide / 2, s + wide / 2, () => k * near(s), () => k * outer(s), thin, 'white', true);
      for (const [a, b] of of.whole) line(a, b);
      for (const [a, b] of of.broken) for (let s = of.from + Math.ceil((a - of.from) / 7) * 7; s + 3 <= b; s += 7) line(s, s + 3);
      for (const c of of.cross) for (const s of c) over(s, 0.3);
      for (const s of of.stop) over(s, 0.4);
    }
    for (const c of PAINT.park.cross) for (const s of c) for (const e of [1, -1]) band(lanes, lane, s - 0.15, s + 0.15, () => k * e * (MIDDLE.half + 0.2), () => k * e * EDGE.in, thin, 'white', true);
  }
  // a square of earth in the bay for every tree, and two stakes; the trees themselves are in data/greens.json
  if (detail < 2) for (const s of YOUNG.at) {
    const square = (half: number, a: number, b: number, high: number, of: string) => band(lanes, near, s - half, s + half, () => k * (kerbAt(s) + a), () => k * (kerbAt(s) + b), bay + high, of, true);
    square(0.85, 0.22, deep - 0.08, (drawn ? 0.025 : 0.012) * lift, 'slabGrey'); square(0.73, 0.34, deep - 0.2, (drawn ? 0.045 : 0.024) * lift, 'bedEarth'); kit.material = 'timber';
    for (const e of [-0.3, 0.3]) { const [x, z] = byHouses(s + e, YOUNG.out), y = front(x, z) + bay, q = own(x, y, z); turned(kit, q.x, q.z, [[0.05, y - 0.05], [0.045, y + 1.72], [0, y + 1.74]], detail ? 4 : 7); }
  }
  for (const s of BINS.at) {
    const [x, z] = byHouses(s, BINS.out), y = front(x, z) + 0.06, q = own(x, y, z), n = [20, 10, 6][detail];
    kit.material = 'ironPale'; turned(kit, q.x, q.z, [[0.72, y], [0.72, y + 1.1]], n, 0, 'open');
    kit.material = 'iron'; turned(kit, q.x, q.z, [[0.72, y + 1.08], [0.78, y + 1.1], [0.78, y + 1.2], [0.6, y + 1.36], [0.28, y + 1.45], [0, y + 1.47]], n);
  }
  if (detail) return;
  kit.material = 'limeOlive'; // (grey-green, as of lavender)
  for (const [a, b] of BED.runs) for (let s = a + 0.8, i = 0; s < b - 0.6; s += 1.15, i++) {
    const p = roadway.spot(s), u = r * (-4.3 + [0.15, -0.3, -0.05][i % 3]), x = p.x + p.nx * u, z = p.z + p.nz * u, y = road(x, z) + 0.15, q = own(x, y, z), R = 0.5 + (i * 7 % 5) * 0.04, h = 0.38 + (i * 3 % 4) * 0.04;
    turned(kit, q.x, q.z, [[R * 0.7, y], [R, y + h * 0.45], [R * 0.6, y + h * 0.9], [0, y + h]], 6, i);
  }
};
export const NAVARRO_TODAY_KINDS: Record<string, Builder> = { navarroToday };
