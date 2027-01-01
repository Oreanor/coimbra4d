import type { Builder } from '../build.ts';
import { mould } from './bronze.ts';
import { GABLE, front, inFeira } from './loios.ts';
import { loiosCast } from './loiosCast.ts';
import { loiosPieces } from './loiosSites.ts';
import { MeshKit } from './modernParts.ts';

/** Saint John, his eagle and the arms on the gable of the Lóios college, near at hand (farther off loios.ts draws the plain mass). Carved by
 * scripts/town/loios-john.py, set in loiosSites.ts. */
const moulds: Record<string, ReturnType<typeof mould>> = {};
export const loiosFigures: Builder = (kit, it, _land, detail) => {
  if (detail) return;
  const f = front(new MeshKit()), m = inFeira(it);
  for (const { cast, matter, at: [u, y, d], size, twin } of loiosPieces) {
    const { vertices, indices } = moulds[cast] ??= mould(loiosCast[cast]);
    for (const s of twin ? [1, -1] : [1]) {
      kit.material = matter;
      kit.smoothSurface(vertices.map(v => f.at(u + s * v.x * size, GABLE.base + y + v.y * size, d + v.z * size).applyMatrix4(m)), s > 0 ? indices : indices.map((_, i) => indices[i - i % 3 + 2 - i % 3]));
    }
  }
};
