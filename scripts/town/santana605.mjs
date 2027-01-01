// Rua Augusto Filipe Simões and Largo de Santana, 2026 only (ticket 605): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/santana605Fronts.ts, off Street View of September 2026. Dossier: dossiers/today/rua-filipe-simoes/605
const PLAIN = { frame: 'white', pane: 'casement', bare: true, ground: 'w', plinthHeight: .3 };
const cent = v => Math.round(v * 1000) / 1000;
/** A plane `h` high over (u, d) of the wall p-q that climbs `s` a metre back from it, for a roof that starts at `o`. */
const rise = (o, p, q, h, d, s) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, a = s * uz, b = -s * ux, x = p[0] + uz * d, z = p[1] - ux * d; return [cent(a), cent(b), cent(h + a * (o[0] - x) + b * (o[1] - z))]; };
export const part = (ring, edges, base, storeys, ridge, planes, finish) => ({ ring, edges, base, storeys, eaves: cent(base + storeys.reduce((s, v) => s + v, 0)), ridge, planes: planes(ring), ...(finish && { finish }) });
export const level = h => () => [[0, 0, h]];
/** Slopes from the named walls of a part, or from a line through two points, the lowest of them is the roof. */
export const hips = (...walls) => r => walls.map(w => typeof w === 'number' ? [0, 0, w] : Array.isArray(w[0]) ? rise(r[0], ...w.slice(0, 3), 0, w[3]) : rise(r[0], r[w[0]], r[(w[0] + 1) % r.length], w[1], w[3] ?? 0, w[2]));

/** One body over the whole plan under slopes read off the laser: a house with a front of its own gets none at the bake. */
export const whole = (base, storeys, ridge, planes, finish) => r => [part(r, r.map((_, i) => i), base, storeys, ridge, planes, finish)];
/** Slopes as scripts/town/lidar.mjs fitted them, off the first corner of the plan. */
export const fitted = (...planes) => () => planes;

/** One storey under a flat top. */
const FLATS = { 5079: [[720.2, 324.5], 105.5, 'white'], 6994: [[701.1, 341.8], 106.05, 'limeGrey'], 4713: [[709.3, 351.4], 108.75, 'limeButter'] };
const WINGS = {
  // the grey house and its low wing to the yard
  3454: { first: [703.4, 328.1], floors: 3, wall: 'lead', eaves: 109.5, ridge: 110.4, parts: v => [part(v.slice(0, 6), [0, 1, 2, 3, 4, -1], 100.7, [2.95, 2.95, 2.9], 110.4, hips([2, 109.5, .3], [4, 109.4, .3], [1, 109.5, .3])),
    part([v[5], v[6], v[7], v[0]], [5, 6, 7, -1], 100.7, [2.95, 2.95, 2.9], 109.8, hips([1, 109.5, .12]))] },
  2621: { first: [687.5, 328.7], floors: 3, wall: 'limeIce', eaves: 111.7, ridge: 114.7, parts: whole(100.67, [3.5, 3.55, 3.95], 114.7, hips([0, 111.75, .35], [2, 111.67, .34])) },
  6165: { first: [681.7, 334.8], floors: 3, wall: 'white', eaves: 111.74, ridge: 113.65, parts: whole(100.84, [2.93, 2.88, 5.09], 113.65, fitted([-.3096, -.3142, 115.32], [.3219, .3183, 111.92])) },
  4727: { first: [676.4, 339], floors: 3, wall: 'white', eaves: 110.72, ridge: 113.21, parts: whole(100.89, [3.52, 3.21, 3.1], 113.21, fitted([-.2333, -.229, 115.34], [.2543, .2659, 110.72])) },
  // a wall with a wicket under a pergola; behind it the laser sees only the ground of a passage, level with the terrace beside it
  7595: { first: [716.6, 335.4], floors: 1, wall: 'white', eaves: 105.1, ridge: 106.15, parts: v => { const k = .4 / Math.hypot(v[3][0] - v[0][0], v[3][1] - v[0][1]), a = [v[0][0] + (v[3][0] - v[0][0]) * k, v[0][1] + (v[3][1] - v[0][1]) * k], b = [v[1][0] + (v[2][0] - v[1][0]) * k, v[1][1] + (v[2][1] - v[1][1]) * k];
    return [part([v[0], v[1], b, a], [0, 1, -1, 3], 102.2, [3.95], 106.15, level(106.15), 'white'), part([a, b, v[2], v[3]], [-1, 1, 2, 3], 102.2, [2.9], 105.1, level(105.1), 'gravel')]; } },
  // two garages with terraces before a house of four storeys
  2346: { first: [713.9, 340], floors: 4, wall: 'white', eaves: 114.9, ridge: 118, parts: v => { const a = [716.9, 340.95], b = [715.8, 344.7], c = [715.1, 346.6], d = [713.9, 350], low = [3.5];
    return [part([v[0], v[1], b, a], [0, 1, -1, 7], 102.6, low, 106.1, level(106.1), 'gravel'), part([v[4], v[5], d, c], [4, 5, -1, 3], 102.6, low, 106.1, level(106.1), 'gravel'),
      part([a, b, v[2], v[3], c, d, v[6], v[7]], [-1, 1, 2, 3, -1, 5, 6, 7], 102.6, [3.3, 2.75, 2.85, 3.4], 118, hips([5, 116, .6], [7, 115.7, .33], [0, 114.9, .5], 118))]; } },
  // the villa with its tower
  1242: { first: [712.5, 357.8], floors: 3, wall: 'limeButter', eaves: 117.7, ridge: 124.5, parts: v => { const c = [716.3, 366.7], m = [726.3, 375.4];
    return [part([v[0], v[1], v[2], c, v[11], v[12]], [0, 1, -1, -1, 11, 12], 108.8, [4.5, 4.2, 4], 124.5, hips([0, 121.6, 1.2], [5, 121.6, 1.2], [2, 121.6, 1.2], [3, 121.6, 1.2], 124.4)),
      part([v[2], v[3], v[4], v[5], v[6], m, v[10], v[11], c], [2, 3, 4, 5, 6, -1, 10, -1, -1], 108.8, [4.5, 4.4], 120, hips([0, 117.7, .38], [2, 117.6, .36], 120)),
      part([m, v[7], v[8], v[9], v[10]], [6, 7, 8, 9, -1], 108.8, [4.5, 4.4], 119.9, hips([1, 117.7, .3], [0, 117.7, .5], 119.9))]; } },
  // arches and a terrace in the wedge between the street and the house behind
  4442: { first: [692, 364.6], floors: 3, wall: 'limeCream', eaves: 115.2, ridge: 117.6, parts: v => { const a = [690, 362.7];
    return [part([v[0], v[1], a], [0, -1, 3], 104.97, [3.03], 108, level(108), 'gravel'), part([a, v[1], v[2], v[3]], [-1, 1, 2, 3], 104.97, [3.03, 3.1, 4.1], 117.6, hips([0, 115.2, .46], [2, 115.5, .38]))]; } },
};

export const santana605 = plots => plant(plots, { FLATS, WINGS });

/** Gives surveyed plots their volumes: flat tops, and houses cut into parts. */
export function plant(plots, { FLATS, WINGS }) {
  // the survey begins each plan anywhere: it is turned to begin with the left corner of the front
  const from = (no, [x, z]) => plots[no].ring.findIndex(p => Math.hypot(p[0] - x, p[1] - z) < .8), turned = (no, first) => { const { ring } = plots[no], i = from(no, first); return [...ring.slice(i), ...ring.slice(0, i)].map(p => [...p]); };
  const same = (no, first) => { const o = plots[no]; return o && !o.front && !o.seen && !o.cleared && from(no, first) >= 0; };
  if (!Object.entries(FLATS).every(([no, [first]]) => same(no, first)) || !Object.entries(WINGS).every(([no, w]) => same(no, w.first))) return;
  const set = (no, ring, floors, front) => { plots[no] = { ...plots[no], ring, edge: 0, floors, sure: true, seen: { up: floors }, front: { from: 2026, ...PLAIN, ...front } }; };
  for (const [no, [first, top, wall]] of Object.entries(FLATS)) { const ring = turned(no, first);
    set(no, ring, 1, { wall, plinth: wall, roof: 'eaves', storeyWeights: [1], profile: { eaves: top, ridge: top, fullDepth: true, measured: { outline: ring, roof: { finish: 'gravel', slopes: [[0, 0, top]], groups: [[0]] } } } }); }
  for (const [no, w] of Object.entries(WINGS)) { const given = turned(no, w.first), ring = w.plan?.(given) ?? given; set(no, ring, w.floors, { wall: w.wall, plinth: w.wall, roof: 'eaves', storeyWeights: Array(w.floors).fill(1), profile: { eaves: w.eaves, ridge: w.ridge, fullDepth: true, parts: w.parts(ring) } }); }
}
