// Rua Dom Manuel de Bastos Pina and Vila Branca, 2026 only (ticket 600): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/pina600Fronts.ts, off Street View of September 2026. Dossier: dossiers/today/rua-bastos-pina/600
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** A garage set into the slope under the garden wall. */
const FLATS = { 7661: [[367.3, -312.6], 95.55, 'limeButter'] };
/** A point `d` metres along the way from `p` to `q`; the corner `c` of a plan moved `d` metres in from the front p-q. */
const on = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
const into = (c, p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [c[0] + (q[1] - p[1]) * d / l, c[1] - (q[0] - p[0]) * d / l]; };
/** The two slopes of a gable whose ridge runs in from the wall p-q at `a`. */
const cross = (p, q, a, h, s) => { const c = on(p, q, a), b = into(c, p, q, 1); return [[c, b, h, -s], [b, c, h, -s]]; };
const all = v => v.map((_, i) => i);
const WINGS = {
  // three houses of flats that climb the street in steps, one roof line each
  2317: { first: [360, -326.7], floors: 4, wall: 'white', eaves: 108.3, ridge: 111.8, parts: whole(95.4, [1.7, 4.8, 3.5, 2.9], 111.8, () => [[-.189, -.527, 108.46], [.165, .494, 114.76]]) },
  3222: { first: [375, -332.2], floors: 4, wall: 'white', eaves: 110.1, ridge: 113, parts: whole(97.3, [1.6, 4.4, 3.7, 3.1], 113, () => [[-.182, -.451, 110.29], [.162, .467, 115.74]]) },
  1621: { first: [384.1, -335.4], floors: 4, wall: 'white', eaves: 111.4, ridge: 114.4, parts: whole(99.9, [1.3, 3.7, 3.3, 3.1], 114.4, () => [[-.144, -.444, 111.56], [.174, .489, 117.43]]) },
  // the new white house: a rounded gable over a hipped roof
  4157: { first: [395.5, -339.1], floors: 2, wall: 'white', eaves: 111.2, ridge: 113.2,
    parts: v => [{ ...part(v, all(v), 102, [4.75, 4.45], 113.2, hips([3, 110.9, .62], [0, 111.2, .5], [2, 111.1, .42], [1, 111.6, .3], 113.1, ...cross(v[0], v[1], 4.7, 113.2, .5))), groups: [[0, 1, 2, 3, 4], [2, 5, 6]] }] },
  // the yard between two houses, shut off by a wall with a gate
  5569: { first: [406.9, -345], floors: 1, wall: 'white', eaves: 104, ridge: 104, parts: whole(102.3, [1.7], 104, level(104), 'gravel') },
  // an old front kept before new flats: tiles over it, gravel over the rest, galleries over a stone wall to the street
  621: { first: [416.1, -348.6], floors: 4, wall: 'white', eaves: 117.6, ridge: 119.9,
    parts: v => { const a = on(v[0], v[1], 12.5), e = on(v[0], v[1], 14.9), b = into(a, v[0], v[1], 12.4), c = [419, -366], d = on(v[9], b, 2.8), a1 = into(a, v[0], v[1], 1.5), e1 = into(e, v[0], v[1], 1.5), f = on(v[1], v[2], 1.5), low = [5.75, 2.9, 2.75], m = [418.3, -359.7], b1 = [423.8, -361.8];
      return [part([v[0], a, a1, b1, m, v[9], v[10]], [0, -1, -1, -1, -1, 9, 10], 103.2, [3.75, 3.25, 3.45, 3.95], 119.9, hips([0, 117.6, .42], [1, 117.9, .5], [3, 118.4, .4], [6, 117.8, .5], 119.9)),
        part([m, b1, b, d, v[9]], [-1, -1, -1, -1, -1], 103.2, [3.75, 3.25, 3.45, 3.95], 117.7, level(117.7), 'gravel'),
        part([a1, e1, f, ...v.slice(2, 8), c, d, b], [-1, -1, 1, 2, 3, 4, 5, 6, 7, -1, -1, -1], 103.5, [...low, 3.3], 118.2, level(118.2), 'gravel'),
        part([d, c, v[8], v[9]], [-1, 7, 8, -1], 103.5, [...low, .9], 115.8, level(115.8), 'gravel'), part([e, v[1], f, e1], [-1, -1, -1, -1], 103.5, [5.75], 109.25, level(109.25), 'gravel')]; } },
  // flats in steps along the bend; the corners are cut off below the first floor
  795: { first: [474, -353.7], floors: 3, wall: 'white', eaves: 122.6, ridge: 125.4,
    parts: v => { const cut = (i, d) => [on(v[i], v[i - 1], d), on(v[i], v[i + 1], d)], ground = [v[0], v[1], v[2], ...cut(3, 1.2), v[4], ...cut(5, 1.5), v[6], ...cut(7, 1.6), v[8], ...cut(9, 1.7), ...v.slice(10)];
      return [{ ...part(v, all(v), 113.95, [3.25, 2.6, 2.7], 125.4, () => [[-.084, .282, 122.6], [.083, .324, 124.32], [.113, -.245, 128.32], [0, 0, 125.4]]), hung: 113.85 }, part(ground, ground.map(() => -1), 106.8, [7.15], 113.95, level(113.95), 'white'),
        // rooms under sheet metal on the roof, behind the terrace of its west end
        part([[447.3, -343.65], [454, -341.65], [455.4, -346.4], [448.7, -348.9]], [-1, -1, -1, -1], 122, [3.3], 125.6, hips([0, 125.5, .05], [2, 125.3, .05]), 'limeRosa')]; } },
  // the round corner of green mosaic
  2686: { first: [463, -370.1], floors: 4, wall: 'limeGreen', eaves: 124, ridge: 125.9, parts: whole(110.9, [4.2, 3.05, 3.05, 2.8], 125.9, r => [...hips([0, 124, .28], [1, 124, .28], [2, 124, .28])(r), [.221, .179, 126.15]]) },
  // a villa above its terrace, two ridges that cross
  5476: { first: [445.3, -376.9], floors: 2, wall: 'limeButter', eaves: 124.6, ridge: 127.7, parts: v => [{ ...whole(118.6, [3.05, 2.95], 127.7, hips([0, 125.5, .58], [2, 124.9, .6], [1, 124.5, .78], [3, 124.5, .78]))(v)[0], groups: [[0, 1], [2, 3]] }] },
  // houses and sheds behind, seen by the laser only
  5848: { first: [447.5, -385.6], floors: 2, wall: 'white', eaves: 124, ridge: 125.7, parts: whole(118.7, [2.6, 2.6], 125.7, hips([0, 124.4, .4], [1, 123.9, .42], [2, 123.8, .41], [3, 124.2, .42])) },
  7049: { first: [449.8, -396.1], floors: 2, wall: 'white', eaves: 124.2, ridge: 124.9, parts: whole(119.2, [2.5, 2.5], 124.9, () => [[-.043, .145, 124.85]], 'gravel') },
  5832: { first: [417, -379.6], floors: 2, wall: 'white', eaves: 118.8, ridge: 120.2, parts: whole(112.8, [3, 3], 120.2, () => [[-.094, .399, 121.34], [.118, -.383, 118.98]]) },
  5975: { first: [425.2, -378.3], floors: 2, wall: 'white', eaves: 119.95, ridge: 119.95, parts: whole(112.6, [3.5, 3.8], 119.95, level(119.95), 'gravel') },
  6844: { first: [413.8, -375.1], floors: 2, wall: 'white', eaves: 115.5, ridge: 116.1, parts: whole(109.6, [2.9, 3], 116.1, () => [[-.042, .2, 116.07]]) },
  4920: { first: [403.3, -373.3], floors: 2, wall: 'white', eaves: 115.5, ridge: 116.9, parts: v => { const p = on(v[5], v[0], 4.5), q = on(v[1], v[2], 3.3);
    return [part([v[0], v[1], q, p], [0, 1, -1, 5], 108.4, [3.7], 113.7, fitted([.095, -.335, 112.15])), part([p, q, ...v.slice(2)], [-1, 1, 2, 3, 4, 5], 108.4, [3.7, 3.3], 116.9, fitted([-.102, .316, 117.06]))]; } },
  777: { first: [373.2, -373.7], floors: 1, wall: 'limeAsh', eaves: 104.2, ridge: 104.8, parts: whole(101.2, [2.8], 104.8, () => [[-.016, -.045, 104.75], [.035, .017, 104.2]], 'limeSmoke') },
  7341: { first: [493.1, -436.2], floors: 1, wall: 'limeSmoke', eaves: 120.9, ridge: 122, parts: whole(118.2, [2.7], 122, hips(...[0, 1, 2, 3].map(i => [i, 120.9, .34]))) },
};

export const pina600 = plots => plant(plots, { FLATS, WINGS });
