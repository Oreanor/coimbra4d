import type { P } from './city.ts';

// The Metrobus round the Praça da República: the lines of OpenStreetMap (25 December 2026) laid a little aside where the kerbs are measured. North of the square by the DGT orthophoto of 2025: the lane keeps
// between the platform and the kerb of the square, which leaves it 3.1 m, 0.6-1.2 m south of the map's line. South and east of it by the panoramas of June 2026 (Tvsg_6oSpCmlcFOuPxxhTw, 3u6uEJX3MY3ji2n317_Oaw): the red lies
// against the kerb of the square, 0.3 m and 1 m aside, and is 3.7-4.3 m wide there. Good to 0.4 m. Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1334.
/** By the number of the way on the map: its line in the town's metres and its width. */
export const REPUBLICA_LANES: Record<string, { line: P[]; width: number }> = {
  1560648623: { width: 3.9, line: [[458, -48], [467.6, -40.7], [470.1, -37.6], [472.8, -32.2], [479.6, -20.7], [482.7, -17.2], [486.3, -14.4], [489.8, -12.8], [494.8, -11.35], [511.8, -10.3], [523.9, -9.3], [528.8, -9.35], [532.6, -9.6], [536.1, -10.7], [541, -13.7], [545.2, -18.9], [547.1, -23.8], [547.9, -28], [549.05, -44.4], [549.95, -61.6], [552.1, -68.6], [554.2, -72.7], [557.1, -75.7], [561.1, -78], [566.1, -81.1]] },
  1554775967: { width: 3.5, line: [[549.95, -61.6], [549.3, -67.4], [548.1, -72.3], [546.3, -75.8], [543.1, -78.8], [538.1, -81]] },
  1560648624: { width: 3.1, line: [[566.1, -81.1], [560.6, -79.8], [550.6, -79.8], [538.1, -81], [526.9, -81.9], [491.4, -84.05]] },
  1356334934: { width: 3.1, line: [[491.4, -84.05], [478, -84.85], [474.5, -85.2], [468.5, -87.4], [462.5, -90.9]] },
};
