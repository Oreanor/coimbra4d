import type { Landmark, LandmarkSolid } from './registry.ts';

// The great observation wheels: one common model (bigWheel.ts), each with its own numbers. No
// three.js here: the tile worker reads it. Frame: the wheel turns in the x-y plane, its axle
// lies along z; metres; the hub stands over the anchor.

/** A cabin about its pivot: how far it reaches over and under it (m). */
export type CabinKind = 'capsule' | 'sphere' | 'wagon' | 'gondola' | 'tub';

export type Wheel = {
  id: string; name: string; city: string; country: string;
  anchor: [number, number]; heading: number;
  /** to the top of the highest cabin or of the rim */
  h: number;
  /** radius of the rim's outer hoops, how far apart they stand, how thick they are, how deep the truss under them is (0: none) */
  rim: { r: number; width: number; tube: number; depth: number };
  spokes: { kind: 'cable' | 'beam'; count: number; thick: number; hoops?: number[] };
  hub: { r: number; half: number };
  cabin: { kind: CabinKind; count: number; r: number; size: [number, number, number]; colours: string[]; /** every second and third one runs on this radius (the Wonder Wheel's swinging cars) */ inner?: number };
  /** where the legs stand (x, z), how thick at the foot; `join`: a side's pair meets at this share of the hub's height */
  legs: { feet: [number, number][]; thick: number; join?: number; bars?: number[] };
  /** cable anchors of a wheel held from one side */
  stays?: [number, number][];
  /** the boarding decks: x0, z0, x1, z1, height; steps on both long sides, or only at +z when it reaches further that way */
  decks: [number, number, number, number, number][];
  /** no axle and no spokes: the legs hold the ring from below, `seat` radians up from its lowest
   * point; `still`: the ring itself stands and only the cabins run round it */
  open?: { seat: number; still?: boolean };
  /** the height of the roof or tall station the legs stand on */
  raise?: number;
  /** a round clock face on the hub */
  clock?: number;
  /** metres a second at the rim; 0: it stands still */
  speed: number;
  palette: Record<string, string>;
  clear: [number, number][]; clearRings?: [number, number][][];
  source: string;
};

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const deg = Math.PI / 180;
const feet = (x: number, z: number): [number, number][] => [[-x, z], [x, z], [-x, -z], [x, -z]];
const WHITE = { rim: '#dfe3e6', spoke: '#c9ced3', leg: '#e4e6e6', hub: '#b9c0c6', foot: '#a5a29b', deck: '#b3aea4', rail: '#8d959b', cabin: '#ffffff', glass: '#6f93a6', trim: '#d8dcdf', dial: '#27313a', clock: '#b9c0c6', mark: '#e9edef' };
const SPEED = 0.6;

export const WHEELS: readonly Wheel[] = [
  {
    id: 'ain_dubai', name: '«Айн Дубай»', city: 'Dubai', country: 'United Arab Emirates', anchor: [55.123789, 25.080052], heading: 101.5 * deg,
    h: 250, rim: { r: 114.5, width: 9, tube: 2.2, depth: 6 }, spokes: { kind: 'cable', count: 96, thick: 0.28 }, hub: { r: 5, half: 11 },
    cabin: { kind: 'capsule', count: 48, r: 119, size: [5.2, 5.2, 9], colours: ['#eef2f4'] },
    legs: { feet: feet(35, 37), thick: 7 }, decks: [[-30, -8, 30, 8, 1.2]], speed: SPEED, palette: WHITE,
    clear: box(-125, -8, 125, 8), clearRings: [box(-40, -43, -28, -33), box(-40, 32, -28, 42), box(32, -43, 43, -33), box(31, 32, 42, 42)],
    source: 'OSM outline 243 × 12 m and the four feet (tile 14/10700/7012); 250 m, 48 capsules as published',
  },
  {
    id: 'high_roller', name: '«Хай Роллер»', city: 'Las Vegas', country: 'United States', anchor: [-115.168135, 36.11754], heading: 90 * deg,
    h: 167.6, rim: { r: 72, width: 0, tube: 2.4, depth: 0 }, spokes: { kind: 'cable', count: 56, thick: 0.22 }, hub: { r: 3.4, half: 8 },
    cabin: { kind: 'sphere', count: 28, r: 76, size: [6.7, 6.7, 6.7], colours: ['#f2f3f2'] },
    legs: { feet: [...feet(21, 13), [14, 85]], thick: 4.4 }, decks: [[-14, -6, 14, 6, 1.2]], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'satellite picture: plane, feet and the long eastern brace; 167.6 m, 158.5 m across, 28 cabins as published',
  },
  {
    id: 'singapore_flyer', name: '«Сингапур Флайер»', city: 'Singapore', country: 'Singapore', anchor: [103.863125, 1.28941], heading: 38 * deg,
    h: 165, rim: { r: 69, width: 6.5, tube: 0.9, depth: 0 }, spokes: { kind: 'cable', count: 56, thick: 0.2 }, hub: { r: 3, half: 8 },
    cabin: { kind: 'capsule', count: 28, r: 72.6, size: [4.4, 4.4, 7.4], colours: ['#e9edf0'] },
    legs: { feet: feet(15, 17), thick: 3.6 }, decks: [[-20, -7, 20, 7, 1.2]], speed: SPEED, palette: WHITE,
    clear: box(-76, -5, 76, 5),
    source: 'OSM building parts of the wheel and the terminal round it (tile 14/12918/8133); 165 m, 28 cabins as published; the feet in the terminal court by eye',
  },
  {
    id: 'sun_of_moscow', name: '«Солнце Москвы»', city: 'Moscow', country: 'Russia', anchor: [37.625853, 55.826772], heading: 84 * deg,
    h: 140, rim: { r: 57, width: 5, tube: 0.9, depth: 4 }, spokes: { kind: 'cable', count: 60, thick: 0.2 }, hub: { r: 3.2, half: 5 },
    cabin: { kind: 'gondola', count: 30, r: 58.2, size: [3, 3.4, 4.2], colours: ['#f4f5f5'] },
    legs: { feet: [[-32, 58], [32, 58], [-13, 15], [13, 15]], thick: 3.4 }, decks: [[-18, -7, 18, 7, 15]], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'satellite picture: plane, 119 m across, the legs on the east side only; 140 m, 30 cabins as published; the boarding station by eye',
  },
  {
    id: 'london_eye', name: '«Лондонский глаз»', city: 'London', country: 'United Kingdom', anchor: [-0.119677, 51.503342], heading: 82.5 * deg,
    h: 135, rim: { r: 60.5, width: 7, tube: 0.9, depth: 5 }, spokes: { kind: 'cable', count: 64, thick: 0.18 }, hub: { r: 2.4, half: 6 },
    cabin: { kind: 'capsule', count: 32, r: 64, size: [3.9, 3.9, 7.6], colours: ['#eaeff2'] },
    legs: { feet: [[-13.2, 37.5], [13.2, 37.5]], thick: 3.6 }, stays: [[-6, 52], [6, 52]], decks: [[-31, 6.5, 31, 13, 1.2]], speed: SPEED, palette: WHITE,
    clear: box(-70, -9, 70, 14), clearRings: [box(-15, 14, 15, 41), box(-13, 45, 13, 59)],
    source: 'OSM building parts of the wheel, the legs, the pier and the cable anchors (tile 14/8186/5448); 135 m, 32 capsules as published',
  },
  {
    id: 'tianjin_eye', name: '«Око Тяньцзиня»', city: 'Tianjin', country: 'China', anchor: [117.180425, 39.153359], heading: 36.3 * deg,
    h: 120, rim: { r: 53, width: 5, tube: 0.9, depth: 3.5 }, spokes: { kind: 'cable', count: 48, thick: 0.2 }, hub: { r: 3, half: 7 },
    cabin: { kind: 'gondola', count: 48, r: 53.6, size: [2.7, 3, 3.6], colours: ['#c96a5e'] },
    legs: { feet: feet(53, 23), thick: 4.6, join: 0.68 }, decks: [], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'satellite picture and the two carriageways of the Yongle bridge: plane along the bridge, the feet on the banks; 120 m, 110 m across, 48 cabins as published',
  },
  {
    id: 'cosmo_clock', name: '«Космо Клок 21»', city: 'Yokohama', country: 'Japan', anchor: [139.636765, 35.455372], heading: 85 * deg,
    h: 112.5, rim: { r: 48.5, width: 4.4, tube: 0.6, depth: 3 }, spokes: { kind: 'beam', count: 30, thick: 0.4, hoops: [0.45, 0.75] }, hub: { r: 2.4, half: 5 },
    cabin: { kind: 'gondola', count: 60, r: 49, size: [2.1, 2.5, 2.8], colours: ['#b8574f', '#c98a4a', '#cdb75a', '#6fa066', '#5d92ab', '#77699c'] },
    legs: { feet: feet(24, 9.5), thick: 2.4, bars: [0.4, 0.72] }, decks: [[-14, -6, 14, 6, 5]], clock: 8, speed: SPEED, palette: WHITE,
    clear: box(-10, -10, 10, 10),
    source: 'OSM outline of the frame, 54 × 21 m (tile 14/14547/6464); 112.5 m, 60 cabins as published',
  },
  {
    id: 'wiener_riesenrad', name: 'Венское колесо обозрения', city: 'Vienna', country: 'Austria', anchor: [16.395893, 48.216648], heading: 83.5 * deg,
    h: 64.75, rim: { r: 30.2, width: 6.6, tube: 0.55, depth: 2.6 }, spokes: { kind: 'cable', count: 60, thick: 0.1 }, hub: { r: 1.1, half: 5 },
    cabin: { kind: 'wagon', count: 15, r: 28.6, size: [3, 3, 5.4], colours: ['#a5463d'] },
    legs: { feet: feet(12, 8.5), thick: 1.8, bars: [0.3, 0.58, 0.8] }, decks: [[-13, -6, 13, 6, 0.9]], speed: SPEED,
    palette: { ...WHITE, rim: '#76807d', spoke: '#89928f', leg: '#6d7775', hub: '#5d6664', trim: '#e6dcc6', glass: '#4f5f66', deck: '#b0a48f', rail: '#6d7775' },
    clear: box(-32, -5, 32, 5),
    source: 'OSM building parts of the wheel (tile 14/8938/5680); 64.75 m, 61 m across, 15 wagons as published; the feet by eye',
  },
  {
    id: 'niagara_skywheel', name: '«Скайуил» в Ниагара-Фолс', city: 'Niagara Falls', country: 'Canada', anchor: [-79.0755179, 43.0907856], heading: 149 * deg,
    h: 53.3, rim: { r: 23.6, width: 2.8, tube: 0.4, depth: 0 }, spokes: { kind: 'beam', count: 21, thick: 0.28, hoops: [0.55, 0.86] }, hub: { r: 1.3, half: 3 },
    cabin: { kind: 'gondola', count: 42, r: 24.2, size: [1.8, 2.1, 2], colours: ['#f3f4f4'] },
    legs: { feet: feet(11, 5.5), thick: 1.3, bars: [0.5] }, decks: [[-9, -4, 9, 4.2, 1]], speed: SPEED, palette: WHITE,
    clear: box(-1, -1, 1, 1),
    source: 'satellite picture: plane; 53.3 m, 42 cabins as published; the feet by eye',
  },
  {
    id: 'wonder_wheel', name: '«Уандер Уил»', city: 'New York', country: 'United States', anchor: [-73.979145, 40.5740414], heading: -5 * deg,
    h: 45.7, rim: { r: 20.9, width: 3, tube: 0.45, depth: 0 }, spokes: { kind: 'beam', count: 16, thick: 0.4, hoops: [0.42, 0.7] }, hub: { r: 1.2, half: 3 },
    cabin: { kind: 'gondola', count: 24, r: 20.3, inner: 15.2, size: [2, 2.3, 2.4], colours: ['#f1ede2', '#b14b43', '#4f7ea3'] },
    legs: { feet: feet(8.5, 4.6), thick: 1, bars: [0.3, 0.6] }, decks: [[-7, -3.4, 7, 3.4, 0.8]], speed: SPEED,
    palette: { ...WHITE, rim: '#4f8a70', spoke: '#5d977d', leg: '#4a8069', hub: '#3f6f5a', trim: '#e9dfc4', glass: '#4b565a' },
    clear: box(-6, -2, 6, 8),
    source: 'OSM point, satellite picture: plane; 45.7 m, 24 cars, 16 of them on inner rails, as published',
  },
  {
    id: 'pacific_wheel', name: 'Колесо на пирсе Санта-Моники', city: 'Los Angeles', country: 'United States', anchor: [-118.497834, 34.008227], heading: 89 * deg,
    h: 27, rim: { r: 11.4, width: 2.4, tube: 0.28, depth: 0 }, spokes: { kind: 'beam', count: 20, thick: 0.2, hoops: [0.4, 0.74] }, hub: { r: 0.8, half: 2.2 },
    cabin: { kind: 'tub', count: 20, r: 11.5, size: [1.7, 2.1, 1.7], colours: ['#bb4e45', '#d3b04e'] },
    legs: { feet: feet(6, 3.6), thick: 0.7, bars: [0.5] }, decks: [[-5, -2.8, 5, 2.8, 0.7]], speed: SPEED,
    palette: { ...WHITE, leg: '#c4534a', hub: '#d3b04e', deck: '#a58d6c' },
    clear: box(-4, -2, 4, 2),
    source: 'OSM outline 25.5 × 2.5 m (tile 14/2799/6544); about 27 m; the number of cabins and the feet by eye',
  },
  {
    id: 'pripyat_wheel', name: 'Колесо обозрения в Припяти', city: 'Pripyat', country: 'Ukraine', anchor: [30.055766, 51.408389], heading: 32.5 * deg,
    h: 26, rim: { r: 11, width: 2, tube: 0.26, depth: 0 }, spokes: { kind: 'beam', count: 20, thick: 0.18, hoops: [0.5] }, hub: { r: 0.8, half: 2 },
    cabin: { kind: 'tub', count: 20, r: 11.1, size: [1.9, 2.2, 1.9], colours: ['#cfa63c'] },
    legs: { feet: feet(5.5, 3.4), thick: 0.6, bars: [0.45] }, decks: [[-4.5, -2.6, 4.5, 2.6, 0.6]], speed: 0,
    palette: { ...WHITE, rim: '#a9a595', spoke: '#a39c8a', leg: '#9b9684', hub: '#8a7460', trim: '#c79c38', deck: '#98948a', rail: '#8a7460' },
    clear: box(-4, -2, 4, 2),
    source: 'OSM outline 24.5 × 3.4 m (tile 14/9559/5455); about 26 m, 20 yellow cabins as in the photographs',
  },
  {
    id: 'big_o_tokyo', name: '«Биг О»', city: 'Tokyo', country: 'Japan', anchor: [139.75381, 35.70612], heading: -38.9 * deg,
    h: 80, rim: { r: 28, width: 3.6, tube: 0.6, depth: 3.4 }, spokes: { kind: 'beam', count: 0, thick: 0 }, hub: { r: 0, half: 0 }, open: { seat: 0.75 }, raise: 15,
    cabin: { kind: 'gondola', count: 40, r: 28.4, size: [2, 2.4, 2.5], colours: ['#c25a50', '#d0b04c', '#5f9d74', '#5a86b5'] },
    legs: { feet: feet(22, 5), thick: 2.6 }, decks: [[-27, -8.6, 27, 8.6, 15]], speed: SPEED,
    palette: { ...WHITE, rim: '#93b3c8', leg: '#dfe5e8' },
    clear: box(-30, -4, 30, 4),
    source: 'OSM outline of the wheel, 58 m long (tile 14/14552/6451); 80 m, 60 m across, 40 cabins as published; the station under it by eye',
  },
  {
    id: 'diamond_flower_wheel', name: '«Алмаз и цветок»', city: 'Tokyo', country: 'Japan', anchor: [139.85725, 35.64394], heading: 90 * deg,
    h: 117, rim: { r: 52.5, width: 5, tube: 0.7, depth: 3.2 }, spokes: { kind: 'beam', count: 34, thick: 0.4, hoops: [0.45, 0.75] }, hub: { r: 2.6, half: 6 },
    cabin: { kind: 'gondola', count: 68, r: 53, size: [2.3, 2.6, 3], colours: ['#c25a50', '#ece7dc'] },
    legs: { feet: feet(27, 23), thick: 2.8, bars: [0.4, 0.7] }, decks: [[-14, -6, 14, 6, 5]], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'OSM outline 116 × 3.5 m; 117 m, 111 m across, 68 cabins as published; the feet beside the station by eye',
  },
  {
    id: 'miramar_wheel', name: 'Колесо «Мирамар»', city: 'Taipei', country: 'Taiwan', anchor: [121.557435, 25.08281], heading: 3 * deg,
    h: 100, rim: { r: 34, width: 3.8, tube: 0.55, depth: 2.6 }, spokes: { kind: 'beam', count: 24, thick: 0.34, hoops: [0.5, 0.8] }, hub: { r: 1.8, half: 4.4 }, raise: 25,
    cabin: { kind: 'gondola', count: 48, r: 34.3, size: [2.1, 2.4, 2.6], colours: ['#f0ede4', '#c9675c', '#d8b65a'] },
    legs: { feet: feet(11, 7.5), thick: 2, bars: [0.6] }, decks: [[-14, -10, 14, 10, 25]], speed: SPEED, palette: WHITE,
    clear: box(-1, -1, 1, 1),
    source: 'OSM point, satellite picture: plane; 100 m with the mall under it, 70 m across, 48 cabins as published; the tower it stands on by eye',
  },
  ride({
    id: 'asiatique_sky', name: '«Азиатик Скай»', city: 'Bangkok', country: 'Thailand', anchor: [100.503371, 13.70512], heading: 136 * deg,
    h: 60, r: 26.4, cabins: 42, colours: ['#f3f4f4'], stand: feet(13, 6.5), clear: box(-30, -5, 30, 5),
    source: 'OSM outline 54 × 8 m (tile 14/12766/7566); 60 m, 42 cabins as published; the feet by eye',
  }),
  ride({
    id: 'budapest_eye', name: '«Глаз Будапешта»', city: 'Budapest', country: 'Hungary', anchor: [19.051999, 47.498186], heading: 137 * deg,
    h: 65, r: 28.5, cabins: 42, colours: ['#f3f4f4'], stand: feet(17, 8.5), clear: box(-25, -11, 25, 11),
    source: 'OSM outline 46 × 20 m (tile 14/9059/5727), satellite picture; 65 m as published; the number of cabins by eye',
  }),
  ride({
    id: 'baku_eye', name: '«Бакинский глаз»', city: 'Baku', country: 'Azerbaijan', anchor: [49.837467, 40.354662], heading: 82 * deg,
    h: 60, r: 27, cabins: 30, colours: ['#f3f4f4'], stand: feet(15.4, 10.4),
    cabin: { kind: 'gondola', count: 30, r: 27.3, size: [2.2, 2.4, 2.6], colours: ['#f3f4f4'] },
    source: 'satellite picture: plane and the four feet; 60 m, 30 cabins as published',
  }),
  {
    id: 'star_of_nanchang', name: '«Звезда Наньчана»', city: 'Nanchang', country: 'China', anchor: [115.845713, 28.659381], heading: -23.5 * deg,
    h: 160, rim: { r: 75, width: 6, tube: 1, depth: 4.4 }, spokes: { kind: 'cable', count: 60, thick: 0.24 }, hub: { r: 3.4, half: 9 },
    cabin: { kind: 'gondola', count: 60, r: 75.6, size: [2.9, 3.1, 3.6], colours: ['#c25a50', '#d8b65a', '#5a86b5'] },
    legs: { feet: [[-33, 11], [33, 11], [0, 38], [-33, -11], [33, -11], [0, -38]], thick: 3.6, bars: [0.4, 0.7] }, decks: [[-22, -7, 22, 7, 1.2]], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'satellite picture: plane by the shadow, the southern feet; 160 m, 153 m across, 60 cabins as published',
  },
  {
    id: 'bohai_eye', name: '«Око Бохая»', city: 'Weifang', country: 'China', anchor: [119.17935, 37.108763], heading: -18 * deg,
    h: 145, rim: { r: 59, width: 4.6, tube: 0.7, depth: 5.4 }, spokes: { kind: 'beam', count: 0, thick: 0 }, hub: { r: 0, half: 0 }, open: { seat: 0.62, still: true },
    cabin: { kind: 'capsule', count: 36, r: 61.8, size: [3.2, 3.2, 4], colours: ['#eef2f4'] },
    legs: { feet: feet(38, 4.4), thick: 2.6 }, stays: [[-55, -42], [55, -42], [-55, 42], [55, 42]], decks: [[-30, -3.2, 30, 3.2, 9]], speed: SPEED, palette: { ...WHITE, lattice: '#e6e9ea' },
    clear: box(-64, -5, 64, 5),
    source: 'OSM outline 122 × 5 m (tile 14/13615/6365), satellite picture: the cable anchors on their islands; 145 m, 125 m across, 36 cabins as published; the station by eye',
  },
  {
    id: 'tempozan_wheel', name: 'Колесо Тэмподзан', city: 'Osaka', country: 'Japan', anchor: [135.43097, 34.656202], heading: 128 * deg,
    h: 112.5, rim: { r: 49, width: 4.4, tube: 0.65, depth: 3 }, spokes: { kind: 'beam', count: 30, thick: 0.4, hoops: [0.45, 0.75] }, hub: { r: 2.4, half: 5.4 },
    cabin: { kind: 'gondola', count: 60, r: 49.5, size: [2.2, 2.5, 2.8], colours: ['#f0ede4', '#c25a50', '#6fa066', '#5a86b5'] },
    legs: { feet: feet(23, 17), thick: 2.8, bars: [0.4, 0.7] }, decks: [[-14, -3.4, 14, 6, 5]], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'OSM outline 104 × 11 m, satellite picture: the eastern foot; 112.5 m, 100 m across, 60 cabins as published',
  },
  {
    id: 'redhorse_wheel', name: 'Колесо «Редхорс Осака»', city: 'Osaka', country: 'Japan', anchor: [135.534687, 34.806438], heading: 0,
    h: 123, rim: { r: 56, width: 4.8, tube: 0.7, depth: 3.2 }, spokes: { kind: 'beam', count: 36, thick: 0.4, hoops: [0.45, 0.75] }, hub: { r: 2.6, half: 5.4 },
    cabin: { kind: 'gondola', count: 72, r: 56.5, size: [2.3, 2.6, 3], colours: ['#f3f4f4'] },
    legs: { feet: [[-13, 9], [13, 9], [-24, -9], [24, -9]], thick: 2.6, bars: [0.4, 0.72] }, decks: [[-14, -6, 14, 6, 4.6]], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'satellite picture: plane; 123 m, 72 cabins as published; the feet by eye, clear of the houses beside it',
  },
  ride({
    id: 'hong_kong_wheel', name: 'Гонконгское колесо обозрения', city: 'Hong Kong', country: 'China', anchor: [114.161763, 22.28534], heading: 109.5 * deg,
    h: 60, r: 26.4, cabins: 42, colours: ['#f3f4f4'], stand: feet(13, 6.5),
    source: 'OSM outline of its ground, satellite picture: plane; 60 m, 42 cabins as published; the feet by eye',
  }),
  ride({
    id: 'centennial_wheel', name: '«Столетнее колесо»', city: 'Chicago', country: 'United States', anchor: [-87.607475, 41.891702], heading: 91 * deg,
    h: 59.7, r: 27, cabins: 42, colours: ['#4c78ab'], stand: [[-18.7, 18.6], [18.7, 18.6], [-13, -9], [13, -9]], clear: box(-31, -3, 31, 3),
    source: 'OSM outline 59 × 3.4 m (tile 14/4204/6088), satellite picture: the long eastern feet; 59.7 m, 42 cabins as published; the western feet by eye',
  }),
  ride({
    id: 'seattle_great_wheel', name: 'Большое колесо Сиэтла', city: 'Seattle', country: 'United States', anchor: [-122.342584, 47.60614], heading: 22.5 * deg,
    h: 53.3, r: 24, cabins: 42, colours: ['#f3f4f4'], stand: feet(16, 7.5), clear: box(-6, -6, 17, 5),
    source: 'OSM outline 53.5 × 3.4 m, satellite picture: a foot; 53.3 m, 42 cabins as published',
  }),
  {
    id: 'orlando_wheel', name: 'Колесо в Орландо', city: 'Orlando', country: 'United States', anchor: [-81.468233, 28.443242], heading: 90 * deg,
    h: 122, rim: { r: 53.4, width: 6, tube: 0.8, depth: 4.4 }, spokes: { kind: 'cable', count: 60, thick: 0.18 }, hub: { r: 2.4, half: 6 },
    cabin: { kind: 'capsule', count: 30, r: 56.6, size: [3.7, 3.7, 6.4], colours: ['#eaeff2'] },
    legs: { feet: [[-31, 18.5], [31, 18.5], [-22, -11], [22, -11]], thick: 3 }, decks: [[-20, -6, 20, 6, 1.2]], speed: SPEED, palette: WHITE,
    clear: box(-3, -3, 3, 3),
    source: 'satellite picture: plane and the eastern feet; 122 m, 30 capsules as published; the western feet by eye',
  },
  ride({
    id: 'texas_star', name: '«Звезда Техаса»', city: 'Dallas', country: 'United States', anchor: [-96.7592667, 32.776765], heading: 90 * deg,
    h: 64.6, r: 29.2, cabins: 44, colours: ['#c25a50', '#d8b65a', '#ece7dc'], stand: feet(20, 9),
    palette: { ...WHITE, rim: '#7fa6bd', spoke: '#8db0c4', leg: '#6f9ab5', hub: '#5f88a3' },
    source: 'OSM point, satellite picture: plane, the feet, the blue frame; 64.6 m, 44 gondolas as published; their colours by eye',
  }),
  ride({
    id: 'montreal_wheel', name: 'Большое колесо Монреаля', city: 'Montreal', country: 'Canada', anchor: [-73.548659, 45.508476], heading: 92 * deg,
    h: 60, r: 26.8, cabins: 42, colours: ['#f3f4f4'], stand: feet(13, 6.5),
    source: 'OSM outline 57 × 10 m; 60 m as published; the number of cabins and the feet by eye',
  }),
  ride({
    id: 'rio_star', name: '«Звезда Рио»', city: 'Rio de Janeiro', country: 'Brazil', anchor: [-43.194254, -22.893104], heading: -1 * deg,
    h: 88, r: 40.5, cabins: 54, colours: ['#f3f4f4'], stand: feet(17.5, 15.5), hub: { r: 1.8, half: 4 },
    rim: { r: 40.5, width: 3.4, tube: 0.5, depth: 0 }, cabin: { kind: 'gondola', count: 54, r: 40.8, size: [2.1, 2.4, 2.5], colours: ['#f3f4f4'] }, legs: { feet: feet(17.5, 15.5), thick: 2, bars: [0.35, 0.65] }, clearRings: [box(-26, -16, -14, -3)],
    source: 'satellite picture: plane, 83 m across, the four feet; 88 m, 54 cabins as published',
  }),
  ride({
    id: 'estrella_de_puebla', name: '«Звезда Пуэблы»', city: 'Puebla', country: 'Mexico', anchor: [-98.232308, 19.034443], heading: 109.5 * deg,
    h: 80, r: 36.8, cabins: 54, colours: ['#f3f4f4'], stand: feet(16, 11), hub: { r: 1.6, half: 3.6 },
    rim: { r: 36.8, width: 3.2, tube: 0.45, depth: 0 }, cabin: { kind: 'gondola', count: 54, r: 37.1, size: [2, 2.3, 2.3], colours: ['#f3f4f4'] }, legs: { feet: feet(16, 11), thick: 1.8, bars: [0.5] },
    source: 'OSM outline of its stand 35 × 25 m, satellite picture: plane, the feet; about 80 m, 54 gondolas as published',
  }),
];

/** Where a wheel's own numbers end: the rest is the common form of the travelling 60 m wheels. */
function ride(w: Pick<Wheel, 'id' | 'name' | 'city' | 'country' | 'anchor' | 'heading' | 'h' | 'source'> & Partial<Wheel> & { r: number; cabins: number; colours: string[]; stand: [number, number][] }): Wheel {
  const { r, cabins, colours, stand, ...own } = w;
  return {
    rim: { r, width: 2.8, tube: 0.4, depth: 0 }, spokes: { kind: 'beam', count: cabins / 2, thick: 0.28, hoops: [0.55, 0.86] }, hub: { r: 1.3, half: 3 },
    cabin: { kind: 'gondola', count: cabins, r: r + 0.3, size: [1.9, 2.2, 2.1], colours }, legs: { feet: stand, thick: 1.4, bars: [0.5] },
    decks: [[-9, -4, 9, 4, 1]], speed: SPEED, palette: WHITE, clear: box(-1, -1, 1, 1), ...own,
  };
}

/** How far a cabin reaches over its pivot and under it. Capsules and spheres turn about their middle, the rest hang. */
export function cabinReach({ kind, size }: Wheel['cabin']): [number, number] {
  return kind === 'capsule' || kind === 'sphere' ? [size[1] / 2, size[1] / 2] : [0.25, size[1]];
}

/** The cabins' places round the hub: angle and radius. */
export function wheelSeats(w: Wheel): { angle: number; r: number; colour: string }[] {
  const { count, r, inner, colours } = w.cabin;
  return Array.from({ length: count }, (_, i) => ({ angle: i / count * Math.PI * 2 + Math.PI / 2, r: inner && i % 3 ? inner : r, colour: colours[i % colours.length] }));
}

export function hubHeight(w: Wheel) {
  return w.h - Math.max(w.cabin.r + cabinReach(w.cabin)[0], w.rim.r + w.rim.tube / 2);
}

/** The turn of a wheel at a moment (seconds of the clock all players share): the same for everyone. */
export function wheelAngle(w: Wheel, seconds: number) {
  if (!w.speed) return 0;
  const period = Math.PI * 2 * w.rim.r / w.speed;
  return -(seconds % period) / period * Math.PI * 2;
}

type Strut = { from: [number, number, number]; to: [number, number, number]; a: number; b: number };

/** The legs as straight struts, each with its thickness at both ends. */
export function wheelStruts(w: Wheel): Strut[] {
  const { feet: stand, thick, join } = w.legs, hub = hubHeight(w), out: Strut[] = [], stems = new Set<number>(), y = (w.raise ?? 0) - 3;
  for (const [x, z] of stand) {
    const side = Math.sign(z), end: [number, number, number] = [0, hub, side * w.hub.half * 0.9];
    if (w.open) {
      // beside the ring, clear of the cabins: a shoe holds the ring from there (bigWheel.ts)
      const r = w.rim.r - w.rim.depth / 2, a = w.open.seat;
      out.push({ from: [x, y, z], to: [Math.sign(x) * Math.sin(a) * r, hub - Math.cos(a) * r, side * (Math.max(w.rim.width + w.rim.tube, w.cabin.size[2]) / 2 + thick * 0.55)], a: thick, b: thick * 0.8 });
      continue;
    }
    if (!join) { out.push({ from: [x, y, z], to: end, a: thick, b: thick * 0.62 }); continue; }
    const meet: [number, number, number] = [0, hub * join, z + (end[2] - z) * join];
    out.push({ from: [x, y, z], to: meet, a: thick, b: thick * 0.85 });
    if (!stems.has(side)) { stems.add(side); out.push({ from: meet, to: end, a: thick, b: thick * 0.7 }); }
  }
  return out;
}

export function wheelSolids(w: Wheel): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], hub = hubHeight(w), [up, down] = cabinReach(w.cabin);
  for (const { from, to, a, b } of wheelStruts(w)) {
    // short upright slices, each where the leaning leg is at that height
    const y0 = Math.max(0, from[1]), n = Math.max(3, Math.ceil((to[1] - y0) / Math.max(1.5, a)));
    const at = (y: number) => { const t = (y - from[1]) / (to[1] - from[1]); return [from[0] + (to[0] - from[0]) * t, from[2] + (to[2] - from[2]) * t, (a + (b - a) * t) / 2]; };
    for (let i = 0; i < n; i++) {
      const p = y0 + (to[1] - y0) * i / n, q = y0 + (to[1] - y0) * (i + 1) / n, [x0, z0, r] = at(p), [x1, z1] = at(q);
      out.push({ rings: [box(Math.min(x0, x1) - r, Math.min(z0, z1) - r, Math.max(x0, x1) + r, Math.max(z0, z1) + r)], base: p, top: q });
    }
  }
  // the ring the cabins sweep, whatever the turn
  const half = Math.max(w.rim.width, w.cabin.size[2]) / 2, r1 = w.cabin.r + up, r0 = Math.min(w.cabin.r - down, w.rim.r - w.rim.depth), n = 40;
  for (let i = 0; i < n; i++) {
    const p = [i, i + 1].flatMap((k) => { const t = k / n * Math.PI * 2; return [r0, r1].map((r) => [Math.cos(t) * r, Math.sin(t) * r]); });
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    out.push({ rings: [box(Math.min(...xs), -half, Math.max(...xs), half)], base: hub + Math.min(...ys), top: hub + Math.max(...ys) });
  }
  if (!w.open) out.push({ rings: [box(-w.hub.r, -w.hub.half, w.hub.r, w.hub.half)], base: hub - w.hub.r, top: hub + w.hub.r });
  for (const [x0, z0, x1, z1, top] of w.decks) out.push({ rings: [box(x0, z0, x1, z1)], base: 0, top });
  for (const [x, z] of w.stays ?? []) out.push({ rings: [box(x - 3, z - 4, x + 3, z + 4)], base: 0, top: 2.4 });
  return out;
}

function entry(w: Wheel): Landmark {
  const x = Math.max(w.cabin.r + 1 + Math.max(...cabinReach(w.cabin), w.cabin.size[0] / 2), ...w.legs.feet.map((f) => Math.abs(f[0]) + w.legs.thick), ...(w.stays ?? []).map((s) => Math.abs(s[0]) + 4));
  const zs = [...w.legs.feet.map((f) => f[1]), ...(w.stays ?? []).map((s) => s[1] + Math.sign(s[1]) * 4), ...w.decks.flatMap((d) => [d[1] - 2, d[3] + 2]), w.hub.half + 1, -w.hub.half - 1, w.cabin.size[2] / 2, -w.cabin.size[2] / 2];
  const z0 = Math.min(...zs) - w.legs.thick - 1, z1 = Math.max(...zs) + w.legs.thick + 1;
  return {
    id: w.id, name: w.name, city: w.city, country: w.country, sourceRefs: [w.source],
    dimensionsMeters: [x * 2, w.h, z1 - z0], anchor: w.anchor, heading: w.heading,
    bounds: [-x, -6, z0, x, w.h + 0.3, z1],
    lods: [Math.max(160, w.h * 2.4), Math.max(520, w.h * 7)],
    clear: w.clear, ...(w.clearRings ? { clearRings: w.clearRings } : {}),
    collider: wheelSolids(w), status: 'review_needed', assetRequests: [],
  };
}

export const WHEEL_ENTRIES: readonly Landmark[] = WHEELS.map(entry);
