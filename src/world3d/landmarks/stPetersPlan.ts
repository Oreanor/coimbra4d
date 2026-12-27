import type { Landmark, LandmarkSolid } from './registry.ts';

// St Peter's Basilica and its square: Michelangelo's church and dome, Maderno's front, Bernini's colonnade with the
// two straight arms, the obelisk and the two fountains. Plain data and arithmetic, no three.js: the registry (and with
// it the tile worker) reads the solids and the ground it clears from here; landmarks/stPeters builds the meshes.
//
// Frame: +z east, from the church to the city; +x north; the axis of the church is x = 0. y = 0 is the ground at the
// anchor, before the steps. The map's ground is a hill here: it lies 13–19 m lower in the square and runs up to 20 m
// under the church (the relief data took the roofs for a hill). So every part has its own rise (`lift`), as in the
// Kremlin: the church stands on one level, the colonnade, the obelisk and the fountains follow the ground, the arms and
// the steps climb from one to the other. Heights below are over the part's own ground.

type Pt = [number, number];

/** The ground over the anchor's (terrarium DEM z14, as the game draws it), rows along z, metres. */
const GROUND = {
  x0: -140, z0: -40, step: 20, nx: 15, nz: 16,
  heights: [
    -14.4, -13.7, -12.4, -9.9, -6.5, -2.4, 2.3, 7.0, 11.9, 15.1, 16.7, 17.1, 16.8, 15.7, 14.0,
    -14.9, -14.6, -13.3, -10.9, -8.2, -4.9, -0.9, 3.5, 8.4, 12.2, 13.0, 12.3, 13.5, 14.7, 13.8,
    -15.2, -15.3, -13.7, -11.5, -9.5, -7.2, -3.8, 0.0, 4.6, 8.7, 9.3, 7.8, 8.8, 11.5, 12.9,
    -14.6, -14.8, -13.7, -12.2, -10.6, -8.7, -5.9, -3.0, 0.7, 4.6, 6.4, 6.2, 6.4, 8.6, 11.0,
    -13.8, -14.0, -13.5, -12.0, -10.7, -9.5, -7.7, -5.7, -3.0, 0.2, 3.1, 4.8, 5.4, 6.7, 8.3,
    -13.4, -13.8, -13.9, -13.2, -11.8, -10.3, -9.1, -8.0, -6.3, -3.9, -1.1, 1.4, 3.0, 4.2, 5.0,
    -13.3, -13.8, -14.7, -15.5, -14.3, -11.8, -10.4, -9.9, -9.0, -7.2, -5.1, -3.1, -0.9, 0.6, 1.0,
    -13.2, -13.7, -14.8, -16.0, -15.6, -13.9, -12.3, -11.6, -11.1, -9.8, -8.4, -6.9, -4.9, -3.5, -3.0,
    -12.8, -13.3, -14.3, -15.4, -15.8, -15.2, -14.1, -13.2, -12.7, -11.9, -11.0, -9.8, -8.2, -6.8, -6.3,
    -11.9, -12.5, -13.6, -14.9, -15.9, -16.0, -15.5, -14.6, -14.0, -13.8, -13.4, -12.4, -11.1, -10.0, -9.5,
    -10.4, -11.1, -12.6, -14.2, -15.6, -16.5, -16.6, -15.9, -15.0, -15.0, -15.0, -14.2, -13.3, -12.3, -11.7,
    -8.6, -8.6, -9.7, -12.4, -15.0, -16.8, -18.1, -18.3, -17.4, -16.1, -15.4, -15.2, -14.6, -13.6, -12.9,
    -7.2, -7.3, -7.8, -9.6, -12.3, -15.3, -17.7, -19.2, -19.0, -16.9, -15.7, -15.6, -14.9, -14.0, -13.5,
    -6.2, -6.9, -7.5, -8.2, -10.0, -12.9, -15.6, -18.0, -18.8, -17.4, -16.1, -15.7, -15.0, -14.3, -13.9,
    -5.2, -6.0, -7.0, -8.4, -9.8, -11.8, -14.3, -16.9, -18.3, -17.4, -16.2, -15.5, -14.8, -14.4, -14.0,
    -4.1, -5.2, -6.6, -8.2, -9.6, -11.3, -13.6, -16.1, -17.7, -17.2, -16.1, -15.4, -14.9, -14.6, -14.3,
  ],
} as const;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function groundAt(x: number, z: number): number {
  const { x0, z0, step, nx, nz, heights } = GROUND;
  const u = clamp((x - x0) / step, 0, nx - 1.001), v = clamp((z - z0) / step, 0, nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const at = (p: number, q: number) => heights[q * nx + p];
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}

/** The bigger order wraps the whole church: a base, pilasters as tall as the front's columns, the entablature, the attic. */
const LEVELS = { base: 1.2, cap: 28.6, entablature: 34.4, attic: 43.6, top: 45.5 } as const;

export const PETER = {
  /** the church's floor over the anchor's ground: under five metres over the ground at the middle door */
  floor: 10,
  foot: -20,
  ...LEVELS,
  /** half the outline north of the axis, from the front's back round to the head of the western arm */
  half: [[38.4, -47], [38.4, -88], [49, -88], [49, -107], [53.3, -107], [53.3, -132.5], [55.5, -133.7], [62.8, -146], [70.8, -150.6], [76.4, -156.8], [78.6, -165.5],
    [76.6, -173.3], [71.2, -179.6], [62.8, -185], [57.2, -196.6], [53.3, -198.4], [53.3, -206.3], [54.7, -206.8], [54.7, -221.5], [32.8, -221.5], [30.8, -224.2],
    [21.4, -231.4], [18, -231.4], [13.4, -239], [7, -243.8], [0, -245.6]] as Pt[],
  front: {
    x0: -58.3, x1: 56.7, z0: -47, z1: -29.6,
    /** the giant columns from the middle outwards, and the pilasters after them */
    columns: [6.2, 14.6, 23.2, 31.6], pilasters: [39.6, 44.6, 55.6], r: 1.38,
    /** the middle four under the gable */
    gable: 17, rise: 6.6, out: 2.2, statue: 5.7, clock: 50,
  },
  nave: { half: 14, z0: -131, z1: -47, ridge: 52.6 },
  arms: { half: 12.5, reach: 62, ridge: 51.6 },
  dome: {
    x: 0, z: -165,
    /** the eight-sided foot, the ring over it, the drum with its sixteen paired buttresses, the attic with garlands */
    foot: 32, footTop: 52.6, ring: 30.4, ringTop: 56.4,
    wall: 24.6, out: 28.9, cap: 71, entablature: 73.6, attic: 78.2,
    r: 25, platform: 6.4, top: 109, bend: 34.1,
    lantern: { r: 3.7, out: 5.5, cap: 118.6, cornice: 120.4, cone: 129.6 }, ball: 131.1, ballR: 1.25, cross: 136.6,
  },
  minor: { x: 37.2, z: -128, r: 9.4, drum: 57.4, dome: 66.4, tip: 73.6 },
} as const;

/** The square: the obelisk in the middle, the two arcs round their own centres either side of it. */
const TURN = 0.94 * Math.PI / 180, DEG = Math.PI / 180;
export const SQUARE = {
  x: 5.9, z: 156.4,
  /** the arcs' centres, along the long way of the oval from the obelisk: the north one and the south one */
  focus: [31.9, 34.8],
  column: 0.74, height: 13, entablature: 15.7, top: 17, statue: 3.2,
  /** the faces of what the columns carry: along the arc, and where the pavilion to the city steps out */
  face: [65, 84.7], cityFace: [62.5, 87.1], armFace: [64.2, 84.7], middleFace: [63.5, 84.7],
  obelisk: { steps: 5.5, pedestal: 9.6, shaft: 25.5, half: 1.35, tip: 0.92, cross: 41.2 },
  fountains: [[65.6, 155.3], [-54.1, 157.3]] as Pt[], basin: 5.3,
} as const;

/** A side of the square: 1 the north arc, −1 the south one. */
export type Side = 1 | -1;
/** A line of supports across an arc: its angle from the long axis, how far out each stands, round or square. */
export type Line = { a: number; r: readonly number[]; square: boolean };
/** A length of an arc of one section: from, to, the faces of what it carries. */
export type Span = { a0: number; a1: number; face: readonly [number, number]; kind: 'arm' | 'run' | 'middle' | 'city' };
const ROWS = [65.8, 71.5, 78.2, 83.9] as const;
/**
 * An arc as the map has it, column by column: four rows, lines either side of a wide passage in the middle (sixteen in
 * the north arc, seventeen in the south one, which is a little longer), a pavilion at either end, the one to the city
 * with its columns doubled. The square pillars at the middle passage and in the pavilion at the arm stand for some of
 * the published 88 pilasters (the map has no places for them).
 */
function layArc(lines: number, first: number, gap: number): { lines: Line[]; spans: Span[]; pavilion: number; end: number } {
  const last = first + gap * lines, S = SQUARE, middle = (first + 1.5) * DEG, pavilion = (last - 1.8) * DEG, end = (last + 10.5) * DEG;
  const line = (a: number, r: readonly number[] = ROWS, square = false): Line => ({ a: a * DEG, r, square });
  const row = Array.from({ length: lines }, (_, k) => first + gap * k);
  return {
    pavilion, end,
    lines: [
      line(-last - 8.6, ROWS, true), line(-last, ROWS, true), ...row.map((a) => line(-a)).reverse(),
      line(-first + 2, ROWS, true), line(first - 2, ROWS, true), ...row.map((a) => line(a)),
      line(last, [63.4, ...ROWS, 86.2]), line(last + 6.5, [63.4, 71.5, 78.2, 86.2]), line(last + 9.1),
    ],
    spans: [
      { a0: -end, a1: -pavilion, face: S.armFace, kind: 'arm' }, { a0: -pavilion, a1: -middle, face: S.face, kind: 'run' },
      { a0: -middle, a1: middle, face: S.middleFace, kind: 'middle' },
      { a0: middle, a1: pavilion, face: S.face, kind: 'run' }, { a0: pavilion, a1: end, face: S.cityFace, kind: 'city' },
    ],
  };
}
const ARCS = [layArc(16, 5.5, 3.7), layArc(17, 4.75, 3.72)];
export const arcOf = (s: Side) => ARCS[s > 0 ? 0 : 1];

/** The middle of an arc: `s` 1 the north one, −1 the south one. */
export const arcCentre = (s: Side): Pt => {
  const far = s * SQUARE.focus[s > 0 ? 0 : 1];
  return [SQUARE.x + far * Math.cos(TURN) + 0.4 * Math.sin(TURN), SQUARE.z - far * Math.sin(TURN) + 0.4];
};
/** A point of an arc: `a` from the long axis, towards the city when positive. */
export function onArc(s: Side, r: number, a: number): Pt {
  const [x, z] = arcCentre(s), t = a - s * TURN;
  return [x + s * Math.cos(t) * r, z + Math.sin(t) * r];
}
/** The angle along an arc of a point. */
export function arcAngle(s: Side, x: number, z: number): number {
  const [cx, cz] = arcCentre(s);
  return Math.atan2(z - cz, s * (x - cx)) + s * TURN;
}
/** The ground along an arc, evened out over a few lines: level across, as the colonnade is. */
export function arcGround(s: Side, a: number): number {
  let sum = 0;
  for (let k = -2; k <= 2; k++) sum += groundAt(...onArc(s, 75, clamp(a + k * 0.06, -arcOf(s).end, arcOf(s).end)));
  return sum / 5;
}

/** The columns are thicker the further out they stand, so that the four rows close up seen from the arc's centre. */
export const columnRadius = (r: number) => SQUARE.column * (1 + (r - 65.8) * 0.006);

/** The covered passages from the arcs up to the front: the side to the square and the outer one, at the arc and at the church. */
export const ARMS: { s: Side; inner: [Pt, Pt]; outer: [Pt, Pt] }[] = [
  { s: -1, inner: [[-43, 91.8], [-58.3, -31]], outer: [[-55.4, 73.6], [-72.4, -40]] },
  { s: 1, inner: [[54.3, 94.6], [56.7, -31]], outer: [[63.9, 74.4], [68, -40]] },
];
/** How high an arm has climbed at z: from the arc's ground to the church's floor. */
export function armLift(s: Side, z: number): number {
  const t = clamp((92 - z) / (92 + 40), 0, 1), from = arcGround(s, -arcOf(s).end);
  return from + (PETER.floor - from) * t;
}

/** The great steps before the front: they fall from the floor to the ground, which lies aslant under them. */
export const STEPS = { x0: -47, x1: 47, top: -24.5, foot: 15, fall: 11.7 } as const;
/** The rise under the steps at (x, z): at the foot the last step lies on the ground, at the top on the floor. */
export function stepsLift(x: number, z: number): number {
  const t = clamp((z - STEPS.top) / (STEPS.foot - STEPS.top), 0, 1);
  return PETER.floor + (groundAt(x, STEPS.foot) - (PETER.floor - STEPS.fall)) * t;
}
/** The steps' own height at z. */
export const stepsTop = (z: number) => -STEPS.fall * clamp((z - STEPS.top) / (STEPS.foot - STEPS.top), 0, 1);

/** St Peter and St Paul on their pedestals, either side of the steps: x, z. */
export const SAINTS: Pt[] = [[-41, -9], [43, -9]];

/** The whole outline of the church behind the front, round its axis. */
export const churchOutline = (): Pt[] => [...PETER.half, ...PETER.half.slice(0, -1).reverse().map(([x, z]): Pt => [-x, z])];

const box = (x0: number, z0: number, x1: number, z1: number): Pt[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (x: number, z: number, r: number, n = 12): Pt[] =>
  Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2, q = r / Math.cos(Math.PI / n); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; });

export function stPetersSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], P = PETER, F = P.front, D = P.dome, L = D.lantern, S = SQUARE;
  const add = (ring: Pt[], base: number, top: number, lift: number) => out.push({ rings: [ring], base, top, lift });
  const church = (ring: Pt[], base: number, top: number) => add(ring, base, top, P.floor);
  church(churchOutline(), P.foot, P.top);
  church(box(F.x0, F.z0, F.x1, F.z1), P.foot, P.top);
  church(box(-F.gable, F.z1, F.gable, F.z1 + F.out + 1.2), P.foot, P.entablature);
  church(box(-33.4, F.z1, 33.4, F.z1 + 1.6), P.foot, P.entablature);
  church(box(-P.nave.half * 0.6, P.nave.z0, P.nave.half * 0.6, P.nave.z1), P.top, P.nave.ridge - 2);
  church(round(D.x, D.z, D.foot, 8), P.top, D.footTop);
  church(round(D.x, D.z, D.out), D.footTop, D.entablature);
  church(round(D.x, D.z, D.r), D.entablature, 84);
  church(round(D.x, D.z, 23.4), 84, 92);
  church(round(D.x, D.z, 18.6), 92, 101);
  church(round(D.x, D.z, 11.4), 101, D.top - 1);
  church(round(D.x, D.z, L.out, 8), D.top - 1, L.cornice);
  church(round(D.x, D.z, 1.8, 6), L.cornice, D.ball);
  for (const s of [-1, 1]) {
    church(round(s * P.minor.x, P.minor.z, P.minor.r, 8), P.top, P.minor.drum + 1.5);
    church(round(s * P.minor.x, P.minor.z, P.minor.r * 0.62, 8), P.minor.drum + 1.5, P.minor.dome);
  }
  // the great steps where they stand clear of the ground
  const nx = 8, nz = 5;
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const x = (t: number) => STEPS.x0 + (STEPS.x1 - STEPS.x0) * t / nx, z = (t: number) => F.z1 + (STEPS.foot - F.z1) * t / nz;
    const lift = stepsLift(x(i + 0.5), z(k + 0.5)), top = stepsTop(z(k + 0.5));
    if (lift + top > groundAt(x(i + 0.5), z(k + 0.5)) + 0.7) add(box(x(i), z(k), x(i + 1), z(k + 1)), P.foot, top, lift);
  }
  for (const [x, z] of SAINTS) add(box(x - 1.9, z - 1.9, x + 1.9, z + 1.9), -6, 8, stepsLift(x, z) + stepsTop(z));
  // the arms, in lengths that climb
  for (const { s, inner, outer } of ARMS) {
    const n = 8, at = ([a, b]: [Pt, Pt], t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < n; k++) {
      const ring = [at(inner, k / n), at(inner, (k + 1) / n), at(outer, (k + 1) / n), at(outer, k / n)];
      add(ring, P.foot, S.top, armLift(s, ring.reduce((sum, p) => sum + p[1], 0) / 4));
    }
  }
  // the colonnade: every column on its own, what they carry overhead
  for (const s of [-1, 1] as const) {
    for (const { a, r: rows, square } of arcOf(s).lines) for (const r of rows) {
      const lift = arcGround(s, a), h = columnRadius(r);
      add(square ? [onArc(s, r - h, a - h / r), onArc(s, r + h, a - h / r), onArc(s, r + h, a + h / r), onArc(s, r - h, a + h / r)] : round(...onArc(s, r, a), h, 6), -4, S.height, lift);
    }
    for (const { a0, a1, face } of arcOf(s).spans) {
      const n = Math.max(1, Math.round((a1 - a0) / 0.21));
      for (let k = 0; k < n; k++) {
        const b0 = a0 + (a1 - a0) * k / n, b1 = a0 + (a1 - a0) * (k + 1) / n, mid = (b0 + b1) / 2, r0 = face[0] - 0.7, r1 = face[1] + 0.7;
        add([onArc(s, r0, b0), onArc(s, r0, mid), onArc(s, r0, b1), onArc(s, r1, b1), onArc(s, r1, mid), onArc(s, r1, b0)], S.height, S.top, arcGround(s, mid));
      }
    }
  }
  const O = S.obelisk, rise = groundAt(S.x, S.z);
  add(box(S.x - O.steps, S.z - O.steps, S.x + O.steps, S.z + O.steps), -3, 1.3, rise);
  add(box(S.x - 2.3, S.z - 2.3, S.x + 2.3, S.z + 2.3), 1.3, O.pedestal, rise);
  add(box(S.x - 1.4, S.z - 1.4, S.x + 1.4, S.z + 1.4), O.pedestal, O.pedestal + O.shaft, rise);
  for (const [x, z] of S.fountains) {
    add(round(x, z, S.basin, 8), -3, 1.3, groundAt(x, z));
    add(round(x, z, 1.5, 6), 1.3, 6.6, groundAt(x, z));
    add(round(x, z, 3.3, 8), 5, 6.6, groundAt(x, z));
  }
  return out;
}

/** The ground inside an arc and under it, with its arm: the arc's own parts have their middles in the square. */
const halfSquare = (s: Side, arm: Pt[]): Pt[] => [
  ...Array.from({ length: 13 }, (_, k) => onArc(s, s > 0 ? 88 : 90.5, (arcOf(s).end + 0.03) * (1 - k / 6))), ...arm,
];

export const ST_PETERS_ENTRY: Landmark = {
  id: 'st_peters',
  name: 'Собор Святого Петра',
  city: 'Vatican City',
  country: 'Vatican City',
  sourceRefs: [
    'OpenFreeMap tiles (OSM building parts, water and points of interest): anchor, turn, the church\'s outline, the front, the drum\'s and minor domes\' places, the colonnade column by column, the arms, the obelisk and the fountains (landmarks/stPetersPlan)',
    'vatican.va: the front 45.5 m high and about 115 m wide, its columns 27.48 m; the dome 58.90 m across outside, 117.57 m to the lantern\'s vault; en.wikipedia: 136.57 m to the top of the cross, 284 columns and 88 pilasters in four rows, 140 statues, the obelisk 25.5 m, 41 m with its base and cross',
    'Terrarium DEM z14: the ground round the square. The drum\'s and lantern\'s inner levels, the minor domes and the fountains\' heights by eye',
  ],
  dimensionsMeters: [238, 136.6, 491.2],
  anchor: [12.45537, 41.902174],
  // +z to the city, along Via della Conciliazione; +x north
  heading: 90.5 * Math.PI / 180,
  bounds: [-115, -20.1, -247.6, 124, 136.7, 244.5],
  lods: [560, 1800],
  clear: [[-60, -26], [58, -26], [58, -46], [42, -48], [42, -86], [56, -104], [58, -132], [68, -144], [82, -156], [82, -174], [68, -186], [58, -200], [58, -225], [34, -226], [14, -245], [0, -250],
    [-14, -245], [-34, -226], [-58, -225], [-58, -200], [-68, -186], [-82, -174], [-82, -156], [-68, -144], [-58, -132], [-56, -104], [-44, -86], [-62, -50]],
  clearRings: [
    halfSquare(-1, [[-58, 72], [-75, -26], [-60, -27], [-46, 60], [-40, 88], [-38, 226], [-40, 240], [-50, 245.5]]),
    halfSquare(1, [[69, 70], [70, -26], [57, -27], [53, 60], [50, 88], [52, 222]]),
    // the pedestals and the awning on the steps
    box(-50, -26, 52, 14),
    box(SQUARE.x - 8, SQUARE.z - 8, SQUARE.x + 8, SQUARE.z + 8),
  ],
  collider: stPetersSolids(),
  status: 'review_needed',
  assetRequests: [],
};
