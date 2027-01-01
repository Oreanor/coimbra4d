import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import type { Path } from '../walls.ts';

/**
 * A single line of railway on its bed of gravel, for the branch from Coimbra to Lousã (1906): rows of data/streets.json of the kind `road` whose id begins with `linha-`.
 *   KNOWN: its gauge, the broad one of the peninsula, 1.668 m between the rails. GUESSED: sleepers of 2.6 m every 60 cm, drawn a little further apart.
 */
export const isRailway = (id: string) => /^linha-/.test(id);
const RAIL_OFFSET = 1.668 / 2 + 0.035;
const UP = v3(0, 1, 0);

/** Use a vertical section at every station. Rotating the end face
 * with the slope would open a gap between the deck and the embankment. */
export function railHeads(kit: MeshKit, cuts: readonly number[], detail: Detail,
  at: (s: number, offset: number, rise: number) => V3) {
  kit.material = 'iron';
  for (const sign of [-1, 1]) {
    const d = sign * RAIL_OFFSET;
    const ring = (s: number) => [
      at(s, d + 0.035, 0.20), at(s, d - 0.035, 0.20),
      at(s, d - 0.035, 0.04), at(s, d + 0.035, 0.04),
    ];
    let prev = ring(cuts[0]);
    for (let i = 1; i < cuts.length; i++) {
      const next = ring(cuts[i]);
      if (detail) kit.quad(prev[0], prev[1], next[1], next[0], UP);
      else kit.loft(prev, next, [false, false]);
      prev = next;
    }
  }
}

/** `bed`: how high the gravel lies. */
export function rails(kit: MeshKit, path: Path, bed: Ground, detail: Detail) {
  if (detail > 1) return;
  // level across the track, on the highest of the gravel under a sleeper: on a side slope the ends would sink into it
  const high = (x: number, z: number, nx: number, nz: number) => Math.max(...[-1.3, 0, 1.3].map((d) => bed(x + nx * d, z + nz * d)));
  const at = (s: number, d: number, y: number) => { const p = path.spot(s); return v3(p.x + p.nx * d, high(p.x, p.z, p.nx, p.nz) + y, p.z + p.nz * d); }, ss = path.cuts(0, path.length, detail ? 10 : 5);
  if (!detail) { kit.material = 'timberDark'; for (let s = 0.5; s < path.length; s += 0.9) kit.quad(at(s - 0.13, -1.3, 0.09), at(s + 0.13, -1.3, 0.09), at(s + 0.13, 1.3, 0.09), at(s - 0.13, 1.3, 0.09), UP); }
  railHeads(kit, ss, detail, at);
}
