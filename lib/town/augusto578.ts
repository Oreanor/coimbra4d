import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { door, fenced, leaves, made, wall, type Run } from './melo616.ts';
import { coat, gateOn, rear, win } from './nicolau594.ts';
import { poly, rails } from './bandeira540.ts';
import { bush } from './guarda571.ts';
import { deck, type Plane } from './augusto581.ts';
import { bareOf, blind, painter, perch, settled, shedFront, type Shed } from './augusto558.ts';
import { box, face, flat, frame, gabled, housed, light, ring, stack, until, type Wall } from './augustoKit.ts';
import { pier } from './augusto554Blocks.ts';
import { BIG_GROUND, BIG_PLOTS, bigFronts, bigHouse, cave, alcove, PLACED } from './augusto578Blocks.ts';

// Rua Augusto Matos, 2026, third part (ticket 578): from № 74 down to the river end, both sides, with the yards behind. The block in tiles, № 64 and № 63 are in augusto578Blocks.ts.
// Panoramas of June and September 2026, laser of 2024, orthophoto of 2025: sites/coimbra-timeline/dossiers/today/rua-augusto-matos/README.md
// Heights are over the sea; `u` runs along the front with the street on its left, `v` in from the street. Walls no street sees carry plain assumed windows or none.
const WHITE = 1201908106, N74 = 1697837283, PEELED = 1658658516, BLUE = 31852204, YELLOW = 140744108, RED_FOOT = 1857246025, N9 = 1013884909, LONG = 1790190812;
const PLOTS: Record<number, readonly [number, number, number]> = {
  1108523191: [-1252.6, 860.8, 4], [N74]: [-1265.8, 859, 4], [PEELED]: [-1260.8, 864.9, 4], 1668347117: [-1291.4, 849.9, 6], 238891977: [-1289.6, 869.5, 3], [WHITE]: [-1269, 873.6, 8], 172455292: [-1254, 886.8, 6], [YELLOW]: [-1334.7, 905, 4], 724432818: [-1328.8, 925.6, 4], 1915662013: [-1342.9, 938.8, 4], [BLUE]: [-1345.7, 907.8, 4],
  701105929: [-1359.3, 887.3, 4], 1592281618: [-1355.2, 903.7, 4], [LONG]: [-1348.4, 959.3, 6], 1739363531: [-1349.3, 917.4, 4], 1078675600: [-1367.1, 874.5, 4], 149090393: [-1364.4, 888.6, 4], 2064311438: [-1347.9, 931, 4], [RED_FOOT]: [-1362.5, 912.8, 4], 2022751464: [-1362.1, 928.3, 4], [N9]: [-1372.6, 908.7, 4], 949053868: [-1359.3, 962.5, 6], 1300160405: [-1360.7, 944.3, 6], 588820784: [-1366.2, 935.1, 4],
  ...BIG_PLOTS };
export const augusto578Seeds = Object.keys(PLOTS).map(Number);
const near = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && Math.hypot(r[0][0] - x, r[0][1] - z) < 1;
const starts = (r: P[] | undefined, p: P, n: number) => r?.length === n && r[0][0] === p[0] && r[0][1] === p[1];

const A = { white: frame([-1269.3, 874.1], [-1273.3, 883.4]), n74: frame([-1264.6, 855.6], [-1267.9, 863]), peeled: frame([-1267.72, 862.95], [-1269.95, 868.5]), blue: frame([-1346.5, 907.6], [-1351.5, 909.3]), yellow: frame([-1336.5, 904.1], [-1341.3, 905.7]), red: frame([-1363.4, 912.9], [-1369.9, 915]), n9: frame([-1373.3, 909], [-1366.6, 907.1]), long: frame([-1336.6, 954.4], [-1345.6, 938.6]) };
const R: Record<number, P[]> = {
  [WHITE]: ring(A.white, [[0, 0], [3.87, 0], [3.87, .9], [10.1, .9], [10.1, 2.3], [11.1, 2.3], [11.1, 12.7], [0, 11.5]]),
  [N74]: box(A.n74, 0, 8, 0, 8.9), [PEELED]: box(A.peeled, -.05, 6, 0, 7.2),
  [BLUE]: [[-1346.5, 907.6], [-1351.5, 909.3], [-1348.1, 922.6], [-1343.1, 920.8]],
  [YELLOW]: box(A.yellow, 0, 5.06, 0, 7.3), [RED_FOOT]: [[-1363.4, 912.9], [-1369.9, 915], [-1367.7, 923.6], [-1360.8, 921.7]], [N9]: [[-1373.3, 909], [-1366.6, 907.1], [-1368.4, 900], [-1374.8, 902]],
  [LONG]: ring(A.long, [[0, 0], [18.18, 0], [18.5, 9], [6, 9], [6, 13], [2.2, 13], [2.2, 9], [0, 9]]),
};
const S = {
  white: [A.white.plane(110.1, 0, .185), A.white.plane(114.98, 0, -.34)], peeled: [A.peeled.plane(106.3, 0, .577), A.peeled.plane(108.71, 0, -.35)], blue: [A.blue.plane(101.6, 0, .517), A.blue.plane(106, 0, -.255)],
  red: [A.red.plane(102.55, 0, .4), A.red.plane(106.6, 0, -.53)], n9: [A.n9.plane(102.1, 0, .415), A.n9.plane(106.05, 0, -.55)], strip: A.long.plane(106.3, 0, .31), top: A.long.plane(109.35, 0, -.12),
};

// ---- yards: seen from the air and over the walls ----
type Yard = Shed & { storeys?: number };
const G: Record<number, () => Yard> = {
  // A paved terrace on the air photo; no house over it in the laser either
  1108523191: () => ({ ring: [[-1252.6, 860.8], [-1254.4, 865.8], [-1249.4, 867.6], [-1247.6, 862.6]], floor: 103.5, roof: [flat(105.35)], finish: 'gravel', wall: 'limeSand', rail: [0, 1] }),
  238891977: () => ({ ring: [[-1286.2, 861.9], [-1291.2, 862.2], [-1290.5, 869.5], [-1289.2, 869.5], [-1287.9, 867.4], [-1285.5, 866.9]], floor: 100.3, roof: [flat(102.3)], finish: 'gravel', wall: 'limeCream', rail: [0, 1] }),
  172455292: () => ({ ring: [[-1248.5, 888.2], [-1254, 886.8], [-1255.4, 891.8], [-1249.4, 891.4]], floor: 106.4, roof: [(x: number) => 108.7 + .06 * (x + 1252)], over: .2, finish: 'limeSmoke', wall: 'limeGrey' }),
  1668347117: () => { const r: P[] = [[-1285.4, 851], [-1291.8, 849.9], [-1293.1, 858.6], [-1286.8, 859.3]]; return { ring: r, floor: 98.2, roof: [(_x: number, z: number) => 103.6 + .46 * (z - 854.2), (_x: number, z: number) => 103.6 - .4 * (z - 854.2)], over: .3, finish: 'tile', wall: 'limeCream', windows: [[0, 1.4, 2.5, 99.6, 100.7], [0, 4, 5.1, 99.6, 100.7], [3, 2, 3.1, 100.3, 101.3], [3, 5.2, 6.3, 100.3, 101.3]], draw: kit => { const q = face(kit, [-1294.3, 860.2], [-1292.9, 860.2]); kit.material = 'limeCream'; q.slab(0, 1.4, 96.8, 103.1, -3, 0); kit.material = 'limeAsh'; q.slab(-.05, 1.45, 103.1, 103.2, -3.05, .05); } }; },
  724432818: () => { const f = frame([-1329, 926.3], [-1337.9, 928.7]), p = [f.plane(101.85, 0, .566), f.plane(106.15, 0, -.566)]; return { ring: box(f, 0, 9.2, 0, 7.6), floor: 99, roof: p, over: .3, finish: 'tile', wall: 'limeCream', windows: [[0, 2, 3.1, 99.9, 101], [0, 5.8, 6.9, 99.9, 101]], draw: kit => { const q = face(kit, [-1330, 932.7], [-1329.3, 932.7]), on = painter(kit); on('limeCream'); q.slab(0, .7, 101.6, 103.75, -.6, 0); on('limeDark'); q.slab(-.06, .76, 103.75, 103.9, -.66, .06); on('limeCream'); q.slab(-.03, .73, 103.55, 103.62, -.63, .03); } }; },
  1915662013: () => ({ ring: [[-1337, 932.5], [-1344.6, 934], [-1343.5, 938.5], [-1336.7, 938]], floor: 99.6, roof: [(_x: number, z: number) => 101.6 + .2 * (z - 933)], over: .25, finish: 'tile', wall: 'limeCream', windows: [[0, 3, 4, 100.2, 101.1]] }),
  1739363531: () => ({ ring: [[-1349.8, 917.5], [-1357.5, 919.6], [-1355.2, 927.4], [-1347.9, 925]], floor: 97.8, roof: [(x: number) => 100.7 - .05 * (x + 1352)], over: .15, finish: 'limeSmoke', wall: 'limeAsh', windows: [[0, 2, 3, 98.7, 99.6], [0, 5, 6, 98.7, 99.6]] }),
  // Its blind white wall is the background of the ruins
  1078675600: () => ({ ring: [[-1361.6, 873.1], [-1367.1, 874.5], [-1365.7, 880.9], [-1360.3, 879.6]], floor: 97.4, roof: [(_x: number, z: number) => 102.2 + .1 * (z - 874)], over: .05, finish: 'limeSmoke', wall: 'limeFaint' }),
  // Old sheds behind the concrete wall: rows of dark tiles falling to the south
  149090393: () => old([[-1366.5, 881.4], [-1371.2, 882.7], [-1369.4, 890], [-1364.9, 888.8]], 97.4, (_x, z) => 100.7 - .2 * (z - 881.5)),
  701105929: () => old([[-1361.9, 880.7], [-1366, 881.5], [-1364.5, 888.5], [-1360.4, 887.5]], 96.9, (_x, z) => 100.5 - .16 * (z - 880.7)),
  1592281618: () => ({ ring: [[-1357.9, 897], [-1361.2, 898.2], [-1359.8, 904.3], [-1356.2, 903.3]], floor: 97.3, roof: [flat(98.1)], finish: 'gravel', wall: 'limeDark', draw: (kit, detail) => ruins(kit, detail) }),
  2064311438: () => { const f = frame([-1347.9, 931], [-1359.8, 933.8]); return { ring: box(f, 0, 12.1, 0, 6.5), floor: 98.7, roof: [f.plane(101.6, 0, .59), f.plane(105.44, 0, -.59), f.plane(101.6, .59, 0)], over: .35, finish: 'tile', wall: 'limeCream', windows: [[0, 2, 3.1, 99.6, 100.7], [0, 5.5, 6.6, 99.6, 100.7], [0, 9, 10.1, 99.6, 100.7]] }; },
  2022751464: () => ({ ring: [[-1363.4, 923.4], [-1367.1, 924.4], [-1366.2, 929.2], [-1362.1, 928.3]], floor: 98.5, roof: [flat(101.3)], over: .15, finish: 'limeSmoke', wall: 'limeGrey' }),
  949053868: () => ({ ring: [[-1351.5, 956.3], [-1359.3, 958.9], [-1361.2, 953.8], [-1363.4, 954.3], [-1359.3, 962.5], [-1349.7, 959.7]], floor: 100.7, roof: [flat(102.7)], over: .1, finish: 'slate', wall: 'limeGrey' }),
  1300160405: () => ({ ring: [[-1358.4, 940.5], [-1363.2, 941.5], [-1362.8, 942.4], [-1361.3, 942.3], [-1360.7, 944.3], [-1357.5, 943.4]], floor: 99.9, roof: [flat(104.1)], over: .1, finish: 'gravel', wall: 'limeSmoke' }),
  588820784: () => { const f = frame([-1359.9, 933.9], [-1366.2, 935.1]); return { ring: box(f, 0, 6.4, 0, 6.4), floor: 99.5, roof: [f.plane(104.5, 0, .6), f.plane(108.34, 0, -.6)], over: .3, finish: 'tile', wall: 'limeFaint', storeys: 2, windows: [[0, 1, 2.1, 102.4, 103.5], [0, 4.2, 5.3, 102.4, 103.5], [2, 1, 2.1, 102.4, 103.5], [2, 4.2, 5.3, 102.4, 103.5]] }; },
};
const old = (r: P[], floor: number, roof: Plane): Yard => ({ ring: r, floor, roof: [roof], over: .1, finish: 'tile', wall: 'limeAsh', draw: kit => deck(kit, (x, z) => roof(x, z) + .07, r, 'tileOld', 'tileOld', 'limeAsh') });
/** What is left of the houses at the corner: bare concrete walls without a roof, a few beams, brick behind, a red gate. */
const ruins = (kit: MeshKit, detail: number) => {
  const c = 'stoneDark', run: Run = { kit, detail, back: [-1368, 895] }, on = painter(kit);
  wall(run, [-1364.7, 905.35], [-1358, 904.85], [96.8, 96.6], [99.2, 99.8], c, 'limeSmoke'); wall(run, [-1358, 904.85], [-1355.7, 903.6], [96.6, 96.5], [99.8, 99.75], c, 'limeSmoke'); wall(run, [-1355.9, 902.7], [-1358.3, 894], [96.5, 95.7], [99.6, 99.7], c, 'limeSmoke'); wall(run, [-1358.3, 894], [-1361.9, 880.3], [95.7, 95.2], [99.75, 99.9], c, 'limeSmoke');
  on(c); for (const [a, b, y] of [[[-1361.4, 898], [-1359.9, 904.6], 99.5], [[-1357.7, 896.7], [-1361.4, 898], 99.5]] as [P, P, number][]) { const q = face(kit, a, b); q.slab(0, q.l, 97, y, -.1, .1); }
  on('timberDark'); if (detail < 2) for (let i = 0; i < 6; i++) { const t = .1 + i * .16, q = face(kit, [-1357.7 + 1.7 * t, 897 + 6.3 * t], [-1361.2 + 1.5 * t, 898.2 + 6.3 * t]); q.slab(0, q.l, 99.4, 99.54, -.06, .06); }
  for (const [a, b, y] of [[[-1364.6, 898.4], [-1367.9, 897.2], 99.9], [[-1362.3, 892.3], [-1367.6, 893.6], 99.5]] as [P, P, number][]) { const q = face(kit, a, b); on('brick'); q.slab(0, q.l, 97, y, -.1, .1); q.slab(0, q.l * .45, y, y + .45, -.1, .1); }
  const g = face(kit, [-1366.5, 906.9], [-1364.9, 905.5]); on('doorRed'); g.slab(.05, g.l, 97.3, 99, -.03, .03); on('brickRed'); if (detail < 2) for (let u = .2; u < g.l; u += .25) g.slab(u, u + .04, 97.5, 98.9, .03, .05);
  if (detail < 2) for (const [x, z, a, y] of [[-1367.6, 898.8, 1.1, 2.3], [-1364.4, 894.8, 1.2, 2.2], [-1370.2, 894.4, 1.4, 3.1], [-1363, 901.8, .9, 1.5]] as const) bush(kit, x, z, 97.3, a, y);
};

/** Ground at the corners of each house, as the scene draws it. */
const GROUND: Record<number, number[]> = {
  31852204: [97.34, 97.3, 97.95, 97.92],
  140744108: [97.61, 97.38, 97.42, 97.83],
  149090393: [97.39, 98.1, 97.75, 97.17],
  172455292: [106.86, 106.38, 106.25, 106.77],
  238891977: [100.64, 99.44, 101.01, 101.33, 101.3, 101.79],
  588820784: [99.05, 99.39, 99.92, 99.55],
  701105929: [96.93, 97.33, 97.12, 96.63],
  724432818: [99.48, 98.75, 99.88, 100.59],
  949053868: [100.57, 101.12, 100.87, 101.07, 101.44, 101.12],
  1013884909: [98.49, 97.79, 97.79, 98.64],
  1078675600: [97.5, 97.92, 97.34, 96.84],
  1108523191: [103.26, 104.01, 105.11, 104.47],
  1201908106: [103.33, 103.59, 103.65, 104.02, 104.06, 104.05, 105.34, 104.88],
  1300160405: [99.56, 99.85, 99.93, 99.85, 100.03, 99.8],
  1592281618: [97.36, 97.53, 97.57, 97.42],
  1658658516: [102.37, 103.05, 103.53, 103.03],
  1668347117: [98.46, 96.57, 98.2, 99.98],
  1697837283: [101.58, 102.38, 103.4, 102.39],
  1739363531: [97.62, 97.87, 98.27, 98.12],
  1790190812: [101.36, 99.5, 99.54, 100.6, 100.54, 101.06, 100.98, 101.3],
  1857246025: [97.73, 98.22, 98.49, 98.11],
  1915662013: [99.32, 98.98, 99.6, 100.04],
  2022751464: [98.31, 98.51, 98.84, 98.6],
  2064311438: [98.61, 99.02, 99.52, 99.3],
};
export const groundOf = { ...GROUND, ...BIG_GROUND };

/** The walls are numbered anew: what the plot says of its old edges goes. */
export const augustoLowerPlot = (h: House): House => { const own = placed(h); return own === h ? h : { ...own, open: undefined }; };
function placed(h: House): House {
  const p = PLOTS[h.seed]; if (!p || !near(h.outline, ...p) || h.front) return h;
  if (BIG_PLOTS[h.seed]) return bigHouse(h);
  const g = (r: P[], y: number) => GROUND[h.seed] ?? r.map(() => y);
  if (G[h.seed]) { const s = G[h.seed](), r = s.ring, ys = r.map(([x, z]) => Math.min(...s.roof.map(t => t(x, z)))), low = Math.min(...ys), high = Math.max(...ys); return housed(h, r, s.floor, s.storeys ?? 1, g(r, s.floor), low, high + (s.roof.length > 1 ? 2 : 0), [s.roof], s.finish === 'tile' ? {} : { finish: s.finish }); }
  const r = R[h.seed];
  switch (h.seed) {
    case WHITE: return housed(h, r, 104.3, 2, g(r, 104), 110.05, 112.6, [[S.white[0], until(A.white, 111.3, 'v', 6.9, 1)], [S.white[1], until(A.white, 112.6, 'v', 6.9, -1)]], { caps: [stack([-1263.3, 886.7], 112.9, .4, .3)] });
    case N74: return housed(h, r, 102.2, 1, g(r, 102.3), 105.1, 105.9, [[A.n74.plane(105.1, .1, 0)]], { finish: 'gravel' });
    case PEELED: return housed(h, r, 103.3, 1, g(r, 103.2), 106.2, 107.8, [S.peeled]);
    case BLUE: return housed(h, r, 97.7, 1, g(r, 97.5), 101.55, 104.55, [S.blue], { caps: [stack(A.blue.at(4.1, 4.4), 104.9, .17, .17)] });
    case YELLOW: return housed(h, r, 97.6, 1, g(r, 97.6), 100.1, 100.2, [[flat(100.1)]], { finish: 'gravel' });
    case RED_FOOT: return housed(h, r, 98.5, 1, g(r, 98), 101.5, 104.3, [S.red]);
    case N9: return housed(h, r, 98.25, 1, g(r, 98), 102.05, 103.8, [S.n9]);
    case LONG: return housed(h, r, 103.5, 1, g(r, 101), 105.85, 109.1, [[S.strip, until(A.long, 107.3, 'v', 3, 1)], [S.top, until(A.long, 109, 'v', 3, -1), until(A.long, 108.3, 'v', 9, 1)], [flat(105.85), until(A.long, 105.85, 'v', 9, -1)]], { finish: 'limeSmoke' });
  }
  return h;
}

/** Tiles of a small blue figure on white, laid between the openings. */
const figured = (kit: MeshKit, q: Wall, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], pitch: number, detail: number) => {
  if (detail > 1) return; const step = detail ? pitch * 1.7 : pitch, a = step * .27, b = step * .11; kit.material = 'azulejoLilac';
  for (let y = y0 + step / 2, i = 0; y < y1 - a; y += step / 2, i++) for (let u = u0 + step / 2 + (i % 2) * step / 2; u < u1 - a; u += step) { if (holes.some(o => u + a > o.u - o.half - .15 && u - a < o.u + o.half + .15 && y + a > o.y0 - .1 && y - a < o.y1 + .16)) continue; q.panel(u - a, u + a, y - b, y + b, .006); q.panel(u - b, u + b, y - a, y + a, .008); }
};

/** White villa over its garden wall: southern half set back behind a balcony of black bars, dark eaves, rollers, a white chimney. */
function white(h: House): Front {
  const r = h.outline!, c = 'limeFaint', dark = { frame: 'iron', grid: [2, 1] as const };
  const back = [blind(1.05, 2.15, 107.7, 109.55, .35), blind(3.5, 4.55, 107.7, 109.55, .2), blind(1.05, 2.15, 105.2, 106.8, .5), door(4, .45, 104.5, 106.75, 'white')];
  return made({ length: 3.87, floor: h.floor, tops: [107.5, 110.05], holes: [blind(1.02, 2.22, 108.6, 109.75, .6), blind(1.02, 2.22, 105.3, 106.8, .8)], more: { ...bareOf(r), 2: back, 5: [cave(.7, 2.1, 107.7, 109.6, 1), win(5.3, 8.4, 108.12, 109.25, { ...dark, grid: [3, 1] }), win(5.3, 6.5, 105.8, 106.9)], 6: rear(11.1, [108.3]), 7: [win(5, 5.8, 109.3, 109.95), win(8.4, 9.4, 105.6, 106.7)] },
    look: { wall: c, band: c, wide: .04, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), W = A.white, run: Run = { kit, detail, back: [-1262, 884] }, q = side(2), s = side(5), e = 'slateDark';
      perch(kit, q, -.2, 5.1, 107.7, 107.72, 1.15, c, .95, 'iron', detail, .12); on('limeDark'); q.slab(2.75, 2.95, 109.1, 109.4, 0, .15);
      const d = alcove(kit, s, .7, 2.1, 107.7, 109.6, 1, 'limeCream', detail); on('timberDark'); s.block(1.2, 1.95, 107.75, 109.5, .01 - d, .05 - d); on('iron'); rails(s, .72, 2.08, 107.7, 108.65, -.05, detail, .12);
      // Dark eaves of half a metre, the same tiles as the roof
      deck(kit, S.white[0], box(W, -.5, 10.6, -.5, 0), 'tile', e, 'white'); deck(kit, S.white[0], box(W, 3.87, 10.6, 0, .9), 'tile', e, 'white'); deck(kit, S.white[0], box(W, -.5, 0, 0, 6.9), 'tile', e, 'white'); deck(kit, S.white[1], box(W, -.5, 0, 6.9, 12), 'tile', e, 'white'); deck(kit, S.white[0], box(W, 11.1, 11.6, 1.8, 6.9), 'tile', e, 'white'); deck(kit, S.white[1], box(W, 11.1, 11.6, 6.9, 12.9), 'tile', e, 'white');
      { on(c); const t = face(kit, W.at(0, 6.9), W.at(11.1, 6.9)); t.slab(0, t.l, 111, 112.55, -.05, .02); } on('limeDark'); const k = face(kit, [-1263.75, 886.7], [-1262.85, 886.7]); k.slab(0, .9, 112.9, 113, -.35, .35);
      // White wall with dark pales, a black gate for cars, a garden door under a hood of tiles
      const w = 'limeFaint', line: [P, number, number][] = [[[-1271, 874.4], 102.6, 104.5], [[-1271.4, 877.5], 102.8, 104.6], [[-1272.2, 880.9], 103, 104.7], [[-1273, 884.6], 103.3, 104.9]];
      pier(run, [-1268.5, 870.7], 102.4, 105.4, w, .22); leaves(run, [-1268.75, 871.1], [-1270.8, 873.9], 102.8, 105.55, 104.35, 'iron'); { const t = face(kit, [-1268.6, 871.3], [-1270.6, 874.1]); on('slateDark'); t.slab(0, t.l, 104.3, 105.85, -.03, 0); } pier(run, [-1271, 874.3], 102.5, 105.4, w, .22); for (const i of [0, 2]) { const [a, fa, ta] = line[i], [b, fb, tb] = line[i + 1], t = face(kit, a, b); wall(run, a, b, [fa, fb], [ta, tb], w, w); on('slateDark'); if (detail < 2) for (let u = .06; u < t.l - .05; u += detail ? .22 : .13) { const y = ta + (tb - ta) * u / t.l; t.slab(u, u + .09, y + .1, y + 1.6, -.02, .02); } else poly(kit, t, [[0, ta], [t.l, tb], [t.l, tb + 1.55], [0, ta + 1.55]], -.02, .02); }
      for (const p of [line[1][0], line[2][0]]) pier(run, p, 102.7, 106.5, w, .2); leaves(run, [-1271.45, 877.7], [-1272.15, 880.7], 103.3, 105.4, 105.3, 'iron'); { const t = face(kit, [-1271.3, 877.1], [-1272.3, 881.3]); on(w); t.slab(0, t.l, 106.4, 106.55, -.3, .3); on('tile'); poly(kit, t, [[-.1, 106.55], [t.l + .1, 106.55], [t.l - .1, 106.85], [.1, 106.85]], -.4, .4); } pier(run, [-1273.05, 884.8], 103.3, 105.9, w, .22);
      on('limeGrey'); const st = face(kit, [-1273, 886], [-1268.4, 887.2]); for (let i = 0; i < 11; i++) st.slab(.4 * i, 4.6, 103.4, 103.9 + .18 * i, -1, 0);
      // Garden on the level of the car park: a wall under sharp dark pales, high over the lane, a second garden door with a hood
      const g: P[] = [[-1272.5, 886.9], [-1276.6, 889.9], [-1274.6, 893.4], [-1261.9, 894.3]], low = [103, 103.2, 104.4, 104.9]; for (let i = 0; i < 3; i++) { const own = { ...run, back: [-1270, 890] as P }, { q } = wall(own, g[i], g[i + 1], [low[i], low[i + 1]], [105.95, 105.95], i ? 'limeGrey' : 'limeDark', i ? 'limeGrey' : 'limeDark'); on('slateDark'); q.slab(0, q.l, 106, 107.05, -.02, .02); if (detail < 2) for (let u = .05; u < q.l - .05; u += detail ? .3 : .16) q.slab(u, u + .11, 106, 107.18, .02, .04); }
      deck(kit, flat(105.5), [g[0], g[1], g[2], g[3], [-1261.8, 889.6], [-1271.5, 885.6]], 'lawn', 'limeDark', 'limeDark', .1); pier(run, [-1261.6, 894.35], 104.9, 107.6, w, .2); pier(run, [-1259.7, 894.45], 105, 107.6, w, .2); leaves(run, [-1261.4, 894.35], [-1259.9, 894.45], 105.2, 107.1, 107, 'iron'); { const t = face(kit, [-1262.2, 894.3], [-1259.1, 894.5]); on(w); t.slab(0, t.l, 107.55, 107.7, -.35, .35); on('tile'); poly(kit, t, [[-.1, 107.7], [t.l + .1, 107.7], [t.l - .1, 108.05], [.1, 108.05]], -.45, .45); }
      if (detail < 2) for (const [x, z, a, y] of [[-1270.4, 876.4, .7, 1.7], [-1271.8, 883.4, .6, 1.4], [-1267.6, 872.8, .9, 2.2]] as const) bush(kit, x, z, 103.6, a, y); if (detail < 2) for (const [x, z, y] of [[-1272.8, 891, 2.3], [-1269.6, 892.4, 2.1], [-1266.2, 892.6, 2.4], [-1263.4, 892.3, 2.7]] as const) bush(kit, x, z, 105.4, .9, y);
    } });
}

/** № 74: one low storey in white under a flat rim; the window and the door with stone about them. */
function n74(h: House): Front {
  const holes = [door(2, .6, 102.25, 104.25, 'white'), { ...blind(5.33, 6.53, 103.15, 104.47, 1), rollerFinish: 'limeAsh' }];
  return made({ length: 8, floor: h.floor, tops: [105.05], holes, more: { ...bareOf(h.outline!), 1: [], 3: [win(3.4, 4.5, 103.3, 104.4)] }, look: { wall: 'limeOld', band: 'limeOld', wide: .04, frame: 'white' },
    draw: ({ kit, f, side }) => {
      const on = painter(kit); for (let e = 0; e < 4; e++) { const q = e ? side(e) : f, y = (u: number) => { const p = q.point(u); return A.n74.plane(105.1, .1, 0)(p[0], p[1]); }; on('limeOld'); poly(kit, q, [[0, y(0) - .02], [q.l, y(q.l) - .02], [q.l, y(q.l) + .2], [0, y(0) + .2]], -.18, .03); }
      on('limeGrey'); f.slab(5.2, 6.66, 103.02, 103.13, 0, .12); on('limeTan'); f.block(2.72, 3.5, 102, 103.5, 0, .05); on('limeGrey'); for (const a of [3.62, 3.98, 4.34, 4.7]) f.block(a, a + .31, 103, 103.5, .01, .04);
    } });
}

/** Old house with its plaster coming off, its gable on the yard; the eastern half of the roof has fallen in. */
function peeled(h: House): Front {
  const tatty = { frame: 'timber', grid: [2, 2] as const }, south = [win(.2, .9, 104.4, 105.5, tatty), win(2.4, 3.4, 104.4, 105.5, tatty), { ...win(2.55, 3.05, 106.55, 107.05), pane: 'dark' } as Hole, door(5.5, .55, 103.5, 105.5, 'timber')];
  return made({ length: 6.05, floor: h.floor, tops: [106.15], holes: [win(1.15, 2.15, 104.5, 105.6, tatty)], more: { ...bareOf(h.outline!), 1: south.filter((_, i) => i !== 2) }, look: { wall: 'limeSand', band: 'limeTan', wide: .1, frame: 'timber' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), g = side(1), Q = A.peeled; if (detail < 2) { for (const [a, b, c, d] of [[3.6, 4.7, 103.3, 104.6], [.1, 2.3, 105.7, 106.1], [6.2, 7.1, 104, 105.9], [1.1, 2.2, 103.2, 104.2]]) coat(kit, g, 'limeRose', a, b, c, d, south, .008); coat(kit, f, 'limeRose', 2.6, 4.9, 103.4, 104.8, [], .008); }
      on('dark'); g.block(2.55, 3.05, 106.6, 107.1, .005, .02); on('limeGrey'); f.slab(0, 6.05, 106.05, 106.2, 0, .16); for (const [i, a, b] of [[0, -.25, 2.6], [1, 2.6, 7.25]] as const) deck(kit, (x, z) => S.peeled[i](x, z) + .02, box(Q, 0, 6.15, a, b), 'tileOld', 'tileOld', 'limeGrey');
      // Beyond the ridge: a hole with ivy in it
      on('timberDark'); deck(kit, (x, z) => S.peeled[1](x, z) + .05, box(Q, .8, 4.4, 4.2, 7), 'timberDark', 'tileOld', 'tileOld'); if (detail < 2) for (const [u, v] of [[1.6, 5.2], [3.2, 5.9], [2.6, 6.6]]) { const p = Q.at(u, v); bush(kit, p[0], p[1], 106, 1, 1.2); }
      const run: Run = { kit, detail, back: [-1262, 866] }, c = face(kit, [-1271, 866.4], [-1270.2, 869.4]); on('limeSteel'); c.slab(0, c.l, 102.6, 104.4, -.03, .03); if (detail < 2) { on('limeSmoke'); for (let u = .1; u < c.l; u += .2) c.slab(u, u + .07, 102.6, 104.4, .03, .05); } wall(run, [-1269.9, 869.6], [-1268.4, 870.3], [102.6, 102.6], [104, 103.7], 'brick', 'brick');
    } });
}

/** Cottage in tiles of a large blue figure, a foot of river pebbles, grey louvred shutters thrown open. */
function blue(h: House): Front {
  const dark = { frame: 'slateDark', grid: [1, 1] as const }, holes = [win(.95, 1.4, 98.75, 99.8, dark), win(2.88, 3.8, 98.75, 99.8, dark)], east = [win(2.4, 3.45, 101.45, 102.5, dark), win(5.76, 7.89, 101.5, 102.5, { ...dark, grid: [2, 1] })];
  return made({ length: 5.28, floor: h.floor, tops: [101.5], holes, more: { ...bareOf(h.outline!), 2: rear(5.3, [99.2]) }, look: { wall: 'azulejoWhite', band: 'slateDark', wide: .05, frame: 'slateDark' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), Q = A.blue, run: Run = { kit, detail, back: [-1347, 916] }, w = 'limeFaint', e = side(3), plane = (v: number) => Math.min(101.6 + .517 * v, 106 - .255 * v); figured(kit, f, 0, 5.28, 98.25, 101.5, holes.map((o, i) => ({ ...o, half: i ? 1 : .62, u: i ? 3.52 : 1.2 })), .29, detail);
      for (const [a, b] of [[.58, .95], [1.4, 1.83], [2.5, 2.88], [3.8, 4.52]]) { on('slateDark'); f.block(a, b, 98.7, 99.85, .02, .07); if (!detail) { on('slate'); for (let y = 98.8; y < 99.75; y += .09) f.block(a + .05, b - .05, y, y + .03, .07, .085); } } on('slateDark'); f.slab(.9, 1.45, 98.68, 98.75, 0, .1); f.slab(2.83, 3.85, 98.68, 98.75, 0, .1);
      on('limeTan'); f.block(0, 5.28, 96.8, 98.2, 0, .03); if (!detail) for (let y = 97.25, i = 0; y < 98.15; y += .12, i++) for (let u = .03 + (i % 2) * .08; u < 5.2; u += .17) { on(['limeSand', 'limeSmoke', 'limeGrey', 'rubbleWarm'][(i * 5 + Math.round(u * 7)) % 4]); f.block(u, u + .13, y, y + .09, .03, .055); }
      // Grey gable with two windows under the verge
      on('limeSteel'); poly(kit, e, [[0, 97], [e.l, 97], [e.l, 101.5], [e.l - 5.7, 104.45], [0, plane(13.5) - .1]], 0, .02); for (const o of east) light(kit, e, o.u - o.half, o.u + o.half, o.y0, o.y1, 0, detail, 'slateDark', -.02, o.half > .8 ? 2 : 1);
      gabled(kit, Q, S.blue[0], S.blue[1], { u0: 0, u1: 5.28, deep: 13.7, ridge: 5.7, out: .25, rear: .2, lap: 0, end: 0 }, 'tile', 'iron', 'white'); on('iron'); f.slab(-.05, 5.33, 101.4, 101.55, .2, .34); f.slab(5.1, 5.2, 98, 101.5, .03, .13); { const k = face(kit, Q.at(4.35, 4.4), Q.at(3.85, 4.4)); k.slab(0, .5, 104.95, 105.1, -.25, .25); }
      // Towards the river a wall of white blocks, a green gate, a post
      wall(run, [-1351.7, 909.3], [-1354.5, 910.2], [97, 97], [99.7, 99.7], w, w); on('limeGrey'); if (!detail) { const q = face(kit, [-1351.7, 909.15], [-1354.5, 910.05]); for (const y of [98.3, 98.75, 99.2]) q.block(0, q.l, y, y + .015, .0, .02); } pier(run, [-1354.7, 910.3], 97, 99.95, w, .18); leaves(run, [-1354.9, 910.35], [-1356.9, 910.95], 97.6, 99.7, 99, 'ironGreen'); pier(run, [-1357.1, 911], 97, 99.9, w, .18); wall(run, [-1357.3, 911.1], [-1363, 912.9], [97.2, 97.4], [99, 99.3], w, w);
      // Towards the town: dark gates between short walls in the same tiles
      wall(run, [-1346.4, 907.65], [-1345.35, 907.35], [97, 97], [100.05, 100.05], 'azulejoWhite', w); { const q = face(kit, [-1345.35, 907.2], [-1346.4, 907.5]); figured(kit, q, 0, q.l, 97.5, 100, [], .29, detail); on('limeGrey'); q.slab(.25, .7, 98.8, 99.5, 0, .05); const g = face(kit, [-1343.95, 906.85], [-1345.35, 907.35]); on('slateDark'); g.slab(0, g.l, 97.4, 100.05, -.04, .04); on('limeSteel'); g.slab(.12, .17, 98, 99.6, .05, .09); }
      if (detail < 2) for (const [x, z, a, y] of [[-1353, 912.3, 1, 2.7], [-1355.4, 913, 1.1, 3], [-1354.2, 915.4, 1.2, 2.6], [-1353.2, 914.2, .8, 5.2], [-1344.3, 909.6, .8, 2.6]] as const) bush(kit, x, z, 97.8, a, y);
    } });
}

/** Ochre shed with its render coming off, grey-blue sheet gates under a pale slab. */
function yellow(h: House): Front {
  return made({ length: 5.06, floor: h.floor, tops: [100], holes: [win(.9, 1.5, 99.15, 99.75, { frame: 'limeAsh', grid: [1, 1] })], more: bareOf(h.outline!), look: { wall: 'panelGold', band: 'panelGold', wide: .03, frame: 'limeAsh' },
    draw: ({ kit, f, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1337, 909] }; on('panelGold'); f.slab(0, 5.06, 99.9, 101.2, -.2, 0); on('limeGrey'); f.slab(-.04, 5.1, 101.2, 101.3, -.25, .06); f.slab(2.15, 4.8, 99.65, 99.85, 0, .3); gateOn(kit, f, 2.3, 4.65, 97.4, 99.6, 'ironPale', 2, .01); on('limeSmoke'); f.block(3.46, 3.49, 97.4, 99.6, .04, .06); if (detail < 2) { for (let y = 97.9; y < 99.5; y += .55) f.block(2.3, 4.65, y, y + .04, .04, .055); on('limeTan'); for (const [a, b, c, d] of [[.1, 1, 97.7, 98.6], [1.55, 2.2, 98.9, 99.7], [3, 4.3, 100.2, 100.8], [.2, .8, 100.3, 101]]) f.block(a, b, c, d, 0, .008); }
      wall(run, [-1336.3, 904.05], [-1332.2, 905.6], [97.3, 98], [100, 101.1], 'limeTan', 'limeGrey'); { const q = face(kit, [-1333.5, 904.95], [-1334.5, 904.55]); on('timberDark'); q.slab(0, q.l, 97.6, 99.7, -.15, .16); } wall(run, [-1341.4, 905.75], [-1343.95, 906.8], [97, 97], [100.15, 100.1], 'panelGold', 'limeSmoke'); { const q = face(kit, [-1342.8, 906.2], [-1343.65, 906.55]); on('slateDark'); q.slab(0, q.l, 97.3, 99.85, .05, .16); }
    } });
}

/** White cottage on a foot of dull red, a window in its gable. */
function redFoot(h: House): Front {
  const stone = 'limeSand', holes = [{ ...blind(1.68, 2.53, 99.47, 100.95, .92) }, door(3.92, .43, 98.5, 100.94, 'panelBrown'), blind(5.36, 6.53, 99.5, 100.97, .88)];
  return made({ length: 6.83, floor: h.floor, tops: [102.4], holes, more: { ...bareOf(h.outline!), 2: rear(7.1, [99.6]), 3: [] }, look: { wall: 'limeFaint', band: stone, wide: .13, frame: 'timber' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), e = side(3), w = side(1); coat(kit, f, 'clay', 0, 6.83, 97, 99.05, holes.map((o, i) => i === 1 ? { ...o, y0: 97 } : o), .02); on('clay'); e.block(0, e.l, 97, 99, 0, .02); w.block(0, w.l, 97, 99, 0, .02);
      light(kit, e, 4.6, 5.5, 102.7, 103.6, 0, detail, 'timber', -.01, 1); on('white'); f.slab(0, 6.83, 102.35, 102.5, 0, .14); gabled(kit, A.red, S.red[0], S.red[1], { u0: 0, u1: 6.83, deep: 9.2, ridge: 4.35, out: .28, rear: .25, lap: .06, end: .06 }, 'tile', 'tile', 'white'); on('limeDove'); f.slab(6.6, 6.7, 98, 102.4, .02, .12); on('limeGrey'); f.slab(3.4, 4.44, 98.2, 98.48, 0, .25);
    } });
}

/** № 9: a cottage in small blue tiles on a red foot; the door stands open in a shallow niche under a holy picture. */
function n9(h: House): Front {
  const stone = 'limeSand', wood = { frame: 'timberDark', grid: [2, 4] as const }, holes = [win(.64, 1.66, 99.7, 101.3, { ...wood, frame: 'limeFaint' }), cave(3, 3.98, 98.3, 101.15, 1), win(4.95, 5.84, 99.7, 101.05, { frame: 'limeFaint', grid: [2, 4] })];
  return made({ length: 6.96, floor: h.floor, tops: [102], holes, more: { ...bareOf(h.outline!), 2: rear(6.7, [99.8]), 1: [] }, look: { wall: 'azulejoWhite', band: stone, wide: .14, frame: 'timberDark' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), e = side(1); alcove(kit, f, 3, 3.98, 98.3, 101.15, 1, 'limeTan', detail); on('timberDark'); if (!detail) f.slab(3.9, 3.96, 98.35, 101.1, -.9, -.05); figured(kit, f, 0, 6.96, 99.35, 101.9, [...holes, { u: 3.3, half: .17, y0: 101.45, y1: 101.95 } as Hole], .24, detail); coat(kit, f, 'brickRed', 0, 6.96, 97, 99.3, holes, .02);
      on(stone); f.block(2.84, 3, 98.3, 101.3, 0, .05); f.block(3.98, 4.14, 98.3, 101.3, 0, .05); f.block(3, 3.98, 101.15, 101.3, 0, .05); on('limeTan'); f.block(3.16, 3.45, 101.43, 101.93, .0, .03); on('azulejoLilac'); f.block(3.21, 3.4, 101.49, 101.87, .03, .035); on('limeTan'); f.block(3.27, 3.34, 101.53, 101.8, .035, .04);
      light(kit, e, 4.06, 4.87, 102, 102.85, 0, detail, 'limeAsh', -.01, 1); on('white'); f.slab(0, 6.96, 101.9, 102.05, 0, .25); gabled(kit, A.n9, S.n9[0], S.n9[1], { u0: 0, u1: 6.96, deep: 7.2, ridge: 4.1, out: .4, rear: .25, lap: .06, end: .1 }, 'tile', 'tile', 'white'); on('limeLemon'); f.slab(6.8, 6.9, 98.2, 101.9, .03, .13);
      on('brickRed'); e.block(0, e.l, 97, 99.3, 0, .02); figured(kit, e, 0, e.l, 99.4, 101.9, [], .24, detail);
    } });
}

/** Long cream building on the car park: a strip of tiles over the ground floor, a row of wide windows over it under a flat roof. */
function long(h: House): Front {
  const c = 'limeCream', holes = [win(.23, 1.23, 104.2, 105.6, { frame: 'white', grid: [3, 3], grille: 'bars' }), blind(2.73, 4.02, 104.15, 105.15, .5), door(11.9, .6, 103.6, 105.25, 'timberDark'), door(14.23, .45, 103.6, 105.25, 'limeAsh'), blind(15.78, 17.21, 104.15, 105.25, .4)];
  return made({ length: 18.18, floor: h.floor, tops: [105.85], holes, more: bareOf(h.outline!), look: { wall: c, band: c, wide: .05, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      const on = painter(kit), Q = A.long, q = face(kit, Q.at(0, 3), Q.at(18.3, 3)); on(c); q.slab(0, 18.3, 106.5, 109, -.1, .03); const rest = face(kit, Q.at(0, 9), Q.at(0, 3)); rest.slab(0, 6, 105.6, 108.2, -.1, .01); for (const [a, b] of [[3.46, 5.04], [7.45, 9], [11.38, 13.06], [15.22, 16.99]]) light(kit, q, a, b, 107.7, 108.45, .5, detail, 'white', -.03); on('limeGrey'); q.slab(-.15, 18.45, 108.95, 109.15, -.3, .3);
      deck(kit, S.strip, box(Q, -.3, 18.4, -.5, 2.97), 'tile', 'limeAsh', 'white', .2); on('limeDove'); f.slab(-.3, 18.4, 105.98, 106.1, .5, .6); on('iron'); { const m = face(kit, Q.at(13, 5), Q.at(13.08, 5)); m.slab(0, .08, 108.8, 111.5, -.04, .04); if (detail < 2) m.slab(-.25, .33, 111.2, 111.3, -.06, .06); }
      deck(kit, flat(103.35), ring(Q, [[1, -2.6], [17, -1.2], [17.5, 0], [.5, 0]]), 'lawn', 'hedge', 'hedge', 2.2);
      if (detail < 2) for (const [x, z, a, y] of [[-1338.9, 946.4, 1.3, 2.4], [-1336.9, 949.6, 1, 1.7], [-1341, 942.6, 1, 1.6], [-1334.6, 955.4, 2.2, 4.6], [-1332.6, 958, 2.2, 5]] as const) bush(kit, x, z, 102, a, y);
    } });
}

const make: Record<number, (h: House) => Front> = { [WHITE]: white, [N74]: n74, [PEELED]: peeled, [BLUE]: blue, [YELLOW]: yellow, [RED_FOOT]: redFoot, [N9]: n9, [LONG]: long, ...bigFronts };
export function augustoLower(h: House, look: Look): Look {
  const shed = G[h.seed]; if (!(make[h.seed] || shed) || h.front || !h.lidar?.compound) return look;
  const s = shed?.(), r = s?.ring ?? R[h.seed] ?? PLACED[h.seed]; if (r && !starts(h.outline, r[0], r.length)) return look;
  return settled(h, look, s ? shedFront(h, s) : make[h.seed](h), s?.over);
}
