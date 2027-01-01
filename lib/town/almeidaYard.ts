import type { Ground, P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// Rua Doutor António José de Almeida before house 2375 (196657713, almeida618.ts) and the stone wall right of it (almeidaWall.ts), 2026. By the laser of 2024 the street
// is level across, 123.3 m at the garages to 125.9 m where the ramp behind the wall comes down to it. The points of the relief, 7.3 m apart, make one slope of the
// street, the wall and the ramp 4 to 6 m above it: the drawn street leaned by up to 1.5 m and a bank stood over its pavement. So the street and the ramp are laid at
// the heights of the laser here, and the land is left out above them (tickets 618 and 1269).
type Spot = readonly [x: number, z: number, y: number];
const WALL: readonly Spot[] = [[661, -368.7, 123.42], [665.3, -367.55, 123.56], [669.6, -366.4, 123.76], [675.3, -365.75, 124.02], [681, -365.1, 124.3]];
/** The drawn edge of the pavement before each of them. */
const KERB: readonly Spot[] = [[660.7, -367.66, 123.48], [665.04, -366.49, 123.64], [669.48, -365.29, 123.84], [675.18, -364.6, 124.1], [680.85, -363.95, 124.36]];
const mix = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Level for 0.7 m before the doors, then up to the street. */
const FLAT = WALL.map((p, i): Spot => { const q = mix(p, KERB[i], 0.6); return [q[0], q[1], p[2]]; });
const strips = (a: readonly Spot[], b: readonly Spot[]) => a.slice(1).map((_, i) => [[a[i], a[i + 1]], [b[i], b[i + 1]]] as const);

/** Height of the pavement at the wall. */
export const garageYard = Object.assign((x: number) => {
  const i = Math.max(1, WALL.findIndex((p) => p[0] >= x) < 0 ? WALL.length - 1 : WALL.findIndex((p) => p[0] >= x)), a = WALL[i - 1], b = WALL[i], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
  return a[2] + (b[2] - a[2]) * t;
}, { slabs: [...strips(WALL, FLAT), ...strips(FLAT, KERB)] });

/** Left out as far as the middle of the road: up to there the drawn triangles of the land stand over the pavement. */
const OUT: readonly Spot[] = WALL.map((p, i) => mix(p, KERB[i], 7));
/** A hand inside the wall, so that no edge of a triangle comes through it. */
const IN: readonly Spot[] = WALL.map((p, i) => mix(p, KERB[i], -0.4));
const spots = (at: readonly (readonly number[])[]) => at.map(([x, z]): P => [x, z]) as unknown as GroundCut['ring'];
const ring = (i: number, j: number): GroundCut['ring'] => spots([IN[i], IN[j], OUT[j], OUT[i]]);

// ---- the street and the ramp at the heights of the laser ----
/** The face of the wall, and west and east of it the edge of the pavement: east, south, and the pavement before it. */
export const FACE: readonly Spot[] = [[652, -371, 123.01], [661, -368.7, 123.34], [670, -366.3, 123.74], [681, -365.35, 124.23], [692, -365.5, 124.7], [703, -366.9, 125.17], [716, -369.4, 125.7], [721.5, -370.35, 125.81], [727, -371.2, 125.9], [735, -372.3, 126]];
/** The ramp (rua-adolfo-coelho-2 and -3): east and its height. */
const RAMP: readonly (readonly [x: number, y: number])[] = [[681, 130.1], [684, 129.8], [687, 129.5], [690, 129.15], [693, 128.85], [697, 128.5], [703, 127.9], [709, 127.25], [716, 126.53], [721.5, 126.2], [727, 126.05], [735, 126]];
/** The streets are drawn so much over the land they are given (liftOf in paving.ts). */
export const LAID = 0.1;
const unit = (t: number) => Math.min(1, Math.max(0, t));
const between = <T extends readonly number[]>(row: readonly T[], x: number): [a: T, b: T, t: number] => { const k = row.findIndex((p) => p[0] > x), i = k < 0 ? row.length - 1 : Math.max(1, k); return [row[i - 1], row[i], unit((x - row[i - 1][0]) / (row[i][0] - row[i - 1][0]))]; };
export const faceAt = (x: number) => mix(...between(FACE, x));
export const rampAt = (x: number) => { const [a, b, t] = between(RAMP, x); return a[1] + (b[1] - a[1]) * t; };

/** The ramp behind the wall; its mouth is laid with the street, as wide as from the wall's end to the next kerb. */
export const RAMP_WAY = 'rua-adolfo-coelho-3';
const MOUTH = 'rua-adolfo-coelho-2', BEDS = [new WeakMap<Ground, Ground>(), new WeakMap<Ground, Ground>(), new WeakMap<Ground, Ground>()] as const;
/** The land a way is laid on here. The street is laid a little past its edge, so it is told nothing of the ramp behind the wall. */
export function almeidaBed(ground: Ground, year: number, way: string): Ground {
  if (year !== 2026) return ground;
  const up = way === RAMP_WAY, mouth = way === MOUTH, beds = BEDS[mouth ? 2 : +up], known = beds.get(ground); if (known) return known;
  const bed: Ground = (x, z, use) => {
    if (use || x < 652 || x > (mouth ? 742 : 735) || z < (mouth ? -388 : -381) || z > -348) return ground(x, z, use); // (a foundation asks for the river's bed: the piers of every bridge come this way)
    const f = faceAt(x), into = f[1] - z, ends = Math.max(unit((x - 652) / 9) * unit((735 - x) / 8), mouth ? unit(into / 2) * unit((742 - x) / 8) : 0), rise = x > 717 ? unit(into / 3) : up && x > 681 ? unit(into / 0.3) : 0;
    // the whole street, on the wall it has to the south too; the ramp to the walls of the gardens, and up the lane it comes from
    const share = ends * (into < 0 ? unit((into + 18) / 4) : mouth ? 1 : x < 681 ? unit(1 - into) : unit(x < 687 ? (11 - into) / 6 : (8.5 - into) / 2));
    return share ? ground(x, z) * (1 - share) + (f[2] + (rampAt(x) - f[2]) * rise - LAID) * share : ground(x, z);
  };
  beds.set(ground, bed); return bed;
}
/** From the wall out to the middle of the street; over the ramp to the walls of the gardens. */
const beside = (a: number, b: number, from: number, to: number): GroundCut['ring'] => { const at = (x: number, into: number): P => [x, faceAt(x)[1] - into]; return [at(a, from), at(b, from), at(b, to), at(a, to)]; };
// (the second begins within the cut before the garages, which ends aslant: a wedge of land was left between them over the pavement)
const streetCuts: readonly GroundCut['ring'][] = [beside(652.5, 661, 0, -11), beside(660.9, 669.5, 0.25, -11), beside(679.7, 692, 0.25, -9), beside(692, 703, 0.25, -9), beside(703, 716, 0.25, -9), beside(716, 727, 0.25, -10.5), beside(727, 734, -0.8, -9), beside(689, 703, 6.2, 0.2), beside(703, 716, 6.2, 0.2), beside(716, 727, 5.9, 0.2),
  // the drive beside the ramp, which goes up between the gardens to the garages of house 1150880328
  [[711.6, -374], [726.6, -376.2], [724.2, -393.5], [711.6, -393.5]],
  // the cobbles between its mouth and the stone wall of that house
  [[725.3, -378], [727, -378], [734.4, -373.3], [733.7, -371.8]], [[725.3, -378], [733.7, -371.8], [733.7, -370.7], [725.3, -369.9]]];

// The forecourt of house 661 (2022764804) and the passage under it: 122.7 m by the laser, while the drawn land climbs from 122.5 to 124.6 m.
/** Metres along the front from its left end, metres out from it, and a height. */
const before = (u: number, o: number, y = 0): Spot => [625.4 + 0.9737 * u - 0.2281 * o, -379.6 + 0.2281 * u + 0.9737 * o, y];
export const porchYard = {
  slabs: [[before(-0.1, -0.05, 122.68), before(12.55, -0.05, 122.68), before(15.9, 2.3, 122.68), before(-0.1, 2.3, 122.68)], [before(-0.1, 2.3, 122.5), before(15.9, 2.3, 122.7), before(16.3, 4.1, 122.74), before(-0.1, 3.5, 122.4)]],
  /** low walls where the land beside it is higher */
  cheeks: [[before(-0.25, 1.3, 122.9), before(-0.1, 1.3, 122.9), before(-0.1, 3.5, 122.5), before(-0.25, 3.5, 122.5)], [before(15.95, 2.3, 123.2), before(16.15, 2.3, 123.2), before(16.45, 4, 122.85), before(16.25, 4, 122.85)]],
};

export const almeidaCuts: readonly GroundCut[] = [
  // the north pavement west of the steps of house 661
  { from: 2026, to: 9999, above: 121, ring: [[639, -373.6], [652.5, -370], [652.5, -362], [639, -366]] },
  ...[ring(0, 2), ring(2, 4), ...streetCuts].map((it) => ({ from: 2026, to: 9999, above: 122.6, ring: it })),
  ...[[before(-0.2, -1.2), before(13.2, -1.2), before(16.9, 5.9), before(-0.2, 5.6)], [before(4.8, -1.1), before(8.8, -1.1), before(8.8, -6.9), before(4.8, -6.9)]].map((it) => ({ from: 2026, to: 9999, above: 121.9, ring: spots(it) })),
];
