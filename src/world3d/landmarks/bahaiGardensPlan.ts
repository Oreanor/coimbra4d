import type { Landmark, LandmarkSolid } from './registry.ts';

// The Bahá'í gardens on Mount Carmel, Haifa: nine terraces up from the end of Ben Gurion Avenue to the Shrine of the
// Báb, its own, and nine more to the top of the hill. Plain numbers, no three.js.
//
// One frame for everything: the middle of the shrine, +z down the axis towards the sea, metres; heights are over the
// ground at the shrine. Terraces are not placed by hand one by one: each lies just over the highest ground along its
// back edge, stands on a wall towards the sea, and a flight of steps leads from its front down to the back of the next.
// The ground is the game's own (a grid of 32 m, smoothed) after landmarks/trueGround has evened the slope across.

export type P2 = [number, number];
/** The ground every 10 m down the axis from GROUND_FROM and every 20 m across from x = -60, decimetres. */
const GROUND_FROM = -420, ACROSS = 60;
const GROUND: readonly (readonly number[])[] = [
  [1254, 1275, 1268, 1269, 1278, 1277, 1271], // -420
  [1242, 1262, 1250, 1247, 1260, 1262, 1255],
  [1228, 1247, 1218, 1224, 1240, 1239, 1228],
  [1213, 1213, 1189, 1202, 1212, 1206, 1201],
  [1177, 1174, 1163, 1172, 1172, 1173, 1174],
  [1137, 1134, 1132, 1131, 1132, 1134, 1137], // -370
  [1095, 1094, 1092, 1091, 1092, 1093, 1097],
  [1048, 1053, 1051, 1051, 1051, 1053, 1057],
  [1016, 1012, 1010, 1010, 1010, 1013, 1018],
  [975, 971, 969, 968, 969, 972, 975],
  [933, 930, 927, 927, 928, 930, 934], // -320
  [891, 888, 886, 885, 886, 888, 892],
  [849, 846, 845, 844, 844, 846, 850],
  [805, 804, 802, 802, 802, 804, 807],
  [752, 762, 760, 760, 760, 762, 765],
  [723, 720, 718, 717, 718, 720, 724], // -270
  [682, 678, 676, 675, 676, 678, 681],
  [640, 636, 633, 632, 633, 636, 639],
  [598, 593, 590, 589, 590, 593, 597],
  [555, 551, 547, 545, 546, 551, 555],
  [511, 508, 503, 502, 503, 507, 513], // -220
  [457, 463, 459, 458, 460, 462, 470],
  [413, 418, 415, 411, 412, 418, 428],
  [366, 373, 363, 356, 362, 374, 370],
  [317, 321, 296, 302, 312, 312, 310],
  [262, 251, 229, 244, 249, 244, 249], // -170
  [193, 181, 168, 192, 181, 175, 191],
  [126, 110, 116, 134, 114, 114, 137],
  [75, 72, 73, 76, 52, 90, 83],
  [46, 49, 39, 25, 35, 59, 30],
  [28, 25, 9, 17, 23, 23, 11], // -120
  [16, 5, 8, 10, 10, 6, 9],
  [4, 4, 6, 5, 5, 5, 6],
  [3, 4, 4, 4, 4, 3, 3],
  [2, 3, 3, 3, 3, 3, 2],
  [0, 2, 3, 3, 3, 2, 2], // -70
  [-1, 2, 2, 2, 2, 2, 1],
  [0, 1, 2, 2, 2, 1, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 1, 0, 0, 0], // -20
  [-1, 0, 0, 0, 0, 0, 0],
  [-12, -1, -1, 0, 0, -3, 0],
  [-22, -6, -3, 0, -7, -7, 0],
  [-29, -10, -6, -12, -18, -9, -7],
  [-37, -16, -26, -30, -28, -15, -33], // 30
  [-48, -43, -55, -50, -42, -44, -56],
  [-74, -78, -84, -76, -77, -77, -78],
  [-111, -112, -110, -110, -111, -111, -110],
  [-154, -147, -145, -145, -146, -146, -149],
  [-198, -183, -181, -180, -180, -182, -187], // 80
  [-230, -218, -216, -214, -215, -218, -224],
  [-262, -254, -251, -249, -250, -254, -259],
  [-298, -289, -285, -283, -285, -289, -292],
  [-333, -323, -318, -318, -319, -324, -324],
  [-367, -358, -353, -350, -352, -358, -358], // 130
  [-400, -392, -385, -382, -385, -392, -396],
  [-433, -424, -417, -415, -417, -423, -433],
  [-463, -455, -449, -448, -449, -454, -467],
  [-493, -486, -481, -478, -480, -486, -496],
  [-523, -516, -511, -509, -511, -516, -522], // 180
  [-553, -545, -540, -539, -541, -545, -547],
  [-582, -574, -570, -569, -570, -575, -573],
  [-609, -604, -599, -597, -599, -604, -605],
  [-636, -633, -628, -626, -628, -633, -638],
  [-666, -661, -657, -655, -656, -661, -667], // 230
  [-697, -690, -686, -683, -684, -689, -696],
  [-728, -719, -712, -710, -712, -718, -724],
  [-757, -746, -738, -737, -739, -746, -749],
  [-784, -773, -765, -763, -764, -773, -774],
  [-814, -801, -790, -786, -790, -800, -807], // 280
  [-843, -825, -813, -810, -815, -822, -841],
  [-866, -845, -835, -835, -836, -843, -868],
  [-878, -865, -858, -856, -857, -863, -886],
  [-890, -883, -874, -875, -878, -882, -891],
  [-905, -894, -888, -893, -897, -890, -893], // 330
  [-916, -904, -903, -909, -907, -900, -893],
  [-921, -915, -917, -920, -917, -910, -902],
  [-927, -927, -928, -931, -927, -922, -915],
];
export function groundAt(x: number, z: number) {
  const u = Math.min(5.999, Math.max(0, (x + ACROSS) / 20)), v = Math.min(GROUND.length - 1.001, Math.max(0, (z - GROUND_FROM) / 10));
  const i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, a = GROUND[j], b = GROUND[j + 1];
  return ((a[i] * (1 - s) + a[i + 1] * s) * (1 - t) + (b[i] * (1 - s) + b[i + 1] * s) * t) / 10;
}
const highest = (x0: number, x1: number, z0: number, z1: number) => {
  let top = -Infinity;
  for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 12) for (let z = z0; z <= z1 + 0.01; z += Math.max(1, (z1 - z0) / 8)) top = Math.max(top, groundAt(x, z));
  return top;
};

export type Terrace = {
  id: string;
  /** its back and front edge on the axis, half its width, how far its front corners stand back (the walls are arcs) */
  back: number; front: number; half: number; bow: number;
  level: number;
  /** what lies on it: lawns, a small fountain between them, the big one by the street, nothing of these (a bridge, the shrine's own) */
  kind: 'lawn' | 'fountain' | 'plaza' | 'bridge' | 'shrine';
  piece: 'upper' | 'shrine' | 'lower';
};
/** Two flights round a sloping garden: its middle on the axis, from the upper landing to the lower. */
export type Circle = { id: string; z: number; top: number; bottom: number };

export const STAIRS = { half: 3, cheek: 1.4, rise: 0.18, steep: 0.62 } as const;
export const CIRCLE = { r: 14, stairs: 3.2, landing: 3.4 } as const;
/** Clear height over a street under a bridge, with the deck. */
const OVER = 5.3;
/** The two streets: their middle on the axis and half the strip that stays open under the bridges. */
export const HATZIONUT = { z: -100, half: 13 } as const, ABBAS = { z: 166.5, half: 7 } as const;

const terrace = (id: string, back: number, depth: number, half: number, kind: Terrace['kind'], piece: Terrace['piece'], bow = half * half / 260): Terrace =>
  ({ id, back, front: back + depth, half, bow, kind, piece, level: Math.round((highest(-half * 0.8, half * 0.8, back, back + 1) + 0.25) * 100) / 100 });
const bridge = (id: string, back: number, front: number, half: number, over: { z: number; half: number }, piece: Terrace['piece']): Terrace =>
  ({ id, back, front, half, bow: 0, kind: 'bridge', piece, level: Math.round((highest(-half, half, over.z - over.half * 0.7, over.z + over.half * 0.7) + OVER) * 100) / 100 });

/** From the top of the hill down. */
export const TERRACES: readonly Terrace[] = [
  terrace('t19', -401, 11, 24, 'lawn', 'upper'), terrace('t18', -372, 11, 28, 'fountain', 'upper'),
  terrace('t16', -313, 11, 31, 'lawn', 'upper'), terrace('t14', -246, 11, 29, 'fountain', 'upper'), terrace('t12', -149, 12, 36, 'lawn', 'upper'),
  bridge('t11', -119, -83, 21, HATZIONUT, 'upper'),
  terrace('t10', -66, 102, 56, 'shrine', 'shrine', 11),
  terrace('t9', 54, 12, 42, 'lawn', 'lower'), terrace('t8', 80, 12, 40, 'fountain', 'lower'), terrace('t7', 106, 12, 37, 'lawn', 'lower'), terrace('t6', 131, 12, 34, 'fountain', 'lower'),
  bridge('abbas', 156, 177, 7, ABBAS, 'lower'),
  terrace('t5', 200, 11, 32, 'lawn', 'lower'), terrace('t4', 224, 11, 30, 'fountain', 'lower'), terrace('t3', 248, 11, 28, 'lawn', 'lower'), terrace('t2', 272, 11, 26, 'lawn', 'lower'),
  terrace('t1', 305, 20, 25, 'plaza', 'lower', 0),
];
const terraceOf = (id: string) => TERRACES.find((t) => t.id === id)!;

const circle = (id: string, z: number, below: string): Circle => {
  const lower = terraceOf(below), reach = CIRCLE.r + CIRCLE.stairs + CIRCLE.landing, back = z - reach;
  // its lower landing is the terrace below, where that one begins right there
  const near = lower.back - (z + reach) < 1;
  return { id, z, top: Math.round((highest(-6, 6, back, back + 1) + 0.25) * 100) / 100, bottom: near ? lower.level : Math.round((highest(-6, 6, z + reach - CIRCLE.landing, z + reach) + 0.25) * 100) / 100 };
};
/** Between terraces 18 and 16, 16 and 14, 14 and 12: with them nine above the shrine. */
export const CIRCLES: readonly Circle[] = [circle('t17', -333.2, 't16'), circle('t15', -266.2, 't14'), circle('t13', -199.5, 't12')];

/** A straight flight down the axis: from where to where, its two levels. */
export type Flight = { from: number; to: number; high: number; low: number; piece: Terrace['piece'] };
type Stop = { front: number; back: number; high: number; low: number; piece: Terrace['piece'] };
const reach = CIRCLE.r + CIRCLE.stairs + CIRCLE.landing;
const STOPS: Stop[] = [
  ...TERRACES.map((t): Stop => ({ back: t.back, front: t.front, high: t.level, low: t.level, piece: t.piece })),
  ...CIRCLES.map((c): Stop => ({ back: c.z - reach, front: c.z + reach, high: c.top, low: c.bottom, piece: 'upper' })),
].sort((a, b) => a.back - b.back);
export const FLIGHTS: readonly Flight[] = STOPS.slice(1).flatMap((lower, i) => {
  const upper = STOPS[i], drop = upper.low - lower.high;
  if (lower.back - upper.front < 1 && drop < 0.3) return [];
  // where the gap is short the foot of the flight comes out onto the lower terrace
  return [{ from: upper.front, to: Math.max(lower.back, upper.front + drop / STAIRS.steep), high: upper.low, low: lower.high, piece: upper.piece === 'shrine' ? 'lower' as const : upper.piece }];
});
/** Down from the plaza to the street. */
export const STREET_STEPS = { half: 9, from: 325, to: 338, low: groundAt(0, 338) + 0.1 } as const;

/** The round fountain of the plaza. */
export const FOUNTAIN = { z: 314.6, r: 5 } as const;

/** Points of a terrace's front, left to right: an arc whose ends stand back. */
export function frontOf(t: Terrace, n = 12): P2[] {
  return Array.from({ length: n + 1 }, (_, i): P2 => { const x = -t.half + i / n * 2 * t.half; return [x, t.front - t.bow * (x / t.half) ** 2]; });
}
export const outlineOf = (t: Terrace, n = 12): P2[] => [...frontOf(t, n), [t.half, t.back], [-t.half, t.back]];
/** The level of the flights round a circle at an angle from the sea's side (0) to the hill's (π). */
export const circleLevel = (c: Circle, a: number) => c.bottom + (c.top - c.bottom) * (1 - Math.cos(a)) / 2;

/** The shrine, over its terrace: an arcade round the old house, an octagon, a drum of eighteen windows, the dome. */
export const SHRINE = {
  steps: [[16.1, 0.2], [15.7, 0.4], [15.3, 0.6]] as const, floor: 0.6,
  /** the arcade's outer face, how thick it is, its corner piers, bays a side */
  arcade: 14.2, wall: 0.8, pier: 1.35, bays: 7, columns: 0.33, spring: 4.9, arch: 2.1, cornice: 8.3, roof: 9, parapet: 10.7,
  house: 9.6,
  /** half across the octagon's faces */
  octagon: 8.5, octagonTop: 16.6, pinnacle: 22,
  drum: 6.5, drumTop: 25.4, brim: 7.9, crown: 28, dome: 7.05, domeTop: 36.4, top: 40.4,
} as const;
export const shrineLevel = terraceOf('t10').level;

export const boxRing = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const ngonRing = (r: number, n: number, turn = 0): P2[] => Array.from({ length: n }, (_, k): P2 => [Math.cos(turn + k / n * Math.PI * 2) * r, Math.sin(turn + k / n * Math.PI * 2) * r]);

/** What stops a car, in the frame of the gardens; `lift` is the ground under each piece. */
function solids(piece: Terrace['piece']): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  const put = (ring: P2[], ground: number, top: number, base = 0) => out.push({ rings: [ring], base, top: top - ground, lift: ground });
  for (const t of TERRACES) if (t.piece === piece) {
    if (t.kind !== 'bridge') { put(outlineOf(t, 8), groundAt(0, t.front), t.level); continue; }
    const over = t.id === 'abbas' ? ABBAS : HATZIONUT, a = over.z - over.half, b = over.z + over.half, w = t.half;
    put(boxRing(-w, t.back, w, a), groundAt(0, a), t.level);
    put(boxRing(-w, b, w, t.front), groundAt(0, t.front), t.level);
    const g = groundAt(0, over.z);
    put(boxRing(-w, a, w, b), g, t.level, t.level - 0.9 - g);
  }
  const w = STAIRS.half + STAIRS.cheek;
  for (const f of FLIGHTS) if (f.piece === piece) {
    const n = Math.max(3, Math.round((f.high - f.low) / 0.6));
    for (let i = 0; i < n; i++) {
      const z0 = f.from + (f.to - f.from) * i / n, z1 = f.from + (f.to - f.from) * (i + 1) / n, top = f.high + (f.low - f.high) * (i + 0.5) / n;
      const g = Math.min(groundAt(0, z1), top - 0.1);
      put(boxRing(-w, z0, w, z1), g, top);
    }
  }
  if (piece === 'lower') {
    const s = STREET_STEPS, high = terraceOf('t1').level, n = 10;
    for (let i = 0; i < n; i++) { const z0 = s.from + (s.to - s.from) * i / n, z1 = s.from + (s.to - s.from) * (i + 1) / n; put(boxRing(-s.half, z0, s.half, z1), groundAt(0, z1) - 0.2, high + (s.low - high) * (i + 0.5) / n); }
    put(ngonRing(5, 10).map(([x, z]): P2 => [x, z + FOUNTAIN.z]), groundAt(0, FOUNTAIN.z), high + 0.7);
  }
  if (piece === 'upper') for (const c of CIRCLES) {
    const r0 = CIRCLE.r, r1 = CIRCLE.r + CIRCLE.stairs, n = 14;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const at = (r: number, a: number): P2 => [s * Math.sin(a) * r, c.z + Math.cos(a) * r], a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI, am = (a0 + a1) / 2;
      const p = at((r0 + r1) / 2, am), top = circleLevel(c, am);
      put([at(r0 - 0.3, a0), at(r1 + 0.3, a0), at(r1 + 0.3, a1), at(r0 - 0.3, a1)], Math.min(groundAt(...p), top - 0.1), top);
    }
    put(boxRing(-5, c.z - reach, 5, c.z - r1 + 0.4), groundAt(0, c.z - r1), c.top);
    if (c.bottom !== TERRACES.find((t) => Math.abs(t.back - c.z - reach) < 1)?.level) put(boxRing(-5, c.z + r1 - 0.4, 5, c.z + reach), groundAt(0, c.z + reach), c.bottom);
  }
  if (piece === 'shrine') {
    const S = SHRINE, L = shrineLevel, g = groundAt(0, 36), stand = (ring: P2[], from: number, to: number) => put(ring, g, L + to, L + from - g);
    stand(boxRing(-15.7, -15.7, 15.7, 15.7), 0, S.floor);
    // the arcade: corner piers and columns, the wall over the arches, the house within
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = S.arcade - S.pier / 2; stand(boxRing(x * m - S.pier / 2, z * m - S.pier / 2, x * m + S.pier / 2, z * m + S.pier / 2), 0, S.roof); }
    for (const [x, z] of columnPlaces()) stand(boxRing(x - 0.45, z - 0.45, x + 0.45, z + 0.45), 0, S.spring + 1);
    stand(boxRing(-S.house, -S.house, S.house, S.house), 0, S.roof);
    stand(boxRing(-S.arcade, -S.arcade, S.arcade, S.arcade), S.spring + 1, S.roof);
    const o = S.octagon / Math.cos(Math.PI / 8);
    stand(ngonRing(o, 8, Math.PI / 8), S.roof, S.octagonTop);
    stand(ngonRing(S.drum, 12), S.octagonTop, S.drumTop);
    stand(ngonRing(S.brim, 12), S.drumTop, S.crown);
    for (const [f, a, b] of [[0.98, 0, 0.45], [0.82, 0.45, 0.72], [0.5, 0.72, 1]] as const) stand(ngonRing(S.dome * f, 12), S.crown + (S.domeTop - S.crown) * a, S.crown + (S.domeTop - S.crown) * b);
    stand(ngonRing(1.1, 6), S.domeTop, S.top - 1.4);
  }
  return out;
}
/** The arcade's columns: six between the piers of each side. */
export function columnPlaces(): P2[] {
  const m = SHRINE.arcade - SHRINE.wall / 2, step = 2 * (SHRINE.arcade - SHRINE.pier) / SHRINE.bays, out: P2[] = [];
  for (let i = 1; i < SHRINE.bays; i++) { const u = -SHRINE.arcade + SHRINE.pier + i * step; out.push([u, m], [u, -m], [m, u], [-m, u]); }
  return out;
}

const HEADING = 152.8 * Math.PI / 180, SHRINE_AT = [34.9871616, 32.8145859] as const, M = 111194.9;
/** Each piece has its own anchor on the axis: where, in the frame of the gardens. */
export const PIECES = { upper: -240, shrine: 0, lower: 190 } as const;
/** A piece in its own frame: rings and lifts taken from its anchor and the ground there. */
export function own(piece: Terrace['piece'], list: readonly LandmarkSolid[]): LandmarkSolid[] {
  const z0 = PIECES[piece], h0 = groundAt(0, z0), r2 = (v: number) => Math.round(v * 100) / 100;
  return list.map((s) => ({ ...s, rings: s.rings.map((ring) => ring.map(([x, z]): P2 => [r2(x), r2(z - z0)])), base: r2(s.base), top: r2(s.top), lift: r2((s.lift ?? 0) - h0) }));
}
const anchorOf = (piece: Terrace['piece']): [number, number] => {
  // +z runs to heading - 90°
  const z = PIECES[piece], east = z * Math.sin(HEADING), north = -z * Math.cos(HEADING);
  return [SHRINE_AT[0] + east / (M * Math.cos(SHRINE_AT[1] * Math.PI / 180)), SHRINE_AT[1] + north / M];
};
const SOURCES = [
  'OpenFreeMap tiles 14/9784/6609 (OSM): the axis, the shrine\'s outline (32 by 29 m), the three rings of paired steps and the straight flights above it, the bridges over Hatzionut and Abbas streets, the round fountain by HaGefen street',
  'en.wikipedia.org and bahaipedia.org, Shrine of the Báb, Terraces: nineteen terraces over about a kilometre, more than 1,500 steps between twin streams, a drum of 18 windows 11 m high, about 12,000 gilded tiles; ganbahai.org.il: 225 m from bottom to top, cypresses, lawns and hedges, flowers in purple, red and yellow',
  'theutteranceproject.com, The Guardian, part 16: 24 columns of rose Baveno granite, eight corner pilasters, seven cornice panels a side, an octagon with a wrought-iron balustrade and eight pinnacles, 18 ribs on the dome, a lantern on five columns',
  'By eye: every height of the shrine but the drum\'s and the whole (about 40 m over the ground: news.bahai.org/story/252), the widths and depths of the terraces and which of them have fountains; the steps rise as the game\'s ground does',
];
const entry = (piece: Terrace['piece'], id: string, name: string, bounds: Landmark['bounds'], extra: Partial<Landmark>): Landmark => ({
  id, name, city: 'Haifa', country: 'Israel', sourceRefs: SOURCES, anchor: anchorOf(piece), heading: HEADING, bounds,
  dimensionsMeters: [bounds[3] - bounds[0], bounds[4] - bounds[1], bounds[5] - bounds[2]].map((v) => Math.round(v * 10) / 10) as [number, number, number],
  lods: [320, 1100], clear: [], collider: own(piece, solids(piece)), status: 'review_needed', assetRequests: [], ...extra,
});
/** What the gardens plant and pave themselves, on both sides of the axis. */
const strip = (piece: Terrace['piece'], z0: number, z1: number, half: number) => boxRing(-half, z0 - PIECES[piece], half, z1 - PIECES[piece]);
const GROUNDS: Landmark['grounds'] = [
  { from: [0, -402], to: [0, -114], half: 38 }, { from: [0, -122], to: [0, -80], half: 38, under: true }, { from: [0, -84], to: [0, 40], half: 58 },
  { from: [0, 40], to: [0, 158], half: 45 }, { from: [0, 150], to: [0, 183], half: 30, under: true }, { from: [0, 175], to: [0, 306], half: 35 }, { from: [0, 306], to: [0, 338], half: 26 },
];
export const BAHAI_ENTRIES: readonly Landmark[] = [
  entry('shrine', 'bahai_gardens', 'Бахайские сады', [-57, -3, -67, 57, 41, 37], { clear: boxRing(-17, -17, 17, 17), grounds: GROUNDS }),
  entry('upper', 'bahai_gardens_upper', 'Верхние террасы Бахайских садов', [-37, -3, -162, 37, 21, 175], { part: 'bahai_gardens', lods: [380, 1200], clear: strip('upper', -402, -83, 30) }),
  entry('lower', 'bahai_gardens_lower', 'Нижние террасы Бахайских садов', [-55, -5, -164, 55, 21, 150], { part: 'bahai_gardens', lods: [380, 1200], clear: strip('lower', 40, 338, 27) }),
];
