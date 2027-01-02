import { inRing } from '../../../src/geometry/planar.ts';
import type { House, Town } from '../city.ts';

// Measured relative to the 41 m built range on coimbra-342..344.
// The street bends further here in the snapshots than on the survey.
// Cut the end obliquely to the existing frontage of Rua dos Militares.
export const sidePlan = {
  half: 4.45, skew: 2, left: -24.21, right: -21.66,
  gallery: [-18.25, -14.75, -11.25, -7.75], inner: -1.84,
} as const;

/** How much of a plot lies inside a ring: 36 points over its front and depth. */
function within(h: House, ring: readonly (readonly [number, number])[]) {
  const a = h.turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a);
  let n = 0;
  for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) {
    const u = h.w * ((i + .5) / 6 - .5), d = h.d * (k + .5) / 6;
    if (inRing(h.at[0] - nz * u - nx * d, h.at[1] + nx * u - nz * d, ring as [number, number][])) n++;
  }
  return n / 36;
}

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
  const outline = [world(-w, skew), world(w, -skew), world(w, right), world(-w, left)];
  town.monuments.push({
    ...parent, id: 'militares-side', at, turn, size: [2 * w, skew - left, 12.35],
    outline,
    floorFrom: 'Common floor with the garden range of Militares',
    source: 'Colégio dos Militares, coimbra-342, 343 and 344. Approximate fit to Rua dos Militares. Height and later alterations uncertain.',
  });

  // Generated plots lie under the gallery and the street end. They are found by
  // their place: the seeds change whenever the plots are laid out anew (ticket 1383). Keep
  // surveyed houses and keep each surviving plot paired with its evidence.
  for (let i = town.houses.length - 1; i >= 0; i--) {
    const h = town.houses[i];
    if (within(h, outline) < .1) continue;
    // ('block': the plan of about 1880 knows the block alone, the plot in it is generated all the same)
    if (town.houseEvidence && town.houseEvidence[i] !== 'rule' && town.houseEvidence[i] !== 'block') continue;
    town.houses.splice(i, 1);
    town.houseEvidence?.splice(i, 1);
  }
}
