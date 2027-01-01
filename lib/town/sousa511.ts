import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import { lift } from './coelho521.ts';
import { onFloor } from './sameFloor.ts';
import { street, type Detail } from './vasco522.ts';

// Bairro Sousa Pinto, ticket 511, Street View of September 2026:
// sites/coimbra-timeline/dossiers/today/bairro-sousa-pinto/README.md.

/** Floor on record and the sill at the door (ticket 1091). The doors stand on the lane of the Bairro Sousa Pinto, not on the pavement of the Calçada above it,
 * which hides their feet from the street: the 84.2 m of ticket 511 for no. 33 was that pavement. By rays from the panoramas, levelled on the lane in the laser of 2024. */
const FLOORS: Readonly<Record<number, readonly [was: number, is: number]>> = {
  578446918: [82.17, 82.6], // 33
  1414359199: [82.62, 82.92], // 35, its foot seen from no. 31 (ticket 1251)
  1416250380: [83.07, 83.5], // 39-41
  724762912: [83.48, 83.87], // 43-47
  1117372914: [83.66, 84.05], // 55-57
};
/** 55-57 turns its second wall to the lane, the first stands against no. 53. */
const CORNER = 1117372914;
export function sousaPlot(h: House): House {
  const known = FLOORS[h.seed];
  if (!known || h.front?.from !== 2026 || !onFloor(h, known[0])) return h;
  const up = lift(h, known[0], known[1]);
  // The land along the front was told from the slope under the lane: the doors stand on its paving.
  const front = h.seed === CORNER ? 1 : 0, paved = (v: number | number[]) => Array.isArray(v) ? [-.05, ...v.slice(1)] : -.05;
  return { ...up, ...(up.land && { land: up.land.map((v, i) => i === front || i === front + 1 ? paved(v) : v) }) };
}

/** 43-47: turned balusters in the middle third of the parapet, plain wall on either side. */
export function sousaTrim(kit: MeshKit, h: House, detail: Detail) {
  if (h.seed !== 724762912 || h.front?.from !== 2026 || !h.front.parapetHeight || !h.outline || detail === 2) return;
  const top = h.front.profile?.eaves ?? h.lidar?.eaves;
  if (top == null) return;
  const { f, l } = street(kit, h), a = l * .33, b = l * .67, y0 = top + .16, y1 = top + .84, n = detail ? 6 : 12, save = kit.material;
  kit.material = 'dark'; f.panel(a, b, y0, y1, .045);
  kit.material = h.front.wall!;
  for (let i = 0; i < n; i++) {
    const u = a + (b - a) * (i + .5) / n;
    f.block(u - .045, u + .045, y0, y1, .045, .1);
    if (!detail) f.block(u - .075, u + .075, y0 + .14, y0 + .38, .045, .13);
  }
  kit.material = save;
}
