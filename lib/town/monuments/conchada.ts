import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, front, v3, window, type Detail, type Facade, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The burial ground of the Conchada: laid out in 1858 as a walled hexagon with a straight walk
// from its gate to the chapel; the chapel was done in 1872.
// Plans: the project of 1858 (gaps1-246), the town plan of 1934 in lines, which draws every bed,
// and OpenStreetMap for today. Chapel, gate, the counts of Ameal's chapel and the round house: photographs
// of 2016-26; heights: the laser survey of 2024. Guesses: the gates before 1941, the height of the walls,
// the chapel before 1934 (taken to be as it is drawn then), which way the Ameal door looks, and every
// single tomb: they show where tombs stand and how high, never a certain one.
//
// Frame: the middle of the chapel's front 0, z out along the walk to the gate, floor 80.4.

type P = readonly [number, number];
type Ground = (x: number, z: number) => number;
const UP = v3(0, 1, 0);
/** Off the plan of 1934 as it was drawn out for the survey: four pixels to the metre. */
const px = (l: readonly P[]): P[] => l.map(([x, y]) => [-822 + x / 4, -1096 + y / 4]);
/** The walls by their time, from one side of the gate round to the other. */
export const WALLS = {
  first: px([[995, 828], [829, 866], [680, 728], [722, 452], [819, 423], [832, 397], [858, 384], [942, 371], [970, 375], [985, 384], [995, 412], [1115, 389], [1268, 598], [1205, 769], [1031, 819]]),
  y1934: px([[993, 1000], [829, 866], [671, 741], [211, 885], [78, 460], [757, 257], [820, 250], [870, 250], [895, 254], [943, 268], [1010, 306], [1115, 389], [1268, 598], [1205, 769], [1122, 973]]),
  today: [[-547, -860], [-559, -844], [-580, -850], [-589, -839], [-648, -853], [-653, -837], [-679, -829], [-737, -864], [-753, -879], [-770, -876], [-802, -981], [-631, -1033], [-608, -1035], [-595, -1033], [-583, -1029], [-548, -999], [-491, -928], [-533, -876]] as P[]
} as const;
export const BEDS: readonly P[][] = ([
  [[808, 470], [901, 451], [921, 529], [824, 560]], [[927, 444], [1020, 425], [1035, 491], [947, 519]], [[827, 577], [924, 545], [944, 626], [846, 662]], [[950, 534], [1041, 505], [1058, 577], [971, 612]],
  [[852, 680], [947, 642], [970, 718], [876, 750]], [[976, 629], [1064, 593], [1083, 672], [995, 707]], [[878, 763], [971, 731], [992, 809], [905, 833]], [[1000, 720], [1089, 690], [1112, 777], [1020, 801]],
  [[740, 484], [791, 474], [812, 564], [722, 593]], [[1030, 422], [1101, 410], [1137, 457], [1046, 488]], [[1051, 503], [1147, 471], [1185, 521], [1070, 569]], [[718, 612], [815, 582], [834, 668], [699, 723]],
  [[1074, 589], [1198, 537], [1242, 599], [1229, 628], [1097, 675]], [[1100, 686], [1226, 644], [1176, 762], [1122, 775]], [[706, 740], [838, 685], [864, 756], [761, 790]], [[771, 801], [869, 767], [892, 834], [834, 849]]
] as P[][]).map(px);
const WEST = ([[[503, 541], [581, 518], [602, 594], [590, 628], [537, 645]], [[612, 515], [722, 489], [703, 600], [668, 609], [633, 587]], [[428, 717], [530, 682], [551, 747], [446, 778]], [[548, 676], [598, 658], [632, 680], [645, 715], [569, 742]]] as P[][]).map(px);
const LATE: readonly P[][] = [[[-786, -932], [-764, -939], [-757, -917], [-780, -911]], [[-790, -954], [-714, -978], [-710, -968], [-786, -943]]];
/** Where the two other landmarks stand: the first on both plans, the second in the laser survey. */
export const AMEAL: P = [-664.1, -938], ROTUNDA: P = [-770.4, -902.4];
const chance = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const inside = (q: readonly P[], x: number, z: number) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [a, b] = q[i], [d, e] = q[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };

/** A block standing on `y0`: its middle, half its width along `t` and half its depth along `o`. */
function block(kit: MeshKit, x: number, z: number, t: P, w: number, d: number, y0: number, y1: number, lid = true) {
  const o: P = [-t[1], t[0]], c = (a: number, b: number, y: number) => v3(x + t[0] * a * w + o[0] * b * d, y, z + t[1] * a * w + o[1] * b * d);
  kit.quad(c(-1, 1, y0), c(1, 1, y0), c(1, 1, y1), c(-1, 1, y1), v3(o[0], 0, o[1])); kit.quad(c(1, -1, y0), c(-1, -1, y0), c(-1, -1, y1), c(1, -1, y1), v3(-o[0], 0, -o[1]));
  kit.quad(c(1, 1, y0), c(1, -1, y0), c(1, -1, y1), c(1, 1, y1), v3(t[0], 0, t[1])); kit.quad(c(-1, -1, y0), c(-1, 1, y0), c(-1, 1, y1), c(-1, -1, y1), v3(-t[0], 0, -t[1]));
  if (lid) kit.quad(c(-1, -1, y1), c(1, -1, y1), c(1, 1, y1), c(-1, 1, y1), UP);
}
function cross(kit: MeshKit, x: number, z: number, t: P, y: number, h: number, r: number) { block(kit, x, z, t, r, r, y, y + h); block(kit, x, z, t, h * 0.3, r, y + h * 0.6, y + h * 0.6 + 2 * r); }

/** The chapel of 1872: nave, narrower chancel with an eight-sided end, two low aisles. Heights off the laser survey of 2024, the front off
    the council's photographs of April 2026, scaled by its cornice of 12.8 m. */
export const CHAPEL = { half: 5.95, deep: 24.6, nave: 18.6, chancel: 4.75, eaves: 12.5, ridge: 14.1, gable: 14.55, die: 15.95, cross: 18.4, bell: 15.1, aisle: 5.6, lean: 7.7 } as const;
const SKIN: Skin = { wall: 'white', trim: 'limeOld', roof: 'tileOld' };
function chapel(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const { half: H, deep: D, nave: N, chancel: K, eaves: E, ridge: R, gable: G, aisle: A, lean: L } = CHAPEL, leaf = year === 2026 ? 'shutter' : 'door', foot = Math.min(...[[-12, -24], [11.5, -25], [0, -28], [0, 0]].map(([x, z]) => ground(x, z))) - 0.6;
  const quad = (m: string, a: P3, b: P3, c: P3, d: P3, n: P3) => { kit.material = m; kit.quad(v3(...a), v3(...b), v3(...c), v3(...d), v3(...n)); }, tri = (m: string, a: P3, b: P3, c: P3, n: P3) => { kit.material = m; kit.tri(v3(...a), v3(...b), v3(...c), v3(...n)); };
  const f = facade(kit, 0, 0, 0, 1), land = { cellar: false, land: () => -1 } as const, bare = { cellar: false } as const;
  // the front: door under its porch, round light, pediment
  front(f, -1.6, 1.6, foot, 6.4, [{ y: 0.05, t: 2.9, w: 1.08, rise: 1.08, back: leaf, frame: 0.2 }], SKIN, detail, { ...land, n: 1 });
  kit.material = SKIN.wall; f.panel(-H, -1.6, foot, E, 0); f.panel(1.6, H, foot, E, 0); f.panel(-1.6, 1.6, 6.4, E, 0);
  tri(SKIN.wall, [-H, E, 0], [H, E, 0], [0, G - 0.35, 0], [0, 0, 1]); tri(SKIN.wall, [-H, E, -0.7], [H, E, -0.7], [0, G - 0.35, -0.7], [0, 0, -1]);
  const disc = (m: string, r: number, d: number) => { kit.material = m; kit.fan(Array.from({ length: detail ? 10 : 20 }, (_, i, n = detail ? 10 : 20) => f.at(Math.cos(i * 2 * Math.PI / n) * r, 8.45 + Math.sin(i * 2 * Math.PI / n) * r, d)), v3(0, 0, 1)); };
  disc(SKIN.trim, 1.42, 0.05); disc('glass', 1.1, 0.09);
  if (detail < 2) {
    kit.material = SKIN.trim; f.block(-H, H, foot, 1.75, 0, 0.06);
    for (const s of [-1, 1]) { const u = s * (H - 0.6); f.block(u - 0.6, u + 0.6, foot, 1.9, 0, 0.22); f.block(u - 0.52, u + 0.52, 1.9, E - 2.25, 0, 0.16); f.block(u - 0.58, u + 0.58, E - 2.3, E - 2.05, 0, 0.21); f.block(u - 0.66, u + 0.66, E - 2.05, E - 1.8, 0, 0.3); }
    // the porch: a pair of columns before their piers, a small pediment
    for (const s of [-1, 1]) { f.block(s * 1.75 - 0.42, s * 1.75 + 0.42, foot, 1.5, 0, 0.95); f.block(s * 1.75 - 0.3, s * 1.75 + 0.3, 1.5, 4.95, 0, 0.2); turned(kit, s * 1.75, 0.55, [[0.36, 1.5], [0.36, 1.68], [0.28, 1.78], [0.24, 4.65], [0.36, 4.78], [0.36, 4.95]], detail ? 6 : 12); }
    f.block(-2.2, 2.2, 4.95, 5.5, 0, 0.95); f.block(-2.4, 2.4, 5.5, 5.65, 0, 1.12);
    tri(SKIN.trim, [-2.3, 5.65, 1], [2.3, 5.65, 1], [0, 6.6, 1], [0, 0, 1]);
    for (const s of [-1, 1]) quad(SKIN.trim, [s * 2.4, 5.65, 1.12], [0, 6.75, 1.12], [0, 6.75, 0], [s * 2.4, 5.65, 0], [s * 0.4, 1, 0]);
    for (const s of [-1, 1]) quad(SKIN.trim, [s * 2.4, 5.65, 1.12], [0, 6.75, 1.12], [0, 6.6, 1.12], [s * 2.05, 5.65, 1.12], [0, 0, 1]);
    if (detail === 0) spray(f, 0, 5.78, 0.75, 1.02);
    kit.material = SKIN.trim; f.block(-2.3, 2.3, -0.3, 0.05, 0, 1.6);
    if (detail === 0 && year === 2026) { kit.material = leaf; f.block(-1.06, 1.06, 2.82, 2.98, -0.2, -0.08); f.block(-0.05, 0.05, 0.05, 3.9, -0.2, -0.13); }
  }
  // cornice, along the front and down both sides; the two rakes over it
  const out = 0.45;
  kit.material = SKIN.trim; f.block(-H - out, H + out, E - 0.35, E, -0.5, out);
  if (detail < 2) { f.block(-H - 0.3, H + 0.3, E - 0.65, E - 0.35, 0, 0.3); f.block(-H - 0.12, H + 0.12, E - 1.25, E - 0.65, 0, 0.12); f.block(-H - 0.24, H + 0.24, E - 1.4, E - 1.25, 0, 0.24); f.block(-H - 0.16, H + 0.16, E - 1.8, E - 1.4, 0, 0.16); }
  else f.panel(-H, H, E - 1.8, E - 0.35, 0.05);
  for (const s of [-1, 1]) {
    const a: P3 = [s * (H + out), E, out], b: P3 = [0, G, out], lo: P3 = [s * (H + out - 0.9), E, out], bl: P3 = [0, G - 0.45, out], back = (q: P3): P3 => [q[0], q[1], -0.7];
    quad(SKIN.trim, a, b, bl, lo, [0, 0, 1]); quad(SKIN.trim, a, b, back(b), back(a), [s * 0.4, 1, 0]); quad(SKIN.trim, back(a), back(b), back(bl), back(lo), [0, 0, -1]); quad(SKIN.trim, lo, bl, [0, G - 0.45, 0], [lo[0], E, 0], [-s * 0.4, -1, 0]);
    quad(SKIN.trim, a, back(a), [a[0], E - 0.05, -0.7], [a[0], E - 0.05, out], [s, 0, 0]);
  }
  // nave walls and roof
  for (const s of [-1, 1]) {
    const g = facade(kit, s * H, -N / 2, s, 0), at = (z: number) => s > 0 ? -z - N / 2 : z + N / 2;
    const [w0, w1] = [at(-1.3), at(-4.3)].sort((a, b) => a - b), e0 = -N / 2, e1 = N / 2;
    front(g, w0, w1, 7.9, E, [window(8.3, 1.7, 0.55, { frame: 0.2, bars: [2, 3] })], SKIN, detail, { ...land, n: 1 });
    kit.material = SKIN.wall; g.panel(e0, w0, foot, E, 0); g.panel(w1, e1, foot, E, 0); g.panel(w0, w1, foot, 7.9, 0);
    kit.material = SKIN.trim; g.block(e0, e1, E - 0.35, E, 0, out);
    if (detail < 2) { g.block(e0, e1, E - 0.65, E - 0.35, 0, 0.3); g.block(e0, e1, E - 1.4, E - 1.25, 0, 0.2); g.block(e0, e1, E - 1.8, E - 1.4, 0, 0.12); const m = (w0 + w1) / 2; g.block(m - 0.85, m + 0.85, 10.25, 10.4, 0, 0.2); kit.tri(g.at(m - 0.9, 10.4, 0.16), g.at(m + 0.9, 10.4, 0.16), g.at(m, 10.85, 0.16), v3(s, 0, 0)); for (const z of [-0.55, -N + 0.5]) g.block(at(z) - 0.5, at(z) + 0.5, 6.5, E - 1.8, 0, 0.12); }
    quad(SKIN.roof, [s * (H + out), E, -0.7], [s * (H + out), E, -N], [0, R, -N], [0, R, -0.7], [s * 0.25, 1, 0]);
    // the chancel, narrower and a little lower
    const c = facade(kit, s * K, -(N + D) / 2, s, 0), hc = (D - N) / 2, q = E - 0.05;
    kit.material = SKIN.wall; c.panel(-hc, hc, foot, q, 0); kit.material = SKIN.trim; c.block(-hc, hc, q - 0.4, q, 0, 0.3);
    quad(SKIN.roof, [s * (K + 0.3), q, -N], [s * (K + 0.3), q, -D], [0, R - 0.35, -D], [0, R - 0.35, -N], [s * 0.25, 1, 0]);
  }
  // the end: five sides under a low roof of their own
  const end: P[] = [[-4.3, -D], [-2.5, -27.6], [1.9, -27.7], [3.9, -D]], C = E - 0.35;
  for (let i = 0; i < 3; i++) {
    const [a, b] = [end[i], end[i + 1]], n: P3 = [b[1] - a[1], 0, a[0] - b[0]], l = Math.hypot(n[0], n[2]); if (n[0] * (a[0] + b[0]) + n[2] * (a[1] + b[1] + 2 * D) < 0) { n[0] = -n[0]; n[2] = -n[2]; }
    const o = ([x, z]: P, h: number, k: number): P3 => [x + (x + 0.2) * k, h, z + (z + D) * k];
    quad(SKIN.wall, [a[0], foot, a[1]], [b[0], foot, b[1]], [b[0], C, b[1]], [a[0], C, a[1]], n);
    quad(SKIN.trim, o(a, C - 0.35, 0.09), o(b, C - 0.35, 0.09), o(b, C, 0.09), o(a, C, 0.09), n); quad(SKIN.trim, [a[0], C - 0.35, a[1]], [b[0], C - 0.35, b[1]], o(b, C - 0.35, 0.09), o(a, C - 0.35, 0.09), [0, -1, 0]);
    tri(SKIN.roof, o(a, C, 0.09), o(b, C, 0.09), [-0.2, C + 1, -D + 0.01], [n[0] / l * 0.3, 1, n[2] / l * 0.3]);
  }
  kit.material = SKIN.wall; kit.quad(v3(-K, foot, -D), v3(K, foot, -D), v3(K, E, -D), v3(-K, E, -D), v3(0, 0, -1)); tri(SKIN.wall, [-K, E - 0.05, -D], [K, E - 0.05, -D], [0, R - 0.35, -D], [0, 0, -1]);
  // the back wall of the nave rises over both roofs, a cross on its point
  kit.material = SKIN.wall; kit.quad(v3(-H, foot, -N), v3(H, foot, -N), v3(H, E, -N), v3(-H, E, -N), v3(0, 0, -1));
  slab(kit, facade(kit, 0, -N, 0, -1), [[-H - out, E + 0.25], [0, R + 0.35], [H + out, E + 0.25]], [[-H - out, E - 0.35], [0, R - 0.4], [H + out, E - 0.35]], -0.35, 0.05);
  if (detail < 2) { kit.material = 'limeOld'; cross(kit, 0, -N + 0.15, [1, 0], R + 0.3, 1.3, 0.08); }
  // aisles: on the plan of 1934 they begin nine metres behind the front, today almost beside it
  const z0 = year < 1935 ? -9.3 : -1.35, low: Row = window(2.1, 1.5, 0.42, { rise: 0.42, frame: 0.18, bars: [2, 3] });
  for (const s of [-1, 1]) {
    const X = s < 0 ? 12 : 11.3, zb = s < 0 ? -24.4 : -D, w = X - H, x = (z: number) => s * z, g = facade(kit, x(H + w / 2), z0, 0, 1);
    front(g, -w / 2, w / 2, foot, A, [{ y: 0.35, t: 2.6, w: 0.62, rise: 0.6, frame: 0.2, back: leaf }], SKIN, detail, { ...land, n: 1 });
    front(facade(kit, x(X), (z0 + zb) / 2, s, 0), -(z0 - zb) / 2, (z0 - zb) / 2, foot, A, [low], SKIN, detail, { ...bare, n: Math.round((z0 - zb) / 4), land: ground });
    front(facade(kit, x((K + X) / 2), zb, 0, -1), -(X - K) / 2, (X - K) / 2, foot, A, [low], SKIN, detail, { ...bare, n: 1, land: ground });
    // its pediment: a cornice on three sides, an obelisk over the outer corner, an urn on the point; then the lean-to with its two hips
    kit.material = SKIN.trim; g.block(-w / 2, w / 2 + (s > 0 ? 0.3 : 0), A - 0.28, A, 0, 0.32); if (s < 0) g.block(-w / 2 - 0.3, -w / 2, A - 0.28, A, 0, 0.32);
    if (detail < 2) g.block(-w / 2, w / 2, A - 0.75, A - 0.28, 0, 0.14);
    const P0 = A + 1.5, c0 = -w / 2 - (s < 0 ? 0.3 : 0), c1 = w / 2 + (s > 0 ? 0.3 : 0);
    kit.material = SKIN.wall; kit.tri(g.at(c0, A, 0.04), g.at(c1, A, 0.04), g.at(0, P0 - 0.1, 0.04), v3(0, 0, 1)); kit.tri(g.at(c0, A, -0.5), g.at(c1, A, -0.5), g.at(0, P0 - 0.1, -0.5), v3(0, 0, -1));
    if (detail < 2 && year === 2026) { // the light over the leaves
      kit.material = 'glass'; kit.fan(Array.from({ length: 9 }, (_, i) => g.at(Math.cos(i * Math.PI / 8) * 0.52, 2.64 + Math.sin(i * Math.PI / 8) * 0.5, -0.17)), v3(0, 0, 1));
      kit.material = leaf; for (const a of [1, 2]) kit.beam(g.at(0, 2.64, -0.15), g.at(Math.cos(a * Math.PI / 3) * 0.52, 2.64 + Math.sin(a * Math.PI / 3) * 0.5, -0.15), 0.05, 0.04, v3(0, 0, 1)); g.block(-0.6, 0.6, 2.55, 2.66, -0.22, -0.12);
    }
    kit.material = SKIN.trim; slab(kit, g, [[c0, A + 0.02], [0, P0], [c1, A + 0.02]], [[c0 + 0.7, A], [0, P0 - 0.32], [c1 - 0.7, A]], -0.5, 0.32);
    const o = X + 0.25, hf = z0 - 2.6, hb = zb + 2.6, e = A - 0.02, L2 = L + (L - A) / (o - H) * (H - K);
    quad(SKIN.roof, [x(o), e, z0 - 0.1], [x(o), e, -N], [x(H), L, -N], [x(H), L, hf], [s * 0.4, 1, 0]);
    quad(SKIN.roof, [x(o), e, -N], [x(o), e, zb - 0.25], [x(K), L2, hb], [x(K), L2, -N], [s * 0.4, 1, 0]);
    tri(SKIN.roof, [x(o), e, zb - 0.25], [x(K), e, zb - 0.25], [x(K), L2, hb], [0, 1, -0.6]); tri(SKIN.roof, [x(o), e, z0 - 0.1], [x(H), e, z0 - 0.1], [x(H), L, hf], [0, 1, 0.6]);
    if (detail < 2) {
      const q = x(X - 0.15), z = z0 - 0.1; urn(kit, x(H + w / 2), P0 - 0.05, z, 1.05, detail);
      kit.material = 'stoneOld'; block(kit, q, z, [1, 0], 0.34, 0.34, A, A + 0.35); turned(kit, q, z, [[0.4, A + 0.35], [0.4, A + 0.5], [0.3, A + 0.6], [0.17, A + 1.5], [0.02, A + 1.7]], 4, Math.PI / 4);
    }
  }
  // urns on the front and at the back; the bell in its arch over the left wall, where the laser survey has it too
  if (detail < 2) for (const [u, z] of [[-5, -0.35], [5, -0.35]] as const) urn(kit, u, E + 0.35, z, 2.15, detail, SKIN.trim);
  if (detail < 2) for (const u of [-H + 0.2, H - 0.2]) urn(kit, u, E + 0.3, -N + 0.15, 1.9, detail);
  kit.material = 'limeOld';
  const b = facade(kit, -H + 0.1, -3, -1, 0), B = CHAPEL.bell, spring = B - 0.85, n = [8, 5, 3][detail], arc = (q: number): P[] => Array.from({ length: n + 1 }, (_, i): P => [-Math.cos(i * Math.PI / n) * q, spring + Math.sin(i * Math.PI / n) * q]);
  for (const s of [-1, 1]) {
    slab(kit, b, [[s * 0.8, E - 0.1], [s * 0.8, spring]], [[s * 0.42, E - 0.1], [s * 0.42, spring]], -0.28, 0.28);
    slab(kit, b, [[s * 1.45, E - 0.1], [s * 1.38, E + 0.3], [s * 1.02, E + 0.85], [s * 1.02, spring]], [[s * 0.8, E - 0.1], [s * 0.8, E + 0.3], [s * 0.8, E + 0.85], [s * 0.8, spring]], -0.24, 0.24);
  }
  slab(kit, b, arc(0.85), arc(0.42), -0.28, 0.28);
  if (detail < 2) { const c = b.at(0, 0, 0); kit.material = 'bronze'; turned(kit, c.x, c.z, [[0.3, spring - 0.75], [0.2, spring - 0.5], [0.16, spring - 0.15], [0.04, spring]], detail ? 6 : 10); kit.material = 'timber'; b.block(-0.45, 0.45, spring, spring + 0.1, -0.05, 0.05); }
  crown(kit, f, detail);
}
/** The carving over the pediment: two pairs of scrolls with sprays between them, a block with a skull, the cross; and the winged hourglass below. */
function crown(kit: MeshKit, f: Facade, detail: Detail) {
  const { eaves: E, gable: G, die, cross: top, half } = CHAPEL, rake = (u: number) => G - 0.05 - Math.abs(u) * (G - E) / (half + 0.45);
  kit.material = SKIN.trim;
  const line: P[] = detail === 2 ? [[3.8, 13.7], [3.3, 14.35], [1.5, 15.35], [0.5, 15.4]] : [[3.8, 13.75], [3.72, 14.3], [3.4, 14.5], [3, 14.55], [2.5, 14.8], [2, 15.12], [1.5, 15.36], [1, 15.42], [0.5, 15.3]];
  for (const s of [-1, 1]) slab(kit, f, line.map(([u, y]): P => [s * u, y]), line.map(([u]): P => [s * u, rake(u)]), -0.45, -0.05);
  for (const [w, y0, y1, d0, d1] of [[0.52, G - 0.3, die - 0.2, -0.5, 0.06], [0.66, die - 0.2, die, -0.6, 0.18]] as const) slab(kit, f, [[-w, y1], [w, y1]], [[-w, y0], [w, y0]], d0, d1);
  if (detail === 2) return;
  f.block(-0.62, 0.62, G - 0.15, G + 0.3, -0.5, 0.12);
  const c = f.at(0, 0, -0.2); turned(kit, c.x, c.z, [[0.55, die], [0.42, die + 0.12], [0.2, die + 0.55], [0.24, die + 0.62], [0.12, die + 0.72]], 4, Math.PI / 4);
  kit.material = 'stoneOld'; cross(kit, c.x, c.z, [1, 0], die + 0.68, top - die - 0.68, 0.075);
  if (detail === 1) return;
  kit.material = SKIN.trim;
  for (const s of [-1, 1]) {
    // the moulding along the back of the scroll, and its two curls
    const back = line.slice(2, 8); slab(kit, f, back.map(([u, y]): P => [s * u, y]), back.map(([u, y]): P => [s * u, y - 0.13]), -0.05, 0.05);
    curl(kit, f, s * 3.36, 14.05, 0.45, s, 0.6 * Math.PI); curl(kit, f, s * 1.02, 14.95, 0.44, -s, 0.5 * Math.PI);
    for (const [u, y, a, l] of [[2.75, 14.05, 2.7, 0.5], [2.45, 14.2, 2.2, 0.45], [2.3, 14.05, 3, 0.5], [2, 14.4, 2.3, 0.5], [1.85, 14.2, 2.9, 0.5], [1.6, 14.6, 1.9, 0.42]] as const) petal(kit, f, s * u, y, s > 0 ? a : Math.PI - a, l, 0.11, -0.05, 0.09);
  }
  // the skull over its bones
  const y = (G + die) / 2 + 0.12;
  for (const s of [-1, 1]) kit.beam(f.at(-0.32, y - s * 0.17 - 0.08, 0.1), f.at(0.32, y + s * 0.17 - 0.08, 0.1), 0.07, 0.07, v3(0, 0, 1), [true, true]);
  dome(kit, f, 0, y + 0.06, 0.19, 0.06, 0.2); f.block(-0.09, 0.09, y - 0.2, y - 0.04, 0.06, 0.19);
  kit.material = 'dark'; for (const s of [-1, 1]) f.panel(s * 0.075 - 0.035, s * 0.075 + 0.035, y - 0.01, y + 0.06, 0.262);
  // the winged hourglass
  const w = 13.05; kit.material = SKIN.trim;
  for (const h of [-0.36, 0.36]) f.block(-0.24, 0.24, w + h - 0.045, w + h + 0.045, 0, 0.17);
  for (const s of [-1, 1]) { f.block(s * 0.2 - 0.025, s * 0.2 + 0.025, w - 0.33, w + 0.33, 0, 0.12); slab(kit, f, [[-0.15, w + s * 0.32], [0, w + s * 0.3], [0.15, w + s * 0.32]], [[-0.03, w], [0, w], [0.03, w]], 0, 0.13); for (let i = 0; i < 5; i++) { const a = 0.75 - i * 0.36; petal(kit, f, s * 0.26, w + 0.12 - i * 0.05, s > 0 ? a : Math.PI - a, 0.72 - i * 0.05, 0.1, 0, 0.12); } }
}
/** A spray of five leaves out of one point. */
function spray(f: Facade, u: number, y: number, l: number, d: number) { f.kit.material = SKIN.trim; for (const a of [0.12, 0.8, Math.PI / 2, Math.PI - 0.8, Math.PI - 0.12]) petal(f.kit, f, u, y, a, l * (Math.abs(a - Math.PI / 2) < 0.1 ? 0.7 : 0.9 - 0.25 * Math.sin(a)), 0.08, d, 0.09); }
/** One leaf or feather: from (u, y) the way `a` goes, raised along its middle. */
function petal(kit: MeshKit, f: Facade, u: number, y: number, a: number, l: number, w: number, d: number, up: number) {
  const c = Math.cos(a), s = Math.sin(a), p = (t: number, o: number, h: number) => f.at(u + c * t * l - s * o, y + s * t * l + c * o, d + h), out = v3(0, 0, 1), mid = p(0.6, 0, up);
  for (const k of [-1, 1]) { kit.tri(p(0, 0, 0.02), p(0.6, k * w, 0.02), mid, out); kit.tri(p(0.6, k * w, 0.02), p(1, 0, 0.02), mid, out); }
}
/** A scroll that winds in from its rim to a boss. */
function curl(kit: MeshKit, f: Facade, u: number, y: number, r: number, s: number, from: number) {
  const n = 22, turn = Math.PI * 3.4, a = (i: number) => from + s * turn * i / n, q = (i: number) => r * (1 - 0.78 * i / n), arm = (k: number): P[] => Array.from({ length: n + 1 }, (_, i): P => [u + Math.cos(a(i)) * q(i) * k, y + Math.sin(a(i)) * q(i) * k]);
  slab(kit, f, arm(1), arm(0.76), -0.05, 0.08); dome(kit, f, u, y, 0.1, -0.05, 0.14);
}
/** Half an egg on the wall. */
function dome(kit: MeshKit, f: Facade, u: number, y: number, r: number, d: number, up: number) {
  const n = 8, p = (i: number, k: number) => { const a = i * 2 * Math.PI / n, c = Math.cos(k), s = Math.sin(k); return f.at(u + Math.cos(a) * r * c, y + Math.sin(a) * r * c, d + up * s); };
  for (let i = 0; i < n; i++) { const m = (i + 0.5) * 2 * Math.PI / n, o = f.at(Math.cos(m), Math.sin(m), 1).sub(f.at(0, 0, 0)); kit.quad(p(i, 0), p(i + 1, 0), p(i + 1, 0.8), p(i, 0.8), o); kit.tri(p(i, 0.8), p(i + 1, 0.8), p(i, Math.PI / 2), o); }
}
/** A body between two lines on a wall, `a` the outer one, from depth d0 to d1. */
function slab(kit: MeshKit, f: Facade, a: readonly P[], b: readonly P[], d0: number, d1: number) {
  const zero = f.at(0, 0, 0), way = (u: number, y: number, d: number) => f.at(u, y, d).sub(zero), at = (q: P, d: number) => f.at(q[0], q[1], d);
  for (let i = 0; i + 1 < a.length; i++) {
    for (const [d, s] of [[d1, 1], [d0, -1]] as const) kit.quad(at(a[i], d), at(a[i + 1], d), at(b[i + 1], d), at(b[i], d), way(0, 0, s));
    const ox = (a[i][0] + a[i + 1][0] - b[i][0] - b[i + 1][0]) / 2, oy = (a[i][1] + a[i + 1][1] - b[i][1] - b[i + 1][1]) / 2;
    for (const [l, s] of [[a, 1], [b, -1]] as const) kit.quad(at(l[i], d0), at(l[i + 1], d0), at(l[i + 1], d1), at(l[i], d1), way(ox * s, oy * s, 0));
  }
  for (const [i, j] of [[0, 1], [a.length - 1, a.length - 2]]) kit.quad(at(a[i], d0), at(a[i], d1), at(b[i], d1), at(b[i], d0), way(a[i][0] - a[j][0], a[i][1] - a[j][1], 0));
}
type P3 = [number, number, number];
function urn(kit: MeshKit, x: number, y: number, z: number, h: number, detail: Detail, matter = 'stoneOld') { kit.material = matter; block(kit, x, z, [1, 0], h * 0.25, h * 0.25, y - 0.1, y + h * 0.28); turned(kit, x, z, [[h * 0.1, y + h * 0.28], [h * 0.1, y + h * 0.4], [h * 0.27, y + h * 0.65], [h * 0.27, y + h * 0.75], [h * 0.14, y + h * 0.82], [h * 0.1, y + h * 0.95], [0.01, y + h]], detail ? 5 : 9); }

/** The burial chapel of the counts of Ameal, 1890: eight-sided, pointed arches, pinnacles, a stone spire with a
    figure of Our Lady. Widths from the plan of 1934, heights from a photograph by them, to half a metre. */
function ameal(kit: MeshKit, at: P, t: P, y: number, detail: Detail) {
  const o: P = [-t[1], t[0]], N = detail === 2 ? 6 : 8, ph = Math.atan2(o[1], o[0]), ring = (m: string, l: [number, number][]) => { kit.material = m; turned(kit, at[0], at[1], l.map(([r, h]) => [r, y + h]), N, ph + Math.PI / 8); };
  ring('stoneOld', [[3.35, -0.5], [3.35, 0.35], [2.95, 0.55], [2.8, 0.75], [2.8, 4.2], [2.98, 4.35], [2.98, 4.6], [1.95, 5.1]]);
  ring('limeAsh', [[1.95, 4.4], [1.95, 5.9], [2.1, 6], [2.1, 6.2], [1.72, 6.3]]);
  ring('stoneDark', [[1.74, 6.25], [0.95, 8.9], [0.36, 11.2], [0.5, 11.3], [0.5, 11.5], [0.3, 11.6]]);
  if (detail < 2) for (const h of [7.4, 8.6, 9.7, 10.6]) { const r = 1.74 - (h - 6.25) * 0.279 + 0.08; ring('stoneOld', [[r - 0.12, h - 0.12], [r + 0.08, h], [r - 0.12, h + 0.08]]); }
  // the figure: plain, in a few folds, the child on her arm
  kit.material = 'stone'; turned(kit, at[0], at[1], [[0.4, y + 11.6], [0.36, y + 12.1], [0.27, y + 12.7], [0.33, y + 13.05], [0.24, y + 13.25], [0.1, y + 13.35], [0.15, y + 13.45], [0.15, y + 13.62], [0.03, y + 13.75]], [10, 6, 4][detail]);
  if (detail === 2) return;
  { const c: P = [at[0] + t[0] * 0.24 + o[0] * 0.14, at[1] + t[1] * 0.24 + o[1] * 0.14]; turned(kit, c[0], c[1], [[0.12, y + 12.65], [0.15, y + 12.9], [0.08, y + 13.08], [0.1, y + 13.16], [0.1, y + 13.25], [0.02, y + 13.33]], detail ? 5 : 8); }
  const spike = (x: number, z: number, y0: number, y1: number, r: number) => { kit.material = 'stoneOld'; turned(kit, x, z, [[r, y + y0], [r, y + y1 - 1.1], [r * 1.35, y + y1 - 1.05], [r * 0.9, y + y1 - 0.9], [0.05, y + y1 - 0.2], [0.13, y + y1 - 0.12], [0.02, y + y1]], 4, Math.PI / 4); };
  for (let i = 0; i < 8; i++) { const a = ph + Math.PI / 8 + i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); spike(at[0] + c * 2.95, at[1] + s * 2.95, -0.4, 6.1, 0.26); spike(at[0] + c * 1.98, at[1] + s * 1.98, 5, 8.2, 0.16); }
  // four gabled fronts; the door in the one to the walk, blind windows in the others and between
  for (let i = 0; i < 8; i++) {
    const a = ph + i * Math.PI / 4, n: P = [Math.cos(a), Math.sin(a)], q: P = [n[1], -n[0]], main = i % 2 === 0, k = main ? 3.05 : 2.8 * Math.cos(Math.PI / 8), p = (u: number, h: number, d: number) => v3(at[0] + n[0] * (k + d) + q[0] * u, y + h, at[1] + n[1] * (k + d) + q[1] * u), N3 = v3(n[0], 0, n[1]);
    if (main) {
      kit.material = 'limeAsh'; kit.quad(p(-1.1, -0.4, 0), p(1.1, -0.4, 0), p(1.1, 4.9, 0), p(-1.1, 4.9, 0), N3); kit.tri(p(-1.1, 4.9, 0), p(1.1, 4.9, 0), p(0, 7.2, 0), N3); kit.tri(p(-1.22, 4.75, -1.3), p(1.22, 4.75, -1.3), p(0, 7.32, -1.3), v3(-n[0], 0, -n[1]));
      kit.material = 'stoneOld'; for (const s of [-1, 1]) { kit.quad(p(s * 1.1, -0.4, 0), p(s * 1.1, -0.4, -1.3), p(s * 1.1, 4.9, -1.3), p(s * 1.1, 4.9, 0), v3(q[0] * s, 0, q[1] * s)); kit.quad(p(s * 1.22, 4.75, 0.1), p(0, 7.32, 0.1), p(0, 7.32, -1.3), p(s * 1.22, 4.75, -1.3), v3(q[0] * s, 0.5, q[1] * s)); kit.quad(p(s * 1.22, 4.75, 0.1), p(0, 7.32, 0.1), p(0, 7.02, 0.1), p(s * 1.08, 4.75, 0.1), N3); }
      const e = p(0, 0, -0.1); cross(kit, e.x, e.z, q, y + 7.2, 0.8, 0.06);
      for (const [m, r, d] of [['stoneOld', 0.5, 0.05], ['glass', 0.34, 0.09]] as const) { kit.material = m; kit.fan(Array.from({ length: 12 }, (_, j) => p(Math.cos(j * Math.PI / 6) * r, 4.5 + Math.sin(j * Math.PI / 6) * r, d)), N3); }
    }
    const lancet = (m: string, w: number, sill: number, spring: number, top: number, d: number, rim = true) => {
      const arc = [1, 0.92, 0.72, 0.4].map((v, j) => [v * w, spring + (top - spring) * [0, 0.35, 0.68, 0.9][j]] as P), line: P[] = [[-w, sill], [w, sill], ...arc, [0, top], ...arc.slice().reverse().map(([u, h]): P => [-u, h])];
      kit.material = m; kit.fan(line.map(([u, h]) => p(u, h, d)), N3); if (!rim) return;
      const mid = (sill + spring) / 2; line.forEach(([u, h], k) => { const [u1, h1] = line[(k + 1) % line.length], x = (u + u1) / 2, z = (h + h1) / 2 - mid; if (Math.abs(u - u1) + Math.abs(h - h1) > 0.001) kit.quad(p(u, h, d), p(u1, h1, d), p(u1, h1, -0.02), p(u, h, -0.02), v3(q[0] * x, z, q[1] * x)); });
    };
    if (main) { lancet('stoneOld', 0.85, 0, 2.1, 3.7, 0.06); lancet(i === 0 ? 'door' : 'dark', 0.52, i ? 1 : 0.1, 2, 3, 0.085, false); if (!detail) for (const s of [-1, 1]) { const c = p(s * 0.78, 0, 0.18); kit.material = 'stoneOld'; turned(kit, c.x, c.z, [[0.16, y], [0.16, y + 0.5], [0.09, y + 0.6], [0.09, y + 1.9], [0.17, y + 2.1]], 7); } }
    else { lancet('stoneOld', 0.5, 1.1, 2.6, 3.7, 0.05); lancet('dark', 0.33, 1.3, 2.6, 3.4, 0.075, false); }
  }
}

/** A round burial house in the western corner, not yet on the plan of 1934: pairs of pilasters, a ring of small
    columns, a lantern and a dome. Its steps off the laser survey of 2024, the rest from photographs of 2016-17. */
function rotunda(kit: MeshKit, at: P, t: P, y: number, detail: Detail) {
  const o: P = [-t[1], t[0]], n = [32, 16, 10][detail], ph = Math.atan2(o[1], o[0]) + Math.PI / n, r = 3.35, c = 7.2, ring = (m: string, l: [number, number][]) => { kit.material = m; turned(kit, at[0], at[1], l.map(([a, h]) => [a, y + h]), n, ph); };
  ring('stone', [[r + 0.3, -0.5], [r + 0.3, 0.3], [r, 0.4], [r, c - 0.7], [r + 0.15, c - 0.65], [r + 0.15, c - 0.3], [r + 0.6, c - 0.15], [r + 0.6, c + 0.05], [2, c + 0.45]]);
  ring('stoneOld', [[1.5, c + 0.4], [1.5, c + 1.75]]);
  ring('stone', [[1.75, c + 1.7], [1.75, c + 1.95], [2.35, c + 2.1], [2.35, c + 2.25], [1.55, c + 2.4], [1.55, c + 3.25], [1.75, c + 3.32], [1.75, c + 3.45], [1.3, c + 3.5]]);
  ring('stoneOld', [[1.3, c + 3.45], [1.2, c + 3.95], [0.95, c + 4.4], [0.55, c + 4.7], [0.25, c + 4.8], [0.18, c + 5.05], [0.04, c + 5.2]]);
  if (detail === 2) return;
  kit.material = 'iron'; cross(kit, at[0], at[1], t, y + c + 5.1, 1.3, 0.035);
  const spoke = (a: number): [P, P] => { const u: P = [o[0] * Math.cos(a) + t[0] * Math.sin(a), o[1] * Math.cos(a) + t[1] * Math.sin(a)]; return [u, [u[1], -u[0]]]; };
  kit.material = 'stone';
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) * Math.PI / 6; if (Math.cos(a) > 0.9) continue; for (const s of [-0.1, 0.1]) { const [u, v] = spoke(a + s); block(kit, at[0] + u[0] * (r + 0.05), at[1] + u[1] * (r + 0.05), v, 0.23, 0.15, y + 0.35, y + c - 0.68, false); } }
  for (let i = 0; i < 10; i++) { const [u] = spoke((i + 0.5) * Math.PI / 5); turned(kit, at[0] + u[0] * 1.72, at[1] + u[1] * 1.72, [[0.15, y + c + 0.4], [0.13, y + c + 1.75]], detail ? 4 : 7); }
  kit.material = 'glass'; for (let i = 0; i < 8; i++) { const [u, v] = spoke(i * Math.PI / 4); block(kit, at[0] + u[0] * 1.53, at[1] + u[1] * 1.53, v, 0.22, 0.04, y + c + 2.55, y + c + 3.15); }
  const f = (u: number, h: number, d: number) => v3(at[0] + o[0] * (r + d) + t[0] * u, y + h, at[1] + o[1] * (r + d) + t[1] * u), put = (u: number, w: number, d: number, k: number, y0: number, y1: number) => { const p = f(u, 0, d); block(kit, p.x, p.z, t, w, k, y + y0, y + y1); };
  kit.material = 'stone'; for (const s of [-1, 1]) put(s * 1.05, 0.2, 0, 0.2, 0.3, 4.3); put(0, 1.35, 0.02, 0.26, 4.3, 4.7);
  kit.tri(f(-1.4, 4.7, 0.3), f(1.4, 4.7, 0.3), f(0, 5.35, 0.3), v3(o[0], 0, o[1])); for (const s of [-1, 1]) kit.quad(f(s * 1.4, 4.7, 0.3), f(0, 5.35, 0.3), f(0, 5.35, -0.5), f(s * 1.4, 4.7, -0.5), v3(t[0] * s * 0.4, 1, t[1] * s * 0.4));
  kit.material = 'dark'; put(0, 0.85, 0, 0.05, 0.35, 4.3); kit.material = 'stoneOld'; put(0, 1.7, 0.55, 0.55, -0.4, 0.22);
}

/** A tomb the height of a small room, or a low slab. Which is where is made up. */
function tomb(kit: MeshKit, x: number, z: number, t: P, w: number, d: number, h: number, k: number, ground: Ground, detail: Detail) {
  const y = ground(x, z), m = chance(k, 1), o: P = [-t[1], t[0]];
  kit.material = m < 0.4 ? 'limeOld' : m < 0.75 ? 'stone' : 'stoneOld';
  block(kit, x, z, t, w, d, y - 0.5, y + h, m > 0.7);
  const at = (a: number, b: number, up: number) => v3(x + t[0] * a + o[0] * b, y + up, z + t[1] * a + o[1] * b), e = 0.12;
  if (m <= 0.7) { // a gable to the walk
    const top = h + w * 0.75;
    kit.tri(at(-w - e, d + e, h), at(w + e, d + e, h), at(0, d + e, top), v3(o[0], 0, o[1])); kit.tri(at(-w - e, -d, h), at(w + e, -d, h), at(0, -d, top), v3(-o[0], 0, -o[1]));
    kit.quad(at(-w - e, d + e, h), at(0, d + e, top), at(0, -d, top), at(-w - e, -d, h), v3(-t[0], 1, -t[1])); kit.quad(at(w + e, d + e, h), at(0, d + e, top), at(0, -d, top), at(w + e, -d, h), v3(t[0], 1, t[1]));
  } else if (detail === 0) block(kit, x, z, t, w + 0.14, d + 0.14, y + h - 0.35, y + h - 0.1);
  if (detail) return;
  const f = at(0, d, 0); kit.material = 'iron'; block(kit, f.x, f.z, t, Math.min(0.45, w * 0.5), 0.05, y, y + 2);
  kit.material = 'stone'; const c = at(0, d - 0.1, 0); cross(kit, c.x, c.z, t, y + (m <= 0.7 ? h + w * 0.7 : h), 0.7, 0.05);
}
function tombs(kit: MeshKit, bed: readonly P[], b: number, share: (along: boolean) => number, graves: number, ground: Ground, detail: Detail) {
  const cx = bed.reduce((s, p) => s + p[0], 0) / bed.length, cz = bed.reduce((s, p) => s + p[1], 0) / bed.length;
  bed.forEach((p, i) => {
    const q = bed[(i + 1) % bed.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor((l - 0.6) / 2.9), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l;
    const out = (cx - p[0]) * -dz + (cz - p[1]) * dx > 0 ? -1 : 1, t: P = [dx * out, dz * out], o: P = [-t[1], t[0]], main = b < 8 && Math.abs((p[0] + q[0]) / 2) < 5.5 && Math.abs(dz) > 0.9;
    for (let j = 0; j < n; j++) {
      const k = b * 1000 + i * 100 + j, s = (j + 0.5) * l / n; if (chance(k, 7) > share(main)) continue;
      const w = 1.1 + 0.3 * chance(k, 2), d = 1.25 + 0.35 * chance(k, 3), h = 2.5 + 1.3 * chance(k, 4);
      const x = p[0] + dx * s - o[0] * d, z = p[1] + dz * s - o[1] * d;
      if (j === 0 && i % 2 || !inside(bed, x - o[0] * 0.5, z - o[1] * 0.5)) continue; // one side keeps the corner
      tomb(kit, x, z, t, w, d, h, k, ground, detail);
    }
  });
  if (detail) return;
  const t: P = [1, 0], xs = bed.map(p => p[0]), zs = bed.map(p => p[1]), deep = 4;
  for (let x = Math.min(...xs) + deep, i = 0; x < Math.max(...xs) - deep; x += 1.9, i++) for (let z = Math.min(...zs) + deep, j = 0; z < Math.max(...zs) - deep; z += 3.1, j++) {
    const k = b * 5000 + i * 60 + j; if (chance(k, 9) > graves || ![[-deep, 0], [deep, 0], [0, -deep], [0, deep]].every(([a, c]) => inside(bed, x + a, z + c))) continue;
    const y = ground(x, z), h = 0.3 + 0.35 * chance(k, 5); kit.material = chance(k, 6) < 0.6 ? 'limeOld' : 'stoneOld'; block(kit, x, z, t, 0.5, 1.05, y - 0.3, y + h);
    if (chance(k, 8) < 0.5) cross(kit, x, z - 0.9, t, y + h, 0.9, 0.06);
  }
}

/** The wall, level by lengths; where the hill falls away outside it also holds the ground. */
function wall(kit: MeshKit, line: readonly P[], h: number, ground: Ground, detail: Detail, inner: (x: number, z: number) => boolean) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / (detail === 2 ? 24 : 7))), t: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], o: P = [-t[1], t[0]];
    for (let j = 0; j < n; j++) {
      const s = (j + 0.5) * l / n, x = p[0] + t[0] * s, z = p[1] + t[1] * s, side = inner(x + o[0] * 1.5, z + o[1] * 1.5) ? 1 : -1, half = l / n / 2;
      const g = [-half, 0, half].map(a => ground(x + t[0] * a, z + t[1] * a)), g2 = [-half, 0, half].map(a => ground(x + t[0] * a + o[0] * 2.5 * side, z + t[1] * a + o[1] * 2.5 * side));
      const top = Math.max(g[0], g[1], g[2], g2[1]) + h, foot = Math.min(...g, ...[-half, half].map(a => ground(x + t[0] * a - o[0] * 0.6 * side, z + t[1] * a - o[1] * 0.6 * side))) - 0.4;
      kit.material = 'limeAsh'; block(kit, x, z, t, half + 0.02, 0.2, foot, top - 0.12, false);
      kit.material = 'limeGrey'; block(kit, x, z, t, half + 0.02, detail ? 0.2 : 0.26, top - 0.12, top);
    }
  }
}

/** The gate of today: two high piers, walls that sink in a curve to the railings, wrought iron over the way.
    `a` and `b` are the wall's ends on its left and right as seen from outside. */
function gate(kit: MeshKit, a: P, b: P, ground: Ground, detail: Detail, style: 'plain' | 'iron' | 'angel') {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o: P = [-t[1], t[0]], y = ground(...m);
  const at = (u: number, up: number, d = 0) => v3(m[0] + t[0] * u + o[0] * d, y + up, m[1] + t[1] * u + o[1] * d), put = (u: number, w: number, d: number, y0: number, y1: number) => { const p = at(u, 0); block(kit, p.x, p.z, t, w, d, y + y0, y + y1); };
  const finial = (u: number, up: number, s: number) => { const p = at(u, 0); turned(kit, p.x, p.z, [[0.32 * s, y + up], [0.2 * s, y + up + 0.25 * s], [0.34 * s, y + up + 0.6 * s], [0.3 * s, y + up + 1 * s], [0.05, y + up + 1.45 * s]], detail ? 5 : 8); };
  if (style === 'plain') {
    for (const s of [-1, 1]) { kit.material = 'stone'; put(s * 2.05, 0.35, 0.35, -0.5, 3.1); put(s * 2.05, 0.45, 0.45, 3.1, 3.35); finial(s * 2.05, 3.35, 0.6); if (l > 4.9) { kit.material = 'limeAsh'; put(s * (l / 4 + 1.2), (l / 2 - 2.4) / 2, 0.2, -0.5, 2.3); } }
    if (detail < 2) { kit.material = 'iron'; for (let i = -8; i <= 8; i++) put(i * 0.2, 0.025, 0.025, 0.1, 2.5); put(0, 1.7, 0.03, 0.3, 0.38); put(0, 1.7, 0.03, 2.3, 2.38); }
    return;
  }
  for (const s of [-1, 1]) {
    kit.material = 'stoneOld';
    put(s * 2.45, 0.7, 0.7, -0.5, 0.7); put(s * 2.45, 0.6, 0.6, 0.7, 5.2); put(s * 2.45, 0.85, 0.85, 5.2, 5.5); put(s * 2.45, 0.42, 0.42, 5.5, 6.2); finial(s * 2.45, 6.2, 0.95);
    // the wing: a quarter of a hollow curve
    const n = [8, 4, 2][detail], top = (k: number) => { const c = k / n; return 2.7 + 2.1 * (1 - Math.sin(c * Math.PI / 2)); };
    for (let k = 0; k < n; k++) {
      const u0 = s * (3.05 + 3.6 * k / n), u1 = s * (3.05 + 3.6 * (k + 1) / n);
      for (const d of [0.25, -0.25]) kit.quad(at(u0, -0.5, d), at(u1, -0.5, d), at(u1, top(k + 1), d), at(u0, top(k), d), v3(o[0] * d, 0, o[1] * d));
      kit.quad(at(u0, top(k), 0.25), at(u1, top(k + 1), 0.25), at(u1, top(k + 1), -0.25), at(u0, top(k), -0.25), UP);
    }
    for (const u of [6.95, 10.2]) { put(s * u, 0.32, 0.32, -0.5, 3.1); put(s * u, 0.4, 0.4, 3.1, 3.25); finial(s * u, 3.25, 0.6); }
    put(s * 8.575, 1.32, 0.22, -0.5, 0.95);
    if (l / 2 > 10.8) { kit.material = 'limeAsh'; put(s * (l / 4 + 5.26), (l / 2 - 10.52) / 2, 0.2, -0.5, 2.3); }
    if (detail === 2) continue;
    kit.material = 'limeOld'; put(s * 4.9, 0.6, 0.29, 1.4, 2.5);
    kit.material = 'iron'; for (let k = 0; k < (detail ? 5 : 13); k++) put(s * (7.4 + 2.4 * k / (detail ? 4 : 12)), 0.022, 0.022, 0.95, 3.1); put(s * 8.575, 1.3, 0.025, 1.15, 1.22); put(s * 8.575, 1.3, 0.025, 2.75, 2.82);
  }
  if (detail === 2) return;
  kit.material = 'iron';
  // the arch, its scrolls and the cross
  const n = detail ? 6 : 14, bow = (r0: number, r1: number, y0: number) => { for (let k = 0; k < n; k++) { const p = (i: number) => { const c = Math.PI * i / n; return at(-Math.cos(c) * r0, y0 + Math.sin(c) * r1); }; kit.beam(p(k), p(k + 1), 0.07, 0.07, UP); } };
  bow(1.85, 1, 4.3); bow(1.6, 3.1, 4.5); if (!detail) { bow(1.1, 2.4, 4.9); for (const [u, h, r] of [[-1.05, 5.7, 0.36], [1.05, 5.7, 0.36], [-0.62, 6.7, 0.28], [0.62, 6.7, 0.28]] as const) for (let k = 0; k < 9; k++) { const p = (i: number) => { const c = i * 0.75, q = r * (1 - i * 0.085); return at(u + Math.cos(c) * q, h + Math.sin(c) * q); }; kit.beam(p(k), p(k + 1), 0.035, 0.035, UP); } }
  { const p = at(0, 0); cross(kit, p.x, p.z, t, y + 7.5, 1.5, 0.045); }
  if (style === 'angel') { // iron, about a metre and a half: a plain draped figure with its wings up
    const p = at(0, 0, 0.12); kit.material = 'bronze';
    turned(kit, p.x, p.z, [[0.26, y + 5.3], [0.2, y + 5.75], [0.13, y + 6.1], [0.17, y + 6.4], [0.16, y + 6.52], [0.06, y + 6.6], [0.1, y + 6.7], [0.1, y + 6.8], [0.03, y + 6.88]], detail ? 5 : 9);
    for (const s of [-1, 1]) for (const d of [1, -1]) { kit.tri(at(s * 0.1, 6.45, 0), at(s * 0.62, 7.05, -0.12), at(s * 0.5, 6.2, -0.1), v3(o[0] * d, 0, o[1] * d)); kit.tri(at(s * 0.1, 6.45, 0), at(s * 0.5, 6.2, -0.1), at(s * 0.16, 5.7, -0.02), v3(o[0] * d, 0, o[1] * d)); }
  }
  // the leaves stand open
  kit.material = 'iron';
  if (!detail) for (const s of [-1, 1]) { const h = (d: number) => at(s * 1.8, 0, -d); for (let k = 0; k <= 7; k++) { const p = h(0.1 + k * 0.23); block(kit, p.x, p.z, t, 0.022, 0.022, y + 0.1, y + 3.9); } for (const g of [0.2, 1.4, 3.8]) { const p = h(0.9); block(kit, p.x, p.z, t, 0.025, 0.82, y + g, y + g + 0.07); } }
}

export const conchada: Builder = (kit, it, ground, detail, year = 2026) => {
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), here = ([x, z]: P): P => { const p = x - it.at[0], q = z - it.at[1]; return [p * oz - q * ox, p * ox + q * oz]; };
  const line = (year < 1885 ? WALLS.first : year < 1941 ? WALLS.y1934 : WALLS.today).map(here), all = (x: number, z: number) => inside(line, x, z);
  chapel(kit, ground, detail, year);
  const way = (p: P, q: P): P => { const [a0, a1] = here(p), [b0, b1] = here(q), l = Math.hypot(b0 - a0, b1 - a1); return [(b1 - a1) / l, -(b0 - a0) / l]; }; // along a front that looks from p to q
  if (year >= 1890) { const p = here(AMEAL); ameal(kit, p, way(AMEAL, [-600, -957]), ground(...p), detail); }
  if (year >= 1941) { const p = here(ROTUNDA); rotunda(kit, p, way(ROTUNDA, [-740, -911]), ground(...p), detail); }
  wall(kit, line, year < 1885 ? 2.1 : 1.9, ground, detail, all);
  gate(kit, line[0], line[line.length - 1], ground, detail, year < 1885 ? 'plain' : year < 1941 ? 'iron' : 'angel');
  if (year >= 1885 && year < 1941) for (const l of [px([[829, 866], [1007, 828]]), px([[1020, 822], [1205, 769]])]) wall(kit, l.map(here), 0.8, ground, detail, () => true);
  const early = year < 1885;
  BEDS.forEach((bed, b) => { if (detail < 2 || b < 8) tombs(kit, bed.map(here), b, (main) => early ? (main ? 0.3 : 0.05) : main ? 0.94 : detail === 2 ? 0 : 0.6, early ? 0.25 : 0.55, ground, detail); });
  if (!early && detail < 2) WEST.forEach((bed, b) => tombs(kit, bed.map(here), 20 + b, () => year < 1941 ? 0.25 : 0.6, 0.5, ground, detail));
  if (year >= 1941 && detail < 2) LATE.forEach((bed, b) => tombs(kit, bed.map(here), 30 + b, () => 0.3, 0.6, ground, detail));
};
export const CONCHADA_KINDS: Record<string, Builder> = { conchada };
