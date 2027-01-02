// Rua Adolfo Coelho, the first half, 2026 only (ticket 622): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/coelho622Fronts.ts, off Street View of June 2026. Dossier: dossiers/today/rua-adolfo-coelho/622
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** A tank and sheds under flat slabs. */
const FLATS = { 7759: [[702, -389.2], 137.2, 'limeWarm'] };
const on = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
const inner = r => r.map(() => -1);
/** Slopes measured from the corner `o` of the plan, for a part that begins elsewhere. */
const off = (o, ...planes) => r => planes.map(([a, b, c]) => [a, b, c + a * (r[0][0] - o[0]) + b * (r[0][1] - o[1])]);
const both = (...roofs) => r => roofs.flatMap(f => f(r));
/** A roof made of several, the highest of them over each place. */
const crest = (ring, edges, base, storeys, ridge, roofs, finish) => { let n = 0; const groups = roofs.map(f => f(ring).map(() => n++)); return { ...part(ring, edges, base, storeys, ridge, both(...roofs), finish), groups }; };
/** A roof over the whole plan read off the laser. */
const lean = (no, first, wall, base, tall, ridge, planes, finish) => ({ [no]: { first, floors: 1, wall, eaves: base + tall, ridge, parts: whole(base, [tall], ridge, fitted(...planes), finish) } });

/** The laser has the roof of 2924 begin two metres west of the line of the survey: the wall both houses share. */
const PARTY = [688.7, -432.9];

const WINGS = {
  // terracotta flats under a gable, a dormer over the door axis and a turret of a stair at the back
  3810: { first: [656.9, -418.4], floors: 3, wall: 'limeTerra', eaves: 141.7, ridge: 144.5, parts: v => { const up = [3.2, 3.6, 3.5];
    return [crest([v[0], v[1], v[2], v[3], v[6], v[7]], [0, 1, 2, -1, 6, 7], 131.4, up, 144.5, [off(v[0], [.122, -.576, 141.83], [-.118, .49, 146.61]), hips([[660.75, -418], [661.1, -422.6], 143.1, .7], [[663.05, -422.2], [662.65, -417.2], 143.1, .7])]),
      part([v[3], v[4], v[5], v[6]], [3, 4, 5, -1], 131.4, [3.2, 4.7], 140.3, hips([0, 139.25, .5], [1, 139.25, .5], [2, 139.25, .5]))]; } },
  4435: { first: [669.2, -419.3], floors: 3, wall: 'limeOld', eaves: 143.1, ridge: 145.7, parts: whole(132.5, [2.5, 3.3, 4.8], 145.7, fitted([.087, -.62, 143.22], [-.114, .573, 148.14])) },
  // the house with a pent roof to the street, a flat roof behind it
  4362: { first: [688.8, -420.7], floors: 2, wall: 'white', eaves: 140.5, ridge: 143.2, plan: v => [v[0], PARTY, ...v.slice(2)], parts: v => { const a = on(v[0], v[1], 7), b = on(v[5], v[4], 7.2);
    return [part([v[0], a, b, v[5]], [0, -1, 4, 5], 134.1, [3.5, 2.9], 143.2, both(hips([3, 140.5, .46]), off(v[0], [-.074, .529, 145.53]))), part([a, v[1], v[2], v[3], v[4], b], [0, 1, 2, 3, 4, -1], 134.1, [3.5, 4.3], 141.9, level(141.9), 'terracotta')]; } },
  // the front stands four metres back behind a terrace, as the laser and the orthophoto have it
  2924: { first: [687.9, -433], floors: 3, wall: 'limeFaint', eaves: 143.7, ridge: 147, plan: v => [v[0], PARTY, [688.85, -424.1], [695.65, -426.9], v[4], v[5]], parts: whole(135.3, [2.85, 2.2, 3.35], 147, fitted([.141, .373, 146.54], [-.149, -.352, 147.11])) },
  // a long block of grey render, its corner to the east is rounded
  1559: { first: [695.6, -427.1], floors: 3, wall: 'limeAsh', eaves: 144.3, ridge: 148.2, plan: v => [v[0], on(v[0], v[1], 16.3), [712.3, -433.75], [713.2, -434.95], [713.55, -436.5], v[3], v[4]],
    parts: whole(136.4, [1.65, 2.5, 3.75], 148.2, fitted([-.198, -.468, 145.2], [.186, .465, 151.26], [-.431, .114, 153.28])) },
  3471: { first: [710.7, -417], floors: 2, wall: 'limeCrimson', eaves: 142.9, ridge: 145.8, parts: whole(136, [3.45, 3.45], 145.8, both(fitted([-.289, -.468, 143.6], [.18, .531, 146.43], [-.463, .182, 142.72]), hips([2, 143.1, .46]))) },
  // ochre flats; the corner to the south-west is open behind its balconies
  1238: { first: [742.1, -460.8], floors: 3, wall: 'limeFaded', eaves: 145.8, ridge: 149.6, plan: v => { const a = on(v[2], v[1], 1.4), k = on(v[2], v[3], 3.6); return [v[0], v[1], a, [a[0] + k[0] - v[2][0], a[1] + k[1] - v[2][1]], k, v[3], v[4]]; },
    parts: v => { const o = v[0], i = on(v[0], v[6], 1.3), j = on(v[1], v[2], 1.3), up = [4.55, 2.1, 3.6]; // a flat edge along the back, the tiles begin behind it
      return [part([i, j, ...v.slice(2)], [-1, 1, 2, 3, 4, 5, 6], 135.6, up, 149.6, off(o, [-.153, -.385, 152.02], [.12, .285, 147.61])), part([v[0], v[1], j, i], [0, 1, -1, 6], 135.6, [4.55, 2.1, 3.45], 145.7, level(145.7), 'gravel')]; } },
  // the old villa over the lane: a roof behind a parapet, a gable across its south end, a terrace at the back
  1727: { first: [676, -378.7], floors: 3, wall: 'limeRosa', eaves: 140.9, ridge: 145.1, parts: v => { const t = on(v[4], v[5], 3.4), up = [3.1, 3.4, 3.4];
    return [crest([v[0], v[1], v[2], t, v[5]], [0, 1, -1, 4, 5], 131, up, 145.1, [both(off(v[0], [-.646, .058, 140.77], [.677, -.064, 149.84]), hips([4, 141.3, .95])), both(off(v[0], [-.64, 0, 139.2], [.64, 0, 147.35]))]),
      part([v[2], v[3], v[4], t], [2, 3, 4, -1], 131, [3.1, 3.4, 2.8], 140.3, level(140.3), 'gravel')]; } },
  // the crimson villa: a high roof in the middle, lower tiled strips over the loggias to the south and along the east side
  1822: { first: [685.1, -396.5], floors: 3, wall: 'limeDamask', eaves: 145.2, ridge: 148.3, parts: v => { const s = [687.4, -385.5], c = [697.35, -386.9], n = [689.2, -397.3], low = [3.6, 4.3, 3.05], up = [3.6, 4.3, 4.9];
    return [crest([v[0], v[1], v[2], v[3], s, c, v[7], v[8], v[9], v[10], n], [0, 1, 2, -1, -1, -1, 7, 8, 9, -1, -1], 132.4, up, 148.3, [off(v[0], [.42, -.084, 146.1], [-.447, .106, 149.74], [-.095, -.433, 150.44], [.11, .407, 144.95]), off(v[0], [.42, -.084, 143.45], [-.447, .106, 149.74], [-.095, -.433, 150.44], [.11, .436, 146.99])]),
      part([v[4], v[5], c, s], [4, -1, -1, 3], 132.4, [7.9, 3.05], 144.2, hips([0, 143.35, .4], [1, 143.25, .28])), part([c, v[5], v[6], v[7]], [-1, 5, 6, -1], 132.4, low, 144.2, hips([1, 143.25, .28], [2, 143.3, .5])),
      part([v[11], v[0], n, v[10]], [11, -1, -1, 10], 132.4, low, 144.2, hips([0, 143.5, .3], [3, 143.35, .4]))]; } },
  // white, two storeys under a skirt of tiles and an attic storey set back over them
  3012: { first: [773.2, -465.4], floors: 3, wall: 'white', eaves: 143.5, ridge: 147, parts: v => { const t = on(v[6], v[7], 2.6), q = [[774.9, -467.7], [784, -469.9], [783, -478.8], [772.9, -476.6]], up = [2.7, 2.85, 2.85];
    return [part([v[0], v[1], v[2], v[3], v[4], t, v[7]], [0, 1, 2, 3, -1, 6, 7], 135.1, up, 144.4, hips([6, 143.5, .28], [0, 143.4, .28], 144.3)), part([v[4], v[5], v[6], t], [4, 5, 6, -1], 135.1, up, 143.6, level(143.6), 'gravel'),
      part(q, inner(q), 143.4, [2.35], 147, off(v[0], [.241, -.067, 144.97], [-.243, .032, 148.43]))]; } },
  3709: { first: [770.4, -481.8], floors: 3, wall: 'limeBlush', eaves: 141.9, ridge: 143.8, parts: v => [crest(v, [0, 1, 2, 3], 132.9, [2.9, 3.05, 3.05], 143.8, [hips([3, 142, .43], [0, 141.95, .5], [2, 141.95, .5], [[780.1, -484], [778.7, -491], 142.15, .42]), hips([1, 142.1, .22], [0, 142.05, .22], [2, 142.05, .3], [[778.7, -491], [780.1, -484], 142.3, .22])])] },
  // an old low house to the street, two storeys behind it
  4081: { first: [769, -490], floors: 2, wall: 'white', eaves: 137.6, ridge: 141.2, parts: v => { const a = on(v[0], v[1], 5.9), b = on(v[3], v[2], 6.3);
    return [part([v[0], a, b, v[3]], [0, -1, 2, 3], 131.6, [2.9, 3.1], 140.3, hips([3, 137.6, .5], [2, 137.5, .6], [0, 138, .5])), part([a, v[1], v[2], b], [0, 1, 2, -1], 131.6, [2.9, 5.1], 141.2, hips([0, 139.7, .36], [2, 139.55, .33]))]; } },
  // the long white pavilion: two wings under hipped roofs, a tower of two storeys between them and a flat middle
  1141: { first: [760.8, -428.9], floors: 2, wall: 'white', eaves: 144.5, ridge: 150.2, parts: v => { const s = d => on(v[0], v[1], d), n = d => on(v[3], v[2], d), e = 1, [a, b, c, f, g] = [4.5, 12.6, 16.6, 25.6, 32], cut = d => [on(s(d), n(d), e), n(d)], up = [4.4];
    return [part([v[0], s(a), n(a), v[3]], [0, -1, 2, 3], 140.1, up, 147.1, hips([3, 144.6, .48], [0, 144.6, .48], [2, 144.6, .48])), part([s(a), s(b), n(b), n(a)], [0, -1, 2, -1], 140.1, [4, 4.5], 150.2, hips([0, 148.6, .42], [1, 148.6, .42], [2, 148.6, .42], [3, 148.6, .42])),
      part([s(b), s(c), n(c), n(b)], [0, -1, 2, -1], 140.1, up, 147.1, hips([0, 144.6, .48], [1, 144.6, .48], [2, 144.6, .48])), part([s(c), s(f - 1.5), n(f - 1.5), n(c)], [0, -1, 2, -1], 140.1, [4], 144.15, level(144.15), 'terracotta'),
      part([s(f - 1.5), s(g), n(g), n(f - 1.5)], [0, -1, 2, -1], 140.1, [4], 145.8, hips([0, 144.1, .42], [1, 144.1, .45], [2, 144.1, .42], [3, 144.1, .45])), part([s(g), v[1], v[2], n(g)], [0, 1, 2, -1], 140.1, [3.5], 143.6, level(143.6), 'gravel')]; } },
  // flats of five storeys and a top one set back, on a stone podium whose roof is the yard
  188: { first: [723, -394.7], floors: 5, wall: 'white', eaves: 131.4, ridge: 149.35, parts: v => { const b = [[728.9, -375.9], [738, -375.2], [738.2, -379.2], [744, -379.7], [744.2, -381.4], [750.2, -382.2], [751.5, -380], [760.2, -381.4], [760.6, -384.4], [764, -384.9], [762.8, -394.4], [759.2, -394], [759, -395.3], [754, -395], [748.1, -394.8], [748.4, -392], [746, -391.7], [746.2, -390.2], [740, -389.5], [739.2, -395], [732.9, -394.2], [733.1, -392.3], [727, -391.5], [727.2, -390], [724.2, -389.5], [725, -385.4], [725.2, -383.2], [727.2, -382.8], [727.5, -379.9], [728.5, -379.8]];
    const p = [[731.9, -380.1], [745, -381.4], [755.3, -383.1], [756, -392.6], [747.9, -391.7], [748, -390.2], [740, -389.3], [739.8, -391.1], [730.9, -390]];
    return [part(v, v.map((_, i) => i), 125.3, [3.1, 3], 131.4, level(131.4), 'slabPale'), part(b, inner(b), 131.3, [3.05, 3, 3, 3, 2.95], 146.3, level(146.3), 'slabWorn'), part(p, inner(p), 146.2, [3.15], 149.35, level(149.35), 'gravel')]; } },
  // white offices under repair: two wings and a lower middle behind galleries, five storeys more to the valley than to the street
  321: { first: [692.9, -345.4], floors: 8, wall: 'white', eaves: 137, ridge: 139.4, parts: v => { const k = [[708.2, -343.1], [716, -344.2], [715.5, -348], [713.6, -347.8], [713.1, -350], [709.4, -349.5]];
    return [part(v, v.map((_, i) => i), 114.6, [2.6, 2.8, 2.7, 2.7, 2.8, 2.8, 2.8, 3.2], 137.9, fitted([.007, .054, 137.24]), 'limeFaint'), part(k, inner(k), 137, [2.35], 139.35, level(139.35), 'limeGrey')]; } },
  ...lean(3769, [670.1, -428.9], 'limeAsh', 130.6, 3, 136.5, [[.287, .056, 137.56], [-.29, -.022, 135.35]]),
  ...lean(4814, [720.2, -402.9], 'limeOld', 136.3, 5.3, 143.1, [[.201, .314, 144.2], [-.287, -.435, 141.53]]),
  // a low shed under the slope: only its east part has a roof, the rest of the survey is ground
  4872: { first: [779.1, -423], floors: 1, wall: 'limeOld', eaves: 128.15, ridge: 128.15, plan: v => [v[0], on(v[0], v[1], 11.2), on(v[3], v[2], 12), v[3]], parts: whole(125.4, [2.75], 128.15, level(128.15), 'terracotta') },
  ...lean(5537, [814.7, -459.5], 'limeOld', 138, 2.9, 141.7, [[-.103, -.14, 141.49]], 'tile'),
  ...lean(5646, [780.4, -421.6], 'limeAsh', 130.6, 3.6, 135.3, [[-.1, -.161, 134.25]], 'sheetGrey'),
  ...lean(5900, [748.5, -506.9], 'white', 128.6, 5.7, 135.8, [[-.274, .059, 136.56], [.352, -.052, 134.47]]),
  ...lean(7993, [749.9, -521], 'rubbleGrey', 126.7, 3.5, 132, [[.079, .207, 130.87]]),
  ...lean(7856, [758.6, -518.7], 'limeOld', 126.3, 3.7, 130.8, [[.008, .138, 130.54]]),
  // garages in two steps down the street
  5095: { first: [647.3, -407], floors: 1, wall: 'white', eaves: 133.45, ridge: 134.15, parts: v => { const a = on(v[3], v[2], 3.6), b = on(v[0], v[1], 4.6); return [part([v[0], b, a, v[3]], [0, -1, 2, 3], 129.3, [4.15], 133.45, level(133.45), 'limeDove'), part([b, v[1], v[2], a], [0, 1, 2, -1], 129.3, [4.85], 134.15, level(134.15), 'limeDove')]; } },
  // a store under red sheets and a lower one beside it
  6001: { first: [791.4, -493.7], floors: 1, wall: 'limeOld', eaves: 135.8, ridge: 136.3, parts: v => { const a = on(v[5], v[0], 2.9); return [part([a, v[0], v[1], v[2], v[3]], [5, 0, 1, 2, -1], 131.4, [4.4], 136.3, off(v[0], [-.067, .01, 135.8]), 'sheetRust'), part([v[3], v[4], v[5], a], [3, 4, 5, -1], 131.4, [4.4], 135.85, level(135.85), 'sheetGrey')]; } },
  // a canopy on posts: the laser of 2024 went under it, its roof is off the orthophoto
  6768: { first: [780.4, -501.9], floors: 1, wall: 'limeOld', eaves: 133.1, ridge: 133.1, parts: whole(130.7, [2.4], 133.1, level(133.1), 'sheetGrey') },
};

export const coelho622 = plots => plant(plots, { FLATS, WINGS });
