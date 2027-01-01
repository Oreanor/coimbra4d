import type { House, Monument } from './city.ts';

// What lies under a point of the screen: what the look meets first, be it a building, an ordinary house, or the ground, the water and the bridges.

/** From where one looks, metres from the middle of the town and over the sea, and which way: a step of one metre. */
export type Look = { east: number; north: number; fromAlt: number; e: number; n: number; u: number };
type Standing = Monument & { floor?: number };
type Scene = {
  monuments: readonly Standing[];
  /** a house, anything else that is built (null), only air (undefined) */
  met(x: number, z: number, altitude: number): House | null | undefined;
  /** what one would stand on there, for a look that comes from `above` */
  ground(x: number, z: number, above: number): number | null;
};
/** `x`, `z`, `height`: where the look ends. Neither a house nor a building: the bare ground, or a wall. */
export type Aimed = { x: number; z: number; height: number; house?: House; monument?: Standing };

/** how far one may look, m: from one end of the town to the other */
const FARTHEST = 6000;
/** a box of a building is so much wider than its walls, m */
const SLACK = 2;
/** what is narrower and has no walls to be met, a fountain, a statue, a cross, is taken by its box alone, m */
const SLIGHT = 15;

/** Where the look goes into the box of a building and out of it, m on; none if it goes past. It lies behind its front. */
function through({ east, north, fromAlt, e, n, u }: Look, m: Standing): [number, number] | null {
  const a = m.turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), px = east - m.at[0], pn = north + m.at[1], floor = m.floor ?? 0;
  let t0 = 0, t1 = FARTHEST;
  for (const [p, d, lo, hi] of [[px * c - pn * s, e * c - n * s, -m.size[0] / 2, m.size[0] / 2], [px * s + pn * c, e * s + n * c, -m.size[1], 0], [fromAlt, u, floor - 4, floor + m.size[2]]]) {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return null; continue; }
    const q = (lo - p) / d, r = (hi - p) / d; t0 = Math.max(t0, Math.min(q, r)); t1 = Math.min(t1, Math.max(q, r));
  }
  return t0 < t1 ? [t0, t1] : null;
}
/** Whether a building has walls that stop a look, by its middle: a court, a garden and a fountain have none. */
function solid(m: Standing, scene: Scene) {
  const a = m.turn * Math.PI / 180, back = m.size[1] / 2;
  return scene.met(m.at[0] - Math.sin(a) * back, m.at[1] + Math.cos(a) * back, (m.floor ?? 0) + Math.min(2, m.size[2] / 2)) === null;
}

export function aimAlong(look: Look, scene: Scene): Aimed | null {
  const on = (far: number) => ({ x: look.east + look.e * far, z: -(look.north + look.n * far), height: look.fromAlt + look.u * far });
  let end = Infinity, hit: House | 'wall' | 'ground' | undefined, above = look.fromAlt;
  // (one may stand in a wall that is then drawn away: what one is in is not what one looks at)
  let within = true;
  for (let far = 0.5; far < FARTHEST; far += Math.max(0.4, Math.min(far < 1500 ? 1.2 : 3, far * 0.01))) {
    const { x, z, height } = on(far), met = scene.met(x, z, height);
    if (met === undefined) within = false;
    else if (!within) { end = far; hit = met ?? 'wall'; break; }
    const ground = scene.ground(x, z, above);
    if (ground != null && height <= ground) { end = far; hit = 'ground'; break; }
    above = height;
  }
  let found: Standing | undefined;
  for (const m of scene.monuments) {
    const box = through(look, m); if (!box || box[0] > end + SLACK) continue;
    const ends = end <= box[1] + SLACK, wide = Math.max(m.size[0], m.size[1]), walls = solid(m, scene);
    if (walls ? !(ends && hit === 'wall') : wide >= SLIGHT && !(ends && (hit === 'wall' || hit === 'ground'))) continue;
    // a tower in the ranges round it: the smaller of two
    if (!found || m.size[0] * m.size[1] < found.size[0] * found.size[1]) found = m;
  }
  if (found) return { ...on(Math.min(end, through(look, found)![1])), monument: found };
  if (hit === undefined) return null;
  return typeof hit === 'object' ? { ...on(end), house: hit } : on(end);
}
