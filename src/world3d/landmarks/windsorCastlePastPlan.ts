import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { WINDSOR_CASTLE_ENTRY } from './windsorCastlePlan.ts';
import { gateSolids, groundOf, houseSolids, ringAt, strip4, wallSolids, type House, type P } from './oldPlan.ts';

// Windsor about 1080, William the Conqueror's castle of earth and timber: a wooden tower on the chalk
// mound, a bailey on either side behind stakes on a bank. In today's frame (windsorCastlePlan); the
// stakes run along today's curtain walls, whose line the wooden ones are held to have set, and stand
// open where today's roads go through.

/** Today's ground over the mound's top, every 20 m from x -300, z -120. */
export const windsorGround = groundOf(-300, -120, 20, [
  [-42.7, -42.6, -42.6, -42.5, -42.3, -42.2, -42.1, -42.5, -42.9, -42.9, -42.9, -43.4, -43.8, -43.6, -43.1, -42.8, -41.3, -40.9, -41.5, -42.1, -42.5, -42.9, -43.2, -43.4, -43.5, -43.6, -43.7],
  [-42.7, -42.6, -42.4, -42.3, -42.3, -42.1, -42.3, -42.8, -43, -42.3, -41.8, -42.7, -42.1, -40.5, -38.3, -36.1, -33.7, -29.7, -30.1, -31.2, -32.3, -33.1, -34.8, -36.3, -37.6, -38.9, -39.9],
  [-42.7, -42.6, -42.4, -41.9, -41.8, -41.9, -41.6, -42.1, -42.1, -41, -38.2, -34.5, -31.7, -29.1, -26.3, -23.4, -20.6, -16.7, -13.8, -14.3, -15.4, -20.9, -22.6, -23.4, -24.1, -25.3, -26.7],
  [-42.6, -42.4, -42.3, -41.5, -41, -41.2, -40.7, -39.8, -38.2, -33.8, -26.4, -20, -17.1, -15.1, -13.9, -12.8, -12.2, -11.5, -11.5, -12, -12, -11.8, -11.8, -11.9, -11.8, -14.9, -18.2],
  [-42.5, -42, -41.7, -40.6, -40.5, -38, -34, -28.4, -24.1, -21.1, -18.4, -14, -12.6, -12.3, -12.8, -12, -11, -10.2, -9.9, -11.2, -11.1, -11, -10.8, -10.6, -10.9, -13.7, -18],
  [-42.3, -40.8, -40.2, -39.6, -34.6, -29.4, -24, -20.9, -18.8, -18.2, -17.7, -13.8, -13.3, -13.9, -5, -1.8, -6.8, -10.6, -10.5, -10.6, -10.4, -10.3, -10.2, -10.2, -10.6, -13.2, -14.2],
  [-40.1, -38.7, -38.8, -31, -24.4, -21.2, -19.8, -19.1, -18.6, -18.5, -17.3, -14.3, -15.3, -12.3, -1.1, 0, -2.5, -11.4, -11.3, -11, -10.7, -10.5, -10.3, -10, -10.6, -13.3, -13.7],
  [-37.8, -37.6, -32.5, -25.4, -23.1, -21.6, -19.9, -19.2, -18.9, -18.4, -17, -15, -15.7, -15, -5.6, -1.9, -6.5, -12.2, -11.9, -11.5, -11.1, -10.7, -10.4, -10.2, -10.9, -13.4, -13.8],
  [-36.2, -35.5, -30.1, -24.1, -23.4, -22.3, -20.2, -20, -19.4, -18.4, -16.6, -15.1, -15.2, -16.5, -15.1, -13.4, -13.4, -12.6, -12.2, -12, -11.4, -10.9, -10.4, -10.4, -11.5, -13.5, -13.9],
  [-35, -34.1, -31.4, -26.3, -24.7, -23.1, -21.1, -20.6, -19.9, -18.2, -17.8, -17.6, -16.7, -15.6, -15, -14.8, -14.4, -13.7, -13.2, -13, -12.3, -11.6, -10.6, -10.7, -12.5, -13.7, -14],
  [-33.8, -32.8, -32.4, -29, -23.6, -23.6, -22.9, -21.9, -20.6, -20.4, -19.7, -18.7, -17.7, -16.8, -15.8, -15.2, -15.1, -14.8, -14.6, -14.2, -14.1, -13.2, -12, -11.3, -13.7, -14.2, -14.3],
  [-33.4, -32.3, -31.7, -30.6, -26.4, -23.6, -24.4, -23.7, -22.9, -22.2, -21, -19.7, -18.6, -17.7, -16.9, -16.1, -15.8, -15.6, -15.5, -15.4, -15.3, -15.3, -15.3, -15.2, -15.1, -15.1, -15.2],
  [-34, -32.8, -31.4, -30.9, -29.6, -27.3, -26.6, -25.5, -24.5, -23.2, -21.4, -19.8, -20, -19.3, -18.2, -16.7, -17.3, -17.2, -17, -16.9, -16.7, -16.7, -16.5, -16.1, -16, -16, -16],
  [-34.5, -32.2, -30.8, -30.5, -30.2, -29, -27.7, -26.7, -25.3, -23.9, -22.9, -21.9, -21.1, -21.3, -19.8, -18, -18.5, -18.8, -18.6, -18.4, -18.4, -18.5, -18.2, -17.8, -17.4, -17.2, -17.1],
]);
const g = windsorGround;

export const HILL_1080 = 12;
/** The mound [radius, height over its foot], its top a yard of earth; the stakes round it and the tower. */
export const MOTTE: [number, number][] = [[41, -1.5], [34, 5.4], [27, 9.6], [22.6, 11.7], [18, 11.95], [0, 12]];
export const TOWER = { half: 5.2, floor: 12, h: 13.5, gallery: 8.6, top: 33, stakes: 15.6, stakesH: 3.4 } as const;
/** The wooden stair up the mound from the lower side: [distance from the middle, height]. */
export const STAIR = { dx: -0.94, dz: 0.34, half: 1.2, steps: [[43, 0.1], [34, 6.1], [27, 10.3], [22.6, 12.3], [15, 12.4]] as [number, number][] } as const;

/** Gate towers over the roads [x, z, the road's way, half its width]. */
export const GATES: readonly [number, number, number, number, number][] = [
  [84.9, 62.4, -0.0875, 1, 2.6], [28.8, 37.5, 0.67, -0.745, 2.4], [12.7, -53.5, 1, 0, 2.4], [-174.8, 105, -0.27, -1, 2.5], [15, 54.5, -9.3, 12.1, 2.6], [-54, -42.5, 0.5, 12, 2.6], [-78.6, 15.6, 14.8, -5.5, 2.6],
];
/** The rows of stakes, cut at the gates. */
export const STAKES: readonly P[][] = [
  // the upper bailey
  [[12.7, -57.2], [21, -62.5], [60, -65.5], [102, -64], [168, -53.5], [187, -40], [181, -4], [174, 30], [163, 62], [130, 68], [89, 65.2]],
  [[81, 62.6], [56, 60], [36.5, 48.6], [31.4, 39.9]], [[26.1, 35.1], [22.6, 32.6]], [[12.7, -49.8], [13.6, -40.5]],
  // the lower bailey and the ground under the mound
  [[12.7, -57.2], [-20, -54.5], [-50.2, -43.4]], [[-57.7, -42.8], [-90, -39.5], [-130, -33.5], [-165, -27], [-200, -16.5], [-236, -1], [-247, 9], [-258, 28], [-257, 42], [-239, 72], [-207, 109.5], [-178.6, 106.5]],
  [[-171.2, 104.6], [-120, 77], [-72.5, 44], [-66, 40], [-48, 58.5], [-25, 64.5], [-6, 62.6], [12, 52.2]], [[18, 56.8], [32, 50.2], [36.5, 48.6]],
  // between the two
  [[-82, -40], [-80, 11.9]], [[-77.2, 19.3], [-72.5, 44]],
];
export const STAKE_H = 3.9;

const house = (x: number, z: number, look: number, w: number, d: number, eaves: number, tint: number, steep = 0.68): House => ({ x, z, look: look * Math.PI / 180, w, d, eaves, ridge: eaves + w * steep, tint, lift: g(x, z) });
/** Upper bailey: the king's hall, a chapel, the kitchen, stables, barns, huts. Lower bailey: the garrison's halls, workshops, barns. tint picks wall and roof. */
export const HOUSES: readonly House[] = [
  house(112, -38, 0, 11.5, 32, 4.8, 0), house(78, -40, 90, 7, 15, 4.4, 1), house(142, -37, 90, 8, 11, 3.6, 2), house(161, -20, 90, 7.5, 13, 3.4, 3),
  house(107, 54, 0, 7.5, 24, 3.2, 2), house(138, 54, 0, 8, 17, 3.4, 3), house(163, 18, 104, 7.5, 20, 3.4, 2),
  house(76, 4, 20, 5.6, 7.5, 2.5, 2), house(90, 16, -70, 5.8, 8, 2.5, 3), house(108, 8, 180, 5.4, 7, 2.4, 2), house(122, 20, 95, 5.8, 8, 2.6, 0), house(130, 2, 200, 5.4, 7, 2.4, 3), house(66, 22, 80, 5.2, 7, 2.4, 1),
  house(30, -36, 120, 5.6, 8, 2.6, 2), house(-14, -40, 75, 5.6, 8, 2.6, 3), house(-32, -24, 200, 5.8, 7.5, 2.6, 0), house(-55, 6, 10, 6, 8.5, 2.7, 2), house(-41, 29, 130, 5.6, 7.5, 2.5, 1),
  house(-126, 4, 8, 11, 30, 4.6, 0), house(-108, -20, 8, 7, 13, 3.4, 1), house(-148, -13, 100, 7, 11, 3.2, 2), house(-190, -9, 200, 6, 8.5, 2.7, 3), house(-207, 24, 100, 7.5, 18, 3.4, 2),
  house(-180, 30, 10, 8, 20, 3.4, 3), house(-184, 52, 190, 5.8, 8, 2.6, 2), house(-150, 42, -40, 7, 14, 3.2, 1), house(-140, 72, 148, 7, 17, 3.2, 2), house(-106, 48, 144, 7, 15, 3.2, 3), house(-243, 40, 0, 6.5, 13, 3, 2), house(-232, 60, 45, 6, 11, 2.8, 3), house(-210, 88, 50, 6.4, 12, 3, 0),
];
/** Ricks and round huts [x, z, radius, height]; the well; pens for the beasts [x0, z0, x1, z1]. */
export const RICKS: readonly [number, number, number, number][] = [[152, 44, 2.6, 5], [146, 46.5, 2, 4], [93, -3, 2.4, 4.4], [-196, 40, 2.6, 5], [-165, 46, 2.2, 4.2], [-100, 6, 2.4, 4.6], [-228, 78, 2.3, 4.4]];
export const WELLS: readonly P[] = [[102, 24], [-142, 24]];
export const PENS: readonly [number, number, number, number][] = [[56, -48, 68, -34], [116, 26, 128, 34], [-172, 16, -156, 24], [-108, 10, -97, 16]];

function solids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number) => out.push({ rings: [r], base, top, lift: -HILL_1080 });
  for (let i = 0; i < 4; i++) { const [r0, y0] = MOTTE[i], [r1, y1] = MOTTE[i + 1]; put(ringAt(0, 0, (r0 + r1) / 2, 16), i ? y0 : -3, (y0 + y1) / 2 + 0.3); }
  const T = TOWER, r = ringAt(0, 0, T.stakes, 14);
  for (let i = 0; i < 14; i++) if (i !== 6) put(strip4(r[i], r[(i + 1) % 14], 0.4), 9, HILL_1080 + T.stakesH);
  put([[-T.half, -T.half], [T.half, -T.half], [T.half, T.half], [-T.half, T.half]], 9, HILL_1080 + T.h + 2);
  for (const l of STAKES) out.push(...wallSolids(l, 0.6, STAKE_H - 0.3, g, 14));
  for (const [x, z, dx, dz, half] of GATES) out.push(...gateSolids(x, z, dx, dz, half, g(x, z)));
  out.push(...houseSolids(HOUSES), ...RICKS.map(([x, z, r2, h]): LandmarkSolid => ({ rings: [ringAt(x, z, r2, 8)], base: -2, top: h * 0.75, lift: g(x, z) })), ...WELLS.map(([x, z]): LandmarkSolid => ({ rings: [ringAt(x, z, 1.1, 8)], base: -2, top: 1, lift: g(x, z) })));
  for (const [x0, z0, x1, z1] of PENS) out.push(...wallSolids([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], 0.3, 1.2, g, 12));
  return out;
}

export const WINDSOR_CASTLE_PAST: PastLook[] = [
  {
    of: 'windsor_castle', year: 1080, about: true,
    shows: [{
      id: 'windsor_castle@1080', name: 'Замок Вильгельма Завоевателя', city: 'Windsor', country: 'United Kingdom', anchor: WINDSOR_CASTLE_ENTRY.anchor, heading: WINDSOR_CASTLE_ENTRY.heading,
      sourceRefs: [
        'en.wikipedia.org/wiki/Windsor_Castle: built by William in the decade after 1066, a timber keep on a mound of chalk 15 m high, the upper bailey to the east, the lower to the west by the end of the century, 13 acres in all, behind palisades; stone only from Henry I and Henry II',
        'By the known type of such castles, not by a drawing of this one: the tower, the gates, the stair up the mound, the height of the stakes, every building in the baileys. The stakes follow today\'s curtain walls, the mound is today\'s',
      ],
      dimensionsMeters: [446, 58, 178], bounds: [-262, -46, -70, 190, 40, 114], lods: [420, 1500], clear: WINDSOR_CASTLE_ENTRY.clear, clearRings: WINDSOR_CASTLE_ENTRY.clearRings, collider: solids(), status: 'review_needed', assetRequests: [],
    }],
  },
];
export const WINDSOR_CASTLE_PAST_ENTRIES: Record<string, Landmark> = Object.fromEntries(WINDSOR_CASTLE_PAST.flatMap((l) => l.shows).map((s) => [s.id, s]));
