// The yard south of Hotel Avenida and the lane north of it, by the laser survey of 2024: both lie at 22.3-22.6 m, as low as the avenue, and run in under the slope of Couraça da Estrela,
// the yard 18 m from the pavement and the lane 19 m. The mean of every 7.3 m had the slope run out over them, two to seven metres too high, and buried the openings on both sides of the
// hotel. The points of the relief in the yard get its height, and so do three more under the hotel and the long house, where nothing is seen of them; the next ones up the hill stay, so the
// rock is drawn as a steep slope between. For every year in which the hotel stands (ticket 1309, dossiers/year-1960/hotel-avenida.md). An empty place: the relief stays.
// Used the way of portagemGround.mjs, whose grid it goes on.
const X = -255.242496, Z = 259.27812, PACE = 7.296808;
export const HOTEL_BOX = [X, Z, X + PACE * 4, Z + PACE * 5];
const HEIGHTS = [
  [22.8],
  [, 22.6],
  [, , 22.6, 28.8],
  [, , , 22.4, 22.4],
  [, , , 22.4, 22.4],
  [, , , 22.3, 22.3],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function hotelGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
