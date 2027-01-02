import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';

/*
 * The plan of the Escadas de Montarroio, set round the Fonte Nova in 1986: what the model (montarroioSteps.ts), the walk (solids.ts) and the cuts of the ground all read.
 *   KNOWN: lines and heights by the laser survey of 2024, to about 0.3 m along and 0.1 m up; the look by Street View of June 2026. Two stairs, each the other's mirror
 *     but for a hand or two, go down from Rua de Montarroio on either side of the fountain: a terrace behind the niche, four landings, the court with the fountain, broad steps to the street.
 *   GUESS: how many steps a flight has (by risers of 15 to 18 cm), the heights of copings and rails where the laser misses them, how the beds rise behind their walls.
 * Its frame is that of the fountain (turn 188.2): x to the east, z out to the street, heights in metres over the sea.
 * Everything: sites/coimbra-timeline/dossiers/fonte-nova.md
 */
export const AT: P = [-183.91, -291.69], TURN = 188.2, FLOOR = 26.27;
export type Rect = readonly [x0: number, z0: number, x1: number, z1: number];
/** `open`: the sides one sees: n, s, w, e; `rail`: those with a rail. */
export interface Plate { box: Rect; y: number; open: string; rail: string }
/** From `a`, where it is `from` high, to `b`, `to` high, in `n` risers: between them n − 1 treads. */
export interface Flight { along: 'x' | 'z'; a: number; b: number; side: readonly [number, number]; from: number; to: number; n: number; open: string; rail: string }

/** The wall behind the court, the wall beside the upper flights, the front of the landings, the edge of the street above. */
export const BACK = -1.1, UPPER = -4.6, FRONT = 3.7, STREET = -7.1;
/** The court from side to side, and the walls that close both stairs. */
export const COURT = [-8.5, 8.6] as const, ENDS = [-12.75, 12.9] as const;
const TERRACE = 32.1, MID = 30.8, LOW = 29.35, FOOT = 28.1, PAVE = 33.5;
/** Where the houses on either side stand. */
export const westAt = (z: number) => -24.9 + 0.13 * (z + 5), eastAt = (z: number) => 17.5 + 0.36 * (z + 7);

const UP = [STREET, -4.75] as const, FL = [-4.45, BACK] as const;
/** What comes first lies over what comes after it. */
export const FLIGHTS: readonly Flight[] = [
  // down from the street above to the terrace
  { along: 'x', a: -2.8, b: -4.8, side: UP, from: TERRACE, to: PAVE, n: 8, open: '', rail: '' },
  { along: 'x', a: 3.5, b: 5.6, side: UP, from: TERRACE, to: PAVE, n: 8, open: '', rail: '' },
  { along: 'x', a: 7.2, b: 10, side: UP, from: PAVE, to: 35, n: 9, open: '', rail: '' },
  // along the wall over the court, west and east
  { along: 'x', a: -3.5, b: -5.3, side: FL, from: TERRACE, to: MID, n: 8, open: 's', rail: 's' },
  { along: 'x', a: -7.2, b: -9.5, side: FL, from: MID, to: LOW, n: 9, open: 's', rail: 's' },
  { along: 'x', a: 4, b: 6.5, side: FL, from: TERRACE, to: MID, n: 8, open: 's', rail: 's' },
  { along: 'x', a: 8.1, b: 10.5, side: FL, from: MID, to: LOW, n: 9, open: 's', rail: 's' },
  // towards the street
  { along: 'z', a: -1.9, b: 0.1, side: [-12.6, COURT[0]], from: LOW, to: FOOT, n: 8, open: 'e', rail: 'e' },
  { along: 'z', a: -1.5, b: 0.6, side: [COURT[1], 12.75], from: LOW, to: FOOT, n: 8, open: 'w', rail: 'w' },
  // along the street, down to the pavement
  { along: 'x', a: -12.6, b: -15.6, side: [0.9, FRONT], from: FOOT, to: 26.3, n: 11, open: 's', rail: 's' },
  { along: 'x', a: -17.4, b: -20.1, side: [0.9, FRONT], from: 26.3, to: 24.45, n: 11, open: 's', rail: 's' },
  { along: 'x', a: 13, b: 16.5, side: [1.9, FRONT], from: FOOT, to: 26.1, n: 12, open: 's', rail: 's' },
];
export const PLATES: readonly Plate[] = [
  { box: [-2.8, STREET, 3.5, -1.25], y: TERRACE, open: '', rail: '' },
  { box: [-3.5, UPPER, -2.8, BACK], y: TERRACE, open: 's', rail: 's' }, { box: [3.5, UPPER, 4, BACK], y: TERRACE, open: 's', rail: 's' },
  { box: [5.6, STREET, 7.2, -4.75], y: PAVE, open: '', rail: '' }, { box: [10, STREET, 12.75, -4.75], y: 35, open: '', rail: '' },
  { box: [-12.6, STREET, -4.8, -4.75], y: PAVE, open: '', rail: '' },
  { box: [-7.2, FL[0], -5.3, BACK], y: MID, open: 's', rail: 's' }, { box: [6.5, FL[0], 8.1, BACK], y: MID, open: 's', rail: 's' },
  { box: [-12.6, FL[0], -9.5, -1.9], y: LOW, open: '', rail: '' }, { box: [10.5, FL[0], 12.75, -1.5], y: LOW, open: '', rail: '' },
  { box: [-12.6, 0.1, COURT[0], FRONT], y: FOOT, open: 'se', rail: 'se' }, { box: [COURT[1], 0.6, 13, FRONT], y: FOOT, open: 'sw', rail: 'sw' },
  { box: [-17.4, 0.9, -15.6, FRONT], y: 26.3, open: 's', rail: 's' }, { box: [-24.5, 0.9, -20.1, FRONT], y: 24.45, open: 's', rail: '' },
  { box: [16.5, 1.9, 21.6, FRONT], y: 26.1, open: 's', rail: '' },
  // the court: before the fountain it ends at the bed, east of it a little farther out
  { box: [COURT[0], BACK, COURT[1], FRONT], y: FLOOR, open: 's', rail: '' }, { box: [3.2, FRONT, COURT[1], 4], y: FLOOR, open: 's', rail: '' },
];
export interface Tread { box: Rect; y: number; /** how far it stands over the next lower one, and on which side */ rise: number; down: string; open: string }
export const treadsOf = (f: Flight): Tread[] => Array.from({ length: f.n - 1 }, (_, i) => {
  const w = (f.b - f.a) / (f.n - 1), p = f.a + i * w, q = p + w, [lo, hi] = [Math.min(p, q), Math.max(p, q)], falls = f.to < f.from, ahead = (f.b > f.a) === falls;
  return { box: f.along === 'x' ? [lo, f.side[0], hi, f.side[1]] as const : [f.side[0], lo, f.side[1], hi] as const, y: f.from + (f.to - f.from) * (i + 1) / f.n,
    rise: Math.abs(f.to - f.from) / f.n, down: f.along === 'x' ? (ahead ? 'e' : 'w') : ahead ? 's' : 'n', open: f.open };
});
/** The broad steps from the court to the pavement: each as far out as it goes, from under the one over it. Those in the west run on round the corner of the landing. */
export const BROAD: readonly Tread[] = [
  ...Array.from({ length: 10 }, (_, i): Tread => ({ box: [COURT[0] - 0.36 * (i + 1), FRONT, -4.7, FRONT + 0.29 * (i + 1)], y: FLOOR - 0.172 * (i + 1), rise: 0.172, down: 's', open: 'sw' })),
  ...Array.from({ length: 5 }, (_, i): Tread => ({ box: [3.2, FRONT, COURT[1] + 0.3 * (i + 1), 4 + 0.33 * (i + 1)], y: FLOOR - 0.17 * (i + 1), rise: 0.17, down: 's', open: 'se' })),
];
/** The bed of the court behind its low wall. */
export const BED: { box: Rect; soil: number; rim: number } = { box: [-4.7, 2.9, 3.2, 5.4], soil: 26.48, rim: 26.6 };

/** Walls with a coping: points along them with the height of the top, from `foot` up. */
export interface Coped { line: readonly (readonly [x: number, z: number, y: number])[]; foot: number; thick: number; stone?: boolean }
export const WALLS: readonly Coped[] = [
  { line: [[-12.9, UPPER, 34.2], [-4.8, UPPER, 34.2], [-2.8, UPPER, 32.95]], foot: 29, thick: 0.3 },
  { line: [[3.5, UPPER, 32.95], [5.6, UPPER, 34.4], [7.2, UPPER, 34.4], [10, UPPER, 35.9], [13.05, UPPER, 35.9]], foot: 29, thick: 0.3 },
  { line: [[ENDS[0], UPPER, 32.7], [ENDS[0], -3.4, 31.8], [ENDS[0], -2, 31.2], [ENDS[0], -1.1, 30.45], [ENDS[0], 0, 30.45], [ENDS[0], 0.9, 29.95]], foot: 27.5, thick: 0.3 },
  { line: [[ENDS[1], UPPER, 34], [ENDS[1], -2.75, 34]], foot: 28.5, thick: 0.3 },
  { line: [[ENDS[1], -2.75, 30.9], [ENDS[1], -1, 30.9], [ENDS[1], 0.4, 29.95], [ENDS[1], 1.9, 29.95]], foot: 27.5, thick: 0.3 },
  { line: [[westAt(0.75), 0.75, 29.95], [-12.6, 0.75, 29.95]], foot: 23.8, thick: 0.3 },
  // the foot of the house in the west, of old stone
  { line: [[-23.9, 0.9, 25.6], [-23.35, 3.7, 25.1], [-23.1, 5.9, 24.7]], foot: 22.5, thick: 0.5, stone: true },
  { line: [[12.75, 1.75, 29.95], [eastAt(1.75), 1.75, 29.95]], foot: 25, thick: 0.3 },
  { line: [[12.75, -2.9, 33.95], [eastAt(-2.9), -2.9, 33.95]], foot: 29.4, thick: 0.3 },
  { line: [[-4.8, STREET + 0.15, 34.5], [-2.8, STREET + 0.15, 34.9], [0, STREET + 0.15, 35.2], [3, STREET + 0.15, 35.5], [10, STREET + 0.15, 35.95]], foot: 31.6, thick: 0.35 },
];
const through = (row: readonly (readonly [number, number])[], t: number) => { const k = row.findIndex((p) => p[0] >= t), i = k < 0 ? row.length - 1 : Math.max(1, k), [a, b] = [row[i - 1], row[i]]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); };
/** The street above along the edge of the site. */
const above = (x: number) => through([[-25, 31.4], [-20, 32], [-16, 32.6], [-12, 32.95], [-8, 33.45], [0, 34.1], [12, 35.1], [20, 35.8]], x);
/** The pavement before it, from the wall out to where the street is drawn. */
export const KERB = 6.9;
const KERB_LINE = [[-24, 24.1], [-20, 24.22], [-12, 24.52], [-8, 24.72], [-2, 24.92], [3, 25.15], [8, 25.38], [13, 25.48], [18, 25.72], [22, 25.9]] as const, WALL_LINE = [[-24, 24.3], [-20, 24.38], [-12, 24.55], [-8, 24.8], [-2, 25.05], [3, 25.35], [8, 25.5], [13, 25.55], [18, 25.85], [22, 26.1]] as const;
export const pavement = (x: number, z: number) => { const t = Math.min(1, Math.max(0, (z - FRONT) / (KERB - FRONT))); return through(WALL_LINE, x) * (1 - t) + through(KERB_LINE, x) * t; };
export const KERB_AT = KERB_LINE.map(([x]) => x);
/**
 * The pavement goes on from there to the street, and along the long range west of the stairs: cut stones all over (the panorama of June 2026, the air photograph of 2025), by the laser
 * of 2024. The drawn land, in triangles of 15 m, stands up to 1.6 m over it. Each row: where it begins by the wall and ends a little under the edge of the street, and how high it is at its
 * beginning, halfway and at its end; x and z of RANGE are metres from the forum, those of YARD are of this plan.
 */
export type ApronRow = readonly [x: number, near: number, far: number, atNear: number, half: number, atFar: number];
export const RANGE: readonly ApronRow[] = [[-262, -289.1, -275.9, 22.8, 22.9, 22.15], [-256, -289.1, -276.95, 22.9, 23.05, 22.25], [-248, -289.1, -278.35, 22.97, 23.08, 22.55], [-240, -289.1, -279.7, 23, 23.1, 22.85],
  [-232, -289.1, -281.1, 23.1, 23.2, 23.15], [-224, -289.1, -282.55, 23.3, 23.5, 23.4], [-216, -289.1, -284, 23.8, 23.78, 23.72], [-208.4, -289.1, -284.95, 24.05, 24.08, 24.02]];
const ENDS_AT = [10, 9.5, 8.6, 8.1, 8.1, 8.1, 8.2, 8.2, 8.2, 7.8], END_LINE = [24.05, 24.18, 24.4, 24.6, 24.82, 25.05, 25.28, 25.42, 25.68, 25.84];
export const YARD: readonly ApronRow[] = KERB_LINE.map(([x, y], i) => [x, KERB, ENDS_AT[i], y, (y + END_LINE[i]) / 2, END_LINE[i]]);
/** A row of its own between two others. */
export const rowAt = (rows: readonly ApronRow[], x: number): ApronRow => { const k = rows.findIndex((r) => r[0] >= x), i = k < 0 ? rows.length - 1 : Math.max(1, k), [a, b] = [rows[i - 1], rows[i]], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a.map((v, j) => v + (b[j] - v) * t) as unknown as ApronRow; };
const overRow = ([, near, far, a, b, c]: ApronRow, z: number) => { const t = Math.min(1, Math.max(0, (z - near) / (far - near))) * 2; return t < 1 ? a + (b - a) * t : b + (c - b) * (t - 1); };
/** How high it is before the long range, at a place in metres from the forum; nothing elsewhere. */
export const rangeLevel = (x: number, z: number) => { if (x < -262 || x > -206.5 || z < -290) return null; const r = rowAt(RANGE, x); return z > r[2] ? null : overRow(r, z); };
/** The planted slopes: west, the lower and the upper one in the east. `rows`: where their height is given. */
export const SLOPES: readonly { rows: readonly number[]; from: (z: number) => number; to: (z: number) => number; y: (x: number, z: number) => number }[] = [
  { rows: [STREET, -5.5, -3.5, -2, -0.5, 0.75], from: westAt, to: () => ENDS[0], y: (x, z) => through([[STREET, above(x)], [-5.5, Math.min(above(x), 32.1)], [-3.5, 30.95], [-2, 30.5], [-0.5, 29.9], [0.75, 29.85]], z) },
  { rows: [-2.9, -0.5, 1.75], from: () => ENDS[1], to: eastAt, y: (_x, z) => through([[-2.9, 30.5], [-0.5, 29.9], [1.75, 29.85]], z) },
  { rows: [STREET, -5, -2.9], from: () => ENDS[1], to: eastAt, y: (x, z) => through([[STREET, above(x)], [-5, 34.05], [-2.9, 33.85]], z) },
];

const turn = TURN * Math.PI / 180, ox = Math.sin(turn), oz = -Math.cos(turn);
export const placeOf = (x: number, z: number): P => [AT[0] + x * oz + z * ox, AT[1] - x * ox + z * oz];
export const localOf = (e: number, s: number): P => { const dx = e - AT[0], dz = s - AT[1]; return [dx * oz - dz * ox, dx * ox + dz * oz]; };
const ringOf = (r: readonly P[]) => r.map(([x, z]) => placeOf(x, z)) as unknown as GroundCut['ring'];
const SITE: readonly P[] = [[westAt(STREET), STREET], [eastAt(STREET), STREET], [eastAt(FRONT), FRONT], [westAt(FRONT), FRONT]];
/** The land stays out of it: in triangles of 7 to 15 m it cannot fall six metres behind a wall. */
export const montarroioStepsCuts: readonly GroundCut[] = [
  { from: 1986, to: 9999, above: 22.5, ring: ringOf(SITE) },
  // the pavement before it and along the range, to a little under the edge of the street
  { from: 1986, to: 9999, above: 20, ring: ringOf([[westAt(FRONT), FRONT - 0.1], [-7.9, FRONT - 0.1], [-7.9, 7.85], [-24, 9.75]]) },
  { from: 1986, to: 9999, above: 20, ring: ringOf([[-8.1, FRONT - 0.1], [eastAt(FRONT), FRONT - 0.1], [eastAt(FRONT) + 0.6, 7.55], [-8.1, 7.85]]) },
  { from: 1986, to: 9999, above: 20, ring: [[-262, -289], [-207, -289], [-206.5, -285.05], [-262, -276.15]] },
];
/** Its outline on the ground, metres from the forum. */
export const SITE_RING = (): P[] => [[westAt(STREET), STREET], [eastAt(STREET), STREET], [eastAt(FRONT) + 0.6, KERB], [westAt(FRONT), KERB]].map(([x, z]) => placeOf(x, z));

/** The height of a flight where one stands on it. */
export const heightOn = (f: Flight, x: number, z: number) => { const t = ((f.along === 'x' ? x : z) - f.a) / (f.b - f.a), i = Math.min(f.n - 2, Math.max(0, Math.floor(t * (f.n - 1)))); return f.from + (f.to - f.from) * (i + 1) / f.n; };
const corners = ([x0, z0, x1, z1]: Rect): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** What one walks on; the first that holds a place counts. */
export const stepsFloors = () => [
  ...FLIGHTS.map((f) => ({ ring: corners(f.along === 'x' ? [Math.min(f.a, f.b), f.side[0], Math.max(f.a, f.b), f.side[1]] : [f.side[0], Math.min(f.a, f.b), f.side[1], Math.max(f.a, f.b)]), y: Math.max(f.from, f.to), at: (x: number, z: number) => heightOn(f, x, z) })),
  { ring: corners(BED.box), y: BED.soil }, ...PLATES.map((p) => ({ ring: corners(p.box), y: p.y })), ...BROAD.map((t) => ({ ring: corners(t.box), y: t.y, at: (x: number, z: number) => Math.max(t.y, pavement(x, z)) })),
  { ring: [[westAt(FRONT), FRONT], [eastAt(FRONT), FRONT], [eastAt(FRONT) + 0.6, KERB], [westAt(FRONT), KERB]] as P[], y: 25, at: pavement },
  { ring: [[-24, KERB], [22, KERB], [22, 7.8], [18, 8.2], [-8, 8.1], [-24, 10]] as P[], y: 25, at: (x: number, z: number) => overRow(rowAt(YARD, x), z) },
  { ring: ([[-262, -289.1], [-208.4, -289.1], [-208.4, -284.95], [-262, -275.9]] as P[]).map(([x, z]) => localOf(x, z)), y: 23.5, at: (x: number, z: number) => { const [e, s] = placeOf(x, z); return overRow(rowAt(RANGE, e), s); } },
  ...SLOPES.map((s) => { const a = s.rows[0], b = s.rows.at(-1)!; return { ring: [[s.from(a), a], [s.to(a), a], [s.to(b), b], [s.from(b), b]] as P[], y: s.y(0, a), at: s.y }; }),
].map((f) => ({ at: undefined as ((x: number, z: number) => number) | undefined, ...f }));
/** What stops one: the earth under the stairs, the walls, the rails and the bed. `top`: where it ends for the eye of one who stands by it. */
export const stepsSolids = () => {
  const out: { ring: P[]; low: number; high: number; top?: (x: number, z: number) => number }[] = [], eye = 1.9;
  const edge = ([x0, z0, x1, z1]: Rect, side: string): Rect => side === 's' ? [x0, z1 - 0.12, x1, z1] : side === 'n' ? [x0, z0, x1, z0 + 0.12] : side === 'w' ? [x0, z0, x0 + 0.12, z1] : [x1 - 0.12, z0, x1, z1];
  for (const f of FLIGHTS) {
    const box: Rect = f.along === 'x' ? [Math.min(f.a, f.b), f.side[0], Math.max(f.a, f.b), f.side[1]] : [f.side[0], Math.min(f.a, f.b), f.side[1], Math.max(f.a, f.b)], [lo, hi] = [Math.min(f.from, f.to), Math.max(f.from, f.to)];
    out.push({ ring: corners(box), low: 20, high: hi + 0.1, top: (x, z) => heightOn(f, x, z) + 0.1 });
    for (const s of f.rail) out.push({ ring: corners(edge(box, s)), low: lo - 0.4, high: hi + eye, top: (x, z) => heightOn(f, x, z) + eye });
  }
  for (const p of PLATES) { if (p.y > FLOOR) out.push({ ring: corners(p.box), low: 20, high: p.y + 0.1 }); for (const s of p.rail) out.push({ ring: corners(edge(p.box, s)), low: p.y - 0.4, high: p.y + eye }); }
  for (const { line, foot, thick } of WALLS) for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], t = thick / 2, flat = a[1] === b[1];
    out.push({ ring: corners(flat ? [Math.min(a[0], b[0]), a[1] - t, Math.max(a[0], b[0]), a[1] + t] : [a[0] - t, Math.min(a[1], b[1]), a[0] + t, Math.max(a[1], b[1])]), low: foot, high: Math.max(a[2], b[2]) + 1 });
  }
  out.push({ ring: corners(BED.box), low: 20, high: BED.rim + eye });
  return out;
};
