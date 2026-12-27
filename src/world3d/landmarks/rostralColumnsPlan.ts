import type { Landmark, LandmarkSolid } from './registry.ts';

// The two Rostral Columns on the Spit of Vasilyevsky Island, metres; each in its own frame and on its own
// ground: z along the line from the northern to the southern one, x to the Neva. The stepped foot (11.3 m
// square) and the places follow the tiles, 32 m to the bowl's rim is published, the rest is by eye.

export const ROSTRAL = {
  step: 6.6, foot: 5.65, footTop: 1.2,
  pedestal: 3.7, pedestalTop: 6,
  /** blocks at the foot, on which the rivers sit, to the Neva and to the Exchange */
  seat: { out: 5.3, half: 2.1, top: 3 },
  shaft: { r0: 2.3, r1: 1.95, top: 26.4 },
  abacus: { half: 2.75, y0: 27.3, y1: 28.1 },
  /** the ships' bows, in pairs up the shaft, by turns across and along */
  bows: [9.4, 13.7, 18, 22.3], bow: 2.7,
  top: 32,
} as const;

const box = (hx: number, hz: number, x = 0): [number, number][] => [[x - hx, -hz], [x + hx, -hz], [x + hx, hz], [x - hx, hz]];

export function rostralSolids(): LandmarkSolid[] {
  const R = ROSTRAL, S = R.seat, r = R.shaft.r0 * 0.9;
  return [
    { rings: [box(R.step, R.step)], base: 0, top: R.footTop },
    { rings: [box(S.out, S.half)], base: R.footTop, top: S.top + 1.6 },
    { rings: [box(R.pedestal, R.pedestal)], base: R.footTop, top: R.pedestalTop },
    { rings: [box(r, r)], base: R.pedestalTop, top: R.abacus.y0 },
    { rings: [box(R.abacus.half, R.abacus.half)], base: R.abacus.y0, top: R.abacus.y1 + 1.4 },
  ];
}

const entry = (id: string, anchor: [number, number], part?: string): Landmark => ({
  id, ...(part ? { part } : {}),
  name: 'Ростральные колонны',
  city: 'Saint Petersburg',
  country: 'Russia',
  sourceRefs: ['OpenFreeMap tile 14/9571/4762 (OSM building parts): place, turn and the stepped foot (landmarks/rostralColumnsPlan); 32 m as published, the bows and the figures by eye'],
  dimensionsMeters: [13.2, ROSTRAL.top, 13.2],
  anchor,
  heading: 31.05 * Math.PI / 180,
  bounds: [-6.7, -3, -6.7, 6.7, ROSTRAL.top, 6.7],
  lods: [170, 520],
  clear: [[-12, -12], [12, -12], [12, 12], [-12, 12]],
  collider: rostralSolids(),
  status: 'review_needed',
  assetRequests: [],
});

export const ROSTRAL_COLUMNS_ENTRY = entry('rostral_columns', [30.306898, 59.943104]);
export const ROSTRAL_NORTH_ENTRY = entry('rostral_column_north', [30.305031, 59.944669], 'rostral_columns');
