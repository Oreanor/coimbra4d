// Rua Augusto Filipe Simões, 2026 only (ticket 659): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/simoes659Fronts.ts, off Street View of 2026. Dossier: dossiers/today/rua-filipe-simoes/659
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

const on = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
/** The point `u` along the wall p-q and `d` metres in from it. */
const at = (p, q, u, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = on(p, q, u); return [c[0] + (q[1] - p[1]) * d / l, c[1] - (q[0] - p[0]) * d / l]; };
/** Slopes measured from the corner `o` of the survey, for a plan that begins elsewhere. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
/** A roof made of several, the highest of them over each place. */
const crest = (ring, edges, base, storeys, ridge, ...roofs) => { let n = 0; const groups = roofs.map(f => f(ring).map(() => n++)); return { ...part(ring, edges, base, storeys, ridge, r => roofs.flatMap(f => f(r))), groups }; };
const all = r => r.map((_, i) => i);

const WINGS = {
  // the long low store on the west side: a blank wall with a band to the street, tiles behind its top
  272: { first: [713, 491], floors: 1, wall: 'white', eaves: 111.6, ridge: 114.4, parts: whole(106.9, [4.5], 114.4, r => [...off([702.5, 497.8], [.489, -.172, 111.47], [-.488, .172, 117.27])(r), ...hips([3, 111.6, .5], [4, 111.6, .5])(r)]) },
  6282: { first: [689.7, 425.3], floors: 1, wall: 'white', eaves: 111.2, ridge: 111.2, parts: whole(107.1, [4], 111.2, level(111.2), 'sheetRust') },
  4390: { first: [688.8, 459.5], floors: 1, wall: 'white', eaves: 110.2, ridge: 111.3, parts: whole(106.6, [3.3], 111.3, off([688.8, 459.5], [.372, -.134, 111.23])) },
  // pink: a tower of its own roof on the left, the door and a stone gable between, two axes to the right
  2601: { first: [704.3, 417.5], floors: 4, wall: 'limeBlush', eaves: 120.8, ridge: 124.5,
    parts: v => { const a = on(v[0], v[1], 5), b = on(v[0], v[5], 5.6), c = at(v[0], v[1], 5, 5.6);
      return [part([v[0], a, c, b], [0, -1, -1, 5], 108, [3.9, 3.7, 4.8, 2.5], 124.6, hips([0, 123.05, .48], [1, 123.05, .48], [2, 123.05, .48], [3, 123.05, .48])),
        part([a, v[1], v[2], v[3], v[4], v[5], b, c], [0, 1, 2, 3, 4, 5, -1, -1], 108, [3.9, 3.7, 4.5], 124.1, hips([0, 120.75, .5], [1, 120.8, .47], [2, 120.1, .42], [4, 120.4, .42], [5, 120.7, .42], 124))]; } },
  // four storeys of ochre under one low hipped roof
  1095: { first: [710.2, 435.3], floors: 4, wall: 'limeTan', eaves: 120.1, ridge: 123.3, parts: whole(107.9, [2.4, 2.85, 2.85, 3.7], 123.3, hips([0, 120.15, .345], [1, 120.1, .345], [2, 120.1, .34], [3, 120.15, .34], 123.25)) },
  4977: { first: [730.3, 427.1], floors: 1, wall: 'white', eaves: 112.3, ridge: 113.2, parts: whole(109.9, [2.3], 113.2, off([737.1, 445.8], [.204, -.074, 112.44])) },
  // dark red: a tower with a faceted bay, two storeys beside it, a wing behind a terrace on piers
  2604: { first: [720.7, 461.3], floors: 3, wall: 'limeGarnet', eaves: 117.8, ridge: 121.9,
    parts: v => { const a = on(v[0], v[1], 4.2), c = at(v[0], v[1], 4.2, 5), d = at(v[0], v[1], 0, 5);
      return [part([v[0], a, c, d, v[7]], [0, -1, -1, -1, 7], 108.3, [5.2, 4.4, 2.75], 121.9, hips([0, 120.75, .42], [1, 120.75, .42], [2, 120.75, .42], [3, 120.75, .42])),
        crest([a, v[1], v[2], v[3], v[4], v[5], v[6], v[7], d, c], [0, 1, 2, 3, 4, 5, 6, -1, -1, -1], 108.3, [5.2, 4.15], 120.6, hips([0, 117.8, .42], [1, 117.8, .38], [2, 117.8, .37], [at(v[0], v[1], 0, 8), v[0], 117.8, .42], 120.4), hips([1, 117.8, .38], [2, 117.8, .37], [3, 117.8, .45], [6, 117.8, .4], 120.4), hips([4, 117.8, .45], [5, 117.8, .33], [6, 117.8, .4], 120.4))]; } },
  4906: { first: [738.9, 461.3], floors: 2, wall: 'white', eaves: 117.2, ridge: 118.5,
    parts: v => { const x = on(v[7], v[6], 4.8); return [part([v[0], v[1], v[2], x, v[7]], [0, 1, -1, 6, 7], 110.5, [3.1, 3.3], 118.5, off([738.9, 461.3], [.224, .423, 116.37], [-.216, .011, 118.34])),
      part([v[2], v[3], v[4], v[5], v[6], x], [2, 3, 4, 5, 6, -1], 110.5, [2.6], 114.1, off([738.9, 461.3], [.164, -.065, 112.97]))]; } },
  // a pair of villas in one body: a steep gable at either end, the ridge between them along the street
  1875: { first: [723.9, 473.2], floors: 3, wall: 'white', eaves: 118.1, ridge: 122.8,
    parts: v => { const across = (u, s) => s < 0 ? [at(v[0], v[1], u, 0), at(v[0], v[1], u, 8), 118.3, 1.6] : [at(v[0], v[1], u, 8), at(v[0], v[1], u, 0), 118.3, 1.6];
      return [crest(v, all(v), 107.9, [2.2, 4.25, 2.95], 122.8, hips([0, 118.1, .75], [1, 118.3, 1.6], [2, 117.3, .8], [3, 118.3, 1.6], 122.5), hips([3, 118.3, 1.6], across(5.5, -1), [2, 117.3, .8], 122.7), hips([1, 118.3, 1.6], across(12.5, 1), [2, 117.3, .8], 122.7))]; } },
  // white: a bay with a roof of its own on the right of the front, the long side to the south
  1924: { first: [733, 494.6], floors: 3, wall: 'white', eaves: 120.3, ridge: 122.9,
    parts: v => [crest(v, all(v), 108.3, [3.7, 4.8, 3.25], 122.9, hips([0, 120.3, .47], [3, 120.2, .49], [4, 120.2, .42], [5, 120.2, .42], [6, 120.2, .52]), hips([1, 120.3, .47], [2, 120.3, .47], [3, 120.2, .49], [5, 120.2, .42]))] },
  8247: { first: [730.7, 508.7], floors: 1, wall: 'white', eaves: 111.5, ridge: 112.1, parts: whole(107.9, [3.3], 112.1, hips([0, 111.45, .3], [1, 111.45, .3], [2, 111.45, .3], [3, 111.45, .3])) },
  // white with a round corner, a glazed veranda before its west wall, a low porch at the south-east
  1776: { first: [733.5, 511.9], floors: 2, wall: 'white', eaves: 119.2, ridge: 122.2,
    plan: v => { const b = v[5], arc = [[739.9, 519.7], [740.55, 521.6], [741.3, 523.1], [742.7, 524.1], [744.5, 523.6]]; return [v[0], v[1], ...arc, b, ...v.slice(6)]; },
    parts: v => { const A = on(v[0], v[12], 3.3), Q = on(v[9], v[10], 1.9);
      return [part([v[0], v[1], v[2], A], [0, 1, -1, 12], 110.4, [3.7], 115.3, off([736.2, 520.6], [.305, -.07, 114.64])),
        part([A, ...v.slice(2, 8), Q, v[10], v[11], v[12]], [-1, 2, 3, 4, 5, 6, -1, 9, 10, 11, 12], 110.4, [5.3, 3.35], 122.2, hips([0, 119.2, .4], [6, 119.2, .42], [7, 119.2, .42], [10, 119.2, .42], [2, 119.2, .42], [3, 119.2, .42], 122)),
        part([v[7], v[8], v[9], Q], [7, 8, 9, -1], 110.4, [3.7], 115, hips([1, 114.3, .3], [0, 114.3, .3], [2, 114.3, .3]))]; } },
};

export const simoes659 = plots => plant(plots, { FLATS: {}, WINGS });
