import type { Landmark } from './registry.ts';
import { boundsOf, groundAlong, placeOn, runSolids, runStrip, wallRun, type Ground, type P2, type RunOpening, type RunSpec, type RunTower, type WallRun } from './fortPlan.ts';

// The two city walls of Derbent, from the citadel of Naryn-Kala down to the Caspian: today's (the north one as far as
// the lighthouse, the south one as far as a little past Orta-Kapy, the Dubary gate alone by the shore) and, for the look
// of the past, both whole and out into the sea. Plain numbers, no three.js.
//
// All lines and places are in the citadel's frame (derbent_naryn_kala: +x east, +z south, metres from its anchor); each
// piece has its own anchor on the wall and its own numbers from there. The lines are the middle of the wall; s counts
// metres along them from the citadel. The map has no walls: the lines lead through the gates it names (Jarchi, Kyrkhlyar,
// Kala, Bayat, Orta, Dubary) along the one strip between them that no house stands on.

export const DERBENT_ANCHOR = [48.2745, 42.0525] as const;
const NORTH_LINE: readonly P2[] = [[13, -168], [28, -252], [57, -284.5], [150, -333], [300, -391], [403, -447], [474, -505], [540, -543.7], [576, -555], [613.6, -569.6], [1342, -829.4], [1776, -984], [3190, -1486.2]];
const SOUTH_LINE: readonly P2[] = [[60, -30], [87, -43.6], [125, -57.5], [182, -75.5], [240.2, -91.4], [511.2, -178.5], [680.5, -234.4], [2418, -821.3], [3360, -1139]];
/** the ground under them over the sea level every 25 m (terrarium DEM; the Caspian lies at -27) */
const NORTH_GROUND = [
151.9, 136, 123.1, 117.8, 115.8, 113.3, 110.7, 108, 104.8, 99.6, 94.3, 87.7, 82, 79.3, 76, 73.8, 72.4, 71.1, 68.7, 66.4, 64.6, 61.6, 58.3, 55.1, 53.7, 52.5, 52.4, 52.2, 50.2, 47, 42.5, 39, 
38.2, 38.3, 38.2, 38.2, 36.1, 34.2, 31.8, 31.1, 30.9, 29.8, 28.5, 26.5, 24.9, 22.4, 20.9, 20.3, 20.7, 20.2, 19.5, 18.9, 17.8, 16.8, 15.9, 15.7, 14.1, 12.6, 11.9, 10.8, 9.6, 8.9, 8, 8, 8, 8, 
7.6, 6.9, 5.3, 4.2, 4.1, 5, 5.2, 5, 4.1, 2.5, 1, 2.1, 2.9, 2.4, 1, -1.3, -3, -3.9, -4, -4.5, -6.7, -7.4, -7.9, -8, -7.2, -8, -8.2, -9.1, -9.5, -10, -10.3, -11.9, -12, -11.7, -11.8, -12.2, 
-12.3, -13.8, -14, -14.3, -14.4, -14.4, -15, -16.7, -17, -18.1, -19.2, -21.7, -23.7, -24, -26.4, -24.8, -25.8, -26.6, -27.1, -27.4, -27.4, -27.3, -27.1, -27, -27, -27, -27, -27, -27, -27, 
-27, -27, -27, -27, -27, -27, -27, -27
];
const SOUTH_GROUND = [
153.7, 150.3, 140.6, 126.3, 115.4, 109.2, 106.8, 102.7, 99.5, 97.9, 95.4, 92.1, 89.3, 87, 84.5, 82, 80.2, 79.4, 77, 73.3, 69.8, 66.6, 62.4, 59, 56.7, 55.1, 53.9, 51.9, 48.8, 44.9, 41.3, 
38.3, 36, 34, 33.4, 32.4, 30, 29.7, 29, 27.7, 26.1, 25.4, 24, 22.3, 20.3, 19.7, 18.4, 18, 17.7, 15.9, 14.3, 14, 14, 13.2, 12.6, 11.9, 10.3, 9.8, 9, 8.3, 7.7, 6.8, 4.6, 3, 2.5, 2.1, 2.1, 
1.9, 0.4, 0.2, 0.8, 1, 0.6, -0.2, -1.2, -2.6, -2.5, -2, -2, -2, -2, -3, -3.3, -4.9, -6.4, -7, -7.8, -8.6, -9, -9, -9.6, -10, -10.9, -10.9, -9.9, -9, -9.6, -12.3, -13.1, -14, -14.9, -15, 
-15, -16.3, -17.7, -18.2, -17.8, -18.1, -19.6, -20, -19.5, -19.2, -20.3, -21.9, -22.9, -24, -24.9, -25.7, -26.4, -27, -27.3, -27.5, -27.5, -27.4, -27.3, -27.1, -27, -27, -27, -27, -27, -27, 
-27, -27, -27, -27, -27, -27, -27, -27
];

const gate = (s: number, half = 3.2, over = 1.4): RunOpening => ({ s, half, spring: 3.4, rise: half * 0.9, over });
const breach = (s: number, half: number): RunOpening => ({ s, half });
/** Towers every `step` metres, round and square by turns, clear of the openings; two square ones beside every named gate. */
function towers(from: number, to: number, step: number, openings: readonly RunOpening[], named: readonly number[]): RunTower[] {
  const out: RunTower[] = [];
  for (let s = from, i = 0; s < to; s += step, i++) {
    const r = i % 2 ? 3.6 : 3.9;
    if (openings.some((o) => Math.abs(o.s - s) < o.half + r + 5) || named.some((g) => Math.abs(g - s) < 24)) continue;
    out.push({ s, kind: i % 2 ? 'square' : 'round', r, out: i % 2 ? 4.4 : 4.8, up: 1.8 });
  }
  for (const g of named) for (const e of [-1, 1]) out.push({ s: g + e * 9.2, kind: 'square', r: 3.9, out: 4.6, up: 2.6 });
  return out;
}

type Piece = { id: string; name: string; spec: RunSpec; north: boolean };
const WALL = { t: 3.2, h: 8.8, mh: 1.9, foot: -4 };
const NORTH_TODAY = [gate(86), breach(386, 7), gate(718), breach(1502.5, 9), breach(1746, 21), gate(1921, 1.6, 0.6)];
const SOUTH_TODAY = [gate(30, 2.2), gate(191), breach(333, 5.4), gate(476)];
const today = (north: boolean, id: string, name: string, s0: number, s1: number): Piece => {
  const openings = north ? NORTH_TODAY : SOUTH_TODAY, named = north ? [86, 718] : [30, 191, 476];
  return { id, name, north, spec: { ...WALL, line: north ? NORTH_LINE : SOUTH_LINE, side: north ? 1 : -1, s0, s1, openings, towers: towers(45, north ? s1 - 6 : 440, 70, openings, named).filter((t) => north ? t.s < 650 || t.s > 700 : t.s < 478) } };
};
export const DERBENT_TODAY: readonly Piece[] = [
  today(true, 'derbent_north_wall_upper', 'Северная стена Дербента, верхняя часть', 8, 735), today(true, 'derbent_north_wall_middle', 'Северная стена Дербента, средняя часть', 735, 1493.5),
  today(true, 'derbent_north_wall_lower', 'Северная стена Дербента, нижняя часть', 1511.5, 1934), today(false, 'derbent_south_wall', 'Южная стена Дербента', 6, 646),
];

// The walls whole, about 600: every street and railway of today goes through an arch
const NORTH_PAST = [gate(86), gate(386, 4.6), gate(718), gate(1502.5, 8.4), gate(1921, 1.6, 0), gate(2698.5, 4.6), gate(2711, 5.3), gate(2731, 3), gate(2753), gate(2777, 3.3)].map((o) => ({ ...o, wide: o.half + (o.s > 2690 && o.s < 2720 ? 0.95 : 1.9) }));
const SOUTH_PAST = [gate(30, 2.2), gate(191), gate(333), gate(476), gate(654), gate(769), gate(915), gate(1044), gate(1193, 4.9), gate(1335), gate(1478), gate(1620), gate(1835, 1.6, 0), gate(2051, 3.4), gate(2488, 3.4), gate(2614.5, 8), gate(2774, 3), gate(2804, 3)];
const past = (north: boolean, k: number, s0: number, s1: number, end: number): Piece => {
  // flat arches over the wide ways, high enough for a train
  const openings = (north ? NORTH_PAST : SOUTH_PAST).map((o) => ({ ...o, spring: o.s > 2690 || o.s === 2614.5 ? 5 : 3.4, rise: Math.min(3.6, o.half * 0.9) })), named = north ? [86, 718] : [30, 191, 476, 2488];
  return { id: `derbent_naryn_kala@600-${north ? 'north' : 'south'}-${k}`, name: north ? 'Северная стена Дербента' : 'Южная стена Дербента', north,
    spec: { ...WALL, h: 10.2, mh: 1.8, line: north ? NORTH_LINE : SOUTH_LINE, side: north ? 1 : -1, s0, s1, openings, towers: [...towers(45, Math.min(s1, end - 30), north ? 70 : 100, openings, named).filter((t) => north ? t.s < 650 || t.s > 700 : (t.s < 478 || t.s > 650) && Math.abs(t.s - 2345) > 8), ...(s1 === end ? [{ s: end - 5, kind: 'round' as const, r: 6.5, out: 5.2, up: 3 }] : [])] } };
};
export const DERBENT_PAST_WALLS: readonly Piece[] = [
  ...([[8, 735], [735, 1480], [1480, 2230], [2230, 2940], [2940, 3450]] as const).map(([a, b], i) => past(true, i + 1, a, b, 3450)),
  ...([[6, 700], [700, 1400], [1400, 2110], [2110, 2860], [2860, 3420]] as const).map(([a, b], i) => past(false, i + 1, a, b, 3420)),
];

/** A piece in its own frame: its anchor in the citadel's frame, the wall's parts and the ground from there. */
export function derbentPiece(p: Piece): { at: P2; run: WallRun; ground: Ground; spec: RunSpec } {
  const mid = placeOn(p.spec.line, (p.spec.s0 + p.spec.s1) / 2), at: P2 = [Math.round(mid.x), Math.round(mid.z)];
  const line = p.spec.line.map(([x, z]): P2 => [Math.round((x - at[0]) * 100) / 100, Math.round((z - at[1]) * 100) / 100]), under = groundAlong(line, 25, p.north ? NORTH_GROUND : SOUTH_GROUND), zero = under(0, 0);
  const spec = { ...p.spec, line };
  return { at, spec, run: wallRun(spec), ground: (x, z) => under(x, z) - zero };
}

const M = 111194.9;
export const derbentLngLat = ([x, z]: P2): [number, number] => [DERBENT_ANCHOR[0] + x / (M * Math.cos(DERBENT_ANCHOR[1] * Math.PI / 180)), DERBENT_ANCHOR[1] - z / M];

/** The Dubary gate: what stands of the south wall by the shore, two towers on either side of a street. */
export const DUBARY = { s: 2488, half: 5, towers: [-8.6, 8.6], r: 3.3 } as const;
const dubary: RunSpec = { ...WALL, line: SOUTH_LINE, side: -1, s0: 2476, s1: 2500, openings: [breach(2488, 5.2)], towers: DUBARY.towers.map((d) => ({ s: 2488 + d, kind: 'square' as const, r: 3.3, out: 2.2, up: 1.4 })), stub: 1 };
export const DERBENT_DUBARY: Piece = { id: 'derbent_dubary_gate', name: 'Ворота Дубары-Капы', north: false, spec: { ...dubary, s0: 2476.4, s1: 2499.6 } };

const SOURCES = [
  'UNESCO, Citadel, Ancient City and Fortress Buildings of Derbent (whc.unesco.org/en/list/1070): two walls 300-400 m apart, ca 3.6 km from the citadel to the sea and ca 500 m into it, about 12 m high, 2.3-3.8 m thick, 73 towers, 46 of them on the north wall ca 70 m from each other',
  'znanierussia.ru, Derbentskaya stena: the north wall stands from Naryn-Kala to the lighthouse, round towers by turns with rectangular ones, a parapet with broad merlons; the south wall was taken down in the 19th century except its upper part',
  'The lines: gates and lighthouse from OpenStreetMap, between them the strip free of houses in the tiles (z14); the stretch from x 150 to 540 is bent so that the street beside it stays outside, a guess',
  'By eye: each tower\'s place and size, the gates\' height; the gates are made as wide as the streets the game leads through them (6.4 m), about twice the real width',
];

export function derbentWallEntry(p: Piece, extra: Partial<Landmark> = {}): Landmark {
  const { at, run, ground, spec } = derbentPiece(p), collider = runSolids(run, ground, 24), top = Math.max(...collider.map((s) => s.top)) + 0.1, b = boundsOf(collider, 0.6, top);
  const strip = runStrip(spec, 6, 1.4);
  return {
    id: p.id, part: 'derbent_naryn_kala', name: p.name, city: 'Derbent', country: 'Russia', anchor: derbentLngLat(at), heading: 0,
    clear: strip, bounds: b, dimensionsMeters: [b[3] - b[0], b[4] - b[1], b[5] - b[2]].map((v) => Math.round(v * 10) / 10) as [number, number, number],
    collider, lods: [500, 1700], sourceRefs: SOURCES, assetRequests: [], status: 'review_needed', ...extra,
  };
}

export const DERBENT_WALL_ENTRIES: readonly Landmark[] = [...DERBENT_TODAY, DERBENT_DUBARY].map((p) => derbentWallEntry(p));
