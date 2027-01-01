import type { Builder } from '../build.ts';
import type { House } from '../city.ts';
import { firstPasso } from '../firstPasso.ts';
import { upperPasso } from '../passos.ts';

/**
 * The three wayside chapels of the climb to Santa Clara before today's houses closed round them: sites/coimbra-timeline/dossiers/passos-de-santa-isabel/README.md. The same drawings as in 2026
 * (passos.ts, firstPasso.ts) without the doors and stairs beside them, all in limewash; the tiles inside come in 1750. Each outline is the measured one, seen from the middle of its front.
 */
const RINGS: Record<string, { seed: number; lift: number; ring: [number, number][] }> = {
  first: { seed: 1262083910, lift: 30.97, ring: [[-850.4, 782.8], [-850.4, 779.6], [-850.8, 778.3], [-854.9, 779.6], [-853.6, 783.3]] },
  second: { seed: 622382077, lift: 39.96, ring: [[-886.3, 741.3], [-888.2, 737.7], [-890.1, 738.6], [-889.2, 742.2]] },
  third: { seed: 28396856, lift: 49.91, ring: [[-921.5, 697.1], [-923.8, 694.3], [-926.5, 696.6], [-924.3, 699.4]] },
};
export const isabelPasso: Builder = (kit, it, ground, detail, year) => {
  const { seed, lift, ring } = RINGS[String(it.look?.which)], a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  const outline = ring.map(([x, z]): [number, number] => { const u = x - it.at[0], v = z - it.at[1]; return [u * oz - v * ox, u * ox + v * oz]; });
  const house = { seed, outline, foot: Math.min(...outline.map(([x, z]) => ground(x, z))) } as unknown as House, alone = { lift, tiles: year >= 1750 };
  if (it.look?.which === 'first') firstPasso(kit, house, detail, alone); else upperPasso(kit, house, detail, alone);
};
export const ISABEL_PASSO_KINDS: Record<string, Builder> = { isabelPasso };
