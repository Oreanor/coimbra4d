// Rua de Dom João, 2026 only (ticket 692): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/joao692Fronts.ts, off Street View of June and September 2026 and June 2021. Dossier: dossiers/today/rua-de-dom-joao/692
import { hips, level, part, plant, whole } from './santana605.mjs';

/** Slopes given at a point `o` of the map. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
/** Two slopes that fall `s` in a metre from a ridge through `o` along `d`, or `s2` on its other side. */
const saddle = (o, [dx, dz], h, s, s2 = s) => off(o, [-dz * s, dx * s, h], [dz * s2, -dx * s2, h]);
/** A roof made of several, the highest of them over each place. */
const crest = (ring, edges, base, storeys, ridge, roofs, finish) => { let n = 0; const groups = roofs.map(f => f(ring).map(() => n++)); return { ...part(ring, edges, base, storeys, ridge, r => roofs.flatMap(f => f(r)), finish), groups }; };
const hung = (...a) => ({ ...part(...a), hung: a[2] });
/** A point `u` along the wall p-q and `d` metres behind it. */
const behind = (p, q, u, d = 0) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l; return [p[0] + x * u + z * d, p[1] + z * u - x * d]; };

// the works by the old railway: metres along its north side from the west, and metres into it
const F = (u, v) => [467.1 + .969 * u + .247 * v, 1219.7 - .247 * u + .969 * v], ALONG = [.969, -.247];
const hall = (h, s = .345) => saddle(F(0, 11.5), ALONG, h, s);
const TALL = [.697, .717];

const WINGS = {
  // (a lower volume that begins 6 cm along a wall is told from the one over it by its length: each takes its own storeys)
  // nine storeys: the lowest two stand back behind columns on the side of Rua Filipe Terzi
  1426: { first: [629, 1004], floors: 9, wall: 'limeButter', eaves: 61.1, ridge: 62.2, plan: () => [[629, 1004], [643.2, 1018.6], [651.4, 1010.4], [637.2, 995.8]],
    parts: v => { const a = behind(v[1], v[2], Math.hypot(v[2][0] - v[1][0], v[2][1] - v[1][1]) - 1.2), b = behind(v[3], v[0], 1.2);
      return [hung(v, [0, 1, 2, 3], 38.7, [2.85, 2.85, 2.85, 2.85, 2.85, 2.85, 5.3], 62.2, saddle(behind(v[0], v[1], 0, 5.8), TALL, 62.2, .18)), part([behind(v[0], v[1], .06), v[1], a, b], [0, 1, -1, 3], 32.5, [3.45, 2.75], 38.7, level(38.7), 'gravel')]; } },
  1280: { first: [640.9, 1020.4], floors: 8, wall: 'white', eaves: 58.75, ridge: 59.9, plan: () => [[640.9, 1020.4], [655, 1035], [664.2, 1025.9], [650, 1011.8]],
    parts: v => { const a = behind(v[1], v[2], Math.hypot(v[2][0] - v[1][0], v[2][1] - v[1][1]) - 1.2), b = behind(v[3], v[0], 1.2);
      return [hung(v, [0, 1, 2, 3], 36.1, [2.87, 2.87, 2.87, 2.87, 2.87, 2.87, 5.43], 59.9, saddle(behind(v[0], v[1], 0, 7), TALL, 59.9, .165)), part([behind(v[0], v[1], .06), v[1], a, b], [0, 1, -1, 3], 31.8, [4.3], 36.1, level(36.1), 'gravel')]; } },
  // white, two storeys and a loft; the south wall stands 1.6 m back under a glazed veranda
  2819: { first: [620.8, 1024.1], floors: 3, wall: 'limeOld', eaves: 39.85, ridge: 42.1,
    parts: v => { const s = (u, d) => behind(v[5], v[0], u, d), l = Math.hypot(v[0][0] - v[5][0], v[0][1] - v[5][1]), m0 = behind(v[0], v[1], 1.65), m1 = behind(v[2], v[3], 6);
      return [part([m0, v[1], v[2], m1], [0, 1, 2, -1], 31.6, [4.1, 3, 1.15], 42.1, hips([0, 39.85, .5], [1, 39.85, .5], [2, 39.85, .5], [3, 39.85, .55], 42.1)),
        hung([s(3.4, 2.6), s(3.4, 0), s(l - .3, 0), s(l - .3, 1.62)], [-1, 5, -1, -1], 35.3, [3.8], 40, hips([1, 39.1, .5]))]; } },
  // yellow, two storeys, windows in stone, a hipped roof
  2267: { first: [619, 1045.5], floors: 2, wall: 'limeButter', eaves: 38.95, ridge: 41.2, parts: whole(30, [4.9, 4.05], 41.2, hips([0, 38.95, .37], [1, 38.9, .34], [2, 39.85, .2], [3, 39.85, .2], [4, 38.9, .36], 41.2)) },
  // five storeys on the slope between the two streets
  3083: { first: [616.7, 1099.8], floors: 5, wall: 'brickPale', eaves: 41.4, ridge: 43.4, parts: whole(26.9, [3, 2.75, 2.75, 2.75, 3.25], 43.4, saddle([612.6, 1092.3], [.99, .137], 43.4, .29)) },
  // over the street itself, which goes through it (Street View of June 2021 and June 2026, a roof at 38.8-41.8 m in the laser of 2024); no ticket had it
  2671: { first: [616.7, 1099.8], floors: 4, wall: 'limeOld', eaves: 39.2, ridge: 41.8, plan: () => [[616.6, 1100.9], [627.5, 1102.45], [628.9, 1088], [618.53, 1086.6]],
    parts: v => { const s = u => behind(v[0], v[1], u), n = u => behind(v[2], v[3], u);
  return [hung(v, [0, 1, 2, 3], 30.2, [3.25, 2.9, 2.85], 41.8, saddle([622.8, 1094.3], [.99, .137], 41.8, .34)), part([s(4.1), v[1], v[2], n(6.95)], [0, 1, 2, -1], 26.9, [3.3], 30.2, level(30.2), 'gravel'), part([v[0], s(.45), n(10.1), v[3]], [0, -1, 2, 3], 26.9, [3.3], 30.2, level(30.2), 'gravel')]; } },
  // blind walls of grey plaster along the street, one slope of tiles
  3767: { first: [619.5, 1073.8], floors: 1, wall: 'mosaicTaupe', eaves: 32.2, ridge: 33.8, parts: whole(28.9, [3.2], 33.8, off([610, 1073.8], [0, -.17, 33.75])) },
  // the chapel: one nave, a gable at each end; two rows of openings, for a window stands over the south door
  5443: { first: [628.1, 1101.6], floors: 2, wall: 'white', eaves: 35.55, ridge: 36.45, parts: whole(27.5, [4.75, 3.3], 36.45, saddle([631.8, 1096.4], [-.164, .986], 36.45, .33)) },
  // a tall drum with a storey set back on top, a terrace, and a low wing of dark glass over a white foot
  1931: { first: [621.7, 976.6], floors: 4, wall: 'white', eaves: 48.8, ridge: 48.8,
    parts: v => { const w = [616.1, 960.4], x = [622.9, 967], i = p => [p[0] + (616.5 - p[0]) * .16, p[1] + (956 - p[1]) * .16];
      return [part([w, ...v.slice(2, 8)], [-1, 2, 3, 4, 5, 6, 7], 35.6, [3.4, 3.2, 3.9], 46.1, level(46.1), 'gravel'), hung([w, ...v.slice(2, 7).map(i), v[7]], [-1, -1, -1, -1, -1, -1, -1], 46.1, [2.7], 48.8, level(48.8), 'gravel'),
        part([w, v[8], x, v[1], v[2]], [7, -1, 0, 1, -1], 35.6, [1.95, 4.75], 42.3, level(42.3), 'gravel'), part([v[8], v[9], v[10], v[11], v[0], x], [8, 9, 10, 11, 0, -1], 35.6, [1.95, 3.8], 41.35, level(41.35), 'gravel')]; } },
  // one storey under flat tops: the hall with its glass front, a service wing, a shed with a blue door
  1378: { first: [609.9, 998.1], floors: 1, wall: 'limeSand', eaves: 38.15, ridge: 38.15, parts: whole(32.9, [5.25], 38.15, level(38.15), 'gravel') },
  5260: { first: [598.5, 980.7], floors: 1, wall: 'limeSand', eaves: 39.45, ridge: 39.45, parts: whole(35.8, [3.65], 39.45, level(39.45), 'gravel') },
  7231: { first: [615.4, 1014.5], floors: 1, wall: 'white', eaves: 36, ridge: 36, parts: whole(32.4, [3.6], 36, level(36), 'ribMoss') },
  // by the garden and behind the yellow house
  6501: { first: [614, 1045.1], floors: 2, wall: 'limeCream', eaves: 37, ridge: 37.8, parts: whole(30.4, [3.4, 3.2], 37.8, saddle([608.9, 1047], [0, 1], 37.8, .16), 'azulejoWhite') },
  6255: { first: [590.3, 1046.9], floors: 1, wall: 'limeCream', eaves: 32.6, ridge: 33.8, parts: whole(30.3, [2.3], 33.8, off([593, 1040.5], [-.08, -.2, 33.55])) },
  5811: { first: [642.3, 1059.6], floors: 1, wall: 'limeCream', eaves: 31.8, ridge: 32.55, parts: whole(29, [2.8], 32.55, saddle([646.3, 1058.4], [.67, -.74], 32.55, .2)) },
  // sheds beside Rua da Arregaça: rough plaster, red sheets, a lower half to the south
  2560: { first: [601.2, 1113.9], floors: 1, wall: 'rough', eaves: 30.5, ridge: 31.55, parts: v => { const c = [616.9, 1119.9];
    return [part([v[0], v[1], v[2], c, v[6], v[7]], [0, 1, -1, 5, 6, 7], 26, [4.5], 31.55, off([605, 1118], [.085, -.085, 30.7]), 'sheetRust'), part([v[2], v[3], v[4], v[5], c], [2, 3, 4, 5, -1], 25.8, [1.9], 28.95, off([614, 1124.5], [-.08, -.08, 28.9]), 'sheetRust')]; } },
  3797: { first: [621.7, 1109.8], floors: 1, wall: 'limeCream', eaves: 28.7, ridge: 29.9, parts: v => { const a = [625.5, 1109.8], b = [621.7, 1120.5], o = [623.6, 1115.1], d = [-.335, .942];
    return [crest([v[0], v[1], b, a], [0, 1, -1, 4], 26.1, [2.7], 29.9, [saddle(o, d, 29.85, .23), off(o, [-.19, -.07, 28.1])]), part([v[2], v[3], v[4], a, b], [2, 3, 4, -1, 1], 26.1, [2.3], 29.9, saddle(o, d, 29.85, .2), 'lead')]; } },
  5365: { first: [581.2, 1157.2], floors: 1, wall: 'limeCream', eaves: 26.8, ridge: 29.65, parts: whole(24.5, [2.2], 29.65, saddle([578.2, 1162.5], [-.316, -.949], 29.65, .44, .3)) },
  // the works: four halls in a row, the last with its roof fallen in
  59: { first: [579.8, 1214.2], floors: 3, wall: 'limeAsh', eaves: 33.8, ridge: 37.85, parts: v => { const s = u => F(u, 23.2 - .0063 * u), a = s(37.2), b = behind(v[5], v[6], 22.7), b2 = s(74.6), c = v[5];
    return [part([v[9], v[10], v[11], a], [9, 10, 11, -1], 24, [3.2, 2.9], 34.1, r => [...hall(34.1)(r), ...hips([1, 30.3, .36])(r)]), part([b, v[6], v[7], v[8], v[9], a, b2], [5, 6, 7, 8, -1, 11, -1], 24, [3.2, 3.2, 3.4], 37.85, hall(37.85), 'lead'),
      part([c, b, b2, s(101.5), F(101.5, 5), F(97.2, 5)], [5, -1, 11, -1, -1, -1], 24, [3.8, 3.7], 35.65, hall(35.65)), part([F(110.6, 5), v[1], v[2], v[3], v[4], c, F(97.2, 5)], [0, 1, 2, 3, 4, -1, -1], 24, [4.3, 4.3], 32.8, level(32.8), 'tileOld'),
      part([F(110.6, 14), F(110.6, 5), F(101.5, 5), F(101.5, 14)], [0, -1, -1, -1], 24, [3.1, 3.1], 30.3, level(30.3), 'gravel'), part([v[0], F(110.6, 14), F(101.5, 14), s(101.5)], [0, -1, -1, 11], 24, [3.8, 3.7], 35.5, hall(35.65), 'tileOld')]; } },
  // long walls with a lean-to at the north end, trees within
  475: { first: [605.8, 1239.3], floors: 2, wall: 'limeAsh', eaves: 28.2, ridge: 28.9, parts: v => { const a = behind(v[1], v[2], Math.hypot(v[2][0] - v[1][0], v[2][1] - v[1][1]) - 5.5), b = behind(v[3], v[0], 5.5);
    return [part([a, v[2], v[3], b], [1, 2, 3, -1], 23.2, [2.5, 1.9], 28.9, off([599, 1187], [0, -.22, 28.8]), 'tileOld'), part([v[0], v[1], a, b], [0, 1, -1, 3], 23.1, [.45], 23.55, level(23.55), 'gravel')]; } },
  3562: { first: [622.7, 1213.8], floors: 1, wall: 'limeAsh', eaves: 25.4, ridge: 28.7, parts: v => { const e = (u) => behind(v[0], v[1], u), w = (u) => behind(v[2], v[3], u);
    return [part([e(19.4), v[1], v[2], w(6.3)], [0, 1, 2, -1], 22.9, [2.3], 28.7, off([612, 1193], [.17, .2, 28])), part([e(8.6), e(19.4), w(6.3), w(17)], [0, -1, 2, -1], 22.9, [2.45], 25.4, level(25.4), 'lead'), part([v[0], e(8.6), w(17), v[3]], [0, -1, 2, 3], 22.9, [1.6], 26, off([617, 1210], [-.33, 0, 25.9]), 'tileOld')]; } },
  6548: { first: [614.9, 1194.6], floors: 1, wall: 'limeAsh', eaves: 25.4, ridge: 28.7, parts: v => { const c = [616.5, 1187.35]; return [part([v[0], v[1], v[2], c, v[5]], [0, 1, -1, 4, 5], 23.6, [2.3], 28.7, off([612, 1193], [.17, .2, 28])), part([v[2], v[3], v[4], c], [2, 3, 4, -1], 23.6, [.6], 24.2, level(24.2), 'gravel')]; } },
};
// a deck of concrete 3.4 m over the yard of the works
const FLATS = { 238: [[585.3, 1235.2], 26.4, 'limeAsh'] };

// Four the map has where nothing stands: a yard behind Rua Frei Brás de Braga and the two car parks before the tall blocks. The laser of 2024 has ground there and no roof, Street View of June 2026 shows cars.
const EMPTY = { 1204: [584.3, 998.5], 4471: [635, 1010.4], 1792: [638.2, 1035.5] };
export function joao692(plots) {
  for (const [no, [x, z]] of Object.entries(EMPTY)) { const o = plots[no]; if (o && !o.front && Math.hypot(o.ring[0][0] - x, o.ring[0][1] - z) < .8) plots[no] = { ...o, cleared: true }; }
  plant(plots, { FLATS, WINGS });
}
