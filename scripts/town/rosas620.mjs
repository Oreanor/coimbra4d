// Bairro Silva Rosas and Azinhaga da Quinta do Narigão, 2026 only (ticket 620): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/rosas620Fronts.ts, off Street View of 2020-2026. Dossier: dossiers/today/bairro-silva-rosas/620
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

const on = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
/** Slopes measured from the corner `o` of the survey, for a plan that begins elsewhere. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
const both = (...roofs) => r => roofs.flatMap(f => f(r));
/** A roof made of several, the highest of them over each place. */
const crest = (base, storeys, ridge, ...roofs) => r => { let n = 0; const groups = roofs.map(f => f(r).map(() => n++)); return [{ ...part(r, r.map((_, i) => i), base, storeys, ridge, both(...roofs)), groups }]; };

const WINGS = {
  // one long row of houses of one storey under one roof, hipped to the north, with two wings into the yards
  533: { first: [876.7, 51.8], floors: 1, wall: 'limePrimrose', eaves: 110.1, ridge: 112.7, parts: (() => { const o = [879.9, 19.9], east = [-.526, -.212, 115.02], west = [.516, .201, 109.74];
    return crest(105.6, [4.05], 112.7, both(off(o, east, west), hips([1, 110.1, .55])), both(off(o, east), hips([5, 110.05, .4], [6, 110.05, .42], [7, 110.05, .4])), both(off(o, east), hips([11, 110.1, .45], [12, 110.1, .45], [13, 110.1, .45]))); })() },
  // the same row across the street: one roof along it, two lean-to wings round a paved yard
  1950: { first: [894, 33.1], floors: 1, wall: 'ochre', eaves: 110, ridge: 112.4, parts: (() => { const o = [903.1, 53.6], west = [.556, .21, 119.36];
    return crest(105.6, [3.95], 112.4, off(o, west, [-.582, -.216, 105.13]), off(o, west, [.116, -.303, 107.11]), off(o, west, [-.171, .476, 111.85])); })() },
  4444: { first: [888.5, 48.1], floors: 2, wall: 'white', eaves: 114, ridge: 116.1, parts: whole(105.6, [4.05, 4.2], 116.1, fitted([.346, .132, 114.06], [-.346, -.133, 117.89])) },
  // flats over garages on the corner: two tiled bars meet in a valley
  2640: { first: [885.3, 57.2], floors: 4, wall: 'white', eaves: 119, ridge: 120.8, parts: crest(105.7, [3.35, 3.05, 3.05, 3.7], 120.8, hips([0, 119.1, .4], [7, 119.1, .45], [1, 119.1, .4], [2, 119.1, .4], [[889.2, 72.2], [893.3, 59.8], 118.6, .4]), hips([2, 119.1, .38], [3, 119, .5], [1, 119.1, .4], [0, 119.1, .4], [[895.4, 60.9], [881.7, 66.8], 118.6, .4])) },
  // a parking deck level with the street, a store under it in the yard
  1753: { first: [869.4, 70], floors: 1, wall: 'limeSmoke', eaves: 107.35, ridge: 107.35, parts: whole(102.6, [4.75], 107.35, level(107.35), 'slabPale') },
  6741: { first: [867.1, 75], floors: 1, wall: 'limeOld', eaves: 104.3, ridge: 105.1, parts: whole(101.6, [2.7], 105.1, off([854.3, 68.2], [.037, -.18, 104.9])) },
  // the end of the row of Rua Pedro Monteiro: its gable to the lane
  3673: { first: [862.5, -16.2], floors: 2, wall: 'limeSalmon', eaves: 112, ridge: 115.2, parts: whole(101.9, [5.15, 3.8], 115.2, fitted([.484, .171, 112.17], [-.533, -.195, 117.95])) },
  // brick flats: a long roof along the street, a shorter one across it over the lane
  898: { first: [858.4, -1.6], floors: 5, wall: 'brickOrange', eaves: 116, ridge: 120.8, parts: (() => { const o = [866.2, 23.5], west = [.373, .124, 122.08]; return crest(101.9, [3.1, 2.8, 2.8, 2.8, 2.45], 120.8, off(o, west, [-.386, -.123, 115.95]), off(o, west, [.15, -.392, 113.6], [-.132, .368, 127.59])); })() },
  // sheds against the walls of the upper yard
  6974: { first: [878.5, 6.2], floors: 1, wall: 'limeAsh', eaves: 106.7, ridge: 108.1, parts: v => { const a = on(v[1], v[2], 8.6), b = on(v[0], v[3], 8.7), f = off([874.9, 17.6], [-.133, .097, 108.06]); return [part([v[0], v[1], a, b], [0, 1, -1, 3], 103.9, [2.8], 107.9, f, 'sheetGrey'), part([b, a, v[2], v[3]], [-1, 1, 2, 3], 103.9, [2.8], 108.1, f)]; } },
  5828: { first: [882.1, -37.6], floors: 1, wall: 'limeSmoke', eaves: 105.9, ridge: 106, parts: v => { const a = on(v[1], v[2], 4.7); return [part([v[0], v[1], a, v[6], v[7]], [0, 1, -1, 6, 7], 103.2, [2.7], 105.95, level(105.95), 'gravel'), part([a, v[2], v[3], v[4], v[5], v[6]], [1, 2, 3, 4, 5, -1], 103.2, [2.3], 105.55, level(105.55), 'gravel')]; } },
  5954: { first: [873.9, -13.4], floors: 1, wall: 'limeSmoke', eaves: 105.7, ridge: 106.3, // the narrow arm ends 1.4 m short of the survey: open ground there by the laser
    parts: v => [part([on(v[0], v[7], 1.4), on(v[1], v[2], 1.4), ...v.slice(2)], v.map((_, i) => i), 103.3, [2.4], 106.3, off([873.9, -13.4], [.073, -.006, 105.54]), 'gravel')] },
};

export const rosas620 = plots => plant(plots, { FLATS: {}, WINGS });
