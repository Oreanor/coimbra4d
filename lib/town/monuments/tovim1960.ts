import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, Street } from '../city.ts';
import { courseOf, liftOf } from '../paving.ts';
import { streetGrade } from '../streetGrade.ts';
import { v3 } from './modernParts.ts';

// Rua Brigadeiro Correia Cardoso, the road of the tram to Tovim, by the two joined houses at 2474, -724: on commons-140 (1968) a pavement of smooth grey cement with a stone kerb runs before
// them from the setts to their walls, and ends with a low block of stone a little past the gate beside them. Everywhere else there the setts end in bare earth. That it was there in 1960 is a guess: the
// houses are on the plan of that year. How far it goes to the south-east, out of the picture, is a guess too. Dossier: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1210.
export const TOVIM_ROAD = 'rua-brigadeiro-correia-cardoso-2';
/** Metres along the street, from its bend to the terminus, and off its middle, to the right. */
export const PAVEMENT = { from: 229, to: 249, inner: 4.15, outer: 5.45, kerb: 0.16, high: 0.14 };

export function tovimPavement(kit: MeshKit, road: Street, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const way = courseOf(road), half = road.width / 2, grade = streetGrade(road, ground, half), lift = liftOf(road, detail), { from, to, inner, outer, kerb, high } = PAVEMENT, n = [8, 4][detail], UP = v3(0, 1, 0);
  const at = (s: number, u: number, y: number) => { const p = way.spot(s), x = p.x + p.nx * u, z = p.z + p.nz * u, e = Math.min(u, half), ex = p.x + p.nx * e, ez = p.z + p.nz * e; return v3(x, Math.max(grade(s, e, ex, ez), ground(ex, ez) - 0.04) + lift + y, z); };
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + (to - from) * i / n, from + (to - from) * (i + 1) / n], m = way.spot((a + b) / 2), back = v3(-m.nx, 0, -m.nz);
    kit.material = 'stone';
    kit.quad(at(a, inner, -0.1), at(b, inner, -0.1), at(b, inner, high), at(a, inner, high), back);
    kit.quad(at(a, inner, high), at(b, inner, high), at(b, inner + kerb, high), at(a, inner + kerb, high), UP);
    kit.material = 'slabWorn'; kit.quad(at(a, inner + kerb, high), at(b, inner + kerb, high), at(b, outer, high), at(a, outer, high), UP);
    kit.material = 'stone'; kit.quad(at(a, outer, -0.3), at(b, outer, -0.3), at(b, outer, high), at(a, outer, high), v3(m.nx, 0, m.nz));
  }
  for (const [s, k] of [[from, -1], [to, 1]]) { const p = way.spot(s); kit.quad(at(s, inner, -0.1), at(s, outer, -0.3), at(s, outer, high), at(s, inner, high), v3(-p.nz * k, 0, p.nx * k)); }
  // the block of stone at its upper end
  const a = from - 0.1, b = from + 0.35, h = 0.42, c = (s: number, u: number, y: number) => at(s, u, y), [u0, u1] = [outer - 0.75, outer];
  kit.quad(c(a, u0, h), c(b, u0, h), c(b, u1, h), c(a, u1, h), UP);
  const m = way.spot(from), along = v3(-m.nz, 0, m.nx);
  for (const [s, k] of [[a, -1], [b, 1]]) kit.quad(c(s, u0, -0.1), c(s, u1, -0.1), c(s, u1, h), c(s, u0, h), along.clone().multiplyScalar(k));
  for (const [u, k] of [[u0, -1], [u1, 1]]) kit.quad(c(a, u, -0.1), c(b, u, -0.1), c(b, u, h), c(a, u, h), v3(m.nx * k, 0, m.nz * k));
}
