import type { LandmarkSolid } from './registry.ts';
import { ringOf, type Box, type P } from './peterhofPlan.ts';
import { ringJets, type Jet } from './peterhofFountains.ts';

// The Lower Park and the Upper Garden of Peterhof: pavilions, basins and small cascades, each piece about its own middle in
// the palace's frame (+z to the gulf, +x to the west). Outlines are the map's own; heights and dress by photographs.

/** Where each piece's zero lies in the palace's frame. */
export const PARK = { canal: [0, 150], monplaisir: [-487, 432], hermitage: [424, 404], lion: [418, 242], marly: [793, 278], chess: [-470, 60], upper: [0, -140] } as const satisfies Record<string, P>;
export type ParkPiece = keyof typeof PARK;

/** The two great bowls of the parterre; the small ones along the canal; the canal's own banks. */
export const BOWLS: P[] = [[-79.5, 87], [77.8, 89]], CANAL = { x: [-6.4, 5], z: [102, 344], every: [117, 136.5, 156, 175.5, 195, 214.5, 234], bowls: [-9.6, 8.2], r: 2.1 } as const;
/** The Terrace Fountains on the slope either side of the cascade: bowls (the third number: their rim over the piece's zero), a chute under each, one long gutter below. */
export const TERRACE_BOWLS = [[-115.7, 50.8, 4.6], [-98.2, 51, 6.6], [-79.7, 51.2, 5.7], [-60.6, 51.2, 4], [-42.4, 51.5, 5.1], [42.7, 52.4, 6], [61.1, 52.4, 6.3], [78.7, 52.4, 3.8], [97, 52.8, 3.5], [115.9, 52.9, 6.1]] as const;
export const GUTTER = { x: [34.4, 127.4], z: [59.4, 63.6], top: [1.7, 0.9] } as const;
export const COLONNADE = { x: [20.5, 49.5], z: [110.5, 117.5], h: 6.2, end: 7 } as const;
/** Monplaisir: the house by the sea between its galleries, their end pavilions, the terrace over the water. */
export const MONPLAISIR = { house: [-497, 433, -479, 446] as Box, gallery: [[-527, 434, -497, 439.5], [-479, 434, -449, 439.5]] as Box[], end: [[-539, 395, -528, 434], [-449, 398, -438, 439]] as Box[], terrace: [-540, 439.5, -437, 452] as Box, pool: [-485, 393] as P };
export const HERMITAGE = { body: [416, 396, 432, 412] as Box, moat: [409, 389, 439, 419] as Box, top: 10.2 };
export const LION = { half: [8, 13], h: 7.4 } as const;
export const MARLY = { body: [786, 271, 800, 285] as Box, top: 8.4, cascade: { x: 4.2, z: [150, 184], n: 16, y: [18, 1.4] } } as const;
/** The Chess Hill: the slope with its three ledges, the pool at its foot; the Roman Fountains before it. */
export const CHESS = { x: [-501.5, -492.5], z: [-34, 2], y: [15.2, 0.6], roman: [[-497, 78], [-437, 81]] as P[], ponds: [[-535, 149], [-406, 156]] as P[] } as const;
export const UPPER = { round: [1, -103, 15.6] as const, neptune: [4, -229, 17, 41] as const };

const at = (piece: ParkPiece, [x0, z0, x1, z1]: Box): Box => { const [x, z] = PARK[piece]; return [x0 - x, z0 - z, x1 - x, z1 - z]; };
export function parkSolids(piece: ParkPiece): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], box = (b: Box, top: number, base = -4) => out.push({ rings: [ringOf(at(piece, b))], base, top }), round = ([x, z]: P, r: number, top: number) => box([x - r, z - r, x + r, z + r], top);
  if (piece === 'canal') {
    for (const p of BOWLS) round(p, 1.6, 4.5);
    for (const s of [-1, 1]) { const [a, b] = COLONNADE.x; for (const x0 of [a, b - COLONNADE.end]) box(s > 0 ? [x0, COLONNADE.z[0], x0 + COLONNADE.end, COLONNADE.z[1]] : [-x0 - COLONNADE.end, COLONNADE.z[0], -x0, COLONNADE.z[1]], COLONNADE.h + 1.2); }
    for (const x of CANAL.bowls) for (const z of CANAL.every) round([x, z], CANAL.r, 0.5);
    for (const [x, z, y] of TERRACE_BOWLS) round([x, z], 1.7, y);
  } else if (piece === 'monplaisir') {
    box(MONPLAISIR.house, 5.4); for (const b of MONPLAISIR.gallery) box(b, 4.6); for (const b of MONPLAISIR.end) box(b, 4.6);
    round(MONPLAISIR.pool, 0.8, 3);
  } else if (piece === 'hermitage') box(HERMITAGE.body, HERMITAGE.top);
  else if (piece === 'lion') { const [x, z] = PARK.lion, [hx, hz] = LION.half; for (const s of [-1, 1]) box([x + s * hx - 0.8, z - hz, x + s * hx + 0.8, z + hz], LION.h); }
  else if (piece === 'marly') { box(MARLY.body, MARLY.top); const c = MARLY.cascade, d = (c.z[1] - c.z[0]) / c.n; for (let i = 0; i < c.n; i++) box([793 - c.x - 0.8, c.z[0] + i * d, 793 + c.x + 0.8, c.z[0] + (i + 1) * d], c.y[0] - (c.y[0] - c.y[1]) * (i + 1) / c.n + 0.6); }
  else if (piece === 'chess') { const { x, z, y } = CHESS, n = 9, d = (z[1] - z[0]) / n; for (let i = 0; i < n; i++) box([x[0] - 1.6, z[0] + i * d, x[1] + 1.6, z[0] + (i + 1) * d], y[0] - (y[0] - y[1]) * (i + 1) / n + 0.6); for (const p of CHESS.roman) round(p, 2.2, 6); }
  else { round([UPPER.neptune[0], UPPER.neptune[1]], 3.2, 6); round([UPPER.round[0], UPPER.round[1]], 1.4, 2.6); }
  return out;
}

export function parkJets(piece: ParkPiece): Jet[] {
  const [ox, oz] = PARK[piece], out: Jet[] = [], ring = (x: number, y: number, z: number, r: number, n: number, jet: Parameters<typeof ringJets>[5], inward = false) => out.push(...ringJets(x - ox, y, z - oz, r, n, jet, inward)), one = (x: number, y: number, z: number, up: number, wide = 0.12) => out.push({ x: x - ox, y, z: z - oz, up, wide });
  if (piece === 'canal') {
    for (const [x, z] of BOWLS) { one(x, 4.6, z, 9, 0.22); ring(x, 0.2, z, 9, 10, { up: 4, out: 5 }, true); }
    for (const x of CANAL.bowls) for (const z of CANAL.every) one(x, 0.6, z, 5, 0.13);
    for (const [x, z, y] of TERRACE_BOWLS) one(x, y, z, 6, 0.15);
  } else if (piece === 'monplaisir') { const [x, z] = MONPLAISIR.pool; ring(x, 2.9, z, 0.4, 14, { up: 0.8, out: 1.6, wide: 0.07 }); one(x, 2.9, z, 2.4); }
  else if (piece === 'marly') { for (const s of [-1, 1]) one(793 + s * 14, 1.3, 203, 15, 0.26); }
  else if (piece === 'lion') { for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) one(418 + s * 6, 0.6, 242 + i * 4.8, 3.2, 0.1); }
  else if (piece === 'chess') {
    for (const [x, z] of CHESS.roman) { one(x, 6, z, 4.5, 0.18); ring(x, 3.2, z, 2.6, 8, { up: 0.5, out: 2.4, wide: 0.08 }); }
    for (const [x, z] of CHESS.ponds) { one(x, 0.4, z, 7, 0.16); ring(x, 0.3, z, 1.2, 12, { up: 5.5, out: 5.5, wide: 0.1 }); }
  } else if (piece === 'upper') { const [x, z] = UPPER.neptune, [rx, rz, r] = UPPER.round; ring(x, 0.9, z, 9, 10, { up: 5, out: 5 }, true); one(rx, 2, rz, 6, 0.16); ring(rx, -0.5, rz, r - 3, 12, { up: 3, out: 4.5 }, true); }
  return out;
}
