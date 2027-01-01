// Rua da Cumeada, Bairro Silva Rosas 7-15 and the brick house on Rua Correia Teles, 2026 only (ticket 670): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/cumeada670Fronts.ts, off Street View of 2020-2026. Dossier: dossiers/today/rua-da-cumeada/670
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** Slopes given at a point `o` of the map. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
/** A roof made of several, the highest of them over each place. */
const crest = (ring, edges, base, storeys, ridge, roofs, finish) => { let n = 0; const groups = roofs.map(f => f(ring).map(() => n++)); return { ...part(ring, edges, base, storeys, ridge, r => roofs.flatMap(f => f(r)), finish), groups }; };
/** Two slopes that fall `s` in a metre from a ridge through `o` along `d`, and the ends: each falls outwards from a point of the ridge. */
const saddle = (o, [dx, dz], h, [s, t = s], ...ends) => off(o, [-dz * s, dx * s, h], [dz * t, -dx * t, h], ...ends.map(([u, k]) => [-dx * k, -dz * k, h + u * k]));
/** A point `u` along the wall p-q and `d` metres behind it. */
const behind = (p, q, u, d = 0) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l; return [p[0] + x * u + z * d, p[1] + z * u - x * d]; };
/** Where the lines a-b and c-d cross. */
const cross = (a, b, c, d) => { const k = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / ((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const hung = (ring, edges, base, storeys, ridge, planes, finish) => ({ ...part(ring, edges, base, storeys, ridge, planes, finish), hung: base });
/** Two slopes with a terrace sunk into them: its floor, and its four sides going up to the tiles. */
const sunk = (o, [dx, dz], [u0, u1, d0, d1], floor, slopes) => { const E = [dz, -dx], k = 12, side = (g, at) => off(o, [g[0] * k, g[1] * k, floor - at * k]); // `o` and the first axis run along the front, the second one inwards
  return [level(floor), side([-dx, -dz], -u0), side([dx, dz], u1), side([-E[0], -E[1]], -d0), side(E, d1)].map(f => r => [...slopes(r), ...f(r)]); };

const WINGS = {
  // the block of flats: one long roof, terraces sunk into it to the garden, a low gable over the door
  388: { first: [982.5, 98.3], floors: 6, wall: 'limeTan', eaves: 139.4, ridge: 142.75,
    parts: v => { const U = [.451, -.893], I = [-.893, -.451], R = [2.8, 2.7, 2.7, 2.4, 2.4, 4], p = behind(v[0], v[1], 17.2), q = behind(v[0], v[1], 17.2, 16.95), ridge = saddle(behind(v[0], v[1], 0, 8.5), U, 142.75, [.395]);
      const back = u => saddle(behind(v[0], v[1], u, 14), I, 142.4, [.9], [-5, -1.5], [1.6, 1.2]);
      return [crest([v[0], p, q, v[3]], [0, -1, 2, 3], 122.4, R, 142.75, [...sunk(v[0], U, [1.2, 4.8, 12, 14.8], 139.5, ridge), r => [...saddle(behind(v[0], v[1], 14.5), I, 142.72, [.75], [8.5, .8])(r), ...off(behind(v[0], v[1], 12.9), [U[0] * 12, U[1] * 12, 141])(r), ...off(behind(v[0], v[1], 16.5), [-U[0] * 12, -U[1] * 12, 141])(r)], back(8)]),
        crest([p, v[1], v[2], q], [0, 1, 2, -1], 122.4, R, 142.75, [...sunk(v[0], U, [26.6, 30.2, 11.4, 14.2], 139.5, ridge), back(23.7)])]; } },
  // the brick house on the corner: shops under a deck, living rooms behind it, a storey with loggias between bands of concrete, an attic
  995: { first: [911.3, 94.6], floors: 4, wall: 'brickOrange', eaves: 119.95, ridge: 124.1,
    parts: v => { const at = (i, u, d) => behind(v[i], v[(i + 1) % 5], u, d), s = [893.3, 82.5], t = [891.1, 87.2], O = [v[0], v[1], v[2], s, t], OE = [0, 1, 2, -1, 4];
      const a = at(0, 16.9), c = at(1, 5.9), b = [a[0] + c[0] - v[1][0], a[1] + c[1] - v[1][1]], w = (u, d) => behind(s, t, u, d), m0 = at(0, 0, 1.2), m1 = at(0, 18.2, 1.2), m9 = at(0, 18.2, 5), m2 = cross(m1, m9, at(2, 0, 1.2), at(2, 9, 1.2)), n2 = cross(m1, m9, at(2, 0, 3), v[4]), e = at(2, 3.5);
      return [hung(O, OE, 118.85, [1.1], 122, hips(...[0, 1, 2, 3, 4].map(i => [i, 119.95, .28]))),
        hung([v[0], a, b, c, v[2], at(2, 19.85), w(.8, 0), w(.8, 1.8), w(4.4, 1.8), w(4.4, 0), t], [0, -1, -1, 1, 2, -1, -1, -1, -1, -1, 4], 116.8, [2.05], 118.85, level(118.85), 'gravel'),
        hung(O, OE, 116.37, [.75], 117.12, level(117.12), 'gravel'), hung([m0, m1, m2, at(2, 19.6, 1.2), t], [-1, -1, -1, -1, 4], 114, [2.37], 116.37, level(116.37), 'gravel'),
        part([m0, m1, n2, v[4]], [-1, -1, -1, 4], 107.2, [3.4, 3.4], 114, level(114), 'gravel'), hung([e, v[3], v[4], cross(e, at(2, 3.5, 3), n2, v[4])], [2, 3, -1, -1], 113.25, [.75], 114, level(114), 'gravel'),
        hung([[907.9, 89], [911.5, 78.4], [898.1, 85.2], [902.2, 87]], [-1, -1, -1, -1], 119.9, [3.1], 124, hips([0, 123, .33], [1, 123, .33], [2, 122.9, .33], [3, 123, .33])),
        hung([[904.1, 92.2], [905.4, 88.2], [901, 86.7], [899.6, 90.6]], [-1, -1, -1, -1], 119.9, [2.45], 122.35, level(122.35), 'lead')]; } },
  // one storey in two halves under one roof, a wing with a roof of its own behind
  1707: { first: [902.7, 10.3], floors: 1, wall: 'white', eaves: 110.1, ridge: 112.3,
    parts: v => { const a = [903.85, 27.87], b = [909.77, 13.1];
      return [part([v[0], v[1], a, b], [0, 1, -1, 7], 105.5, [4.6], 112.25, hips([0, 110.15, .5], [2, 110.15, .62])),
        crest([a, v[2], v[3], v[4], v[5], v[6], v[7], b], [1, 2, 3, 4, 5, 6, 7, -1], 105.5, [4.4], 111.8, [saddle([909.6, 22.2], [-.35, .937], 111.85, [.42], [.5, .42], [-.5, -.42]), level(109.95)])]; } },
  // two storeys and a half under a big eave, a lower wing behind
  3405: { first: [905.4, 3], floors: 3, wall: 'white', eaves: 112.6, ridge: 115.4,
    parts: v => { const e = [917.1, 7.4], A = [.938, .347];
      return [crest([v[0], v[1], v[2], v[3], e], [0, 1, 2, -1, 5], 105.9, [3.4, 3.3], 115.4, [r => [...off(v[0], [A[0] * .32, A[1] * .32, 112.72])(r), ...level(113.05)(r)], off(v[0], [A[0] * 9, A[1] * 9, 108.7], [A[0] * .19, A[1] * .19, 114.45], [-A[0] * .52, -A[1] * .52, 117.95])]),
        part([e, v[3], v[4], v[5]], [-1, 3, 4, 5], 105.9, [3.3, 3], 113.1, off([917.5, 10], [.13, .02, 112.6]))]; } },
  // the house with the curved gable, a lower wing behind
  3546: { first: [896.7, 25.3], floors: 2, wall: 'white', eaves: 114.2, ridge: 116,
    parts: v => { const c = [903.84, 36.62], d = [906.4, 28.78];
      return [part([v[0], v[1], c, d], [0, 1, -1, 7], 105.6, [3.9, 4.65], 115.95, hips([0, 114.15, .31], [2, 114.55, .29])),
        part([c, v[2], v[3], v[4], v[5], v[6], v[7], d], [1, 2, 3, 4, 5, 6, 7, -1], 105.6, [3.9, 3.3], 113.6, off([905.5, 36], [-.1, -.03, 113.45]))]; } },
  // four garages in a row, and the same wall further on round a yard: one roof line along the lane
  3530: { first: [1000.7, 85.5], floors: 1, wall: 'white', eaves: 131.65, ridge: 133.1, parts: whole(127.3, [4.35], 133.1, hips([0, 131.6, .41], [2, 131.45, .41])) },
  3029: { first: [993, 100.1], floors: 1, wall: 'white', eaves: 131.6, ridge: 133, parts: whole(127, [4.6], 133, hips([0, 131.6, .37], [2, 131.05, .37]), 'slate') },
  // a long flat roof round a yard
  1494: { first: [985.7, 113.8], floors: 1, wall: 'limeCream', eaves: 130.1, ridge: 130.1, parts: whole(126.8, [3.3], 130.1, level(130.1), 'lead') },
  // the white villa in its garden: a terrace before the tiles
  4411: { first: [974.7, 112], floors: 3, wall: 'white', eaves: 135.9, ridge: 138.35,
    parts: v => { const a = behind(v[1], v[2], 7.77), b = behind(v[3], v[0], 3.6);
      return [part([v[0], v[1], a, b], [0, 1, -1, 3], 126.3, [3.2, 3.2, 3.2], 138.35, saddle([970.7, 106.4], [.88, .475], 138.35, [.6])), part([a, v[2], v[3], b], [1, 2, 3, -1], 126.3, [3.2, 3.2, 2.8], 135.5, level(135.5), 'gravel')]; } },
  // sheds of the gardens, seen from the air only
  6798: { first: [962, 141.6], floors: 2, wall: 'limeCream', eaves: 128.5, ridge: 129.5, parts: whole(123.9, [2.4, 2.4], 129.5, fitted([0, .18, 130.24], [0, -.25, 128.5])) },
  8410: { first: [957.9, 128.8], floors: 1, wall: 'limeCream', eaves: 126.1, ridge: 126.6, parts: whole(123.3, [2.8], 126.6, hips([0, 126.1, .25], [2, 126.1, .25])) },
  7861: { first: [979.3, 50.4], floors: 1, wall: 'limeCream', eaves: 126.8, ridge: 126.8, parts: whole(122.9, [3.9], 126.8, level(126.8), 'gravel') },
};

export const cumeada670 = plots => plant(plots, { FLATS: {}, WINGS });
