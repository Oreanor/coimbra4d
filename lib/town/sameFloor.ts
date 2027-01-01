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
  // the laser of 2024 has the ground at 21.55 to 21.7 m all along its front (ticket 1066)
  439644427: [21.37, 21.84],
  // the yards behind the Avenida Emídio Navarro laid as the laser of 2024 has them, 20.6 m before this house (ticket 1083)
  562133784: [21.14, 20.5],
  // a wedge 2 m wide between two houses: the laser sees no ground along it, only the street at its end, 79 m (ticket 1089)
  1313214554: [77, 77.32],
  // the Praça do Comércio laid as the laser of 2024 has it, 23.4 m by the steps before this house (ticket 1070)
  1649159905: [23.7, 23.32],
};

export const onFloor = (h: { readonly floor: number; readonly seed?: number }, known: number | undefined): boolean => {
  if (known === undefined) return false;
  const moved = h.seed === undefined ? undefined : MOVED[h.seed];
  return Math.abs(h.floor - known) < FLOOR_SLACK || !!moved && known === moved[0] && Math.abs(h.floor - moved[1]) < FLOOR_SLACK;
};
