import type { House, P } from './city.ts';
import type { Hole } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { door, made, post, wall, type Run } from './melo616.ts';
import { bridge, coat, gateOn, shut, win } from './nicolau594.ts';
import { poly, rails } from './bandeira540.ts';
import { bush } from './guarda571.ts';
import { climbing } from './augusto581.ts';
import { BACK_YARD, GALLERY_YARD, sunken } from './augustoStreetYard.ts';
import { balcony, box, face, flat, frame, gabled, housed, light, ring, stack, until, type Wall } from './augustoKit.ts';

// The three blocks of flats of Rua Augusto Matos (ticket 558; sources in augusto558.ts): the stepped one with olive galleries, and the white and the ochre one joined end to end.
const GALLERIES = 1397453073, WHITE = 1230986213, OCHRE = 558956585;
export const BLOCK_PLOTS: Record<number, readonly [number, number, number]> = { [GALLERIES]: [-1323.8, 686.6, 20], [WHITE]: [-1264.9, 735.4, 4], [OCHRE]: [-1268.7, 758.8, 4] };
const F = { gal: frame([-1323.8, 686.6], [-1318.18, 705.8]), white: frame([-1265.92, 735.5], [-1275.4, 718.8]), ochre: frame([-1257.47, 750.95], [-1265.85, 735.5]) };
const LW = 19.2, LO = 17.57, D = 12.9;
const PLACED: Record<number, P[]> = {
  [GALLERIES]: ring(F.gal, [[.6, .3], [21.5, .3], [21.5, 1.8], [31.2, 1.8], [31.2, 11.7], [34.2, 11.7], [34.2, 20.2], [24.5, 20.2], [24.5, 12.1], [18.5, 12.1], [18.5, 15.6], [13.6, 15.6], [13.6, 12.1], [.6, 12.1]]),
  [WHITE]: box(F.white, 0, LW, 0, D), [OCHRE]: box(F.ochre, 0, LO, 0, D),
};
const S = { white: [F.white.plane(99.404, 0, .335), F.white.plane(104.402, 0, -.407)], ochre: [F.ochre.plane(101.457, 0, .298), F.ochre.plane(105.505, 0, -.3)] };
const GROUND: Record<number, number[]> = {
  558956585: [88.96, 86.88, 84.8, 88.06],
  1230986213: [86.86, 84.1, 82.41, 84.85],
  1397453073: [77.24, 78.76, 78.86, 79.56, 80.16, 80.35, 80.93, 80.81, 79.8, 79.65, 80.06, 79.97, 79.56, 78.8],
};

export function blockHouse(h: House): House {
  const r = PLACED[h.seed], at = GROUND[h.seed], g = (y: number) => at ? h.seed === GALLERIES ? at : at.map((v, i) => i === 2 || i === 3 && h.seed === WHITE ? 81.7 : v) : r.map(() => y), f = F.gal; // the two long blocks stand with their backs in the sunken yard
  if (h.seed === WHITE) return housed(h, r, 83.9, 5, g(85), 99.2, 101.65, [S.white], { caps: [stack(F.white.at(6, 7.6), 102.8, .4, .6), stack(F.white.at(13.5, 7.6), 102.8, .4, .6)] });
  if (h.seed === OCHRE) return housed(h, r, 86, 5, g(88), 101.4, 103.5, [S.ochre], { caps: [stack(F.ochre.at(6, 7.6), 104.7, .4, .6), stack(F.ochre.at(12, 7.6), 104.7, .4, .6)] });
  const own = housed(h, r, 77, 7, g(79), 91.5, 99.5, [[flat(91.5)],
    [flat(94), until(f, 95, 'u', 8.5, 1)], [flat(97.2), until(f, 98, 'u', 8.5, -1), until(f, 98, 'u', 21.5, 1), until(f, 98, 'v', 12.6, 1)],
    [flat(99.5), until(f, 100, 'u', 13.6, -1), until(f, 100, 'u', 18.5, 1), until(f, 100, 'v', 12, -1)], [flat(94.2), until(f, 95, 'u', 21.5, -1), until(f, 95, 'v', 12.6, 1)]], { finish: 'red' });
  return { ...own, lidar: { ...own.lidar!, openingEaves: 97 } }; // windows up to the highest roof, over the eaves of the wing
}

const painter = (kit: MeshKit) => (m: string) => { kit.material = m; };
const bareOf = (n: number) => Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, [] as Hole[]])) as Record<number, Hole[]>;
/** Lozenges of thin iron between two rails, as on the galleries of the stepped block: six-sided rings that touch at mid-height (panorama J1w-vTP9nvbUrWg2VzjJUQ, heading 245). */
const lozenges = (kit: MeshKit, q: Wall, a: number, b: number, y0: number, y1: number, d: number, detail: number) => {
  if (detail) return rails(q, a, b, y0, y1, d, detail, .22); q.slab(a, b, y1 - .03, y1, d - .018, d + .018); q.slab(a, b, y0 + .02, y0 + .04, d - .01, d + .01);
  const n = Math.max(1, Math.round((b - a) / .38)), w = (b - a) / n, lo = y0 + .04, hi = y1 - .03, mid = (lo + hi) / 2, t = .009, [x0, z0] = q.point(0, 0), [x1, z1] = q.point(0, 1), out = v3(x1 - x0, 0, z1 - z0);
  for (let i = 0; i < n; i++) { const u = a + w * i; for (const [p, r] of [[[u, mid], [u + w * .28, hi]], [[u, mid], [u + w * .28, lo]], [[u + w * .72, hi], [u + w, mid]], [[u + w * .72, lo], [u + w, mid]]] as const) {
    const l = Math.hypot(r[0] - p[0], r[1] - p[1]), du = -(r[1] - p[1]) / l * t, dy = (r[0] - p[0]) / l * t, c = ([[p[0] - du, p[1] - dy], [r[0] - du, r[1] - dy], [r[0] + du, r[1] + dy], [p[0] + du, p[1] + dy]] as const).map(([s, y]) => { const [x, z] = q.point(s, d); return v3(x, y, z); });
    kit.quad(c[0], c[1], c[2], c[3], out); kit.quad(c[0], c[1], c[2], c[3], out.clone().negate()); } }
};
/** Broken marble laid on a bridge: uneven pieces with dark joints between them, over a deck that rises from `y0` to `y1`. */
const marble = (kit: MeshKit, a: P, b: P, half: number, y0: number, y1: number, detail: number) => {
  if (detail) return; const q = face(kit, a, b), nu = Math.round(q.l / .46), nv = Math.round(2 * half / .46), r = (i: number, j: number, k: number) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s) - .5; };
  const at = (i: number, j: number): P => [q.l * (i + (i && i < nu ? r(i, j, 1) * .62 : 0)) / nu, -half + 2 * half * (j + (j && j < nv ? r(i, j, 2) * .62 : 0)) / nv];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], k = r(i, j, 3) * 3 + 1.5;
    for (const s of k < 1 ? [[0, 1, 2], [0, 2, 3]] : k < 1.6 ? [[0, 1, 3], [1, 2, 3]] : [[0, 1, 2, 3]]) { const g = s.map(e => c[e]), mu = g.reduce((t, e) => t + e[0], 0) / g.length, mv = g.reduce((t, e) => t + e[1], 0) / g.length;
      kit.material = ['white', 'limeFaint', 'white', 'limeCream'][Math.floor((r(j, i, s[2]) + .5) * 4) % 4]; kit.fan(g.map(([u, v]) => { const m = mu + (u - mu) * .93, w = mv + (v - mv) * .93, [x, z] = q.point(m, w); return v3(x, y0 + (y1 - y0) * m / q.l + .012, z); }), v3(0, 1, 0)); } }
};
/** Parapet with a rail on it along a balcony and round its ends. */
const perch = (kit: MeshKit, q: Wall, u0: number, u1: number, y: number, up: number, deep: number, colour: string, rail: number, detail: number, ends = true, iron = 'iron', rings = false) => { kit.material = colour; balcony(q, u0, u1, y, up, deep, ends); if (rings && detail < 2) { kit.material = 'limeFaint'; q.slab(u0 - .02, u1 + .02, up, up + .03, deep - .14, deep + .03); }
  const bars = (s: Wall, a: number, b: number, d: number, step: number) => { kit.material = iron; if (rings) lozenges(kit, s, a, b, up + .03, up + rail, d, detail); else rails(s, a, b, up, up + rail, d, detail, step); };
  bars(q, u0 + .05, u1 - .05, deep - .06, .22); if (ends && detail < 2) for (const u of [u0 + .06, u1 - .06]) { const s = face(kit, q.point(u, .02), q.point(u, deep - .06)); bars(s, 0, s.l, 0, .3); } };

/** Cream block of five storeys on a falling garden: a strip of windows and dark brown panels at either end, a panel of the same brown over every balcony door, balconies as wide as the front, a bridge of broken marble to the door. */
function white(h: House): Front {
  const FL = [86.85, 89.55, 92.4, 95.25], brown = 'timberWorn', over = .38, tall: [number, number, number][] = [], holes: Hole[] = [], rowsN = [[84.9, 85.9], [87.94, 88.91], [90.81, 91.74], [93.63, 94.51], [96.45, 97.67]], rowsS = [[88, 88.9], [90.76, 91.5], [93.43, 94.28], [96.18, 97.04]];
  for (const [i, [a, b]] of rowsN.entries()) holes.push(shut(16.9, 18.5, a, b, [1, .9, .3, .7, 0][i])); for (const [i, [a, b]] of rowsS.entries()) holes.push(shut(1, 2.4, a, b, .3 + .2 * (i % 2)));
  for (const [i, y] of FL.entries()) { const top = [89.3, 92, 94.9, 97.6][i]; for (const [a, b, k] of [[3.9, 5.4, .9], [7.05, 8.6, .6], [10.8, 12.3, .4], [13.72, 15.4, .7]]) if (i || a !== 10.8) { holes.push(shut(a, b, y + .05, top - over, (k + i * .23) % 1)); tall.push([a, b, top]); } }
  holes.push(door(11.43, 1.02, 87.14, 89.25, 'limeCream', { pane: 'plain' } as Partial<Hole>));
  const north = [[84.9, 86.1], [87.9, 89.1], [91.2, 92.4], [94.1, 95.2], [96.9, 98.2]].map(([a, b]) => win(5.25, 6.05, a, b, { frame: 'white', grid: [1, 2] })), attic = [win(6.3, 7.5, 99.7, 100.6), win(8.5, 9.7, 99.5, 100.4)];
  const yard = [84.2, 86.95, 89.75, 92.55, 95.35].flatMap(y => [win(6.3, 7.5, y + .95, y + 2.05), win(9.6, 11, y + .95, y + 2.05), win(13.1, 14.6, y + .95, y + 2.05)]);
  return made({ length: LW, floor: h.floor, tops: [86.7, 89.45, 92.3, 95.15, 99.2], holes, more: { ...bareOf(4), 1: [...north, ...attic], 2: yard }, look: { wall: 'limeButter', band: 'limeButter', wide: .04, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1278, 730] }, n = side(1), b = side(2), A = F.white; sunken(kit, BACK_YARD, detail);
      for (const [list, a, c] of [[rowsN, 16.85, 18.55], [rowsS, .95, 2.45]] as const) for (let i = 0; i + 1 < list.length; i++) { on(brown); f.block(a, c, list[i][1] + .12, list[i + 1][0] - .12, 0, .05); }
      on(brown); for (const [a, b, y] of tall) f.block(a - .04, b + .04, y - over + .04, y, 0, .03); for (let i = 0; i < 5; i++) n.block(5.2, 6.1, i ? north[i - 1].y1 + .06 : 83.9, north[i].y0 - .06, 0, .05);
      for (const [i, y] of FL.entries()) for (const [u0, u1] of i ? [[3.5, 15.85]] : [[3.6, 10.2], [12.7, 15.85]]) { perch(kit, f, u0, u1, y, y + .72, 1.4, 'limeCream', .3, detail); if (i > 1) { on('limeCream'); f.slab(9.45, 9.6, y, y + 2.3, 0, 1.1); } }
      // Behind: glazed loggias at the ends of every storey
      for (const y of [84.1, 86.85, 89.65, 92.45, 95.25]) for (const [a, c] of [[2.3, 5.6], [16.4, 18.9]]) { on('limeAsh'); b.slab(a, c, y - .15, y + .95, 0, 1); on('white'); b.slab(a, c, y + 2.3, y + 2.6, 0, 1); b.slab(a, c, y + .95, y + 1, 0, 1.03); const q = face(kit, b.point(a, 1), b.point(c, 1)); on('glass'); b.slab(a + .05, c - .05, y + 1, y + 2.3, .05, .94); light(kit, q, 0, q.l, y + 1, y + 2.3, 0, detail, 'white', .03, 4); }
      gabled(kit, A, S.white[0], S.white[1], { u0: 0, u1: LW, deep: D, ridge: 6.74, out: 1.4, rear: 1.1, lap: .02, end: .9 }, 'tile', 'limeAsh', 'limeFaint');
      // The bridge between white parapets, its floor of broken marble
      const a: P = [-1264.6, 722.6], e = A.at(11.43, -.05); bridge(run, a, e, 1.25, 86.45, 87.12, detail ? 'limeCream' : 'limeSmoke'); marble(kit, a, e, 1.25, 86.45, 87.12, detail);
      for (const s of [-1.35, 1.35]) { const d: P = [(e[0] - a[0]), (e[1] - a[1])], l = Math.hypot(...d), m: P = [-d[1] / l * s, d[0] / l * s]; wall(run, [a[0] + m[0], a[1] + m[1]], [e[0] + m[0] - d[0] / l * 1.3, e[1] + m[1] - d[1] / l * 1.3], [84.5, 84.5], [87.1, 87.75], 'limeCream', 'limeCream'); }
      const c = 'limeSmoke'; wall(run, [-1265.6, 721.1], [-1270.75, 724.2 - 9], [85.2, 84.2], [87.05, 85.6], c, c); wall(run, [-1276.6, 710], [-1271.6, 713.6], [83, 83.9], [84.6, 85.2], c, c); wall(run, [-1279.1, 706.5], [-1276.9, 709.5], [83, 83.2], [84.1, 84.6], c, c); wall(run, [-1262.9, 725.3], [-1259.4, 731.4], [86, 86.6], [87.2, 87.7], c, c);
      if (detail < 2) for (const [x, z, r, y] of [[-1271.2, 720.4, 1.4, 2.8], [-1273.6, 716.5, 1.6, 3.6], [-1266, 729.3, 1.5, 2], [-1264, 731.5, 1.3, 1.7], [-1262.6, 729, 1.2, 1.5], [-1276, 714.6, 1.7, 4.2], [-1281.5, 713, 2.3, 7], [-1284.5, 709.6, 2, 6.4]] as const) bush(kit, x, z, 84.6, r, y);
    } });
}

/** Ochre block, half a storey higher, with brown bands and balconies; grey render behind, glazed loggias in the dark corner. */
function ochre(h: House): Front {
  const FL = [88.95, 91.55, 94.35, 97.2], brown = 'limeUmber', rows = [[90.05, 91.05], [92.8, 93.8], [95.55, 96.5], [98.3, 99.2]], dark = 'limeSteel', slateC = 'slateDark', holes: Hole[] = [];
  for (const [i, [a, b]] of rows.entries()) holes.push(shut(16.1, 17.1, a, b, [.9, .5, .8, .9][i]), shut(3.1, 4.45, a, b, [.9, .9, .3, .8][i]));
  for (const [i, y] of FL.entries()) for (const [a, b, k] of [[12.6, 14.2, .5], [9.6, 11.5, .6], [6.85, 8.1, .8]]) if (i || a !== 9.6) holes.push(shut(a, b, y + .05, [91, 93.7, 96.4, 99.4][i], (k + i * .21) % 1));
  holes.push(door(10.57, .97, 89.17, 91.31, 'white', { pane: 'plain' } as Partial<Hole>));
  const pairs = (u: readonly number[], wide: number) => [88.1, 91.1, 93.85, 96.5].flatMap(y => u.map(a => win(a, a + wide, y, y + .45, { frame: 'white', grid: [1, 1] })));
  const west = [88.4, 91.1, 93.95, 96.8].flatMap(y => [shut(4.9, 6.1, y + .55, y + 1.65, .6), shut(11.85, 12.75, y + .55, y + 1.65, .8)]);
  return made({ length: LO, floor: h.floor, tops: [88.85, 91.5, 94.3, 97.15, 101.3], holes, more: { ...bareOf(4), 2: [...west, ...pairs([7.65, 9.55], .7)], 3: [...pairs([5.9, 6.95], .6), ...rows.map(([a, b]) => shut(10.6, 11.7, a, b, .7))] }, look: { wall: 'limeSmoke', band: 'limeSmoke', wide: .04, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1270, 745] }, w = side(2), s = side(3), A = F.ochre;
      coat(kit, f, 'limeHoney', 0, LO, 87.6, 101.35, holes, .03); on(brown); for (const y of [91.5, 94.3, 97.15]) for (const [a, b] of [[.45, 5.6], [15.25, 17.1]]) f.block(a, b, y - .3, y, .03, .07); for (const [a, b] of [[0, .45], [17.1, LO]]) f.block(a, b, 87.6, 101.35, .03, .08); f.block(0, LO, 87.3, 88.3, .03, .06);
      for (const [i, y] of FL.entries()) { for (const [a, b] of [[11.9, 15.2], [5.65, 9.2]]) perch(kit, f, a, b, y, y + .6, 1.3, brown, .32, detail, true, 'ironPale'); if (i) perch(kit, f, 9.2, 11.9, y, y + .55, 1.1, brown, .3, detail, false, 'ironPale'); }
      for (const q of [w, s]) { on('limeDark'); for (const y of [88.75, 91.55, 94.35, 97.15]) q.block(0, q.l, y - .14, y + .14, 0, .04); }
      // The dark corner at the back
      on(slateC); w.block(13.6, LO, 86, 101.2, 0, .05); s.block(0, 2.35, 86, 101.2, 0, .05); for (const y of [86.3, 89.05, 91.85, 94.7, 97.55]) { light(kit, w, 14, 16.9, y + .85, y + 2.35, y > 95 ? .5 : .1, detail, 'white', -.06, 4); light(kit, s, .35, 1.95, y + .7, y + 2.3, (y * 3) % 1, detail, 'white', -.06, 2); }
      on(slateC); for (const y of [89.05, 91.85, 94.7, 97.55]) { w.slab(1, 4, y - .15, y + .9, 0, 1.1); on('glass'); w.slab(1.05, 3.95, y + .9, y + 2.2, .1, 1.05); on('white'); w.slab(1, 4, y + 2.2, y + 2.3, 0, 1.1); for (const u of [1, 1.97, 2.94, 3.92]) w.slab(u, u + .08, y + .9, y + 2.2, 1.02, 1.1); on(slateC); }
      gabled(kit, A, S.ochre[0], S.ochre[1], { u0: 0, u1: LO, deep: D, ridge: 6.77, out: 1.1, rear: 1, lap: .7, end: .15 }, 'tile', 'limeAsh', 'limeFaint');
      const p = A.at(10.57, -.05), a: P = [-1254.9, 740.1]; bridge(run, a, p, 1, 88.75, 89.15, detail ? 'limeCream' : 'limeSmoke'); marble(kit, a, p, 1, 88.75, 89.15, detail); for (const k of [-1.1, 1.1]) { const d: P = [p[0] - a[0], p[1] - a[1]], l = Math.hypot(...d), m: P = [-d[1] / l * k, d[0] / l * k]; wall(run, [a[0] + m[0], a[1] + m[1]], [p[0] + m[0] - d[0] / l * 1.4, p[1] + m[1] - d[1] / l * 1.4], [87.2, 87.2], [89.15, 89.6], 'limeSmoke', 'limeSmoke'); }
      void dark; if (detail < 2) for (const [u, v, r, y] of [[13.6, -2.4, .9, 1.6], [15.6, -2, 1, 1.9], [7.3, -2.5, .9, 1.2], [4.6, -2.2, .8, 1.1]]) bush(kit, ...A.at(u, v), 88, r, y);
    } });
}

/** Cream block of six and seven storeys: olive parapets round every gallery, an open stair that zigzags up before its tower, a lower wing with an arch painted on its end. */
function galleries(h: House): Front {
  const FL = [81.95, 84.8, 87.7, 90.6], olive = 'oliveGreen', r = h.outline!, LA = F.gal, iron = { frame: 'white', grid: [2, 1] as const };
  const east: Hole[] = [], south: Hole[] = [], wing: Hole[] = [], north: Hole[] = [], yard: Hole[] = [], yardS: Hole[] = [];
  for (const [i, y] of [79.05, ...FL].entries()) {
    east.push(door(.65, .45, y + .05, y + 2.15, 'timberDark'), shut(1.4, 2.95, y + 1.2, y + 2.15, .9), door(4.55, .45, y + .05, y + 2.15, 'timberDark'), shut(5.9, 7.85, y + .7, y + 2.35, .95), shut(10.3, 12.2, y + (i ? .7 : .1), y + 2.35, .95));
    south.push(door(.85, .5, y + .05, y + 2.15, 'timberDark'), shut(2.5, 4, y + 1.2, y + 2.15, .9)); north.push(win(3.2, 4.5, y + 1, y + 2.1, iron), win(7.6, 8.9, y + 1, y + 2.1, iron)); yard.push(...[2, 6, 10, 14.4, 18.4].map(u => shut(u, u + 1.4, y + .9, y + 2.1, (u * .37 + i * .29) % 1))); yardS.push(...[1.6, 6.4].map(u => shut(u, u + 1.4, y + .9, y + 2.1, .6)));
  }
  const y6 = 93.5; east.push(shut(1.4, 2.95, y6 + 1.2, y6 + 2.15, .9), door(4.3, .45, y6 + .05, y6 + 2.15, 'timberDark')); yard.push(shut(10, 11.4, y6 + .9, y6 + 2.1, .6), shut(14.4, 15.8, y6 + .9, y6 + 2.1, .9), shut(18.4, 19.8, y6 + .9, y6 + 2.1, .4));
  const W = [81.9, 84.6, 87.5]; for (const y of W) wing.push(shut(1.2, 2.9, y + .05, y + 2.15, .8), shut(5.4, 7.1, y + .05, y + 2.15, .9)); const face7 = W.map(y => win(5.25, 6, y + 1.7, y + 2.3, { frame: 'white', grid: [1, 1] }));
  return made({ length: 20.9, floor: h.floor, tops: [79, 81.9, 84.75, 87.65, 90.55, 93.45, 97], holes: yard, more: { ...bareOf(r.length), 2: yardS, 3: [...[87.25, 90.05].map(y => win(4.4, 5.4, y, y + .5, { frame: 'white', grid: [1, 1] })), ...FL.slice(1).map(y => shut(7.4, 8.6, y + .9, y + 2, .8))], 5: [86.7, 89.55].map(y => win(1.3, 2.7, y, y + 1)), 6: wing, 7: face7, 8: south, 12: east, 13: north },
    look: { wall: 'limeButter', band: 'limeButter', wide: .04, frame: 'white', stripTop: 93.3 }, // the sixth floor is shorter than the walls below it
    draw: ({ kit, detail }) => {
      const edge = (k: number) => face(kit, r[k], r[(k + 1) % r.length]), on = painter(kit), run: Run = { kit, detail, back: [-1318, 698] }, at = LA.at; sunken(kit, GALLERY_YARD, detail); if (detail === 2) { on('glass'); edge(0).slab(9.6, 19.9, 94.4, 95.5, 0, .1); }
      // Along the yard with U from the southern end: the galleries, the balconies, piers from the ground to the roof
      const q = face(kit, at(24.5, 12.1), at(.6, 12.1)), U = (u: number) => 24.5 - u;
      for (const y of FL) { for (const [a, b, d] of [[U(3.7), U(.5), 1.35], [U(8.3), U(4.2), 1.35], [U(13.6), U(8.3), 1.25], [0, U(18.5), 1.25]]) perch(kit, q, a, b, y, y + .68, d, olive, .45, detail, true, 'iron', true); }
      perch(kit, q, U(13.6), U(8.5), y6, y6 + .68, 1.25, olive, .45, detail, true, 'iron', true); on(olive); for (const [a, b] of [[4.2, 3.7], [5.1, 4.7]]) q.slab(U(a), U(b), 78.4, 94.4, 0, 1.6);
      // Heavy rims of the roofs, each at its own height
      const rim = (a: P, b: P, y0: number, y1: number, out = .5) => { const k = face(kit, a, b); on(olive); k.slab(-out, k.l + out, y0, y1, -.15, out); };
      for (const [u0, v0, u1, v1, y0, y1, o] of [[8.5, 12.1, .6, 12.1, 93.35, 94.5, 1.4], [.6, 12.1, .6, .3, 93.35, 94.5, .5], [.6, .3, 8.5, .3, 93.35, 94.5, .5], [8.5, .3, 21.5, .3, 96.4, 97.5, .6], [21.5, .3, 21.5, 12.1, 96.4, 97.5, .4], [21.5, 12.1, 18.5, 12.1, 96.4, 97.5, 1.3], [13.6, 12.1, 8.5, 12.1, 96.4, 97.5, 1.3], [8.5, 12.1, 8.5, .3, 96.4, 97.5, .4], [21.5, 1.8, 31.2, 1.8, 93.35, 94.5, .5], [31.2, 1.8, 31.2, 12.1, 93.35, 94.5, .5], [31.2, 12.1, 21.5, 12.1, 93.35, 94.5, .9], [34.2, 11.7, 34.2, 20.2, 90.5, 91.75, .5], [34.2, 20.2, 24.5, 20.2, 90.5, 91.75, 1.4], [24.5, 20.2, 24.5, 12.1, 90.5, 91.75, .4], [18.5, 12.1, 18.5, 15.6, 98.6, 99.8, .5], [18.5, 15.6, 13.6, 15.6, 98.6, 99.8, .9], [13.6, 15.6, 13.6, 12.1, 98.6, 99.8, .5]] as const) rim(at(u0, v0), at(u1, v1), y0, y1, o);
      // The walls that rise from one roof to the next
      on('limeButter'); for (const [u0, v0, u1, v1, y0, y1] of [[8.5, 12.1, 8.5, .3, 94, 97.1], [21.5, .3, 21.5, 12.1, 94.2, 97.1], [13.6, 12, 18.5, 12, 97.2, 99.4], [31.2, 12.6, 21.5, 12.6, 91.5, 94.1]] as const) { const k = face(kit, at(u0, v0), at(u1, v1)); k.slab(0, k.l, y0, y1, -.05, .14); }
      // The stair: from a landing at the southern corner up past the tower to each gallery
      const t = edge(10), up = (y: number) => { const a = y - 1.42; on('limeCream'); poly(kit, t, [[0, a - .2], [t.l, y - .2], [t.l, y], [0, a]], 0, 1.35); on(olive); poly(kit, t, [[0, a - .2], [t.l, y - .2], [t.l, y + .68], [0, a + .68]], 1.35, 1.48); on('iron'); climbing(kit, t, 0, t.l, a + .68, y + .68, 1.41, [.25, .45], detail, .3);
        on(olive); t.slab(-1.3, 0, a - .2, a, -1.2, 1.48); t.slab(-1.3, 0, a, a + .68, 1.35, 1.48); t.slab(-1.3, -1.17, a, a + .68, -1.2, 1.35); t.slab(t.l, t.l + 1.3, y - .2, y, -2.3, 1.48); t.slab(t.l, t.l + 1.3, y, y + .68, 1.35, 1.48); t.slab(t.l + 1.17, t.l + 1.3, y, y + .68, -2.2, 1.35); on('iron'); lozenges(kit, t, -1.3, 0, a + .68, a + 1.13, 1.41, detail); lozenges(kit, t, t.l, t.l + 1.3, y + .68, y + 1.13, 1.41, detail); };
      for (const y of [...FL, y6]) up(y); on(olive); t.slab(t.l, t.l + .35, 78.6, 80, 1.1, 1.45);
      const eye = (r0: number, colour: string, d: number) => { on(colour); poly(kit, t, Array.from({ length: 18 }, (_, i) => [t.l / 2 + r0 * Math.cos(i * Math.PI / 9), 97.5 + r0 * Math.sin(i * Math.PI / 9)] as [number, number]), 0, d); }; eye(.72, olive, .05); eye(.58, 'glass', .07);
      // Wing: three trays of balconies on piers over the garage mouths, the olive arch on the wall towards the street
      const w = edge(6), a7 = edge(7); for (const y of W) perch(kit, w, -.2, w.l + .2, y, y + .62, 1.4, olive, .5, detail, true, 'iron', true); on(olive); for (const u of [0, 4.6, 9.3]) w.slab(u, u + .4, 78.3, 90.6, 1, 1.4); for (const u of [.9, 5.3]) gateOn(kit, w, u, u + 3.2, 79, 81.3, 'limeSmoke', detail, 0);
      { const n = detail ? 8 : 18, c: [number, number] = [0, 85.2], R0 = 4.95, H = 4.6, p = (i: number, e: number): [number, number] => { const g = Math.PI / 2 * i / n; return [c[0] + (R0 - e) * Math.sin(g), c[1] + (H - e) * Math.cos(g)]; }; on(olive); for (let i = 0; i < n; i++) poly(kit, a7, [p(i, .6), p(i + 1, .6), p(i + 1, 0), p(i, 0)], 0, .07); a7.block(R0 - .6, R0, 79, 85.2, 0, .07); }
      for (const y of FL.slice(1)) perch(kit, edge(3), 5.5, 9.6, y, y + .68, 1, olive, .45, detail);
      // Bridge from the street to the first gallery, on an olive beam; the walls that hold the street over the yard
      const a: P = [-1296.5, 690.8], b = at(12, 13.3); bridge(run, a, b, .95, 81.15, 81.95, 'limeTan', 'iron'); const k = face(kit, a, b); on(olive); for (const d of [-.95, .95]) poly(kit, k, [[0, 80.55], [k.l, 81.35], [k.l, 82.1], [0, 81.3]], d - .08, d + .08);
      post(run, [-1296.1, 689.7], 80.4, 82.25, 'limeMoss', .16); post(run, [-1296.7, 692], 80.6, 82.25, 'limeMoss', .16);
      const g = 'limeSmoke', line: [P, number][] = [[[-1286.6, 699.4], 83.1], [[-1289.6, 696.5], 82.6], [[-1293.6, 693.6], 82.1], [[-1296.5, 692.2], 81.7]]; for (let i = 0; i + 1 < line.length; i++) { const s = face(kit, line[i][0], line[i + 1][0]); void s; wall(run, line[i][0], line[i + 1][0], [79, 79], [line[i][1], line[i + 1][1]], g, g); on('iron'); rails(s, 0, s.l, Math.max(line[i][1], line[i + 1][1]) + .05, Math.max(line[i][1], line[i + 1][1]) + .8, 0, detail, .2); }
      wall(run, [-1296.1, 689.5], [-1303.9, 680.3], [78, 77.3], [81.6, 79.7], g, g); wall(run, [-1303.9, 680.3], [-1322.5, 685.2], [76.5, 76], [79.6, 77.9], g, g);
      if (detail < 2) for (const [x, z, rr, y] of [[-1304.5, 684.5, 1.6, 4.8], [-1302.2, 686.9, 1.2, 3]] as const) bush(kit, x, z, 78.6, rr, y);
    } });
}
export const blockFronts: Record<number, (h: House) => Front> = { [WHITE]: white, [OCHRE]: ochre, [GALLERIES]: galleries };
