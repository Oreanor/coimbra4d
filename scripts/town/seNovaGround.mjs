// The relief round the grass bank and the stairs before the New Cathedral, from 1956, by the laser survey of 2024.
// The land runs the 5.8 m between Rua de São João and the square together into a slope: the pavement lay 1.7 m under it, the square 1.5 m over it.
// The terrace (seNovaTerrace.ts) draws the bank, the stairs, the pavement and a strip of the square; each point here has the height with which the land lies
// under what is drawn there and nearest to the street and the square beside it. On the fine grid half the places are within 0.1 m, nine of ten within 0.35 m.
// (ticket 1182, sites/coimbra-timeline/dossiers/year-1960/se-nova-stairs.md). An empty place: the relief stays. Used the way of montarroioGround.mjs.
const X = 51.224, Z = -32.595, PACE = 7.296808;
export const SE_NOVA_BOX = [X, Z, X + PACE * 7, Z + PACE * 10];
const HEIGHTS = [
  [92.6,93.4,92.9,96.7,96.4,97.1,96.6,,],
  [94,91.1,91.5,90.1,95.4,96.6,99.1,96.6],
  [92.5,91.3,91.5,92.1,96.7,96.7,97.7,97.6],
  [92.9,91,90.6,90.6,92.4,,96.8,97.2],
  [92.4,90.9,91.1,87.6,94.1,96.8,,97.4],
  [92,,91,90.3,94.9,96.7,,97.8],
  [91.8,,91.2,87.9,91.2,96.8,96.8,97.8],
  [90.6,91.1,90.3,91,91.1,96.3,96.8,97.5],
  [90,90.7,91.4,89.9,92.5,96.8,,97.6],
  [88.3,90.6,,,89.8,96.6,,96.9],
  [88,91.3,90.3,90.9,91.6,93.9,97.1,96.2],
];

/** The height of the point of the relief at a place, where it would else be `h`; before 1956 the old slope stays. */
export function seNovaGround(x, z, h, year = 2026) {
  return year < 1956 ? h : HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
