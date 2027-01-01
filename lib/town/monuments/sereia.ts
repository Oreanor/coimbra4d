import { sereiaPitch } from './santaCruzPitch.ts';
import { sereiaGate } from './sereiaGate.ts';
import { sereiaCascade } from './sereiaCascade.ts';
import { sereiaStair } from './sereiaStair.ts';
import { sereiaLake } from './sereiaLake.ts';
import type { Builder } from '../build.ts';

export { sereiaGate, sereiaCascade, sereiaStair, sereiaLake };

/**
 * The garden at the top of the canons' farm (Jogo da Bola, Parque de Santa Cruz, Jardim da Sereia), laid out about 1723-50.
 *   KNOWN: the plan: J. Baptista Lopes's sheet 11 of 1934, 1:1000, laid on today's streets, good to 4 m. The gate, the ball court, the cascade and
 *   the long stair have files of their own (sereiaGate.ts, sereiaCascade.ts, sereiaStair.ts): photographs through solved cameras and the LiDAR of 2024. What the figures are: M. Nunes 2005.
 */
const TURN = 273.5;
/** at, turn, size, floor for data/monuments.json */
export const SEREIA = {
  'sereia-gate': { at: [561.57, -42.91], turn: TURN, size: [20.9, 6.4, 12.9], floor: 66.5 },
  'sereia-cascade': { at: [655.82, -37.01], turn: TURN, size: [19, 9, 11.6], floor: 67.67 },
  'sereia-stair': { at: [760.34, 67.53], turn: 311.97, size: [8.2, 9.2, 6.9], floor: 85.19 },
  'sereia-lake': { at: [720.6, -16.8], turn: 180, size: [31.4, 31.4, 1], floor: 80 },
} as const;
export const SEREIA_KINDS: Record<string, Builder> = { sereiaGate, sereiaCascade, sereiaStair, sereiaLake, sereiaPitch };
