// Rua Aires de Campos and the south side of Rua Sousa Refoios, 2026 only (ticket 668): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/campos668Fronts.ts, off Street View of June and September 2026. Dossier: dossiers/today/rua-sousa-refoios/668
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** Slopes given at a point `o` of the map. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
/** A roof made of several, the highest of them over each place. */
const crest = (ring, edges, base, storeys, ridge, roofs, finish) => { let n = 0; const groups = roofs.map(f => f(ring).map(() => n++)); return { ...part(ring, edges, base, storeys, ridge, r => roofs.flatMap(f => f(r)), finish), groups }; };
/** Two slopes that fall `s` in a metre from a ridge through `o` along `d`, and the ends: each falls outwards from a point of the ridge. */
const saddle = (o, [dx, dz], h, [s, t = s], ...ends) => off(o, [-dz * s, dx * s, h], [dz * t, -dx * t, h], ...ends.map(([u, k]) => [-dx * k, -dz * k, h + u * k]));
const INNER = [-1, -1, -1, -1];
const upon = (ring, base, high, finish) => ({ ...part(ring, INNER, base, [high - base], high, level(high), finish), hung: base });

// the axes of each house: along the street to the south, and away from it
const S29 = [.311, .95], E29 = [.95, -.311], S20 = [.33, .944], E20 = [.944, -.33], A19 = [.72, -.694], B19 = [.694, .72];
const WINGS = {
  // the villa of the garden: a hipped roof behind curved gables, and a wing one storey higher to the west
  2903: { first: [766.3, 439.4], floors: 3, wall: 'limeButter', eaves: 124.5, ridge: 126.3,
    parts: v => { const k = [755.5, 442.9], n = [750.8, 438];
      return [crest([v[0], v[1], v[2], v[3], v[4], v[5], k], [0, 1, 2, 3, 4, -1, 9], 112.6, [4.9, 4.1], 125.05, [
        off([758.8, 436.5], [-.52, .17, 125.05], [.476, -.155, 125.05], [-.192, -.59, 126.84], [.192, .59, 126.79]),
        saddle([765.4, 436.5], [-E29[0], -E29[1]], 123.4, [.75], [6.5, 1]), saddle([763, 432.5], [-E29[0], -E29[1]], 123.4, [.75], [5, 1]),
        saddle([760.3, 441.3], [-S29[0], -S29[1]], 124.7, [.8], [2, 1]), level(121.62)]),
      crest([v[5], v[6], v[7], v[8], v[9], k], [5, 6, 7, 8, 9, -1], 112.6, [4.9, 4.1, 2.9], 126.3, [
        saddle([751.5, 436], S29, 125.9, [.62], [.2, .75], [-.2, -.75]), off([751.9, 440.7], [.6, -.196, 126.3], [-.6, .196, 126.3], [.18, .55, 126.3], [-.18, -.55, 126.3]), level(124.52)])]; } },
  // offices in stone slabs: three rows of glass under a flat roof, the stair hall lower at the door
  1825: { first: [776.8, 470.4], floors: 3, wall: 'limeCream', eaves: 124.25, ridge: 125.5,
    parts: v => [part(v, [0, 1, 2, 3], 112, [4.4, 4.2, 3.65], 124.25, level(124.25), 'lead'), upon([[766.8, 465.2], [769.1, 472], [773.9, 470.4], [771.6, 463.6]], 124.25, 125.72, 'limeAsh')] },
  // white villa over its garden: a tower in the middle of the front, gables to every side
  2029: { first: [795, 454.5], floors: 4, wall: 'white', eaves: 128, ridge: 129.4,
    plan: v => [v[0], v[1], [795.7, 457.3], [797.35, 462.05], ...v.slice(6)],
    parts: v => { const i = [802, 460.45], j = [800.35, 455.7], [E, T] = [E20, S20];
      return [crest([v[0], v[1], j, i, v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10]], [0, -1, -1, -1, 3, 4, 5, 6, 7, 8, 9, 10], 115, [2.4, 3.05, 3.6], 128.7, [
          r => [...saddle([806, 456.7], E, 128.7, [.8, 1])(r), ...off(v[0], [E[0] * .55, E[1] * .55, 124.1])(r)], saddle([806.5, 453], T, 128.4, [1.15], [-.3, -1.2]),
          saddle([803.5, 462], T, 127.2, [1.1], [-5, -1]), saddle([809.3, 460], T, 128.2, [1.3], [.6, 1], [-3, -1]), level(124.07)]),
        part([v[2], v[3], i, j], [2, -1, -1, -1], 115, [2.4, 3.05, 4.15, 3.4], 129.4, off([798, 459.2], [E[0] * .7, E[1] * .7, 129.3], [-E[0] * .25, -E[1] * .25, 129.3], [T[0] * .5, T[1] * .5, 129.3], [-T[0] * .5, -T[1] * .5, 129.3]))]; } },
  // the long house on two streets: a flat roof over the west wing, tiles from its edge round to the east gable
  327: { first: [785.5, 424.8], floors: 4, wall: 'green', eaves: 128.7, ridge: 131.5,
    parts: v => { const s = [796.4, 449.97], b = [794.9, 445.5], c = [798.5, 444.3], n = [792.2, 422.92];
      return [part([v[0], v[1], s, b, c, n], [0, 1, -1, -1, -1, 11], 113, [5.5, 4.3, 3.2, 2.7], 128.7, level(128.7), 'gravel'),
        part([s, v[2], v[3], c, b], [1, 2, -1, -1, -1], 113, [5.5, 4.3, 3.2, 5], 131, level(131), 'gravel'),
        crest([n, c, v[3], v[4], v[7], v[8], v[9], v[10], v[11]], [-1, -1, 3, -1, 7, 8, 9, 10, 11], 115, [6, 4, 3.5], 131.5, [off([795.5, 434], [-.575, .174, 131.1]), saddle([806, 434.6], [.957, -.291], 131.5, [.5]), level(128.52)]),
        crest([v[4], v[5], v[6], v[7]], [4, 5, 6, -1], 115, [6, 4, 3.5], 131.5, [saddle([814, 437.1], [.943, .333], 131.5, [.58, .49]), level(128.52)])]; } },
  // a garage and a blank wall to the street, flat roofs behind
  2995: { first: [837, 435.3], floors: 2, wall: 'white', eaves: 124.2, ridge: 124.2, parts: whole(117.6, [3, 3.6], 124.2, level(124.2), 'gravel') },
  // the villa on the avenue: loggias, a curved gable, one storey in the north-west corner and a porch in the east one
  2019: { first: [866.2, 451.7], floors: 3, wall: 'limeButter', eaves: 128.3, ridge: 131.3,
    parts: v => { const a = [874.6, 443.6], b = [874.9, 438.7], c = [872.4, 441.1];
      return [crest([v[0], a, c, b, v[2], v[3], v[6], v[7]], [0, -1, -1, 1, 2, -1, 6, 7], 118.6, [4, 3.4, 2.3], 131.3, [
          hipsAt([v[0], A19, B19], [0, 12, 128.95, .44], [0, 11.4, 128.35, 128.95, .46]), hipsAt([v[0], A19, B19], [6, 15.4, 129, .4], [3.3, 11.5, 129, 129, .4]),
          saddle([872.5, 445.7], [-B19[0], -B19[1]], 130.4, [.42], [5, 1]), level(128.32)]),
        part([v[3], v[4], v[5], v[6]], [3, 4, 5, -1], 118.6, [3.8, 3.1], 126.5, hips([1, 125.5, .4], [0, 125.5, .4], [2, 125.5, .4])), part([a, v[1], b, c], [0, 1, -1, -1], 118.6, [4.9], 124.3, hips([0, 123.5, .22], [1, 123.5, .22]))]; } },
  // sheds of the yards, seen from the air only
  3595: { first: [754, 482.3], floors: 1, wall: 'limeCream', eaves: 115.8, ridge: 116.8, parts: whole(111.6, [4.2], 116.8, off([759.9, 501.4], [-.1, .03, 116.35]), 'gravel') },
  6158: { first: [811.9, 451.3], floors: 1, wall: 'limeCream', eaves: 120.3, ridge: 121, parts: whole(117, [3.25], 121, fitted([.043, .131, 120.68])) },
  8284: { first: [752.2, 467.2], floors: 1, wall: 'limeCream', eaves: 116.4, ridge: 116.4, parts: whole(111.4, [5], 116.4, level(116.4), 'gravel') },
};
/** Four slopes over a rectangle given along two axes from a corner: from, to, eaves, rise; the second axis runs inwards. */
function hipsAt([o, a, b], [u0, u1, y, k], [t0, t1, front, back, m]) { const pa = (u, s, h) => [a[0] * s, a[1] * s, h - u * s], pb = (t, s, h) => [-b[0] * s, -b[1] * s, h - t * s]; return off(o, pa(u0, k, y), pa(u1, -k, y), pb(t0, m, front), pb(t1, -m, back)); }

export const campos668 = plots => plant(plots, { FLATS: {}, WINGS });
