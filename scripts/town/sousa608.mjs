// Rua Sousa Refoios and Rua Aires de Campos, 2026 only (ticket 608): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/sousa608Fronts.ts, off Street View of June and September 2026. Dossier: dossiers/today/rua-sousa-refoios/608
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** One storey under a flat top: two rows of garages. */
const FLATS = { 3602: [[865.3, 409.8], 122.05, 'limeGrey'], 8330: [[778.6, 352.3], 112.2, 'limeGrey'] };
const grouped = (planes, groups) => r => [{ ...whole(...planes)(r)[0], groups }];
const WINGS = {
  // the terrace beside the blue house, and before it a lower one over a garage
  8288: { first: [684.2, 362.3], floors: 1, wall: 'limeIce', eaves: 110.1, ridge: 110.1, plan: () => [[683, 363.5], [685.8, 366.3], [688.2, 368], [691.6, 365], [689.7, 362.3], [687, 359.6]],
    parts: v => [part([v[0], v[1], v[4], v[5]], [0, -1, 4, 5], 104.37, [5.73], 110.1, level(110.1), 'gravel'), part([v[1], v[2], v[3], v[4]], [1, 2, 3, -1], 104.37, [3.48], 107.85, level(107.85), 'gravel')] },
  // four houses under the slopes of the laser
  3704: { first: [742.1, 382.9], floors: 2, wall: 'white', eaves: 116.7, ridge: 120.48, parts: whole(110.23, [5, 1.47], 120.48, fitted([.624, .2162, 117.71], [-.5977, -.2192, 122.99])) },
  4272: { first: [752.6, 387], floors: 2, wall: 'white', eaves: 120.2, ridge: 122.3, parts: whole(111.15, [4.3, 4.75], 122.3, hips([0, 120.2, .5], [1, 120.2, .5], [2, 120.2, .5], [3, 120.2, .5])) },
  1997: { first: [781.8, 399.7], floors: 4, wall: 'white', eaves: 124.24, ridge: 127.2, parts: grouped([113.54, [2.05, 2.9, 2.9, 2.85], 127.2, fitted([.1553, -.4581, 124.86], [.4671, .1573, 126.27], [-.1547, .4547, 129.52], [-.4783, -.1637, 128.08], [-.0948, .0095, 125.86])], [[0, 1, 2], [0, 1, 3], [0, 1, 4]]) },
  1294: { first: [792.8, 403.4], floors: 4, wall: 'white', eaves: 125.63, ridge: 127.81, parts: grouped([114.1, [2.4, 3, 3, 3.13], 127.81, fitted([-.1029, .3001, 129.43], [.1041, -.3039, 126.16], [-.3015, -.097, 131.02], [.2947, .0996, 123.78])], [[0, 1], [1, 2, 3]]) },
  // the blue corner: a wing along the square, a lower one up the street, a lower end yet behind it
  2304: { first: [666.4, 353.2], floors: 3, wall: 'limeIce', eaves: 114.4, ridge: 117.3,
    plan: v => [v[0], [673.26, 358.22], v[1], v[2], v[3], v[4], [683.42, 355.9], [679.9, 352.14], v[5], v[6]],
    parts: v => { const c = [673.85, 352.8], tall = [4.45, 3.25, 4.6], base = 102.05;
      return [part([v[0], v[1], c, v[7], v[8], v[9]], [0, -1, -1, 7, 8, 9], base, tall, 117.3, hips([0, 114.4, .42], [4, 114.5, .5], [5, 114.5, .5], [v[1], [680.6, 351.4], 114.4, .5])),
        part([v[1], v[2], v[3], v[6], v[7], c], [1, 2, -1, 6, -1, -1], base, tall, 116.3, hips([0, 114.4, .38], [3, 114.1, .42])),
        part([v[3], v[4], v[5], v[6]], [3, 4, 5, -1], base, [4.45, 3.25, 3.85], 115.1, hips([0, 113.6, .36], [1, 113.6, .36], [2, 114, .35]))]; } },
  // the white villa: the bay at its corner, a wing to the south, a terrace over the entrance
  1739: { first: [720.7, 400.2], floors: 3, wall: 'white', eaves: 117.7, ridge: 120.2,
    plan: v => [v[0], v[1], [705.3, 394.3], v[4], v[5], [702.5, 405.2], v[6], [705.8, 410.6], v[7], v[8], v[9]],
    parts: v => { const w = [704, 404.7], q = [708.9, 402.7], tall = [2.8, 3.2, 3.8], base = 107.9;
      return [part([v[0], v[1], v[2], v[3], v[4], v[5], w, q, v[9], v[10]], [0, 1, 2, 3, 4, -1, -1, -1, 9, 10], base, tall, 120.2, hips([0, 117.7, .45], [1, 117.7, .5], [2, 117.7, .5], [4, 117.7, .5], [8, 117.8, .45], [9, 117.7, .45])),
        part([w, v[7], v[8], v[9], q], [-1, 7, 8, -1, -1], base, tall, 119.3, hips([0, 117.7, .48], [1, 117.7, .45], [2, 117.7, .48])),
        part([v[5], v[6], v[7], w], [5, 6, -1, -1], base, [2.8], 110.7, level(110.7), 'gravel')]; } },
  // two hipped blocks joined by a low neck
  1738: { first: [764, 382.4], floors: 3, wall: 'white', eaves: 119.6, ridge: 122.2,
    plan: v => [...v.slice(0, 9), [757, 369], v[9]],
    parts: v => { const tall = [2.6, 3.2, 3.3], base = 110.5;
      return [part([v[0], v[1], v[2], v[9], v[10]], [0, 1, -1, 9, 10], base, tall, 122.2, hips([0, 119.6, .45], [1, 119.6, .5], [2, 119.9, .5], [3, 119.7, .5])),
        part([v[2], v[3], v[8], v[9]], [2, -1, 8, -1], base, tall, 120.6, hips([0, 119.6, .4], [2, 119.8, .4])),
        part([v[3], v[4], v[5], v[6], v[7], v[8]], [3, 4, 5, 6, 7, -1], base, tall, 121.6, hips([0, 119.6, .45], [1, 119.6, .42], [2, 119.6, .45], [3, 119.6, .45], [4, 119.7, .45]))]; } },
  // flats of 2009: the wall behind the long balconies stands 1.3 m inside the edge of the roof
  543: { first: [753.5, 410.7], floors: 3, wall: 'white', eaves: 122.6, ridge: 122.6,
    plan: v => [v[0], [749.39, 409.13], [748.93, 410.35], [736.26, 405.52], ...v.slice(2)],
    parts: v => [part(v, v.map((_, i) => i), 112, [4.1, 3, 3.5], 122.6, level(122.6), 'gravel')] },
  // the east wall stands 0.7 m inside the edge of the survey: the laser and the corner seen from the street agree
  396: { first: [846.6, 420.3], floors: 3, wall: 'limeCream', eaves: 126.9, ridge: 129.2,
    plan: v => [[845.9, 420.1], [852.6, 400.4], ...v.slice(2)],
    parts: v => { const tall = [3.25, 3.05, 4], base = 116.6;
      return [part(v.slice(0, 8), [0, 1, 2, 3, 4, 5, 6, -1], base, tall, 129.2, hips([0, 127, .38], [1, 126.9, .38], [v[2], v[7], 127, .38])),
        part([...v.slice(7), v[0]], [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, -1], base, tall, 129.2, hips([v[15], v[16], 127, .38], [v[8], v[12], 127, .38]))]; } },
  // the loggia on the garden side of the villa no. 1242
  8210: { first: [723.4, 376.5], floors: 1, wall: 'limeButter', eaves: 113.2, ridge: 113.2, parts: v => [part(v, [0, 1, 2, 3], 108.7, [4.5], 113.2, level(113.2), 'gravel')] },
  // a shed in the yard, one slope down to the north
  4453: { first: [734.4, 360.5], floors: 1, wall: 'limeGrey', eaves: 109.4, ridge: 111.15, parts: v => [part(v, [0, 1, 2, 3, 4, 5], 107, [2.4], 111.15, hips([0, 111.15, -.17]))] },
  5788: { first: [723, 395.2], floors: 1, wall: 'white', eaves: 113.6, ridge: 114.5, parts: v => [part(v, [0, 1, 2, 3, 4, 5, 6, 7], 108.6, [5], 114.5, hips([7, 114.5, -.2]))] },
  // a lean-to against the long building of the barracks
  4103: { first: [549.7, 408.4], floors: 1, wall: 'white', eaves: 101.6, ridge: 103.1, plan: v => [v[0], v[1], [555.2, 419.8], v[2], v[3], [552.5, 407.75]],
    parts: v => [part([v[0], v[1], v[2], v[5]], [0, 1, -1, 5], 97.5, [4.1], 102, hips([0, 101.6, .12])), part([v[2], v[3], v[4], v[5]], [2, 3, 4, -1], 97.5, [5.3], 103.1, hips([1, 102.1, .35], 103.05))] },
};

export const sousa608 = plots => plant(plots, { FLATS, WINGS });
