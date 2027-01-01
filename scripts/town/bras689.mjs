// Rua Frei Brás de Braga, 2026 only (ticket 689): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/bras689Fronts.ts, off Street View of 2022-2026. Dossier: dossiers/today/rua-frei-bras-de-braga/689
import { hips, level, part, plant, whole } from './santana605.mjs';

/** Slopes given at a point `o` of the map. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
/** A roof made of several, the highest of them over each place. */
const crest = (ring, edges, base, storeys, ridge, roofs, finish) => { let n = 0; const groups = roofs.map(f => f(ring).map(() => n++)); return { ...part(ring, edges, base, storeys, ridge, r => roofs.flatMap(f => f(r)), finish), groups }; };
/** Two slopes that fall `s` in a metre from a ridge through `o` along `d`. */
const saddle = (o, [dx, dz], h, s) => off(o, [-dz * s, dx * s, h], [dz * s, -dx * s, h]);
/** A point `u` along the wall p-q and `d` metres behind it. */
const behind = (p, q, u, d = 0) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l; return [p[0] + x * u + z * d, p[1] + z * u - x * d]; };
const hung = (ring, edges, base, storeys, ridge, planes, finish) => ({ ...part(ring, edges, base, storeys, ridge, planes, finish), hung: base });
/** Slopes with a terrace sunk into them: its floor, and its four sides going up to the tiles. */
const sunk = (o, [dx, dz], [u0, u1, d0, d1], floor, slopes) => { const E = [dz, -dx], k = 12, side = (g, at) => off(o, [g[0] * k, g[1] * k, floor - at * k]);
  return [level(floor), side([-dx, -dz], -u0), side([dx, dz], u1), side([-E[0], -E[1]], -d0), side(E, d1)].map(f => r => [...slopes(r), ...f(r)]); };

// the long block: metres along the street from its west corner, and metres into the plot
const A = [.885, -.4656], P = (u, v) => [581.6 + A[0] * u + A[1] * v, 1014.5 + A[1] * u - A[0] * v], on = (u, v, r, deg) => P(u + r * Math.cos(deg * Math.PI / 180), v + r * Math.sin(deg * Math.PI / 180));
/** The plan as it is over the garages: the front, the round tower in eleven faces, the north, the corner to the west in six. */
const LONG = [P(2.68, 0), P(18.9, 0), P(18.9, 2.4), ...Array.from({ length: 12 }, (_, i) => on(23.3, 7.4, 5.5, -70.1 + 11.2 * i)), P(19, 11.7), P(19.1, 15.7), P(16.4, 15.5), P(16.4, 14.5), P(9.9, 14.9), P(9.8, 12.9), P(-.1, 12.8), P(-.1, 1.96), ...Array.from({ length: 6 }, (_, i) => on(2.3, 5, 5, -142.6 + 9.5 * i))];

const WINGS = {
  // the long block: shops set back under six storeys, the west half a metre lower, a tower at the other end
  659: { first: [581.6, 1014.5], floors: 7, wall: 'teotonioPale', eaves: 53.2, ridge: 54.9, plan: () => LONG,
    parts: v => { const m = P(9.8, 0), R = [3.82, 2.83, 2.82, 2.83, 2.85], n = i => 15 + i;
      const ground = [P(2.6, .6), P(9.4, .6), P(9.4, 1.2), P(14, 1.2), P(14, .6), P(15.6, .6), P(15.6, 0), v[1], v[2], v[n(0)], v[n(1)], v[n(2)], v[n(3)], v[n(4)], v[n(5)], v[n(6)], P(-.1, 3.9), P(2.6, 3.9)];
      const tower = [v[2], ...v.slice(3, 15), v[15]], tiles = hips(...tower.slice(0, -1).map((_, i) => [i, 53.3, .11]));
      return [hung([...v.slice(23), v[0], m, v[20], v[21], v[22]], [23, 24, 25, 26, 27, 28, 0, -1, 20, 21, 22], 35.75, [...R, 1.6], 53.9, saddle(P(0, 7.5), A, 53.9, .187)),
        hung([m, v[1], v[2], v[15], v[16], v[17], v[18], v[19], v[20]], [0, 1, -1, 15, 16, 17, 18, 19, -1], 35.75, [...R, 2.3], 54.9, saddle(P(0, 7.5), A, 54.9, .227)),
        crest(tower, [...tower.keys()].map(i => i < tower.length - 1 ? i + 2 : -1), 32.8, [3.7, 2.85, 2.8, 2.8, 2.9, 2.95, 2.5], 53.9, sunk(P(0, 0), A, [24.6, 26.6, 8.4, 10.6], 51, tiles)),
        // last: a wall it shares with the storeys above is counted by them
        part(ground, [-1, -1, -1, -1, -1, -1, 0, 1, -1, -1, -1, -1, -1, -1, -1, 21, -1, -1], 32.1, [3.65], 35.75, level(35.75), 'gravel')]; } },
  // white flats: three storeys with loggias to the west, four to the east with a slot in the wall, a lower strip between them
  2091: { first: [552.4, 1028.8], floors: 4, wall: 'white', eaves: 45.6, ridge: 45.6,
    plan: v => { const q = (u, d) => behind(v[3], v[4], u, d); return [...v.slice(0, 4), q(4.4, 0), q(4.4, 1.2), q(6.5, 1.2), q(6.5, 0), ...v.slice(4)]; },
    parts: v => { const s = (u, d) => behind(v[2], v[3], u, d), I = [-.481, -.877], m = s(3.7, 0), k = s(3.7, 2.6), j = s(-.35, 2.6), c = behind(v[15], v[0], 2.6), n = behind(v[13], v[14], 3.4), b = behind(v[14], v[15], 8.3);
      return [part([b, behind(v[0], v[1], 0, 1.5), behind(v[0], v[1], 4, 1.5), behind(v[1], v[2], 4.35, 1.5), v[13], v[14]], [-1, -1, -1, -1, 13, 14], 31.9, [3.45], 35.35, level(35.35), 'gravel'),
        hung([c, v[0], v[1], v[2], v[13], n], [15, 0, 1, -1, 13, -1], 35.35, [3.35, 3], 41.7, level(41.7), 'gravel'),
        // the south wall turns inwards at its middle: each half of the roof follows its own piece of it
        { ...crest([v[0], v[1], v[2], v[13], v[14], v[15]], [-1, -1, -1, -1, -1, -1], 41.7, [.95], 43.6, [0, 5].map(i => hips(...[i, 1, 3, 4].map(k => [k, 42.65, .2])))), hung: 41.7 },
        part([v[2], m, k, j], [2, -1, -1, -1], 32.4, [3.05, 3.2, 3.75], 42.4, level(42.4), 'gravel'),
        part([m, ...v.slice(3, 14), j, k], [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, -1, -1, -1], 32.4, [3.05, 3.2, 3.1, 3.85], 45.6, off(v[2], [0, 0, 45.6], [-.55 * I[0], -.55 * I[1], 45.6 + .55 * 9]))]; } },
  // a wing behind Rua do Brasil: tiles almost level, a terrace a storey lower at the end
  5256: { first: [521.4, 1020.9], floors: 3, wall: 'white', eaves: 45.5, ridge: 45.75,
    parts: v => { const a = behind(v[0], v[1], .2, 2.3), t = [v[4][0] + (v[0][0] - v[4][0]) * .73, v[4][1] + (v[0][1] - v[4][1]) * .73], e = behind(v[1], v[2], 2.3);
      return [part([v[0], v[1], e, t], [0, 1, -1, 4], 35.9, [3.4, 3.3], 42.6, level(42.6), 'terracotta'), part([t, e, v[2], v[3], v[4]], [-1, 1, 2, 3, 4], 35.9, [3.4, 3.3, 2.9], 45.75, off(a, [-.012, -.022, 45.45]))]; } },
  // sheds along the old wall of the street: each falls away from it
  6115: { first: [598, 1016.8], floors: 1, wall: 'limeSand', eaves: 34.8, ridge: 35.7, parts: whole(31.8, [3], 35.7, hips([0, 35.7, -.175]), 'lead') },
  6243: { first: [608.1, 1012.7], floors: 1, wall: 'limeSand', eaves: 34.8, ridge: 35.65, parts: whole(31.9, [2.9], 35.65, hips([0, 35.65, -.145])) },
  7552: { first: [614, 1010.4], floors: 1, wall: 'limeAsh', eaves: 35, ridge: 36.5, parts: whole(32.1, [2.9], 36.5, hips([0, 36.5, -.26]), 'tileOld') },
  4770: { first: [578.4, 1025], floors: 1, wall: 'limeSand', eaves: 34, ridge: 35.2, parts: whole(31.3, [2.7], 35.2, hips([0, 35.2, -.27])) },
  // sheds of the gardens, seen from the air only
  3022: { first: [587.5, 1027.3], floors: 1, wall: 'limeCream', eaves: 34.1, ridge: 34.45, parts: whole(31, [3.1], 34.45, hips([0, 34.1, .06], [2, 34.1, .06]), 'limeGrey') },
  5471: { first: [599.9, 1034.6], floors: 1, wall: 'limeCream', eaves: 33, ridge: 34, parts: whole(30.4, [2.6], 34, hips([0, 34, -.23])) },
  6701: { first: [587.5, 1040], floors: 1, wall: 'limeCream', eaves: 32.5, ridge: 33.8, parts: whole(30, [2.5], 33.8, hips([0, 33.8, -.3]), 'limeGrey') },
  6760: { first: [540.6, 1040.5], floors: 1, wall: 'limeSand', eaves: 34.4, ridge: 35.5, parts: whole(32, [2.4], 35.5, hips([0, 35.5, -.18])) },
  7944: { first: [537.8, 1012.2], floors: 1, wall: 'limeCream', eaves: 38, ridge: 38, parts: whole(35.3, [2.7], 38, level(38), 'limeGrey') },
};
// the yard beside the white flats: no roof, a paved floor inside low walls
const FLATS = { 6969: [[547.9, 1016.8], 33.75, 'limeGrey'] };

export const bras689 = plots => plant(plots, { FLATS, WINGS });
