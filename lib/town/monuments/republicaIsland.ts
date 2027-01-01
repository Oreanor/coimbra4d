import type { Builder } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { pavement } from './maioSquare.ts';

// The middle of the Praça da República while the trams went round it: a bare field of beaten sand, 70 m each way with rounded corners, inside a low kerb of pale stone. Outline: the town plan of
// 1934 (coimbra-47, sheet 11), laid by the houses; its north-east corner agrees to 0.3 m with the photograph of 1962 (commons-134), whose camera was worked out from the houses. Along the south track
// it is drawn in to a metre from the rail. The sand: that photograph, alta-68 (the 1950s) and makers-387 (1969). Its trees are in data/greens.json, its lamps in cities/coimbra/lamps.ts (SQUARE_1960).
// Round it, before the houses, the pavements. Dossier: sites/coimbra-timeline/dossiers/year-1960/republica.md. In the town's metres, clockwise on the map from the west side.

export const ISLAND: P[] = [
  [476.8, -36.5], [477.3, -46.5], [477.9, -56.2], [478.4, -66.5], [478.6, -72], [479.1, -75.6], [480.9, -79.3], [484, -81.5], [488.6, -82.2], [498.6, -81.7], [508.6, -81.1], [517.7, -80.7], [526.8, -80.2], [538.6, -79.3],
  [543.6, -77.9], [546.4, -75.6], [547.7, -72], [547.5, -64.7], [546.4, -53], [546, -43.4], [545.5, -33.8], [544.5, -17.5], [543.2, -13.6], [540.3, -11.6], [535.6, -10.4], [530.9, -10.3], [520.9, -10.8], [511.7, -11.4], [503.2, -12],
  [494.7, -12.9], [485.2, -14.2], [480.9, -15.8], [477.3, -17.8], [475.5, -20.2], [475.9, -25.6],
];
/** The pavements before the houses, 3.5-5 m wide: the kerb from west to east, then the foot of the houses back. Off the same plan, its kerbs good to 1-2 m; the one before the grey corner house also off
 * the photograph of 1962. Their ends meet the pavements of the streets. [kerb, back, which hand the roadway is on] */
export const PAVED: [P[], P[], 1 | -1][] = [
  [[[467.2, -99.8], [470.5, -97.4], [475, -96.3], [496, -95], [516, -93.4], [545.3, -91.2], [553, -90.4], [560.5, -90.1], [567.4, -91.5]], [[566.5, -93.3], [548.3, -93.8], [548.3, -96], [538.3, -96.9], [527.8, -97.4], [508.2, -98.7], [498.2, -99.6], [488.6, -100.1], [468.5, -101.5]], -1],
  [[[465.2, -3.3], [468, -2.9], [486.8, -1.7], [500.6, -0.5], [503.4, 0.9], [504.9, 3.2], [505, 7]], [[501.2, 7], [500.4, 4.8], [498.6, 3], [480.8, 1.6], [465.8, 0.7], [463.9, 0.5], [466.4, -1.7]], 1],
  [[[518.4, 7], [518.4, 4.5], [519.3, 2.2], [521.3, 0.9], [536.7, 0.7], [553.6, 1.9], [557, 3.8]], [[556.9, 4.9], [557.2, 6.6], [555.2, 6.2], [521.9, 4.3], [520.5, 5.7], [520.4, 7]], 1],
];
const SQUARE = { id: 'praca-da-republica', kind: 'square', width: 0, line: [], from: 1893, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];

const republicaIsland: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 0, c = [4, 8, 20][detail], town: Ground = (x, z) => ground(x - x0, z - z0) + floor, bed = drapedTop(bedOf(town, liftOf(SQUARE, detail), c), c);
  const own = (line: readonly P[]) => line.map(([x, z]): P => [x - x0, z - z0]), y: Ground = (x, z) => bed(x + x0, z + z0) - floor;
  pavement(kit, own(ISLAND), [], y, 1, detail, x0, z0, 'sand');
  for (const [kerb, back, side] of PAVED) pavement(kit, own(kerb), own(back), y, side, detail, x0, z0, 'marble');
};
export const REPUBLICA_ISLAND_KINDS: Record<string, Builder> = { republicaIsland };
