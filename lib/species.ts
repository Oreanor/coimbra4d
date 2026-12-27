// What grows about Aeminium. The kinds are those whose wood was burnt at Conimbriga, 15 km away, between 10 BC and AD 470:
// some 1500 pieces of charcoal (Correia et al., Casa de Andercus, Revista Portuguesa de Arqueologia 26–27, 2023–24, table 5).
// Most of it is strawberry tree, then deciduous oak, evergreen oak and heath; ash and willow, olive and cherry, a little
// pine and chestnut. The reeds are not from there (they leave no charcoal) but from the marsh. How many of each and where they stand is a
// guess (scripts/land.mjs), and so is the look of each single plant.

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

export const SPECIES: readonly Species[] = [
  { id: 'oak', latin: 'Quercus faginea, Q. robur', form: 'dome', height: 12, spread: 1.0, from: 0.2, leaf: 'oak', spray: 1.3, colour: '#6b7857', bark: '#867f76', shapes: 3 },
  { id: 'evergreenOak', latin: 'Quercus suber, Q. rotundifolia', form: 'dome', height: 9.5, spread: 1.14, from: 0.22, leaf: 'evergreen', spray: 1.1, colour: '#616a55', bark: '#817972', shapes: 3 },
  { id: 'strawberryTree', latin: 'Arbutus unedo', form: 'stems', height: 4.6, spread: 1.0, from: 0.2, leaf: 'round', spray: 0.72, colour: '#67785a', bark: '#91715f', plates: true, shapes: 3 },
  { id: 'pine', latin: 'Pinus pinea, P. pinaster', form: 'umbrella', height: 15, spread: 0.7, from: 0.6, leaf: 'pine', spray: 1.4, colour: '#647657', bark: '#957d6e', plates: true, shapes: 2 },
  { id: 'chestnut', latin: 'Castanea sativa', form: 'dome', height: 14, spread: 0.9, from: 0.18, leaf: 'ash', spray: 1.5, colour: '#6f8059', bark: '#81786e', shapes: 1 },
  { id: 'ash', latin: 'Fraxinus angustifolia', form: 'oval', height: 14, spread: 0.66, from: 0.2, leaf: 'ash', spray: 1.35, colour: '#6e7e5b', bark: '#8e897f', shapes: 2 },
  { id: 'willow', latin: 'Salix atrocinerea, S. alba', form: 'willow', height: 8.5, spread: 1.0, from: 0.16, leaf: 'willow', spray: 1.2, colour: '#7e8f6e', bark: '#837c73', shapes: 2 },
  // (the black and the white poplar; the slim one like a candle is of the 18th century)
  { id: 'poplar', latin: 'Populus nigra, P. alba', form: 'oval', height: 17, spread: 0.56, from: 0.16, leaf: 'round', spray: 1.3, colour: '#7b896b', bark: '#a9a69b', shapes: 2 },
  { id: 'olive', latin: 'Olea europaea', form: 'olive', height: 4.8, spread: 1.02, from: 0.33, leaf: 'olive', spray: 0.88, colour: '#898f80', bark: '#908a81', shapes: 3 },
  { id: 'cherry', latin: 'Prunus avium, P. cerasus', form: 'dome', height: 6, spread: 0.9, from: 0.24, leaf: 'round', spray: 0.85, colour: '#708057', bark: '#76625c', shapes: 1 },
  { id: 'phillyrea', latin: 'Phillyrea, Rhamnus', form: 'shrub', height: 2.3, spread: 1.1, from: 0, leaf: 'evergreen', spray: 0.6, colour: '#59674c', bark: '#676056', shapes: 2 },
  { id: 'heath', latin: 'Erica australis, E. arborea', form: 'wands', height: 1.7, spread: 1.0, from: 0, leaf: 'heath', spray: 0.9, colour: '#71785d', bark: '#64574d', flower: '#c295ae', shapes: 2 },
  { id: 'broom', latin: 'Fabaceae', form: 'wands', height: 1.8, spread: 1.15, from: 0, leaf: 'broom', spray: 1.0, colour: '#76815c', bark: '#665f50', flower: '#dcbf4c', shapes: 2 },
  { id: 'cistus', latin: 'Cistus', form: 'shrub', height: 1.2, spread: 1.2, from: 0, leaf: 'cistus', spray: 0.5, colour: '#7d846d', bark: '#665b50', flower: '#efe9dc', shapes: 2 },
  { id: 'reed', latin: 'Phragmites australis', form: 'reeds', height: 2.7, spread: 1.2, from: 0, leaf: 'reed', spray: 2.6, colour: '#829265', bark: '#a09a7c', flower: '#a48c76', shapes: 2 },
  // From here on what people planted, by dates (data/greens.json). New kinds come at the end: a plant in the built files is known by its kind's place in this list.
  { id: 'plane', latin: 'Platanus × hispanica', form: 'dome', height: 19, spread: 0.8, from: 0.24, leaf: 'oak', plates: true, spray: 1.7, colour: '#6f7f5b', bark: '#b3aa94', shapes: 2 },
  { id: 'lime', latin: 'Tilia', form: 'oval', height: 17, spread: 0.62, from: 0.17, leaf: 'round', spray: 1.4, colour: '#6a7a56', bark: '#857d73', shapes: 1 },
  // (the blue gum was sown in the Botanic Garden and the Choupal in the 1860s)
  { id: 'eucalyptus', latin: 'Eucalyptus globulus', form: 'oval', height: 27, spread: 0.42, from: 0.36, leaf: 'willow', plates: true, spray: 1.7, colour: '#6f7f68', bark: '#b9ae9b', shapes: 1 },
  { id: 'cedar', latin: 'Cedrus, Cupressus lusitanica', form: 'dome', height: 19, spread: 0.68, from: 0.1, leaf: 'pine', spray: 1.5, colour: '#55664f', bark: '#7b6a5f', shapes: 1 },
  { id: 'cypress', latin: 'Cupressus sempervirens', form: 'candle', height: 14, spread: 0.2, from: 0.05, leaf: 'heath', spray: 1.1, colour: '#4f5f4a', bark: '#7d7066', flower: '#5d6b50', shapes: 1 },
  { id: 'candlePoplar', latin: "Populus nigra 'Italica'", form: 'candle', height: 21, spread: 0.2, from: 0.07, leaf: 'round', spray: 1.2, colour: '#76875f', bark: '#8d867b', shapes: 1 },
  { id: 'orange', latin: 'Citrus sinensis', form: 'dome', height: 4.2, spread: 0.98, from: 0.2, leaf: 'round', spray: 0.66, colour: '#526742', bark: '#7c7264', shapes: 1 },
  { id: 'palm', latin: 'Phoenix canariensis, Washingtonia', form: 'palm', height: 11, spread: 0.62, from: 0.72, leaf: 'willow', plates: true, spray: 3, colour: '#728460', bark: '#8a7c6c', shapes: 1 },
  { id: 'bamboo', latin: 'Phyllostachys', form: 'reeds', height: 9, spread: 0.7, from: 0, leaf: 'reed', spray: 3, colour: '#7f9a56', bark: '#93a066', flower: '#8b9f60', shapes: 1 },
  // (a clipped hedge, a length at a time: its long side goes along the line it stands on)
  { id: 'box', latin: 'Buxus sempervirens', form: 'block', height: 0.8, spread: 1.9, from: 0, leaf: 'evergreen', spray: 0.44, colour: '#55693f', bark: '#6d6455', shapes: 1 },
  // (an evergreen dome down to the ground: the great one of the Botanic Garden, 17 m high and 15 m broad on a photograph of 1877)
  { id: 'magnolia', latin: 'Magnolia grandiflora', form: 'dome', height: 17, spread: 0.87, from: -0.04, leaf: 'evergreen', spray: 1.2, colour: '#526048', bark: '#7a7268', shapes: 1 },
  // Append only. The index of a species is also its number in the packed plant files.
  { id: 'araucaria', latin: 'Araucaria', form: 'tiers', height: 22, spread: 0.53, from: 0.16, leaf: 'pine', spray: 1.16, colour: '#445c43', bark: '#776455', shapes: 1 },
];
export type SpeciesId = 'oak' | 'evergreenOak' | 'strawberryTree' | 'pine' | 'chestnut' | 'ash' | 'willow' | 'poplar' | 'olive' | 'cherry' | 'phillyrea' | 'heath' | 'broom' | 'cistus' | 'reed'
  | 'plane' | 'lime' | 'eucalyptus' | 'cedar' | 'cypress' | 'candlePoplar' | 'orange' | 'palm' | 'bamboo' | 'box' | 'magnolia' | 'araucaria';
export const speciesIndex = (id: SpeciesId) => SPECIES.findIndex((s) => s.id === id);
