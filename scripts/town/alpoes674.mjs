// Azinhaga dos Alpões and the upper end of Rua de Santa Teresa, 2026 only (ticket 674): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/alpoes674Fronts.ts, off Street View of September 2026. Dossier: dossiers/today/rua-de-santa-teresa/674
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** Slopes measured from the corner `o` of the survey, for a plan that begins elsewhere. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
/** A roof made of several, the highest of them over each place. */
const crest = (ring, edges, base, storeys, ridge, ...roofs) => { let n = 0; const groups = roofs.map(f => f(ring).map(() => n++)); return { ...part(ring, edges, base, storeys, ridge, r => roofs.flatMap(f => f(r))), groups }; };
const INNER = [-1, -1, -1, -1];
/** A flat volume that stands on a roof. */
const upon = (ring, base, high, finish) => ({ ...part(ring, INNER, base, [high - base], high, level(high), finish), hung: base });

const WINGS = {
  // three storeys under tiles, the slope to the street steeper than the one behind
  3263: { first: [895.4, 241.9], floors: 3, wall: 'white', eaves: 124.2, ridge: 128.5, parts: whole(113.8, [4, 3.45, 2.95], 128.5, fitted([.108, -.509, 124.95], [-.04, .335, 130.78])) },
  3775: { first: [903.6, 244.2], floors: 3, wall: 'limeCream', eaves: 124.3, ridge: 128.5, parts: whole(114.4, [3.6, 3.5, 2.8], 128.5, fitted([.127, -.473, 124.81], [-.164, .43, 132.37])) },
  // dark grey flats over a white foot, the top storey open to the street
  2324: { first: [912.2, 246.1], floors: 5, wall: 'limeDark', eaves: 130.4, ridge: 133.3, parts: whole(115.4, [3.95, 2.9, 2.95, 2.9, 2.25], 133.3, off([915.9, 230.5], [.079, -.361, 136.51], [-.088, .367, 129.89])) },
  // white flats in bands of glass: a terrace round the last storey, the lift over it
  1527: { first: [923.2, 248.8], floors: 7, wall: 'white', eaves: 135.45, ridge: 138.4,
    parts: v => [part(v, v.map((_, i) => i), 116.4, [4.1, 3.05, 3, 3.1, 2.95, 2.85], 135.45, level(135.45), 'gravel'),
      upon([[926.1, 247], [939, 250.1], [940.9, 241.8], [927.9, 238.7]], 135.45, 138.4, 'limeAsh'), upon([[938.1, 242], [943.2, 243.1], [943.9, 240.3], [938.8, 239.1]], 135.45, 137.7, 'limeAsh'), upon([[935.1, 241.4], [937.9, 242], [938.5, 239.3], [935.7, 238.6]], 135.45, 140.3, 'limeAsh')] },
  // concrete in trays: two storeys on piers over the square, three beside them, a last one set back; the corner to the south-west is open
  778: { first: [984.3, 274.3], floors: 8, wall: 'rubbleGrey', eaves: 130.85, ridge: 133.7,
    plan: v => [...v.slice(0, 4), [964, 291.1], [966.7, 290.9], [966.9, 294.1], ...v.slice(5)],
    parts: v => { const n = [972, 275.47], s = [972.7, 292.58], low = [[984.5, 277.3], [970.6, 278.6], [971.6, 292.7], [985.7, 291.2]];
      return [{ ...part([n, v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], s], [0, 1, 2, 3, 4, 5, 6, 7, 8, -1], 121.55, [3.05, 3.55], 128.15, level(128.15), 'gravel'), hung: 121.55 },
        { ...part([v[0], n, s, v[9]], [0, -1, 8, 9], 121.55, [3.05, 3.05, 3.2], 130.85, level(130.85), 'gravel'), hung: 121.55 },
        part(low, INNER, 109, [3.1, 3.1, 3.1, 3.25], 121.55, level(121.55), 'gravel'),
        upon([[984.7, 277.9], [973.6, 278.9], [974.2, 287.9], [985.3, 287.2]], 130.85, 133.75, 'limeAsh'), upon([[973.6, 280.2], [970.2, 280.5], [970.7, 286.9], [974, 286.6]], 128.15, 133.9, 'limeAsh')]; } },
  // the long block of the same concrete: a terrace round a red roof, the north-west corner open below
  474: { first: [985.7, 293.5], floors: 11, wall: 'rubbleGrey', eaves: 133.8, ridge: 137.35,
    parts: v => { const e = [992.3, 273.63], i = [992.5, 276.6], w = [984.5, 277.3], foot = [2.75, 2.75, 2.75, 2.75, 2.7];
      return [{ ...part(v, v.map((_, k) => k), 119.8, [2.65, 2.65, 2.65, 2.65, 3.4], 133.8, level(133.8), 'gravel'), hung: 119.8 },
        part([v[0], v[1], v[2], v[3], v[4], v[5], v[6], e, i, w], [0, 1, 2, 3, 4, 5, 6, -1, -1, 7], 106.1, foot, 119.8, level(119.8), 'gravel'),
        { ...part([[1003.5, 277], [987.5, 277.9], [988.3, 291.2], [1003.3, 290]], INNER, 133.8, [2.9], 137.35, off([988.3, 282.5], [.002, .112, 137.3], [.002, -.141, 137.3]), 'terracotta'), hung: 133.8 },
        upon([[987.7, 281.5], [984.9, 281.7], [985.5, 290.9], [988.2, 290.6]], 133.8, 136.4, 'limeAsh'), upon([[1006, 279], [1003.5, 279.2], [1003.4, 285], [1006.2, 284.8]], 133.8, 136.1, 'limeAsh')]; } },
  // the long low block below the yard
  1636: { first: [977, 305.8], floors: 3, wall: 'limeGrey', eaves: 109.45, ridge: 109.5, parts: whole(100, [3.2, 3.1, 3.15], 109.5, level(109.45), 'lead') },
  // below the street: one slope from the bank, a gable across its lower end
  1269: { first: [1036.3, 263.8], floors: 3, wall: 'limeCream', eaves: 108.6, ridge: 113.4, parts: v => [crest(v, v.map((_, i) => i), 98.6, [3.2, 2.95, 3.85], 113.4, off([1039.9, 267], [-.198, -.2, 111.93]), off([1039.9, 267], [-.288, .242, 106.29], [.312, -.273, 115.48]))] },
  1973: { first: [1038.1, 295.8], floors: 4, wall: 'limeCream', eaves: 106.8, ridge: 110.2, parts: whole(93, [3.6, 3.4, 3.4, 3.2], 110.2, fitted([-.288, .228, 111.72], [.259, -.212, 107.21])) },
  8004: { first: [1047.7, 279.8], floors: 1, wall: 'limeCream', eaves: 102, ridge: 102.9, parts: whole(99, [2.9], 102.9, fitted([-.199, -.201, 102.05])) },
};

export const alpoes674 = plots => plant(plots, { FLATS: {}, WINGS });
