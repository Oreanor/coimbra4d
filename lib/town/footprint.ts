import type { House, P } from './city.ts';

type Footprint = Pick<House, 'at' | 'w' | 'd' | 'turn' | 'outline'>;

/** The ground a house stands on. */
export const houseRing = (h: Footprint): P[] => {
  if (h.outline) return h.outline.slice();
  const a = h.turn * (Math.PI / 180), ox = Math.sin(a), oz = -Math.cos(a);
  const at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  return [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)];
};
