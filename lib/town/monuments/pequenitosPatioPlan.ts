/*
 * What the south half of the House of Coimbra (pequenitosPatio.ts) takes up on the ground, in metres of the park: u to the east, v to the south, as in its dossier. One walks through the tower of Almedina
 * and through the gate by the stepped tower, and round the three small houses; so the plan is kept in pieces.
 */
export const PATIO_ORIGIN = [11.3, 61.5] as const;
type Ring = readonly (readonly [number, number])[];
/** The library, S. Tomás with its gable and the near foot of the arch; the far foot, Sub-Ripas, the tower with the dome, the gallery; the two feet of the gate; the east wing with its doorway; the three houses. */
export const PATIO_RINGS: readonly Ring[] = [
  [[4.5, 46.7], [6.4, 46.7], [6.8, 47.7], [10.4, 48], [11.25, 47.5], [11.85, 47.75], [11.7, 48.4], [12.4, 48.6], [11.5, 51.3], [9.6, 50.25], [7.35, 50.95], [8.2, 52], [8.62, 52.87], [9.31, 53.49], [7.61, 55.4], [6.92, 54.79], [5.6, 54], [6.7, 52.9], [5.4, 51.5], [3.9, 52.95], [3.35, 52.95], [3.35, 50.5], [4.5, 50.5]],
  [[10.52, 54.56], [11.25, 55], [15.9, 55], [16.4, 55.75], [16.4, 57.1], [16.05, 58.3], [23.7, 58.3], [23.7, 58.9], [24.4, 58.9], [24.4, 59.5], [23.7, 59.5], [23.7, 60], [15.9, 60.15], [15.9, 60.3], [9.85, 60.3], [9.7, 58.1], [9.25, 58.35], [8.8, 57.86], [9.25, 57.4], [9.9, 57.5], [8.825, 56.48]],
  [[24.4, 58.45], [24.95, 58.45], [24.95, 59.95], [24.4, 59.95]], [[26.5, 58.45], [27, 58.45], [27, 59.95], [26.5, 59.95]],
  [[22.2, 54.2], [22.85, 54.2], [22.85, 51.2], [23.05, 51.2], [23.05, 49.35], [27.05, 49.35], [27.05, 57.6], [23.3, 57.6], [23.3, 58.3], [22.2, 58.3]], [[20.35, 46.3], [22.9, 46.3], [22.9, 48.2], [20.35, 48.2]],
  [[-2.5, 47.85], [1.75, 47.85], [1.75, 52.75], [-2.5, 52.75]], [[-5.2, 56.9], [-4, 55.45], [-1.8, 57.25], [-3, 58.7]], [[-1.75, 59.55], [3.3, 57.45], [4, 59.1], [-1.1, 61.15]],
];
