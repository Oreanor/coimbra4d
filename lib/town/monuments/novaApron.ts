import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { v3, type Facade } from './modernParts.ts';

// The steps before the New Cathedral: a platform with five sides and a flight all round it that runs into the slope, so that there are seven steps at the eastern end, ten in the middle and twelve in
// the west. Measured on the photograph of the 1870s (alta-218; its camera: dossiers/era-details-1873.md, ticket 445) to some 0.3 m. The colour slide of about 1952 (arquin-fau 24944) shows the same flight
// with a step or two more in the west; no picture shows another, so it serves every year. GUESS: that the steps of 1640-1698 were these.
/** The corners of the platform on one side and how far each goes out with every step down, m. */
export const CORNERS = [{ at: [9.6, 0], go: [0.31, 0] }, { at: [7.85, 4.7], go: [0.2, 0.42] }, { at: [3.15, 7.25], go: [0.09, 0.4] }] as const;
export const RISE = 0.155;
/** The outline `k` steps down, from the right end to the left. */
export const outline = (k: number): [number, number][] => { const half = CORNERS.map(({ at, go }): [number, number] => [at[0] + go[0] * k, at[1] + go[1] * k]); return [...half, ...half.toReversed().map(([u, d]): [number, number] => [-u, d])]; };
/** How many steps show at most: down to the lowest land at the foot. */
export function stepsDown(ground: Ground, top: number) { let n = 6; while (n < 15 && outline(n - 1).some(([u, d]) => ground(u, d) < top - n * RISE)) n++; return n; }

export function novaApron(f: Facade, ground: Ground, top: number, detail: Detail) {
  const { kit, at } = f, n = stepsDown(ground, top), each = detail ? 5 : 1, up = v3(0, 1, 0), mid = at(0, 0, 0); kit.material = 'paving';
  const head = outline(0).map(([u, d]) => at(u, top, d)); kit.fan(head, up);
  for (let k = 0; k < n; k += each) {
    const a = outline(k), b = outline(k + each), y = top - k * RISE, low = k + each >= n ? y - RISE * each - 1 : y - RISE * each;
    for (let i = 0; i + 1 < a.length; i++) {
      const [p, q] = [a[i], a[i + 1]], out = at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2).sub(mid);
      kit.quad(at(p[0], low, p[1]), at(q[0], low, q[1]), at(q[0], y, q[1]), at(p[0], y, p[1]), out);
      if (k + each < n) kit.quad(at(p[0], low, p[1]), at(q[0], low, q[1]), at(b[i + 1][0], low, b[i + 1][1]), at(b[i][0], low, b[i][1]), up);
    }
  }
}
