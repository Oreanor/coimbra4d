import type { Town } from '../city.ts';

// Measured relative to the 41 m built range on coimbra-342..344.
// The street bends further here in the snapshots than on the survey.
// Cut the end obliquely to the existing frontage of Rua dos Militares.
export const sidePlan = {
  half: 4.45, skew: 2, left: -24.21, right: -21.66,
  gallery: [-18.25, -14.75, -11.25, -7.75], inner: -1.84,
} as const;

/** A separate footprint for culling, picking and the eye. The street
 * floor lies about four metres above the level facing the garden. */
export function restoreMilitares(town: Town) {
  const parent = town.monuments.find(m => m.id === 'militares');
  if (!parent || town.monuments.some(m => m.id === 'militares-side')) return;
  const { half: w, skew, left, right } = sidePlan;
  const turn = parent.turn - 16;
  const at: [number, number] = [188.12, 166.35];
  const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  const world = (x: number, z: number): [number, number] => [at[0] + oz * x + ox * z, at[1] - ox * x + oz * z];
  town.monuments.push({
    ...parent, id: 'militares-side', at, turn, size: [2 * w, skew - left, 12.35],
    outline: [world(-w, skew), world(w, -skew), world(w, right), world(-w, left)],
    floorFrom: 'Common floor with the garden range of Militares',
    source: 'Colégio dos Militares, coimbra-342, 343 and 344. Approximate fit to Rua dos Militares. Height and later alterations uncertain.',
  });

  // Two generated plots straddle the gallery and the street end. Keep
  // surveyed houses and keep each surviving plot paired with its evidence.
  for (let i = town.houses.length - 1; i >= 0; i--) {
    const h = town.houses[i];
    if (h.seed !== 1576089662 && h.seed !== 592126287) continue;
    if (town.houseEvidence && town.houseEvidence[i] !== 'rule') continue;
    town.houses.splice(i, 1);
    town.houseEvidence?.splice(i, 1);
  }
}
