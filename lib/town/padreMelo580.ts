import type { House, P, RoofPlane } from './city.ts';
import { down, round } from './almeida562.ts';
import { head } from './vieira523.ts';

// Rua Padre Melo, 2026 (ticket 580): the walls and roofs of its 31 houses and sheds.
// The laser of 2024 gives roofs and walls: west of the street the map draws the walls a metre and more too near the street. 1472564610 was pulled down
// after the flight; its new frame is off the Street View of September 2026, its depth a guess off the aerial photo of 2025.
// See dossiers/today/rua-padre-melo/580.md. A place is written on the axes of the street: metres to the north and to the east of a point on its middle.

const O: P = [-413, -860], T: P = [.040294, -.999188], E: P = [.999188, .040294];
type Place = readonly [number, number];
const at = ([s, e]: Place): P => [O[0] + T[0] * s + E[0] * e, O[1] + T[1] * s + E[1] * e];
const back = ([x, z]: P): [number, number] => [(x - O[0]) * T[0] + (z - O[1]) * T[1], (x - O[0]) * E[0] + (z - O[1]) * E[1]];
/** A plane: rise to the metre northwards and eastwards, and its height over the point on the street. */
type Plane = readonly [number, number, number];
type Caps = NonNullable<NonNullable<NonNullable<House['lidar']>['compound']>['caps']>;
type Spec = { /** the street wall first, then round with the left end of each wall first, as seen from outside */ ring: readonly Place[]; floor: number; ridge: number; groups: readonly (readonly Plane[])[];
  finish?: 'gravel' | 'slate' | 'limeSmoke'; /** boxes on the roof: south, north, west, east, top */ caps?: readonly { box: readonly [number, number, number, number]; top: number; finish?: Caps[number]['finish']; sunken?: boolean }[]; /** a shed stands against this wall so far along it, m: no eaves over it */ shed?: readonly [number, number]; joined?: [boolean, boolean] };
const flat = (y: number): Plane => [0, 0, y];
const STEEP = 200;
/** Ends of a roof: nothing of it past this line to the north, south, east or west. */
const north = (s: number, y = 103): Plane => [-STEEP, 0, y + STEEP * s], south = (s: number, y = 103): Plane => [STEEP, 0, y - STEEP * s], east = (e: number, y = 103): Plane => [0, -STEEP, y + STEEP * e], west = (e: number, y = 103): Plane => [0, STEEP, y - STEEP * e];
const west4 = (s0: number, s1: number, front: number, behind: number): Place[] => [[s0, front], [s1, front], [s1, behind], [s0, behind]];
const east4 = (s0: number, s1: number, front: number, behind: number): Place[] => [[s1, front], [s0, front], [s0, behind], [s1, behind]];

// The long yellow house of the north end: its wing runs askew, `p` metres along it from the south and `r` eastwards.
const A: Place = [60.6, -33.5], a = [.97715, .21254] as const;
const skew = (p: number, r: number): Place => [A[0] + a[0] * p - a[1] * r, A[1] + a[1] * p + a[0] * r];
const tilt = (p: number, r: number, y: number): Plane => { const n = p * a[0] - r * a[1], e = p * a[1] + r * a[0]; return [n, e, y - n * A[0] - e * A[1]]; };
const far = (p: number, y = 103) => tilt(-STEEP, 0, y + STEEP * p), near = (p: number, y = 103) => tilt(STEEP, 0, y - STEEP * p), till = (r: number, y = 103) => tilt(0, -STEEP, y + STEEP * r), from = (r: number, y = 103) => tilt(0, STEEP, y - STEEP * r), WING = south(60.7);

const specs: Record<number, Spec> = {
  // ---- west of the street, from the south
  1894813755: { ring: west4(-20.6, -12.4, -8.75, -14.7), floor: 95.45, ridge: 99.85, groups: [[[0, -.5, 93.92], [0, .552, 106.38]]], joined: [false, true] },
  942040497: { ring: [[-12.4, -8.75], [-3.6, -8.75], [-3.6, -15.9], [-8.6, -15.9], [-8.6, -18.6], [-12.4, -18.6]], floor: 95.3, ridge: 99.8, groups: [[[0, -.507, 93.84], [0, .446, 105.06]], [[0, .118, 99.93], east(-15.6)]], joined: [true, false] },
  950478615: { ring: west4(1, 7.5, -8.75, -14.6), floor: 94.85, ridge: 99, groups: [[[0, -.473, 93.54], [0, .47, 104.48]]], joined: [false, true] },
  705728338: { ring: west4(7.5, 14.05, -8.75, -14.6), floor: 94.85, ridge: 99, groups: [[[0, -.44, 93.85], [0, .467, 104.43]]], joined: [true, true] },
  412598817: { ring: west4(14.05, 17.75, -8.85, -13.8), floor: 94.7, ridge: 99, groups: [[[0, -.357, 94.03]]], joined: [true, true] },
  1678358155: { ring: west4(17.75, 19.4, -8.5, -21.8), floor: 94.6, ridge: 98.6, groups: [[[.006, -.357, 93.75], [.06, .175, 99.98]]], joined: [true, true] },
  1735134994: { ring: west4(19.4, 30.5, -8.75, -22.6), floor: 94.6, ridge: 100.5, groups: [[[.001, -.446, 94.02], [.006, .506, 107.82], west(-19.9)], [flat(94.6), east(-19.9)]], joined: [true, false] },
  55317099: { ring: west4(34.6, 43.1, -6.9, -22.3), floor: 94.95, ridge: 103, groups: [[[-.011, -.416, 95.01], west(-10.4)], [[-.007, -.377, 96.72], [.016, .397, 109.18], east(-11.9)], [flat(97.9), east(-10.3)]], joined: [false, false] },
  396525070: { ring: [[-.9, -14.6], [7.5, -14.6], [7.5, -31.6], [4.6, -31.4], [4.6, -23.6], [.9, -24.6], [-.9, -17]], floor: 94.56, ridge: 97.9, groups: [[[.15, .07, 97.98], west(-23.6)], [[-.3, 0, 97.8]], [[.006, .083, 98.48]]], joined: [false, true] },
  69004388: { ring: [[17.75, -13.8], [17.75, -32], [12.7, -32.2], [12.7, -31.2], [7.5, -31.6], [7.5, -14.6], [14.05, -14.6], [14.05, -13.8]], floor: 93.14, ridge: 98.2, finish: 'limeSmoke', joined: [true, false],
    groups: [[flat(96.82)], [[-.008, .019, 97.42], west(-23.4)], [[-.125, 0, 98.61], west(-23.4), north(10.6)]], caps: [{ box: [11.4, 16, -23, -21], top: 97.9 }] },
  1087763776: { ring: [[33.3, -38.5], [18.1, -38.7], [18.1, -21.9], [20.5, -21.9], [20.5, -30.3], [33.3, -30.3]], floor: 92.2, ridge: 97, groups: [[[0, .359, 109.39], [.006, -.436, 81.93]], [[-.253, .002, 99.86], west(-30.3)]], joined: [false, true] },
  704852825: { ring: west4(33.3, 42.7, -30.3, -38.5), floor: 92.1, ridge: 96.8, groups: [[[0, .328, 108.17], [.002, -.33, 85.3]]], joined: [true, true] },
  477653781: { ring: [[46.1, -38.3], [42.7, -38.5], [42.7, -30.3], [46.1, -30.5]], floor: 91.9, ridge: 95.7, groups: [[[-.015, .303, 106.72], [-.019, -.285, 86.61]]], joined: [true, true] },
  // a shed by itself above the slope, one plane to the south
  1962142170: { ring: [[-73.1, -10.4], [-69.3, -5.4], [-64.8, -8.4], [-68.7, -13.2]], floor: 94, ridge: 98.2, finish: 'slate', groups: [[[.12, -.087, 104.92]]] },
  // ---- the long house of the north end: a low front, a hipped block behind a parapet, a back wing down to the west, and the wing askew with a gabled block across it
  6937049: { ring: [[47.9, -8.6], [60.7, -8.6], [60.7, -14.8], [59.9, -15.2], skew(2.3, 12.6), skew(15.7, 12.9), skew(15.5, 16.3), skew(22.8, 16.2), skew(23.1, 11.3), skew(31, 11.2), skew(30.2, 19.9), skew(34.7, 20.4), skew(33.5, 0), [60.6, -33.5], [60.6, -41.6], [46.3, -41.6], [46.3, -25], [47.9, -24.9]],
    floor: 93.1, ridge: 100.8, groups: [[flat(95.58), west(-13.3), north(60.8)],
      [[0, -.25, 95.9], [-.288, 0, 116.04], [.312, 0, 84.03], [0, .24, 105.8], east(-13.2), west(-28.5), north(60.7)],
      [[0, .19, 105], flat(99.1), east(-28.3), north(60.7), south(49.5)], [flat(98.2), north(49.6), east(-25)],
      [tilt(0, .105, 98.03), till(6.9), WING], [tilt(.55, 0, 90.28), tilt(-.5, 0, 109.9), near(15), far(22.8)], [flat(95.25), WING, till(12.9), far(15.2)], [tilt(0, -.125, 96.47), near(22.8), till(11.3)], [flat(94.45), near(29.5), from(10.5)]],
    caps: [{ box: [50.8, 53.6, -31.1, -28.8], top: 92.4, sunken: true }], joined: [false, false] },
  // ---- east of the street, from the north
  1925699471: { ring: east4(39.4, 47.6, 7.55, 21.4), floor: 94.3, ridge: 102, groups: [[[0, .323, 97.72], [0, -.312, 105.92], east(18.4)], [[0, .024, 96.36], west(18.4)]], joined: [false, true] },
  1043554982: { ring: [[39.4, 6.8], [31.6, 6.8], [31.6, 14.2], [37.3, 14.2], [37.3, 11.7], [39.4, 11.7]], floor: 94.1, ridge: 98.5, groups: [[[0, .488, 93.21], [-.006, -.522, 104.09]]], joined: [true, false] },
  1825060375: { ring: [[36, 14.2], [36, 21.8], [39.4, 21.8], [39.4, 11.7], [37.3, 11.7], [37.3, 14.2]], floor: 94.4, ridge: 97, groups: [[[.19, 0, 89.45]]], finish: 'slate', joined: [true, false] },
  // the frame of a new house: its slab stands at the height of the first floor
  1472564610: { ring: east4(17.3, 27.2, 7.7, 15.5), floor: 94.6, ridge: 97.35, groups: [[flat(97.35)]], finish: 'limeSmoke', joined: [false, false] },
  1871013948: { ring: east4(7.75, 14.1, 7.4, 13.8), floor: 94.9, ridge: 99.1, groups: [[[0, .43, 94.69], [0, -.468, 103.98]]], joined: [false, true] },
  932711627: { ring: [[16.6, 18.9], [16.4, 14], [11.9, 14.1], [12, 17.7], [13.8, 17.7], [13.9, 18.6]], floor: 94.83, ridge: 98.1, groups: [[[.22, -.013, 94.6]]], finish: 'gravel', joined: [false, true] },
  1279757627: { ring: east4(1.15, 7.75, 7.2, 18.3), floor: 94.95, ridge: 102.8, groups: [[[.005, .379, 98.02], [.006, -.39, 107.75]]], joined: [true, false] },
  364680471: { ring: east4(-3.7, -1.3, 7.4, 14.4), floor: 95.1, ridge: 97.9, groups: [[[-.2, 0, 97.15]]], finish: 'slate', joined: [false, true] },
  340850630: { ring: [[-3.7, 7.4], [-11.7, 7.4], [-11.7, 20.9], [-6.2, 20.9], [-6.2, 17.9], [-3.7, 17.9]], floor: 95.5, ridge: 99.9, groups: [[[0, .529, 94.41], [0, -.514, 105.28]], [[-.04, 0, 97.85], west(13.6)]], joined: [true, true] },
  920151260: { ring: [[-11.7, 7.15], [-20, 7.15], [-20, 14], [-15, 14], [-15, 16.2], [-11.7, 16.2]], floor: 95.4, ridge: 102.7, groups: [[[0, .361, 98.92], [0, -.357, 106.4]]], joined: [true, false], shed: [2, 4.25] },
  1247809497: { ring: east4(-41.5, -25.05, 7.45, 14.1), floor: 96.5, ridge: 101, groups: [[[0, .485, 95.93], [.002, -.529, 106.56]]], joined: [false, false] },
  286977653: { ring: [[-15.9, 14], [-22.4, 14], [-22.4, 16.6], [-15.9, 16.6]], floor: 96.1, ridge: 99.5, groups: [[flat(98.3)], [[0, .17, 96.6], north(-17.6), south(-20.9)]], joined: [true, false] },
  1976624241: { ring: [[-17.3, 16.6], [-23.4, 16.6], [-23.4, 20.4], [-17.3, 20.4]], floor: 96.5, ridge: 100.9, groups: [[[.209, .008, 104.8], [-.242, -.005, 96.16]]], joined: [false, false] },
  1638521106: { ring: [[-25, 14.4], [-34.2, 14.4], [-34.2, 18.1], [-25, 18.1]], floor: 96.8, ridge: 100.2, groups: [[[0, .322, 94.36]]], joined: [false, false] },
  258642591: { ring: [[-23.6, 18.1], [-32.6, 18.1], [-32.6, 21.3], [-23.6, 21.3]], floor: 97.4, ridge: 101, groups: [[[-.007, .086, 98.95]]], finish: 'gravel', joined: [false, false] },
  319156968: { ring: [[-33.8, 17.5], [-38.9, 17.5], [-38.9, 22.5], [-33.8, 22.5]], floor: 97.6, ridge: 101.1, groups: [[[0, .377, 93.5], [0, -.333, 107.88]]], joined: [false, false] },
};
/** Walls between the levels of one roof: from one place to another, the first on the left for who looks at them, their foot, and their head at either end. */
type Step = readonly [Place, Place, number, number, number];
const up = (e0: number, e1: number, s: number, y0: number, y1: number): Step => [[s, e0], [s, e1], 97.9, y0, y1];
export const padreMelo580Steps: Readonly<Record<number, readonly Step[]>> = {
  55317099: [[[34.6, -11.9], [43.1, -11.9], 97.8, 101.05, 101], [[43.1, -10.4], [34.6, -10.4], 97.8, 98.8, 98.9]],
  1735134994: [[[30.5, -19.9], [19.4, -19.9], 94.5, 97.7, 97.7]],
  1925699471: [[[39.4, 18.4], [47.6, 18.4], 96.7, 100.1, 100.1]],
  286977653: [up(16.6, 14, -17.6, 99.35, 98.95), up(14, 16.6, -20.9, 98.95, 99.35)],
  6937049: [[skew(0.2, 6.9), skew(15, 6.9), 95.2, 98.7, 98.7], [skew(22.8, 6.9), skew(33.4, 6.9), 95.3, 98.7, 98.7], [skew(15, 6.9), skew(15, 16), 95.2, 98.5, 98.5], [skew(22.8, 16), skew(22.8, 6.9), 95.2, 98.45, 98.45], [[60.7, -20.9], [60.7, -26.5], 95.2, 98.5, 98.5]],
};
/** A place on the axes of the street on the map. */
export const padreMelo580At = at;
export const padreMelo580Seeds = Object.keys(specs).map(Number);
/** Where a place on the street comes to lie on the first wall of a house: metres from its left end, and how far before the wall. */
export const placed = (seed: number, s: number, e = 0): [number, number] => { const [[s0, e0], [s1]] = specs[seed].ring; return [(s - s0) * Math.sign(s1 - s0), e0 < 0 ? e - e0 : e0 - e]; };

export const padreMelo580House = (h: House): House => {
  const to = specs[h.seed], r = h.outline; if (!to || !r || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  const ring = round(to.ring.map(at)), [s, e] = back(ring[0]), all = to.groups.flat(), first = (v: number | number[]) => Array.isArray(v) ? v[0] : v;
  const middle = (q: readonly P[], i: number): P => { const [x, z] = q[i], [u, v] = q[(i + 1) % q.length]; return [(x + u) / 2, (z + v) / 2]; };
  // the ground at each new wall is that of the nearest wall of the map
  const old = ring.map((_, i) => { const [x, z] = middle(ring, i), d = r.map((_, k) => { const [u, v] = middle(r, k); return Math.hypot(u - x, v - z); }); return d.indexOf(Math.min(...d)); });
  const slopes = all.map(([n, w, y]): RoofPlane => [n * T[0] + w * E[0], n * T[1] + w * E[1], y + n * s + w * e]);
  let k = 0; const groups = to.groups.map(g => g.map(() => k++)), low = down(h, to.floor);
  const caps = to.caps?.map(({ box: [s0, s1, e0, e1], top, ...more }) => ({ ring: round(east4(s0, s1, e0, e1).map(at)), plane: [0, 0, top] as RoofPlane, ...more }));
  // the bake finds the stretches free for eaves on this very outline (scripts/town/eaves.mjs), so they are taken as they are; over the lean-to there are none
  const eaves = h.eaves?.map(([k, u, v]): [number, number, number] => [k, to.shed?.[0] === k ? Math.max(u, to.shed[1]) : u, v]).filter(([k, u, v]) => k < ring.length && v - u > .3);
  const made: House = { ...h, ...low, ...(eaves && { eaves }), ...(low.land && { land: old.map(i => first(low.land![i])) }), outline: ring, at: middle(ring, 0), w: Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]), open: undefined, ...(to.joined && { joined: to.joined }),
    lidar: { eaves: to.ridge, ridge: to.ridge, compound: { slopes, groups, ...(to.finish && { finish: to.finish }), ...(caps && { caps }) } } };
  return { ...made, lidar: { ...made.lidar!, eaves: Math.round(head(made)! * 100) / 100 } };
};
