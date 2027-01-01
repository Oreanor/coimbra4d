// The relief of Largo da Portagem before its east side and of the street along the river wall, by the laser survey of 2024; for 1934, 1960 and 2026.
// The hill behind the houses ran out through them: at the wall to the river the land lay up to 3 m over the pavement and half buried the shop on the corner.
// On the fine grid half the places by the walls are now within 0.15 m, nine of ten within 0.5 m (0.6 and 1.5 m before); on the middle grid 1.1 m is left,
// for its points lie 19 m apart. For three metres behind the walls the pavement goes on; deeper in the houses and on the terrace behind them the heights are free.
// (ticket 1177, sites/coimbra-timeline/dossiers/year-1960/largo-da-portagem-houses.md). An empty place: the relief stays. Used the way of montarroioGround.mjs.
const X = -350.101, Z = 149.826, PACE = 7.296808;
export const PORTAGEM_BOX = [X, Z, X + PACE * 15, Z + PACE * 21];
const HEIGHTS = [
  [,,,,,,,,,29.7,,,,,,50.7],
  [,,,,,,,,,30,,37.5,41.4],
  [,,,,23.7,,25.9,,,30.3,34.2,37.5,,44.2],
  [,,,,25.3,25.7,25.2,25.3,26.2,29.7,34.1,37.3],
  [,,24.3,24.7,24.9,,24.7,25.2,25.2,29.8,34.2,,42],
  [,23.7,,24.8,25.2,,24.8,25.1,25.4,31.3,35.3,,42.1,43.5],
  [23.7,23.8,,25,25.6,25.5,24.1,24.6,25.7,32.1,36.9,39.9,42.9,43.7],
  [,,24.4,25,25,25.3,24.9,,26,32.8,38.7,41.2,42.4,,46.3],
  [,24.1,24.2,,25,25,24.5,24.7,26,32.8,36.7,41.7,45.3,,46.7],
  [,24.2,24.2,,24.6,24.8,24.2,24.6,26,26,38.2,,43.3,,,47.7],
  [,24.3,24.2,,,24.4,24.8,25.1,26,26.7,31.5,37.6,40.8],
  [,24.1,24.2,,24.2,24.3,,24.7,27.2,27.8,27.6,31.9,39.4],
  [,,,,24.3,24.2,23.9,24,25.7,27.9,29.4,31.4,35],
  [,,,,24.2,24.2,,23.8,22.8,26.4,30,,33.5],
  [,24.5,,,24.3,24.2,23.4,23.6,,,24.1,29.3,30.3],
  [24.8,,,,,,23.3,23,23.1,22.9],
  [,,,24.2,24.2,,,23.2,22.8,22.8],
  [,,23.7,,24.1,24,,,,22.5],
];

// The avenue before the tourist office, the long house and Hotel Avenida, and the foot of the slope behind them: row, then place in the row. The pavement lay one to three metres too high there and hid the doors.
// By the same survey the middle error at the three fronts falls from 0.95 to 0.04 m, nine of ten are within 0.15 m (ticket 1301, dossiers/year-1960/portagem-river-side.md). Not for 1934, whose quay has a relief of its own.
const AVENUE = {
  11: { 7: 24.9, 8: 27 },
  12: { 6: 24, 7: 23.9, 8: 24.1, 9: 27.8 },
  13: { 6: 24, 7: 23.9, 8: 23.4, 9: 23.7, 10: 25.6 },
  14: { 7: 23.9, 8: 23.5, 9: 23.3, 10: 23.4, 11: 23.9 },
  15: { 8: 23.2, 9: 23.3, 10: 23.1, 11: 23, 12: 23 },
  16: { 9: 22.9, 10: 22.9, 11: 22.9, 12: 22.8, 13: 22.6 },
  17: { 10: 22.5, 11: 22.6, 12: 22.8, 13: 22.6, 14: 22.6 },
  18: { 11: 22.3, 12: 22.4, 13: 22.3, 14: 22.3, 15: 23 },
  19: { 11: 22.6, 12: 22.3, 13: 22.3, 14: 22.3, 15: 22.2 },
  20: { 12: 22.4, 13: 22.2, 14: 22.2, 15: 22.1 },
  21: { 13: 22.3, 14: 22 },
};

// The same pavement in 1934, only by the walls of the garage that stood where the long house is, and the garden with the kiosk beside it (ticket 1329): a knoll hid the gates. The avenue farther out and the quay stay.
const GARAGE = { 12: { 8: 23.5 }, 13: { 8: 23.3, 9: 23.5, 10: 25.6 }, 14: { 8: 23.2, 9: 23.1, 10: 23.3, 11: 23.9 }, 15: { 9: 23.2, 10: 23, 11: 22.9, 12: 23 }, 16: { 10: 22.9, 11: 22.8, 12: 22.8, 13: 22.6 } };

/** The height of the point of the relief at a place, where it would else be `h`; in 1934 the quay below the street has a relief of its own, which stays. */
export function portagemGround(x, z, h, year = 2026) {
  const row = Math.round((z - Z) / PACE), place = Math.round((x - X) / PACE);
  if (year < 1950) return GARAGE[row]?.[place] ?? (row > 12 ? h : HEIGHTS[row]?.[place] ?? h);
  return AVENUE[row]?.[place] ?? HEIGHTS[row]?.[place] ?? h;
}
