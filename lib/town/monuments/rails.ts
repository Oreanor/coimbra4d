import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import type { Path } from '../walls.ts';

/**
 * A single line of railway on its bed of gravel, for the branch from Coimbra to Lousã (1906): rows of data/streets.json of the kind `road` whose id begins with `linha-`.
 *   KNOWN: its gauge, the broad one of the peninsula, 1.668 m between the rails. GUESSED: sleepers of 2.6 m every 60 cm, drawn a little further apart.
 */
export const isRailway = (id: string) => /^linha-/.test(id);
const HALF = 1.668 / 2 + 0.035, UP = v3(0, 1, 0);
/** `bed`: how high the gravel lies. */
export function rails(kit: MeshKit, path: Path, bed: Ground, detail: Detail) {
  if (detail > 1) return;
  const at = (s: number, d: number, y: number) => { const p = path.spot(s), x = p.x + p.nx * d, z = p.z + p.nz * d; return v3(x, bed(p.x, p.z) + y, z); }, ss = path.cuts(0, path.length, detail ? 10 : 5);
  if (!detail) { kit.material = 'timberDark'; for (let s = 0.5; s < path.length; s += 0.9) kit.quad(at(s - 0.13, -1.3, 0.05), at(s + 0.13, -1.3, 0.05), at(s + 0.13, 1.3, 0.05), at(s - 0.13, 1.3, 0.05), UP); }
  kit.material = 'iron';
  for (let i = 0; i + 1 < ss.length; i++) for (const k of [-1, 1]) if (detail) kit.quad(at(ss[i], k * HALF - 0.06, 0.2), at(ss[i + 1], k * HALF - 0.06, 0.2), at(ss[i + 1], k * HALF + 0.06, 0.2), at(ss[i], k * HALF + 0.06, 0.2), UP); else kit.beam(at(ss[i], k * HALF, 0.12), at(ss[i + 1], k * HALF, 0.12), 0.07, 0.16, UP);
}
