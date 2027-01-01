import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { multipartCast } from './bronze.ts';
import { papa } from './papaCast.ts';
import { inscription, type Place } from './stoneRelief.ts';

// John Paul II by Cabral Antunes, 1985, on Praça João Paulo II. The figure is scripts/town/joao-paulo-ii.py.
// Sizes off street views of 2026 and Diego Delso's photograph of 2012, solved together; the place off the orthophotograph of 2025. See dossiers/joao-paulo-ii.md.
const { far, mass, head, ...rest } = papa;
const cast = multipartCast([head, ...Object.values(rest), far, mass]);
const up = v3(0, 1, 0);
/** The four steps, from the grass: half their breadth, and how much is cut off a corner. */
const STEPS: [number, number][] = [[1.935, 0.813], [1.615, 0.625], [1.295, 0.438], [1, 0.265]];
/** The height of the steps, of the granite die on them, and of the lower course under the bronze. */
export const PAPA = { step: 0.155, steps: 0.62, die: 2.188, sole: 2.308, half: 0.793 } as const;
/** The oval of grass, half its length and breadth, and its bearing from the front of the statue; then the bed of low flowers in it. */
export const LAWN = { long: 13.09, broad: 8.57, lean: 0.19, bed: [10.5, 6.32] } as const;

const eight = (r: number, cut: number, y: number, z: number) => {
  const f = r - cut;
  return [[-f, r], [f, r], [r, f], [r, -f], [f, -r], [-f, -r], [-r, -f], [-r, f]].map(([x, d]) => v3(x, y, z + d));
};

function island(kit: MeshKit, ground: Ground, z: number, detail: Detail) {
  const n = detail === 0 ? 64 : detail === 1 ? 32 : 16, rows = detail ? 5 : 9, c = Math.cos(LAWN.lean), s = Math.sin(LAWN.lean);
  const oval = (a: number, b: number, q: number) => [a * Math.cos(q) * c - b * Math.sin(q) * s, a * Math.cos(q) * s + b * Math.sin(q) * c];
  /** The grass lies level round the steps and comes down to the kerb with the ground. */
  const grass = (q: number, t: number): V3 => {
    const [x, w] = oval(LAWN.long + 0.1, LAWN.broad + 0.1, q), r = Math.hypot(x, w), u = (2.3 + (r - 2.3) * t) / r, h = ground(x * u, z + w * u);
    return v3(x * u, Math.max(h + 0.08 * t, (h + 0.13) * Math.min(1, t * 1.7)), z + w * u);
  };
  const strip = (i: number) => Array.from({ length: rows + 1 }, (_, j) => grass(2 * Math.PI * i / n, j / rows));
  kit.material = 'lawn';
  let a = strip(0);
  for (let i = 1; i <= n; i++) {
    const b = strip(i);
    kit.tri(v3(0, a[0].y, z), a[0], b[0], up);
    for (let j = 1; j <= rows; j++) kit.quad(a[j - 1], a[j], b[j], b[j - 1], up);
    a = b;
  }
  if (detail === 2) return;
  // the bed: low leaves with yellow heads over them
  const around = detail ? 48 : 150;
  const bed = (i: number, side: number, high: number) => {
    const q = 2 * Math.PI * i / around, [ex, ew] = oval(LAWN.long + 0.1, LAWN.broad + 0.1, q), edge = Math.hypot(ex, ew);
    const t = (Math.hypot(...oval(LAWN.bed[0], LAWN.bed[1], q) as [number, number]) + side - 2.3) / (edge - 2.3), p = grass(q, t);
    return v3(p.x, p.y + high, p.z);
  };
  const waves = (i: number) => detail ? 0.13 : 0.12 + 0.025 * Math.sin(i * 2.4) + 0.02 * Math.sin(i * 1.1);
  for (let i = 0; i < around; i++) {
    const row = (k: number) => [bed(k, -0.2, -0.05), bed(k, -0.12, waves(k % around) * 0.8), bed(k, 0.12, waves(k % around) * 0.8), bed(k, 0.2, -0.05)], p = row(i), q = row(i + 1);
    const out = p[3].clone().sub(p[0]).setY(0).normalize();
    kit.material = 'leaf';
    kit.quad(p[0], p[1], q[1], q[0], out.clone().negate().setY(0.5)); kit.quad(p[2], p[3], q[3], q[2], out.clone().setY(0.5));
    kit.material = 'yellow';
    kit.quad(p[1], p[2], q[2], q[1], up);
  }
}

function pedestal(kit: MeshKit, z: number, detail: Detail) {
  // limestone: each step has a slab a little proud of its riser
  STEPS.forEach(([r, cut], i) => {
    const y = i * PAPA.step, top = y + PAPA.step, lip = detail === 0 ? 0.012 : 0;
    kit.material = 'kerb';
    kit.loft(eight(r - lip, cut, i ? y : -0.9, z), eight(r - lip, cut, top - 0.045, z));
    kit.material = 'marble';
    kit.loft(eight(r, cut, top - 0.045, z), eight(r, cut, top, z), [lip > 0, true]);
  });
  const { half, steps, die, sole } = PAPA;
  kit.material = 'limeGrey';
  kit.loft(eight(half, 0.146, steps, z), eight(half, 0.146, die, z), [false, true]);
  kit.loft(eight(0.715, 0.09, die, z), eight(0.715, 0.09, sole, z), [false, true]);
  if (detail === 2) return;
  kit.material = 'limeDark';
  for (let side = 0; side < 4; side++) { // three slabs to a side
    const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][side], out = v3(s, 0, c);
    const line = (u: number, r: number, y0: number, y1: number, w: number) => {
      const p = (a: number, y: number) => v3(s * r + c * a, y, z + c * r - s * a);
      kit.quad(p(u - w, y0), p(u + w, y0), p(u + w, y1), p(u - w, y1), out);
    };
    for (const u of [-0.266, 0.266]) { line(u, half + 0.0015, steps, die, 0.005); line(u - 0.07, 0.7165, die, sole, 0.003); }
  }
  if (detail) return;
  // bronze letters on studs. The V and an 8 had fallen off by 2026; the words are kept whole.
  const front: Place = (u, h, d) => v3(u, sole + h, z + half + d);
  kit.material = 'bronze';
  inscription(kit, front, 'A', -0.243, 0.01, 0.012, 0.015, 0.0082);
  inscription(kit, front, 'JOÃO PAULO II', -0.424, 0.01, 0.012, 0.0148, 0.0082, 0, 2.08);
  inscription(kit, front, '18-5-1985', -0.599, 0.01, 0.0115, 0.0155, 0.0082, 0, 1.1);
  inscription(kit, front, 'RECORDANDO A SUA VISITA A COIMBRA', -0.783, 0.007, 0.0072, 0.0092, 0.0052, 0, 2);
  inscription(kit, front, '15-5-1982', -0.925, 0.007, 0.0082, 0.0087, 0.0052, 0, 1.14);
  kit.material = 'white'; // a small plate, its print too fine to read
  const plate = (u: number, h: number, d: number) => front(u, h, d), x0 = -0.112, x1 = 0.095, y0 = -1.365, y1 = -1.065;
  kit.loft([plate(x0, y0, 0), plate(x1, y0, 0), plate(x1, y1, 0), plate(x0, y1, 0)], [plate(x0, y0, 0.006), plate(x1, y0, 0.006), plate(x1, y1, 0.006), plate(x0, y1, 0.006)], [false, true]);
}

export const joaoPauloII: Builder = (kit, it, ground, detail) => {
  const z = -it.size[1] / 2;
  island(kit, ground, z, detail);
  pedestal(kit, z, detail);
  cast(kit, v3(0, PAPA.sole, z), detail, 'bronze');
};
