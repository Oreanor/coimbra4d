// The ground of Largo de São João and the foot of the street up to the university, before the works of the university town, 1900-45.
// The relief lay 2.5-3.5 m too high before the houses south of the square and half a metre too high at the corner of Rua de São João. The foot of the walls is read off postcard
// delcampe-874486399, its camera worked out from the plan of 1942-43 (alta-6); the camera of photograph alta-46, worked out before and by other houses, stands at the same walls
// with its eye at 93.1 m, which puts the pavement there at 91.5. Dossier: sites/coimbra-timeline/dossiers/1934/largo-de-sao-joao-1296 (ticket 1296).
// An empty place: the relief stays. Used the way of feiraGround.mjs, on the grid of loiosGround.mjs, before it.
const PACE = 7.296808, X = 102.302 - PACE * 6, Z = 18.484;
export const SAO_JOAO_BOX = [X, Z, X + PACE * 6, Z + PACE * 9];
const HEIGHTS = [
  [, 90.5, 90.5, , , , ,],
  [, 90.5, 90.7, 91.3, 94.2, , ,],
  [, 90.6, 90.8, 90.7, 91.3, , ,],
  [, 90.9, 90.9, 91.1, 91.3, 94.1, ,],
  [, 91.4, 90.9, 91.4, 91.3, 92.5, ,],
  [, 92.4, 92.2, 91.6, 90.9, 91.4, ,],
  [, 93.7, 93.6, 91.5, 90.8, 95.5, ,],
  [, 94.9, 94.8, 93.9, 95.5, , ,],
  [, 96.4, 96.4, 97, , , ,],
  [, 98.2, 98.3, , , , ,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function saoJoaoGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
