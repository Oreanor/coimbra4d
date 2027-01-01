// Rua Filipe Hodart and Rua Virgílio Correia, 2026 only (ticket 610): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/hodart610Fronts.ts, off Street View of 2026. Dossier: dossiers/today/rua-filipe-hodart/610
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** Garages and a shed under flat slabs. */
const FLATS = { 5423: [[535.1, -557.1], 113.6, 'limeCream'], 7010: [[497.7, -545.2], 112.9, 'limeCream'], 8140: [[575.2, -629.1], 108.1, 'limeAsh'] };
const on = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
/** The point `u` along the wall p-q and `d` metres in from it. */
const at = (p, q, u, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = on(p, q, u); return [c[0] + (q[1] - p[1]) * d / l, c[1] - (q[0] - p[0]) * d / l]; };
const all = v => v.map((_, i) => i), INNER = [-1, -1, -1, -1];
/** Slopes measured from the corner `o` of the plan, for a part that begins elsewhere. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
const both = (...roofs) => r => roofs.flatMap(f => f(r));
const box = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const WINGS = {
  // flats in two arms round a bend of the street; the wall to the north-east stands back behind its loggias
  909: { first: [515.9, -544.3], floors: 4, wall: 'limeBlush', eaves: 124.3, ridge: 126.9, plan: v => { const a = at(v[8], v[9], 0, 1.1), b = at(v[8], v[9], Math.hypot(v[9][0] - v[8][0], v[9][1] - v[8][1]), 1.1); return [...v.slice(0, 8), a, b, v[10]]; },
    parts: v => { const o = v[0], up = [2.75, 2.95, 3, 3], south = [.003, -.327, 129.98], east = [-.39, -.264, 129.38];
      return [part([v[7], v[8], v[9], v[10], v[0], v[1], v[2]], [7, 8, 9, 10, 0, 1, -1], 112.6, up, 126.9, both(off(o, [.332, .281, 124.53], east, south), hips([2, 124.1, .54]))),
        part(v.slice(2, 8), [2, 3, 4, 5, 6, -1], 112.6, up, 126.9, both(off(o, [.024, .415, 122.56], east, south), hips([3, 124.1, .46])))]; } },
  // its pair at the corner of Rua Pedro Monteiro
  919: { first: [458.5, -538.4], floors: 4, wall: 'white', eaves: 125.2, ridge: 128,
    parts: v => { const o = v[0], up = [2.95, 2.95, 2.95, 2.85], south = [-.022, -.469, 131.35], west = [.377, -.323, 125.56];
      return [part([v[2], v[3], v[4], v[5], v[6], v[7], v[8]], [2, 3, 4, 5, 6, 7, -1], 113.5, up, 128, both(off(o, [-.065, .398, 126.39], south, west), hips([1, 125.05, .5]))),
        part([v[8], v[9], v[10], v[0], v[1], v[2]], [8, 9, 10, 0, 1, -1], 113.5, up, 128, both(off(o, [-.36, .31, 130.29], south, west), hips([2, 125, .57]))),
        // the head of the lift
        part(box(472.3, 474.1, -537.9, -535.2), INNER, 124, [4.2], 128.3, level(128.3), 'limeGrey')]; } },
  1819: { first: [552.4, -518.7], floors: 3, wall: 'limeDamask', eaves: 122.8, ridge: 126.3, parts: whole(113.5, [3.15, 3.05, 3.1], 126.3, fitted([-.445, -.316, 122.79], [-.306, .435, 130.95], [.441, .288, 130.06], [.316, -.444, 123.06])) },
  // yellow flats, a wing to the north with a roof of its own
  1892: { first: [468.1, -495.5], floors: 5, wall: 'limeFaded', eaves: 128.4, ridge: 130.9,
    parts: v => { const o = v[0], up = [2.5, 3.1, 3.1, 3.1, 3], k = [480.5, -501], east = [-.426, -.142, 134.52], n = [-.12, .429, 133.34];
      return [part([v[0], v[1], v[2], k, v[6], v[7]], [0, 1, -1, -1, 6, 7], 113.6, up, 130.9, off(o, n, east, [.137, -.5, 128.26], [.445, .147, 128.33])),
        part([k, v[2], v[3], v[4], v[5], v[6]], [-1, 2, 3, 4, 5, -1], 113.6, up, 129.9, both(off(o, east), hips([3, 127.75, .5], [2, 127.9, .2])))]; } },
  // a glass block under a flat roof, a strip along its side a little lower
  2596: { first: [541.9, -500.5], floors: 4, wall: 'white', eaves: 125.4, ridge: 125.45,
    parts: v => { const m = at(v[3], v[4], 2, 1.9), n = on(v[4], v[5], 1.9), up = [2.87, 3.15, 3.15];
      return [part([v[0], v[1], m, n, v[5]], [0, -1, -1, 4, 5], 113.1, [...up, 3.15], 125.45, level(125.45), 'limeFaint'), part([v[1], v[2], v[3], v[4], n, m], [1, 2, 3, 4, -1, -1], 113.1, [...up, 2.33], 124.6, level(124.6), 'limeFaint')]; } },
  // flats over an arcade, a low white wing beside them, two rooms on the roof; balconies fill the corners cut out at both ends
  1148: { first: [675.1, -628.7], floors: 4, wall: 'limeCream', eaves: 126.25, ridge: 129.65, plan: v => [v[0], on(v[2], v[3], 1.4), v[3], on(v[3], v[4], 5.5), ...v.slice(5)],
    parts: v => { const a = on(v[10], v[0], 2.5), b = on(v[8], v[9], 1);
      return [part([...v.slice(0, 9), b, a], [0, 1, 2, 3, 4, 5, 6, 7, 8, -1, 10], 113.1, [3.75, 3.1, 3.1, 3.2], 126.25, level(126.25), 'limeAsh'), part([b, v[9], v[10], a], [8, 9, 10, -1], 113.1, [4.1], 117.2, level(117.2), 'terracotta'),
        part(box(662.9, 670, -639, -635), INNER, 126, [3.6], 129.65, level(129.65), 'limeGrey'), part(box(666.5, 673, -635, -631.5), INNER, 126, [2.4], 128.5, hips([2, 128.6, -.04]), 'tile')]; } },
  // a hut of rubble and earth without windows
  6114: { first: [570.7, -578], floors: 1, wall: 'rubbleWarm', eaves: 115.7, ridge: 117.2, parts: whole(112.5, [3.2], 117.2, hips(...[0, 1, 2, 3].map(i => [i, 115.7, .45]))) },
  5997: { first: [488.1, -545.2], floors: 1, wall: 'limeOld', eaves: 112.4, ridge: 112.4, parts: whole(110.2, [2.2], 112.4, level(112.4), 'sheetGrey') },
  5261: { first: [523.7, -560.7], floors: 1, wall: 'limeAsh', eaves: 115.1, ridge: 115.7, parts: whole(111.8, [3.2], 115.7, fitted([.017, .126, 115])) },
  // three ruins without roofs: the ground inside, the walls are drawn with the front; no. 1736 keeps tiles over its far end
  1736: { first: [562.9, -547.5], floors: 1, wall: 'rubbleGrey', eaves: 115.4, ridge: 119.5,
    parts: v => { const a = on(v[1], v[0], 6.7), b = on(v[2], v[3], 6.7); return [part([a, v[1], v[2], b], [0, 1, 2, -1], 114.6, [3], 119.5, off(v[0], [-.347, .332, 130.7], [-.191, -.126, 118.75])), part([v[0], a, b, v[3]], [-1, -1, -1, -1], 114.4, [.9], 115.4, level(115.4), 'bedEarth')]; } },
  2294: { first: [572, -537.9], floors: 1, wall: 'rubbleGrey', eaves: 115.9, ridge: 115.9, parts: v => [part(v, [-1, -1, -1, -1], 114.8, [1], 115.9, () => [[-.02, .05, 116.3]], 'bedEarth')] },
  4809: { first: [337.6, -630], floors: 1, wall: 'rubbleGrey', eaves: 95.2, ridge: 95.2, parts: v => [part(v, v.map(() => -1), 93.6, [1.4], 95.2, level(95.2), 'bedEarth')] },
};

export const hodart610 = plots => plant(plots, { FLATS, WINGS });
