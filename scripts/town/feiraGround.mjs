// The ground round the north-east corner of Largo da Feira before the works of the university town, 1900-45.
// The relief there goes back to Alarcão's contours, good to a metre or so: the gate and the yard wall in Rua dos Estudos would stand up to 2.6 m in the earth, the lane behind them 3 m in the air.
// Three photographs of the 1940s, their cameras worked out together, give the foot of the walls; the level comes from the eaves of the old hospital behind, which still stands
// (121.8 m by the laser survey of 2024). Dossier: sites/coimbra-timeline/dossiers/1934/largo-da-feira-1203 (ticket 1203). An empty place: the relief stays.
// Used the way of bentoGround.mjs.
const X = 116.895, Z = -61.782, PACE = 7.296808;
export const FEIRA_BOX = [X, Z, X + PACE * 13, Z + PACE * 11], FEIRA_YEARS = [1900, 1945];
const HEIGHTS = [
  [,,,,,,,,,,,,,,],
  [,,,,,,,,,,,,,,],
  [,,,,,,,,,,,,,,],
  [,,,,,,100.9,101.3,103.4,,,,,,],
  [,,,,99.5,101.4,101.1,101.4,102.5,106.6,,,,,],
  [,,,99.2,100.2,100.4,100.8,101.7,102.6,105.6,,,,,],
  [,,,99.5,100,100.6,102.2,102.5,103.4,104.7,,,,,],
  [,,,,101,102,103.4,,104.4,104.8,,,,,],
  [,,99.2,100.2,102,103.2,103.9,104.7,104.8,105.1,,,,,],
  [,,,99.5,101.7,103.2,103.1,104.1,104,105,,,,,],
  [,,,98.5,99.9,100.8,,,102.9,,,,,,],
  [,,,,,,,,,,,,,,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function feiraGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
