import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { multipartCast } from './bronze.ts';
import { dinisCast } from './dinisCast.ts';
import { bar, courses, drawn, escutcheon, inscription, lid, pearl, plate, rounded, type Place, type Plan } from './stoneRelief.ts';

const cast = multipartCast(dinisCast);
// m over the paving, solved from two photographs of the front and four panoramas together: dossiers/dom-dinis.md
const SOLE = 5, PLINTH = 4.82, TOP = 4.63, LEDGE = 2.31, FOOT = 0.25, FRONT = 1.194, STEP = [0.32, 0.42];
/** Eight sides: half the front and where it stands, half the width and where the slanting sides end. */
const eight = (a: number, f: number, b: number, s: number): Plan => [[a, f], [b, s], [b, -s], [a, -f], [-a, -f], [-b, -s], [-b, s], [-a, f]];
const block = eight(0.96, FRONT, 1.39, 0.72), plinth = eight(0.86, 1.13, 1.13, 0.73), lower = eight(0.88, 1.13, 1.24, 0.68);
/** The shield leans in from its straight top to a round foot. */
const shield = (w: number, top: number, high: number): Plan => {
  const edge = [[1, 0], [0.985, 0.19], [0.95, 0.38], [0.89, 0.55], [0.81, 0.69], [0.71, 0.8], [0.57, 0.89], [0.39, 0.955], [0.19, 0.99]].map(([a, b]) => [a * w, top - b * high] as [number, number]);
  return [...edge.map(([a, b]) => [-a, b] as [number, number]), [0, top - high], ...edge.reverse()];
};

/** The shield of the kingdom with fourteen castles under an open crown, the name and his years. Measured on coimbra-31. */
function arms(kit: MeshKit, z: number, land: number) {
  const f = facade(kit, 0, z + FRONT, 0, 1), top = land + 4.115, middle = top - 0.4, field = 0.075, rim = 0.1;
  const outer = shield(0.462, top, 0.945), inner = drawn(outer, 0.022);
  outer.forEach((p, i) => {
    const j = (i + 1) % outer.length, q = outer[j], r = inner[j], s = inner[i], side = f.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0).sub(f.at(0, middle, 0));
    kit.quad(f.at(...p, 0), f.at(...q, 0), f.at(...q, rim), f.at(...p, rim), side);
    kit.quad(f.at(...p, rim), f.at(...q, rim), f.at(...r, rim), f.at(...s, rim), f.out);
    kit.quad(f.at(...s, rim), f.at(...r, rim), f.at(...r, field), f.at(...s, field), side.clone().negate());
  });
  kit.fan(inner.map((p) => f.at(...p, field)), f.out);
  // five castles above, three down each side, two on the bend and one at the foot
  const castles = [[-0.364, 0.1, 0], [-0.182, 0.1, 0], [0, 0.1, 0], [0.182, 0.1, 0], [0.364, 0.1, 0], [-0.35, 0.284, 0], [0.35, 0.284, 0], [-0.332, 0.472, 0.05], [0.332, 0.472, -0.05], [-0.293, 0.65, 0.2], [0.293, 0.65, -0.2], [-0.172, 0.798, 0.6], [0.172, 0.798, -0.6], [0, 0.852, 0]];
  for (const [u, h, lean] of castles) {
    const co = Math.cos(lean), si = Math.sin(lean), at: Place = (a, b, d) => f.at(u + a * co - b * si, top - h + a * si + b * co, d);
    const box = (a: number, b: number, e: number, g: number, d: number) => plate(kit, at, [[a, e], [b, e], [b, g], [a, g]], field, field + d);
    // three gates between four piers, a ledge over them, three merlons
    box(-0.06, 0.06, -0.047, -0.034, 0.034);
    for (const [a, b] of [[-0.052, -0.037], [-0.02, -0.008], [0.008, 0.02], [0.037, 0.052]]) box(a, b, -0.034, -0.002, 0.03);
    box(-0.052, 0.052, -0.002, 0.012, 0.03); box(-0.06, 0.06, 0.012, 0.023, 0.036);
    for (const s of [-0.044, 0, 0.044]) box(s - 0.014, s + 0.014, 0.023, 0.049, 0.032);
  }
  // the inner shield, on it five small ones in a cross, each with eleven round pieces
  plate(kit, f.at, shield(0.262, top - 0.15, 0.615), field, field + 0.02);
  for (const [u, h] of [[0, 0.277], [-0.15, 0.452], [0, 0.452], [0.15, 0.452], [0, 0.63]]) {
    const at: Place = (a, b, d) => f.at(u + a, top - h + b, field + 0.02 + d);
    plate(kit, at, escutcheon(0.06, 0.066, -0.006, 10), 0, 0.02);
    for (const [k, b] of [[3, 0.05], [2, 0.026], [3, 0.002], [2, -0.022], [1, -0.046]]) for (let i = 0; i < k; i++) {
      const a = (i - (k - 1) / 2) * 0.034;
      plate(kit, at, Array.from({ length: 6 }, (_, n) => [a + Math.cos(n * Math.PI / 3) * 0.0135, b + Math.sin(n * Math.PI / 3) * 0.0135] as [number, number]), 0.02, 0.026, 0.006);
    }
  }
  // half a crown stands out from the wall, its front lifted a little: a band set with pearls, a lily in the middle and one at either end
  const y = land + 4.135, RX = 0.475, RZ = 0.27, turn = (a: number, h: number, d: number) => { const k = 1 + Math.max(0, h) * 0.1 + Math.max(0, h - 0.15) * 0.45; return v3(Math.sin(a) * (RX * k + d), y + h + 0.07 * Math.cos(a) - 0.02, z + FRONT - 0.02 + Math.cos(a) * (RZ * k + d)); };
  const line = Array.from({ length: 25 }, (_, i) => -Math.PI / 2 + i / 24 * Math.PI);
  const band: [number, number][] = [[-0.05, 0], [0.012, 0], [0.012, 0.022], [0, 0.028], [0, 0.118], [0.014, 0.124], [0.014, 0.15], [-0.05, 0.15]];
  for (let k = 1; k < band.length; k++) for (let i = 1; i < line.length; i++) {
    const [d, h] = band[k - 1], [e, g] = band[k], m = (line[i] + line[i - 1]) / 2, rise = g - h, out = v3(Math.sin(m) * rise, d - e, Math.cos(m) * rise);
    kit.quad(turn(line[i - 1], h, d), turn(line[i], h, d), turn(line[i], g, e), turn(line[i - 1], g, e), out);
  }
  for (let i = -4; i <= 4; i++) pearl(kit, (a, h, d) => turn(a, h, d), i * 0.33, 0.073, 0.026, 0.004);
  for (const a0 of [-1.14, 0, 1.14]) {
    const stretch = Math.hypot(Math.cos(a0) * RX, Math.sin(a0) * RZ), at: Place = (s, h, d) => turn(a0 + s / stretch, h, d);
    plate(kit, at, [[-0.02, 0.14], [0.02, 0.14], [0.05, 0.215], [0.066, 0.275], [0.042, 0.345], [0, 0.405], [-0.042, 0.345], [-0.066, 0.275], [-0.05, 0.215]], -0.03, 0.012, 0.026);
    plate(kit, at, [[-0.05, 0.176], [0.05, 0.176], [0.05, 0.198], [-0.05, 0.198]], -0.03, 0.034);
    // a leaf rises beside the lily and rolls in upon a pearl
    const scroll = Array.from({ length: 15 }, (_, i): [number, number, number] => {
      const t = i / 14, turn = Math.PI * (1 - 1.55 * Math.max(0, t - 0.3) / 0.7), r = 0.05 - 0.018 * t;
      return t < 0.3 ? [0.016 + t / 0.3 * 0.042, 0.15 + (t / 0.3) ** 0.8 * 0.088, 0.012 + t * 0.03] : [0.108 + Math.cos(turn) * r, 0.238 + Math.sin(turn) * r, 0.021 - 0.011 * Math.abs(t - 0.5) * 2];
    });
    for (const s of [-1, 1]) { bar(kit, at, scroll.map(([u, h, r]) => [u * s, h, r]), -0.03, 0.014); pearl(kit, at, s * 0.108, 0.232, 0.018, 0.006); }
  }
  kit.material = 'iron'; // letters darkened by a filling
  inscription(kit, f.at, 'D. DINIS', land + 3.005, 0.005, 0.0296, 0.0295, 0.0155, 0.026);
  inscription(kit, f.at, 'MCCLXI', land + 2.74, 0.004, 0.0128, 0.0116, 0.0045, 0.009);
  inscription(kit, f.at, 'MCCCXXV', land + 2.65, 0.004, 0.0104, 0.0116, 0.0045, 0.008);
}

/** King Dinis by Francisco Franco, set up in the 1950s: scripts/town/dom-dinis.py, dossiers/dom-dinis.md. */
export const domDinis: Builder = (kit, it, ground, detail, year) => {
  const z = -it.size[1] / 2, land = Math.max(...block.map(([x, w]) => ground(x, z + w)));
  // the round step in the paving of our day; the first photographs show grass up to the stone
  if ((year ?? 2026) >= 2000 && detail < 2) {
    // level over the highest point of the sloping mosaic round it (dinisPaving lies some 0.25 above the ground)
    const top = STEP[detail] + Math.max(land, ...Array.from({ length: 16 }, (_, i) => ground(3.6 * Math.cos(i * Math.PI / 8), z + 3.6 * Math.sin(i * Math.PI / 8))));
    kit.material = 'paving'; turned(kit, 0, z, [[3.6, land - 0.9], [3.6, top - 0.04], [3.56, top]], detail ? 20 : 48);
  }
  kit.material = 'marble'; // he and his pedestal are of one limestone
  const n = detail ? 1 : 7, round = (p: Plan, reach: number) => (detail === 2 ? p : rounded(p, reach, n)), shaft = round(lower, 0.3), at = (y: number, plan: Plan) => ({ y: land + y, plan });
  const base = round(drawn(lower, 0.06), 0.28), joint = (y: number, plan: Plan) => (detail ? [] : [at(y - 0.007, plan), at(y, drawn(plan, 0.007)), at(y + 0.007, plan)]);
  courses(kit, z, [at(-0.9, base), at(FOOT, base), at(FOOT, shaft), ...joint(0.405, shaft), ...joint(1.4, shaft), at(LEDGE, shaft)]);
  kit.fan(block.map(([x, w]) => v3(x, land + LEDGE, z + w)), v3(0, -1, 0));
  const between = (t: number): Plan => block.map(([x, w], i) => [x + (plinth[i][0] - x) * t, w + (plinth[i][1] - w) * t]);
  courses(kit, z, [at(LEDGE, block), ...joint(3.1, block), ...joint(3.87, block), at(TOP, block), ...(detail ? [] : [at(TOP + 0.035, between(0.45)), at(TOP + 0.09, between(0.8))]), at(PLINTH, plinth), at(SOLE, plinth)]);
  lid(kit, plinth, z, land + SOLE);
  if (!detail) arms(kit, z, land);
  else if (detail === 1) { const f = facade(kit, 0, z + FRONT, 0, 1); plate(kit, f.at, shield(0.462, land + 4.115, 0.945), 0, 0.1); f.block(-0.47, 0.47, land + 4.13, land + 4.3, 0, 0.25); }
  cast(kit, v3(0, land + SOLE, z), detail, 'marble');
};
