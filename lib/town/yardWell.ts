import type { Builder } from './build.ts';
import { well } from './marketWays.ts';

// The well of a walled yard behind a house, about 1395 to 1570 (scripts/town/cortinhais.mjs, ticket 1142): the same ring of stone with its beam as on the squares. Wells in such yards are written of (Campos 2012, p. 339); how they looked is a guess.
const yardWell: Builder = (kit, _it, ground, detail) => well(kit, ground, [0, 0], detail);
export const YARD_WELL_KINDS: Record<string, Builder> = { yardWell };
