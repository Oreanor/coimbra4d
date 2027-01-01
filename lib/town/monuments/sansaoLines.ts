import { inRing } from '../../../src/geometry/planar.ts';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';

// Praça de Sansão about 1780-1796: cobbles between narrow courses of flat stone, straight towards the south and crossed slantwise before the monastery (alta-364; Magne 1796, coimbra-1).
// The spacing is measured on alta-364 against the house on the south side, 14.6 m wide: about 2.8 m. How far either kind went, and the slant, are guesses.
type P = readonly [number, number];
const UP = v3(0, 1, 0), STEP = 2.8, HALF = 0.08, BEND = -224;

export function sansaoLines(kit: MeshKit, ring: readonly P[], bed: Ground, detail: Detail) {
  if (detail === 2) return;
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], piece = detail ? 2.5 : 1;
  kit.material = 'paving';
  const course = (a: P, b: P, keep: (z: number) => boolean) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.ceil(l / piece);
    const at = (s: number, o: number) => { const [x, z] = [a[0] + tx * s - tz * o, a[1] + tz * s + tx * o]; return v3(x, bed(x, z) + 0.018, z); };
    const held = (s: number) => [-HALF, HALF].every((o) => { const [x, z] = [a[0] + tx * s - tz * o, a[1] + tz * s + tx * o]; return keep(z) && inRing(x, z, ring); });
    for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map((k) => k / n * l); if (held(p) && held(q)) kit.quad(at(p, -HALF), at(p, HALF), at(q, HALF), at(q, -HALF), UP); }
  };
  for (let x = -292.6 - Math.ceil((-292.6 - x0) / STEP) * STEP; x < x1; x += STEP) course([x, BEND], [x, z1], (z) => z >= BEND);
  const deep = BEND - z0, wide = x1 - x0;
  for (let c = -deep; c < wide + deep; c += STEP * Math.SQRT2) for (const s of [1, -1]) course([x0 + c, BEND], [x0 + c + s * deep, z0], (z) => z <= BEND);
}
