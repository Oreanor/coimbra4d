import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import { multipartCast } from './bronze.ts';
import { joaoCast } from './joaoCast.ts';
import { bar, escutcheon, inscription, lid, plate, prism, type Place, type Plan } from './stoneRelief.ts';

const cast = multipartCast(joaoCast);
// m from the middle: his soles, the prow of the pedestal, how fast its two faces fall back, its half width and back.
// The plan is solved together with the cameras of portugal-95 and commons-224.
const SOLE = 3.64, PROW = 1.19, FALL = 1.08, HALF = 1.22, BACK = -0.34, BASE = 0.28;
const face = (x: number) => PROW - Math.abs(x) * FALL;

/** The arms under a crown and the plate with the name, hung on the cut edge of the prow: measured on commons-224. */
function arms(kit: MeshKit, z: number, sole: number, detail: Detail) {
  const front = z + 1.18, f = facade(kit, 0, front, 0, 1), top = sole - 0.56, w = 0.36, round = top - 0.44, n = detail ? 6 : 20;
  f.block(-0.37, 0.37, sole - 2.1, sole - 1.48, -0.6, 0);
  // the crown is round, it stands out before the shield and its back is lost in the stone
  const y = top - 0.02, c = front - 0.16;
  turned(kit, 0, c, detail ? [[0.33, y], [0.36, y + 0.13]] : [[0, y], [0.34, y], [0.34, y + 0.025], [0.325, y + 0.035], [0.33, y + 0.085], [0.35, y + 0.095], [0.355, y + 0.125], [0.33, y + 0.135]], detail ? 10 : 48);
  if (detail) { plate(kit, f.at, escutcheon(w, top, round, n), -0.6, 0); return; }
  const field = -0.024, outer = escutcheon(w, top, round, n), inner = escutcheon(w - 0.02, top - 0.02, round, n);
  outer.forEach((p, i) => {
    const j = (i + 1) % outer.length, q = outer[j], r = inner[j], s = inner[i], side = f.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0).sub(f.at(0, round, 0));
    kit.quad(f.at(...p, -0.6), f.at(...q, -0.6), f.at(...q, 0), f.at(...p, 0), side);
    kit.quad(f.at(...p, 0), f.at(...q, 0), f.at(...r, 0), f.at(...s, 0), f.out);
    kit.quad(f.at(...s, 0), f.at(...r, 0), f.at(...r, field), f.at(...s, field), side.clone().negate());
  });
  kit.fan(inner.map(p => f.at(...p, field)), f.out);
  // seven castles, the lower two lean with the edge
  for (const [u, h, lean, k] of [[-0.27, 0.115, 0, 1], [0, 0.115, 0, 1], [0.27, 0.115, 0, 1], [-0.28, 0.39, 0, 0.88], [0.28, 0.39, 0, 0.88], [-0.17, 0.655, 0.55, 0.8], [0.17, 0.655, -0.55, 0.8]]) {
    const co = Math.cos(lean) * k, si = Math.sin(lean) * k, at: Place = (a, b, d) => f.at(u + a * co - b * si, top - h + a * si + b * co, d);
    const box = (a: number, b: number, e: number, g: number, d: number) => plate(kit, at, [[a, e], [b, e], [b, g], [a, g]], field, d);
    box(-0.058, 0.058, -0.09, -0.07, 0.004); box(-0.048, 0.048, -0.07, 0.005, -0.004); box(-0.058, 0.058, 0.005, 0.022, 0.004);
    for (const s of [-0.046, 0.046]) box(s - 0.012, s + 0.012, 0.022, 0.05, 0);
    box(-0.022, 0.022, 0.022, 0.066, -0.002); box(-0.03, 0.03, 0.066, 0.078, 0.004);
    for (const s of [-0.023, 0, 0.023]) box(s - 0.007, s + 0.007, 0.078, 0.092, 0.002);
  }
  // an inner shield with the five quinas in a cross, five round pieces on each
  plate(kit, f.at, escutcheon(0.21, top - 0.215, top - 0.475, 16), field, 0);
  for (const [u, h] of [[0, 0.3], [-0.135, 0.445], [0, 0.445], [0.135, 0.445], [0, 0.59]]) {
    const at: Place = (a, b, d) => f.at(u + a, top - h + b, d);
    plate(kit, at, escutcheon(0.059, 0.066, -0.008, 10), 0, 0.016);
    for (const [a, b] of [[-0.031, 0.041], [0.031, 0.041], [0, 0.004], [-0.029, -0.026], [0.029, -0.026]])
      plate(kit, at, Array.from({ length: 8 }, (_, k) => [a + Math.cos(k * Math.PI / 4) * 0.0165, b + Math.sin(k * Math.PI / 4) * 0.0165] as [number, number]), 0.016, 0.022, 0.006);
  }
  // six lilies on round arches with a pearl between each two, the band below is set with pearls
  const pearl = (at: Place, u: number, h: number, r: number) => {
    const o = at(u, h, 0); turned(kit, o.x, o.z, [[0, o.y - r], [r * 0.8, o.y - r * 0.6], [r, o.y], [r * 0.8, o.y + r * 0.6], [0, o.y + r]], 8);
  };
  for (let k = -2; k <= 2; k++) {
    const turn = k * Math.PI / 3, at: Place = (s, h, d) => { const a = turn + s / 0.35, r = 0.335 + Math.max(0, h - 0.13) * 0.16 + d; return v3(Math.sin(a) * r, y + h, c + Math.cos(a) * r); };
    plate(kit, at, [[-0.012, 0.235], [0.012, 0.235], [0.03, 0.285], [0.018, 0.325], [0, 0.36], [-0.018, 0.325], [-0.03, 0.285]], -0.02, 0.012, 0.014);
    plate(kit, at, [[-0.01, 0.135], [0.01, 0.135], [0.012, 0.222], [-0.012, 0.222]], -0.02, 0.01);
    plate(kit, at, [[-0.03, 0.218], [0.03, 0.218], [0.03, 0.238], [-0.03, 0.238]], -0.024, 0.02);
    for (const s of [-1, 1]) {
      bar(kit, at, ([[0.012, 0.238, 0.008], [0.03, 0.275, 0.015], [0.062, 0.302, 0.02], [0.1, 0.302, 0.024], [0.13, 0.275, 0.022], [0.134, 0.24, 0.016], [0.112, 0.222, 0.01], [0.094, 0.232, 0.006]] as [number, number, number][])
        .flatMap((p, i, all) => i ? [p.map((v, j) => (v + all[i - 1][j]) / 2) as typeof p, p] : [p]).map((p, i, all) => (i % 2 || !i || i === all.length - 1 ? p : p.map((v, j) => v / 2 + (all[i - 1][j] + all[i + 1][j]) / 4)) as typeof p).map(([u, h, r]) => [u * s, h, r]), -0.018, 0.01);
      bar(kit, at, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 + i / 8); return [s * 0.0915 + Math.cos(a) * 0.082, 0.222 + Math.sin(a) * 0.078, 0.01] as [number, number, number]; }), -0.016, 0.004);
    }
    pearl(at, 0.183, 0.236, 0.022);
    for (let i = -2.5; i < 3; i++) pearl(at, i * 0.026, 0.06, 0.011);
  }
  kit.material = 'iron';
  // heavy bronze letters, set as commons-224 shows them: the three strokes of the number stand close together
  for (const [word, u] of [['D.', -0.232], ['JOÃO', -0.023], ['III', 0.21]] as const)
    inscription(kit, (a, h, d) => f.at(a + u, h, d), word, sole - 1.693, 0.005, 0.014, 0.0113, 0.008, 0.0135, 1.45);
  inscription(kit, f.at, '1502-1557', sole - 1.848, 0.005, 0.0089, 0.0084, 0.0072, 0, 1.75);
}

/** John III by Francisco Franco, 1950: scripts/town/joao-iii.py, dossiers/joao-iii.md. */
export const joaoIII: Builder = (kit, it, ground, detail) => {
  const z = -it.size[1] / 2, slot = 0.108;
  // the low base stands clear of the paving all round
  const land = Math.max(...[[0, PROW], [HALF, 0], [-HALF, 0], [0, BACK]].map(([x, w]) => ground(x, z + w)));
  const sole = land + SOLE, foot = land + BASE, low = sole + 1.64, high = sole + 2.52;
  kit.material = 'marble'; // he and his pedestal are of one limestone
  const grow = 0.16, base: Plan = [[0, PROW + grow * 1.3], [HALF + grow, face(HALF) + grow * 0.3], [HALF + grow, BACK - 0.41 - grow], [-HALF - grow, BACK - 0.41 - grow], [-HALF - grow, face(HALF) + grow * 0.3]];
  prism(kit, base, z, land - 0.8, foot); lid(kit, base, z, foot);
  // two faces meet in a prow, its edge is cut by a slot
  const block: Plan = [[slot, face(slot)], [HALF, face(HALF)], [HALF, BACK], [-HALF, BACK], [-HALF, face(HALF)], [-slot, face(slot)]];
  prism(kit, detail ? block : [...block, [-slot, face(slot) - 0.12], [slot, face(slot) - 0.12]], z, foot, sole);
  lid(kit, [[HALF, face(HALF)], [HALF, BACK], [-HALF, BACK], [-HALF, face(HALF)], [-slot, face(slot)], [-slot, face(slot) - 0.12], [slot, face(slot) - 0.12], [slot, face(slot)]].filter((_, i) => i < 5 || i > 6) as Plan, z, sole);
  // behind his legs the faces go on upward as two piers about a splayed recess
  const right: Plan = [[0.78, face(0.78)], [HALF, face(HALF)], [HALF, BACK], [0.3, BACK], [0.3, -0.2]];
  const left: Plan = [[-0.68, face(0.68)], [-HALF, face(HALF)], [-HALF, BACK], [-0.3, BACK], [-0.3, -0.2]];
  prism(kit, right, z, sole, high); lid(kit, right, z, high);
  prism(kit, left, z, sole, low); lid(kit, left, z, low);
  const back: Plan = [[-0.3, -0.2], [0.3, -0.2], [0.3, BACK], [-0.3, BACK]]; prism(kit, back, z, sole, low); lid(kit, back, z, low);
  // a lower slab against the back
  const slab: Plan = [[-1, BACK], [1, BACK], [1, BACK - 0.41], [-1, BACK - 0.41]]; prism(kit, slab, z, foot, sole + 0.79); lid(kit, slab, z, sole + 0.79);
  if (detail < 2) arms(kit, z, sole, detail);
  cast(kit, v3(0, sole, z), detail, 'marble');
};
