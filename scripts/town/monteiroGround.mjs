// The ground under Rua Pedro Monteiro beside the prison in 2026, by the laser survey of 2024. Behind the prison's wall the public survey is empty, and the low land
// guessed there had drawn the road down by up to 3.4 m for 70 m. The road beside the wall is level with the part the laser shows; on Street View of June 2026 it is flat
// across. Each point of the relief, 7.3 m apart, has the height with which the land drawn between them comes nearest to the laser (ticket 1265,
// dossiers/today/rua-pedro-monteiro/relief-1265.md). An empty place: the relief stays. Used the way of montarroioGround.mjs.
const X = 693.343, Z = 142.529, PACE = 7.296808;
export const MONTEIRO_BOX = [X, Z, X + PACE * 16, Z + PACE * 21];
const HEIGHTS = [
  [,,,,,,,,,,,,,96.6,97.2,100.7,,],
  [,,,,,,,,,,,96.3,96.8,99,101.7,101.3,101.2,],
  [,,,,,,,,,,,96.8,98.3,100.1,102,,101.3,],
  [,,,,,,,,,,96.9,99.4,100.5,,101,,,],
  [,,,,,,,,,98.6,101.4,,,101,101.3,,,],
  [,,,,,,,95.5,96,102.1,101.9,101.1,101.3,102.6,102.8,103.4,103.5,],
  [,,,,,,95.6,96.3,98.3,100.5,101.7,101.2,102.6,103.8,104.9,105.1,104.9,],
  [,,,,,95.4,96.2,99.7,101.6,101.3,101.6,102.3,103.4,104.6,105.1,105.7,105.8,],
  [,,,,,95.6,96.7,101.2,101.4,102.3,101.3,103.4,104.9,,,,,],
  [,,,,95.4,96,97.9,101.3,101.4,101,101.8,104.9,104.9,105.2,105.7,105.9,,],
  [,,,,95.6,96.7,99.3,101,102.7,101.5,102.7,104.3,104.8,105.6,106.1,106.1,,],
  [,,,95.4,96.1,99.3,101.3,101.7,101.2,101.3,103.5,103.9,104.5,105.3,105.9,,,],
  [,,,95.6,96.5,100.7,101.2,,,102.5,103.4,,,105.2,105.8,,,],
  [,,95.4,95.9,97.5,100.4,102.2,101.1,,103.6,,103.3,103.8,,,,,],
  [,,95.5,96.4,98.6,102.1,101.3,101.1,102.4,,,103.2,103.6,,,,,],
  [,,95.9,98.8,100.4,101.7,101.3,101.5,103.1,,,103,103.5,,,,,],
  [,95.5,96.1,99.7,102.5,101,101.6,102.3,103.3,,103.1,103.1,104.1,,,,,],
  [,95.8,96.9,101.2,101.5,,,,,103.4,103.9,104.9,105.7,,,,,],
  [95.4,96.1,97.5,101.8,101.3,101.6,102,103,103.6,104,104.5,105.2,105.8,,,,,],
  [95.6,97,102.1,101.2,101.5,,,,,,,,,,,,,],
  [95.6,97.9,101.6,101.5,102.2,,,,,104.3,,,,,,,,],
  [,100.6,100.7,,,,,,,,,,,,,,,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function monteiroGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
