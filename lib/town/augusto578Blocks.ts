import type { House, P } from './city.ts';
import type { Hole } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { fenced, leaves, made, wall, type Run } from './melo616.ts';
import { coat, win } from './nicolau594.ts';
import { poly, rails } from './bandeira540.ts';
import { bush } from './guarda571.ts';
import { climbing, deck, type Plane } from './augusto581.ts';
import { bareOf, blind, painter } from './augusto558.ts';
import { face, flat, frame, housed, light, stack, until, type Wall } from './augustoKit.ts';
import { pier } from './augusto554Blocks.ts';

// The three big houses of the third part of Rua Augusto Matos (ticket 578; sources in augusto578.ts): the block of flats in tiles of two colours, № 64 with its glazed balconies, the rounded house № 63.
export const TILED = 188887055, CREAM = 995679132, ROUND = 437188246;
export const BIG_PLOTS: Record<number, readonly [number, number, number]> = { [TILED]: [-1311.6, 900.3, 10], [CREAM]: [-1283.2, 890.9, 12], [ROUND]: [-1282.3, 874.9, 7] };
/** Walls in the order of the map: the western ones from north to south, the southern ones from west to east, and so round. */
export const PLACED: Record<number, P[]> = {
  [TILED]: [[-1322.4, 903.4], [-1331.4, 905.6], [-1327.5, 918.8], [-1319.6, 916.9], [-1319.5, 926.5], [-1306.5, 926.9], [-1306, 911.3], [-1307.85, 911.3], [-1307.85, 908.1], [-1309.35, 907.8], [-1311.3, 900.6], [-1322.25, 903.95]],
  [CREAM]: [[-1279.5, 890], [-1292.4, 894.4], [-1286.5, 908.4], [-1284.5, 907.6], [-1283.6, 910], [-1275.2, 906.5], [-1276.9, 902.6], [-1275.2, 901.9], [-1277.4, 895]],
  [ROUND]: [[-1293.85, 878.9], [-1290.55, 879.1], [-1289.3, 878.95], [-1287.1, 878], [-1285.1, 876.6], [-1283.9, 874.8], [-1283.1, 873.25], [-1281.95, 870.85], [-1280.62, 867.86], [-1279.2, 864.5], [-1284.9, 865.1], [-1285, 866.7], [-1287.5, 867.1]],
};
export const BIG_GROUND: Record<number, number[]> = {
  188887055: [98.95, 98.07, 98.97, 100.18, 100.78, 102.61, 102.2, 102.05, 101.77, 101.55, 100.43, 98.97],
  437188246: [101.41, 102.2, 102.38, 102.68, 102.93, 103.05, 103.12, 103.21, 103.18, 102.64, 101.59, 101.87, 101.34],
  995679132: [103.82, 102.55, 103.57, 103.66, 103.73, 104.44, 104.22, 104.4, 103.89],
};

export const cave = (u0: number, u1: number, y0: number, y1: number, recess: number): Hole => ({ u: (u0 + u1) / 2, half: (u1 - u0) / 2, y0, y1, pane: 'dark', own: true, recess }) as Hole;
/** The back wall of a deep opening in a colour of its own; gives how far in it stands. */
export const alcove = (kit: MeshKit, q: Wall, u0: number, u1: number, y0: number, y1: number, deep: number, colour: string, detail: number) => { kit.material = colour; if (detail) { q.block(u0, u1, y0, y1, .03, .05); return -.05; } q.slab(u0 + .005, u1 - .005, y0, y1, -deep - .04, .05 - deep); return deep - .05; };

// ---- the block in tiles ----
const WEST = frame([-1322.3, 903.7], [-1319.6, 916.9]), SOUTH = frame([-1320, 911.3], [-1306, 911.3]), EAST = frame([-1319.55, 911], [-1319.45, 927]);
/** In a frame that runs south `v` counts to the east, in one that runs east to the north. */
const TILED_ROOF: Plane[][] = [
  [flat(108.6), until(WEST, 108.6, 'v', 0, 1)], [flat(109.75), until(WEST, 109.75, 'v', 0, -1), until(SOUTH, 109.75, 'v', 0, -1)], [flat(112.85), until(SOUTH, 112.85, 'v', 0, 1), until(EAST, 112.85, 'v', 0, -1)],
];
const CREAM_RUN = frame([-1292.4, 894.4], [-1286.5, 908.4]);
/** The roof of the rounded house climbs from the street to its straight western wall. */
const ROUND_ROOF = frame([-1287.5, 867.1], [-1293.85, 878.9]).plane(111.75, 0, -.245);

export function bigHouse(h: House): House {
  const r = PLACED[h.seed], g = BIG_GROUND[h.seed] ?? r.map(() => h.floor);
  if (h.seed === TILED) return housed(h, r, 98.9, 4, g, 109.3, 112.85, TILED_ROOF, { finish: 'gravel' });
  if (h.seed === CREAM) return housed(h, r, 103.5, 3, g, 112.3, 112.8, [[CREAM_RUN.plane(112.3, 0, .07), CREAM_RUN.plane(113.25, 0, -.07)]], { finish: 'gravel' });
  return housed(h, r, 103.75, 2, g, 109.6, 111.8, [[flat(109.6)]], { finish: 'gravel', caps: [stack([-1288.5, 877.6], 112.6, .32, .5), stack([-1288, 870], 112.45, .3, .5)] });
}

const SLAB = 'limeFaded', GREEN = 'lichen', SAND = 'render', TERRA = 'clay';
/** A balcony of the tiled block: a pale slab, panes of frosted glass in a steel frame. */
const frosted = (kit: MeshKit, q: Wall, u0: number, u1: number, y: number, detail: number, deep = 1.1, ends: readonly [boolean, boolean] = [true, true]) => {
  const on = painter(kit); on(SLAB); q.slab(u0, u1, y - .22, y, 0, deep); on('glassFrost'); q.slab(u0 + .04, u1 - .04, y + .1, y + .92, deep - .07, deep - .05); if (ends[0]) q.slab(u0 + .04, u0 + .06, y + .1, y + .92, .04, deep - .05); if (ends[1]) q.slab(u1 - .06, u1 - .04, y + .1, y + .92, .04, deep - .05);
  on('limeSteel'); q.slab(u0, u1, y + .95, y + 1, deep - .09, deep - .04); if (detail < 2) { const n = Math.max(1, Math.round((u1 - u0) / 1.4)); for (let i = 0; i <= n; i++) { const u = u0 + .03 + (u1 - u0 - .1) * i / n; q.slab(u, u + .04, y, y + .95, deep - .09, deep - .04); } for (const [u, yes] of [[u0, ends[0]], [u1 - .05, ends[1]]] as const) if (yes) q.slab(u, u + .05, y + .95, y + 1, .02, deep - .04); }
};
/** The slab over a balcony of the top floor. */
const hood = (kit: MeshKit, q: Wall, u0: number, u1: number, y: number, deep = 1.1) => { kit.material = SLAB; q.slab(u0, u1, y, y + .2, 0, deep); };

/** Flats on three bodies of three heights, upright fields of grey-green and sand-coloured tiles over a terracotta foot, balconies of frosted glass under slabs. */
function tiled(h: House): Front {
  const r = h.outline!, holes: Hole[] = [blind(.16, 1.86, 99.8, 101.45, .12), blind(4.66, 5.41, 99.8, 101.45, 1), blind(6.56, 7.41, 99.8, 101.45, 1)];
  const E5 = [...[103.45, 106.5, 109.6].flatMap((y, i) => [blind(12.2, 14.2, y, y + 2, [.25, 1, .35][i]), blind(7.2, 8.8, y, y + 1.95, [.2, 1, 0][i]), blind(4.55, 5.4, y, y + 1.95, [.3, 1, .05][i]), blind(1.9, 2.8, y, y + 1.95, [.2, 1, .4][i])])];
  const small = (y: number) => [win(7.3, 7.88, y, y + .62), win(4.34, 4.94, y, y + .62)], E4 = [105.15, 108.05].flatMap(small), top4 = small(110.95);
  const E10 = [cave(.3, 8.95, 99.95, 103.05, 1.2), blind(1, 3.1, 103.7, 105.65, .75), blind(5.1, 6.1, 103.7, 105.65, 1), blind(7.85, 8.8, 103.7, 105.65, 1), blind(1.1, 3.15, 106.95, 108.55, .6), blind(5.2, 6.05, 106.95, 108.55, 0), blind(7.85, 8.8, 106.95, 108.55, 0)];
  const E9 = [blind(1.3, 2.5, 104.5, 105.6, .6), blind(1.41, 2.61, 107.3, 108.4, 1)], E8 = [blind(.68, 1.33, 103.5, 105.5, .9), blind(.68, 1.33, 106.55, 108.75, .7)], E7 = [blind(1.35, 2.45, 104.5, 105.5, .6), win(1.35, 2.45, 107.45, 108.5)], E1 = [win(7.56, 8.16, 100.85, 101.45), win(7.56, 8.16, 104.3, 105), win(7.56, 8.16, 107.2, 108)], E2 = [blind(1.98, 3.23, 103.35, 104.65, .3)];
  const garage = blind(.55, 3.5, 101.6, 103.15, 1);
  return made({ length: 9.26, floor: h.floor, tops: [103.25, 106.45, 109.5, 112.85], holes, more: { ...bareOf(r), 2: E2, 4: [garage, ...E4], 5: E5, 7: E7, 8: E8, 9: E9, 10: E10 }, look: { wall: GREEN, band: GREEN, wide: .03, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1325, 926] };
      const s = [f, ...Array.from({ length: 11 }, (_, i) => side(i + 1))], all = [holes, E1, [...E2, win(1.98, 3.23, 106, 107.4)], [], [garage, ...E4, ...top4], E5, [], E7, E8, E9, E10, []];
      // Storeys of the western body lie between those of its neighbours: their windows are laid on the wall, and so are the small ones of its western side and the topmost of the south
      const high = [[.31, 2.06, 102.6, 104.55, .25], [4.71, 5.51, 102.6, 104.55, .2], [6.61, 7.46, 102.6, 104.55, 1], [.26, 1.96, 105.85, 107.7, .1], [4.71, 5.51, 105.85, 107.6, .6], [6.66, 7.46, 105.85, 107.6, .1]] as const, mute = high.map(([a, b, c, d]) => win(a, b, c, d));
      const lay = (e: number, colour: string, u0: number, u1: number, y0: number, y1: number, by = .025) => coat(kit, s[e], colour, u0, u1, y0, y1, e ? all[e] : [...all[0], ...mute], by);
      lay(0, SAND, 2.61, 6.26, 99.65, 109.45); lay(1, SAND, 4.16, 9.01, 99.65, 109.45); lay(2, SAND, 1.63, 8.13, 101.8, 109.45); lay(4, SAND, 3.74, 8.5, 103.25, 113.45); lay(5, SAND, 6.05, 10.1, 103.2, 113.45); lay(6, SAND, 0, 1.85, 102.9, 113.45); lay(8, SAND, 0, 1.53, 102.9, 110.5); lay(9, SAND, 0, 2.96, 102.9, 110.5); lay(10, SAND, 3.42, 7.35, 103.25, 110.5);
      for (const [e, u0, u1, y] of [[0, 0, 9.26, 99.65], [1, 0, 13.76, 99.65], [4, 3.74, 13, 103.25], [5, 0, 15.6, 103.2], [6, 0, 1.85, 102.9], [7, 0, 3.2, 102.9], [8, 0, 1.53, 102.9], [9, 0, 7.46, 102.9]] as const) lay(e, TERRA, u0, u1, 97.6, y, .035);
      for (const [a, b, c, d, drop] of high) light(kit, f, a, b, c, d, drop, detail, 'white', -.01, b - a > 1 ? 2 : 1); light(kit, s[2], 1.98, 3.23, 106, 107.4, .1, detail, 'white', -.01); for (const [e, list] of [[1, E1], [4, top4]] as const) for (const o of list) light(kit, s[e], o.u - o.half, o.u + o.half, o.y0, o.y1, 0, detail, 'white', -.01); on('limeAsh'); for (const [a, b] of [[.16, 1.86], [4.66, 5.41], [6.56, 7.41]]) for (const y of [100.1, 100.4]) f.slab(a - .1, b + .1, y, y + .04, .05, .09);
      // The steps between the bodies, and the stair over the roof
      const w = face(kit, [-1322.3, 903.9], [-1319.9, 911.3]), n = face(kit, [-1307.85, 911.3], [-1319.55, 911.3]), sw = face(kit, [-1319.55, 911.3], [-1319.5, 918]); on(GREEN); w.slab(0, w.l, 109.2, 110.5, -.1, .02); on(SAND); n.slab(0, n.l, 110.2, 113.45, -.1, .02); on(GREEN); sw.slab(0, sw.l, 109.2, 113.45, -.1, .02); { const q = face(kit, [-1316.2, 912.2], [-1319.5, 912.2]); on(SAND); q.slab(0, q.l, 113.2, 115.5, -6.8, 0); on(SLAB); q.slab(-.05, q.l + .05, 115.5, 115.6, -6.85, .05); }
      for (let e = 0; e < 12; e++) { const y = [109.45, 109.45, 109.45, 113.45, 113.45, 113.45, 113.45, 110.5, 110.5, 110.5, 110.5, 109.45][e]; on(GREEN); s[e].slab(0, s[e].l, y - (y > 113 ? .75 : y > 110 ? .9 : 1), y, -.2, .012); on(SLAB); s[e].slab(-.04, s[e].l + .04, y, y + .1, -.2, .05); } on(SLAB); w.slab(0, w.l, 110.5, 110.6, -.2, .05); n.slab(0, n.l, 113.45, 113.55, -.2, .05); sw.slab(0, sw.l, 113.45, 113.55, -.2, .05);
      for (const [a, b] of [[.05, 2.76], [4.66, 8.7]]) frosted(kit, f, a, b, 102.5, detail); for (const [a, b] of [[.05, 2.76], [4.66, 6.6], [6.64, 8.7]]) { frosted(kit, f, a, b, 105.75, detail); hood(kit, f, a, b, 108.35); }
      for (const [a, b] of [[.55, 3.35], [4.95, 6.25], [7.75, 9.15]]) { frosted(kit, s[10], a, b, 103.6, detail); frosted(kit, s[10], a, b, 106.85, detail); hood(kit, s[10], a, b, 109.5); }
      for (const [a, b] of [[12.1, 15.18], [7.05, 9.2], [4.5, 5.75], [1.75, 3]]) { for (const y of [103.35, 106.4, 109.5]) frosted(kit, s[5], a, b, y, detail); hood(kit, s[5], a, b, 112.15); }
      frosted(kit, s[8], .1, 1.5, 103.4, detail, .9); frosted(kit, s[8], .1, 1.5, 106.45, detail, .9); hood(kit, s[8], .1, 1.5, 109.6, .9);
      // Under the eastern body: a shop front without a name, a glass door, grey walls with pale lines, one white post
      { const q = s[10], d = alcove(kit, q, .3, 8.95, 99.95, 103.05, 1.2, 'graniteRose', detail); if (detail < 2) { on('limeAsh'); for (const y of [100.7, 101.4, 102.1, 102.7]) q.slab(.32, 8.93, y, y + .05, .0 - d, .02 - d); } light(kit, q, 1.05, 3.55, 100.1, 102.45, 0, detail, 'white', d - .03, 3); light(kit, q, 7.15, 8.5, 100, 102.45, 0, detail, 'white', d - .03, 2); on('white'); q.slab(3.6, 4, 99.5, 103.05, -.35, .02); on('limeAsh'); q.slab(0, 11.45, 99.6, 99.95, -.1, 1); }
      frosted(kit, s[10], 9.05, 11.35, 99.95, detail, .95); on(SLAB); s[4].slab(.05, 4.2, 103.3, 103.5, 0, 1);
      on(SLAB); for (const [e, u, y0, y1] of [[0, 9, 99, 109.2], [0, .25, 99, 109.2], [1, .35, 98.3, 109], [5, 15.3, 102.8, 113.2], [5, .3, 102.8, 113.2], [10, 11.2, 100.1, 110.2], [4, .3, 103.5, 112.9], [7, 2.95, 102.5, 110.2]] as const) s[e].slab(u, u + .1, y0, y1, .03, .13);
      for (const [x, z, top] of [[-1312.2, 925.9, 115.4], [-1316.3, 925.9, 115.2], [-1309.3, 906.6, 112.45], [-1308.3, 916.9, 115.7], [-1311, 912.2, 115.6]]) { const q = face(kit, [x + .33, z], [x - .33, z]); on(x === -1308.3 || x === -1311 ? SAND : GREEN); q.slab(0, .66, top > 113 ? 113 : 110, top - .3, -.25, .25); on('limeDark'); q.slab(-.16, .82, top - .3, top - .12, -.41, .41); }
      // Raised terrace at the back, with a cream wall round it
      { const t: P[] = [[-1327.4, 919], [-1329.5, 922.6], [-1326.9, 929.5], [-1326.6, 935.9], [-1319.6, 933.9], [-1313.5, 931.8], [-1313.5, 927], [-1319.8, 926.8], [-1319.9, 917.4]], c = 'limeSand'; deck(kit, flat(101.65), t, 'limeOld', c, c); for (let i = 0; i < 3; i++) wall(run, t[i], t[i + 1], [98.6, 98.6], [102.2, 102.2], c, c); }
      { const c = 'limeDark'; const l: [P, number, number][] = [[[-1308.3, 930.2], 101.5, 103.85], [[-1316.2, 933], 100.6, 103.9], [[-1327, 936.3], 100, 103.8], [[-1334.5, 938.6], 99.5, 103.7]]; for (let i = 0; i < 3; i++) wall({ ...run, back: [-1322, 920] }, l[i][0], l[i + 1][0], [l[i][1], l[i + 1][1]], [l[i][2] - .09, l[i + 1][2] - .09], c, c); }
      on('limeSteel'); for (const [a, b] of [[[-1303.6, 915], [-1303.9, 926]], [[-1303.9, 926.2], [-1306.2, 928.4]]] as [P, P][]) { const q = face(kit, a, b); rails(q, 0, q.l, 102.9, 103.75, 0, detail, .9); }
      if (detail < 2) { for (const [x, z, a, top] of [[-1305.6, 909.6, 1, 4.2], [-1306.6, 907.2, .8, 3.3], [-1307.6, 905, 1, 3.9], [-1308.9, 902.8, 1, 2.6], [-1310.4, 899.6, 1, 2.4], [-1312.4, 898.6, .9, 2.1]] as const) bush(kit, x, z, 101.1, a, top); for (const [x, z] of [[-1302.4, 917], [-1302.6, 922.6]]) { const q = face(kit, [x - .07, z], [x + .07, z]); on('timberPole'); q.slab(0, .14, 102.4, 104.6, -.07, .07); bush(kit, x, z, 104.2, 1.4, 2.4); } bush(kit, -1318.5, 898.5, 99.6, 1, 2.3); bush(kit, -1313, 928.4, 101.6, 1.5, 2.2); }
    } });
}

// ---- № 64 ----
const MAROON = 'doorMaroon', RIM = 'limeDark';
/** A gallery of glass in aluminium: a low row of large panes, a row of small ones over it. */
const gallery = (kit: MeshKit, q: Wall, u0: number, u1: number, y0: number, mid: number, y1: number, n: number, deep: number, detail: number, upper = 'glass') => {
  const on = painter(kit); on('glass'); q.slab(u0 + .03, u1 - .03, y0, mid, deep - .05, deep - .03); on(upper); q.slab(u0 + .03, u1 - .03, mid, y1, deep - .05, deep - .03); on('limeDove'); for (const y of [y0, mid, y1 - .05]) q.slab(u0, u1, y, y + .06, deep - .07, deep); if (detail < 2) for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0 - .07) * i / n; q.slab(u, u + .07, y0, y1, deep - .07, deep); }
  if (!detail) { on('limeFaint'); for (let i = 0; i < n; i++) if (i % 3 !== 1) { const u = u0 + (u1 - u0) * i / n; q.slab(u + .1, u + (u1 - u0) / n - .05, y0 + .35, mid, deep - .1, deep - .07); } }
};
/** Cream flats under a heavy rim of bare concrete, maroon bands between the storeys, glazed balconies to the north and the east, a blind concrete wall on the lane. */
function cream(h: House): Front {
  const r = h.outline!, deep = 1.15, front = 'limeSand', holes: Hole[] = [{ ...blind(10.23, 11.93, 103.75, 105.95, 1), rollerFinish: 'limeSmoke' }, cave(6.43, 9.2, 103.6, 106.05, .9), blind(4.18, 5.18, 104.95, 105.75, 1), blind(1.78, 2.9, 104.9, 105.8, 1), blind(10.88, 11.88, 107.5, 108.55, .45), blind(1.15, 2.83, 107.5, 108.7, .5), blind(10.93, 11.88, 110.35, 111.3, .45), blind(1.13, 2.78, 110.35, 111.3, 1), blind(5, 6.2, 109.3, 111.3, .3)];
  const two = (list: readonly (readonly [number, number, number, number, number])[]) => list.map(([a, b, c, d, e]) => blind(a, b, c, d, e));
  const S4 = two([[1.4, 2.8, 109.85, 110.9, .65], [3.85, 4.65, 110.25, 110.9, .5], [6, 7.4, 109.85, 110.9, 1], [1.4, 2.8, 107, 108.05, .6], [3.85, 4.65, 107.4, 108.05, .5], [6, 7.4, 107, 108.05, 1]]);
  return made({ length: 13.63, floor: h.floor, tops: [106.25, 109, 112.3], holes, more: { ...bareOf(r), 2: two([[.55, 1.6, 106.7, 107.65, .5], [.55, 1.6, 109.7, 110.65, .6]]), 4: S4, 8: two([[3.2, 4.65, 107.15, 108.2, .6], [3.2, 4.65, 110.2, 111.2, .7]]) }, look: { wall: 'carvedNova', band: 'limeGrey', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1284, 900] }, s = [f, ...Array.from({ length: 8 }, (_, i) => side(i + 1))], c = 'carvedNova';
      on('cobbles'); s[1].block(0, s[1].l, 102, 113, 0, .03); on('rubbleDark'); s[1].block(0, s[1].l, 101, 103.6, .03, .05);
      for (const e of [0, 3, 4, 5, 6, 7, 8]) for (const [a, b] of [[106.1, 106.45], [108.85, 109.15]]) { on(MAROON); s[e].block(0, s[e].l, a, b, 0, .03); }
      // The rim: a parapet of concrete a little forward of the walls, over the northern balcony a good deal
      for (let e = 0; e < 9; e++) { const out = e === 1 ? .06 : .18; on(MAROON); if (e !== 1) s[e].slab(-.1, s[e].l + .1, 111.9, 112.15, -.1, out); on(RIM); s[e].slab(-.1, s[e].l + .1, 112.15, 113.05, -.15, out); }
      on(RIM); f.slab(4.08, 9.63, 111.9, 113.05, 0, deep + .1); on(front); f.slab(4.1, 9.61, 111.87, 111.9, 0, deep + .08); on(MAROON); s[2].slab(.2, 2.1, 111.9, 112.15, 0, 1.2); on(RIM); s[2].slab(.2, 2.1, 112.15, 113.05, 0, 1.2);
      // Northern balcony: glazed on the first floor, open over it
      on(front); f.slab(4.08, 9.63, 106.3, 107.35, deep - .12, deep); f.slab(4.08, 4.2, 106.3, 107.35, 0, deep); f.slab(9.51, 9.63, 106.3, 107.35, 0, deep); f.slab(4.08, 9.63, 109.05, 110.05, deep - .12, deep); f.slab(4.08, 4.2, 109.05, 110.05, 0, deep); f.slab(9.51, 9.63, 109.05, 110.05, 0, deep); on(MAROON); f.slab(4.06, 9.65, 106.1, 106.32, 0, deep + .02); f.slab(4.06, 9.65, 108.85, 109.08, 0, deep + .02);
      gallery(kit, f, 4.12, 9.59, 107.35, 108.35, 108.9, 6, deep, detail); { const q = face(kit, f.point(4.14, deep), f.point(4.14, 0)), p = face(kit, f.point(9.57, 0), f.point(9.57, deep)); gallery(kit, q, 0, q.l, 107.35, 108.35, 108.9, 2, 0, detail); gallery(kit, p, 0, p.l, 107.35, 108.35, 108.9, 2, 0, detail); }
      // Entrance under it
      { const d = alcove(kit, f, 6.43, 9.2, 103.6, 106.05, .9, 'limeTan', detail); light(kit, f, 6.75, 8.25, 103.65, 105.75, 0, detail, 'limeFaint', d - .03, 3); }
      on(MAROON); f.block(9.23, 10.15, 103, 104.1, 0, .03); f.block(12, 13.63, 103, 104.1, 0, .03);
      // Two long glazed balconies of the eastern wall and their returns
      for (const [q, n] of [[s[7], 6], [s[6], 1]] as const) { gallery(kit, q, .03, q.l - .03, 107.15, 108.25, 108.85, n, .09, detail, 'limeLemon'); gallery(kit, q, .03, q.l - .03, 110.3, 111.35, 111.9, n, .09, detail, 'limeGreen'); }
      // Small balconies at the south-western corner
      for (const y of [105.75, 108.95]) { on(MAROON); s[2].slab(.25, 2.1, y - .2, y + .05, 0, 1.1); on(c); s[2].slab(.25, 2.1, y + .05, y + .95, 1, 1.1); s[2].slab(.25, .37, y + .05, y + .95, 0, 1); }
      on('limeAsh'); for (const [e, u, y0] of [[0, 13.35, 103], [4, .25, 104], [5, 3.9, 104.6]] as const) s[e].slab(u, u + .11, y0, 112, .04, .15);
      // Ramp along the blind wall with a green railing, its retaining wall on the lane
      { const w = s[1], a = w.point(1, 1.5), b = w.point(14.6, 1.7), q = face(kit, a, b); on('limeDark'); poly(kit, q, [[0, 101.2], [q.l, 101.8], [q.l, 103.85], [0, 102.75]], -.12, .12); on('ironGreen'); climbing(kit, q, .1, q.l - .1, 102.75, 103.85, 0, [.5, .95], detail, 2.2); }
      wall(run, [-1272.8, 896.2], [-1271.2, 906.4], [104, 104], [105.9, 106], 'limeDark', 'limeDark');
      for (const [a, b, y, t] of [[[-1288.4, 911.6], [-1284.3, 918], 103.9, 104.1], [[-1284.3, 918], [-1281.9, 923.3], 104.1, 104.4]] as [P, P, number, number][]) fenced(run, a, b, [102.4, 102.6], [y, t], 1.1, 'limeDark', 'limeDark', 'ironGreen');
      if (detail < 2) for (const [x, z, a, top] of [[-1284.9, 914.6, 1.4, 3.1], [-1282, 916.4, 1.6, 3.6], [-1279.6, 914.2, 1.6, 4], [-1280, 919.4, 1.5, 3.3], [-1276.9, 917, 1.6, 3.7], [-1277.2, 921.6, 1.4, 2.8], [-1276.4, 889.1, 1.15, 2.5], [-1285.4, 911.4, 1.1, 3.2], [-1287.6, 911.2, 1, 2.2], [-1281, 911.4, 1.5, 4.3], [-1277.6, 910.2, 1.5, 3.8], [-1274.4, 909.2, 1.3, 3]] as const) bush(kit, x, z, 103.6, a, top);
    } });
}

// ---- № 63 ----
const EAVE: P[] = [[-1293.9, 879.75], [-1291, 879.95], [-1289.1, 879.75], [-1286.6, 878.7], [-1284.45, 877.1], [-1283.2, 875.15], [-1282.45, 873.55], [-1281.3, 871.15], [-1279.95, 868.1], [-1278.35, 864.1]];
const CORNICE = 'tileGreen', BRICK = 'terracotta';
/** A house bent round the corner of the lane: red brick below, white above, a broad green eave, shutters of green, a stepped parapet of concrete behind the eave. */
function rounded(h: House): Front {
  const r = h.outline!, green = (a: number, b: number, c: number, d: number, drop = 1): Hole => ({ ...blind(a, b, c, d, drop), rollerFinish: 'doorGreen', frame: 'limeSand' }), gate = (a: number, b: number): Hole => ({ ...green(a, b, 103.85, 106.3) });
  const more: Record<number, Hole[]> = { ...bareOf(r), 3: [green(.39, 1.84, 108.05, 109.1), gate(.34, 1.84)], 4: [green(.56, 1.8, 108.05, 109.1), gate(.61, 1.81)], 6: [cave(.21, 2.45, 107.25, 109.4, 1.1), win(.66, 1.96, 105.35, 106.4, { frame: 'limeSand', grid: [2, 2], grille: 'bars' })], 7: [green(1.77, 3.07, 108.05, 109.1), gate(1.67, 3.05)], 9: [green(1.4, 2.6, 107.9, 109, .7)], 11: [green(.8, 1.7, 107.3, 109.1, .2)], 12: [green(3, 4.2, 108, 109.1), green(9, 10.2, 108, 109.1), win(6, 7, 105, 106.1)] };
  const E0 = [green(1.55, 2.8, 108, 109), cave(.36, 2.9, 103.8, 106.65, .7)];
  return made({ length: 3.31, floor: h.floor, tops: [107.05, 109.55], holes: E0, more, look: { wall: 'limeFaint', band: 'limeSand', wide: .15, frame: 'limeSand' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1287, 871] }, s = [f, ...Array.from({ length: 12 }, (_, i) => side(i + 1))];
      for (let e = 0; e < 11; e++) { const q = s[e], list = e ? more[e] : E0; coat(kit, q, BRICK, 0, q.l, 102.6, 107.05, list, .03); if (!detail) { on('brickRed'); for (let y = 104.2; y < 107; y += .3) { let at = 0; for (const o of list.filter(o => o.y0 - .2 < y && o.y1 + .2 > y).sort((a, b) => a.u - b.u)) { if (o.u - o.half - .17 > at) q.block(at, o.u - o.half - .17, y, y + .02, .03, .036); at = o.u + o.half + .17; } if (q.l > at) q.block(at, q.l, y, y + .02, .03, .036); } } for (const o of list) if (!('recess' in o && o.recess)) { on('limeSand'); if (o.y0 < 107) { q.block(o.u - o.half - .15, o.u - o.half, o.y0, o.y1 + .15, .03, .07); q.block(o.u + o.half, o.u + o.half + .15, o.y0, o.y1 + .15, .03, .07); q.block(o.u - o.half, o.u + o.half, o.y1, o.y1 + .15, .03, .07); } else q.slab(o.u - o.half - .2, o.u + o.half + .2, o.y1 + .13, o.y1 + .2, 0, .12); } }
      // Porch under the western end, a white fin beside it
      { const d = alcove(kit, f, .36, 2.9, 103.8, 106.65, .7, BRICK, detail); on('white'); f.block(1.15, 1.75, 103.85, 106, .01 - d, .05 - d); light(kit, f, 2, 2.3, 103.9, 106, 0, detail, 'limeSand', d - .02, 1); on('limeSand'); f.block(1.05, 1.15, 103.85, 106.1, .01 - d, .08 - d); f.block(1.75, 1.85, 103.85, 106.1, .01 - d, .08 - d); on('white'); f.slab(-.12, .2, 103, 109.35, -.1, .75); }
      // Balcony cut into the curve
      { const q = s[6], d = alcove(kit, q, .21, 2.45, 107.25, 109.4, 1.1, 'limeFaint', detail); on('doorGreen'); q.block(1.5, 2.2, 107.3, 109.1, .01 - d, .05 - d); on('iron'); rails(q, .24, 2.42, 107.3, 108.25, -.05, detail, .12); }
      // A level eave; behind it the parapet goes up in steps and hides the roof, which climbs to the west
      for (let i = 0; i < 9; i++) deck(kit, flat(109.6), [r[i], r[i + 1], EAVE[i + 1], EAVE[i]], CORNICE, CORNICE, 'doorGreen', .24);
      deck(kit, flat(109.6), [r[9], r[10], [-1284.8, 864.3], EAVE[9]], CORNICE, CORNICE, 'doorGreen', .24);
      const steps: readonly (readonly [number, number, number, number])[] = [[0, 0, 3.31, 111.85], [1, 0, .6, 111.85], [1, .6, 1.26, 111.4], [2, 0, 1.3, 111.4], [2, 1.3, 2.4, 110.95], [3, 0, 2.44, 110.95], [4, 0, 2.16, 110.5]]; on('limeGrey'); for (const [e, a, b, y] of steps) s[e].slab(a - .03, b + .03, 109.4, y, -.45, -.3); s[12].slab(0, s[12].l, 109.4, 111.95, -.16, .02); deck(kit, ROUND_ROOF, [[-1293.55, 878.55], ...r.slice(1, 9).map(([x, z]): P => { const d = Math.hypot(x + 1288, z - 871); return [x - (x + 1288) * .5 / d, z - (z - 871) * .5 / d]; }), [-1282.2, 866.9], [-1287.4, 867.3]], 'tile', 'limeGrey', 'limeGrey', .1); { const q = face(kit, [-1281.9, 866.85], [-1287.5, 867.15]), y = (u: number) => { const p = q.point(u); return ROUND_ROOF(p[0], p[1]); }; poly(kit, q, [[0, 109.5], [q.l, 109.5], [q.l, y(q.l)], [0, y(0)]], -.1, .02); } s[12].slab(1.6, 4, 111.9, 112.45, -.16, .02);
      // North: a balcony with a green front under a slab of its own
      { const q = s[9], a = 2.3, b = q.l, d = 3.3; on('limeFaint'); q.slab(a, b, 107, 107.2, 0, d); on('doorGreen'); q.slab(a, b, 107.2, 107.95, d - .08, d); q.slab(b - .08, b, 107.2, 107.95, 0, d - .08); q.slab(a, a + .08, 107.2, 107.95, 0, d - .08); on('ironGreen'); rails(q, a + .02, b - .02, 107.95, 108.3, d - .04, detail, .16); on('limeFaint'); for (const u of [a + .05, b - .3]) q.slab(u, u + .25, 101, 107, d - .35, d - .1); }
      on('limeFaint'); s[7].slab(.1, .2, 103.8, 109.4, .03, .13); s[3].slab(.05, .15, 103.8, 109.4, .03, .13);
      // Garden wall with a sheet of green metal behind a green railing, two gates
      const w = 'limeSand', line: [P, number, number][] = [[[-1275.3, 863.2], 102.3, 103.95], [[-1277, 868], 102.7, 104.2], [[-1279.3, 873.2], 103.1, 104.45], [[-1281.7, 877.9], 103.4, 104.55], [[-1284.5, 880], 103.3, 104.6], [[-1287.3, 881.3], 103.1, 104.55], [[-1290.9, 882], 103, 104.5]];
      for (let i = 0; i + 1 < line.length; i++) { const [a, fa, ta] = line[i], [b, fb, tb] = line[i + 1]; fenced({ ...run, back: [-1290, 868] }, a, b, [fa - .5, fb - .5], [ta, tb], .72, w, w, 'ironGreen'); const q = face(kit, b, a); on(CORNICE); poly(kit, q, [[0, tb], [q.l, ta], [q.l, ta + 1.1], [0, tb + 1.1]], -.16, -.13); if (!detail) { on('doorGreen'); for (let u = .15; u < q.l; u += .3) { const y = tb + (ta - tb) * u / q.l; q.slab(u, u + .03, y + .1, y + 1.1, -.13, -.12); } } }
      pier(run, [-1275.2, 862.9], 101.9, 104.85, w, .24); leaves(run, [-1275.2, 862.6], [-1275, 858.6], 102.3, 105, 103.3, 'ironGreen'); { const q = face(kit, [-1275.3, 862.6], [-1275.1, 858.6]); on(CORNICE); q.slab(.05, q.l - .05, 103.2, 105.05, -.12, -.1); } pier(run, [-1274.9, 858.2], 101.7, 104.9, w, .24); wall(run, [-1274.9, 858], [-1274.6, 856.9], [101.6, 101.5], [103.9, 103.8], w, w); pier(run, [-1284.5, 880.05], 103, 105.2, w, .17); pier(run, [-1291.1, 882.1], 102.6, 105.2, w, .22); leaves(run, [-1291.4, 882.1], [-1294.9, 881.9], 102.7, 105, 103.6, 'ironGreen'); { const q = face(kit, [-1294.9, 881.8], [-1291.4, 882]); on(CORNICE); q.slab(.05, q.l - .05, 103.5, 105.3, -.12, -.1); }
      // Garden door of rusty bars beyond the gates, and the old wall down the lane
      { const g: Run = { ...run, back: [-1290, 858] }; pier(run, [-1274.3, 856.6], 101.3, 103.3, 'rubbleDark', .2); leaves(g, [-1274.2, 856.3], [-1273.9, 855], 101.8, 103.3, 102.5, 'rust'); wall(g, [-1273.9, 854.8], [-1273.4, 850], [101, 100.4], [103.3, 102.2], 'rubbleDark', 'rubbleDark'); wall(g, [-1273.4, 850], [-1273.3, 845], [100.4, 99.6], [102.2, 101.4], 'rubbleDark', 'rubbleDark'); }
      if (detail < 2) for (const [x, z, a, top] of [[-1277.6, 865.6, .95, 4], [-1278.4, 867.4, .9, 3.3], [-1279, 869.5, .85, 3], [-1280.4, 873.1, .9, 2], [-1281.6, 874.9, 1, 2], [-1283, 877.3, 1, 1.7], [-1285, 879, .8, 1.4], [-1279.4, 862.4, 1.1, 3], [-1281.9, 861.9, 1.2, 2.8]] as const) bush(kit, x, z, 103.5, a, top);
    } });
}
export const bigFronts: Record<number, (h: House) => Front> = { [TILED]: tiled, [CREAM]: cream, [ROUND]: rounded };

