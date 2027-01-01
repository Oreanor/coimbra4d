import { SPECIES as citySpecies, type SpeciesId } from '../cities/environment.ts';

/** The sheet drawn by scripts/leaves.mjs: `across` × `down` cells of `cell` pixels. */
export const LEAF_SHEET = { cell: 448, across: 6, down: 4 };
/** the sprays on it by their place: the end of a branch seen from outside … */
export const LEAF_CELLS = { oak: 0, evergreen: 1, round: 2, ash: 3, olive: 4, willow: 5, pine: 6, broom: 7, cistus: 8, heath: 9, reed: 10 } as const;
/** … and this much further on the same seen from its side, its foot down (of what grows in wands, another tuft) */
export const FROM_SIDE = 11;
/** furrowed, and in flakes and plates */
export const BARK_CELLS = { furrows: 22, plates: 23 } as const;

export type Form = 'dome' | 'oval' | 'candle' | 'umbrella' | 'willow' | 'stems' | 'olive' | 'palm' | 'shrub' | 'wands' | 'reeds' | 'block' | 'tiers';
export type Species = {
  id: string;
  latin: string;
  form: Form;
  /** m, as modelled; each plant is somewhat smaller or bigger */
  height: number;
  /** the crown's width to the height */
  spread: number;
  /** where the crown begins, of the height */
  from: number;
  /** half the thickness of a palm's trunk, of the height; 0.034 if not said */
  stem?: number;
  leaf: keyof typeof LEAF_CELLS;
  /** its bark, furrows if not said */
  plates?: true;
  /** a spray's side, m */
  spray: number;
  colour: string;
  bark: string;
  flower?: string;
  /** how many shapes there are of it */
  shapes: number;
};

export type { SpeciesId };
export const SPECIES: readonly Species[] = citySpecies;
export const speciesIndex = (id: SpeciesId) => SPECIES.findIndex((s) => s.id === id);
