// The land under the line from Lisbon to Porto, from 1864 on: cut down to the bed where the relief lies over it, left alone where it lies lower, for there the model lays its bank.
// Wanted north of the station: the relief of 1873 and 1934 lies up to 9 m over the rails there; in 2026 by 0.4 m between the platforms.
// (ticket 1146, sites/coimbra-timeline/dossiers/today/old-station/main-line.md)
import { underLine } from '../../lib/town/monuments/mainLine.ts';

export const MAIN_LINE_BOX = [-2100, -2240, -1190, -600];

/** The height of the point of the relief at a place, where it would else be `h`. */
export const mainLineGround = (x, z, h, year) => underLine(x, z, h, year);
