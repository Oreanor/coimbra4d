// A house is known again by its number, its outline and its ground floor. The floor is where the ground lies in the middle of its front, and that is fitted anew with every bake: it
// comes out a few centimetres higher or lower. So it is never asked for to the centimetre (tests/sameFloor.test.ts).

/** m that the ground floor of a house may be off the one it was written down with, and it is still that house */
export const FLOOR_SLACK = 0.3;
/** m that a corner of an outline may be off by the rounding to 0.1 m on its way into the town, and it is still that corner */
export const ROUNDED = 0.08;

/** Houses whose street was measured anew and whose floor went with it by more than that: what they were written down with, and where the floor lies since.
 * (Rua da Ilha: ticket 1060. A house measured together with its lower storeys keeps its floor instead: HELD in scripts/town/plots.mjs) */
const MOVED: Readonly<Record<number, readonly [was: number, is: number]>> = {
  2052931109: [68.51, 69.1], 25493349: [75.8, 74.44], 1570056729: [70.57, 70.14],
  // the same in the yard of the Couraça da Estrela, on the steps by the Arco de Almedina, at the Beco do Fanado and in Rua da Sofia: 22.3, 20.3, 18.8 and 20.8 m before these five (tickets 1193, 1323)
  1420928906: [26.83, 25.08], 1003104456: [21.42, 20.84], 948152913: [19.27, 18.95], 1902289447: [19.41, 19.06], 249005658: [19.93, 20.29],
  // the laser of 2024 has the ground at 21.55 to 21.7 m all along its front (ticket 1066)
  439644427: [21.37, 21.84],
  // the yards behind the Avenida Emídio Navarro laid as the laser of 2024 has them, 20.6 m before this house (ticket 1083)
  562133784: [21.14, 20.5],
  // a wedge 2 m wide between two houses: the laser sees no ground along it, only the street at its end, 79 m (ticket 1089)
  1313214554: [77, 77.32],
  // the Praça do Comércio laid as the laser of 2024 has it, 22.8 to 23.2 m before this house (tickets 1070, 1375)
  1649159905: [23.7, 22.89],
  // Rua da Sofia and Beco do Fanado laid as the laser of 2024 has them, 20.9 and 21.1 m before these three (ticket 1323)
  581553514: [20.76, 21.05], 1928315554: [19.55, 19.9], 2123424574: [20.68, 20.98],
};

export const onFloor = (h: { readonly floor: number; readonly seed?: number }, known: number | undefined): boolean => {
  if (known === undefined) return false;
  const moved = h.seed === undefined ? undefined : MOVED[h.seed];
  return Math.abs(h.floor - known) < FLOOR_SLACK || !!moved && known === moved[0] && Math.abs(h.floor - moved[1]) < FLOOR_SLACK;
};

/** Houses with one window or door just at the edge of a neighbour's roof, of the land, or of what its storey has room for: three centimetres of the floor took it away or brought it back
 * (tickets 1264 and 1383). Which storeys and openings they have is settled at this floor. Where the bake puts the floor a little off it, they stay, and the top storey takes up the difference. */
const SETTLED: Readonly<Record<number, number>> = {
  2021724171: 73.05, 470282213: 108.28, 1081736125: 104.67, 1215205410: 86.76, 792699592: 119.69, 1753483228: 68.12, 1393362400: 96.56, 892802744: 87.82, 1141650410: 54.3,
  2089091983: 71.84, 1002953191: 91.9, 184739686: 72.48, 1846620053: 91.08, 709910677: 56.21, 2144336017: 29.22, 576654602: 107.84, 93434382: 102.73, 1956566910: 84.05,
  1921579556: 25.84, 1984949546: 85.56, 1291730504: 20.9, 1083022418: 20.3, 1180729403: 82.52, 1275177901: 47.99, 1181002045: 91.4, 352992560: 22.23, 1868270423: 91.52,
  58795003: 95.96, 1479543755: 22.25, 289070637: 75.09,
};
/** m that the floor may be off the settled one: more than that is another year of the house, or the street measured anew */
const SETTLE = 0.15;
/** The floor at which the storeys and the openings of this house are settled, where that is not the one it has. */
export const settledFloor = (h: { readonly floor: number; readonly seed: number }): number | undefined => {
  const at = SETTLED[h.seed];
  return at !== undefined && at !== h.floor && Math.abs(at - h.floor) < SETTLE ? at : undefined;
};
