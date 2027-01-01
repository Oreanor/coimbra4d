import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { door, fenced, leaves, made, wall, type Run } from './melo616.ts';
import { bridge, coat, gateOn, rear, shut, win } from './nicolau594.ts';
import { hip, poly, rails } from './bandeira540.ts';
import { bush } from './guarda571.ts';
import { climbing, deck, flight, type Plane } from './augusto581.ts';
import { bareOf, own, painter, perch, settled, shedFront, type Shed } from './augusto558.ts';
import { box, face, flat, frame, gabled, housed, light, ring, stack, until, type Wall } from './augustoKit.ts';
import { blockFronts, blockHouse, BLOCK_PLOTS, pier } from './augusto554Blocks.ts';

// Rua Augusto Matos, 2026, second part (ticket 554): the villas opposite the blocks, the old row at the bend, what stands in the yards. The four blocks of flats are in augusto554Blocks.ts.
// Panoramas of June and September 2026, laser of 2024, orthophoto of 2025: sites/coimbra-timeline/dossiers/today/rua-augusto-matos/README.md
// Heights are over the sea; `u` runs along the front, `v` in from the street. Walls no street sees carry plain assumed windows or none.

const CUBE = 1519833038, STEPS = 975723205, TILES = 136237973, BOUGAIN = 1040487599, HIPPED = 1511976993, N88 = 825389333, N86 = 536843608, N82 = 1662005550;
/** First corner and number of corners of the map's outlines: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [CUBE]: [-1236.4, 746, 4], [STEPS]: [-1226.9, 762.6, 6], [TILES]: [-1223.4, 770.3, 6], [BOUGAIN]: [-1212.9, 785.1, 6], [HIPPED]: [-1201.5, 807, 6], [N88]: [-1253.5, 829.8, 6], [N86]: [-1256.3, 835.7, 4], [N82]: [-1259.5, 844.4, 4],
  1454014079: [-1218, 733.1, 4], 662495431: [-1280.9, 776.9, 4], 1287589798: [-1202, 759.6, 6], 16299726: [-1197, 765.5, 6], 404280988: [-1194.7, 786.9, 4], 724640937: [-1194.7, 786.9, 4], 2106032582: [-1172.4, 838.5, 4], 581336788: [-1189.2, 802, 4], 869582884: [-1222.5, 844.8, 4], 816840134: [-1266.8, 791, 4], 668418461: [-1244.9, 817.9, 4], 566829527: [-1278.2, 783.3, 4], 1637935153: [-1276.3, 786.5, 8], 604223069: [-1247.2, 824.8, 6], 208666657: [-1223.9, 849.9, 12], 1685043124: [-1253.1, 846.7, 11],
  ...BLOCK_PLOTS };
export const augusto554Seeds = Object.keys(PLOTS).map(Number);
const near = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && Math.hypot(r[0][0] - x, r[0][1] - z) < 1;
const starts = (r: P[] | undefined, p: P, n: number) => r?.length === n && r[0][0] === p[0] && r[0][1] === p[1];

const A = { cube: frame([-1236.09, 745.24], [-1231.09, 753.84]), pair: frame([-1225.4, 761.9], [-1220.8, 770.78]), bougain: frame([-1212.46, 784.98], [-1208.97, 790.87]), hipped: frame([-1205.97, 798.71], [-1201.72, 806.81]), n88: frame([-1253.3, 829.8], [-1256.2, 835.7]), n86: frame([-1256.1, 835.7], [-1258.5, 842.1]), n82: frame([-1259.4, 844.4], [-1263.5, 854.4]) };
const R: Record<number, P[]> = {
  [CUBE]: box(A.cube, 0, 9.9, 0, 16),
  [STEPS]: ring(A.pair, [[0, 0], [8.2, 0], [8.2, 16], [-3.1, 16], [-3.1, 3.85], [0, 3.85]]),
  [TILES]: box(A.pair, 8.2, 16.4, -1.5, 13),
  [BOUGAIN]: ring(A.bougain, [[0, 0], [6.85, 0], [6.85, 5], [8.5, 5], [8.5, 14], [-1.8, 14], [-1.8, 5], [0, 5]]),
  [HIPPED]: box(A.hipped, 0, 8.85, 0, 12.7),
  [N88]: box(A.n88, -.45, 6.6, -.8, 11.4), [N86]: box(A.n86, 0, 6.9, -.8, 12.2), [N82]: box(A.n82, -.15, 8, -.8, 7),
};
const S = {
  cube: [A.cube.plane(97.42, 0, .238), A.cube.plane(101.34, 0, -.23)], steps: [A.pair.plane(98.72, 0, .324), A.pair.plane(104.17, 0, -.323)], tiles: [A.pair.plane(100.52, 0, .389), A.pair.plane(104.69, 0, -.398)],
  bougain: [A.bougain.plane(101.24, 0, .201), A.bougain.plane(103.24, .22, 0), A.bougain.plane(104.95, -.267, 0)], hipped: [A.hipped.plane(102.86, 0, .5), A.hipped.plane(108.99, 0, -.498), A.hipped.plane(102.83, .518, 0), A.hipped.plane(107.44, -.518, 0), A.hipped.plane(109.5, 0, -.75), A.hipped.plane(114.5, -1.25, 0)],
  n88: [A.n88.plane(103.19, 0, .447), A.n88.plane(106.04, 0, -.375), A.n88.plane(104.16, 0, -.164)], n86: A.n86.plane(104.19, -.102, 0), n82: [A.n82.plane(106.36, 0, .436), A.n82.plane(109.4, 0, -.4)],
};

// ---- what stands in the yards: a body under one plane or several, seen from the air and, where the street lets it, by its front ----
type Yard = Shed & { sets?: readonly (readonly Plane[])[]; storeys?: number };
/** Plain windows along some of the walls, two storeys or one: no street sees them. */
const plain = (r: readonly P[], edges: readonly number[], sills: readonly number[]) => edges.flatMap(e => { const [a, b] = [r[e], r[(e + 1) % r.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(l / 3.4)); return Array.from({ length: n }, (_, i) => l * (i + .5) / n).flatMap(u => sills.map(y => [e, u - .6, u + .6, y, y + 1.15] as const)); });
const G: Record<number, () => Yard> = {
  // Pale paved terrace: the old shed of the laser is gone from the air photo of 2025, its height is assumed
  1454014079: () => ({ ring: [[-1218, 733.5], [-1214.8, 740.5], [-1210.5, 738.3], [-1213.6, 731.5]], floor: 90.6, roof: [flat(93.2)], over: .05, finish: 'gravel', wall: 'limeAsh' }),
  // White tower with a lattice round its head, and the low annexe at its foot
  662495431: () => { const r: P[] = [[-1280.9, 776.9], [-1279.5, 780.1], [-1275, 777.8], [-1276.3, 774.6]]; return { ring: r, floor: 87.9, roof: [flat(98.9)], over: .3, finish: 'gravel', wall: 'white', storeys: 3, windows: [[1, 1.8, 2.8, 91.4, 92.4], [1, 1.8, 2.8, 94.6, 95.6]], draw: (kit, detail) => { for (let e = 0; e < 4; e++) { const q = face(kit, r[e], r[(e + 1) % 4]); kit.material = 'limeSmoke'; q.block(.35, q.l - .35, 97, 98.3, 0, .02); kit.material = 'white'; if (detail < 2) for (let u = .45; u < q.l - .4; u += .32) q.block(u, u + .1, 97, 98.3, .02, .06); } } }; },
  566829527: () => ({ ring: [[-1278.2, 783.3], [-1273.1, 781], [-1275, 777.8], [-1279.5, 780.1]], floor: 88.8, roof: [flat(93.5)], finish: 'limeSmoke', wall: 'limeAsh', windows: [[0, 2, 3.2, 90.4, 91.5]] }),
  // Terrace of red tiles behind the houses
  1287589798: () => ({ ring: [[-1209, 763.7], [-1204, 768], [-1199.5, 765], [-1202, 759.6]], floor: 92, roof: [flat(96.35)], finish: 'red', wall: 'limeCream', rail: [0, 1, 2, 3] }),
  // White garage at the end of the drive, two green doors under a rim of tiles
  16299726: () => { const r: P[] = [[-1204, 769.5], [-1202, 774.5], [-1196.8, 772], [-1198.5, 766.8]]; return { ring: r, floor: 92.8, roof: [flat(96.1)], over: .12, finish: 'gravel', wall: 'white', doors: [0, 2, 'ironGreen', 2.3], draw: (kit, detail) => { const q = face(kit, r[0], r[1]); kit.material = 'tile'; q.slab(-.2, q.l + .2, 96.05, 96.3, -.35, .2); void detail; } }; },
  404280988: () => { const f = own(-1196.5, 783.7, -1194.7, 786.9); return { ring: box(f, 0, 3.6, .2, 6), floor: 93.4, roof: [f.plane(94.95, .173, 0)], over: .15, finish: 'limeSmoke', wall: 'limeGrey' }; },
  724640937: () => { const f = own(-1194.7, 786.9, -1192.4, 791); return { ring: box(f, 0, 4.7, .1, 3), floor: 94.6, roof: [flat(98.25)], over: .15, finish: 'white', wall: 'limeCream', windows: [[1, .9, 1.9, 96.3, 97.3]] }; },
  816840134: () => { const f = own(-1268.6, 787.8, -1266.8, 791); return { ring: box(f, 0, 3.6, .1, 12.5), floor: 91, roof: [f.plane(93.75, 0, .134)], over: .2, finish: 'limeSmoke', wall: 'limeGrey', doors: [2, 1, 'limeSmoke', 2.3] }; },
  // Metal hall, white, four dusky strips of light in its roof
  581336788: () => { const f = own(-1189.2, 802, -1184.7, 809.7), p = [f.plane(102.35, .33, 0), f.plane(105.13, -.28, 0)]; return { ring: box(f, 0, 9, .1, 8), floor: 96.6, roof: p, over: .15, finish: 'white', wall: 'limeAsh', doors: [0, 2, 'limeSmoke', 3], draw: kit => { for (const [i, a, b] of [[0, .5, 4.3], [1, 4.9, 8.6]] as const) for (const v of [2.2, 5.6]) deck(kit, (x, z) => p[i](x, z) + .05, box(f, a, b, v, v + .7), 'limeDark', 'limeDark', 'limeDark', .05); } }; },
  1637935153: () => { const r: P[] = [[-1276.3, 786.5], [-1269, 797], [-1274.1, 804.7], [-1279.1, 801.1], [-1277.3, 798.8], [-1280.4, 797], [-1282.3, 799.2], [-1284.5, 797.4]];
    const g = own(-1269, 797, -1276.3, 786.5), L = 12.79, low = g.plane(95.42 - .094 * L, .094, .291 * -1), a = g.plane(94.79 + .035 * L, -.035, .275), b = g.plane(102.04 - .177 * L, .177, -.43), w = [...r].reverse(), step: Plane = (x, z) => ((x + 1274.75) * 5.8 + (z - 792.8) * 2.8) / 6.44;
    return { ring: w, floor: 89.5, roof: [flat(92.5)], over: .25, finish: 'tile', wall: 'limeFaint', storeys: 2, sets: [[low, (x, z) => 95 - 40 * step(x, z)], [a, b, (x, z) => 96 + 40 * step(x, z)], [flat(92.5)]], windows: plain(w, [4, 6, 7], [90.5]), draw: kit => { const q = face(kit, [-1276.8, 798.1], [-1276.2, 798.1]); kit.material = 'limeCream'; q.slab(0, .6, 96, 98.6, -.3, .3); } }; },
  // Small house behind the railing of its whitewashed yard
  604223069: () => { const f = own(-1250.6, 829.8, -1243.7, 833.8), r: P[] = [[-1247.2, 824.8], [-1250.8, 829.8], [-1247.2, 831.2], [-1248.1, 832.1], [-1244, 833.9], [-1240.8, 829.3]]; return { ring: r, floor: 99.3, roof: [f.plane(102.59, .048, .252)], over: .25, finish: 'tile', wall: 'limeButter', windows: [[0, 2.6, 3.5, 101.2, 102.1]], draw: (kit, detail) => yard88(kit, detail) }; },
  668418461: () => kiosk(),
  // Two-storeyed houses inside the block, seen from the air alone
  1685043124: () => { const f = own(-1253, 846.7, -1256.1, 854.4), r: P[] = [[-1253.1, 846.7], [-1256.3, 854.4], [-1255.4, 854.4], [-1244.9, 859], [-1244.4, 857.6], [-1240.8, 859], [-1239.9, 856.7], [-1238.5, 857.2], [-1238.5, 856.2], [-1237.6, 856.7], [-1236.2, 854]]; return { ring: r, floor: 101.5, roof: [f.plane(111.35, -.311, 0)], over: .25, finish: 'tile', wall: 'limeCream', storeys: 2, windows: plain(r, [2, 10], [103, 106.1]), draw: (kit, detail) => { const q = face(kit, [-1243.6, 855.2], [-1241.3, 857.2]); kit.material = 'white'; q.slab(0, q.l, 104, 109.4, -1.9, 0); kit.material = 'limeAsh'; q.slab(-.1, q.l + .1, 109.4, 109.5, -2, .1); if (detail < 2) { const c = face(kit, [-1248.4, 853], [-1247.6, 853]); kit.material = 'limeGrey'; c.slab(0, .8, 108.5, 111.3, -.3, .3); } } }; },
  208666657: () => { const r: P[] = [[-1223.9, 849.9], [-1233, 845.8], [-1233, 846.7], [-1234.4, 846.2], [-1233.9, 845.3], [-1241.7, 842.1], [-1244.4, 848.5], [-1237.1, 852.1], [-1234.8, 847.6], [-1233.9, 848], [-1235.8, 852.6], [-1226.6, 856.2]], f = own(-1241.7, 842.1, -1244.4, 848.5);
    return { ring: r, floor: 103.3, roof: [flat(107)], over: .3, finish: 'tile', wall: 'limeCream', storeys: 1, sets: [[f.plane(107.75, 0, .5), f.plane(111.16, 0, -.6), until(f, 108, 'v', 8.3, 1)], [f.plane(102.4, 0, .58), f.plane(116.75, 0, -.53), until(f, 108, 'v', 8.3, -1)]], windows: plain(r, [0, 4, 5, 6, 10, 11], [105]), draw: kit => { const q = face(kit, [-1228.9, 855.2], [-1227.2, 855.9]); kit.material = 'white'; q.slab(0, q.l, 105.5, 109.25, -4.7, 0); } }; },
  869582884: () => { const f = own(-1225.7, 842.1, -1222.5, 844.8); return { ring: box(f, 0, 4.2, .1, 11.3), floor: 102.6, roof: [f.plane(107.45, -.167, .044)], over: .2, finish: 'tile', wall: 'limeCream', windows: [[1, 2, 3.2, 104.4, 105.5], [1, 7.4, 8.6, 104.4, 105.5]] }; },
  // Old store of rough stone, ivy over its gable and a small turret on the peak
  2106032582: () => { const f = own(-1195.9, 827.1, -1181.2, 845.3), p = [f.plane(104.7, 0, .56), f.plane(111, 0, -.573)]; return { ring: box(f, .3, 22.8, 1, 9.6), floor: 98.3, roof: p, over: .1, finish: 'tile', wall: 'stoneBrown', windows: [[0, 5, 5.8, 101.5, 102.4], [0, 12, 12.8, 101.5, 102.4]], draw: (kit, detail) => {
    const q = face(kit, f.at(.3, 9.6), f.at(.3, 1)); kit.material = 'stoneBrown'; const line: [P, number, number][] = [[[-1186, 812.3], 98.4, 101.1], [[-1194.5, 818.9], 98.3, 104.4], [[-1205.6, 827.2], 97.8, 105.9]], back: Run = { kit, detail, back: [-1185, 830] }; for (let i = 0; i < 2; i++) wall(back, line[i][0], line[i + 1][0], [line[i][1] - .6, line[i + 1][1] - .6], [line[i][2], line[i + 1][2]], 'stoneBrown', 'stoneDark'); const t = face(kit, [-1206.5, 828.1], [-1205.5, 827.3]); kit.material = 'stoneBrown'; t.slab(0, t.l, 97, 107.9, -.9, 0); kit.material = 'limeDark'; t.slab(-.08, t.l + .08, 107.9, 108.02, -.98, .08); kit.material = 'dark'; t.block(.45, .95, 106.95, 107.5, 0, .02);
    if (detail < 2) for (const [x, z, y, a, top] of [[-1206.9, 828.9, 98, 1.9, 8.2], [-1204.6, 829.2, 98, 2.3, 9.2], [-1201.6, 827.2, 98, 2.4, 8], [-1197.6, 823.9, 98, 2.3, 7.2], [-1208.8, 830.4, 98, 1.9, 5.6], [-1189, 816, 98, 1.3, 4.6]] as const) bush(kit, x, z, y, a, top);
    if (detail < 2) for (const [u, y, a, top] of [[6.6, 103, .9, 3.2], [7.8, 101.5, .8, 3.9], [5.7, 105, .7, 2.6], [8.3, 99.5, .9, 4.2], [2.8, 104.6, .6, 2.6], [6.9, 99.5, .8, 3.9]] as const) { const at = q.point(u, .35); bush(kit, at[0], at[1], y, a, top); } } }; },
};

/** Body of plain render under a flat slab and a tower over it, door and louvres on the yard; three sheds of dark boards stand behind, on no map. */
function kiosk(): Yard {
  const f = own(-1248.3, 821.6, -1242.8, 826.6);
  return { ring: box(f, 0, 7.5, 0, 4.7), floor: 98.1, roof: [flat(101.6)], over: .22, finish: 'gravel', wall: 'limeSmoke', storeys: 1, sets: [[flat(101.6)], [flat(107), until(f, 107, 'u', 3.4, -1)]], draw: (kit, detail) => {
    const q = face(kit, f.at(0, 4.7), f.at(0, 0)), t = face(kit, f.at(3.4, 4.7), f.at(3.4, 0)), on = painter(kit);
    on('limeDark'); q.block(0, q.l, 97.6, 99.5, 0, .02); gateOn(kit, q, .7, 1.7, 98.35, 100.5, 'limeAsh', detail, .02); on('dark'); q.block(.75, 1.65, 100.62, 101.05, .01, .02); on('panelBrown'); q.block(1.9, 4.4, 100.75, 101.35, .01, .05); if (detail < 2) { on('timberDark'); for (let y = 100.85; y < 101.3; y += .14) q.block(1.9, 4.4, y, y + .03, .05, .08); }
    on('dark'); t.block(2, 2.6, 104.6, 105.3, .01, .03); on('limeAsh'); t.slab(-.15, t.l + .15, 104.1, 104.25, 0, .15);
    for (const [a, b, l, g] of [[[-1216, 817.3], [-1221.2, 820.3], 6.4, 97.6], [[-1210.3, 813.5], [-1215, 816.3], 6.6, 97.5], [[-1203, 810], [-1208, 812.8], 6.4, 97.3]] as [P, P, number, number][]) hut(kit, a, b, l, g, detail);
    beds(kit, detail);
  } };
}
/** Shed of dark boards under red tiles, its gable towards the street. */
const hut = (kit: MeshKit, a: P, b: P, deep: number, g: number, detail: number) => {
  const f = frame(a, b), w = Math.hypot(b[0] - a[0], b[1] - a[1]), q = face(kit, a, b), y = g + 2.55, top = y + .75; kit.material = 'sheetTar'; poly(kit, q, [[0, g - .6], [w, g - .6], [w, y], [w / 2, top], [0, y]], -deep, 0);
  deck(kit, f.plane(y, 1.5 / w, 0), box(f, -.3, w / 2, -.35, deep + .3), 'tile', 'timberDark', 'timberDark'); deck(kit, f.plane(y + 1.5, -1.5 / w, 0), box(f, w / 2, w + .3, -.35, deep + .3), 'tile', 'timberDark', 'timberDark');
  kit.material = 'timberDark'; if (detail < 2) { for (let v = g + .2; v < y; v += detail ? .7 : .35) q.block(.02, w - .02, v, v + .025, 0, .015); q.block(w / 2 - .5, w / 2 + .5, g, g + 2, .01, .04); }
};
/** Two low white walls with beds between them along the pavement at the bend, wooden stakes in the beds. */
const beds = (kit: MeshKit, detail: number) => {
  const run: Run = { kit, detail, back: [-1208, 818] }, c = 'white', low: P[] = [[-1214, 798.1], [-1217.6, 801.9], [-1222.4, 808.4], [-1227.6, 813.6]], up: P[] = [[-1209.4, 806.9], [-1214.6, 812], [-1220.4, 814.9], [-1225.6, 817.4]];
  for (let i = 0; i < 3; i++) { wall(run, low[i], low[i + 1], [96, 96.2], [96.95 + .12 * i, 97.07 + .12 * i], c, c); wall(run, up[i], up[i + 1], [96.4, 96.5], [97.5 + .14 * i, 97.64 + .14 * i], c, c); }
  if (detail < 2) for (let i = 0; i < 9; i++) { const t = i / 8 * 2.99, k = Math.floor(t), s = t - k, x = low[k][0] + (low[k + 1][0] - low[k][0]) * s + .8, z = low[k][1] + (low[k + 1][1] - low[k][1]) * s + .8, q = face(kit, [x - .06, z], [x + .06, z]); kit.material = 'timber'; q.slab(0, .12, 96.4, 97.75, -.06, .06); }
};
/** The yard of № 88: a yellow wall at the bend, a green railing over it. */
const yard88 = (kit: MeshKit, detail: number) => {
  const run: Run = { kit, detail, back: [-1246, 826] }, c = 'limeButter'; fenced(run, [-1249.6, 822.6], [-1251.3, 823.6], [97.6, 97.8], [99.75, 99.8], .75, c, c, 'ironGreen'); fenced(run, [-1251.3, 823.6], [-1252.8, 827.9], [97.8, 98.3], [99.8, 99.9], .75, c, c, 'ironGreen'); pier(run, [-1252.9, 828.2], 98.6, 100.5, c, .2); leaves(run, [-1252.95, 828.5], [-1253.15, 829.3], 99.1, 101, 99.9, 'ironGreen');
  if (detail < 2) { bush(kit, -1250, 825.2, 99, .8, 1.8); bush(kit, -1250.9, 827, 99, .7, 1.5); }
};

/** Ground at the corners of each house, as the scene draws it. */
const GROUND: Record<number, number[]> = {
  16299726: [92.7, 92.91, 92.52, 92.18],
  136237973: [92.52, 93.18, 92.91, 92.35],
  208666657: [104.72, 103.52, 103.66, 103.55, 103.43, 102.01, 102.47, 104.34, 103.76, 103.84, 104.51, 105.68],
  404280988: [93.85, 94.54, 94.21, 93.58],
  536843608: [99.65, 100.16, 101.73, 101.25],
  566829527: [88.69, 89.19, 88.49, 88.12],
  581336788: [96.95, 97.31, 96.4, 96.21],
  604223069: [98.83, 99.37, 99.31, 99.42, 99.74, 98.96],
  662495431: [87.88, 88.12, 88.49, 88.07],
  668418461: [98.5, 98.77, 98.3, 97.94],
  724640937: [94.55, 95.52, 95.3, 94.45],
  816840134: [90.79, 91.59, 91.64, 91.02],
  825389333: [99.26, 99.65, 101.14, 100.07],
  869582884: [103.1, 103.8, 102.04, 101.11],
  975723205: [91.84, 92.52, 92.3, 91.41, 91.65, 91.89],
  1040487599: [94.02, 94.65, 94.39, 94.53, 94.09, 93.07, 93.65, 93.82],
  1287589798: [92.43, 92.6, 92.08, 91.71],
  1454014079: [90.64, 90.76, 90.43, 90.14],
  1511976993: [95.59, 96.78, 96.87, 95.7],
  1519833038: [90.49, 91.07, 90.97, 91.27],
  1637935153: [89.5, 90.07, 90, 90.91, 90.99, 92.64, 92.14, 89.33],
  1662005550: [100.37, 101.15, 101.9, 101.05],
  1685043124: [101, 101.87, 101.92, 104.23, 104.04, 104.93, 104.67, 104.95, 104.8, 104.99, 104.74],
  2106032582: [100.23, 100.82, 99.18, 98.92],
};
export const groundOf = GROUND;

/** The walls are numbered anew: what the plot says of its old edges goes. */
export const augustoUpperPlot = (h: House): House => { const own = placed(h); return own === h ? h : { ...own, open: undefined }; };
function placed(h: House): House {
  const p = PLOTS[h.seed]; if (!p || !near(h.outline, ...p) || h.front) return h;
  if (BLOCK_PLOTS[h.seed]) return blockHouse(h);
  const g = (r: P[], y: number) => GROUND[h.seed] ?? r.map(() => y);
  if (G[h.seed]) { const s = G[h.seed](), r = s.ring, sets = s.sets ?? [s.roof], low = Math.min(...r.flatMap(([x, z]) => s.roof.map(t => t(x, z)))), high = Math.max(low, ...r.map(([x, z]) => Math.max(...sets.map(k => Math.min(...k.map(t => t(x, z))))))); return housed(h, r, s.floor, s.storeys ?? 1, g(r, s.floor), low, high + (s.roof.length > 1 || s.sets ? 1.4 : 0), sets, s.finish === 'tile' ? {} : { finish: s.finish }); }
  const r = R[h.seed];
  switch (h.seed) {
    case CUBE: return housed(h, r, 90.9, 2, g(r, 90.9), 97.3, 99.4, [S.cube]);
    case STEPS: return housed(h, r, 92.3, 2, g(r, 92.3), 98.55, 101.45, [S.steps], { caps: [stack(A.pair.at(-2.6, 6.5), 101.4, .3, .3), stack(A.pair.at(7.3, 5.6), 102.2, .35, .35), stack(A.pair.at(7.8, 9.9), 102.7, .3, .45)] });
    case TILES: return housed(h, r, 92.8, 2, g(r, 92.8), 99.9, 102.6, [S.tiles]);
    case BOUGAIN: return housed(h, r, 94.8, 2, g(r, 94.6), 101.2, 104, [[S.bougain[0], until(A.bougain, 102.3, 'v', 5, 1)], [S.bougain[1], S.bougain[2], until(A.bougain, 104, 'v', 5, -1)]]);
    case HIPPED: return housed(h, r, 96.4, 2, g(r, 96.4), 102.8, 105.5, [S.hipped.slice(0, 4), [S.hipped[0], S.hipped[2], S.hipped[4], S.hipped[5]]], { caps: [stack(A.hipped.at(6.6, 4.8), 106.15, .36, .3)] });
    case N88: return housed(h, r, 99.9, 1, g(r, 99.8), 102.85, 104.7, [[S.n88[0], S.n88[1], until(A.n88, 103.5, 'v', 7, 1)], [S.n88[2], until(A.n88, 103.1, 'v', 7, -1)]]);
    case N86: return housed(h, r, 99.9, 1, g(r, 100.5), 103.5, 104.2, [[S.n86]], { finish: 'limeSmoke' });
    case N82: return housed(h, r, 101.3, 1, g(r, 101.3), 106, 107.9, [S.n82], { caps: [stack(A.n82.at(7, .7), 110.2, .55, .22)] });
  }
  return h;
}

/** A deep opening in a wall, its back wall of a colour of its own; from afar both are drawn on the face. Gives how far in the back wall stands. */
const alcove = (kit: MeshKit, q: Wall, u0: number, u1: number, y0: number, y1: number, deep: number, colour: string, detail: number) => { kit.material = colour; if (detail) { q.block(u0, u1, y0, y1, .03, .05); return -.05; } q.slab(u0 + .005, u1 - .005, y0, y1, -deep - .04, .05 - deep); return deep - .05; };
const cave = (u0: number, u1: number, y0: number, y1: number, recess: number): Hole => ({ u: (u0 + u1) / 2, half: (u1 - u0) / 2, y0, y1, pane: 'dark', own: true, recess }) as Hole;
const leaf = (kit: MeshKit, q: Wall, u0: number, u1: number, y0: number, y1: number, colour: string, deep: number) => { kit.material = colour; q.block(u0, u1, y0, y1, .02 - deep, .06 - deep); };

/** New white house: a wide window in a niche, pale stone beside it, a cube for the third storey, a pergola and a pier of the chimney on the yard. Built after the laser: heights by the panoramas. */
function cube(h: House): Front {
  const r = h.outline!, C = A.cube, dark = { frame: 'slateDark', grid: [1, 1] as const };
  return made({ length: 9.9, floor: h.floor, tops: [94.1, 97.3], holes: [cave(.95, 6.66, 94.45, 97, 1.5), { ...shut(2, 6, 90.95, 93.15, .93), rollerFinish: 'slateDark', frame: 'slateDark' }],
    more: { ...bareOf(r), 1: [win(2.7, 3.3, 94.8, 96.55, dark), win(8.2, 8.75, 94.8, 96.6, dark), door(3.07, .28, 91.1, 93.07, 'slateDark'), win(4.9, 6.1, 91.1, 93.07, dark), win(8.2, 9.4, 91.1, 93.07, dark)], 2: rear(9.9, [92, 95.3], 3.2), 3: [win(4, 5, 95, 96.2, dark), win(9, 10.2, 95, 96.2, dark)] },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .02, frame: 'slateDark' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1222, 752] }, s = side(1), d = alcove(kit, f, .95, 6.66, 94.45, 97, 1.5, 'limeFaint', detail);
      light(kit, f, 1.5, 5.75, 94.75, 96.95, 0, detail, 'slateDark', d, 1); on('slateDark'); f.block(4.4, 4.55, 94.75, 96.95, .03 - d, .07 - d); on('limeAsh'); f.slab(1, 6.65, 94.28, 94.45, 0, .32);
      on('limeAsh'); f.block(6.66, 9.9, 90.4, 97.2, 0, .03); if (detail < 2) { on('limeGrey'); for (let y = 90.9; y < 97.1; y += .42) f.block(6.66, 9.9, y, y + .012, .03, .034); }
      gabled(kit, C, S.cube[0], S.cube[1], { u1: 9.9, deep: 16, ridge: 8.38, out: .8, rear: .3, lap: .1, end: 0 }, 'tile', 'slateDark', 'limeFaint'); deck(kit, S.cube[0], box(C, 9.9, 10.4, -.8, 1.35), 'tile', 'slateDark', 'limeFaint');
      // The cube on the southern half of the roof, flush with the wall of the yard
      const q = face(kit, C.at(5.9, 1.35), C.at(9.97, 1.35)), e = face(kit, C.at(9.97, 1.35), C.at(9.97, 10.1)); on('limeFaint'); q.slab(0, 4.07, 97, 100.2, -8.75, 0); on('limeSmoke'); q.slab(-.05, 4.12, 100.2, 100.26, -8.8, .05); on('limeFaint'); q.slab(0, 4.07, 96.9, 98.7, -13.6, -8.75);
      light(kit, q, .7, 1.25, 97.8, 98.5, 0, detail, 'slateDark', 0, 1); light(kit, e, 1.35, 1.95, 97.76, 99.29, 0, detail, 'slateDark', 0, 1); light(kit, e, 6.2, 7.4, 97.8, 99.3, 0, detail, 'slateDark', 0, 2);
      on('limeAsh'); s.slab(9.2, 10.8, 90.5, 100.9, 0, .35); on('slateDark'); s.slab(9.15, 10.85, 100.9, 101.35, -.3, .4); s.slab(2.4, 7.5, 93.3, 93.42, 0, 1);
      on('white'); for (const [a, b] of [[5.7, 5.9], [8, 8.2], [10.4, 10.6]]) { s.slab(a, b, 94.4, 94.62, 0, 3); s.slab(a, b, 91, 94.4, 2.8, 3); } s.slab(5.7, 10.6, 94.4, 94.62, 2.8, 3);
      // Walls of smooth cement: along the pavement up to the pier of the letter-boxes, between the two drives
      const c = 'limeGrey'; wall(run, [-1239.9, 746.2], [-1235.9, 753.6], [89.8, 90.4], [91.3, 91.75], c, c); pier(run, [-1235.4, 754.7], 90.4, 92.7, c, .35); if (detail < 2) { const q2 = face(kit, [-1235.9, 754.2], [-1235.4, 755.2]); on('slateDark'); q2.block(.25, .85, 92, 92.2, .2, .36); }
      wall(run, [-1234.6, 758.4], [-1225.2, 752.6], [90.6, 90.9], [92.2, 93], c, c);
    } });
}

/** House of raw brown render: two open porches under one roof, a stair on a single prop, a wall of rubble between them, two dormers. */
function steps(h: House): Front {
  const r = h.outline!, W = 'mosaicTaupe', bars = { frame: 'panelBrown', grid: [2, 2] as const, grille: 'grid' as const };
  return made({ length: 8.2, floor: h.floor, tops: [94.75, 98.4], holes: [cave(.35, 3, 95.02, 98.05, 1.4), cave(3.65, 7.95, 95.02, 98.05, 1.9), cave(.35, 3, 92.35, 94.6, 1.2), win(4.25, 4.95, 93.8, 94.6, bars), win(5.15, 5.85, 93.8, 94.6, bars), win(6.05, 6.75, 93.8, 94.6, bars)],
    more: { ...bareOf(r), 2: rear(11.3, [93.4, 96]), 3: [win(6.5, 7.2, 96.2, 96.9), win(10, 10.5, 96.2, 96.7)], 4: [win(.95, 2.48, 95.9, 97, { ...bars, grid: [3, 1] }), cave(.35, 2.65, 92.2, 94, .2)], 5: [win(.6, 1.35, 96, 97, bars)] },
    look: { wall: W, band: W, wide: .03, frame: 'panelBrown' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), P0 = A.pair, run: Run = { kit, detail, back: [-1216, 766] }, n = side(5), g = side(4);
      const a = alcove(kit, f, .35, 3, 95.02, 98.05, 1.4, W, detail), b = alcove(kit, f, 3.65, 7.95, 95.02, 98.05, 1.9, W, detail); on('azulejoLilac'); f.block(.35, 3, 95.02, 95.95, .005 - a, .03 - a); leaf(kit, f, 1.55, 2.42, 95.02, 97.1, 'panelBrown', a); light(kit, f, 4.5, 7.35, 95.1, 97.5, .97, detail, 'limeFaint', b); on('limeAsh'); f.block(5.9, 5.95, 95.1, 97.5, .08 - b, .11 - b);
      on('limeSmoke'); f.slab(-.02, 8.2, 94.78, 95.02, 0, .25); gateOn(kit, g, .35, 2.65, 92.2, 94, 'slateDark', detail, detail ? .02 : -.17);
      on('stoneSeMid'); f.slab(3.02, 3.62, 92, 98.3, 0, .22); n.block(1.85, n.l, 92, 98.3, 0, .06); on('dark'); n.block(2.45, 3.05, 95.3, 97, .05, .07); on('stoneSeMid'); if (detail < 2) { on('stoneDark'); for (let i = 0; i < 26; i++) { const u = 3.05 + (i * .37) % .45, y = 92.3 + i * .23; f.block(u, u + .2, y, y + .12, .22, .235); n.block(1.95 + (i * .71) % 1.6, 2.15 + (i * .71) % 1.6, y, y + .13, .06, .075); } }
      // Eleven steps sliding down to the right on one prop of concrete
      const q = face(kit, P0.at(1.6, -.25), P0.at(6.1, -2.7)); on('limeSmoke'); for (let i = 0; i < 11; i++) { const u = .2 + i * .43, y = 94.95 - i * .23; q.slab(u, u + .62, y - .09, y, -.85, .55); } on('limeDark'); poly(kit, q, [[0, 94.55], [0, 94.9], [4.9, 92.4], [4.9, 92.05]], -.35, .05); poly(kit, q, [[1.35, 92], [2.15, 92], [2.6, 93.5], [1.1, 94]], -.45, .15);
      // Two dormers in hipped hats of tiles
      for (const [u0, u1, w0, w1] of [[.65, 3.84, 1.25, 3.1], [4.4, 7.6, 5, 6.9]]) { on(W); f.slab(u0, u1, 98.6, 100.14, -4.6, -1.6); light(kit, f, w0, w1, 99.42, 99.96, 0, detail, 'panelBrown', 1.58, 2); on('limeAsh'); f.slab(u0 - .35, u1 + .35, 100.1, 100.2, -4.9, -1.25); on('tile'); hip(kit, f, u0 - .4, u1 + .4, 100.2, .85, -4.9, -1.2); }
      const tile = 'tile', edge = 'limeDark', un = W; deck(kit, S.steps[0], box(P0, -.45, 8.2, -.75, 0), tile, edge, un); deck(kit, S.steps[0], box(P0, -3.5, -.45, 3.3, 3.85), tile, edge, un); deck(kit, S.steps[0], box(P0, -.45, 0, 0, 3.85), tile, edge, un); deck(kit, S.steps[0], box(P0, -3.5, -3.1, 3.85, 8.4), tile, edge, un); deck(kit, S.steps[1], box(P0, -3.5, -3.1, 8.4, 16.3), tile, edge, un);
      on('limeAsh'); g.slab(.12, .22, 92, 98.9, .02, .12); f.slab(8, 8.1, 92.3, 98.2, .22, .32);
      // Cement wall of the garden, the two tracks of the drive
      const c = 'limeDark'; pier(run, P0.at(.3, -5.4), 91.6, 93.5, c, .16); wall(run, P0.at(.6, -5.4), P0.at(4.2, -5.2), [91.6, 91.9], [93.3, 93.35], c, c); wall(run, P0.at(4.2, -5.2), P0.at(9, -4.9), [91.9, 92.2], [93.6, 93.65], c, c); wall(run, P0.at(-7.2, -6.2), P0.at(-4.4, -5.9), [90.9, 91.2], [92.6, 92.7], c, c); wall(run, P0.at(.3, -5.3), P0.at(-.6, -.6), [91.8, 92], [92.7, 92.6], c, c);
      for (const u of [-3, -1.2]) bridge(run, P0.at(u - .6, -5.6), P0.at(u + .35, 3.7), .35, 91.72, 92.2, 'limeGrey');
      if (detail < 2) for (const [u, v, s, y] of [[.9, -1.6, .8, 2], [7.4, -2.6, .9, 2.4], [8.6, -3, .8, 1.9], [-4.6, .6, 1, 1.7], [-5.3, -1, .8, 1.4]] as const) bush(kit, ...P0.at(u, v), 92.1, s, y);
    } });
}

/** White house with two storeys of loggias on brown tiles, a porch of its own at the side on piers of grey blocks. */
function tiles(h: House): Front {
  const r = h.outline!, P0 = A.pair, L = 8.2;
  return made({ length: L, floor: h.floor, tops: [96.3, 99.85], holes: [shut(1.12, 2.4, 97.6, 98.8, .6), shut(1.12, 2.4, 94.8, 95.68, .95), cave(3.75, 7.98, 96.5, 99.3, 1.05), cave(3.75, 7.98, 93.5, 96.2, 1.05)],
    more: { ...bareOf(r), 1: [door(3.2, .46, 96.65, 98.7, 'panelBrown'), shut(9, 10.1, 98.2, 98.9, .3), shut(9, 10.1, 94.5, 95.7, .95)], 2: rear(L, [94.6, 97.8]) },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .05, frame: 'timber' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1212, 774] }, s = side(1);
      for (const [y0, y1, a, b, top, drop] of [[96.5, 99.3, 4.05, 5, 98.6, 0], [93.5, 96.2, 5.7, 6.5, 95.7, .95]]) { const d = alcove(kit, f, 3.75, 7.98, y0, y1, 1.05, 'limeTan', detail); if (detail < 2) { on('mosaicUmber'); for (let u = 3.9; u < 7.9; u += detail ? .8 : .4) for (let y = y0 + .1; y < y1 - .1; y += detail ? .8 : .4) if (!(u > a - .2 && u < b + .1 && y < top)) f.panel(u, u + .22, y, y + .22, .008 - d); } light(kit, f, a, b, y0 + .1, top, drop, detail, 'timber', d); }
      on('limeFaint'); f.slab(3.6, 8.2, 96.2, 96.5, -1.05, .5); on('ironGreen'); rails(f, 3.7, 8.15, 96.5, 97.45, .45, detail, .13);
      const block = (q: Wall, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => { on('limeDark'); q.slab(u0, u1, y0, y1, d0, d1); if (detail < 2) { on('limeGrey'); for (let y = y0 + .18; y < y1; y += .2) q.slab(u0 - .006, u1 + .006, y, y + .018, d0 - .006, d1 + .006); } }; block(f, 7.2, 7.55, 93, 99.6, .1, .45);
      on('tileGreen'); f.block(0, 3.75, 92.3, 93.9, 0, .03); s.block(0, s.l, 92.3, 93.9, 0, .03);
      // The side porch: a landing by the street, steps along the wall, a second landing by the door
      const p = face(kit, P0.at(16.4, -1.5), P0.at(16.4, 13)); block(p, 1.35, 1.95, 92.6, 99.5, 1.75, 2.1); block(p, 4.2, 4.6, 95, 99.2, 1.75, 2.1); on('limeFaint'); p.slab(-.1, 1.6, 95, 95.2, 0, 2.05); flight(p, 1.6, 3.1, 95.2, 96.55, .85, 2, 7); p.slab(1.6, 3.7, 96.4, 96.6, 0, .85); p.slab(3.1, 6, 96.35, 96.55, 0, 2.05); flight(p, 1.2, -.9, 93, 95, .9, 2, 9, 92.6); p.slab(-.2, 4.7, 99.2, 99.5, 0, 2.15);
      on('ironGreen'); rails(p, -.05, 1.3, 95.2, 96.15, 2, detail, .13); rails(p, 4.65, 6, 96.55, 97.5, 2, detail, .13); rails(p, 1.7, 3.1, 96.6, 97.5, .85, detail, .14); climbing(kit, p, 1.95, 3.2, 95.5, 96.55, 2, [.5, .95], detail, .2);
      gabled(kit, P0, S.tiles[0], S.tiles[1], { u0: 8.2, u1: 16.4, deep: 13, ridge: 5.3, out: 2, rear: .5, lap: 0, end: .4 }, 'tile', 'limeDark', 'limeFaint'); on('ironGreen'); f.slab(-.06, .04, 93, 99.6, .05, .15);
      // Green wall with a white coping and bars, a white pier and green gates, the drive to the garages
      const c = 'tileGreen', w = 'white'; for (const [a, b, y] of [[9.2, 12.4, 93.95], [12.4, 15.6, 94.15], [15.6, 18.3, 94.4]]) fenced(run, P0.at(a, -5), P0.at(b, -4.9), [92.3, 92.6], [y, y], .55, c, w, 'ironGreen'); pier(run, P0.at(18.6, -4.8), 92.9, 95, w, .24); leaves(run, P0.at(18.8, -4.6), P0.at(20.3, -2.4), 93.9, 95.1, 94, 'ironGreen'); fenced(run, P0.at(21.7, -4.3), P0.at(22.6, 10), [93, 92.8], [94.4, 94], .8, w, w, 'ironGreen');
      if (detail < 2) for (const [u, v, a, y] of [[10.4, -3.2, .7, 1.3], [12.2, -3.1, .9, 2.2], [14.2, -3, .8, 1.5], [17.4, -2.9, .7, 1.1], [17.2, 5.6, .6, 1.3], [17.1, 7, .5, 1]] as const) bush(kit, ...P0.at(u, v), 92.9, a, y);
    } });
}

/** Cream house with a gable of brown boards, a balcony as wide as the front under a dark beam, a porch of white brick, bougainvillea. */
function bougain(h: House): Front {
  const r = h.outline!, B = A.bougain, black = { frame: 'iron', grid: [2, 1] as const }, barred = { frame: 'iron', grid: [2, 1] as const, grille: 'grid' as const };
  return made({ length: 6.85, floor: h.floor, tops: [97.75, 101.15], holes: [cave(.3, 6.55, 97.9, 100.3, 1.3), win(1.2, 2.65, 96.1, 97.15, barred), win(4.2, 5.85, 96.1, 97.15, barred)],
    more: { ...bareOf(r), 2: [], 3: [shut(1.6, 2.8, 99, 100.2, .6), shut(5.6, 6.8, 99, 100.2, .6), shut(5.6, 6.8, 95.9, 97.1, .8)], 4: rear(10.3, [95.8, 99]), 5: [win(6.3, 6.9, 99.4, 100.7, black), win(2, 3.2, 99, 100.2), win(6.3, 6.9, 96.2, 97.4, barred), win(2, 3.2, 95.9, 97)], 6: [win(.93, 1.5, 99.7, 101, black)], 7: [door(3.6, .5, 95.65, 97.7, 'panelBrown')] },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .03, frame: 'iron' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1204, 786] }, d = alcove(kit, f, .3, 6.55, 97.9, 100.3, 1.3, 'limeCream', detail), m = side(6);
      for (const [a, b] of [[1.66, 3], [4.28, 5.93]]) light(kit, f, a, b, 97.95, 100.1, 0, detail, 'iron', d); on('panelBrown'); f.slab(0, 6.85, 100.3, 100.62, 0, .08); on('limeFaint'); f.slab(.1, 7.5, 97.68, 97.9, 0, .65); on('iron'); rails(f, .15, 7.45, 97.9, 98.82, .6, detail, .12); { const e = face(kit, f.point(7.42, .02), f.point(7.42, .6)); rails(e, 0, e.l, 97.9, 98.82, 0, detail, .16); }
      // White brick beside the porch; the gable of the back half with a white verge
      const slit = [win(.93, 1.5, 99.7, 101)], way = [win(3.1, 4.1, 94, 97.7)]; coat(kit, m, 'limeAsh', 0, m.l, 94.6, 101.6, slit, .03); coat(kit, side(7), 'limeAsh', 0, side(7).l, 94.6, 98.2, way, .02); if (detail < 2) for (let y = 95; y < 101.5; y += .24) coat(kit, m, 'limeGrey', 0, m.l, y, y + .014, slit, .036);
      const q = face(kit, B.at(-1.8, 5), B.at(8.5, 5)); on('panelBrown'); poly(kit, q, [[1.8, 102.3], [8.65, 102.3], [5.3, 103.9]], .01, .05);
      deck(kit, S.bougain[1], box(B, -2.4, 3.51, 4.3, 5), 'tile', 'white', 'limeFaint', .3); deck(kit, S.bougain[2], box(B, 3.51, 9.1, 4.3, 5), 'tile', 'white', 'limeFaint', .3); deck(kit, S.bougain[1], box(B, -2.4, -1.8, 5, 14.5), 'tile', 'white', 'limeFaint'); deck(kit, S.bougain[2], box(B, 8.5, 9.1, 5, 14.5), 'tile', 'white', 'limeFaint'); deck(kit, S.bougain[0], box(B, -.5, 7.6, -1.1, 0), 'tile', 'limeCream', 'limeCream'); deck(kit, S.bougain[0], box(B, -.5, 0, 0, 4.3), 'tile', 'white', 'limeFaint'); deck(kit, S.bougain[0], box(B, 6.85, 7.6, 0, 4.3), 'tile', 'limeCream', 'limeCream');
      const c0 = face(kit, B.at(6.7, 2.48), B.at(7.4, 2.48)); on('white'); c0.slab(0, .7, 94.6, 103.2, -.35, .35); on('slateDark'); c0.slab(-.06, .76, 103.2, 103.3, -.41, .41); c0.slab(.1, .6, 103.45, 103.55, -.25, .25); c0.slab(.2, .5, 103.3, 103.45, -.15, .15);
      // Porch under its own tiles on a pier of white brick
      deck(kit, B.plane(98.95, .2, 0), box(B, -3.5, -.02, .3, 5), 'tile', 'white', 'limeFaint'); const p = face(kit, B.at(-3.3, .4), B.at(0, .4)); on('limeAsh'); p.slab(1.15, 1.6, 95, 98.5, -.45, 0); on('limeSmoke'); p.slab(0, 3.3, 95.3, 95.6, -4.6, 0); for (let i = 0; i < 3; i++) p.slab(1.7, 3.2, 95 - .15 * i, 95.3 - .15 * i, 0, .32 * (i + 1)); on('iron'); rails(p, .05, 1.1, 95.6, 96.5, -.1, detail, .13); on('limeFaint'); const e = face(kit, B.at(-3.3, 5), B.at(-3.3, .4)); e.slab(0, e.l, 94.4, 96, -.2, 0); e.slab(0, .3, 96, 98.2, -.2, 0);
      // Terracotta walls stepping up the street, black lattice, the hedge behind
      const t = 'limeTerra', stops: [P, number][] = [[[-1218.7, 783.4], 95.3], [[-1218.2, 785.8], 95.7], [[-1217.9, 786.9], 95.7]]; for (const [a, y] of stops) pier(run, a, 93.6, y, t, .22); crossed(kit, [-1218.65, 783.65], [-1218.25, 785.55], 94.15, 95.25, detail); crossed(kit, [-1218.15, 786.05], [-1217.95, 786.65], 94.25, 95.4, detail, 1);
      const line: [P, number, number][] = [[[-1217.8, 787.1], 94, 95.35], [[-1216.3, 790.1], 94.2, 95.6], [[-1214.7, 791.3], 94.4, 95.9], [[-1213, 792.6], 94.6, 96.1]]; for (let i = 0; i < 3; i++) { const [a, fa, ta] = line[i], [b, fb] = line[i + 1]; wall(run, a, b, [fa, fb], [ta, ta], t, t); const k = face(kit, a, b); on('iron'); if (detail < 2) trellis(kit, k, .05, k.l - .05, ta + .1, ta + .5, detail); pier(run, b, fb, ta + .45, t, .2); on('hedge'); k.slab(0, k.l, 94.4, ta + 1.25 + .1 * (i % 2), -1.15, -.25); }
      crossed(kit, [-1212.8, 792.9], [-1212.1, 794.3], 95.2, 96.3, detail); wall(run, [-1212, 794.6], B.at(9.8, 3), [95, 95], [96.6, 96.4], t, t);
      if (detail < 2) { for (const [u, v, a, y, s] of [[.4, -.9, .7, 4.6, 94.9], [1.3, -.95, .8, 1.5, 98.1], [.2, -.9, .6, 1.4, 98], [2.2, -1.6, .5, 1, 94.9], [4, -1.9, .5, .9, 94.9]] as const) bush(kit, ...B.at(u, v), s, a, y); for (const [u0, o0, y0, a, high] of [[.4, .9, 98.1, .68, 1.35], [1.3, .95, 98.85, .78, .73], [.2, .9, 98.7, .58, .68]]) for (let i = 0, n = detail ? 14 : 58; i < n; i++) { on(i % 3 ? 'limeCrimson' : 'limeScarlet'); const t = 1 - 2 * (i + .5) / n, e = Math.sqrt(1 - t * t), w = i * 2.39996, u = u0 + a * e * Math.cos(w), o = o0 + a * e * Math.sin(w), y = y0 + high * t, k = (detail ? .15 : .075) + .03 * (i % 3); poly(kit, f, [[u - k, y], [u - k * .2, y - k * .8], [u + k, y - k * .2], [u + k * .3, y + k * .8]], o - k * .6, o + k * .6); } }
      bridge(run, [-1217.9, 786.5], B.at(-.9, -.9), .6, 94.3, 94.75, 'limeGrey');
    } });
}

/** Flat iron crossed into rhombs within a frame, as on the gates and the street wall of 2867 (panorama 3QvfjwaU3rhpWGh7MhFU_A, headings 90 and 128). */
const trellis = (kit: MeshKit, q: Wall, a: number, b: number, y0: number, y1: number, detail: number) => {
  for (const y of [y0, y1 - .04]) q.slab(a, b, y, y + .04, -.02, .02); for (const u of [a, b - .04]) q.slab(u, u + .04, y0, y1, -.02, .02);
  const h = y1 - y0, step = detail ? .56 : .28, t = .013; if (detail > 1) return;
  for (const s of [1, -1]) for (let c = a - h; c < b + h; c += step) {
    // (the bar leans by 45 degrees: where it enters and leaves the frame)
    const at = (y: number) => s > 0 ? c + y : c + h - y, lo = Math.max(0, s > 0 ? a - c : c + h - b), hi = Math.min(h, s > 0 ? b - c : c + h - a);
    if (hi - lo > .05) poly(kit, q, [[at(lo) - t, y0 + lo], [at(lo) + t, y0 + lo], [at(hi) + t, y0 + hi], [at(hi) - t, y0 + hi]], -.008, .008);
  }
};
const crossed = (kit: MeshKit, a: P, b: P, y0: number, y1: number, detail: number, leaves = 2) => { const q = face(kit, a, b); kit.material = 'iron'; for (let i = 0; i < leaves; i++) trellis(kit, q, q.l * i / leaves + .01, q.l * (i + 1) / leaves - .01, y0, y1, detail); };

/** White house under a hipped roof: three windows and a balcony to the street, a stair up its northern side, a pergola with vines. */
function hipped(h: House): Front {
  const r = h.outline!, H = A.hipped, c = 'limeFaint', rollers = { frame: 'timber' };
  const pane = (a: number, b: number, y0: number, y1: number, drop: number) => ({ ...shut(a, b, y0, y1, drop), ...rollers, rollerFinish: 'limeCream' });
  return made({ length: 8.85, floor: h.floor, tops: [99.05, 102.75], holes: [pane(1, 1.82, 100.25, 101.45, .8), pane(3.85, 4.65, 99.3, 101.45, .55), pane(6.64, 7.45, 100.25, 101.45, 1), pane(1, 1.82, 97.25, 98.46, 1), pane(3.85, 4.65, 97.25, 98.46, 1), pane(6.64, 7.45, 97.25, 98.46, 1)],
    more: { ...bareOf(r), 1: [win(2, 3, 100.2, 101.4), win(7.5, 8.6, 100.2, 101.4), win(2, 3, 97.2, 98.4), win(7.5, 8.6, 97.2, 98.4)], 2: rear(8.85, [97.3, 100.2]), 3: [door(8, .45, 99.65, 101.8, 'panelBrown'), win(4, 4.9, 100.9, 101.9), win(.4, 1.6, 100.7, 102.1), win(4, 4.9, 97.4, 98.4), door(8.6, .42, 96.5, 98.5, 'panelBrown')] },
    look: { wall: c, band: c, wide: .05, frame: 'timber' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1197, 803] }, n = side(3), e = (at: Plane, l: [number, number][]) => deck(kit, at, ring(H, l), 'tile', 'ironGreen', c), o = .5, u1 = 8.85, v1 = 12.7;
      e(S.hipped[0], [[-o, -o], [u1 + o, -o], [u1, 0], [0, 0]]); e(S.hipped[1], [[0, v1], [u1, v1], [u1 + o, v1 + o], [-o, v1 + o]]); e(S.hipped[2], [[-o, -o], [0, 0], [0, v1], [-o, v1 + o]]); e(S.hipped[0], [[u1, 0], [u1 + o, -o], [u1 + o, -.1], [u1, 1.16]]); e(S.hipped[5], [[u1, 1.16], [u1 + o, -.1], [u1 + o, 7.4], [u1, 7.4]]); e(S.hipped[3], [[u1, 7.4], [u1 + o, 7.4], [u1 + o, v1 + o], [u1, v1]]);
      perch(kit, f, 2.9, 6.3, 99.28, 99.98, .85, c, .48, 'limeDark', detail, .13); on('limeSteel'); f.block(0, 8.85, 95.9, 97.1, 0, .03); coat(kit, n, 'limeSteel', 0, n.l, 95.7, 96.9, [win(8.18, 9.02, 95, 98.5)], .03); on('ironGreen'); for (const q of [f, n]) q.slab(.06, .17, 96, 102.6, .03, .14); f.slab(8.68, 8.79, 96, 102.6, .03, .14);
      // Outer stair, its landing with an awning, a white tray of a balcony beyond
      on(c); flight(n, 11.4, 7.7, 96.8, 99.6, .03, 1.15, 15); poly(kit, n, [[11.7, 96], [11.7, 97.7], [7.7, 100.5], [5.6, 100.5], [5.6, 99.3], [7.5, 99.3], [11, 96]], 1.1, 1.22); n.slab(5.6, 7.7, 99.4, 99.62, .03, 1.15); on('ironGreen'); climbing(kit, n, 11.6, 7.7, 97.7, 100.5, 1.16, [.35], detail, .3); on('limeGrey'); n.slab(5.5, 9, 102.15, 102.25, 0, 1.2); perch(kit, n, -1.2, 2, 99.5, 100.3, 1.1, c, .3, 'limeDark', detail);
      on('limeFaint'); const b = face(kit, H.at(5.6, 12.75), H.at(9.7, 12.75)); b.slab(0, 4.1, 96, 102.3, -1.7, 0); on('limeAsh'); b.slab(-.1, 4.2, 102.3, 102.4, -1.8, 0);
      // Pergola, the white piers of the gate, grey wall with green bars
      const g = face(kit, H.at(-5.2, -3.2), H.at(-.4, -1.4)); on('timber'); for (const u of [.2, 2.4, 4.6]) for (const d of [-2.6, 0]) g.slab(u, u + .14, 95.5, 98.3, d - .07, d + .07); for (const d of [-2.6, 0]) g.slab(0, 4.9, 98.3, 98.42, d - .06, d + .06); on('hedge'); g.slab(-.2, 5.1, 98.42, 98.62, -3, .4); if (detail < 2) for (let i = 0; i < 12; i++) { const u = -.35 + (i * .47) % 4.7, o = -3.2 + (i * 1.31) % 2.9; g.slab(u, u + 1.05, 98.2 + .07 * (i % 3), 98.7 + .09 * (i % 4), o, o + .95); }
      pier(run, [-1211.7, 794.9], 95, 96.9, 'white', .22); pier(run, [-1211.8, 796.8], 95.2, 97, 'white', .22); leaves(run, [-1211.7, 795.15], [-1211.8, 796.55], 95.6, 96.75, 95.65, 'ironGreen'); fenced(run, [-1211.8, 797], [-1208.2, 803.9], [95.2, 95.8], [96.75, 97], .6, 'limeSmoke', 'limeSmoke', 'ironGreen'); wall(run, [-1211.5, 794.8], H.at(-5.4, .6), [94.9, 94.9], [96.5, 96.3], 'limeTerra', 'limeTerra');
    } });
}

/** № 88: one storey in yellow, a plinth of split stone, green shutters in frames of stone. */
function n88(h: House): Front {
  const stone = 'limeGrey', jal = (a: number, b: number): Hole => ({ ...win(a, b, 101.1, 102.43), pane: 'plain', frame: 'ironGreen', rollerDrop: 1, rollerFinish: 'ironGreen', rollerSlit: 'tileGreen' }) as Hole;
  return made({ length: 7.05, floor: h.floor, tops: [102.85], holes: [jal(1.37, 2.27), door(3.53, .33, 100.3, 102.1, 'white'), jal(4.71, 5.71)], more: { ...bareOf(h.outline!), 2: rear(7.05, [101]) },
    look: { wall: 'limeButter', band: stone, wide: .13, frame: 'ironGreen' },
    draw: ({ kit, f, detail }) => {
      const on = painter(kit), N = A.n88; light(kit, f, 3.2, 3.86, 102.1, 102.46, .5, detail, 'ironGreen', -.01, 1); on('white'); f.block(3.24, 3.82, 100.32, 102.08, -.05, 0); if (!detail) { on('limeAsh'); for (const [a, b] of [[3.32, 3.5], [3.56, 3.74]]) { f.block(a, b, 100.5, 101, 0, .012); f.block(a, b, 101.15, 101.95, 0, .012); } } on(stone); f.block(3.06, 4, 102.46, 102.6, 0, .05); f.slab(3.06, 4, 99.6, 100.3, 0, .06);
      on('limeTan'); for (const [a, b, y0, y1] of [[0, 3.06, 100.7, 100.72], [4, 7.05, 100.8, 100.92]]) { poly(kit, f, [[a, 99], [b, 99], [b, y1], [a, y0]], 0, .05); if (detail < 2) { for (let y = 99.55, i = 0; y < 100.6; y += .17, i++) for (let u = a + .05 + (i % 2) * .2; u < b - .35; u += .42) { on(i * 3 % 4 ? 'limeCream' : 'limeSand'); f.block(u, u + .36, y, y + .13, .05, .065); } on('limeTan'); } }
      on('white'); f.slab(0, 7.05, 102.72, 102.86, 0, .16); deck(kit, S.n88[0], box(N, -.7, 6.6, -1.15, -.8), 'tile', 'ironGreen', 'white'); const q = face(kit, N.at(-.45, 11.4), N.at(-.45, -.8)); on('limeSand'); q.block(q.l - .3, q.l, 99, 102.8, 0, .04); gable(kit, 'limeButter');
    } });
}
/** Gable of № 88 towards its yard. */
const gable = (kit: MeshKit, colour: string) => { kit.material = colour; deck(kit, S.n88[0], box(A.n88, -.65, -.45, -.8, 3.46), 'tile', 'white', 'white'); deck(kit, S.n88[1], box(A.n88, -.65, -.45, 3.46, 7), 'tile', 'white', 'white'); };

/** № 86: a whitewashed store with folding green doors under corrugated sheet, three small windows on the lane. */
function n86(h: House): Front {
  return made({ length: 6.9, floor: h.floor, tops: [103.45], holes: [cave(2.78, 5.35, 100.05, 103.3, .35)], more: { ...bareOf(h.outline!), 1: [[2.6, 3.15], [5.1, 5.55], [6.95, 7.35]].map(([a, b]) => win(a, b, 102.5, 103.1, { frame: 'limeDark', grid: [2, 1] })) },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .02, frame: 'limeDark' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), N = A.n86, d = detail ? .03 : -.3, n = 8; for (let i = 0; i < n; i++) { const a = 2.78 + 2.57 * i / n, b = a + 2.57 / n; on(i % 2 ? 'ironGreen' : 'tileGreen'); f.block(a, b, 99.5, 103.3, d, d + (i % 2 ? .07 : .12)); }
      on('limeFaint'); f.slab(0, 6.9, 103.4, 104, -.25, 0); on('limeGrey'); f.slab(-.05, 6.95, 104, 104.24, -.35, .12); deck(kit, S.n86, box(N, 6.9, 7.35, -.9, 12.2), 'limeSmoke', 'panelBrown', 'panelBrown'); const s = side(1); on('panelBrown'); s.slab(-.2, 13, 103.28, 103.42, .3, .46); on('limeAsh'); f.block(0, 2.7, 99, 100.8, 0, .015); f.block(5.45, 6.9, 99, 100.9, 0, .015);
    } });
}

/** № 82: one high storey in cream over a plinth of stone, and a terrace on a beam over the drive to the yard. */
function n82(h: House): Front {
  const stone = 'limeGrey', N = A.n82, at = [1.87, 3.85, 5.87];
  return made({ length: 8.15, floor: h.floor, tops: [105.95], holes: at.map((u, i) => shut(u - .38, u + .38, 103.08, 104.12, [1, 1, .45][i])), more: { ...bareOf(h.outline!), 1: [door(5.6, .45, 101.4, 103.5, 'white')] },
    look: { wall: 'limeCream', band: stone, wide: .2, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), n = side(3); on(stone); f.block(0, 8.15, 99.9, 102.25, 0, .035); for (const u of at) f.slab(u - .66, u + .66, 102.82, 102.9, 0, .1); void n;
      gabled(kit, N, S.n82[0], S.n82[1], { u0: -.15, u1: 8, deep: 7, ridge: 3.64, out: 1.3, rear: .4, lap: .12, end: .12 }, 'tile', 'limeFaint', 'limeFaint');
      const q = face(kit, N.at(8, -.8), N.at(10.5, -.8)); on('limeCream'); q.slab(0, 2.5, 104.5, 106.05, -6.5, 0); q.slab(2.3, 2.5, 100.8, 104.5, -6.5, 0); on('limeTan'); q.slab(0, 2.5, 106.05, 106.15, -6.55, .06); on('white'); rails(q, .05, 2.45, 106.15, 107.05, -.05, detail, .13); if (!detail) { on('hedge'); q.slab(.05, 2.45, 106.2, 106.9, -.14, -.1); on('iron'); for (const u of [.2, .95, 1.7]) { on('iron'); q.slab(u, u + .6, 106.3, 106.5, -.02, .16); on('hedge'); q.slab(u + .03, u + .57, 106.5, 106.72, 0, .14); } }
      on('white'); rails(q, .05, 2.28, 101.45, 104.1, -4, detail, .13); q.slab(.05, 2.28, 102.3, 102.38, -4.03, -3.97); on('limeSmoke'); q.slab(.9, 1.3, 104.25, 104.5, -.6, -.3);
    } });
}

const make: Record<number, (h: House) => Front> = { [CUBE]: cube, [STEPS]: steps, [TILES]: tiles, [BOUGAIN]: bougain, [HIPPED]: hipped, [N88]: n88, [N86]: n86, [N82]: n82, ...blockFronts };
export function augustoUpper(h: House, look: Look): Look {
  const shed = G[h.seed]; if (!(make[h.seed] || shed) || h.front || !h.lidar?.compound) return look;
  const s = shed?.(), r = s?.ring ?? R[h.seed]; if (r && !starts(h.outline, r[0], r.length)) return look;
  return settled(h, look, s ? shedFront(h, s) : make[h.seed](h), s?.over);
}
