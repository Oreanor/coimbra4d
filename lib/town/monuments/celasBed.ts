import type { Builder } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { pavement, within } from './maioSquare.ts';
import { lawn } from './portagemGarden.ts';

// Largo da Cruz de Celas as one open square of setts, before the crossing of today was laid out: in its middle, between the two tracks of the tram, the cross of 1956 on a round of grass with a ring
// of mosaic round it; pavements before the villas and across from them. Kerbs: the town plan of 1960 (Gonçalves 2010, fig. 32), good to 1-2 m. The bed is not on it: card delcampe-441037247 (Hilda 17),
// whose camera was worked out from the corners of the villas and the posts of the tram (good to 4 m), the sizes of the bed from it against the cross, good to half a metre; where the bed stands
// agrees with the middle between the tracks to 1 m. The widths of the pavements: by the villas off the card, the others a guess. Dossier: sites/coimbra-timeline/dossiers/year-1960/stops.md.

export const BED = { at: [1048, -489.5] as P, ring: 4.9, grass: 3.7 } as const;
/** The kerbs, each with the breadth of its pavement and on which hand that lies, as one walks along. */
export const CELAS_KERBS: readonly { kerb: P[]; wide: number; side: 1 | -1 }[] = [
  { kerb: [[1063.5, -473.5], [1060.5, -481], [1071.2, -500], [1083.6, -522.1]], wide: 2.2, side: 1 },
  { kerb: [[1014.5, -499], [1021.5, -498.3], [1033, -499.5], [1043, -502.2], [1050, -505.4], [1060, -510.5], [1066, -515.7], [1070.5, -521.5]], wide: 1.5, side: -1 },
  { kerb: [[1043.5, -465.5], [1041.5, -470.3], [1022, -475.3], [1017, -474]], wide: 1.5, side: -1 },
];
/** The mosaic lies all but level with the setts. */
const FLUSH = [0.08, 0.08, 0.1];
const SQUARE = { id: 'largo-da-cruz-de-celas-aberto', kind: 'square', width: 0, line: [], from: 1945, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
const round = (r: number, n: number): P[] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [BED.at[0] + r * Math.cos(a), BED.at[1] + r * Math.sin(a)]; });

const celasBed: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 118.6, own = ([x, z]: P): P => [x - x0, z - z0], town: Ground = (x, z) => ground(x - x0, z - z0) + floor, c = [4, 8, 20][detail];
  const bed = drapedTop(bedOf(town, liftOf(SQUARE, detail), c), c), y: Ground = (x, z) => bed(x + x0, z + z0) - floor;
  for (const { kerb, wide, side } of CELAS_KERBS) { const line = kerb.map(own); pavement(kit, line, within(line, wide, side, false).reverse(), y, side, detail, x0, z0); }
  const n = [36, 20, 10][detail]; pavement(kit, round(BED.ring, n).map(own), [], (x, z) => y(x, z) - FLUSH[detail], 1, detail, x0, z0);
  lawn(kit, round(BED.grass, n).map(own), (x, z) => y(x, z) + [-0.015, 0.02, 0.2][detail], detail, x0, z0);
};
export const CELAS_BED_KINDS: Record<string, Builder> = { celasBed };
