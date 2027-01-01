import { facade, v3, type V3 } from './cruzKit.ts';
import { boss, roll, type P2 } from './cruzCarving.ts';
import { ball, board, leaf, limb, net, rim } from './cruzArms.ts';
import type { Detail, MeshKit } from '../build.ts';

// The arms of the dukes of Aveiro on the front of São Domingos: a frame of two carved pilasters on a shelf, in it the coat of Portugal crossed by the
// baton of the Lencastres, seven castles round it, under an open coronet. Every outline is traced on the front view rectified from two street views of
// June 2026 whose cameras were solved from 20 points of the carving (error 1.5 px, 2-4 mm); how far a part stands out is its shift between the two
// (sites/coimbra-timeline/dossiers/today/rua-da-sofia/domingos.md). Metres, `u` from the axis, heights over the sill of the opening it stands in.
/** How high the frame is, from its sill to the top of the vases, its half width, and the pier behind it: half a width, and how far back its face lies. */
export const PANEL = { high: 2.854, half: 0.617, pier: 0.7, back: -0.035 };

/** The border's outline and the inner shield's, from the top down: [height, half width]. */
const SHIELD = [[1.703, 0.298], [1.394, 0.298], [1.24, 0.296], [1.164, 0.281], [1.11, 0.262], [1.065, 0.235], [1.02, 0.186], [0.985, 0.115], [0.972, 0.045], [0.97, 0.004]] as const;
const INNER = [[1.575, 0.176], [1.34, 0.172], [1.247, 0.163], [1.183, 0.14], [1.138, 0.1], [1.116, 0.05], [1.111, 0.004]] as const;
/** The strap on the right from the knot to its curled end: outer edge, inner edge. The left one mirrors it within a centimetre. */
const STRAP: readonly (readonly [P2, P2])[] = [[[0.05, 0.797], [0.045, 0.83]], [[0.11, 0.835], [0.09, 0.862]], [[0.186, 0.867], [0.165, 0.905]], [[0.271, 0.907], [0.235, 0.95]], [[0.331, 0.957], [0.288, 1.01]], [[0.369, 1.018], [0.314, 1.058]], [[0.379, 1.085], [0.322, 1.088]], [[0.367, 1.135], [0.316, 1.11]], [[0.335, 1.18], [0.3, 1.124]], [[0.285, 1.206], [0.27, 1.12]]];
/** The long leaf under the shelf, likewise: upper edge, lower edge. */
const SWEEP: readonly (readonly [P2, P2])[] = [[[0.1, 0.3], [0.13, 0.262]], [[0.17, 0.336], [0.2, 0.268]], [[0.3, 0.338], [0.315, 0.26]], [[0.42, 0.345], [0.411, 0.248]], [[0.468, 0.36], [0.48, 0.25]], [[0.505, 0.386], [0.537, 0.272]], [[0.532, 0.422], [0.585, 0.325]], [[0.546, 0.452], [0.625, 0.395]], [[0.551, 0.48], [0.645, 0.475]]];
/** What fills the ledge of the pier beside a pilaster, traced from both sides of the street, the two 1 cm apart. Above, a hollow leaf: its outer edge. */
const EAR: readonly P2[] = [[0.618, 1.572], [0.625, 1.534], [0.635, 1.495], [0.651, 1.462], [0.673, 1.43], [0.694, 1.396], [0.71, 1.362], [0.712, 1.344]];
/** Under it a ribbon: it comes up from the pilaster, turns over and rolls in. Its outer and its inner edge, as far as the turn they are the scroll's outline. */
const SCROLL: readonly (readonly [P2, P2])[] = [[[0.618, 0.938], [0.617, 0.95]], [[0.625, 0.957], [0.617, 0.988]], [[0.636, 0.985], [0.623, 1.015]], [[0.65, 1.015], [0.636, 1.042]], [[0.667, 1.043], [0.651, 1.066]], [[0.685, 1.07], [0.664, 1.09]], [[0.7, 1.101], [0.679, 1.112]], [[0.706, 1.134], [0.684, 1.137]], [[0.702, 1.166], [0.68, 1.163]], [[0.685, 1.194], [0.668, 1.182]], [[0.659, 1.209], [0.648, 1.185]], [[0.635, 1.208], [0.634, 1.182]], [[0.619, 1.19], [0.625, 1.17]],
  [[0.617, 1.165], [0.624, 1.155]], [[0.617, 1.137], [0.625, 1.137]], [[0.621, 1.108], [0.629, 1.117]], [[0.637, 1.092], [0.639, 1.104]], [[0.657, 1.097], [0.653, 1.109]], [[0.672, 1.118], [0.662, 1.123]], [[0.673, 1.145], [0.663, 1.144]], [[0.661, 1.168], [0.653, 1.159]], [[0.641, 1.167], [0.642, 1.158]], [[0.63, 1.153], [0.636, 1.149]], [[0.629, 1.136], [0.636, 1.138]]];
const TURN = 13;

export function aveiroArms(own: MeshKit, mid: number, sill: number, detail: Detail, stone: string) {
  if (detail === 2) return;
  const near = detail === 0, f = facade(own, mid, 0, 0, 1), w = { ...f, at: (u: number, y: number, d: number) => f.at(u, sill + y, d) }, back = f.out.clone().negate();
  const slab = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => f.block(u0, u1, sill + y0, sill + y1, d0, d1);
  own.material = stone;
  // the shelf; the entablature on the pilasters: three fascias, a plain frieze, the cornice; the parapet between two pedestals
  slab(-0.655, 0.655, 0.506, 0.55, -0.1, near ? 0.13 : 0.145); slab(-0.685, 0.685, 0.55, 0.585, -0.1, 0.16); slab(-0.705, 0.705, 0.597, 0.61, -0.1, 0.182);
  slab(-0.6, 0.6, 2.033, 2.093, 0, 0.055); slab(-0.63, 0.63, 2.25, 2.32, 0, 0.17); slab(-0.66, 0.66, 2.338, 2.36, 0, 0.21); slab(-0.34, 0.34, 2.36, 2.6, 0, 0.05);
  board(w, near ? SHIELD : SHIELD.filter((_, i) => i % 2 === 0 || i > 8), 0.075, 0, near ? 6 : 2);
  for (const s of [-1, 1]) {
    const c = s * 0.532, v = s * 0.457;
    slab(c - 0.085, c + 0.085, 0.69, 1.815, 0, near ? 0.056 : 0.07); slab(s * 0.522 - 0.125, s * 0.522 + 0.125, 0.61, 0.655, 0, 0.1); slab(v - 0.075, v + 0.075, 2.36, 2.622, 0, 0.1);
    if (near) continue;
    slab(c - 0.1, c + 0.1, 1.84, 2.033, 0, 0.09); slab(v - 0.08, v + 0.08, 2.64, 2.765, 0, 0.12); slab(v - 0.05, v + 0.05, 2.765, PANEL.high, 0, 0.085);
    slab(s * 0.36 - 0.025, s * 0.36 + 0.025, 1.0, 1.15, 0, 0.045); slab(s * 0.34 - 0.035, s * 0.34 + 0.035, 1.25, 1.49, 0, 0.055); slab(Math.min(s * 0.617, s * 0.69), Math.max(s * 0.617, s * 0.69), 1.0, 1.47, PANEL.back, 0.085);
    board({ ...w, at: (u, y, d) => w.at(s * 0.6 + u, y, d) }, [[0.48, 0.045], [0.36, 0.05]], 0.06, 0, 1);
  }
  if (!near) { slab(-0.3, 0.3, 1.735, 1.8, 0, 0.19); slab(-0.17, 0.17, 1.8, 1.9, 0.16, 0.2); slab(-0.14, 0.14, 2.6, 2.745, 0, 0.085); slab(-0.5, 0.5, 0.26, 0.34, 0, 0.05); slab(-0.2, 0.2, 0.19, 0.46, 0, 0.06); slab(-0.06, 0.06, 0.66, 0.97, 0, 0.05); return; }

  /** A strip between two traced edges, mirrored by `s`: across it runs `cut`, [share of the way, how far out]. */
  const strip = (s: number, edges: readonly (readonly [P2, P2])[], cut: readonly P2[]) => net(w, edges.map(([a, b]) => cut.map(([t, d]) => w.at(s * (a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t, d))), f.out);
  const cord = (s: number, line: readonly P2[], wide: number, d0: number, d1: number) => roll(w, line.map(([u, y]): P2 => [s * u, y]), wide, d0, d1);
  /** A flat raised figure with its edges. */
  const plate = (ps: P2[], d0: number, d1: number) => { own.fan(ps.map((p) => w.at(...p, d1)), f.out); const c = ps.reduce((a, p) => [a[0] + p[0] / ps.length, a[1] + p[1] / ps.length], [0, 0]); ps.forEach((p, i) => { const e = ps[(i + 1) % ps.length]; own.quad(w.at(...p, d0), w.at(...e, d0), w.at(...e, d1), w.at(...p, d1), v3((p[0] + e[0]) / 2 - c[0], (p[1] + e[1]) / 2 - c[1], 0)); }); };
  const spiral = (u: number, y: number, r: number, d: number, s: number, from = 0) => roll(w, Array.from({ length: 13 }, (_, i): P2 => { const t = i / 12, a = from + t * Math.PI * 3, q = r * (0.86 - 0.7 * t); return [u + s * Math.cos(a) * q, y + Math.sin(a) * q]; }), r * 0.36, d, d + r * 0.3);

  /** A small low leaf from `a` to `b`, creased down its middle. */
  const petal = (a: P2, b: P2, wide: number, d: number, up: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * wide / 2, y = (b[0] - a[0]) / l * wide / 2;
    const at = (t: number, k: number, h: number) => w.at(a[0] + (b[0] - a[0]) * t + x * k, a[1] + (b[1] - a[1]) * t + y * k, d + h), rim = [at(0, 0, 0), at(0.35, -0.9, -0.001), at(0.7, -0.85, -0.001), at(1, 0, 0), at(0.7, 0.85, -0.001), at(0.35, 0.9, -0.001)], top = at(0.5, 0, up);
    net(w, [[...rim, rim[0]], rim.concat(rim[0]).map(() => top)], f.out);
  };

  // the shelf's teeth, eight gaps between them, and the hollow under its edge
  for (let i = 0; i < 9; i++) { const u = (i - 4) * 0.158, a = Math.max(-0.655, u - 0.041), b = Math.min(0.655, u + 0.041); slab(a, b, 0.506, 0.55, 0.13, 0.145); }
  slab(-0.69, 0.69, 0.585, 0.597, -0.1, 0.165); slab(-0.645, 0.645, 2.32, 2.338, 0, 0.19);
  slab(-0.6, 0.6, 2.053, 2.093, 0.055, 0.064); slab(-0.605, 0.605, 2.076, 2.093, 0.064, 0.076); slab(-0.56, 0.56, 2.093, 2.25, 0, 0.02);
  // the parapet's bowed head and the shell on it
  for (const [y, h, d] of [[2.57, 0.016, 0.062], [2.6, 0.018, 0.078]]) net(w, [[0, 0], [0, 1], [h, 1], [h, 0]].map(([up, k]) => Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return w.at(t * 0.34, y + up + 0.024 * (1 - t * t), k ? d : 0); })), f.out);
  for (let i = -3; i <= 3; i++) { const a = i * 0.36; limb(w, [[Math.sin(a) * 0.06, 2.64, 0.05, 0.012, 0.015], [Math.sin(a) * 0.1, 2.645 + Math.cos(a) * 0.045, 0.06, 0.021, 0.026], [Math.sin(a) * 0.14, 2.645 + Math.cos(a) * 0.09, 0.052, 0.019, 0.018]], 6); }

  for (const s of [-1, 1]) {
    const c = s * 0.532, v = s * 0.457, o = s * 0.525;
    // pedestal and vase, half sunk in the lintel behind
    slab(v - 0.105, v + 0.105, 2.532, 2.55, 0, 0.13);
    { const row = (y: number, q: number, flute: number) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, k = q * (i % 2 ? 1 - flute : 1); return w.at(v + Math.cos(a) * k, y, 0.04 + Math.sin(a) * k * 0.9); });
      net(w, [[2.622, 0.001], [2.622, 0.055], [2.636, 0.05], [2.674, 0.078, 0.1], [2.719, 0.095, 0.12], [2.754, 0.092, 0.1], [2.776, 0.07], [2.786, 0.045], [2.799, 0.052], [2.809, 0.046], [2.839, 0.053], [PANEL.high, 0.05], [PANEL.high, 0.036], [2.814, 0.03], [2.814, 0.001]].map(([y, q, k = 0]) => row(y, q, k)), f.out, true); }
    // the bracket at the end of the frieze: it leans out to the cornice and rolls up at its foot
    for (const q of [0, 1, 2, 3]) { const P = [[2.25, 0.118], [2.215, 0.118], [2.205, 0.1], [2.125, 0.095], [2.1, 0.075]] as const, [y0, d0] = P[q], [y1, d1] = P[q + 1], a = s * 0.562, b = s * 0.65; own.quad(w.at(a, y0, d0), w.at(b, y0, d0), w.at(b, y1, d1), w.at(a, y1, d1), f.out); for (const [u, t] of [[a, -s], [b, s]]) own.quad(w.at(u, y0, 0), w.at(u, y0, d0), w.at(u, y1, d1), w.at(u, y1, 0), w.at(t, 0, 0).sub(w.at(0, 0, 0))); }
    limb(w, [[s * 0.558, 2.112, 0.092, 0.024, 0.028], [s * 0.654, 2.112, 0.092, 0.024, 0.028]], 8);
    // foot of the pilaster, its raised margins, its capital
    slab(s * 0.522 - 0.112, s * 0.522 + 0.112, 0.655, 0.675, 0, 0.09); slab(c - 0.095, c + 0.095, 0.675, 0.69, 0, 0.082);
    for (const t of [-1, 1]) { slab(c + t * 0.072 - 0.013, c + t * 0.072 + 0.013, 0.69, 1.815, 0.056, 0.07); }
    slab(c - 0.059, c + 0.059, 0.69, 0.705, 0.056, 0.07); slab(c - 0.059, c + 0.059, 1.8, 1.815, 0.056, 0.07);
    slab(c - 0.092, c + 0.092, 1.815, 1.827, 0, 0.082); slab(c - 0.1, c + 0.1, 1.829, 1.843, 0, 0.094); board({ ...w, at: (u, y, d) => w.at(c + u, y, d) }, [[1.985, 0.098], [1.9, 0.09], [1.843, 0.086]], 0.074, 0, 2);
    slab(c - 0.108, c + 0.108, 1.985, 2.008, 0, 0.1); slab(s * 0.51 - 0.12, s * 0.51 + 0.12, 2.01, 2.045, 0, 0.115);
    for (const t of [-1, 1]) { ball(w, w.at(c + t * 0.083, 1.958, 0.076), 0.02, 7, 4); petal([c + t * 0.01, 1.855], [c + t * 0.075, 1.935], 0.04, 0.074, 0.016); petal([c + t * 0.05, 1.846], [c + t * 0.086, 1.9], 0.034, 0.074, 0.014); petal([c + t * 0.015, 1.94], [c + t * 0.06, 1.975], 0.022, 0.074, 0.012); }
    petal([c, 1.975], [c, 1.885], 0.05, 0.074, 0.022); petal([c, 1.845], [c, 1.89], 0.03, 0.074, 0.014);
    // what hangs down the pilaster, seventeen pieces from the top; each is the same to both sides of its line
    const B = 0.056, pair = (a: P2, b: P2, wide: number, up = 0.013) => { for (const t of [-1, 1]) petal([o + t * a[0], a[1]], [o + t * b[0], b[1]], wide, B, up); };
    const bud = (y: number, r: number, h: number) => { petal([o, y - h], [o, y + h], r * 2, B, 0.014); petal([o, y + h], [o, y - h * 0.2], r * 1.5, B, 0.013); }, cross = (y: number, r: number) => { for (const t of [-1, 1]) for (const q of [-1, 1]) petal([o + t * r * 0.12, y + q * r * 0.12], [o + t * r * 0.92, y + q * r * 0.92], r * 0.66, B, 0.014); boss(w, o, y, r * 0.3, B, B + 0.018); };
    const bell = (y0: number, y1: number, r: number) => cord(1, [[o - r * 0.9, y0], [o - r, (y0 + y1) / 2], [o - r * 0.72, y1 - r * 0.25], [o, y1], [o + r * 0.72, y1 - r * 0.25], [o + r, (y0 + y1) / 2], [o + r * 0.9, y0]], 0.014, B, B + 0.014);
    bell(1.703, 1.775, 0.042); bud(1.732, 0.018, 0.03); bud(1.672, 0.03, 0.03); pair([0.004, 1.65], [0.044, 1.595], 0.036); pair([0.02, 1.68], [0.046, 1.65], 0.022);
    cord(1, [[o - 0.036, 1.568], [o, 1.556], [o + 0.036, 1.568]], 0.018, B, B + 0.014); pair([0.026, 1.58], [0.05, 1.56], 0.022);
    pair([0.004, 1.487], [0.046, 1.542], 0.036); pair([0.006, 1.48], [0.048, 1.498], 0.026); bud(1.515, 0.02, 0.03); pair([0.002, 1.394], [0.044, 1.458], 0.034); pair([0.014, 1.398], [0.05, 1.422], 0.022);
    cross(1.369, 0.036); pair([0.004, 1.342], [0.044, 1.294], 0.034); bud(1.315, 0.016, 0.024);
    cord(1, Array.from({ length: 9 }, (_, i): P2 => [o + Math.cos(i / 8 * Math.PI * 2) * 0.03, 1.255 + Math.sin(i / 8 * Math.PI * 2) * 0.03]), 0.016, B, B + 0.014); boss(w, o, 1.255, 0.016, B, B + 0.014);
    pair([0.004, 1.224], [0.044, 1.196], 0.026); cross(1.14, 0.05); pair([0.03, 1.14], [0.052, 1.12], 0.026); pair([0.004, 1.098], [0.038, 1.064], 0.024);
    bell(0.998, 1.054, 0.038); bud(1.018, 0.022, 0.024); cross(0.968, 0.032); pair([0.004, 0.938], [0.044, 0.897], 0.032); bud(0.905, 0.018, 0.032); bud(0.864, 0.014, 0.016);
    bell(0.765, 0.834, 0.045); cord(1, [[o - 0.041, 0.765], [o - 0.026, 0.738], [o, 0.732], [o + 0.026, 0.738], [o + 0.041, 0.765]], 0.014, B, B + 0.014); petal([o + 0.028, 0.79], [o - 0.02, 0.81], 0.026, B, 0.012); petal([o - 0.018, 0.8], [o + 0.006, 0.762], 0.022, B, 0.012);
    // beside the pilaster, on the ledge of the pier: the leaf, hollow next to the pilaster, its lip turned out at the foot; a plain neck; the scroll
    { const D = 0.062, back = PANEL.back, side = w.at(s, 0, 0).sub(w.at(0, 0, 0)), down = v3(0, -1, 0), edge = PANEL.half;
      const wall = (ps: readonly P2[], d: number) => net(w, [d, back].map((q) => ps.map(([u, y]) => w.at(s * u, y, q))), side);
      net(w, EAR.map(([u, y], i) => [[0, -0.034], [0.3, -0.03], [0.58, -0.008], [0.78, 0], [1, -0.003]].map(([t, h]) => w.at(s * (edge + (u - edge) * t), y, D + h * Math.min(1, i / 3)))), f.out); wall(EAR, D - 0.003);
      own.quad(w.at(s * edge, 1.344, back), w.at(s * 0.712, 1.344, back), w.at(s * 0.712, 1.344, D), w.at(s * edge, 1.344, D), down);
      cord(s, [[0.62, 1.362], [0.645, 1.345], [0.672, 1.339], [0.706, 1.347]], 0.016, D - 0.02, D + 0.006);
      const [a, z] = [s * edge, s * 0.672].sort((p, q) => p - q), [e, g] = [s * 0.672, s * 0.69].sort((p, q) => p - q); slab(a, z, 1.19, 1.344, back, D - 0.006); slab(e, g, 1.18, 1.344, back, 0.022);
      const outline = SCROLL.slice(0, TURN).map(([p]) => p); wall(outline, D - 0.008); net(w, outline.slice(0, 11).map(([u, y]) => [edge, u].map((q) => w.at(s * q, y, D - 0.022))), f.out);
      strip(s, SCROLL, [[0, D - 0.008], [0.16, D + 0.002], [0.5, D + 0.005], [0.84, D + 0.002], [1, D - 0.022]]); ball(w, w.at(s * 0.643, 1.142, D - 0.006), 0.012, 8, 5); }

    // the mantling beside the shield: it curls over at the top, then falls in four folds, each narrower
    { const n = 24, rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, fold = Math.abs(Math.sin(t * Math.PI * 4)), lower = Math.max(0, t - 0.62) / 0.38, half = (0.05 - 0.032 * lower) * (t < 0.06 ? 0.55 : 1), c = 0.332 + 0.004 * lower, up = (0.05 - 0.018 * lower) * (0.42 + 0.58 * fold) * (i === 0 || i === n ? 0.2 : 1);
      return [-1, -0.75, -0.35, 0.05, 0.45, 0.8, 1].map((k) => w.at(s * (c + half * k * (0.86 + 0.14 * fold)), 1.502 - t * 0.265 + 0.02 * (1 - k * k) * fold - 0.016 * k, Math.abs(k) === 1 ? 0 : 0.012 + up * Math.sqrt(1 - k * k * 0.9))); });
      net(w, rows, f.out); spiral(s * 0.318, 1.462, 0.026, 0.05, s, Math.PI); }
    // the strap: two lips and the hollow between, its end rolled over
    strip(s, STRAP, [[0, 0], [0.03, 0.036], [0.13, 0.042], [0.24, 0.031], [0.76, 0.03], [0.88, 0.04], [0.97, 0.034], [1, 0]]);
    limb(w, [[s * 0.255, 1.085, 0.045, 0.01, 0.014], [s * 0.285, 1.108, 0.048, 0.015, 0.02], [s * 0.325, 1.134, 0.046, 0.015, 0.018], [s * 0.366, 1.15, 0.036, 0.007, 0.01]], 8);
    // the calyx under the shield: its turned-up rim, one of the two round leaves in it, a bud beside
    cord(s, [[0.137, 1.005], [0.136, 0.952], [0.112, 0.885], [0.065, 0.85], [0, 0.841]], 0.022, 0, 0.042);
    net(w, [[1.0, 0.04, 1], [0.93, 0.041, 1], [0.885, 0.04, 1], [0.863, 0.035, 0.9], [0.851, 0.022, 0.5]].map(([y, h, k]) => [-1, -0.8, -0.4, 0, 0.4, 0.8, 1].map((t) => w.at(s * 0.043 + t * h, y, t * t === 1 ? 0 : (0.018 + 0.032 * Math.sqrt(1 - t * t)) * k))), f.out);
    limb(w, [[s * 0.088, 0.855, 0.01, 0.012, 0.014], [s * 0.115, 0.9, 0.018, 0.017, 0.02], [s * 0.15, 0.95, 0.02, 0.026, 0.026], [s * 0.166, 0.99, 0.014, 0.02, 0.02], [s * 0.17, 1.006, 0.008, 0.006, 0.008]], 8);
    leaf(w, [[s * 0.03, 0.79, 0.03], [s * 0.05, 0.825, 0.045], [s * 0.09, 0.868, 0.035]], 0.036, 2); leaf(w, [[s * 0.012, 0.75, 0.04], [s * 0.02, 0.8, 0.052], [s * 0.024, 0.846, 0.04]], 0.034, 1);
    // the leaf from the knot that curls in at its end
    const curl: readonly (readonly [number, number, number])[] = [[0.045, 0.745, 0.012], [0.08, 0.776, 0.015], [0.12, 0.8, 0.018], [0.175, 0.817, 0.02], [0.222, 0.806, 0.021], [0.247, 0.775, 0.019], [0.24, 0.744, 0.017], [0.214, 0.735, 0.014], [0.198, 0.752, 0.01]];
    net(w, curl.map(([u, y, h], i) => { const a = curl[Math.max(0, i - 1)], b = curl[Math.min(curl.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ([[-1, 0], [-0.7, 0.03], [0, 0.04], [0.7, 0.03], [1, 0]] as const).map(([t, d]) => w.at(s * (u - (b[1] - a[1]) / l * h * t), y + (b[0] - a[0]) / l * h * t, d)); }), f.out);
    leaf(w, [[s * 0.05, 0.672, 0.02], [s * 0.085, 0.676, 0.034], [s * 0.115, 0.664, 0.02]], 0.026, 2);

    // under the shelf: the long ribbed leaf that turns up to the corner and rolls forward there, with an acanthus on its root
    strip(s, SWEEP, [[0, 0], [0.05, 0.05], [0.16, 0.06], [0.3, 0.046], [0.48, 0.058], [0.64, 0.046], [0.84, 0.062], [0.95, 0.05], [1, 0]]);
    limb(w, [[s * 0.552, 0.482, 0.05, 0.014, 0.02], [s * 0.57, 0.483, 0.058, 0.022, 0.032], [s * 0.63, 0.482, 0.058, 0.022, 0.032], [s * 0.646, 0.481, 0.05, 0.014, 0.02]], 8);
    for (let k = 0; k < 4; k++) limb(w, [[s * (0.155 + k * 0.035), 0.272 + k * 0.004, 0.052, 0.008, 0.01], [s * (0.172 + k * 0.035), 0.3 + k * 0.003, 0.058, 0.015, 0.018], [s * (0.196 + k * 0.034), 0.326, 0.052, 0.008, 0.01]], 6);
    // smooth ribbed leaves rising from the root, the outer one turning its tip forward under the shelf
    strip(s, [[[0.0, 0.2], [0.035, 0.2]], [[0.012, 0.25], [0.06, 0.238]], [[0.04, 0.315], [0.118, 0.288]], [[0.095, 0.37], [0.185, 0.335]], [[0.15, 0.412], [0.235, 0.383]], [[0.19, 0.45], [0.27, 0.43]], [[0.2, 0.48], [0.28, 0.47]]], [[0, 0], [0.06, 0.055], [0.2, 0.075], [0.34, 0.06], [0.5, 0.076], [0.66, 0.06], [0.82, 0.074], [0.95, 0.055], [1, 0]]);
    limb(w, [[s * 0.202, 0.48, 0.07, 0.01, 0.014], [s * 0.216, 0.482, 0.08, 0.018, 0.026], [s * 0.262, 0.48, 0.08, 0.018, 0.026], [s * 0.277, 0.478, 0.07, 0.01, 0.014]], 8);
    strip(s, [[[0.012, 0.34], [0.05, 0.33]], [[0.03, 0.4], [0.1, 0.375]], [[0.045, 0.445], [0.155, 0.42]], [[0.062, 0.472], [0.182, 0.446]], [[0.09, 0.48], [0.165, 0.468]]], [[0, 0], [0.12, 0.03], [0.5, 0.046], [0.88, 0.03], [1, 0]]);
    strip(s, [[[0.03, 0.2], [0.06, 0.206]], [[0.058, 0.25], [0.096, 0.235]], [[0.1, 0.292], [0.14, 0.262]], [[0.16, 0.322], [0.172, 0.27]]], [[0, 0.02], [0.15, 0.056], [0.5, 0.066], [0.85, 0.056], [1, 0]]);
    // the two ribs that close round a bare lens of the wall
    cord(s, [[0, 0.196], [0.14, 0.192], [0.245, 0.192], [0.3, 0.2], [0.34, 0.22], [0.366, 0.25], [0.352, 0.268]], 0.028, 0, 0.044); cord(s, [[0.05, 0.205], [0.085, 0.233], [0.13, 0.255], [0.188, 0.265], [0.262, 0.262], [0.305, 0.248], [0.332, 0.226]], 0.022, 0, 0.04);
    // a tile set on its corner, a flower in it
    const turn = s * 0.62; plate([0, 1, 2, 3].map((k): P2 => [s * 0.592 + Math.cos(turn + k * Math.PI / 2 + Math.PI / 4) * 0.062, 0.269 + Math.sin(turn + k * Math.PI / 2 + Math.PI / 4) * 0.062]), 0, 0.016);
    for (let k = 0; k < 4; k++) { const a = turn + k * Math.PI / 2; limb(w, [[s * 0.592 + Math.cos(a) * 0.006, 0.269 + Math.sin(a) * 0.006, 0.016, 0.006, 0.006], [s * 0.592 + Math.cos(a) * 0.02, 0.269 + Math.sin(a) * 0.02, 0.018, 0.012, 0.012], [s * 0.592 + Math.cos(a) * 0.034, 0.269 + Math.sin(a) * 0.034, 0.016, 0.005, 0.005]], 6); }
  }
  // the bud under the shelf, in the middle, on its stem
  limb(w, [[0, 0.192, 0.04, 0.05, 0.02], [0, 0.22, 0.045, 0.034, 0.026], [0, 0.3, 0.05, 0.02, 0.024], [0, 0.385, 0.05, 0.018, 0.022], [0, 0.405, 0.06, 0.029, 0.03], [0, 0.425, 0.06, 0.029, 0.032], [0, 0.438, 0.06, 0.037, 0.036], [0, 0.462, 0.065, 0.046, 0.042], [0, 0.485, 0.06, 0.034, 0.036], [0, 0.496, 0.05, 0.012, 0.014]], 10);
  for (const s of [-1, 1]) ball(w, w.at(s * 0.024, 0.478, 0.082), 0.022, 6, 4);
  // the knot: a foot, two rings, a neck that opens to the calyx
  limb(w, [[0, 0.632, 0.01, 0.1, 0.02], [0, 0.664, 0.012, 0.078, 0.03], [0, 0.679, 0.015, 0.067, 0.036], [0, 0.69, 0.015, 0.056, 0.03], [0, 0.703, 0.012, 0.069, 0.032], [0, 0.722, 0.012, 0.071, 0.034], [0, 0.733, 0.012, 0.052, 0.028], [0, 0.77, 0.015, 0.044, 0.032], [0, 0.81, 0.012, 0.05, 0.03], [0, 0.85, 0.01, 0.07, 0.026]], 12);

  // the coat
  rim(w, SHIELD, 0.018, 0.075, 0.01); roll(w, [[-0.298, 1.695], [0, 1.695], [0.298, 1.695]], 0.016, 0.075, 0.087);
  rim(w, INNER, 0.016, 0.075, 0.013); roll(w, [[-0.176, 1.567], [0, 1.567], [0.176, 1.567]], 0.016, 0.075, 0.088); board(w, INNER.map(([y, h]) => [Math.min(y, 1.56), Math.max(0.003, h - 0.014)] as const), 0.079, 0.07, 4);
  for (const [u, y, a] of [[-0.235, 1.628, 0], [0, 1.63, 0], [0.235, 1.628, 0], [-0.24, 1.355, 0], [0.24, 1.355, 0], [-0.15, 1.101, 0.66], [0.15, 1.101, -0.66]]) {
    const q = Math.cos(a), n = Math.sin(a), put = (ps: P2[]) => ps.map(([b, h]): P2 => [u + b * q - h * n, y + b * n + h * q]), box = (b0: number, h0: number, b1: number, h1: number) => put([[b0, h0], [b1, h0], [b1, h1], [b0, h1]]);
    const face = (ps: P2[]) => plate(ps, 0.075, 0.091); face(put([[-0.033, -0.014], [0.033, -0.014], [0.032, 0.008], [-0.032, 0.008]])); face(box(-0.012, 0.008, 0.012, 0.036));
    for (const t of [-1, 1]) { face(put([[t * 0.009, -0.036], [t * 0.035, -0.036], [t * 0.033, -0.014], [t * 0.009, -0.014]])); face(box(Math.min(t * 0.017, t * 0.032), 0.008, Math.max(t * 0.017, t * 0.032), 0.022)); }
  }
  // five small shields crosswise, each with its five pips, and the baton from the right shoulder down to the left
  for (const [u, y] of [[-0.093, 1.482], [0.093, 1.482], [0, 1.347], [-0.094, 1.223], [0.094, 1.223]]) { plate([[u - 0.029, y + 0.035], [u - 0.03, y - 0.008], [u - 0.02, y - 0.027], [u, y - 0.036], [u + 0.02, y - 0.027], [u + 0.03, y - 0.008], [u + 0.029, y + 0.035]], 0.079, 0.088); for (const [a, b] of [[-0.014, 0.02], [0.014, 0.02], [0, 0.002], [-0.012, -0.016], [0.012, -0.016]]) boss(w, u + a, y + b, 0.006, 0.088, 0.094); }
  for (const [a, b] of [[[0.142, 1.55], [0.118, 1.52]], [[0.066, 1.455], [0.024, 1.392]], [[-0.026, 1.322], [-0.068, 1.262]]] as [P2, P2][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l * 0.011, y = -(b[0] - a[0]) / l * 0.011; plate([[a[0] - x, a[1] - y], [a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y]], 0.079, 0.086); }

  // the coronet: half a ring, its front 6 cm higher than its ends, and five leaves on it whose tips turn over to the front
  const ring = (t: number, r: number, y: number) => w.at(Math.cos(t) * 0.3 * r, 1.718 + y + Math.sin(t) * 0.062, 0.02 + Math.sin(t) * 0.235 * r), N = 20, row = (r: number, y: number) => Array.from({ length: N + 1 }, (_, i) => ring(i / N * Math.PI, r, y));
  net(w, [row(0.91, 0), row(1, 0), row(1, 0.008)], f.out); net(w, [row(1, 0.008), row(1, 0.054)], f.out); net(w, [row(1, 0.054), row(0.92, 0.054)], f.out); net(w, [row(0.92, 0.054), row(0.91, 0)], back);
  for (let i = 0; i < 5; i++) {
    const t = i / 4 * Math.PI, out = v3(Math.cos(t) * 0.235, 0, Math.sin(t) * 0.3).normalize(), side = v3(-Math.sin(t) * 0.3, 0, Math.cos(t) * 0.235).normalize(), c = ring(t, 0.985, 0.05);
    const at = (a: number, h: number, d: number): V3 => c.clone().addScaledVector(side, a).add(v3(0, h, 0)).addScaledVector(out, d), face = { kit: own, at, out };
    // [height, half width, out]
    const form = [[0, 0.094, 0], [0.012, 0.068, 0], [0.028, 0.046, 0], [0.05, 0.029, 0.001], [0.07, 0.022, 0.003], [0.084, 0.027, 0.008], [0.102, 0.034, 0.018], [0.118, 0.032, 0.032], [0.124, 0.022, 0.046], [0.116, 0.01, 0.055]] as const;
    const wrap = (a: number, d: number) => d - a * a * 1.7; // it bends round with the ring
    net(face, form.map(([h, b, d]) => [-1, -0.5, 0, 0.5, 1].map((k) => at(b * k, h, wrap(b * k, d) + 0.014 * (1 - k * k)))), out); net(face, form.map(([h, b, d]) => [-1, 0, 1].map((k) => at(b * k, h - (d > 0.02 ? 0.008 : 0), wrap(b * k, d) - 0.012))), out.clone().negate());
    { const q = [at(-0.014, -0.022, 0.006), at(0, -0.045, 0.006), at(0.014, -0.022, 0.006), at(0, 0.001, 0.006)], top = at(0, -0.022, 0.022); for (let k = 0; k < 4; k++) own.tri(q[k], q[(k + 1) % 4], top, out); limb(face, [[0, 0.02, 0.006, 0.006, 0.008], [0, 0.05, 0.012, 0.009, 0.01], [0, 0.09, 0.024, 0.006, 0.008]], 5); } if (i < 4) ball(w, ring(t + Math.PI / 8, 1.015, 0.03), 0.012, 6, 4);
  }
}
