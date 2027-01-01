import { facade, v3, type V3 } from './cruzKit.ts';
import { roll, type P2 } from './cruzCarving.ts';
import { ball, board, flow, leaf, limb, net } from './cruzArms.ts';
import type { MeshKit } from '../build.ts';

// What is carved on the Fonte Nova: two masks under shells, the arms of the town, the royal arms in the gable and the frame of the lying tablet.
// Every place is read off the front laid flat from three photographs of 1958 (gaps1-117 to 119) and a street view of June 2026, whose cameras were solved together
// (sites/coimbra-timeline/dossiers/fonte-nova.md); how far a part stands out is its shift between them, good to some 2 cm. The masks' faces are drawn off the close
// colour view of the IPCE. Metres, `u` from the axis, heights over the landing. The words of the tablet are left out.
type Face = Parameters<typeof limb>[0];
type P5 = readonly [u: number, y: number, d: number, wide: number, deep: number];

/** More points on a line, its widths with it. */
const fine = (p: readonly P5[], n: number): P5[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = flow(p.map((q) => [q[0], q[1], q[2]] as const), t), b = flow(p.map((q) => [q[3], q[4], 0] as const), t); return [a[0], a[1], a[2], Math.max(0.0015, b[0]), Math.max(0.0015, b[1])]; });
/** The rolled end of a band, as points of a limb: it starts on the outer side at the angle `from` and winds in `turns` times, against the clock where `wind` is 1. */
const coil = ([u, y, d]: readonly [number, number, number], r: number, from: number, wind: number, turns: number, w: number, deep: number, n: number): P5[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (from / 360 + wind * turns * t) * Math.PI * 2, q = (r - w) * (1 - t) ** 0.85 + r * 0.2 * t; return [u + Math.cos(a) * q, y + Math.sin(a) * q, d + t * deep * 0.25, w * (1 - 0.6 * t), deep * (1 - 0.3 * t)]; });
export const mirrored = (f: Face, s: number, x = 0): Face => ({ kit: f.kit, out: f.out, at: (u, y, d) => f.at(x + s * u, y, d) });
/** A band that ends in a coil, its eye a bead. */
export function scroll(f: Face, lead: readonly P5[], c: readonly [number, number, number], r: number, from: number, wind: number, turns: number, w: number, deep: number, n = 12, sides = 6, eye = 0.24) {
  const tail = coil(c, r, from, wind, turns, w, deep, n);
  limb(f, lead.length > 1 ? [...fine([...lead, tail[0]], lead.length * 3).slice(0, -1), ...tail] : tail, sides); ball(f, f.at(c[0], c[1], c[2] + deep * 0.2), r * eye, sides > 5 ? 6 : 10, 4);
}
/** A heap of round hills, for a face in one surface. */
const hill = (x: number, y: number, a: number, b: number) => Math.exp(-((x / a) ** 2) - (y / b) ** 2);
const step = (table: readonly P2[], x: number) => { let i = 0; while (i < table.length - 2 && x > table[i + 1][0]) i++; const [a, b] = [table[i], table[i + 1]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };

/** One mask, its middle at `x`. Drawn in the points of the close view: across from the middle, down from its top edge. */
function mask(kit: MeshKit, x: number, front: number, pipe: boolean) {
  const own = facade(kit, x, front, 0, 1), k = (v: number) => 1 / (805 - 60 * Math.max(0, Math.min(1, (v - 400) / 100))), U = (o: number, v: number) => o * k(v), Y = (v: number) => 1.985 - (v - 188) / 738;
  /** points with their half widths in the view's points, depths in metres */
  const pts = (p: readonly (readonly [number, number, number, number, number])[]): P5[] => p.map(([o, v, d, w, h]) => [U(o, v), Y(v), d, w * k(v), h]), c3 = (o: number, v: number, d: number) => [U(o, v), Y(v), d] as const;
  const sheet = (rows: readonly (readonly (readonly [number, number, number])[])[]) => net(own, rows.map((r) => r.map(([o, v, d]) => own.at(U(o, v), Y(v), d))), own.out);

  kit.material = 'limeGrey';
  // the shell: seven flutes, hollow, its rim turned out
  sheet([[30, 0.1], [62, 0.062], [98, 0.056], [121, 0.1], [131, 0.118], [137, 0.1], [137, 0]].map(([r, d], j) => Array.from({ length: 29 }, (_, i) => { const a = (i / 28 - 0.5) * Math.PI * 0.99, c = Math.cos(i / 28 * 14 * Math.PI), q = r * (j > 2 ? 1 - 0.035 * c : 1); return [Math.sin(a) * q, 358 - Math.cos(a) * q, d && d + 0.011 * c * (j < 5 ? 1 : 0.5)] as const; })));
  sheet([[350, 0.06], [395, 0.066], [428, 0.07]].map(([v, d]) => [-150, -70, 0, 70, 150].map((o) => [o, v, d] as const)));
  // the leafwork behind it, low on the wall
  { const rows: readonly P2[] = [[186, 58], [194, 104], [214, 140], [240, 158], [262, 186], [296, 186], [318, 160], [360, 168], [410, 186]]; sheet([...rows.map(([v, w]) => [-1.03, -1, -0.5, 0, 0.5, 1, 1.03].map((t) => [w * t, v, Math.abs(t) > 1 ? 0 : 0.032] as const))]); sheet([[186, 0], [186, 0.032]].map(([v, d]) => [-58, 0, 58].map((o) => [o, v, d] as const))); }
  // jaw and mouth in one surface, over it the cheeks with the sockets of the eyes, their lower edge standing free
  const jaw: readonly P2[] = [[545, 150], [580, 174], [610, 182], [640, 178], [670, 162], [695, 134], [715, 98], [730, 52]], low: readonly P2[] = [[0, 562], [42, 561], [58, 553], [85, 573], [120, 591], [155, 590], [188, 572], [206, 548]], crown: readonly P2[] = [[0, 424], [150, 424], [180, 432], [198, 452], [207, 480]];
  const chin = (o: number, v: number, t: number) => 0.066 + 0.034 * (1 - t * t) + 0.024 * hill(o, v - 598, 62, 26) + 0.012 * hill(o, v - 700, 40, 20) - 0.06 * hill(o, v - 617, 46, 16);
  sheet(jaw.flatMap(([v], j) => j ? [[(v + jaw[j - 1][0]) / 2], [v]] : [[v]]).concat([[731]]).map(([v], j, all) => { const w = step(jaw, v), last = j === all.length - 1; return [-1.02, -1, -0.8, -0.6, -0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42, 0.6, 0.8, 1, 1.02].map((t) => [w * t, v, last || Math.abs(t) > 1 ? 0 : chin(w * t, v, t)] as const); }));
  const cheek = (o: number, v: number) => { const a = Math.abs(o); return 0.088 + 0.014 * (1 - (a / 206) ** 2) + 0.05 * hill(a - 98, v - 520, 56, 40) - 0.018 * hill(a - 64, v - 458, 34, 20) + 0.022 * hill(o, v - 470, 20, 60); };
  const across = [-206, -190, -165, -140, -118, -96, -76, -58, -40, -20, 0, 20, 40, 58, 76, 96, 118, 140, 165, 190, 206];
  sheet([0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1, 1.001].map((t) => [-207, ...across, 207].map((o) => { const top = step(crown, Math.abs(o)), v = top + (step(low, Math.abs(o)) - top) * Math.min(1, t); return [o, v, t > 1 ? 0.05 : Math.abs(o) > 206 ? 0.01 : cheek(o, v)] as const; })));
  for (const s of [-1, 1]) {
    const f = mirrored(own, s);
    // cheek, chin and side curls
    scroll(f, pts([[78, 566, 0.1, 3, 0.012], [118, 586, 0.108, 9, 0.024], [158, 584, 0.112, 13, 0.03], [194, 560, 0.114, 14, 0.032]]), c3(171, 522, 0.114), 42 * k(524), 5, 1, 1.3, 13 * k(524), 0.032, 16);
    scroll(f, pts([[14, 648, 0.1, 9, 0.02]]), c3(44, 670, 0.09), 36 * k(668), 150, -1, 1.2, 13 * k(668), 0.038, 14);
    limb(f, fine(pts([[88, 640, 0.07, 9, 0.02], [98, 678, 0.075, 15, 0.028], [76, 711, 0.07, 15, 0.028], [34, 722, 0.06, 7, 0.02]]), 7), 6);
    scroll(f, pts([[186, 590, 0.045, 8, 0.02]]), c3(160, 626, 0.072), 31 * k(624), 60, -1, 1.15, 11 * k(624), 0.032, 12);
    // the ear's leaf between brow and cheek
    limb(f, fine(pts([[186, 418, 0.04, 8, 0.02], [209, 436, 0.05, 11, 0.024], [214, 466, 0.045, 11, 0.02], [200, 494, 0.045, 5, 0.014]]), 6), 6);
    // the crest over the shell: a scroll by its middle, a band, a scroll at its side
    scroll(f, pts([[146, 252, 0.03, 4, 0.014], [128, 222, 0.045, 11, 0.024], [100, 203, 0.055, 13, 0.026], [66, 196, 0.065, 12, 0.026]]), c3(33, 209, 0.09), 30 * k(209), 75, 1, 1.25, 10 * k(209), 0.034, 14);
    scroll(f, pts([[132, 324, 0.05, 8, 0.02], [132, 290, 0.06, 13, 0.028], [144, 258, 0.066, 12, 0.03]]), c3(166, 279, 0.078), 31 * k(277), 105, -1, 1.25, 10 * k(277), 0.032, 14);
    // nostril, eye and its lids
    limb(f, fine(pts([[20, 556, 0.135, 7, 0.016], [34, 546, 0.13, 13, 0.024], [47, 548, 0.108, 7, 0.016]]), 4), 6);
    limb(f, fine(pts([[34, 460, 0.084, 3, 0.006], [50, 458, 0.094, 12, 0.018], [64, 457, 0.098, 15, 0.022], [80, 459, 0.094, 12, 0.018], [98, 462, 0.084, 3, 0.006]]), 6), 6);
    for (const lid of [[[30, 462, 0.095], [46, 445, 0.112], [66, 440, 0.116], [88, 447, 0.11], [106, 463, 0.096]], [[30, 463, 0.095], [48, 473, 0.108], [68, 476, 0.112], [88, 471, 0.108], [106, 464, 0.096]]] as const) limb(f, fine(pts(lid.map(([o, v, d], i) => [o, v, d, i % 4 ? 4.5 : 2, 0.008] as const)), 6), 5);
  }
  // the nose, and the lips about the mouth
  limb(own, fine(pts([[0, 446, 0.105, 13, 0.03], [0, 480, 0.13, 16, 0.036], [0, 515, 0.15, 20, 0.042], [0, 541, 0.162, 26, 0.046], [0, 560, 0.14, 22, 0.034]]), 7), 8);
  limb(own, fine(pts([[-56, 634, 0.095, 3, 0.01], [-42, 606, 0.112, 8, 0.018], [0, 590, 0.124, 9, 0.02], [42, 606, 0.112, 8, 0.018], [56, 634, 0.095, 3, 0.01]]), 8), 6);
  limb(own, fine(pts([[-52, 634, 0.09, 3, 0.01], [0, 645, 0.104, 8, 0.018], [52, 634, 0.09, 3, 0.01]]), 6), 6);
  kit.material = 'dark'; kit.fan([[-50, 634], [-38, 612], [-18, 600], [0, 597], [18, 600], [38, 612], [50, 634], [0, 642]].map(([o, v]) => own.at(U(o, v), Y(v), 0.092)), own.out);
  // the brows: two great leaves that roll up at their ends, tufts standing up between them
  kit.material = 'limeOld';
  for (const s of [-1, 1]) {
    const f = mirrored(own, s);
    scroll(f, pts([[3, 440, 0.118, 12, 0.03], [18, 420, 0.138, 28, 0.046], [50, 404, 0.142, 33, 0.048], [88, 408, 0.144, 27, 0.042], [126, 410, 0.146, 22, 0.04], [160, 402, 0.147, 19, 0.038], [182, 382, 0.147, 17, 0.036]]), c3(146, 359, 0.146), 47 * k(357), 0, 1, 1.3, 15 * k(357), 0.036, 18, 7);
    leaf(f, [c3(20, 420, 0.17), c3(15, 366, 0.165), c3(20, 306, 0.1)], 32 * k(360), 3); leaf(f, [c3(34, 412, 0.17), c3(44, 364, 0.16), c3(66, 326, 0.1)], 34 * k(360), 3); leaf(f, [c3(56, 402, 0.172), c3(84, 376, 0.155), c3(112, 366, 0.1)], 28 * k(380), 2);
  }
  if (pipe) { kit.material = 'iron'; kit.beam(own.at(0, Y(616), 0.07), own.at(0, Y(620), 0.36), 0.045, 0.045, v3(0, 1, 0), [true, true]); }
}
/** Where the water leaves a mask: the height, and how far before the wall. */
export const SPOUT = { bare: [1.405, 0.1], pipe: [1.4, 0.36], at: 0.635 } as const;
export function masks(kit: MeshKit, front: number, pipe: boolean) { for (const s of [-1, 1]) mask(kit, s * SPOUT.at, front, pipe); }

/** A low raised figure with its edge, its outline going round. */
function plate(f: Face, ps: readonly P2[], d0: number, d1: number) {
  f.kit.fan(ps.map((p) => f.at(p[0], p[1], d1)), f.out); const mx = ps.reduce((a, p) => a + p[0], 0) / ps.length, my = ps.reduce((a, p) => a + p[1], 0) / ps.length, o = f.at(0, 0, 0);
  ps.forEach((a, i) => { const b = ps[(i + 1) % ps.length]; f.kit.quad(f.at(a[0], a[1], d0), f.at(b[0], b[1], d0), f.at(b[0], b[1], d1), f.at(a[0], a[1], d1), f.at((a[0] + b[0]) / 2 - mx, (a[1] + b[1]) / 2 - my, 0).sub(o)); });
}
type Row = readonly [number, number];

/** The arms of the town: the crowned lady in her cup between the lion and the serpent, in a frame of scrolls. */
export function townArms(kit: MeshKit, front: number) {
  const f = facade(kit, 0, front, 0, 1), L = (p: readonly P5[], n: number, sides = 6, g: Face = f) => limb(g, fine(p, n), sides);
  kit.material = 'limeGrey';
  board(f, [[3.66, 0.22], [3.61, 0.28], [3.52, 0.275], [3.46, 0.305], [3.38, 0.29], [3.3, 0.335], [3.2, 0.335], [3.12, 0.3], [3.05, 0.335], [2.92, 0.335], [2.84, 0.3], [2.76, 0.29], [2.71, 0.235], [2.685, 0.13]], 0.055, 0, 2);
  const field: readonly Row[] = [[3.49, 0.19], [3.07, 0.19], [3.01, 0.18], [2.96, 0.152], [2.925, 0.11], [2.903, 0.06], [2.897, 0.004]];
  kit.material = 'limeOld'; board(f, field, 0.06, 0.04, 2); kit.material = 'limeGrey';
  roll(f, [...field.slice(0, -1).map(([y, w]): P2 => [w + 0.008, y]), [0, 2.889], ...field.slice(0, -1).reverse().map(([y, w]): P2 => [-w - 0.008, y])], 0.024, 0.05, 0.095);
  for (const s of [-1, 1]) {
    const m = mirrored(f, s);
    // the ribbon hanging over the field, and the scrolls down the side
    scroll(m, [[0, 3.512, 0.085, 0.02, 0.018], [0.08, 3.518, 0.09, 0.022, 0.02], [0.14, 3.556, 0.095, 0.022, 0.022], [0.168, 3.625, 0.1, 0.022, 0.024]], [0.218, 3.588, 0.1], 0.078, 120, -1, 1.3, 0.025, 0.028, 16);
    L([[0.24, 3.49, 0.07, 0.014, 0.016], [0.288, 3.47, 0.08, 0.032, 0.026], [0.3, 3.41, 0.08, 0.032, 0.026], [0.262, 3.36, 0.07, 0.014, 0.016]], 6, 6, m);
    scroll(m, [[0.228, 3.35, 0.07, 0.01, 0.014]], [0.276, 3.26, 0.085], 0.08, 120, -1, 1.3, 0.025, 0.028, 16); ball(m, m.at(0.26, 3.13, 0.072), 0.038, 8, 5);
    L([[0.27, 3.17, 0.06, 0.008, 0.01], [0.312, 3.1, 0.07, 0.027, 0.024], [0.328, 3.0, 0.075, 0.031, 0.026], [0.318, 2.9, 0.075, 0.028, 0.024], [0.28, 2.83, 0.065, 0.01, 0.014]], 8, 6, m);
    scroll(m, [], [0.24, 2.97, 0.088], 0.06, 70, 1, 1.25, 0.019, 0.026, 13); scroll(m, [[0.06, 2.735, 0.06, 0.012, 0.014], [0.13, 2.722, 0.07, 0.022, 0.024]], [0.222, 2.805, 0.088], 0.088, -95, 1, 1.35, 0.027, 0.03, 18);
    // from the field's foot two leaves go out to the lower scrolls
    leaf(m, [[0.01, 2.86, 0.07], [0.06, 2.8, 0.09], [0.13, 2.785, 0.075]], 0.07, 3);
  }
  for (let i = -2; i <= 2; i++) { const a = i * 0.5; L([[Math.sin(a) * 0.03, 3.555, 0.09, 0.01, 0.014], [Math.sin(a) * 0.075, 3.55 + Math.cos(a) * 0.055, 0.1, 0.019, 0.02], [Math.sin(a) * 0.105, 3.55 + Math.cos(a) * 0.1, 0.08, 0.012, 0.014]], 4); }
  kit.material = 'limeOld';
  // the cup, the lady, her crown
  L([[0, 2.94, 0.075, 0.062, 0.026], [0, 2.965, 0.078, 0.05, 0.026], [0, 2.99, 0.078, 0.02, 0.02], [0, 3.03, 0.078, 0.02, 0.02], [0, 3.06, 0.082, 0.045, 0.03], [0, 3.1, 0.086, 0.066, 0.04], [0, 3.18, 0.086, 0.073, 0.042], [0, 3.235, 0.086, 0.078, 0.044], [0, 3.24, 0.082, 0.05, 0.03]], 12, 8);
  L([[0, 3.23, 0.09, 0.05, 0.034], [0, 3.262, 0.092, 0.054, 0.032], [0, 3.284, 0.092, 0.036, 0.026], [0, 3.298, 0.092, 0.015, 0.018]], 5, 8); ball(f, f.at(0, 3.326, 0.096), 0.029, 8, 5);
  for (const s of [-1, 1]) { const m = mirrored(f, s); L([[0.046, 3.27, 0.094, 0.014, 0.015], [0.064, 3.238, 0.108, 0.013, 0.014], [0.03, 3.236, 0.134, 0.01, 0.011]], 4, 5, m); L([[0.026, 3.345, 0.085, 0.01, 0.014], [0.036, 3.315, 0.083, 0.013, 0.014], [0.036, 3.28, 0.084, 0.008, 0.01]], 3, 5, m); }
  L([[0, 3.345, 0.094, 0.03, 0.027], [0, 3.362, 0.094, 0.033, 0.029], [0, 3.372, 0.094, 0.03, 0.026], [0, 3.4, 0.094, 0.036, 0.03]], 4, 8); for (const [u, d] of [[-0.033, 0.094], [-0.018, 0.116], [0, 0.124], [0.018, 0.116], [0.033, 0.094]]) L([[u * 0.95, 3.395, d, 0.008, 0.007], [u * 1.15, 3.425, d, 0.009, 0.008], [u * 1.2, 3.45, d, 0.003, 0.003]], 2, 4);
  // the lion, up on its hind legs, its mane, its tail over its back
  { const d = 0.084; L([[-0.14, 3.04, d, 0.026, 0.022], [-0.146, 3.08, d, 0.027, 0.024], [-0.138, 3.13, d, 0.022, 0.022], [-0.128, 3.175, d, 0.03, 0.028], [-0.122, 3.205, d, 0.026, 0.026]], 7, 7); ball(f, f.at(-0.116, 3.226, d + 0.006), 0.029, 7, 5); L([[-0.108, 3.225, d + 0.012, 0.017, 0.018], [-0.088, 3.217, d + 0.014, 0.011, 0.013]], 1, 6);
    for (const p of [[[-0.118, 3.18], [-0.094, 3.178], [-0.084, 3.2]], [[-0.122, 3.155], [-0.098, 3.14], [-0.084, 3.15]], [[-0.136, 3.05], [-0.108, 3.035], [-0.113, 2.992], [-0.092, 2.985]], [[-0.152, 3.05], [-0.15, 3.01], [-0.163, 2.985], [-0.14, 2.975]]] as const) L(p.map(([u, y], i) => [u, y, d + 0.006, i ? 0.01 : 0.015, i ? 0.012 : 0.016] as const), p.length * 2 - 2, 5);
    L([[-0.158, 3.05, d, 0.007, 0.008], [-0.176, 3.08, d, 0.007, 0.008], [-0.168, 3.13, d, 0.007, 0.008], [-0.174, 3.17, d, 0.012, 0.011], [-0.166, 3.195, d, 0.003, 0.004]], 7, 5); }
  // the serpent: its head to the cup, a wing on its back, its tail wound below
  { const d = 0.084; L([[0.088, 3.222, d + 0.01, 0.009, 0.011], [0.108, 3.232, d + 0.01, 0.017, 0.018], [0.128, 3.215, d, 0.015, 0.016], [0.122, 3.175, d, 0.018, 0.018], [0.112, 3.13, d, 0.024, 0.024], [0.13, 3.085, d, 0.022, 0.022], [0.138, 3.04, d, 0.018, 0.018], [0.112, 3.0, d, 0.015, 0.016], [0.076, 2.995, d, 0.012, 0.014], [0.06, 3.022, d, 0.01, 0.012], [0.08, 3.042, d, 0.008, 0.01], [0.096, 3.026, d, 0.003, 0.005]], 20, 6);
    leaf(f, [[0.124, 3.13, d + 0.01], [0.152, 3.17, d + 0.014], [0.168, 3.235, d]], 0.05, 3); L([[0.11, 3.13, d, 0.01, 0.012], [0.094, 3.105, d + 0.012, 0.008, 0.009], [0.086, 3.125, d + 0.012, 0.006, 0.006]], 3, 5); }
}

/** The royal arms that break the gable: the coat of Portugal in scrolls and horns, a closed crown over it, an orb on the crown. */
export function royalArms(kit: MeshKit, front: number) {
  const f = facade(kit, 0, front, 0, 1), L = (p: readonly P5[], n: number, sides = 6, g: Face = f) => limb(g, fine(p, n), sides), back = -0.12;
  kit.material = 'limeGrey';
  board(f, [[5.22, 0.28], [5.16, 0.345], [5.06, 0.37], [4.97, 0.35], [4.93, 0.32], [4.87, 0.37], [4.78, 0.37], [4.66, 0.385], [4.52, 0.37], [4.44, 0.355], [4.36, 0.365], [4.29, 0.34], [4.205, 0.3]], 0.06, back, 2);
  for (const s of [-1, 1]) {
    const m = mirrored(f, s);
    // three scrolls down the side, a horn with its rings between the second and the third, a small scroll by the middle of the foot
    scroll(m, [[0.235, 5.18, 0.085, 0.02, 0.022], [0.3, 5.165, 0.1, 0.036, 0.034], [0.376, 5.11, 0.105, 0.036, 0.034]], [0.354, 5.02, 0.105], 0.078, 15, -1, 1.25, 0.026, 0.034, 15);
    scroll(m, [[0.235, 4.93, 0.08, 0.012, 0.02], [0.28, 4.945, 0.095, 0.024, 0.028]], [0.345, 4.852, 0.105], 0.1, 105, -1, 1.35, 0.031, 0.034, 19);
    L([[0.33, 4.77, 0.08, 0.02, 0.022], [0.37, 4.7, 0.09, 0.044, 0.036], [0.378, 4.6, 0.09, 0.048, 0.036], [0.36, 4.5, 0.085, 0.036, 0.03], [0.32, 4.45, 0.07, 0.012, 0.016]], 8, 6, m);
    L(Array.from({ length: 11 }, (_, i): P5 => { const t = i / 10, r = (i % 2 ? 0.84 : 1) * (0.084 - 0.036 * t); return [0.262 - 0.07 * t ** 1.3, 4.6 - 0.2 * t, 0.1, r, r * 0.72]; }), 20, 9, m);
    scroll(m, [[0.16, 4.36, 0.07, 0.012, 0.018], [0.21, 4.295, 0.085, 0.022, 0.026]], [0.3, 4.362, 0.108], 0.1, -110, 1, 1.4, 0.03, 0.034, 19);
    scroll(m, [[0.02, 4.52, 0.08, 0.016, 0.02], [0.072, 4.505, 0.095, 0.024, 0.028]], [0.1, 4.42, 0.1], 0.06, 75, -1, 1.25, 0.02, 0.028, 13);
    leaf(m, [[0.022, 4.43, 0.09], [0.034, 4.36, 0.11], [0.085, 4.29, 0.085]], 0.085, 3);
  }
  // the border with its seven castles, the inner shield with the five
  kit.material = 'limeOld';
  const border: readonly Row[] = [[5.16, 0.21], [4.72, 0.21], [4.685, 0.196], [4.655, 0.165], [4.625, 0.115], [4.595, 0.055], [4.56, 0.003]], inner: readonly Row[] = [[5.15, 0.122], [4.765, 0.122], [4.725, 0.112], [4.695, 0.08], [4.672, 0.04], [4.655, 0.003]];
  board(f, border, 0.12, 0.04, 4); board(f, inner, 0.145, 0.11, 4);
  for (const [u, y] of [[-0.166, 5.075], [0.166, 5.075], [-0.166, 4.93], [0.166, 4.93], [-0.166, 4.785], [0.166, 4.785], [0, 4.614]]) { const k = u ? 1 : 0.6, b = (x0: number, x1: number, y0: number, y1: number) => f.block(u + x0 * k, u + x1 * k, y + y0 * k, y + y1 * k, 0.12, 0.137); b(-0.03, 0.03, -0.042, 0.006); for (const t of [-1, 0, 1]) b(t * 0.021 - 0.008, t * 0.021 + 0.008, 0.006, t ? 0.03 : 0.045); }
  for (const [u, y] of [[0, 4.98], [-0.074, 4.86], [0, 4.86], [0.074, 4.86], [0, 4.735]]) { plate(f, [[u - 0.027, y + 0.038], [u + 0.027, y + 0.038], [u + 0.027, y - 0.012], [u + 0.017, y - 0.032], [u, y - 0.042], [u - 0.017, y - 0.032], [u - 0.027, y - 0.012]], 0.145, 0.16); for (const [a, b] of [[-0.013, 0.02], [0.013, 0.02], [0, 0], [-0.011, -0.018], [0.011, -0.018]]) ball(f, f.at(u + a, y + b, 0.16), 0.006, 4, 2); }
  // the crown: a circlet under a swelling cap with five ribs, hollow between them; its stone is the darkest of the front on every view
  kit.material = 'limeSmoke';
  const ring = (y: number, w: number, deep: number, rib: number): V3[] => Array.from({ length: 21 }, (_, i) => { const a = (i / 20 - 0.5) * Math.PI, c = Math.cos(i / 20 * 8 * Math.PI), q = 1 + rib * (c > 0 ? c : c * 0.4); return f.at(Math.sin(a) * w * q, y, back + (deep - back) * Math.cos(a) ** 0.7 * q); });
  net(f, [ring(5.14, 0.01, 0.02, 0), ring(5.14, 0.235, 0.15, 0), ring(5.165, 0.25, 0.17, 0), ring(5.19, 0.25, 0.17, 0), ring(5.205, 0.245, 0.16, 0), ring(5.225, 0.3, 0.19, 0.02), ring(5.26, 0.355, 0.215, 0.05), ring(5.32, 0.38, 0.23, 0.06), ring(5.38, 0.362, 0.215, 0.07), ring(5.43, 0.3, 0.18, 0.08), ring(5.47, 0.2, 0.13, 0.08), ring(5.505, 0.115, 0.08, 0.05), ring(5.54, 0.085, 0.06, 0)], f.out);
  // the bows: over the middle, towards the eye at both sides, and along the edge, each with its beads
  for (const a of [-1.15, -0.62, 0, 0.62, 1.15]) {
    const lift = 1.04 + 0.05 * Math.max(0, Math.cos(a / Math.PI * 8 * Math.PI)), on = (y: number, w: number, deep: number): P5 => [Math.sin(a) * w * lift, y, back + (deep - back) * Math.cos(a) ** 0.7 * lift, 0.024, 0.02];
    L([on(5.215, 0.28, 0.18), on(5.26, 0.355, 0.215), on(5.32, 0.38, 0.23), on(5.38, 0.362, 0.215), on(5.43, 0.3, 0.18), on(5.47, 0.2, 0.13), on(5.51, 0.11, 0.08)], 9);
    for (const [y, w, deep, r] of [[5.285, 0.37, 0.225, 0.026], [5.35, 0.374, 0.226, 0.022], [5.41, 0.33, 0.2, 0.019]] as const) { const [u, , d] = on(y, w, deep); ball(f, f.at(u, y, d + 0.016), r, 6, 4); }
  }
  for (const u of [-0.2, -0.1, 0, 0.1, 0.2]) ball(f, f.at(u, 5.178, 0.05 + 0.12 * Math.sqrt(1 - (u / 0.26) ** 2)), 0.014, 5, 3);
  // the orb on its foot, a band about it, the stump of its cross
  const turned = (rows: readonly P2[], n: number) => net(f, rows.map(([y, w]) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return f.at(Math.cos(a) * w, y, -0.03 + Math.sin(a) * w); })), f.out, true);
  turned([[5.51, 0.001], [5.51, 0.095], [5.535, 0.088], [5.55, 0.074], [5.567, 0.084], [5.59, 0.1], [5.617, 0.107], [5.622, 0.115], [5.642, 0.115], [5.647, 0.106], [5.67, 0.094], [5.688, 0.078], [5.7, 0.086], [5.725, 0.1], [5.752, 0.099], [5.78, 0.082], [5.8, 0.05], [5.81, 0.001]], 14);
}

/** The frame of the lying tablet: a rope about it, ribbons under it, curls at its four corners. */
export function tablet(kit: MeshKit, front: number) {
  const f = facade(kit, 0, front, 0, 1), Y0 = 2.345, L = (p: readonly P5[], n: number, sides = 6, g: Face = f) => limb(g, fine(p, n), sides);
  /** half the outline of a tablet with round ends, from the top down */
  const shape = (a: number, b: number, n: number): Row[] => Array.from({ length: n + 1 }, (_, i): Row => { const t = Math.PI * (0.5 - i / n); return [Y0 + b * Math.sin(t), a - 0.24 + 0.24 * Math.cos(t)]; });
  kit.material = 'limeGrey'; board(f, shape(0.6, 0.258, 12), 0.05, 0, 2); kit.material = 'limeOld'; board(f, shape(0.535, 0.208, 12), 0.064, 0.04, 2);
  kit.material = 'limeGrey';
  const edge = shape(0.555, 0.226, 12); const rope = (u: number, y: number): P5 => [u, y, 0.066, 0.025, 0.04], [top, low] = [edge[0], edge[edge.length - 1]], flats = [-0.9, -0.3, 0.3, 0.9];
  limb(f, [rope(0, top[0]), ...flats.slice(2).map((t) => rope(t * top[1], top[0])), ...edge.slice(1, -1).map(([y, w]) => rope(w, y)), ...flats.slice().reverse().map((t) => rope(t * low[1], low[0])), ...edge.slice(1, -1).reverse().map(([y, w]) => rope(-w, y)), ...flats.slice(0, 2).map((t) => rope(t * top[1], top[0])), rope(0, top[0])], 6);
  for (const s of [-1, 1]) {
    const m = mirrored(f, s);
    scroll(m, [[0.6, 2.37, 0.06, 0.01, 0.014], [0.625, 2.44, 0.07, 0.024, 0.024], [0.585, 2.53, 0.07, 0.022, 0.024]], [0.615, 2.605, 0.07], 0.053, 200, -1, 1.15, 0.018, 0.024, 12);
    scroll(m, [[0.595, 2.32, 0.06, 0.01, 0.014], [0.63, 2.25, 0.07, 0.025, 0.024], [0.622, 2.16, 0.07, 0.022, 0.024]], [0.582, 2.095, 0.07], 0.053, 30, -1, 1.15, 0.018, 0.024, 12); ball(m, m.at(0.6, 2.345, 0.072), 0.032, 7, 4);
    // the ribbon: a knot at each end, two loose folds between them
    scroll(m, [], [0.29, 2.095, 0.085], 0.042, 90, 1, 1.1, 0.014, 0.022, 8); L([[0.25, 2.085, 0.08, 0.01, 0.014], [0.17, 2.052, 0.088, 0.02, 0.02], [0.08, 2.05, 0.088, 0.021, 0.02], [0.01, 2.09, 0.08, 0.01, 0.014]], 7, 6, m); L([[0.25, 2.11, 0.085, 0.01, 0.014], [0.13, 2.096, 0.09, 0.015, 0.018], [0.03, 2.118, 0.085, 0.01, 0.014]], 5, 6, m);
    L([[0.03, 2.62, 0.07, 0.016, 0.018], [0.12, 2.635, 0.07, 0.022, 0.022], [0.24, 2.645, 0.065, 0.02, 0.02], [0.35, 2.605, 0.055, 0.007, 0.01]], 7, 6, m);
  }
  L([[0, 2.58, 0.07, 0.02, 0.02], [0, 2.61, 0.08, 0.036, 0.028], [0, 2.655, 0.08, 0.036, 0.026], [0, 2.68, 0.07, 0.02, 0.016]], 5, 7); L([[0, 2.135, 0.075, 0.016, 0.018], [0, 2.1, 0.095, 0.03, 0.026], [0, 2.055, 0.085, 0.02, 0.018]], 4, 7);
}
