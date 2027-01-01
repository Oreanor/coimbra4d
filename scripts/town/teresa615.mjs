// Rua de Santa Teresa, 2026 only (ticket 615): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/teresa615Fronts.ts, off Street View of September 2026. Dossier: dossiers/today/rua-de-santa-teresa/615
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** Sheds and garages of one storey under a flat top. */
const FLATS = { 5951: [[849.3, 247.4], 113.8, 'limeGrey'], 5131: [[815.6, 228.7], 113.1, 'limeGrey'], 7392: [[844.3, 237.4], 113.7, 'limeGrey'] };
/** A point `d` metres along the way from `p` to `q`. */
const on = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
const WINGS = {
  // a workshop: a long gable along the back, three across it to the street, the middle one hipped, and a low aisle to the east
  194: { first: [758.6, 272.5], floors: 1, wall: 'white', eaves: 109.3, ridge: 113.25,
    plan: v => [...v.slice(0, 5), [771.3, 232.8], v[5]],
    parts: v => { const hall = [v[0], v[1], v[2], v[5], v[6]], n = [v[6][0] - v[0][0], v[6][1] - v[0][1]], deep = Math.hypot(...n), e = [on(v[2], v[5], 6.2), on(v[3], v[4], 6.2)], at = a => { const p = on(v[0], v[1], a); return [[p[0] + n[0] / deep, p[1] + n[1] / deep], p]; }, up = ([p, q]) => [[q, p], [p, q]];
      // the slopes of a gable whose ridge runs in from the street at `a`
      const cross = a => up(at(a)).map(([p, q]) => [p, q, 111.5, -.47]);
      return [{ ...part(hall, [0, 1, -1, 5, 6], 103.6, [5.7], 113.25, hips([3, 108.8, .48], [0, 104.2, .461], ...cross(4.4), ...cross(14.3), [0, 109.3, .5], ...cross(24.1))), groups: [[0, 1], [0, 2, 3], [0, 4, 5, 6], [0, 7, 8]] },
        part([e[0], e[1], v[4], v[5]], [-1, 3, 4, -1], 103.6, [3], 108.5, hips([1, 106.6, .36])), part([v[2], v[3], e[1], e[0]], [2, 3, -1, -1], 103.6, [2.5], 106.1, level(106.1), 'gravel')]; } },
  // flats of eight storeys: the last one stands back from the street
  1568: { first: [796.4, 259.7], floors: 8, wall: 'white', eaves: 130.1, ridge: 134.2,
    parts: v => { const a = on(v[0], v[6], 1.75), b = on(v[1], v[2], 1.75), tall = [4.2, 2.8, 2.8, 2.8, 2.8, 2.8, 3.5];
      return [part([v[0], v[1], b, a], [0, 1, -1, 6], 108.4, tall, 130.1, level(130.1), 'gravel'), part([a, b, ...v.slice(2)], [-1, 1, 2, 3, 4, 5, 6], 108.4, [...tall, 2.9], 134.2, hips([0, 133.2, .2], [2, 133, .16], [6, 133.2, .25]), 'limeAsh')]; } },
  // a yellow house of the thirties, its tiles behind a parapet
  2833: { first: [796.4, 280.3], floors: 3, wall: 'limePrimrose', eaves: 116.3, ridge: 119, parts: v => [{ ...whole(106.6, [2.95, 3.5, 3.25], 119, hips([0, 116.3, .42], [1, 116.3, .55], [2, 116.3, .55], [3, 116.3, .5], [4, 116.3, .56], [5, 116.3, .5]))(v)[0], groups: [[0, 1, 3, 4, 5], [0, 2, 3, 4, 5]] }] },
  // the upper storey stands out over the lower one, all but the first metre
  3677: { first: [820.6, 252], floors: 2, wall: 'limeGreen', eaves: 118.4, ridge: 120.3, parts: v => { const a = on(v[0], v[1], 1), b = on(v[1], v[2], .55), k = [(v[2][0] - v[1][0]) / 12.8 * .55, (v[2][1] - v[1][1]) / 12.8 * .55], low = [v[0], a, [a[0] + k[0], a[1] + k[1]], b, v[2], v[3]];
    return [{ ...part(v, [0, 1, 2, 3], 113.75, [4.65], 120.3, fitted([.077, .301, 122.34], [-.095, -.301, 118.42])), hung: 113.7 }, part(low, low.map(() => -1), 109.4, [4.35], 113.75, level(113.75), 'white')]; } },
  // a white house under a roof of grey sheet that stands back from its cornice
  3680: { first: [833.8, 247.9], floors: 3, wall: 'white', eaves: 121, ridge: 123.3, parts: v => [{ ...whole(110.9, [3.6, 3.3, 3.2], 123.3, hips(...[0, 1, 2, 3, 4, 5].map(i => [i, 121, 2.4, [0, 1, 1, 1, 1, .6][i]]), 123.3, 121), 'lead')(v)[0], groups: [[0, 3, 4, 5, 6], [0, 1, 2, 5, 6], [7]] }] },
  // the pink house: tiles over the body, a parapet over the bay to the avenue, a flat wing behind
  2454: { first: [856.6, 235.6], floors: 3, wall: 'rose', eaves: 121.6, ridge: 124,
    parts: v => { const m = on(v[11], v[0], 9.2), k = on(v[3], v[4], 1.4), base = 111.6;
      return [part([v[0], v[1], k, v[4], v[5], m], [0, -1, 3, 4, -1, 11], base, [3.4, 3.6, 3], 124, hips([0, 121.6, .55], [1, 121.7, .55], [2, 121.6, .55], [4, 121.4, .37], [5, 121.6, .5], 124)),
        part([v[1], v[2], v[3], k], [1, 2, 3, -1], base, [3.4, 3.6, 4.2], 122.8, level(122.8), 'white'),
        part([m, v[5], v[6], v[7], v[8], v[9], v[10], v[11]], [-1, 5, 6, 7, 8, 9, 10, 11], base, [3.4, 3.6, 2.2], 120.8, level(120.8), 'gravel')]; } },
  2728: { first: [887.6, 226.4], floors: 2, wall: 'limeTan', eaves: 122, ridge: 124.5, parts: whole(113, [5.5, 3.5], 124.5, hips([0, 122, .6], [2, 122, .55], [3, 122, .5], [4, 122, .6], 124.55)) },
  // the corner house: shops or stores below, two storeys behind the trees
  2659: { first: [746.2, 294.8], floors: 3, wall: 'limeButter', eaves: 113.9, ridge: 116.9, parts: whole(102.8, [4.1, 3.6, 3.4], 116.9, hips([0, 113.9, .48], [1, 113.9, .45], [2, 113.9, .48], [3, 113.9, .5], [4, 113.9, .46])) },
  // two roofs, a step between them
  4503: { first: [764.9, 289.4], floors: 1, wall: 'limeAsh', eaves: 106.8, ridge: 107.15, parts: v => { const a = on(v[0], v[1], 7.6), b = on(v[3], v[2], 7.6); return [part([v[0], a, b, v[3]], [0, -1, 2, 3], 103.6, [3.55], 107.15, level(107.15), 'gravel'), part([a, v[1], v[2], b], [0, 1, 2, -1], 103.6, [3.2], 106.8, level(106.8), 'gravel')]; } },
  4560: { first: [780, 284.8], floors: 1, wall: 'limeSmoke', eaves: 109.85, ridge: 109.85, parts: whole(105.3, [4.55], 109.85, level(109.85), 'gravel') },
  // the workshop round a yard: a wing along the plot and one behind, a lower roof between them
  2548: { first: [802.8, 242.4], floors: 1, wall: 'limeGrey', eaves: 111.4, ridge: 111.4,
    parts: v => { const a = on(v[5], v[4], 3.1), n = on(a, v[0], 4.3), m = on(v[4], v[3], 3.1), q = on(n, m, 4.3);
      return [part([v[5], v[6], v[0], a], [5, 6, -1, 4], 106, [5.4], 111.4, level(111.4), 'gravel'), part([a, n, m, v[4]], [-1, -1, 3, 4], 106, [5.3], 111.3, level(111.3), 'gravel'), part([n, v[0], v[1], v[2], q], [-1, 0, 1, -1, -1], 106, [3.3], 109.3, level(109.3), 'gravel'), part([q, v[2], v[3], m], [-1, 2, 3, -1], 106, [4.6], 110.6, level(110.6), 'gravel')]; } },
  // houses and sheds behind, under the slopes of the laser
  4351: { first: [806.4, 225.5], floors: 1, wall: 'white', eaves: 108.8, ridge: 109.7, parts: whole(106.1, [2.7], 109.7, fitted([.068, -.17, 108.72], [-.071, .189, 110.5])) },
  4431: { first: [790, 229.6], floors: 1, wall: 'white', eaves: 109.2, ridge: 111.8, parts: whole(105.2, [4], 111.8, fitted([-.326, .419, 113.59], [-.401, -.279, 113.61], [.317, -.528, 109.6])) },
  5897: { first: [773.6, 304.9], floors: 1, wall: 'white', eaves: 110.4, ridge: 112.6, parts: whole(107.5, [2.9], 112.6, fitted([-.236, .558, 114.61], [.104, -.483, 111.38])) },
  // by the convent: the wing on the street, a house in the yard, sheds in the garden
  3834: { first: [893.5, 262], floors: 2, wall: 'white', eaves: 120.9, ridge: 122.3, parts: whole(113.5, [4.6, 2.8], 122.3, fitted([-.079, .338, 120.89], [.028, -.143, 122.68])) },
  5707: { first: [884.4, 277.1], floors: 2, wall: 'white', eaves: 120.5, ridge: 121.9, parts: v => { const a = on(v[3], v[0], 2.9), b = on(v[2], v[1], 2.9), o = [...fitted([.313, .054, 120.51])()];
      return [part([v[0], v[1], b, a], [0, 1, -1, 3], 114.9, [2.8, 2.8], 121.9, () => o), part([a, b, v[2], v[3]], [-1, 1, 2, 3], 114.9, [2.8, 2.1], 119.8, level(119.8), 'gravel')]; } },
  7179: { first: [884.9, 283.4], floors: 1, wall: 'white', eaves: 119.2, ridge: 119.7, parts: whole(115.6, [3.5], 119.7, fitted([.178, .039, 119.8])) },
  5390: { first: [874.4, 301.7], floors: 1, wall: 'white', eaves: 117.9, ridge: 118.6, parts: whole(115.5, [2.4], 118.6, fitted([-.05, .219, 117.89])) },
};

export const teresa615 = plots => plant(plots, { FLATS, WINGS });
