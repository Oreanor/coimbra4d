import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { door, fenced, leaves, made, post, wall, type Run } from './melo616.ts';
import { bridge, coat, gateOn, rear, shut, win } from './nicolau594.ts';
import { poly, rails } from './bandeira540.ts';
import { bush } from './guarda571.ts';
import { climbing, deck, flight, type Plane } from './augusto581.ts';
import { SIDE_LANE, sunken } from './augustoStreetYard.ts';
import { balcony, box, face, flat, frame, gabled, housed, light, ring, stack, until, type Frame } from './augustoKit.ts';
import { blockFronts, blockHouse, BLOCK_PLOTS } from './augustoBlocks.ts';

// Rua Augusto Matos, 2026, first part (ticket 558): the villas up the eastern side of the street, the sheds and garages behind them. The three blocks are in augustoBlocks.ts.
// Panoramas of June and September 2026, laser of 2024, orthophoto of 2025: sites/coimbra-timeline/dossiers/today/rua-augusto-matos/README.md
// Heights are over the sea; `u` runs along the front, `v` in from the street. Walls no street sees carry plain assumed windows or none.

const PAIR = 1453969989, TILED = 255785040, LOGGIA = 1309301777, TWINS = 1252494285, STAIRS = 1945164942, VINE = 963365235, CORNER = 43955014;
/** First corner and number of corners of the map's outlines: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [PAIR]: [-1305.8, 653.6, 8], [TILED]: [-1290.9, 673.4, 8], [LOGGIA]: [-1280.4, 686.1, 10], [TWINS]: [-1265.8, 700.7, 4], [STAIRS]: [-1249.8, 721.6, 6], [VINE]: [-1242.5, 734.3, 8], [CORNER]: [-1314.2, 669.2, 8],
  1024721110: [-1334.3, 662.9, 4], 1571058409: [-1276.8, 638.7, 4], 416867618: [-1333.3, 686.6, 4], 681985800: [-1324.7, 725.8, 4], 1879855820: [-1267.7, 671.1, 4], 1449794793: [-1250.8, 683.9, 4], 1026463130: [-1298.7, 722.6, 4], 1445164637: [-1224.8, 676.6, 4], 205227565: [-1241.2, 695.7, 4], 2143433861: [-1225.7, 691.2, 4], 258896198: [-1218.4, 723.1, 4], 1168258646: [-1279.5, 758.7, 4], 585245334: [-1216.6, 728.1, 4], 33355730: [-1218, 733.1, 4], 1341261161: [-1279, 769.3, 4], 854068937: [-1267.3, 763.5, 6], 954087636: [-1273.7, 767, 4],
  ...BLOCK_PLOTS };
const near = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && Math.hypot(r[0][0] - x, r[0][1] - z) < 1;
const starts = (r: P[] | undefined, p: P, n: number) => r?.length === n && r[0][0] === p[0] && r[0][1] === p[1];
export const augusto558Seeds = Object.keys(PLOTS).map(Number);

// Fronts by two panoramas each, depths by the laser: the map has the edge of the eaves, and half of the houses a metre aside.
const A = { pair: frame([-1302.7, 652.6], [-1294.9, 668.38]), tiled: frame([-1290.5, 673.55], [-1285.5, 680.25]), loggia: frame([-1279.85, 686.2], [-1271.9, 693.75]), twins: frame([-1264.88, 701.84], [-1252.26, 714.11]), row: frame([-1249.05, 722.4], [-1239.1, 738.05]), corner: frame([-1316.2, 669.7], [-1318.6, 661.3]) };
const R: Record<number, P[]> = {
  [PAIR]: ring(A.pair, [[0, 0], [17.6, 0], [17.6, 15.4], [0, 15.4], [0, 10.7], [1.5, 10.7], [1.5, 7.8], [0, 7.8]]),
  [TILED]: box(A.tiled, 0, 8.36, 0, 12),
  [LOGGIA]: ring(A.loggia, [[0, 1.2], [8.04, 1.2], [8.04, 0], [10.96, 0], [10.96, 15.5], [2.2, 15.5], [2.2, 10.6], [0, 10.6]]),
  [TWINS]: ring(A.twins, [[0, 0], [4.85, 0], [4.85, 1.3], [12.05, 1.3], [12.05, 0], [17.6, 0], [17.6, 12.3], [0, 12.3]]),
  [STAIRS]: box(A.row, 0, 9.3, 0, 10.4),
  [VINE]: ring(A.row, [[9.3, 0], [13.25, 0], [13.25, .5], [18.5, .5], [18.5, 6.1], [20.8, 6.1], [20.8, 15.4], [10.9, 15.4], [10.9, 10.6], [9.3, 10.6]]),
  [CORNER]: [[-1316.2, 669.7], [-1318.6, 661.3], [-1330.6, 664.9], [-1329, 670.6], [-1333.2, 672.4], [-1332, 676.1], [-1321, 672.9], [-1321.4, 671.4]],
};
const S = {
  pairN: [A.pair.plane(86.207, 0, .309), A.pair.plane(90.091, 0, -.306)], pairS: [A.pair.plane(87.502, 0, .296), A.pair.plane(91.523, 0, -.303)],
  tiled: [A.tiled.plane(89.05, 0, .439), A.tiled.plane(92.945, 0, -.206)], loggia: [A.loggia.plane(89.95, 0, .469), A.loggia.plane(93.7, 0, -.317)],
  twins: [A.twins.plane(93.4, 0, .44), A.twins.plane(99.1, 0, -.435), A.twins.plane(93.9, .42, 0), A.twins.plane(99.95, -.343, 0)],
  stairs: [A.row.plane(96.27, 0, .455), A.row.plane(100.55, 0, -.3), A.row.plane(96.5, .507, 0)],
  vine: [A.row.plane(96.15, 0, .5), A.row.plane(100.6, 0, -.3), A.row.plane(107.37, -.575, 0)], wing: [A.row.plane(91.1, .46, 0), A.row.plane(105.95, -.465, 0), A.row.plane(103.3, 0, -.46)],
  corner: [A.corner.plane(84.1, 0, .241), A.corner.plane(86.25, 0, -.135)],
};

// ---- sheds, garages and terraces: a body under one plane or two, what there is of doors, a rim of concrete ----
export type Shed = { ring: P[]; floor: number; roof: readonly Plane[]; over?: number; finish: 'tile' | 'red' | 'gravel' | 'limeSmoke' | 'white' | 'slate'; wall: string; doors?: readonly [edge: number, count: number, colour: string, high?: number]; windows?: readonly (readonly [edge: number, u0: number, u1: number, y0: number, y1: number])[]; rail?: readonly number[]; draw?: (kit: MeshKit, detail: number) => void };
export const own = (x0: number, z0: number, x1: number, z1: number) => frame([x0, z0], [x1, z1]);
const G: Record<number, () => Shed> = {
  // Terrace with pots and a railing over two wide openings, behind the corner house
  1024721110: () => ({ ring: [[-1334.5, 663.6], [-1341, 665.1], [-1339.9, 670.9], [-1333.4, 669.5]], floor: 74.4, roof: [flat(77.05)], finish: 'gravel', wall: 'limeButter', doors: [0, 2, 'slateDark', 2], rail: [0, 1, 2, 3] }),
  1571058409: () => { const f = own(-1276.8, 638.7, -1285.9, 642.4); return { ring: box(f, 0, 9.8, 0, 6), floor: 74, roof: [f.plane(77.52, .115, 0)], finish: 'tile', wall: 'limeGrey' }; },
  416867618: () => { const f = own(-1333.3, 686.6, -1335.6, 670.2); return { ring: box(f, 0, 16.3, .2, 5.2), floor: 75.9, roof: [f.plane(77.97, -.035, .2)], over: .2, finish: 'red', wall: 'limeAsh', doors: [0, 5, 'limeSmoke', 1.9] }; },
  681985800: () => { const f = own(-1324.7, 725.8, -1332, 686.6); return { ring: box(f, 0, 39.8, 0, 5.6), floor: 77.2, roof: [f.plane(82.11, -.059, .113)], over: .2, finish: 'tile', wall: 'limeAsh', doors: [0, 13, 'limeSmoke', 2.1] }; },
  1879855820: () => ({ ring: [[-1268.6, 671.6], [-1269.6, 667.6], [-1273.4, 669], [-1271.9, 673.3]], floor: 81.9, roof: [flat(84.35)], finish: 'red', wall: 'limeCream' }),
  1449794793: () => ({ ring: [[-1251.5, 685.2], [-1256.3, 678.2], [-1261.2, 681.6], [-1257.5, 687.6]], floor: 85, roof: [flat(87.2)], finish: 'white', wall: 'white', draw: (kit, detail) => shelter(kit, [[-1254, 681.9], [-1256.3, 678.6], [-1258.4, 680.1], [-1256, 683.3]], 87.2, 89.2, detail) }),
  1026463130: () => { const f = own(-1298.7, 722.6, -1290.5, 738.6); return { ring: box(f, -.2, 17.6, 0, 5.9), floor: 80.5, roof: [f.plane(84.9, 0, -.11)], over: .15, finish: 'limeSmoke', wall: 'limeAsh', doors: [0, 6, 'limeSmoke', 2.9] }; },
  1445164637: () => { const f = own(-1224.8, 676.6, -1233.5, 678.8); return { ring: box(f, 3.7, 11.4, .2, 5.6), floor: 88.4, roof: [flat(91.7)], finish: 'gravel', wall: 'limeCream', windows: [[3, 1.5, 2.7, 89.4, 90.4]] }; },
  205227565: () => { const f = own(-1241.2, 695.7, -1243, 690.7); return { ring: box(f, 0, 5, .1, 4.8), floor: 87.6, roof: [f.plane(91.44, 0, -.1)], over: .2, finish: 'limeSmoke', wall: 'limeGrey', windows: [[1, 1.6, 2.7, 89.2, 90.2]] }; },
  2143433861: () => { const r: P[] = [[-1226.9, 692.6], [-1227.9, 684.9], [-1234.7, 685.8], [-1233.9, 693.5]]; return { ring: r, floor: 88.5, roof: [(x: number) => 93.75 + .433 * (x + 1230.8), (x: number) => 93.75 - .496 * (x + 1230.8)], over: .4, finish: 'tile', wall: 'limeCream', windows: [[0, 1.2, 2.4, 90, 91.2], [0, 5, 6.2, 90, 91.2], [2, 1.2, 2.4, 90, 91.2], [2, 5, 6.2, 90, 91.2], [1, 2.8, 4, 90, 91.2]] }; },
  258896198: () => { const f = own(-1218.4, 723.1, -1223, 718.1); return { ring: box(f, 0, 6.6, .1, 4.4), floor: 90, roof: [f.plane(94.81, 0, -.167)], over: .2, finish: 'tile', wall: 'limeCream', windows: [[0, 2.7, 3.9, 91.4, 92.4]] }; },
  // Garages of rough render under new tiles, with brown doors, at the foot of the grey block
  1168258646: () => { const f = own(-1275, 755.3, -1281, 744.5); return { ring: box(f, 0, 12.4, .1, 6), floor: 86.1, roof: [f.plane(89.48, 0, -.12)], over: .25, finish: 'tile', wall: 'limeSmoke', doors: [3, 2, 'timberDark', 2.2] }; },
  585245334: () => ({ ring: [[-1216.6, 728.1], [-1224.8, 732.7], [-1223.2, 735.5], [-1215.2, 730.9]], floor: 90.6, roof: [flat(94.75)], finish: 'limeSmoke', wall: 'limeGrey' }),
  33355730: () => ({ ring: [[-1218, 733.1], [-1222.5, 735.9], [-1219.8, 740.9], [-1215.2, 738.6]], floor: 91, roof: [flat(94.8)], finish: 'white', wall: 'white', windows: [[1, 2, 3.4, 92.3, 93.5]] }),
  // Two blind sheds of rough grey render under corrugated sheet, one after the other down the lane
  854068937: () => { const f = own(-1266.9, 765.6, -1272.3, 768.6); return { ring: box(f, 0, 6.2, 0, 15.5), floor: 88.3, roof: [f.plane(93.4, .16, .01)], over: .12, finish: 'limeSmoke', wall: 'limeDark', draw: (kit, detail) => { const q = face(kit, f.at(0, 0), f.at(6.2, 0)); kit.material = 'limeGrey'; q.block(1.2, 4.6, 88, 91.2, 0, .03); kit.material = 'dark'; q.block(2.6, 3.3, 92.6, 92.85, .01, .03); counters(kit, detail); } }; },
  954087636: () => { const f = own(-1272.3, 768.6, -1277.9, 771.6); return { ring: box(f, 0, 6.3, 0, 8.7), floor: 87.9, roof: [f.plane(92.95, -.09, -.03)], over: .12, finish: 'limeSmoke', wall: 'limeDark', draw: kit => { const q = face(kit, f.at(0, 0), f.at(6.3, 0)); kit.material = 'dark'; q.block(3.2, 3.8, 91.6, 91.85, .01, .03); } }; },
  1341261161: () => ({ ring: [[-1278, 771.9], [-1281.7, 773.5], [-1280.2, 776.9], [-1276.7, 775.3]], floor: 88, roof: [flat(92.3)], over: .15, finish: 'limeSmoke', wall: 'limeDark' }),
};
/** A light roof on four posts. */
const shelter = (kit: MeshKit, r: P[], y0: number, y1: number, detail: number, colour = 'white') => { deck(kit, flat(y1), r, colour, 'limeAsh', 'limeAsh', .1); if (detail < 2) for (const p of r) { const q = face(kit, [p[0] - .05, p[1]], [p[0] + .05, p[1]]); kit.material = 'limeSteel'; q.slab(0, .1, y0, y1 - .05, -.05, .05); } };
/** White wall with the cupboards of the meters before the sheds. */
const counters = (kit: MeshKit, detail: number) => {
  const q = face(kit, [-1264.1, 763.2], [-1271.6, 767.3]); kit.material = 'white'; q.slab(0, q.l, 87.6, 90.25, -.14, .14); kit.material = 'limeAsh'; q.slab(-.03, q.l + .03, 90.25, 90.33, -.18, .18);
  if (detail < 2) for (const [a, b, c, e] of [[.5, 2.1, 88.5, 89.6], [2.6, 3.3, 88.6, 89.5], [3.8, 4.1, 88.7, 89.4], [4.4, 4.7, 88.7, 89.4]] as const) { kit.material = 'limeGrey'; q.block(a, b, c, e, .14, .17); kit.material = 'limeSmoke'; q.block(a + .05, b - .05, c + .05, e - .05, .17, .18); }
};
const length = (r: readonly P[], e: number) => { const [a, b] = [r[e], r[(e + 1) % r.length]]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
export function shedFront(h: House, s: Shed = G[h.seed]()): Front {
  const r = s.ring, holes: Record<number, Hole[]> = Object.fromEntries(r.map((_, i) => [i, [] as Hole[]]));
  for (const [e, a, b, y0, y1] of s.windows ?? []) holes[e].push(win(a, b, y0, y1));
  const top = Math.min(...r.map(([x, z]) => Math.min(...s.roof.map(p => p(x, z))))), { 0: first, ...more } = holes;
  return made({ length: length(r, 0), floor: s.floor, tops: [top], holes: first, more, look: { wall: s.wall, band: s.wall, wide: .03, frame: 'white' },
    draw: ({ kit, side, f, detail }) => {
      if (s.doors) { const [e, n, colour, high = 2.1] = s.doors, q = e ? side(e) : f, by = q.l / n; for (let i = 0; i < n; i++) { const half = Math.min(1.4, by / 2 - .2), u = by * (i + .5), p = q.point(u), y = Math.min(...s.roof.map(t => t(p[0], p[1]))); gateOn(kit, q, u - half, u + half, Math.max(s.floor - .4, y - high - .9), y - .45, colour, detail, 0); } }
      for (const e of s.rail ?? []) { const q = e ? side(e) : f, p = q.point(q.l / 2), y = s.roof[0](p[0], p[1]); kit.material = 'limeCream'; q.slab(-.1, q.l + .1, y - .2, y + .15, -.1, .15); kit.material = 'iron'; rails(q, 0, q.l, y + .15, y + .85, 0, detail, .2); if (!detail) { kit.material = 'hedge'; for (let u = .4; u < q.l - .4; u += .9) q.slab(u, u + .5, y + .05, y + .5, -.45, -.12); } }
      s.draw?.(kit, detail);
    } });
}

/** Ground at the corners of each house, as the scene draws it (tests/augusto558.test.ts compares). */
const GROUND: Record<number, number[]> = {
  33355730: [90.61, 91.17, 91.13, 90.78],
  43955014: [76.76, 75.94, 75.52, 76.08, 76.09, 76.32, 76.51, 76.4],
  205227565: [87.78, 87.49, 86.96, 87.23],
  255785040: [79.75, 81.12, 81.56, 79.47],
  258896198: [90.08, 89.96, 90.03, 90.59],
  416867618: [77.34, 75.76, 75.91, 77.37],
  585245334: [90.17, 90.81, 91.09, 90.2],
  681985800: [80.58, 77.35, 77.43, 81.32],
  854068937: [88.31, 88.06, 90.53, 90.65],
  954087636: [88.06, 87.83, 88.87, 89.31],
  963365235: [89.11, 89.46, 89.49, 89.98, 90.21, 90.42, 90.74, 89.93, 89.78, 89.66],
  1024721110: [75.19, 75.35, 75.78, 75.8],
  1026463130: [80.33, 82.64, 82.81, 80.91],
  1168258646: [87.02, 84.46, 85.03, 86.47],
  1252494285: [85.01, 85.68, 85.75, 86.35, 86.34, 87.02, 87.68, 85.71],
  1309301777: [82.28, 83.43, 83.37, 83.66, 84.74, 83.34, 83.14, 82.74],
  1341261161: [87.84, 87.69, 87.92, 88.08],
  1445164637: [88.19, 88.13, 88.28, 88.57],
  1449794793: [86.34, 85.36, 84.72, 85.46],
  1453969989: [75.51, 78.82, 78.48, 74.64, 74.79, 75.03, 75.17, 74.92],
  1571058409: [73.99, 74.24, 75.22, 74.96],
  1879855820: [82.66, 82.05, 81.45, 82.3],
  1945164942: [88.04, 89.11, 89.65, 88.8],
  2143433861: [88.41, 88.56, 88.29, 88.36],
};
export const groundOf = GROUND;

export function augustoStreetPlot(h: House): House {
  const p = PLOTS[h.seed]; if (!p || !near(h.outline, ...p) || h.front) return h;
  if (BLOCK_PLOTS[h.seed]) return blockHouse(h);
  const g = (r: P[], floor: number) => GROUND[h.seed] ?? r.map(() => floor), f = A.pair;
  if (G[h.seed]) { const s = G[h.seed](), r = s.ring, ys = r.flatMap(([x, z]) => [Math.min(...s.roof.map(t => t(x, z)))]); return housed(h, r, s.floor, 1, g(r, s.floor), Math.min(...ys), Math.max(...ys) + (s.roof.length > 1 ? 1.4 : 0), [s.roof], s.finish === 'tile' ? {} : { finish: s.finish }); }
  const r = R[h.seed];
  switch (h.seed) {
    case PAIR: return housed(h, r, 76.7, 4, g(r, 77), 86.2, 89.45, [[...S.pairN, until(f, 88.2, 'u', 8.25, 1)], [...S.pairS, until(f, 89.6, 'u', 8.25, -1)]], { caps: [stack(f.at(.55, 1.95), 89.5, .3, .6), stack(f.at(15.9, 4.9), 90.6, .3, .45)] });
    case TILED: return housed(h, r, 81.2, 2, g(r, 81), 87.45, 91.7, [[flat(87.45)], [...S.tiled, until(A.tiled, 90.2, 'v', 1.6, -1)]], { finish: 'red' });
    case LOGGIA: return housed(h, r, 83.7, 2, g(r, 83.7), 89.9, 92.15, [[...S.loggia, until(A.loggia, 90.6, 'v', 10.6, 1)], [flat(89.9), until(A.loggia, 90.2, 'v', 10.6, -1)]], { finish: 'slate' });
    case TWINS: return housed(h, r, 86.56, 2, g(r, 86.4), 93.4, 96.2, [S.twins]);
    case STAIRS: return housed(h, r, 88.2, 3, g(r, 88.3), 96.2, 98.8, [S.stairs], { caps: [stack(A.row.at(1.4, 5.5), 99.3, .4, .4), stack(A.row.at(2.2, 9.2), 98.6, .35, .35)] });
    case VINE: return housed(h, r, 89.9, 2, g(r, 89.9), 95.9, 98.8, [S.vine, [...S.wing, until(A.row, 99.2, 'v', 6.1, -1)]], { caps: [stack(A.row.at(19.2, 9.5), 98.7, .28, .28), stack(A.row.at(19.4, 13.5), 98.3, .28, .28)] });
    case CORNER: return housed(h, r, 74.7, 4, g(r, 76).map((y, i) => i === 1 || i === 2 ? SIDE_LANE.floor : y), 84, 85.6, [[...S.corner, until(A.corner, 86, 'u', -.3, -1)], [A.corner.plane(87.1, 0, -.287), A.corner.plane(84.1, 0, .241)]]);
  }
  return h;
}

export const bareOf = (r: readonly P[]) => Object.fromEntries(r.map((_, i) => [i, [] as Hole[]]).slice(1)) as Record<number, Hole[]>;
export const painter = (kit: MeshKit) => (m: string) => { kit.material = m; };
/** Parapet and rail of one balcony in their own colours. */
export const perch = (kit: MeshKit, q: ReturnType<typeof face>, u0: number, u1: number, y: number, up: number, deep: number, colour: string, rail: number, iron: string, detail: number, step = .16) => { kit.material = colour; balcony(q, u0, u1, y, up, deep); if (rail) { kit.material = iron; rails(q, u0 + .05, u1 - .05, up, up + rail, deep - .06, detail, step); if (detail < 2) for (const u of [u0 + .06, u1 - .06]) { const s = face(kit, q.point(u, .02), q.point(u, deep - .06)); kit.material = iron; rails(s, 0, s.l, up, up + rail, 0, detail, step * 1.5); } } };

/** Two houses in one block of earth-coloured render, the southern half a metre and a half higher: trays of balconies full of plants, a white pier at the end. */
function pair(h: House): Front {
  const r = h.outline!, f0 = A.pair, high = [shut(10.72, 12.3, 83.45, 85.8, .25), shut(12.84, 14.37, 83.45, 85.8, .8), shut(15.23, 16.67, 84.78, 85.81, .25)], low = [shut(10.71, 12.27, 81.62, 82.9, .9), shut(12.85, 14.36, 81.62, 82.9, .9), shut(15.24, 16.73, 81.92, 82.9, 1)];
  const north = [shut(.64, 2.33, 83.42, 84.47, .9), shut(3.37, 5.04, 83.05, 84.53, .7), shut(6.09, 7.1, 83.05, 84.53, .9), shut(.8, 2.4, 80.52, 81.52, .9), shut(3.42, 5.04, 79.4, 81.55, .6), shut(6.28, 7.31, 79.4, 81.55, .9), shut(3.34, 4.97, 78.16, 78.66, 1)];
  const back = [80.4, 84.2].flatMap(y => [1.4, 4.4, 10.6, 14].map(u => win(u, u + 1.3, y - (y > 84 ? 0 : 0), y + 1.05)));
  return made({ length: 17.6, floor: h.floor, tops: [79.3, 81.575, 83, 86], holes: [...high, ...low, ...north], more: { ...bareOf(r), 1: [win(4, 4.7, 84.4, 85), win(4, 4.7, 81.75, 82.35), win(10.5, 11.8, 84.3, 85.3)], 2: back, 3: [win(1.6, 2.8, 83.5, 84.5), win(1.6, 2.8, 80.4, 81.4)], 7: [[78.2, 78.65], [81.05, 81.5], [83.9, 84.25]].map(([a, b]) => win(1.8, 2.85, a, b)) },
    look: { wall: 'limePeach', band: 'limePeach', wide: .05, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1288, 660] };
      gabled(kit, f0, S.pairN[0], S.pairN[1], { u1: 8.25, deep: 15.4, ridge: 6.3, out: 1.1, rear: .9, lap: .45, end: 0 }, 'tile', 'limeFaint'); gabled(kit, f0, S.pairS[0], S.pairS[1], { u0: 8.25, u1: 17.6, deep: 15.4, ridge: 6.7, out: 1.1, rear: .9, lap: .2, end: .6 }, 'tile', 'limeFaint');
      for (const [a, b] of [[10.71, 12.27], [12.85, 14.36]]) light(kit, f, a, b, 80.8, 81.56, 0, detail); for (const [a, b] of [[3.37, 5.04], [6.09, 7.1]]) light(kit, f, a, b, 82.2, 82.97, 0, detail);
      perch(kit, f, 10.58, 15.46, 83.4, 83.99, 1.2, 'limeFaint', .72, 'iron', detail); perch(kit, f, 11, 15.48, 80.78, 81.3, 1.2, 'limeFaint', .72, 'iron', detail);
      perch(kit, f, 3.09, 9.02, 82.18, 82.86, .9, 'limeFaint', .6, 'iron', detail); perch(kit, f, 3.32, 9.14, 79.38, 79.9, .9, 'limeFaint', .6, 'iron', detail);
      if (!detail) { on('hedge'); for (const [a, b, y] of [[10.7, 15.3, 84], [11.2, 15.3, 81.3], [3.2, 8.9, 82.86], [3.4, 9, 79.9]]) for (let u = a, i = 0; u < b - .4; u += .62, i++) f.slab(u, u + .3 + .1 * (i % 3), y, y + .22 + .13 * (i * 7 % 4), .62, .98); }
      on('limeFaint'); f.block(16.85, 17.6, 76.5, 87.3, 0, .06); on('limeSteel'); f.slab(17.2, 17.3, 77.5, 87.1, .06, .16);
      const step = face(kit, f0.at(8.25, 15.4), f0.at(8.25, 0)), low2 = (v: number) => Math.min(86.207 + .309 * v, 90.091 - .306 * v), top2 = (v: number) => Math.min(87.502 + .296 * v, 91.523 - .303 * v), V2 = [0, 6.31, 6.71, 15.4]; on('limePeach'); for (let i = 0; i < 3; i++) { const [a, b] = [V2[i], V2[i + 1]]; poly(kit, step, [[15.4 - b, low2(b) - .1], [15.4 - a, low2(a) - .1], [15.4 - a, top2(a) - .05], [15.4 - b, top2(b) - .05]], 0, .06); }
      // The stair in its niche, glazed from floor to roof
      const s = side(5); on('glass'); s.panel(.25, s.l - .25, 78.6, 85.2, .03); on('limeFaint'); for (let y = 78.6; y < 85.3; y += 1.32) s.block(.2, s.l - .2, y - .04, y + .04, .03, .07); for (const u of [.25, s.l / 2, s.l - .25]) s.block(u - .03, u + .03, 78.6, 85.2, .03, .08);
      deck(kit, f0.plane(80.35, 0, .1), box(f0, 12.9, 17, -2.6, -.05), 'white', 'white', 'white', .06);
      // Along the street: the old dark wall of the plot below, a low wall with thin bars, green sheet on a wall
      const c = 'limeTan'; wall(run, [-1309.5, 646.4], [-1307.1, 659.2], [74, 76], [75.8, 77.85], 'limeDark', 'limeDark');
      fenced(run, [-1306.8, 659.9], [-1304.6, 661.6], [76.3, 76.8], [77.6, 77.95], .4, c, c); leaves(run, [-1304.5, 661.75], [-1303.7, 662.75], 77, 78.5, 77.1, 'iron'); post(run, [-1303.55, 662.9], 77, 79.3, c, .15);
      wall(run, [-1303.3, 663.3], [-1299.4, 670.2], [77, 78.1], [78.4, 78.9], c, c); const g = face(kit, [-1303.3, 663.3], [-1299.4, 670.2]); on('gateGreen'); poly(kit, g, [[0, 78.45], [g.l, 78.95], [g.l, 80.36], [0, 79.9]], -.04, .04); if (detail < 2) { on('ironGreen'); for (let u = .2; u < g.l; u += detail ? 1 : .4) { const y = u / g.l * .48; g.block(u, u + .03, 78.5 + y, 79.85 + y, .04, .06); } }
      if (detail < 2) for (const [x, z, a, y] of [[-1303.4, 657.6, 1.3, 4.3], [-1302.4, 660.2, 1, 3.2], [-1299.3, 666.2, 1.3, 4], [-1298.7, 668, .9, 2.8]] as const) bush(kit, x, z, 77, a, y);
    } });
}

/** Front of grey-blue tiles under a flat terrace roof, a mansard with a strip of glass behind it. */
function tiled(h: House): Front {
  const r = h.outline!, f0 = A.tiled, t = 'mosaicMist', L = 8.36, holes = [shut(1.46, 2.76, 85.26, 86.21, .4), shut(3.76, 4.69, 84.2, 86.28, .35), shut(5.78, 7.03, 85.26, 86.21, .4), shut(1.4, 2.75, 82.19, 83.26, .95), door(4.2, .48, 81.25, 83.25, 'timberDark'), shut(5.8, 7.05, 82.19, 83.26, .9)];
  return made({ length: L, floor: h.floor, tops: [83.95, 87.4], holes, more: { ...bareOf(r), 1: [shut(4.29, 5.4, 85.35, 86.36, .5), shut(6.36, 7.45, 85.35, 86.36, .5), shut(4.29, 5.4, 82.33, 83.53, .6), shut(6.36, 7.45, 82.33, 83.53, .6)], 2: rear(L, [82.3, 85.3, 88.2].slice(0, 2), 2.7) },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .05, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1280, 672] }, cream = 'limeFaint';
      coat(kit, f, t, .1, L - .1, 81.2, 87.2, holes, .03); on('white'); f.slab(-.25, L + .4, 87.18, 87.46, 0, 1.1); on('limeGrey'); f.slab(0, L, 87.44, 87.52, -1.52, .95); on('slateDark'); f.slab(-.28, L + .43, 87.46, 87.54, .95, 1.14);
      const m = face(kit, f0.at(0, 1.6), f0.at(L, 1.6)); on(t); m.slab(-.05, L + .05, 87.45, 89.74, -.3, .12); for (let i = 0; i < 5; i++) light(kit, m, .84 + 1.458 * i, .84 + 1.458 * (i + 1), 88.23, 89.54, i % 2 ? .9 : .35, detail, 'white', -.12);
      for (const [e, u0, u1] of [[1, 1.45, 12], [3, 0, 10.55]] as const) { const q = side(e), at = (u: number) => { const p = q.point(u); return Math.min(S.tiled[0](p[0], p[1]), S.tiled[1](p[0], p[1])); }; on(t); const mid = e === 1 ? 6.04 : 5.96; poly(kit, q, [[u0, 87.45], [u1, 87.45], [u1, at(u1) - .04], [mid, at(mid) - .04], [u0, at(u0) - .04]], 0, .03); }
      deck(kit, (x, z) => S.tiled[0](x, z) + .02, box(f0, -.25, L + .25, 1.1, 6.04), 'slate', 'limeFaint'); deck(kit, S.tiled[1], box(f0, -.25, 0, 6.04, 12.4), 'red', 'white'); deck(kit, S.tiled[1], box(f0, L, L + .25, 6.04, 12.4), 'red', 'white'); deck(kit, S.tiled[1], box(f0, 0, L, 12, 12.4), 'red', 'white');
      on(cream); f.slab(-.05, L + .1, 83.85, 84.16, 0, 1.15); for (const u of [-.05, L - .15]) f.slab(u, u + .25, 79.9, 83.85, .85, 1.12); on('ironGreen'); rails(f, 0, L, 84.16, 85.13, 1.08, detail, .15); for (const u of [.04, L - .02]) { const s = face(kit, f.point(u, .05), f.point(u, 1.08)); kit.material = 'ironGreen'; rails(s, 0, s.l, 84.16, 85.13, 0, detail, .2); }
      on('limeTerra'); for (let i = 0; i < 5; i++) f.slab(3.3, 5.1, 80, 81.2 - .19 * i, .3 * i, .3 * (i + 1) + (i ? 0 : .3)); on('ironGreen'); for (const u of [3.3, 5.1]) { const s = face(kit, f.point(u, .1), f.point(u, 1.6)); kit.material = 'ironGreen'; climbing(kit, s, 0, s.l, 81.2, 80.4, 0, [.9], detail, .2); }
      const two = (a: P, b: P, foot: [number, number], top: [number, number], split: [number, number]) => { wall(run, a, b, foot, split, 'limeSteel', 'limeSteel'); wall(run, a, b, split, top, cream, cream); };
      wall(run, [-1299.1, 671.6], [-1293.5, 680], [78.2, 79.7], [79.7, 81.2], 'limeTan', 'limeTan'); leaves(run, [-1293.45, 680.1], [-1292.95, 681.15], 80.1, 82.1, 80.2, 'ironGreen');
      two([-1292.85, 681.3], [-1291.3, 682.8], [79.9, 80.2], [81.35, 81.4], [80.7, 80.95]); two([-1291.3, 682.8], [-1290, 684.1], [80.2, 80.5], [82.1, 82.2], [80.95, 81.3]); leaves(run, [-1289.9, 684.25], [-1288.4, 685.9], 81.1, 82.77, 81.2, 'ironGreen'); two([-1288.25, 686.05], [-1287.1, 686.7], [80.8, 80.9], [82.18, 82.18], [81.5, 81.55]);
      const net = face(kit, [-1293.5, 680], [-1299.1, 671.6]), back = face(kit, [-1299.1, 671.6], [-1293.5, 680]); void net; on('ironGreen'); for (let i = 0; i < 4; i++) { const y = 79.85 + .375 * i; rails(back, 2.5 * i + .05, Math.min(back.l, 2.5 * i + 2.5), y + .2, y + 1, 0, detail, .16); }
      bridge(run, [-1293.2, 680.6], f.point(4.2, 1.6), .6, 80.2, 80.35, 'limeTerra');
      if (detail < 2) for (const [u, v, a, y] of [[6.6, 2.3, .95, 2.9], [-1.6, 3, 1.5, 3.4], [-.2, 4.4, 1, 2.4], [2, 3.5, .5, 1], [5.6, 4, .55, 1]]) bush(kit, ...f.point(u, v), 80.1, a, y);
    } });
}

/** House with two storeys of loggias between red piers, pink and orange at the side where a stair climbs to the upper door. */
function loggia(h: House): Front {
  const r = h.outline!, f0 = A.loggia, red = 'limeMadder', stairs = [win(.82, 1.69, 88.5, 89.05, { frame: 'timberDark', grid: [1, 1] }), door(3.82, .55, 86.98, 89, 'timberDark'), win(4.77, 5.25, 87.6, 88.8, { frame: 'timberDark', grid: [1, 1] }), door(3.75, .55, 83.75, 85.7, 'timberDark')];
  return made({ length: 8.04, floor: h.floor, tops: [86.5, 89.85], holes: [shut(.75, 2.68, 86.58, 88.8, .7), shut(4.77, 5.95, 86.58, 88.8, .7), shut(1.02, 2.66, 83.75, 85.7, .9), shut(5.7, 6.78, 84.85, 85.67, .8)],
    more: { ...bareOf(r), 2: [shut(.2, 1.3, 87.51, 88.58, .95), shut(.15, 1.45, 84.76, 85.72, .95)], 3: [win(3.2, 4.4, 87.5, 88.6), win(3.2, 4.4, 84.7, 85.8), door(7.6, .5, 86.95, 89, 'white'), win(12, 13.2, 87.5, 88.6), win(12, 13.2, 84.7, 85.8)], 4: rear(8.76, [84.7, 87.5], 2.9), 7: stairs },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .05, frame: 'white' },
    draw: ({ kit, side, detail, f }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1268, 682] }, q = face(kit, f0.at(0, 0), f0.at(10.96, 0)), s = side(7), e = side(3);
      coat(kit, f, 'limeWarm', .05, 7, 83.7, 89.9, [shut(.75, 2.68, 86.58, 88.8), shut(4.77, 5.95, 86.58, 88.8), shut(1.02, 2.66, 83.75, 85.7), shut(5.7, 6.78, 84.85, 85.67)], .02);
      on(red); for (const [a, b] of [[0, .32], [3.55, 4.2], [7.1, 8.04]]) q.slab(a, b, 83.2, 89.6, -1.2, .03); q.slab(0, 8.04, 86.32, 86.53, -1.2, .03); q.slab(0, 8.04, 89.4, 89.9, -1.2, .03); on('limeWarm'); q.slab(0, 8.04, 83.2, 83.7, -1.2, 0);
      on('limeOchre'); for (const [a, b] of [[.32, 3.55], [4.2, 7.1]]) { rails(q, a, b, 86.53, 87.6, -.06, detail, .14); rails(q, a, b, 83.7, 84.6, -.06, detail, .14); }
      // Pink by the street, orange beyond, up into the gable
      const at = (u: number) => { const p = s.point(u); return Math.min(S.loggia[0](p[0], p[1]), S.loggia[1](p[0], p[1])) - .03; }, mid = 10.6 - 4.77; const clearOf = stairs.map(o => o.y0 < 84 ? { ...o, y0: 82 } : o); coat(kit, s, 'limeRosa', 5.6, s.l, 82.9, 89.9, clearOf, .02); coat(kit, s, 'limePeach', 0, 5.6, 82.9, 89.9, clearOf, .02);
      on('limePeach'); poly(kit, s, [[0, 89.9], [5.6, 89.9], [5.6, at(5.6)], [0, at(0)]], 0, .02); on('limeRosa'); poly(kit, s, [[5.6, 89.9], [s.l, 89.9], [s.l, at(s.l)], [mid, at(mid)], [5.6, at(5.6)]], 0, .02);
      on('limeAsh'); flight(s, 10.4, 4.7, 82.9, 86.95, .02, 1.1, 20, 81.8); s.slab(.6, 4.7, 86.72, 86.95, .02, 1.15); if (detail < 2) { on('dark'); for (const u of [5.3, 6, 6.7]) s.block(u, u + .35, 83.9, 84.25, 1.1, 1.12); } on('timberDark'); climbing(kit, s, 10.4, 4.7, 82.95, 86.95, 1.08, [.5, .95], detail, .3); rails(s, .6, 4.7, 86.95, 87.95, 1.08, detail, .2); on('slateDark'); s.slab(3, 4.7, 89.3, 89.4, 0, .9);
      on('limeFaint'); e.slab(6.9, 9.2, 86.7, 86.9, 0, 1); on('iron'); rails(e, 6.9, 9.2, 86.9, 87.85, .95, detail, .16);
      gabled(kit, f0, S.loggia[0], S.loggia[1], { u1: 10.96, deep: 10.6, ridge: 4.77, out: .5, rear: 0, lap: .3 }, 'slate', 'slateDark'); deck(kit, S.loggia[0], box(f0, 0, 8.04, 0, 1.2), 'slate', 'slateDark');
      // Dark red stone along the street, black iron between, the cupboard of the meters
      const m = 'limeMadder'; wall(run, [-1286.75, 687.2], [-1286.45, 687.5], [81.2, 81.3], [82.8, 82.8], 'limeCream', 'limeCream'); leaves(run, [-1286.35, 687.6], [-1285.4, 688.5], 81.7, 82.87, 82.3, 'iron'); wall(run, [-1285.3, 688.6], [-1279.4, 693.5], [81.5, 82.9], [82.95, 84], m, 'limeTan'); leaves(run, [-1279.3, 693.6], [-1278.3, 694.4], 83.1, 84.3, 83.5, 'iron'); wall(run, [-1278.2, 694.5], [-1276.9, 695.5], [82.9, 83.1], [84.3, 84.5], m, 'limeTan'); leaves(run, [-1276.8, 695.6], [-1274.8, 698.1], 83.5, 84.67, 84, 'iron'); wall(run, [-1274.7, 698.2], [-1273.8, 699.1], [83.1, 83.3], [84.5, 84.5], m, 'limeTan');
      const k = face(kit, [-1273.75, 699.1], [-1273.15, 699.75]); on('limeAsh'); k.slab(0, k.l, 83.3, 84.9, -.2, .2);
      // Car shelter: two walls and a vine for a roof
      const inward = ([x, z]: P, d: number): P => [x + .689 * d, z - .725 * d], a: P = [-1273, 699.5], b: P = [-1270.6, 701.55]; for (const p of [a, b]) wall(run, p, inward(p, 5.4), [83.2, 83.8], [86.35, 86.35], 'limeAsh', 'limeAsh'); wall(run, inward(a, 5.4), inward(b, 5.4), [83.6, 83.6], [86.35, 86.35], 'limeAsh', 'limeAsh');
      on('hedge'); deck(kit, flat(86.6), [inward(a, -.3), inward(b, -.3), inward(b, 5.3), inward(a, 5.3)], 'hedge', 'hedge', 'hedge', .3); if (detail < 2) for (let i = 0; i < 9; i++) bush(kit, ...inward([a[0] + (b[0] - a[0]) * (i % 3) / 2, a[1] + (b[1] - a[1]) * (i % 3) / 2], .3 + 2.2 * Math.floor(i / 3)), 86.4, .9, .8); leaves(run, inward(b, .2), inward(b, 2.2), 83.7, 85.2, 83.9, 'iron');
    } });
}

/** One house in two halves, pink and cream, with loggias side by side between them and green on everything that frames the cream one. */
function twins(h: House): Front {
  const r = h.outline!, f0 = A.twins, green = 'limeOlive', pinkN = [shut(.84, 2.28, 90.9, 92, .9), shut(3.81, 4.75, 90.9, 92, .8), shut(.87, 1.79, 88.17, 89.08, .5), shut(3.83, 4.75, 88.17, 89.08, .5)], deep = [shut(.72, 2.46, 90.18, 92.3, .5), shut(4.28, 6, 90.18, 92.4, .45), shut(.74, 2.43, 86.95, 89.05, .6), shut(4.32, 6.03, 86.95, 89.05, .6)];
  const end = [88, 90.9].flatMap(y => [win(2, 3.2, y, y + 1.05), win(8.6, 9.8, y, y + 1.05)]);
  return made({ length: 4.85, floor: h.floor, tops: [89.95, 93.3], holes: pinkN, more: { ...bareOf(r), 2: deep, 4: [shut(.72, 1.68, 90.92, 92, .85), shut(3.15, 4.59, 90.92, 92, .9), shut(.72, 1.68, 87.98, 89.05, .8), shut(3.15, 4.59, 87.98, 89.05, .8)], 5: end, 6: rear(17.6, [88, 90.9], 3.4), 7: end },
    look: { wall: 'limeButter', band: 'limeButter', wide: .05, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1254, 702] }, q = face(kit, f0.at(0, 0), f0.at(17.6, 0)), n = side(7), m = side(2), pink = 'limeRosa', back = side(6);
      coat(kit, f, pink, 0, 4.85, 86.3, 93.4, pinkN, .02); coat(kit, n, pink, 0, n.l, 86.3, 93.4, end, .02); coat(kit, m, pink, 0, 3.5, 86.5, 93.4, deep, .02); coat(kit, back, pink, 9.25, 17.6, 86.3, 93.4, rear(17.6, [88, 90.9], 3.4), .02);
      on(green); q.slab(8.35, 8.72, 86.3, 93.3, -1.3, .05); q.slab(8.72, 12.15, 89.85, 90.15, -1.3, .05); q.slab(12.0, 12.15, 86.5, 93.3, -.1, .06); q.block(12.15, 17.6, 86.2, 87.19, 0, .03); on('limeFaint'); q.slab(4.79, 8.35, 89.93, 90.15, -1.3, .05); q.slab(4.79, 12.05, 86.2, 86.9, -1.3, .02);
      on('iron'); for (const [a, b] of [[4.85, 8.35], [8.72, 12]]) rails(q, a, b, 90.15, 91.08, 0, detail, .14); rails(q, 4.85, 8.35, 86.9, 87.8, 0, detail, .14); on('gateGreen'); q.slab(8.72, 12, 86.9, 87.85, -.02, .02);
      const eave = (a: number, b: number, edge: string) => deck(kit, S.twins[0], [f0.at(a, -.75), f0.at(b, -.75), f0.at(b, a > 4 && b < 13 ? 1.3 : 0), f0.at(a, a > 4 && b < 13 ? 1.3 : 0)], 'tile', edge, edge === green ? green : 'white');
      eave(-.7, 4.85, 'limeFaint'); eave(4.85, 8.35, 'limeFaint'); eave(8.35, 12.05, green); eave(12.05, 18.3, green); deck(kit, S.twins[1], box(f0, -.7, 18.3, 12.3, 13), 'tile', 'limeFaint'); deck(kit, S.twins[2], box(f0, -.7, 0, 0, 12.3), 'tile', 'limeFaint'); deck(kit, S.twins[3], box(f0, 17.6, 18.3, 0, 12.3), 'tile', green, green); on(green); q.slab(12.05, 17.7, 93, 93.3, 0, .1);
      // The side over the neighbour's drive: an iron balcony, half of it glazed
      on('limeFaint'); n.slab(.4, 4.6, 89.9, 90.08, 0, 1.1); on('iron'); rails(n, 1.9, 4.6, 90.08, 91, 1.05, detail, .14); on('white'); n.slab(.4, 1.9, 90.08, 90.9, 0, 1.08); on('glass'); n.slab(.45, 1.85, 90.9, 92.3, .1, 1.05); on('white'); n.slab(.4, 1.9, 92.3, 92.4, 0, 1.12);
      // Cream wall with sunk green fields, two small gates
      const field = (a: P, b: P, foot: [number, number], top: [number, number], k: number) => { const w = wall(run, a, b, foot, top, 'limeButter', 'limeButter'), by = w.q.l / k; if (detail < 2) for (let i = 0; i < k; i++) { kit.material = green; const u = by * i + .3, v = by * (i + 1) - .3; poly(kit, w.q, [[u, w.at(u) - .5], [v, w.at(v) - .5], [v, w.at(v) - .14], [u, w.at(u) - .14]], .12, .135); } };
      field([-1269.7, 702.4], [-1262.7, 708.1], [83.9, 85.4], [85.2, 86.5], 2); leaves(run, [-1262.6, 708.25], [-1261.9, 709.3], 85.7, 86.6, 85.8, 'iron'); field([-1261.8, 709.4], [-1260.6, 711.3], [85.4, 85.7], [86.55, 86.7], 1); field([-1260.6, 711.3], [-1258, 715.5], [85.7, 86.2], [86.75, 87.5], 1); field([-1258, 715.5], [-1255.75, 718.1], [86.2, 86.6], [87.5, 87.8], 1); leaves(run, [-1255.7, 718.2], [-1254.95, 719.3], 86.8, 87.85, 86.9, 'iron'); post(run, [-1254.8, 719.5], 86.5, 88, 'limeButter', .16);
      if (detail < 2) for (const [x, z, a, y] of [[-1266.3, 703.8, 1.2, 2.6], [-1264.7, 705, 1.1, 2], [-1262.3, 706.6, .8, 1.4], [-1260.1, 709.4, .6, .9], [-1258, 712.4, .6, 1.1], [-1256.4, 714.5, .6, 1]] as const) bush(kit, x, z, 85.6, a, y);
    } });
}

/** Blinds on a cream wall: white, or they are lost on it. */
export const blind = (...a: Parameters<typeof shut>): Hole => ({ ...shut(...a), rollerFinish: 'white' });

/** House with garages under it, a strip of ochre with white joints, a stair at the side up to a landing on a post. */
function stairs(h: House): Front {
  const r = h.outline!, f0 = A.row, brown = { frame: 'timber', grid: [2, 1] as const }, holes = [blind(1.2, 2.48, 92.5, 94.9, .8), blind(4.25, 5.39, 92.5, 94.9, .9), win(1.24, 2.39, 90.92, 91.95, brown), win(4.2, 5.3, 90.92, 91.95, brown), blind(7.47, 8.65, 93.72, 94.92, .9), win(7.51, 8.61, 90.91, 91.95, brown)];
  const end = [win(1.4, 2.5, 93.6, 94.8), door(4.4, .45, 92.5, 94.6, 'timber'), win(6.6, 7.7, 93.6, 94.8), win(3, 4, 90.8, 91.9, brown), door(6.6, .45, 90, 91.95, 'timber')];
  return made({ length: 9.3, floor: h.floor, tops: [90.1, 92.35, 96.1], holes, more: { ...bareOf(r), 2: rear(9.3, [90.8, 93.6], 3.1), 3: end },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .05, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1238, 724] }, s = side(3), cream = 'limeFaint';
      coat(kit, f, 'limeHoney', 6.68, 9.21, 90.06, 95.5, holes, .03); if (detail < 2) { on('white'); for (let y = 90.9; y < 95.5; y += .92) for (const [a, b] of y > 90.91 - .1 && y < 92 || y > 93.7 && y < 95 ? [[6.68, 7.4], [8.72, 9.21]] : [[6.68, 9.21]]) f.block(a, b, y - .02, y + .02, .03, .04); for (const u of [7.3, 8.8]) f.block(u - .02, u + .02, 90.06, 95.5, .03, .04); }
      for (const [a, b] of [[.72, 2.66], [3.72, 5.29]]) gateOn(kit, f, a, b, 87.9, 89.5, 'doorMaroon', detail, 0); on('limeSand'); f.block(0, 9.3, 90, 90.06, 0, .03);
      perch(kit, f, .5, 6.65, 92.5, 93.3, 1.35, cream, .58, 'iron', detail, .2);
      // Side: a balcony with green iron, the stair outside it, from the yard up to the landing by the street
      perch(kit, s, 1.2, 10.4, 92.5, 93.3, 1.3, cream, .58, 'iron', detail, .2); on(cream); s.slab(9, 11, 92.28, 92.5, 1.3, 2.8); s.slab(10.88, 11, 92.5, 93.3, 0, 2.8); flight(s, 2.9, 9, 88.9, 92.5, 1.45, 2.65, 20); poly(kit, s, [[2.9, 88.5], [9, 92.1], [9, 93.25], [2.9, 89.65]], 2.62, 2.74); on('iron'); climbing(kit, s, 2.9, 9, 89.65, 93.25, 2.68, [.5], detail, .25); rails(s, 9, 11, 93.3, 93.85, 2.74, detail, .2); on(cream); s.slab(9, 11, 92.5, 93.3, 2.68, 2.8); s.slab(10.6, 10.9, 87.6, 92.3, 2.4, 2.7); s.slab(1.3, 1.55, 88.4, 92.3, 1, 1.25);
      const eave = (p: Plane, a: number, b: number, c: number, d: number) => deck(kit, p, box(f0, a, b, c, d), 'tile', cream, cream); eave(S.stairs[0], -.8, 9.3, -.8, 0); eave(S.stairs[2], -.8, 0, 0, 10.4); eave(S.stairs[1], -.8, 9.3, 10.4, 11.1);
      const e = 'limeTan'; leaves(run, [-1254.55, 719.9], [-1252.3, 723.9], 87, 88.2, 87.1, 'iron'); post(run, [-1252.1, 724.2], 87.1, 88.6, cream, .16); fenced(run, [-1252, 724.4], [-1250.2, 727.4], [87.2, 87.8], [88, 88.5], .5, e, e, 'ironGreen'); leaves(run, [-1250.1, 727.6], [-1249.1, 729.1], 88.3, 89.2, 88.4, 'ironGreen'); wall(run, [-1249, 729.25], [-1247.4, 732.2], [87.9, 88.4], [89.3, 89.6], e, e);
      if (detail < 2) for (const [u, v, a, y] of [[3.2, 2, .55, 1.5], [6.2, 2.1, .6, 1.5], [7.8, 1.8, .5, 1.2], [-1.2, 3.4, .5, .9]]) bush(kit, ...f.point(u, v), 88.1, a, y);
    } });
}

/** Grey-cream house in two planes with a round-fronted balcony where they meet; an outside stair under a vine at the southern end. */
function vine(h: House): Front {
  const r = h.outline!, f0 = A.row, red = { frame: 'oxblood', grid: [3, 1] as const };
  const right = [blind(.27, 1.37, 92.75, 94.86, .45), win(3.09, 4.33, 93.7, 94.98, red), blind(.23, 1.53, 90.9, 92.05, 1), blind(3.02, 4.3, 90.9, 92.05, 1)];
  return made({ length: 3.95, floor: h.floor, tops: [92.6, 95.8], holes: [blind(1.21, 2.58, 93.84, 95.11, 1), blind(1.22, 2.59, 90.9, 92.05, 1)], more: { ...bareOf(r), 2: right, 4: [door(4.9, .45, 92.75, 94.85, 'timberDark')], 5: [win(.8, 1.6, 93.8, 94.9, red)], 6: [win(1.2, 2.4, 93.8, 94.9, red), win(5.2, 6.4, 93.8, 94.9, red), win(1.2, 2.4, 90.9, 92), win(5.2, 6.4, 90.9, 92)], 7: rear(9.9, [90.9, 93.8], 3.3) },
    look: { wall: 'limeCream', band: 'limeCream', wide: .05, frame: 'limeTan' },
    draw: ({ kit, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1230, 730] }, b = side(2), s = side(4), w = side(5), q = face(kit, f0.at(9.3, 0), f0.at(18.5, 0)), wall0 = 'limeCream';
      on(wall0); { const pts: [number, number][] = [[3.35, 0], [3.4, .5], [3.65, .82], [4.05, .95], [4.5, .9], [4.8, .78], [5.75, .78], [5.8, -.5]]; const c = pts.map(([u, d]) => q.point(u, d)); deck(kit, flat(92.62), c, wall0, wall0, wall0, .2); for (let i = 0; i + 1 < c.length; i++) { const k = face(kit, c[i], c[i + 1]); on(wall0); k.slab(0, k.l, 92.5, 93.26, -.1, 0); on('iron'); rails(k, 0, k.l, 93.26, 93.7, -.05, detail, .15); } }
      on('limeTan'); q.block(0, 3.95, 89.5, 90.1, 0, .02); b.block(0, b.l, 89.5, 90.1, 0, .02); on('limeOlive'); b.slab(5.05, 5.15, 90, 95.7, .02, .12);
      on(wall0); q.slab(0, 3.95, 95.8, 96.04, 0, .25); b.slab(0, b.l, 95.7, 95.94, 0, .25);
      const eave = (p: Plane, l: [number, number][]) => deck(kit, p, ring(f0, l), 'tile', 'limeTerra', wall0); eave(S.vine[0], [[9.3, -.55], [13.55, -.55], [13.55, 0], [9.3, 0]]); eave(S.vine[0], [[13.25, 0], [13.55, 0], [13.55, -.05], [19.05, -.05], [19.05, .5], [13.25, .5]]); eave(S.vine[2], [[18.5, .5], [19.05, .5], [19.05, 6.1], [18.5, 6.1]]); eave(S.wing[1], [[20.8, 5.6], [21.35, 5.6], [21.35, 15.9], [20.8, 15.9]]); eave(S.wing[2], [[10.4, 15.4], [20.8, 15.4], [20.8, 15.9], [10.4, 15.9]]); eave(S.wing[0], [[10.35, 10.6], [10.9, 10.6], [10.9, 15.4], [10.35, 15.4]]); eave(S.vine[1], [[9.3, 10.6], [10.9, 10.6], [10.9, 11.1], [9.3, 11.1]]);
      // Steps up the end wall to the door in the nook
      on('limeAsh'); flight(s, .2, 4, 90, 92.7, .02, 1.1, 15, 89.4); s.slab(4, 5.6, 89.4, 92.7, .02, 2.2); on('iron'); climbing(kit, s, .2, 4, 90.05, 92.7, 1.06, [.5, .95], detail, .5); rails(s, 4, 5.5, 92.7, 93.6, 2.14, detail, .16); on(wall0); s.slab(3.6, 5.6, 95.05, 95.17, 0, 1.6); void w;
      // Vine on rusty iron, clipped hedges, the white wall with green gates
      const V = (u: number, v: number) => f0.at(u, v); deck(kit, flat(92.55), [V(18.7, -1.5), V(21.3, -1.5), V(21.3, 6), V(20.8, 6), V(19.8, 4.5), V(19.8, .2), V(18.7, .2)], 'hedge', 'sheetRust', 'hedge', .14); if (detail < 2) { for (let i = 0; i < 8; i++) bush(kit, ...V(20.5 - .4 * (i % 2), -.8 + .9 * i), 92.4, .75, .55); on('sheetRust'); for (const [u, v] of [[18.75, -1.4], [21.2, -1.4], [21.2, 2.4]]) { const k = face(kit, V(u, v), V(u + .07, v)); k.slab(0, .07, 89.4, 92.5, -.035, .035); } }
      on('hedge'); for (const [a, c] of [[[15, -3.2], [18, -3.4]], [[19.6, -3.2], [20.2, 3.6]]] as const) { const k = face(kit, V(a[0], a[1]), V(c[0], c[1])); kit.material = 'hedge'; k.slab(0, k.l, 89.3, 90.95, -.45, .45); }
      if (detail < 2) for (const [u, v, a, y] of [[11.4, -2.2, .7, 1.4], [15.3, -1.6, .8, 1.3], [9.8, -3.2, .4, 1.3]] as const) bush(kit, ...V(u, v), 89.2, a, y);
      const c = 'limeAsh'; post(run, [-1247.9, 732.8], 88.2, 90.09, c, .17); fenced(run, [-1247.3, 733], [-1245.5, 736.2], [88.4, 88.8], [89.5, 89.75], .35, c, c, 'ironGreen'); post(run, [-1244.9, 737.8], 88.7, 90.42, c, .17); fenced(run, [-1245.4, 736.4], [-1243, 741.3], [88.8, 89.3], [89.75, 90.3], .35, c, c, 'ironGreen'); post(run, [-1242.8, 741.8], 89.2, 90.83, c, .17); leaves(run, [-1242.75, 741.95], [-1242.4, 742.55], 89.7, 90.7, 90.6, 'gateGreen'); wall(run, [-1242.35, 742.6], [-1241.6, 743.6], [89.2, 89.4], [90.6, 90.6], c, c); leaves(run, [-1241.55, 743.7], [-1240.75, 745.6], 89.9, 90.84, 90.25, 'gateGreen'); post(run, [-1240.65, 745.9], 89.5, 91.32, c, .22);
    } });
}

/** Cream house with its gable to the side lane, a garage in the brown base. */
function corner(h: House): Front {
  const r = h.outline!, attic = [win(5.25, 6.2, 83.45, 84.15), win(7.15, 8.1, 83.45, 84.15)];
  return made({ length: 8.74, floor: h.floor, tops: [77.3, 80.4, 83.2, 84], holes: [win(1.6, 2.8, 80.9, 82), win(7, 8.1, 80.95, 82), win(1.6, 2.8, 77.9, 79), win(7, 8.1, 77.8, 79)], more: { ...bareOf(r), 1: [...attic, win(6, 7.35, 80.99, 81.96), win(6.1, 7.45, 77.81, 79)], 2: [win(2, 3.2, 80.9, 82), win(2, 3.2, 77.9, 79)], 4: [win(1.4, 2.5, 78, 79.1)], 5: [win(2, 3.2, 78, 79.1), win(6, 7.2, 78, 79.1), win(6, 7.2, 80.6, 81.6)], 7: [win(2.2, 3.2, 83.3, 84), win(2.1, 3.3, 80.9, 82)] },
    look: { wall: 'limeButter', band: 'limeButter', wide: .04, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const on = painter(kit), n = side(1), run: Run = { kit, detail, back: [-1322, 668] }, f0 = A.corner; sunken(kit, SIDE_LANE, detail);
      on('limeMauve'); n.block(4.4, n.l, 73.5, 75.15, 0, .03); n.block(0, 2.3, 73.5, 75.3, 0, .03); gateOn(kit, n, 2.39, 4.32, 73.8, 76.21, 'slateDark', detail, 0);
      deck(kit, S.corner[0], ring(f0, [[-.3, -.5], [9.2, -.5], [9.2, 0], [-.3, 0]]), 'tile', 'limeTan', 'limeCream'); deck(kit, S.corner[0], ring(f0, [[8.74, 0], [9.2, 0], [9.2, 5.72], [8.74, 5.72]]), 'tile', 'limeTan', 'limeCream'); deck(kit, S.corner[1], ring(f0, [[8.74, 5.72], [9.2, 5.72], [9.2, 12.9], [8.74, 12.5]]), 'tile', 'limeTan', 'limeCream');
      const c = 'limeTan', line: [P, number, number][] = [[[-1308.7, 676.1], 78, 78.95], [[-1310.3, 675.5], 77.9, 78.75], [[-1313.6, 674.2], 77.3, 78.3], [[-1315.2, 671], 76.9, 77.95], [[-1316.3, 667], 76.3, 77.6], [[-1317.6, 662.4], 75.8, 77]];
      for (let i = 0; i + 1 < line.length; i++) { const [a, fa, ta] = line[i], [b, fb, tb] = line[i + 1]; void tb; wall(run, a, b, [fa - .2, fb - .2], [ta, ta - .1], c, c); if (i) post(run, a, fa - .2, ta + .45, c, .15); if (detail < 2) { const q = face(kit, a, b); on('iron'); for (const y of [.25, .45]) q.slab(0, q.l, ta + y, ta + y + .025, -.012, .012); } }
      if (detail < 2) for (const [x, z, a, y] of [[-1314.2, 664.6, 1.9, 6.5], [-1311.6, 669.8, 1.8, 5.2], [-1313.4, 673.3, 1.5, 3.8], [-1317.5, 675.6, 1.9, 5], [-1322, 676.4, 1.6, 4]] as const) bush(kit, x, z, 77, a, y);
    } });
}

export const settled = (h: House, look: Look, front: Front, over = .03): Look => {
  const done = { ...dress(h, look, front), seam: undefined, parapet: undefined };
  // The engine evens out storeys to the eaves of the laser: these are measured, so the last one takes what is left and none is moved
  const high = (h.lidar!.openingEaves ?? h.lidar!.eaves) - h.floor, floors = [...done.floors], rest = high - floors.slice(0, -1).reduce((a, b) => a + b, 0); floors[floors.length - 1] = rest;
  // (the eaves are drawn here, in new tiles: the slopes over them take the same, not the shade the engine draws by lot)
  return { ...done, floors, measuredStoreys: true, roof: { ...done.roof, over, under: 'white', tile: 'tile' } };
};
const make: Record<number, (h: House) => Front> = { [PAIR]: pair, [TILED]: tiled, [LOGGIA]: loggia, [TWINS]: twins, [STAIRS]: stairs, [VINE]: vine, [CORNER]: corner, ...blockFronts };
export function augustoStreet(h: House, look: Look): Look {
  const front = make[h.seed] ?? (G[h.seed] && shedFront); if (!front || h.front || !h.lidar?.compound) return look;
  const r = G[h.seed]?.().ring ?? R[h.seed]; if (r && !starts(h.outline, r[0], r.length)) return look;
  return settled(h, look, front(h), G[h.seed]?.().over);
}
