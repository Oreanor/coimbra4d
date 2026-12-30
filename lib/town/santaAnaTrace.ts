import type { P } from './city.ts';

// Goullart 1873–74 (mosaic, sheets 2/4 and 2/5), coimbra-304.
// Keep the west face tied to the modelled avenue. The seam between (2,4)
// and (3,4) is interpolated along the inner boundary visible on Heitor's
// 1908 plan (Calmeiro 2015, fig. 137). At the fork the enclosure follows
// the west edge of the neighbouring field north to the convent outbuildings
// (sheet 3/4, also the property division in the plan of 21 March 1905).
// Heights, coping and continuity across the seam are inferred.
export const santaAnaTrace: P[] = [
  [501.6,498], [515.7,568], [535,647.4], [556.5,647.4],
  [609,606.2], [619.5,597.4], [636.5,583.3],
  // Tied to the second guest court at the north end, gradually absorbing
  // the offset of the convent in this sheet. End inside the transverse wall.
  [639.3,546.3], [643.2,504.7], [648.32,469.34],
];

// Local to the 1873 santaAna builder (u east, v south): from the corner
// pier of the cloister to that of the guest wing. Goullart, coimbra-304
// and coimbra-306. The service rooms within this footprint are unresolved.
export const santaAnaCourt: P[] = [
  [632.88,463.43], [634.96,472.64], [668.33,465.11], [665.60,452.98],
];
