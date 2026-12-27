// How far the town goes: round the forum, and since step 5 of the plan (26.12.2026) east and south as far as Portela, over Olivais, Solum,
// Norton de Matos, Vale das Flores and Quinta da Portela. Everything that asks "is this still in the town" asks here.
// Metres from the forum of Aeminium, x east, z south (as everything in data/).

/** m round the forum */
export const ROUND = 1700;
/** The wing to the east and south. It ends just beyond the ring road, which runs along the edge of the town: Circular Externa in the north-east, Avenida da Boavista in the south. The near land (NEAR_REACH of coimbra.ts) goes on past it on every side. */
export const WING: readonly (readonly [number, number])[] = [[580, -1590], [590, -1800], [860, -1995], [1330, -2010], [1900, -1710], [2480, -1570], [2710, -1250], [2740, -600], [2640, -100], [2750, 700], [2750, 1500], [2480, 2050], [2440, 2720], [2170, 2870], [1720, 2990], [1280, 3000], [830, 2890], [520, 2640], [385, 2440], [360, 2190], [340, 1660]];
const inWing = (x: number, z: number) => { let on = false; for (let i = 0, j = WING.length - 1; i < WING.length; j = i++) { const [a, b] = WING[i], [c, d] = WING[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };
/** Whether a place is in the town that is built and that the eye may go over. */
export const inReach = (x: number, z: number) => Math.hypot(x, z) <= ROUND || inWing(x, z);
/** The nearest place to this one that is in reach: itself, or a point on the edge. */
export function keptIn(x: number, z: number): [number, number] {
  if (inReach(x, z)) return [x, z];
  const out = Math.hypot(x, z), best: [number, number] = [x * ROUND / out, z * ROUND / out]; let least = out - ROUND;
  for (let i = 0; i < WING.length; i++) {
    const [a, b] = WING[i], [c, d] = WING[(i + 1) % WING.length], l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)), p = a + (c - a) * t, q = b + (d - b) * t, far = Math.hypot(x - p, z - q);
    if (far < least) { least = far; best[0] = p; best[1] = q; }
  }
  return best;
}
/** How far past the edge of the town a place lies, m: 0 in it. */
export function offReach(x: number, z: number) { if (inReach(x, z)) return 0; const [a, b] = keptIn(x, z); return Math.hypot(x - a, z - b); }
/**
 * Every plant has its place within these, m: a middle, east and south of the forum, and how far round it. From there on a wood is only a colour of the land (scripts/land.mjs;
 * lib/looks/ground.ts). The other two are for the wing: whoever stands on its edge has trees for a kilometre before him, and the near land goes on past the last of them.
 */
export const SOWN: readonly (readonly [number, number, number])[] = [[0, 0, 3200], [1400, -600, 2600], [1400, 1600, 2550]];
export const isSown = (x: number, z: number) => SOWN.some(([a, b, far]) => Math.hypot(x - a, z - b) <= far);
