import type { House, P, RoofPlane } from './city.ts';
import { down, round } from './almeida562.ts';
import { head } from './vieira523.ts';

// Rua da Figueira da Foz, 2026 (ticket 572, the second half of the street): the walls and roofs of 28 houses.
// Planes, ridges and the walls between neighbours are off the laser of 2024: where two roofs differ in height, the step between them gives the party wall.
// The round-ended house, the blocks of flats and their balconies stand behind the line of the map by what the laser shows.
// See dossiers/today/rua-da-figueira-da-foz/facades-572.md. Each house is written on the axes of its own street wall as the map draws it: metres to the right
// of the left end of that wall, for who looks at it, and metres before it (behind it below nought).

type Place = readonly [number, number];
/** A plane: rise to the metre rightwards and outwards, and its height over the left end of the wall. */
type Plane = readonly [number, number, number];
type Compound = NonNullable<NonNullable<House['lidar']>['compound']>;
type Spec = { /** left end of the street wall, and the way along it */ o: P; r: P; floor: number; ridge: number; /** the street wall first, then round with the left end of each wall first, as seen from outside */ ring: readonly Place[];
  groups: readonly (readonly Plane[])[]; finish?: Compound['finish']; joined?: [boolean, boolean] };

const specs: Record<number, Spec> = {
  // ---- the north row, from the east
  545022322: { o: [-738.7, -746.3], r: [0.97248, 0.23299], floor: 28.05, ridge: 43.69, ring: [[-0.65, 0], [9.9, 0], [10.5, -9.6], [-1.3, -10]],
    groups: [[[0.016, -0.317, 40.49]]], joined: [true, false] },
  367423840: { o: [-741.8, -747.2], r: [0.96035, 0.27881], floor: 28, ridge: 41.13, ring: [[-0.65, 0], [2.58, 0], [1.4, -10.4], [-0.6, -10.4]],
    groups: [[[0, -0.92, 35.85], [0.017, -0.292, 38.07]]], joined: [true, true] },
  786959343: { o: [-751.4, -750.4], r: [0.94868, 0.31623], floor: 27.95, ridge: 42.16, ring: [[0, 0], [9.47, 0], [9.07, -11.7], [0.35, -11.7]],
    groups: [[[-0.008, -0.44, 39.87], [0.024, 0.478, 44.51]]], joined: [true, true] },
  1698783211: { o: [-757.4, -752.2], r: [0.95783, 0.28735], floor: 27.85, ridge: 42.3, ring: [[-0.1, 0], [6.26, 0], [7.09, -13.7], [-0.85, -13.7]],
    groups: [[[-0.009, -0.362, 40.36], [-0.005, 0.376, 44.31]]], joined: [true, true] },
  693740563: { o: [-763.7, -755], r: [0.91381, 0.40614], floor: 27.8, ridge: 43.83, ring: [[0, 0], [6.79, 0], [3.82, -16.2], [0.08, -16.2]],
    groups: [[[-0.006, -0.451, 41.42], [0.003, 0.452, 46.29]], [[0, 0, 40.4], [0, -200, -2354]]], joined: [true, true] },
  1479390190: { o: [-770.1, -758.2], r: [0.89443, 0.44721], floor: 27.85, ridge: 43.44, ring: [[-0.3, 0], [7.16, 0], [6.5, -16.2], [6.8, -19.1], [1.5, -19.1], [1.5, -16.4], [-0.63, -16.4]],
    groups: [[[-0.017, -0.437, 41.1], [0.022, 0.447, 45.81]], [[0, 0, 40.3], [0, -200, -2154]]], joined: [true, true] },
  1055403991: { o: [-776.1, -760.9], r: [0.91192, 0.41036], floor: 27.85, ridge: 41.3, ring: [[0.15, 0], [6.28, 0], [6.62, -16.3], [3.6, -16.6], [3.5, -12.6], [2.04, -12.6]],
    groups: [[[0.009, -0.254, 39.96], [0.006, 0.285, 42.79]]], joined: [true, true] },
  1971226569: { o: [-782, -763.6], r: [0.90931, 0.41612], floor: 27.9, ridge: 43.93, ring: [[0, 0], [6.64, 0], [8.45, -12.6], [3.44, -13]],
    groups: [[[0.064, -0.5, 41.63], [-0.086, 0.505, 46.29]], [[-0.03, 0.218, 43.25], [0, -200, -1854]]], joined: [true, true] },
  1119563284: { o: [-787.5, -766.8], r: [0.86435, 0.50289], floor: 27.95, ridge: 40.13, ring: [[0.15, 0], [6.36, 0], [8.02, -10.2], [1.94, -11.2]],
    groups: [[[0.032, -0.352, 38.19], [-0.03, 0.383, 42.22]]], joined: [true, true] },
  1066260230: { o: [-790.6, -770], r: [0.69580, 0.71824], floor: 28.1, ridge: 42.67, ring: [[-0.1, 0], [4.6, 0], [3.29, -11.3], [-1.17, -11.3]],
    groups: [[[-0.018, -0.385, 40.89], [0.019, 0.262, 43.85]]], joined: [true, true] },
  362906860: { o: [-794.3, -773.7], r: [0.70711, 0.70711], floor: 28.2, ridge: 40.89, ring: [[0, 0], [5.13, 0], [4.24, -11.3], [-0.61, -11.1]],
    groups: [[[0.003, -0.452, 38.19], [0.024, 0.4, 43.18]]], joined: [true, true] },
  108802128: { o: [-798.4, -777.8], r: [0.70711, 0.70711], floor: 28.35, ridge: 45.83, ring: [[0, 0], [5.8, 0], [5.19, -11], [3.25, -11], [3.25, -14.1], [5.2, -14.1], [5.2, -16.1], [-0.56, -16.1]],
    groups: [[[-0.001, -0.216, 42.71], [0, 200, 2966]], [[0, 0, 41.5], [0, -200, -2864]]], joined: [true, true] },
  1435786630: { o: [-803.9, -784.6], r: [0.62887, 0.77751], floor: 28.55, ridge: 42.33, ring: [[-0.3, 0], [8.75, 0], [7.26, -10.5], [-1.5, -10]],
    groups: [[[-0.018, -0.383, 38.45]]], joined: [true, true] },
  1814167990: { o: [-806.6, -787.4], r: [0.69414, 0.71984], floor: 28.7, ridge: 42.34, ring: [[-0.6, 0], [3.59, 0], [3.16, -13.3], [-1.19, -13.2]],
    groups: [[[0.013, -0.332, 40.26], [0.04, 0.315, 44.19]]], joined: [true, true] },
  1031828768: { o: [-812.1, -793.7], r: [0.65766, 0.75332], floor: 28.85, ridge: 41.4, ring: [[-0.3, 0], [7.76, 0], [6.59, -12.4], [4.5, -12.4], [4.6, -17.2], [-1.5, -17.1]],
    groups: [[[0.009, -0.357, 38.21], [-0.01, 0.31, 43.25], [0, 200, 2526]], [[-0.005, -0.259, 37.01], [0, -200, -2424]]], joined: [true, true] },
  501758227: { o: [-819.8, -802.9], r: [0.64182, 0.76685], floor: 29.1, ridge: 42.13, ring: [[0, 0], [11.7, 0], [10.14, -17.1], [-2.54, -17.5]],
    groups: [[[-0.007, -0.42, 40.92], [0.014, 0.344, 43.07], [0, 200, 1506]], [[0.014, 0.344, 43.07], [200, 0, -894], [0, -200, -1154]], [[0, 0, 39.2], [200, 0, -894], [0, -200, -1854]], [[0, -0.4, 32.5], [-200, 0, 996], [0, -200, -1404]], [[0, 0, 36.7], [-200, 0, 996], [0, -200, -1404], [0, 200, 2166]]], joined: [true, true] },
  1309886024: { o: [-830.8, -815.6], r: [0.65470, 0.75589], floor: 29.25, ridge: 44.05, ring: [[0, 0], [16.8, 0], [14.8, -15.7], [-0.08, -15.9]],
    groups: [[[0.007, -0.513, 41.21], [0.003, 0.306, 45.65]]], joined: [true, true] },
  304475693: { o: [-835.8, -822], r: [0.61564, 0.78802], floor: 29.35, ridge: 43.27, ring: [[0, 0], [8.12, 0], [7.43, -12.5], [5, -12.5], [-0.4, -3.2]],
    groups: [[[-0.031, -0.387, 41.21], [0.388, 0.228, 41.64], [0.403, 0.073, 40.93]]], joined: [false, true] },
  // ---- the south side, from the east
  921136511: { o: [-738.6, -732.9], r: [-0.92522, -0.37944], floor: 27.9, ridge: 41.12, ring: [[2.1, -2], [18.2, -2], [19.39, -2.24], [20.39, -2.91], [21.06, -3.91], [21.3, -5.1], [21.3, -12.4], [20.95, -13.25], [20.1, -13.6], [0.1, -13.6], [-0.75, -13.25], [-1.1, -12.4], [-1, -5.1], [-0.76, -3.91], [-0.09, -2.91], [0.91, -2.24]],
    groups: [[[0, -0.56, 36.7], [0, 0.6, 45.9], [0.59, 0, 38.4], [-0.575, 0, 50], [-0.408, -0.408, 44.95], [0.408, -0.408, 36.67]]], joined: [false, false] },
  1484575057: { o: [-767.8, -750], r: [-0.95040, -0.31104], floor: 27.95, ridge: 30.75, ring: [[0, 0], [11.57, 0], [11.57, -0.6], [0, -0.6]],
    groups: [[[0, 0.25, 30.75]]], joined: [false, false] },
  790078181: { o: [-801.1, -765.5], r: [-0.62070, -0.78405], floor: 28.1, ridge: 47.11, ring: [[1.4, -0.65], [21.43, -0.65], [21.45, -13.88], [0.65, -14.03], [0.1, -2.45], [1.4, -2.45]],
    groups: [[[0, -0.072, 46.6], [0, 0.075, 47.65]]], finish: 'gravel', joined: [false, true] },
  647830828: { o: [-814.4, -782.3], r: [-0.63059, -0.77611], floor: 28.6, ridge: 48.02, ring: [[0, -1.3], [16.51, -1.3], [16.75, -13.32], [0.2, -13.88]],
    groups: [[[-0.002, -0.363, 45.26], [0.002, 0.372, 50.85]]], joined: [true, true] },
  880786284: { o: [-824.8, -795.1], r: [-0.64414, -0.76491], floor: 28.75, ridge: 47.88, ring: [[0.05, -1.3], [14.79, -1.3], [13.8, -12.82], [0.49, -13.31]],
    groups: [[[0.006, -0.374, 45.19], [-0.007, 0.374, 50.58]]], joined: [true, false] },
  322721715: { o: [-833.1, -808.3], r: [-0.70387, -0.71033], floor: 29.25, ridge: 32.55, ring: [[0, 0], [15.49, 0], [15.49, -0.55], [0, -0.55]],
    groups: [[[0, 0, 32.55]]], finish: 'tile', joined: [false, false] },
  1320272498: { o: [-774.2, -720.8], r: [0.93257, 0.36099], floor: 20.82, ridge: 25.57, ring: [[0, 0], [16.62, 0], [16.33, -10.72], [3.52, -11.12]],
    groups: [[[0.001, -0.219, 24.45], [-0.003, 0.208, 26.63]]], finish: 'red', joined: [false, false] },
  954996858: { o: [-739.6, -706.2], r: [0.35963, -0.93309], floor: 23.24, ridge: 25.25, ring: [[0, 0], [10.29, 0], [10.03, -4.29], [-0.26, -4.29]],
    groups: [[[0.002, -0.137, 24.65]]], finish: 'slate', joined: [false, false] },
  // ---- sheds in the yards of the north row
  1531548119: { o: [-739.1, -757.3], r: [0.94635, 0.32314], floor: 37.58, ridge: 41.98, ring: [[0, 0], [8.66, 0], [8.61, -7.27], [0.52, -6.83]],
    groups: [[[-0.019, -0.26, 41.24], [-0.004, 0.321, 42.93]]], joined: [false, false] },
  1878239215: { o: [-752.8, -767.3], r: [0.90849, 0.41791], floor: 35.26, ridge: 42.45, ring: [[0, 0], [5.5, 0], [5.73, 1.44], [7.07, 1.26], [6.84, -2.6], [0.52, -2.22]],
    groups: [[[0.005, -0.249, 40.16], [0, 200, 346]], [[0, 0, 42.45], [0, -200, -244]]], joined: [false, false] },
};
/** Walls between the levels of one roof: from one place to another, the first on the left for who looks at them, their foot, and their head at either end. */
type Step = readonly [Place, Place, number, number, number];
export const figueira572Steps: Readonly<Record<number, readonly Step[]>> = {
  108802128: [[[-0.52, -14.6], [3.25, -14.6], 41.2, 45.85, 45.85]],
  1031828768: [[[4.5, -12.4], [-1.15, -12.4], 39.3, 40.2, 40.2]],
  501758227: [[[-1.05, -7.28], [4.72, -7.28], 36.4, 40.5, 40.6], [[4.72, -7.28], [4.72, -16.9], 36.4, 40.6, 39.2]],
  1878239215: [[[0.3, -1.5], [5.6, -1.5], 40.3, 42.4, 42.4]],
};
export const figueira572Seeds = Object.keys(specs).map(Number);
/** A place of a house on the map. */
export const figueira572At = (seed: number, [u, v]: Place): P => { const { o, r } = specs[seed]; return [o[0] + r[0] * u - r[1] * v, o[1] + r[1] * u + r[0] * v]; };
/** Where the left end of its street wall stands on the axes of the house. */
export const figueira572Left = (seed: number) => specs[seed].ring[0];

export const figueira572House = (h: House): House => {
  const to = specs[h.seed], r = h.outline; if (!to || !r || h.front) return h;
  const at = (p: Place) => figueira572At(h.seed, p), ring = round(to.ring.map(at)), first = (v: number | number[]) => Array.isArray(v) ? v[0] : v;
  const middle = (q: readonly P[], i: number): P => { const [x, z] = q[i], [u, v] = q[(i + 1) % q.length]; return [(x + u) / 2, (z + v) / 2]; };
  // the ground at each new wall is that of the nearest wall of the map
  const old = ring.map((_, i) => { const [x, z] = middle(ring, i), d = r.map((_, k) => { const [u, v] = middle(r, k); return Math.hypot(u - x, v - z); }); return d.indexOf(Math.min(...d)); });
  const [x, z] = to.r, [a, b] = to.o, [s, t] = ring[0];
  const slopes = to.groups.flat().map(([p, q, y]): RoofPlane => { const e = p * x - q * z, n = p * z + q * x; return [e, n, y + e * (s - a) + n * (t - b)]; });
  let k = 0; const groups = to.groups.map(g => g.map(() => k++)), low = down(h, to.floor);
  const made: House = { ...h, ...low, ...(low.land && { land: old.map(i => first(low.land![i])) }), outline: ring, at: middle(ring, 0), w: Math.hypot(ring[1][0] - s, ring[1][1] - t), open: undefined, ...(to.joined && { joined: to.joined }),
    lidar: { eaves: to.ridge, ridge: to.ridge, compound: { slopes, groups, ...(to.finish && { finish: to.finish }) } } };
  return { ...made, lidar: { ...made.lidar!, eaves: Math.round(head(made)! * 100) / 100 } };
};
