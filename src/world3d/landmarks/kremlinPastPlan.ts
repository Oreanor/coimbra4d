import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { groundAt, kremlinBounds, kremlinClear, kremlinSolids, kremlinTowers, type KremlinTower } from './kremlinPlan.ts';
import { ANNUNCIATION, ARCHANGEL, ARSENAL, DEPOSITION, DORMITION, FACETS, GRAND_PALACE, IVAN, KREMLIN_SQUARE_ENTRY, rectAt, SENATE, TEREM, kremlinSquareSolids, TSAR_BELL, type Ring, type Site } from './kremlinInnerPlan.ts';
import { FIRS, HOMES } from './kremlinPastLayout.ts';

// The Moscow Kremlin in five other years, in today's frame (kremlinPlan: x east, z south): the timber fort of 1156 in
// its pine wood, Ivan Kalita's oak one of 1340 with the first stone churches, Dmitry Donskoy's of white stone (1370),
// Ivan III's of brick before its towers had their tents (1510), and the whitewashed one of 1800. Where the lines of
// the first three ran is known roughly: they are drawn by the hill's brow; every house and every tree is a guess.

export type Stop = readonly [x: number, z: number, what?: 'gate' | 'tower' | 'round'];
export type Work = 'timber' | 'oak' | 'stone';
export type Fort = {
  work: Work;
  /** clockwise seen from above */
  loop: readonly Stop[];
  /** the earth bank under the wall, the wall's foot and top, its half thickness (m) */
  bank: number; from: number; top: number; half: number;
};
const at = (name: string): [number, number] => { const t = kremlinTowers.find((k) => k.name === name)!; return [t.x, t.z]; };

export const FORTS = {
  1156: { work: 'timber', bank: 4.5, from: 3.8, top: 8.2, half: 1.7, loop: [[62, 122, 'gate'], [38, 176], [-10, 200, 'tower'], [-60, 226], [-118, 246, 'tower'], [-165, 222], [-193, 176, 'gate'], [-190, 118], [-150, 64, 'tower'], [-90, 32], [-10, 34, 'gate'], [48, 64]] },
  1340: { work: 'oak', bank: 2.6, from: 2, top: 9.4, half: 2.1, loop: [[190, 88, 'gate'], [160, 163, 'tower'], [90, 200], [10, 212, 'gate'], [-55, 234, 'tower'], [-130, 258], [-208, 222, 'tower'], [-226, 150, 'gate'], [-206, 60], [-175, -30, 'tower'], [-130, -95, 'gate'], [-50, -118, 'tower'], [50, -112, 'gate'], [130, -68, 'tower'], [178, 2]] },
  1370: { work: 'stone', bank: 0, from: -10, top: 9, half: 1.6, loop: [[...at('Спасская'), 'gate'], [...at('Набатная'), 'tower'], [...at('Константино-Еленинская'), 'gate'], [...at('Беклемишевская'), 'round'], [...at('Вторая безымянная'), 'tower'], [...at('Тайницкая'), 'gate'], [...at('Благовещенская'), 'tower'], [...at('Водовзводная'), 'round'], [...at('Боровицкая'), 'gate'], [...at('Комендантская'), 'tower'], [...at('Троицкая'), 'gate'], [-120, -190, 'round'], [...at('Никольская'), 'gate'], [...at('Сенатская'), 'tower']] },
} as const satisfies Record<number, Fort>;
export type FortYear = keyof typeof FORTS;

/** The gateway of these forts: half its width, its height; the towers' half sides. */
export const GATE = { half: 2.8, high: 5.4 }, TOWER = { gate: 5.6, tower: 4.2, round: 5.2 } as const;

export type FortRun = { a: Stop; b: Stop; along: [number, number]; out: [number, number]; length: number };
export const runsOf = (fort: Fort): FortRun[] => fort.loop.map((a, i) => {
  const b = fort.loop[(i + 1) % fort.loop.length], dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz), along: [number, number] = [dx / length, dz / length];
  return { a, b, length, along, out: [along[1], -along[0]] };
});
/** The way out at a stop: between the ways out of its two runs. */
export const facing = (fort: Fort, i: number): [number, number] => {
  const runs = runsOf(fort), p = runs[(i + runs.length - 1) % runs.length].out, q = runs[i].out, l = Math.hypot(p[0] + q[0], p[1] + q[1]);
  return [(p[0] + q[0]) / l, (p[1] + q[1]) / l];
};
/** how far from a stop's middle the wall begins */
export const setOff = (s: Stop) => s[2] === 'gate' ? GATE.half + 0.4 : 0;

const inside = (x: number, z: number, ring: readonly (readonly [number, number, ...unknown[]])[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > z !== ring[j][1] > z && x < (ring[j][0] - ring[i][0]) * (z - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) odd = !odd;
  return odd;
};
const toLine = (x: number, z: number, ring: readonly (readonly [number, number, ...unknown[]])[]) => Math.min(...ring.map((a, i) => {
  const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}));

/** The small white churches of the 14th century: their place, half length and width, walls, the dome's drum and top. */
export type Chapel = { site: Site; half: [number, number]; h: number; r: number; top: number };
const chapel = (x: number, z: number, deg: number, size: number): Chapel => ({ site: { x, z, deg }, half: [size, size * 0.92], h: size * 1.6, r: size * 0.34, top: size * 1.6 + size * 2.4 });
export const CHAPELS_OF = {
  // the Saviour in the Wood, the Dormition, the Archangel's
  1340: [chapel(-97, 168, 14, 5.6), chapel(-28, 75, 16.7, 7.4), chapel(15, 156, 7, 6)],
  // and the Miracle's (its monastery by the eastern gate), the Annunciation's
  1370: [chapel(-97, 168, 14, 5.6), chapel(-28, 75, 16.7, 7.4), chapel(15, 156, 7, 6), chapel(92, -18, 12, 6.4), chapel(-38, 174.5, 14, 4.6)],
  1510: [chapel(-97, 168, 14, 5.6), chapel(92, -18, 12, 7.2), chapel(176, -62, 20, 6.4)],
} as const;
/** the bell tower church of 1329, where Ivan the Great stands: an octagon, its radius, eaves, tip */
export const OLD_IVAN = { x: IVAN.site.x, z: IVAN.site.z, r: 4.6, eaves: 15, top: 24 };
/** the prince's court: its middle and turn, by year (today's Terem stands there) */
export const COURT: Site = { x: -72, z: 122, deg: 14 };
export const COURT_HALVES: { u: number; v: number; hu: number; hv: number; h: number; ridge: number }[] = [
  { u: 0, v: 0, hu: 9, hv: 6, h: 8, ridge: 13 }, { u: -15, v: 4, hu: 6, hv: 5, h: 6, ridge: 10 }, { u: 14, v: -3, hu: 4, hv: 4, h: 12, ridge: 19 },
];
/** the timber church by the western gate, 1156: its middle and turn */
export const TIMBER_CHURCH: Site = { x: -128, z: 186, deg: 12 };
/** Ivan III's bell tower: 60 m, two tiers under a dome */
export const IVAN_1510 = { ...IVAN, tiers: [{ r: 7.7, y0: 0, y1: 24 }, { r: 5.6, y0: 24, y1: 42 }], drum: { r: 3.6, y1: 48.5 }, dome: 55.5, top: 60 };
/** The brick towers of 1510: low roofs of boards behind their merlons; one of today's was not there yet. */
export const TOWERS_1510: KremlinTower[] = kremlinTowers.filter((t) => t.name !== 'Царская').map((t) => t.name === 'Кутафья' ? t : ({
  ...t, spec: { ...t.spec, clock: undefined, starSpan: undefined, crown: 'vane', tiers: [{ shape: t.spec.body === 'round' ? 'oct' : 'square', scale: 0.8, top: t.spec.shaft + 2.4 }], tent: { sides: t.spec.body === 'round' ? 8 : 4, top: t.spec.shaft + 2.4 + Math.min(t.hx, t.hz) * 0.95 }, crownTop: t.spec.shaft + 4.4 + Math.min(t.hx, t.hz) * 0.95 },
}));
/** Those of 1800: as today, gilt eagles where the stars are now. */
export const TOWERS_1800: KremlinTower[] = kremlinTowers.map((t) => t.spec.crown === 'star' ? { ...t, spec: { ...t.spec, crown: 'eagle' as const } } : t);
/** 1800: Rastrelli's low palace on the river's brow; the Miracle and the Ascension monasteries by the eastern gate. */
export const OLD_PALACE = { ring: GRAND_PALACE.ring, court: GRAND_PALACE.court, h: 14.5 };
export const CLOISTERS: { ring: Ring; h: number }[] = [{ ring: rectAt({ x: 78, z: 14, deg: 12 }, -20, -7, 20, 7), h: 11 }, { ring: rectAt({ x: 194, z: -30, deg: 20 }, -9, -20, 9, 20), h: 11 }];

const pads = (year: FortYear | 1510): { x: number; z: number; r: number }[] => [
  { x: COURT.x, z: COURT.z, r: year === 1510 ? 74 : 30 },
  ...(year === 1156 ? [{ x: TIMBER_CHURCH.x, z: TIMBER_CHURCH.z, r: 17 }] : [{ x: IVAN.site.x, z: IVAN.site.z, r: 22 }, ...CHAPELS_OF[year].map((c) => ({ x: c.site.x, z: c.site.z, r: 20 }))]),
  ...(year === 1510 ? [{ x: 10, z: 110, r: 70 }] : []),
];
const fortRing = (year: FortYear | 1510) => year === 1510 ? FORTS[1370].loop : FORTS[year].loop;
/** The houses inside a year's walls. */
export const homesOf = (year: FortYear | 1510) => {
  const ring = fortRing(year), keep = pads(year);
  return HOMES.filter(([x, z], i) => inside(x, z, ring) && toLine(x, z, ring) > 13 && keep.every((p) => Math.hypot(p.x - x, p.z - z) > p.r) && (year === 1156 || i % 7 !== 3));
};
/** The wood round the first two forts. */
export const firsOf = (year: 1156 | 1340) => FIRS.filter(([x, z], i) => !inside(x, z, FORTS[year].loop) && toLine(x, z, FORTS[year].loop) > 15 && (year === 1156 || i % 3 === 0));
/** half length, half depth, wall, ridge by kind (HOMES) */
export const HOME_SIZES = [[4.6, 3.3, 2.9, 5.6], [5.2, 3.9, 5.4, 9], [4, 3, 2.4, 4.6]] as const;

const box = (x: number, z: number, deg: number, hu: number, hv: number): Ring => rectAt({ x, z, deg }, -hu, -hv, hu, hv);
const band = (r: FortRun, s0: number, s1: number, o0: number, o1: number): Ring => ([[s0, o0], [s1, o0], [s1, o1], [s0, o1]] as const).map(([s, o]) => [r.a[0] + r.along[0] * s + r.out[0] * o, r.a[1] + r.along[1] * s + r.out[1] * o]);

export function fortSolids(year: FortYear): LandmarkSolid[] {
  const fort: Fort = FORTS[year], out: LandmarkSolid[] = [], reach = fort.half + (fort.bank ? fort.bank * 0.7 : 0);
  for (const r of runsOf(fort)) {
    const s0 = setOff(r.a), s1 = r.length - setOff(r.b), n = Math.ceil((s1 - s0) / 25);
    for (let k = 0; k < n; k++) {
      const a = s0 + (s1 - s0) * k / n, b = s0 + (s1 - s0) * (k + 1) / n, m = (a + b) / 2;
      out.push({ rings: [band(r, a, b, -reach, reach)], base: -5, top: fort.top + 1.6, lift: groundAt(r.a[0] + r.along[0] * m, r.a[1] + r.along[1] * m) });
    }
  }
  fort.loop.forEach((s, i) => {
    if (!s[2]) return;
    const [ox, oz] = facing(fort, i), h = TOWER[s[2]], lift = groundAt(s[0], s[1]), deg = Math.atan2(-oz, ox) * 180 / Math.PI, site = { x: s[0], z: s[1], deg };
    if (s[2] !== 'gate') { out.push({ rings: [rectAt(site, -h, -h, h, h)], base: -5, top: 13, lift }); return; }
    for (const e of [-1, 1]) out.push({ rings: [rectAt(site, -h, Math.min(e * GATE.half, e * h), h, Math.max(e * GATE.half, e * h))], base: -5, top: 15, lift });
    out.push({ rings: [rectAt(site, -h, -GATE.half, h, GATE.half)], base: GATE.high, top: 15, lift });
  });
  return out;
}
const homeSolids = (year: FortYear | 1510): LandmarkSolid[] => homesOf(year).map(([x, z, deg, kind]) => { const [hu, hv, , ridge] = HOME_SIZES[kind]; return { rings: [box(x, z, deg, hu, hv)], base: -3, top: ridge - 1, lift: groundAt(x, z) }; });
const chapelSolids = (list: readonly Chapel[]): LandmarkSolid[] => list.map((c) => ({ rings: [rectAt(c.site, -c.half[0], -c.half[1], c.half[0] + c.half[1] * 0.4, c.half[1])], base: -6, top: c.h, lift: groundAt(c.site.x, c.site.z) }));
const firSolids = (year: 1156 | 1340): LandmarkSolid[] => firsOf(year).map(([x, z, h]) => ({ rings: [box(x, z, 0, 0.35, 0.35)], base: -2, top: h * 0.8, lift: groundAt(x, z) }));
const courtSolids = (): LandmarkSolid[] => COURT_HALVES.map((c) => ({ rings: [rectAt(COURT, c.u - c.hu, c.v - c.hv, c.u + c.hu, c.v + c.hv)], base: -5, top: c.h + 1, lift: groundAt(COURT.x, COURT.z) }));
const plain = (ring: Ring, top: number, holes: Ring[] = []): LandmarkSolid => ({ rings: [ring, ...holes], base: -10, top, lift: groundAt(ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length) });

/** Everything of today inside the walls goes, with the walls. */
const HILL: Ring = kremlinTowers.filter((t) => t.name !== 'Кутафья').map((t) => [t.x, t.z]);
const cleared: Ring[] = [...kremlinClear, HILL];

type Frame = { anchor: [number, number]; heading: number };
const REFS = 'The fortress\'s frame, relief and towers: landmarks/kremlinPlan. The years and the makers of the walls and churches are the chronicles\'; the walls\' lines on the hill, their height and dress, the houses and the trees are guesses after the usual reconstructions (Vasnetsov\'s and Voronin\'s among them), from memory';
const entry = (frame: Frame, id: string, collider: LandmarkSolid[], high: number, lods: [number, number], clear = false): Landmark => ({
  id, name: 'Московский Кремль', city: 'Moscow', country: 'Russia', sourceRefs: [REFS], ...frame,
  dimensionsMeters: [kremlinBounds[3] - kremlinBounds[0], high, kremlinBounds[5] - kremlinBounds[2]],
  bounds: [kremlinBounds[0], -36, kremlinBounds[2], kremlinBounds[3], high, kremlinBounds[5]],
  lods, clear: [], clearRings: clear ? cleared : undefined, collider, status: 'review_needed', assetRequests: [],
});
const K = 'moscow_kremlin';
const square1510 = (): LandmarkSolid[] => [
  ...[DORMITION, ARCHANGEL].map((c) => plain(rectAt(c.site, c.u[0], c.v[0], c.u[1] + 3, c.v[1]), c.h + 2)), plain(rectAt(DEPOSITION.site, -6, -6, 7, 6), DEPOSITION.h), plain(rectAt(ANNUNCIATION.site, ...ANNUNCIATION.gallery), 11),
  plain(rectAt(FACETS.site, FACETS.u[0], FACETS.v[0], FACETS.u[1], FACETS.v[1]), FACETS.h + 3), plain(rectAt(TEREM.site, TEREM.u[0], TEREM.v[0], TEREM.u[1], TEREM.v[1]), 15),
  plain(rectAt(IVAN.site, -7, -7, 7, 7), 24), { ...plain(rectAt(IVAN.site, -5, -5, 5, 5), 54), base: 24 },
];

export const kremlinPast = (frame: Frame): PastLook[] => [
  { of: K, year: 1156, hides: ['st_basils'], shows: [entry(frame, `${K}@1156`, [...fortSolids(1156), ...homeSolids(1156), ...firSolids(1156), ...courtSolids(), { rings: [box(TIMBER_CHURCH.x, TIMBER_CHURCH.z, TIMBER_CHURCH.deg, 8, 5)], base: -4, top: 9, lift: groundAt(TIMBER_CHURCH.x, TIMBER_CHURCH.z) }], 45, [420, 1300], true)] },
  { of: K, year: 1340, hides: ['st_basils'], shows: [
    entry(frame, `${K}@1340`, [...fortSolids(1340), ...homeSolids(1340), ...firSolids(1340), ...courtSolids()], 45, [420, 1300], true),
    entry(frame, `${K}@1340-churches`, [...chapelSolids(CHAPELS_OF[1340]), plain(box(OLD_IVAN.x, OLD_IVAN.z, 0, 4.6, 4.6), 15)], 50, [500, 1600])] },
  { of: K, year: 1370, about: true, hides: ['st_basils'], shows: [
    entry(frame, `${K}@1370`, [...fortSolids(1370), ...homeSolids(1370), ...courtSolids()], 45, [460, 1500], true),
    entry(frame, `${K}@1370-churches`, [...chapelSolids(CHAPELS_OF[1370]), plain(box(OLD_IVAN.x, OLD_IVAN.z, 0, 4.6, 4.6), 15)], 50, [500, 1600])] },
  { of: K, year: 1510, about: true, hides: ['st_basils'], shows: [
    entry(frame, `${K}@1510`, kremlinSolids, 60, [500, 1700], true),
    entry(frame, `${K}@1510-homes`, homeSolids(1510), 30, [380, 1200]),
    entry(frame, `${K}@1510-square`, [...square1510(), ...chapelSolids(CHAPELS_OF[1510])], 80, [620, 1900])] },
  { of: K, year: 1800, about: true, shows: [
    entry(frame, `${K}@1800`, kremlinSolids, 95, [520, 1800], true),
    { ...KREMLIN_SQUARE_ENTRY, part: undefined, id: `${K}@1800-square`, clear: [], clearRings: undefined, sourceRefs: [REFS], collider: [...kremlinSquareSolids().filter((s) => s.top !== GRAND_PALACE.h + 3 && s.top !== TSAR_BELL.top), plain(OLD_PALACE.ring, OLD_PALACE.h + 3, [OLD_PALACE.court])] },
    entry(frame, `${K}@1800-palaces`, [plain(SENATE.ring, SENATE.h + 4, SENATE.courts), plain(ARSENAL.ring, ARSENAL.h + 4, [ARSENAL.court]), ...CLOISTERS.map((c) => plain(c.ring, c.h + 3)), ...chapelSolids(CHAPELS_OF[1510].slice(1))], 66, [700, 2100])] },
];
