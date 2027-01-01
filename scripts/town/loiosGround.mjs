// The ground at the south end of Largo da Feira, before the front of the Lóios and at the foot of its lane, 1900-45.
// The relief lay up to 1.3 m too high there and hid the cellar windows of the tiled house on the corner. The foot of both walls is read off postcard delcampe-422566183 with its camera
// worked out from the plan of 1942-43 (alta-6) and the college; up the lane the same camera gives 104.3 m at Rua Larga, which is its level.
// North of the low building the ground falls to the corner of its wing: three long steps go down there from the landing before the side door (drawn with the house, lib/town/feira1297.ts).
// The square itself: a bench and the people on the card, by their size, stand at 96.0-96.4 m, where the old contours had a hump of 98.4.
// Dossier: sites/coimbra-timeline/dossiers/1934/largo-da-feira-1297 (ticket 1297). An empty place: the relief stays. Used the way of feiraGround.mjs, on the same grid.
const X = 95.005192, Z = 11.187192, PACE = 7.296808;
export const LOIOS_BOX = [X, Z, X + PACE * 7, Z + PACE * 8];
const HEIGHTS = [
  [, 96.8, 97.2, 97.4, , , , ,],
  [96.5, 96.2, 96.85, 96.9, , , , ,],
  [, 96.5, 97.05, , , , , ,],
  [, , , , , , , ,],
  [, , 96.5, 96.4, 96.3, 96.5, 97.1, 97.7],
  [, 96.3, 96.1, 96.0, 95.7, 96.6, 97.5, 98.2],
  [, , , 97, 97, , , ,],
  [, , , , 98.3, , , ,],
  [, , , , 99.7, , , ,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function loiosGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
