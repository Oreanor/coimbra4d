import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import type { Ground } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { pavement } from './maioSquare.ts';
import { facade, v3 } from './modernParts.ts';
import { TOWN } from './riverQuay.ts';
import { steelLamp, tallLamp } from './tallLamp.ts';

// Both ends of the bridge of Santa Clara of 1954, ticket 1202: a slab of pale stone at each of its four corners, low white parapets that swing out from
// the two on the town's side, the block of the western bank and the last pair of lamps. The slabs and the parapets still stand (street panoramas of
// June 2026, aerial photograph of 2025). Places: that photograph, half a metre to a pixel, the town plan of 1960 and both cards below; good to some 0.3 m.
// Looks: Hilda 89 (delcampe-301316651), its camera worked out from the piers and the lamps, and the colour card delcampe-463784072. The names and the
// writing on the slabs are left out. Dossier: sites/coimbra-timeline/dossiers/year-1960/santa-clara-bridge.md
//
// Here every place is told along the bridge from its bank on the town's side, and across it, up the river; heights are over the sea.

const START: P = [-354.2, 265.2], ALONG: P = [-0.57674, 0.81692];
export const LENGTH = 190;
export const spot = (s: number, u: number): P => [START[0] + ALONG[0] * s + ALONG[1] * u, START[1] + ALONG[1] * s - ALONG[0] * u];
/** The pavement at both ends. */
export const WALK = 24.66;
/** The slabs: how far along, from the middle of the bridge to their inner and outer edge, how thick and how high over the pavement. */
export const SLAB = { at: [-0.74, LENGTH + 0.3], inner: 8.6, outer: 10.28, thick: 0.52, high: 3.12 } as const;
/** The parapets on the town's side, along their middle. Up the river it ended in a block until the quay was laid out anew; now it goes on. */
export const PARAPET = { wide: 0.6, high: 0.82 } as const;
export const UPSTREAM: readonly P[] = [[-0.95, 9.95], [-4.1, 10], [-6.9, 10.25], [-8.1, 10.85], [-8.9, 11.8], [-9.3, 13]], LATER: readonly P[] = [[-9.4, 14.1], [-10, 18], [-10, 24], [-9.7, 29.5]];
export const DOWNSTREAM: readonly P[] = [[-0.95, -9.95], [-4.5, -10.2], [-7.6, -11.4], [-9.8, -13.4], [-10.5, -16], [-10.5, -24], [-10.4, -29.8]];
/** The square block at the end of the first. */
export const BLOCK: P = [-9.45, 13.5];
/** The low block of stone on the river wall at the foot of the slab, and the western bank's block that carries its slabs. */
const STONE: P = [-0.17, 10.35];
export const BANK = { from: LENGTH, to: LENGTH + 8.7, out: 10.5 } as const;
/** Is this place on the square, and not where the bank falls away to the river: what lies there does not lift the asphalt (bedOf). */
export const beforeBank = (x: number, z: number) => pastBank(x, z) < 0;
/** How far towards the river from where that ends. */
export const pastBank = (x: number, z: number) => (x - START[0]) * ALONG[0] + (z - START[1]) * ALONG[1] + 11;
/** The pavements of the square rise round both corners to the footways of the bridge: what height `h` over the sea becomes near them. `low`: the height of the asphalt straight over the land, for the last metres, where a
 *  height that is taken from the land all round (bedOf) leaps up by the edge of the bank. */
export const toMouth = ([x, z]: P, h: number, low = h) => {
  const s = (x - START[0]) * ALONG[0] + (z - START[1]) * ALONG[1], ease = (from: number, over: number) => { const t = Math.min(1, Math.max(0, (s - from) / over)); return t * t * (3 - 2 * t); }, e = ease(-11, 7), c = Math.abs((x - START[0]) * ALONG[1] - (z - START[1]) * ALONG[0]) < 40 ? ease(-18, 6) : 0;
  return (h * (1 - c) + low * c) * (1 - e) + (WALK - 0.13) * e;
};
/** How high the square lies by the bank, by how far up the river from the middle of the bridge: the survey of 2024, four to ten metres in from the bank. */
const SQUARE_BY_BANK: readonly P[] = [[-60, 22.8], [-50, 23], [-40, 23.2], [-30, 23.6], [-20, 24], [-10, 24.25], [0, 24.5], [10, 24.4], [20, 24.05], [30, 23.95], [40, 23.8], [50, 23.75], [60, 23.65]];
const levelled = new WeakMap<Ground, Ground>();
/** The land of the square. The app draws it in triangles 15 m wide, and by the bank their far corners lie in the river: there it sinks up to 1.4 m under the survey, and the paving is laid at the height of the survey. */
export const squareLand = (ground: Ground): Ground => {
  let own = levelled.get(ground);
  if (!own) levelled.set(ground, own = (x, z, use) => {
    if (use) return ground(x, z, use);
    const g = ground(x, z), s = (x - START[0]) * ALONG[0] + (z - START[1]) * ALONG[1], u = (x - START[0]) * ALONG[1] - (z - START[1]) * ALONG[0];
    if (s < -18 || s > -1 || u <= -60 || u >= 60) return g;
    const i = SQUARE_BY_BANK.findIndex(([v]) => v > u), [a, b] = [SQUARE_BY_BANK[i - 1], SQUARE_BY_BANK[i]], h = a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]) - g;
    // (a land that lies elsewhere altogether is not this one)
    return h <= 0 || h > 4 ? g : g + h * Math.min(1, (s + 18) / 5) * Math.min(1, (60 - Math.abs(u)) / 12);
  });
  return own;
};
export const LAMPS = [LENGTH + 7, 6.8] as const;
/** The light of the old lamps on the bridge and at its ends: across, down and over the sea. */
export const LIGHTS: readonly (readonly [number, number, number])[] = [-1.9, 35, 75, 115, 155, LAMPS[0]].flatMap((s) => [-1, 1].map((k) => { const t = Math.min(1, Math.max(0, s / LENGTH)), [x, z] = spot(s, k * LAMPS[1]); return [x, z, WALK + 3.48 * t * (1 - t) + 9.3] as const; }));
const NEW_QUAY = 2021, BED = 13.2, /** just under the river of about 1960 (dossiers/mondego-level.md) */ SHALLOW = 15.6, BEFORE = 25, UP = v3(0, 1, 0);

/** Before the bank the roadway lies level where the relief, seven metres to a step, goes up and down by half a metre: the land is left out under it. */
export const bridgeWayCuts: GroundCut[] = ([[1954, 2025, -12.1], [2025, 3000, -17.5]] as const).map(([from, to, s]) => ({ from, to, above: -1e4, ring: [spot(s, -5.9), spot(0.6, -5.9), spot(0.6, 5.9), spot(s, 5.9)] as [P, P, P, P] }));
/** Behind the upstream parapet of 1954 lies a low walk along the wall, 1.5 m under the pavement, and beyond the parapet's end a grassy slope up from it: where the slope begins and ends, from the card of 1957 and coimbra-46. */
const SLOPE: readonly (readonly [foot: P, head: P])[] = [[[-5.6, 14.8], [-9.2, 14.8]], [[-4.5, 27], [-8, 27]], [[-2.4, 49.6], [-5.9, 49.6]]];
const BEHIND: readonly (readonly P[])[] = [[[-0.5, 9.4], [0.4, 15], [-9.1, 15], [-8.3, 11.1]], [[0.2, 14.8], [3.5, 49.6], [-5.8, 49.6], [-9.2, 14.8]]];
/** Today's pavement of white stones round both corners, from the kerb to the parapet (the aerial photograph of 2025). */
const WHITE: readonly (readonly [kerb: readonly P[], back: readonly P[], side: 1 | -1])[] = [
  [[[-3.2, 6], [-4, 6], [-10, 7.6], [-14.5, 11], [-19, 16.5], [-22.5, 22.5], [-24.5, 29], [-26.6, 34]], [[-23.8, 34], [-9.9, 29], [-10.2, 24], [-10.2, 18], [-9.5, 14], [-9.4, 13], [-9, 11.7], [-8.2, 10.7], [-6.9, 10.1], [-3.2, 9.9]], 1],
  [[[-3.2, -6], [-4, -6.2], [-9, -9.2], [-14.5, -14], [-16.5, -19], [-17, -26], [-18.5, -31], [-20.2, -36]], [[-17.3, -36], [-10.5, -29.5], [-10.6, -16], [-9.9, -13.3], [-7.7, -11.3], [-4.5, -10.1], [-3.2, -9.9]], -1],
];

/** All that is carriageway before the bridge today, between those kerbs and the middle of the streets by the river: no pavement of theirs crosses it. */
export const TODAY_MOUTH: readonly P[] = [...[...WHITE[0][0]].reverse(), ...WHITE[1][0], [-22.9, -36], [-22.3, -12], [-22.3, 0], [-24.9, 8.6], [-27.9, 24], [-29, 34]].map(([s, u]) => spot(s, u));

/** The land of the survey slopes down to the river where the old wall stands upright: it is left out before the wall, from under the bridge up the river. */
const RUNS = [[TOWN[7], TOWN[8], 0.3], [TOWN[8], TOWN[11], 0.3], [TOWN[11], [-283, 320.5], 2.4]] as const;
export const bridgeHeadCuts: GroundCut[] = [...RUNS.map(([a, b, behind]): GroundCut => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = (q: readonly number[], u: number, d: number): P => [q[0] + ux * u - uz * d, q[1] + uz * u + ux * d];
  return { from: 1955, to: NEW_QUAY, above: -1e4, ring: [p(a, 0, -behind), p(b, 0.5, -behind), p(b, 0.5, BEFORE), p(a, 0, BEFORE)] };
}), ...BEHIND.map((ring) => ({ from: 1955, to: NEW_QUAY, above: -1e4, ring: ring.map(([s, u]) => spot(s, u)) as [P, P, P, P] }))];

const santaClaraHeads: Builder = (kit, it, ground, detail, year = 1960) => {
  const [X, Z] = it.at, F = it.floor ?? 0, old = year < NEW_QUAY, west = it.look?.part === 'west';
  const land = ([x, z]: P) => ground(x - X, z - Z) + F, town = squareLand((x, z) => ground(x - X, z - Z) + F), paved = ([x, z]: P) => town(x, z), at = (s: number, u: number, h: number) => { const [x, z] = spot(s, u); return v3(x - X, h - F, z - Z); };
  const [ax, az] = ALONG, way = (s: number, u: number) => v3(ax * s + az * u, 0, az * s - ax * u);
  type V = ReturnType<typeof v3>;
  const quad = (matter: string, a: V, b: V, c: V, d: V, n: V) => { kit.material = matter; kit.quad(a, b, c, d, n); };
  /** A box along the bridge: its four sides and its top. */
  const box = (matter: string, s0: number, s1: number, u0: number, u1: number, y0: number, y1: number) => {
    quad(matter, at(s0, u0, y0), at(s0, u1, y0), at(s0, u1, y1), at(s0, u0, y1), way(-1, 0)); quad(matter, at(s1, u0, y0), at(s1, u1, y0), at(s1, u1, y1), at(s1, u0, y1), way(1, 0));
    quad(matter, at(s0, u0, y0), at(s1, u0, y0), at(s1, u0, y1), at(s0, u0, y1), way(0, -1)); quad(matter, at(s0, u1, y0), at(s1, u1, y0), at(s1, u1, y1), at(s0, u1, y1), way(0, 1));
    quad(matter, at(s0, u0, y1), at(s1, u0, y1), at(s1, u1, y1), at(s0, u1, y1), UP);
  };

  // ---- the slabs, each of six courses; on the town's side a dark plate with the arms, a square one up the river and a shield down the river
  for (const [i, s] of SLAB.at.entries()) if (i === +west) for (const k of [-1, 1]) {
    const { inner, outer, thick, high } = SLAB, [u0, u1] = k > 0 ? [inner, outer] : [-outer, -inner], face = s + (i ? 1 : -1) * thick / 2, top = WALK + high;
    box('stoneAncaOld', s - thick / 2, s + thick / 2, u0, u1, i ? WALK - 0.3 : 22, top);
    if (detail) continue;
    const out = way(i ? 1 : -1, 0), e = face + (i ? 0.008 : -0.008), line = (a: number, b: number, y0: number, y1: number, matter = 'stoneDark', d = 0) => quad(matter, at(e - (i ? -d : d), a, y0), at(e - (i ? -d : d), b, y0), at(e - (i ? -d : d), b, y1), at(e - (i ? -d : d), a, y1), out);
    for (let n = 1; n < 6; n++) line(u0, u1, WALK + high * n / 6 - 0.007, WALK + high * n / 6 + 0.007);
    for (let n = 0; n < 6; n++) { const u = u0 + (u1 - u0) * (n % 2 ? 0.4 : 0.6); line(u - 0.006, u + 0.006, WALK + high * n / 6, WALK + high * (n + 1) / 6); }
    if (i) continue;
    if (k > 0) line(outer - 0.72, outer - 0.19, top - 0.73, top - 0.19, 'bronze', 0.02);
    else { const [a, b] = [-outer + 0.24, -outer + 0.72], m = (a + b) / 2, y = top - 0.25, f = e - 0.02; line(a, b, y - 0.5, y, 'bronze', 0.02); kit.material = 'bronze'; kit.tri(at(f, a, y - 0.5), at(f, b, y - 0.5), at(f, m, y - 0.76), out); }
  }

  if (west) {
    // a block that stands out on both sides under the slabs
    for (const k of [-1, 1]) { const [u0, u1] = k > 0 ? [7.9, BANK.out] : [-BANK.out, -7.9]; box('concrete', BANK.from, BANK.to, u0, u1, BED, WALK - 0.14); quad('setts', at(BANK.from, u0, WALK), at(BANK.to, u0, WALK), at(BANK.to, u1, WALK), at(BANK.from, u1, WALK), UP);
      quad('white', at(BANK.from, k * BANK.out, WALK - 0.14), at(BANK.to, k * BANK.out, WALK - 0.14), at(BANK.to, k * BANK.out, WALK), at(BANK.from, k * BANK.out, WALK), way(0, k)); quad('white', at(BANK.from, u0, WALK - 0.14), at(BANK.from, u1, WALK - 0.14), at(BANK.from, u1, WALK), at(BANK.from, u0, WALK), way(-1, 0)); }
    if (detail < 2) for (const k of [-1, 1]) { const p = spot(LAMPS[0], k * LAMPS[1]), own: P = [p[0] - X, p[1] - Z]; if (year < 2000) tallLamp(kit, own, WALK - F, detail, 9.9, 0.93); else steelLamp(kit, own, WALK - F, detail, [[-az * k, ax * k]]); }
    return;
  }

  // ---- the parapets: level by the slab, then down with the pavement
  const swing = (line: readonly P[], k: number) => {
    const n = line.length, half = PARAPET.wide / 2, aside = (i: number, d: number): P => {
      const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(n - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [line[i][0] - (q[1] - p[1]) / l * d, line[i][1] + (q[0] - p[0]) / l * d];
    };
    // (the pavement is taken two metres in from it: by the wall the survey has the slope of the bank)
    const walk = line.map((_, i) => { const near = Math.min(1, i / 3), inland = aside(i, 2.3 * k); return WALK * (1 - near) + Math.min(WALK, paved(spot(...inland)) + 0.16) * near; });
    for (let i = 1; i < n; i++) {
      const [a, b] = [i - 1, i], p = (j: number, d: number, h: number) => at(...aside(j, d), h), [da, db] = [line[a], line[b]], l = Math.hypot(db[0] - da[0], db[1] - da[1]), side = way(-(db[1] - da[1]) / l, (db[0] - da[0]) / l), top = (j: number) => walk[j] + PARAPET.high, matter = old ? 'white' : 'limeSand';
      for (const d of [half, -half]) { const river = d * k < 0, foot = river ? 22.4 : 0; quad(matter, p(a, d, river ? walk[a] - 0.15 : walk[a] - 0.3), p(b, d, river ? walk[b] - 0.15 : walk[b] - 0.3), p(b, d, top(b)), p(a, d, top(a)), d > 0 ? side : side.clone().negate()); if (river) quad('plaster', p(a, d, foot), p(b, d, foot), p(b, d, walk[b] - 0.15), p(a, d, walk[a] - 0.15), d > 0 ? side : side.clone().negate()); }
      quad(matter, p(a, -half, top(a)), p(b, -half, top(b)), p(b, half, top(b)), p(a, half, top(a)), UP);
      if (i === n - 1) quad(matter, p(b, -half, 22.4), p(b, half, 22.4), p(b, half, top(b)), p(b, -half, top(b)), way((db[0] - da[0]) / l, (db[1] - da[1]) / l));
    }
    return walk[n - 1];
  };
  // (the corner of the pavement between the footway of the bridge, the slab and the parapet)
  for (const k of [-1, 1]) quad('setts', at(-3.4, k * 8.9, WALK - 0.004), at(-0.8, k * 8.9, WALK - 0.004), at(-0.8, k * 9.95, WALK - 0.004), at(-3.4, k * 9.95, WALK - 0.004), UP);
  const end = swing(old ? UPSTREAM : [...UPSTREAM, ...LATER], 1); swing(DOWNSTREAM, -1);
  if (old) { const [s, u] = BLOCK; box('white', s - 0.5, s + 0.5, u - 0.5, u + 0.5, 22.4, end + PARAPET.high + 0.13); box('stone', STONE[0] - 0.3, STONE[0] + 0.3, STONE[1] - 0.35, STONE[1] + 0.35, 22.4, 23.72); }

  if (!old) for (const [kerb, back, side] of WHITE) { const own = ([s, u]: P): P => { const [x, z] = spot(s, u); return [x - X, z - Z]; }; pavement(kit, kerb.map(own), back.map(own), (x, z) => toMouth([x + X, z + Z], paved([x + X, z + Z]) + 0.1) - F, side, detail, X, Z);
    // (where no parapet stands behind it the pavement has an edge towards the lower land)
    for (let i = 1; i < 5; i++) { const [a, b] = [i - 1, i].map((j) => spot(back[0][0] + (back[1][0] - back[0][0]) * j / 4, back[0][1] + (back[1][1] - back[0][1]) * j / 4)), on = ([x, z]: P, d: number) => v3(x - X, toMouth([x, z], paved([x, z]) + 0.1) - F + 0.13 - d, z - Z); quad('limeSand', on(a, 1.6), on(b, 1.6), on(b, 0), on(a, 0), way(0.2, side)); }
    // the asphalt between that kerb and the roadway of the bridge, as far as the avenue's
    const from: P = [side > 0 ? -21.5 : -20, side * 5.6], edge = kerb.filter(([s]) => s > (side > 0 ? -25 : -19)), parts = detail ? 1 : 4, rim: P[] = [...edge.flatMap((q, i): P[] => i ? Array.from({ length: parts }, (_, j): P => { const t = (j + 1) / parts, o = edge[i - 1]; return [o[0] + (q[0] - o[0]) * t, o[1] + (q[1] - o[1]) * t]; }) : [q]), from], on = ([s, u]: P) => { const p = spot(s, u); return at(s, u, toMouth(p, paved(p) + 0.13) - 0.01); }, n = [8, 3, 1][detail], p = (i: number, t: number): P => [from[0] + (rim[i][0] - from[0]) * t, from[1] + (rim[i][1] - from[1]) * t];
    for (let i = 1; i < rim.length - 1; i++) for (let k = 0; k < n; k++) quad('asphalt', on(p(i - 1, k / n)), on(p(i - 1, (k + 1) / n)), on(p(i, (k + 1) / n)), on(p(i, k / n)), UP);
  }

  // ---- where the land is left out: the bed just under the river, the foot of the wall, and a strip of earth behind it
  if (!old || year < 1955) return;
  for (const [i, { ring }] of bridgeHeadCuts.slice(0, 3).entries()) { const [a, b, c, d] = ring.map(([x, z]) => v3(x - X, SHALLOW - 0.01 - i * 0.002 - F, z - Z)); quad('bedEarth', a, b, c, d, UP); }
  { const [b, c] = [bridgeHeadCuts[2].ring[1], bridgeHeadCuts[2].ring[2]], l = Math.hypot(c[0] - b[0], c[1] - b[1]), n = [1, 2, 3, 4, 5].map((i) => i / 5), p = (t: number): P => [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t], f = facade(kit, 0, 0, (c[1] - b[1]) / l, -(c[0] - b[0]) / l).out;
    for (const t of n) { const [q, r] = [p(t - 0.2), p(t)]; for (const o of [f, f.clone().negate()]) quad('bedEarth', v3(q[0] - X, BED - F, q[1] - Z), v3(r[0] - X, BED - F, r[1] - Z), v3(r[0] - X, land(r) - F, r[1] - Z), v3(q[0] - X, land(q) - F, q[1] - Z), o); } }
  const line = [[...spot(-0.6, 9), 23.16, 23] as const, ...TOWN.slice(8, 13), [-283, 320.5, 22.65, 22.8] as const], across = (q: readonly number[]) => (q[0] - START[0]) * ALONG[1] - (q[1] - START[1]) * ALONG[0], along = (q: readonly number[]) => (q[0] - START[0]) * ALONG[0] + (q[1] - START[1]) * ALONG[1];
  /** The top of the wall, by how far up the river. */
  const level = (u: number) => { let i = 1; while (i < line.length - 1 && across(line[i]) < u) i++; const [a, b] = [line[i - 1], line[i]], t = Math.max(0, Math.min(1, (u - across(a)) / (across(b) - across(a)))); return { top: a[2] + (b[2] - a[2]) * t, s: along(a) + (along(b) - along(a)) * t }; };
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = (q: readonly number[], d: number, h: number) => v3(q[0] - uz * d - X, h - F, q[1] + ux * d - Z), far = (q: readonly number[]) => Math.min(q[2] + 0.6, Math.max(q[2] - 0.4, land([q[0] + uz * 3.4, q[1] - ux * 3.4]) + 0.02));
    if (across(a) > 48) quad('pathEarth', p(a, -1.35, a[2] - 0.02), p(b, -1.35, b[2] - 0.02), p(b, -3.4, far(b)), p(a, -3.4, far(a)), UP);
    quad('stoneOld', p(a, 0.24, BED), p(b, 0.24, BED), p(b, 0.24, 20), p(a, 0.24, 20), v3(-uz, 0, ux));
  }
  // the low walk, from the foot of the parapet and of the slope to the wall
  const foot = (u: number) => { for (let i = 1; i < SLOPE.length; i++) { const [[a], [b]] = [SLOPE[i - 1], SLOPE[i]]; if (u <= b[1] && u >= a[1]) return a[0] + (b[0] - a[0]) * (u - a[1]) / (b[1] - a[1]); } for (let i = 1; i < UPSTREAM.length; i++) { const [a, b] = [UPSTREAM[i - 1], UPSTREAM[i]]; if (u <= b[1]) return a[0] + (b[0] - a[0]) * Math.max(0, u - a[1]) / (b[1] - a[1]); } return -9.3; };
  const rows = [9.95, 10, 10.25, 10.85, 11.8, 13, 14, 14.79, 14.8, 21.1, 27, 37.3, 49.6];
  for (let i = 1; i < rows.length; i++) { const [a, b] = [rows[i - 1], rows[i]], [p, q] = [level(a), level(b)]; quad('pathEarth', at(foot(a), a, p.top - 0.02), at(p.s - 0.2, a, p.top - 0.02), at(q.s - 0.2, b, q.top - 0.02), at(foot(b), b, q.top - 0.02), UP); }
  const head = ([s, u]: P) => Math.max(level(u).top, paved(spot(s - 1.5, u)) + 0.14);
  for (let i = 1; i < SLOPE.length; i++) { const [[a, b], [c, d]] = [SLOPE[i - 1], SLOPE[i]]; quad('lawn', at(...a, level(a[1]).top - 0.02), at(...b, head(b)), at(...d, head(d)), at(...c, level(c[1]).top - 0.02), UP); }
  // both ends of the slope, and the end of the walk where the land comes back
  const [[a, b]] = SLOPE, [c, d] = SLOPE.at(-1)!; kit.material = 'lawn'; for (const k of [-1, 1]) kit.tri(at(...a, level(a[1]).top - 0.02), at(...b, 22.4), at(...b, head(b)), way(0, k));
  const last = level(c[1]), stop = [last.s - 0.2, c[0], d[0]]; for (let i = 1; i < stop.length; i++) { const [p, q] = [stop[i - 1], stop[i]], y = (s: number) => Math.max(land(spot(s, c[1] + 0.1)), last.top) + 0.03; for (const k of [-1, 1]) quad('lawn', at(p, c[1], 22), at(q, c[1], 22), at(q, c[1], y(q)), at(p, c[1], y(p)), way(0, k)); }
};
export const SANTA_CLARA_HEADS_KINDS: Record<string, Builder> = { santaClaraHeads };
