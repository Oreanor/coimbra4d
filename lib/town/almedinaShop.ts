import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import { ball } from './monuments/cruzArms.ts';
import { arm, placed, plate, run, spray, vineHead, type Face, type P2 } from './almedinaCarving.ts';

// The shop front of Rua do Arco de Almedina 21-25, beside the tower: two glazed lights with red bars, a balcony with a stone balustrade between them, two pairs of
// pilasters with carved heads and garlands. Laid flat from two photographs of 2025 whose cameras were solved together; the lengths agree within 0.05 m, the depths
// within about 0.15 m. `u` from the middle of the wall, `y` over the ground floor of the house (33.42). Measures: ticket 221, dossiers/today/arco-de-almedina/README.md.

/** Ticket 1426: a photograph whose camera fits the laser at the foot and at the eaves (1.5 points left over) puts the whole front lower and a little taller than it was first read: 2.11 to 1.50, 5.33 to 4.89 over the floor. The numbers below are the first reading, `TRUE` gives what is drawn. */
export const TRUE = (y: number) => 1.036 * y - 0.632, READ = (y: number) => (y + 0.632) / 1.036;
/** The two lights of the front, left empty by the house: from, to, foot over the floor, head. */
export const SHOP = { low: { u: 3.525, half: 2.465, top: 2.11 }, high: { u: 3.615, half: 2.345, foot: 3.25, top: 5.33 }, balcony: [0.5, 6.55], deck: 2.5, rail: 3.26 } as const;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** The top of the low wall under the glass: 31.5 m over the sea. */
const PARAPET = -1.24;
const AXES = [0.87, 6.21] as const, UPPER = [1.04, 6.19] as const, BAR = 'limeGarnet', STONE = 'carvedAncaPale', DEEP = 'limeGrey';

/** How far the balcony stands out: nearly straight at the ends, a step, then a long swell to its middle. */
function reach(u: number) {
  const t = Math.abs(u - 3.525) / 3.025; if (t > 0.83) return 0.75; if (t > 0.6) return 0.82 + 0.03 * (0.83 - t) / 0.23;
  return 0.85 + 0.4 * (0.5 + 0.5 * Math.cos(Math.PI * t / 0.6));
}
const LINE = [0.5, 1, 1.012, 1.3, 1.6, 1.85, 2.1, 2.35, 2.6, 2.9, 3.2, 3.525], PLAN = [...LINE, ...LINE.slice(0, -1).reverse().map((u) => 7.05 - u)];

export function almedinaShop(f0: Face, floor: number, over: (u: number) => number, detail: Detail) {
  const f: Face = { ...f0, at: (u, y, d) => f0.at(u, floor + TRUE(y), d) }, street = (u: number) => READ(over(u)), { kit } = f, near = detail === 0, keep = kit.material, nil = f.at(0, 0, 0), way = (u: number, y: number, d: number) => f.at(u, y, d).sub(nil);
  const box = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => {
    const p = (u: number, y: number, d: number) => f.at(u, y, d); kit.quad(p(a, y0, d1), p(b, y0, d1), p(b, y1, d1), p(a, y1, d1), f.out);
    if (d1 - d0 > (near ? 0.02 : 0.06)) { kit.quad(p(a, y1, d0), p(b, y1, d0), p(b, y1, d1), p(a, y1, d1), UP); kit.quad(p(a, y0, d0), p(b, y0, d0), p(b, y0, d1), p(a, y0, d1), DOWN); for (const [u, s] of [[a, -1], [b, 1]]) kit.quad(p(u, y0, d0), p(u, y0, d1), p(u, y1, d1), p(u, y1, d0), way(s, 0, 0)); }
  };
  // ---- the two lights: glass a little behind the face of the bars, then the bars
  const G = 0.012, T = 0.045, upright = (u: number, y0: number, y1: number, w = 0.03) => box(u - w / 2, u + w / 2, y0, y1, G, T), level = (y: number, a: number, b: number, w = 0.03) => box(a, b, y - w / 2, y + w / 2, G, T - 0.004);
  const diamond = (c: number, a: number, b: number, y0: number, y1: number) => { const m = (y0 + y1) / 2, p: P2[] = [[a, m], [c, y1], [b, m], [c, y0]]; for (let i = 0; i < 4; i++) kit.beam(f.at(...p[i], (G + T) / 2), f.at(...p[(i + 1) % 4], (G + T) / 2), 0.026, T - G - 0.01, f.out); };
  const { low, high } = SHOP, L = low.u - low.half, R = low.u + low.half, l = high.u - high.half, r = high.u + high.half, foot = (u: number) => street(u) + 0.02, bed = Math.min(street(L), street(R), street(low.u)) - 0.3;
  const glass = (a: number, b: number, y0: number, y1: number) => { kit.material = 'glass'; kit.quad(f.at(a, y0, G), f.at(b, y0, G), f.at(b, y1, G), f.at(a, y1, G), f.out); };
  glass(L, R, bed, low.top); glass(l, r, SHOP.deck, high.top);
  kit.material = BAR;
  for (const [u, w] of [[L + 0.03, 0.06], [2.36, 0.07], [4.56, 0.07], [R - 0.03, 0.06]]) upright(u, bed, low.top, w);
  level(low.top - 0.025, L, R, 0.05); level(0.9, L, R, 0.07);
  for (const [u, w] of [[l + 0.03, 0.06], [1.79, 0.05], [2.36, 0.06], [4.74, 0.06], [5.33, 0.05], [r - 0.03, 0.06]]) upright(u, SHOP.deck, u < l + 0.1 || u > r - 0.1 ? high.top : 4.79, w);
  level(high.top - 0.025, l, r, 0.05); level(4.79, l, r, 0.055); box(l, r, SHOP.deck, high.foot, G, 0.035);
  // the doors on either side of the display: two leaves with a board at the foot; the low white wall under the glass of the middle
  for (const [a, b] of [[L + 0.06, 2.325], [4.595, R - 0.06]]) { const g = foot((a + b) / 2); box(a, b, bed, g + 0.42, G, 0.035); if (detail < 2) { upright((a + b) / 2, g, 0.87, 0.085); for (const u of [a + 0.03, b - 0.03]) upright(u, g, 0.87, 0.055); } }
  kit.material = 'white'; box(2.395, 4.525, bed, PARAPET, G, 0.05); kit.material = STONE; { const top = Math.max(street(L), street(R)) + 0.07; box(0.66, 6.42, bed, top, 0, 0.16); }
  if (detail === 2) { kit.material = BAR; level(1.5, L, R, 0.06); for (const y of [4.52, 3.98]) level(y, 2.36, 4.74, 0.06); } else {
    kit.material = BAR; level(PARAPET + 0.02, 2.395, 4.525, 0.05); level(1.25, L, R); level(1.78, L, R);
    const bays = [[[1.71, 1.38, 2.03]], [[3.08, 2.71, 3.44], [3.83, 3.44, 4.21]], [[5.28, 4.93, 5.64]]];
    for (const u of [1.38, 2.03, 2.71, 3.44, 4.21, 4.93, 5.64]) upright(u, 0.9, low.top);
    for (const [c, a, b] of bays.flat()) { upright(c, 0.9, 1.25); upright(c, 1.78, low.top); if (near) diamond(c, a, b, 1.25, 1.78); }
    level(5.06, l, r); for (const u of [1.52, 1.79, 2.08, 2.36, 2.65, 2.94, 3.24, 3.53, 3.83, 4.12, 4.43, 4.74, 5.05, 5.33, 5.65]) upright(u, u > 2.5 && u < 4.6 ? high.foot : 4.79, high.top);
    for (const y of [4.52, 4.25, 3.98, 3.71, 3.44]) level(y, 2.36, 4.74);
    if (near) { for (const [c, a, b] of [[1.79, 1.52, 2.08], [2.94, 2.65, 3.24], [4.12, 3.83, 4.43], [5.33, 5.05, 5.65]]) diamond(c, a, b, 4.8, high.top - 0.035); for (const [c, a, b] of [[2.94, 2.65, 3.24], [4.12, 3.83, 4.43]]) diamond(c, a, b, 3.98, 4.52); }
  }
  // ---- the pale band over the lower light and the cornice over the upper one
  kit.material = 'white'; box(L, R, low.top, 2.44, 0, 0.05);
  kit.material = STONE;
  run(f, [[1.24, 5.36], [5.99, 5.36]], near ? [[0, 0], [0.005, 0.05], [0.06, 0.055], [0.07, 0.085], [0.14, 0.09], [0.15, 0.12], [0.22, 0.125], [0.25, 0.19], [0.33, 0.21], [0.37, 0.27], [0.47, 0.28], [0.51, 0]] : [[0, 0], [0.02, 0.06], [0.2, 0.12], [0.36, 0.27], [0.47, 0.28], [0.51, 0]]);
  // ---- the lower pilasters: a plain shaft, hanging carving, the head of a woman under the balcony's end
  for (const u of AXES) {
    kit.material = STONE; box(u - 0.165, u + 0.165, Math.min(bed, street(u) - 0.3), 2.44, 0, 0.1); box(u - 0.2, u + 0.2, Math.min(bed, street(u) - 0.3), street(u) + 0.34, 0, 0.14);
    if (detail === 2) continue;
    if (near) run(f, [[u - 0.11, street(u) + 0.42], [u - 0.11, 1.74], [u + 0.11, 1.74], [u + 0.11, street(u) + 0.42]], [[-0.012, 0.096], [-0.004, 0.118], [0.01, 0.118], [0.018, 0.096]], true);
    run(f, [[u - 0.22, 2.36], [u + 0.22, 2.36]], [[-0.02, 0.1], [-0.01, 0.2], [0.02, 0.23], [0.03, 0.28], [0.08, 0.28]]);
    kit.material = DEEP; vineHead(placed(f, u, 1.79, 0.09, 0.93), 0, 0, 0, near); spray(f, u, 1.74, 0.1, 0.22, 0.52, near);
  }
  // ---- the upper pilasters: shaft, a bracket that widens, a garland, a small bent cornice and a shell on top
  for (const u of UPPER) {
    kit.material = STONE; box(u - 0.165, u + 0.165, SHOP.deck, 4.86, 0, 0.1); box(u - 0.195, u + 0.195, 5.43, 6.05, 0, 0.24);
    if (detail === 2) { box(u - 0.24, u + 0.24, 4.9, 5.43, 0, 0.22); box(u - 0.4, u + 0.4, 6.0, 6.14, 0, 0.34); continue; }
    if (near) run(f, [[u - 0.11, SHOP.deck + 0.2], [u - 0.11, 4.76], [u + 0.11, 4.76], [u + 0.11, SHOP.deck + 0.2]], [[-0.012, 0.096], [-0.004, 0.118], [0.01, 0.118], [0.018, 0.096]], true);
    run(f, [[u - 0.185, 4.86], [u + 0.185, 4.86]], [[-0.02, 0.1], [0, 0.14], [0.04, 0.14], [0.06, 0.1]]);
    // the bracket: narrow at its foot, hollowed, broad under its slab
    const rows: [number, number, number][] = [[4.92, 0.15, 0.11], [5.05, 0.165, 0.15], [5.2, 0.2, 0.2], [5.3, 0.235, 0.27]];
    for (let i = 0; i + 1 < rows.length; i++) { const [a, b] = [rows[i], rows[i + 1]]; kit.quad(f.at(u - a[1], a[0], a[2]), f.at(u + a[1], a[0], a[2]), f.at(u + b[1], b[0], b[2]), f.at(u - b[1], b[0], b[2]), way(0, -0.5, 1)); for (const s of [-1, 1]) kit.quad(f.at(u + s * a[1], a[0], 0), f.at(u + s * a[1], a[0], a[2]), f.at(u + s * b[1], b[0], b[2]), f.at(u + s * b[1], b[0], 0), way(s, -0.3, 0)); }
    run(f, [[u - 0.265, 5.3], [u + 0.265, 5.3]], [[0, 0.2], [0.005, 0.29], [0.04, 0.31], [0.06, 0.33], [0.13, 0.33], [0.13, 0.2]]);
    run(f, [[u - 0.43, 6.0], [u - 0.34, 6.005], [u - 0.22, 6.035], [u - 0.11, 6.1], [u, 6.15], [u + 0.11, 6.1], [u + 0.22, 6.035], [u + 0.34, 6.005], [u + 0.43, 6.0]], [[-0.02, 0.2], [0, 0.29], [0.03, 0.31], [0.05, 0.36], [0.1, 0.37], [0.1, 0]]);
    plate(f, [[u - 0.3, 6.0], [u + 0.3, 6.0], [u + 0.18, 6.06], [u, 6.16], [u - 0.18, 6.06]], [u, 6.05], 0, 0.235);
    kit.material = DEEP;
    for (const x of [-1, 0, 1]) arm(f, [[u + x * 0.07, 4.95, 0.11, 0.022, 0.012], [u + x * 0.085, 5.08, 0.17, 0.04, 0.02], [u + x * 0.11, 5.2, 0.215, 0.042, 0.022], [u + x * 0.125, 5.27, 0.27, 0.03, 0.018], [u + x * 0.128, 5.25, 0.3, 0.012, 0.01]], near ? 7 : 3, near ? 6 : 4);
    spray(f, u, 6.0, 0.24, 0.34, 0.54, near);
    // the festoon that hangs to the corners on either side
    for (const s of [-1, 1]) for (const [x, y, z, q] of near ? [[0.1, 5.83, 0.265, 0.03], [0.14, 5.765, 0.265, 0.042], [0.19, 5.7, 0.25, 0.052], [0.225, 5.62, 0.22, 0.056], [0.17, 5.635, 0.262, 0.036], [0.235, 5.54, 0.19, 0.044], [0.24, 5.475, 0.17, 0.03]] : [[0.14, 5.77, 0.25, 0.05], [0.21, 5.64, 0.22, 0.07]]) ball(f, f.at(u + s * x, y, z), q, near ? 7 : 5, near ? 4 : 3);
    // the shell between two scrolls
    for (const s of [-1, 1]) arm(f, [[u + s * 0.02, 6.24, 0.24, 0.03, 0.05], [u + s * 0.1, 6.22, 0.25, 0.035, 0.06], [u + s * 0.155, 6.27, 0.25, 0.034, 0.06], [u + s * 0.14, 6.335, 0.25, 0.03, 0.055], [u + s * 0.09, 6.33, 0.25, 0.026, 0.05], [u + s * 0.1, 6.29, 0.25, 0.02, 0.05]], near ? 9 : 4, near ? 6 : 4);
    for (const x of near ? [-2, -1, 0, 1, 2] : [-1, 0, 1]) { const a = x * (near ? 0.36 : 0.6); arm(f, [[u, 6.26, 0.24, 0.016, 0.03], [u + Math.sin(a) * 0.1, 6.26 + Math.cos(a) * 0.1, 0.26, 0.032, 0.045], [u + Math.sin(a) * 0.17, 6.26 + Math.cos(a) * 0.17, 0.24, 0.012, 0.02]], near ? 4 : 2, near ? 6 : 4); }
  }
  // ---- the balcony: a moulded slab, a base, turned balusters, a hand rail
  const plan = detail === 2 ? [PLAN[0], PLAN[4], PLAN[11], PLAN[18], PLAN[22]] : near ? PLAN : PLAN.filter((_, i) => i % 2 === 0), [u0, u1] = SHOP.balcony;
  const sweep = (prof: readonly P2[], from = u0, to = u1) => { // `prof`: how far outside (+) or inside (-) the edge, and the height
    const p = (u: number, o: number, y: number): V3 => f.at(u + (u === u0 ? -o : u === u1 ? o : 0), y, reach(u) + o), us = plan.filter((u) => u >= from && u <= to);
    for (let j = 0; j + 1 < prof.length; j++) { const [a, b] = [prof[j], prof[j + 1]], o = way(0, a[0] - b[0], b[1] - a[1]); for (let i = 0; i + 1 < us.length; i++) kit.quad(p(us[i], ...a), p(us[i + 1], ...a), p(us[i + 1], ...b), p(us[i], ...b), o); }
  };
  const ends = (prof: readonly P2[], back: number) => { for (const s of [-1, 1]) for (let j = 0; j + 1 < prof.length; j++) { const [[a, y0], [b, y1]] = [prof[j], prof[j + 1]], e = s < 0 ? u0 : u1; kit.quad(f.at(e + s * a, y0, back), f.at(e + s * a, y0, 0.75 + a), f.at(e + s * b, y1, 0.75 + b), f.at(e + s * b, y1, back), way(s * (y1 - y0), a - b, 0)); } };
  const slab: P2[] = detail < 2 ? [[-0.16, 2.2], [-0.1, 2.225], [-0.07, 2.28], [-0.07, 2.32], [-0.02, 2.36], [0, 2.39], [0, 2.44], [-0.04, 2.46], [-0.06, 2.5]] : [[-0.16, 2.2], [0, 2.38], [-0.06, 2.5]];
  kit.material = STONE; sweep(slab); ends(slab, 0);
  const flat = (y: number, o: number, n: V3) => { for (let i = 0; i + 1 < plan.length; i++) { const e = (u: number) => u + (u === u0 ? -o : u === u1 ? o : 0), [a, b] = [plan[i], plan[i + 1]]; kit.quad(f.at(e(a), y, 0), f.at(e(b), y, 0), f.at(e(b), y, reach(b) + o), f.at(e(a), y, reach(a) + o), n); } };
  kit.material = 'white';
  for (let i = 0; i + 1 < plan.length; i++) { const e = (u: number) => u + (u === u0 ? 0.16 : u === u1 ? -0.16 : 0), [a, b] = [plan[i], plan[i + 1]]; kit.quad(f.at(e(a), 2.44, 0), f.at(e(b), 2.44, 0), f.at(e(b), 2.2, reach(b) - 0.16), f.at(e(a), 2.2, reach(a) - 0.16), way(0, -1, -0.2)); }
  for (const [e, s] of [[u0 + 0.16, 1], [u1 - 0.16, -1]]) kit.tri(f.at(e, 2.2, 0), f.at(e, 2.44, 0), f.at(e, 2.2, 0.59), way(s, 0, 0));
  kit.material = STONE; flat(SHOP.deck, -0.06, UP);
  const base: P2[] = [[-0.09, SHOP.deck], [-0.09, 2.6], [-0.27, 2.6], [-0.27, SHOP.deck]], rail: P2[] = near ? [[-0.25, 3.12], [-0.11, 3.12], [-0.09, 3.15], [-0.05, 3.17], [-0.05, 3.22], [-0.08, 3.26], [-0.28, 3.26], [-0.31, 3.22], [-0.31, 3.17], [-0.25, 3.12]] : [[-0.27, 3.12], [-0.08, 3.12], [-0.05, 3.2], [-0.09, 3.26], [-0.28, 3.26], [-0.27, 3.12]];
  for (const q of [base, rail]) { kit.material = q === base ? STONE : DEEP; sweep(q); for (const s of [-1, 1]) { const e = s < 0 ? u0 : u1; for (let j = 0; j + 1 < q.length; j++) { const [[a, y0], [b, y1]] = [q[j], q[j + 1]]; kit.quad(f.at(e + s * a, y0, 0), f.at(e + s * a, y0, 0.75 + a), f.at(e + s * b, y1, 0.75 + b), f.at(e + s * b, y1, 0), way(s * (y1 - y0), a - b, 0)); } } }
  kit.material = STONE;
  for (const s of [-1, 1]) { const e = s < 0 ? u0 : u1, a = e - s * 0.08, b = e - s * 0.3; box(Math.min(a, b), Math.max(a, b), 2.58, 3.14, 0.45, 0.67); }
  if (detail === 2) { sweep([[-0.18, 2.6], [-0.18, 3.12]], 0.5, 6.55); kit.material = keep; return; }
  const baluster = (u: number, d: number) => {
    const c = f.at(u, 0, d), s = near ? 8 : 4, prof: P2[] = near ? [[0.062, 2.6], [0.062, 2.65], [0.045, 2.665], [0.05, 2.71], [0.076, 2.8], [0.07, 2.86], [0.04, 2.95], [0.034, 3], [0.05, 3.04], [0.062, 3.06], [0.062, 3.12]] : [[0.06, 2.6], [0.075, 2.8], [0.036, 2.98], [0.06, 3.12]], y0 = c.y;
    for (let i = 0; i + 1 < prof.length; i++) for (let k = 0; k < s; k++) { const [[p, y], [q, h]] = [prof[i], prof[i + 1]], t = (j: number, w: number, z: number) => { const a = (j + 0.5) / s * Math.PI * 2; return v3(c.x + Math.cos(a) * w, y0 + z, c.z + Math.sin(a) * w); }, m = (k + 1) / s * Math.PI * 2; kit.quad(t(k, p, y), t(k + 1, p, y), t(k + 1, q, h), t(k, q, h), v3(Math.cos(m) * (h - y), p - q, Math.sin(m) * (h - y))); }
  };
  const n = 19, span = u1 - u0 - 0.78; for (let i = 0; i < n; i++) { const u = u0 + 0.39 + span * (i + 0.5) / n; baluster(u, reach(u) - 0.18); }
  for (const u of [u0 + 0.18, u1 - 0.18]) for (const d of [0.13, 0.32]) baluster(u, d);
  // ---- two iron scrolls that carry it
  kit.material = 'iron';
  for (const u of [2.36, 4.56]) {
    arm(f, [[u, 1.64, 0.07, 0.02, 0.022], [u, 1.9, 0.07, 0.02, 0.022], [u, 2.38, 0.07, 0.02, 0.022]], 2, 4); arm(f, [[u, 2.37, 0.06, 0.02, 0.022], [u, 2.16, 0.9, 0.02, 0.022]], 1, 4);
    arm(f, [[u, 1.66, 0.08, 0.016, 0.02], [u, 1.74, 0.2, 0.016, 0.02], [u, 1.92, 0.3, 0.016, 0.02], [u, 2.08, 0.5, 0.016, 0.02], [u, 2.14, 0.84, 0.016, 0.02]], near ? 9 : 4, 4);
    if (near) for (const [y, d, r] of [[2.18, 0.22, 0.12], [1.95, 0.17, 0.08], [2.16, 0.45, 0.07]]) arm(f, Array.from({ length: 9 }, (_, i): [number, number, number, number, number] => { const a = i / 8 * Math.PI * 2; return [u, y + Math.cos(a) * r, d + Math.sin(a) * r, 0.012, 0.012]; }), 10, 4);
  }
  kit.material = keep;
}
