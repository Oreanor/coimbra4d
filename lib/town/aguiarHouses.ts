import { cardFront, type CardFront } from './corpoRoofs.ts';
import type { House, P, RoofPart, RoofPlane } from './city.ts';

// Rua Joaquim António de Aguiar, 2026 (ticket 175). Storeys and openings from the municipal cards of 2003–2008, roofs from the DGT laser
// survey of 2024 and the CMC photograph of the same year. Dossier: today/rua-joaquim-antonio-de-aguiar/second175.md
// Colours, heads, frames and rails by Street View of June 2026 (ticket 492): fronts492.md in the same folder.
const RED = { casing: { finish: 'wine' }, shop: 'doorRed' }, GREEN = { casing: { finish: 'doorGreen' }, shop: 'doorGreen' };
const fronts: readonly CardFront[] = [
  { seed: 984434150, first: -182.3, floors: 4, ground: 'ddw', rows: ['ww', 'ww', 'll'], adjoining: [{ edge: 2, start: 0, end: 2.6, top: 60.5 }], more: { ...GREEN, wall: 'wall', low: 'stoneOld' } }, // 5350, nº 65–67
  { seed: 2029477993, first: -210.1, floors: 5, ground: 'dwd', rows: ['ww', 'ww', 'ww', 'sw'], more: { ...GREEN, wall: 'white' } }, // 3665, nº 66–68
  { seed: 1674155433, first: -205.5, floors: 4, ground: 'ddd', rows: ['www', 'www', 'www'], more: { wall: 'white', casing: { finish: 'timberDark' }, entryHeads: 'aaa', shop: 'doorRed' } }, // 4206, nº 72–76
  { seed: 1006449074, first: -225.1, floors: 4, heights: [3.1, 2.65, 2.45, 2.45], ground: 'dwdwdw', rows: ['jjjjjj', 'sws', 'www'],
    more: { ...GREEN, wall: 'white', low: 'stone', entryHeads: 'aaaaaa', sides: { 1: { ground: 'wd', rows: ['jj', '-w', '-w'] } } } }, // 3836, nº 34–40
  { seed: 52534648, first: -199.6, floors: 4, heights: [3.2, 2.8, 2.7, 2.6], ground: 'dddd', rows: ['wjjww', 'w--w-', 'wllw'], more: { ...RED, wall: 'plaster', crossedRails: [1] } }, // 4135, nº 78–84: doors with crossed rails flush in the frames (Street View, June 2026)
  { seed: 1373895067, first: -243, floors: 4, heights: [2.5, 2.3, 2.3, 2.2], ground: 'dd', rows: ['-w', 'ww', 'w'], more: { wall: 'blue', band: 'white', casing: { finish: 'iron' } } }, // 7577, nº 10–12
  { seed: 1720148270, first: -242, floors: 4, ground: 'dvd', rows: ['ww', 'ww', 'ww'], more: { wall: 'limeGrey', casing: { finish: 'timber' } } }, // 7758, nº 14–16
  { seed: 827427455, first: -221.5, floors: 4, ground: 'ddd', rows: ['ww', 'ww', 'lll'], more: { wall: 'white', low: 'white', band: 'rose', casing: { finish: 'timberDark' }, shop: 'timberDark', entryHeads: 'aaa' } }, // 4885, nº 48–52
  { seed: 1906849799, first: -180.9, floors: 5, ground: 'dddd', rows: ['www', 'sss', 'jjj', 'lll'], more: { ...GREEN, wall: 'white', entryHeads: 'aaa-', balconyDetail: { 2: { pattern: 'boards' } } } }, // 2787, nº 100–104
  { seed: 709910677, first: -173.6, floors: 3, ground: 'dd', rows: ['ll', 'll'], more: { wall: 'ochre', rowRise: [0.14, 0], balconyDetail: { 1: { pattern: 'lattice', corbels: 4 } } } }, // 6797, nº 114–116
  { seed: 2092950117, first: -164, floors: 5, ground: 'ddd', rows: ['ww', 'ww', 'lll', 'www'], adjoining: [{ edge: 4, start: 0, end: 1.6, top: 73 }], more: { ...GREEN, wall: 'white' } }, // 4527, nº 124–128
  { seed: 2108567578, first: -243.4, floors: 5, ground: 'ddd', rows: ['www', 'www', 'lll', 'ww'], more: { ...GREEN, wall: 'white' } }, // 5991, nº 4–8: the attic over the balcony by Street View
  { seed: 347553716, first: -223.3, floors: 5, ground: 'dww', rows: ['ww', 'ww', 'll', 'ww'], more: { wall: 'plaster', band: 'pink', belts: 'pink', casing: { finish: 'wine' }, shop: 'wine', sides: { 4: { ground: '-', rows: ['-', '-', 'w', 'w'] } } } }, // 5504, nº 42–46
  { seed: 1368118542, first: -217.8, floors: 4, ground: 'ddd', rows: ['www', 'wsw', 'lll'], more: { wall: 'white', low: 'ochre', balconyDetail: { 3: { corbels: 5 } } } }, // 5192, nº 54–58
  { seed: 80830933, first: -214.7, floors: 4, ground: 'dwwd', rows: ['www', 'www', 'lll'], more: { wall: 'white', low: 'plaster', shop: 'timber' } }, // 5078, nº 60–62
  { seed: 1448222429, first: -196, floors: 4, heights: [3.3, 2.7, 2.6, 3.4], ground: 'vdd', rows: ['ww', 'ww', 'ww'], more: { ...RED, wall: 'white', pane: 'casement' } }, // 5796, nº 86–88: four rows by Street View, the card says five storeys
  { seed: 956718567, first: -192.8, floors: 5, ground: 'ddd', rows: ['www', 'www', 'www', 'wsw'], more: { ...GREEN, wall: 'white' } }, // 5754, nº 90–94
  { seed: 1203861977, first: -175.9, floors: 4, ground: 'd-dd', rows: ['www', 'www', 'sss'], more: { ...RED, wall: 'white', entryHeads: 'a-aa' } }, // 4222, nº 106–112
  { seed: 415173285, first: -169, floors: 4, ground: 'ddd', rows: ['www', 'www', 'www'], more: { wall: 'limeOld' } }, // 5250, nº 118–122
  { seed: 1709033589, first: -218.3, floors: 3, ground: 'dd', rows: ['ll', 'ww'], more: { ...RED, wall: 'white', balconyDetail: { 1: { pattern: 'scroll' } } } }, // 7566, nº 41–43
  { seed: 497187133, first: -216, floors: 3, ground: 'ddddd', rows: ['wwww', 'wwww'], more: { ...RED, wall: 'white' } }, // 4208, nº 45–53
  { seed: 41428161, first: -222, floors: 2, ground: 'wwd', rows: ['wwh'], more: { ...RED, wall: 'white' } }, // 6961
  { seed: 162058244, first: -223.8, floors: 1, ground: 'd', rows: [], more: { ...RED, wall: 'white', entryHeads: 'a' } }, // 7947
  { seed: 1561144332, first: -227.9, floors: 2, ground: 'wddddd', rows: ['wwww'], more: { ...RED, wall: 'yellow' } }, // 3793, nº 27–35
  { seed: 1070412270, first: -208.3, floors: 3, ground: 'dwdwd', rows: ['jjsjj', 'wwwww'], more: { wall: 'red', low: 'rose', band: 'white', belts: 'white', shop: 'white', entryHeads: 'ooooo', rowRise: [0.16, 0.1], tileRows: [0] } }, // 1620, nº 55–59
  { seed: 458352737, first: -179.5, floors: 4, ground: 'dd', rows: ['ww', '-w', '-w'], more: { ...GREEN, wall: 'white', plinth: 'white', pane: 'casement', sides: { 1: { ground: 'w-', rows: ['w-', 'wh', 'w-'] } },
    facingPanels: [[0, [2], 0.25], [0, [2, 3, 4], 0.75], [1, [2, 3, 4], 0.25]].map(([edge, levels, u]) => ({ edge: edge as number, levels: levels as number[], span: [(u as number) - 0.11, (u as number) + 0.11] as const, height: [0.07, 0.17] as const, finish: 'azulejo', depth: 0.03 })) } }, // 6649, nº 69–71: blue tiles under the windows
];

export function aguiarHouses(h: House): House {
  h = cardFront(h, fronts);
  const r = h.outline;
  if (!r || h.front?.profile?.parts && h.seed !== 1674155433) return h;
  /** `u` along edge `i` from its first corner, `t` back from it, and planes that rise with `u` and `t`, for a part that starts at `o`. */
  const frame = (i: number) => {
    const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
    return { at: (u: number, t: number): P => [a[0] + x * u + z * t, a[1] + z * u - x * t],
      plane: (o: P, y: number, du: number, dt: number): RoofPlane => [du * x + dt * z, du * z - dt * x, y + du * ((o[0] - a[0]) * x + (o[1] - a[1]) * z) + dt * ((o[0] - a[0]) * z - (o[1] - a[1]) * x)] };
  };
  const along = (p: P, q: P, d: number): P => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
  const roofed = (eaves: number, ridge: number, parts: RoofPart[]): House => {
    const { measured, ...rest } = h.front?.profile ?? {};
    return { ...h, front: { ...h.front, from: 2026, profile: { ...rest, eaves, ridge, fullDepth: true, parts } } };
  };
  if (h.seed === 358488148 && r[0][0] === -185) { // 7224, nº 96–98: four storeys to this street, its floor was laid from the alley 1.2 m higher
    const drop = h.floor - 56.25, up = (v: number) => Math.round((v + drop) * 100) / 100;
    return { ...h, floor: 56.25, floors: 4, ...(h.land && { land: h.land.map((v) => Array.isArray(v) ? v.map(up) : up(v as number)) as House['land'] }),
      front: { ...h.front, ...GREEN, from: 2026, wall: 'limeOld', lowStoreys: true, ground: '--', rows: ['ww', 'ww', 'ww'], sides: { 1: { ground: 'dd', rows: ['ww', 'ww', 'ww'] }, 2: { ground: '-', rows: ['-', '-', '-'] } } } };
  }
  if (h.seed === 315684189 && r[0][0] === -236.1) // 6483, nº 23–25: five levels with the attic by the works file of 2011, the two lower ones open to Beco das Cruzes only
    return { ...h, floors: 4, front: { ...h.front, from: 2026, wall: 'plaster', casing: { finish: 'iron' }, storeyWeights: [1.05, 1, 1, 1], sides: { ...h.front?.sides, 2: { floors: 3, mergeBase: 2, ground: 'sd', rows: ['ww', 'ww'] } } } };
  if (h.seed === 1368118542 && r[0][0] === -217.8) { // 5192: a low gable with a whole storey raised out of its middle
    const { at, plane } = frame(0), near = along(r[1], r[2], 2.65), far = along(r[1], r[2], 8.75), n0 = at(1, 2.6), f0 = at(1, 8.6);
    return roofed(66.15, 69.15, [
      { ring: [r[0], r[1], near, n0, f0, far, r[2], r[3], r[4], r[5]], edges: [0, 1, -1, -1, -1, 1, 2, 3, 4, 5], eaves: 66.15, ridge: 67.7, planes: [plane(r[0], 66.25, 0, 0.25), plane(r[0], 69.27, 0, -0.27)], groups: [[0, 1]] },
      { ring: [n0, near, far, f0], edges: [-1, 1, -1, -1], eaves: 68.4, ridge: 69.15, planes: [plane(n0, 67.85, 0, 0.235), plane(n0, 70.5, 0, -0.245)], groups: [[0, 1]] },
    ]);
  }
  if (h.seed === 458352737 && r[0][0] === -179.5) { // 6649: the west half lies two metres lower
    const { at, plane } = frame(5), s = at(4.25, 0);
    return roofed(65.7, 68.6, [
      { ring: [r[0], r[1], r[2], r[3], s], edges: [0, 1, 2, -1, 5], eaves: 66.4, ridge: 68.6, planes: [plane(r[0], 70.4, -0.415, 0)] },
      { ring: [s, r[3], r[4], r[5]], edges: [-1, 3, 4, 5], eaves: 65.6, ridge: 66.4, planes: [plane(s, 65.65, 0.16, 0)] },
    ]);
  }
  if (h.seed === 1674155433 && r[0][0] === -205.5) { // 4206: the high part goes further back, with a flat dormer to the street
    const { at, plane } = frame(0), k = along(r[1], r[2], 8.95), m = along(r[5], r[4], 1.1);
    const box = (u: number, t: number, half: number, long: number): P[] => [at(u + half, t), at(u + half, t + long), at(u - half, t + long), at(u - half, t)];
    return roofed(65.35, 67.3, [
      { ring: [r[0], r[1], k, m, r[5]], edges: [0, 1, -1, 4, 5], eaves: 65.35, ridge: 67.3, planes: [plane(r[0], 65.4, 0, 0.51), plane(r[0], 68.7, 0, -0.38)], groups: [[0, 1]],
        caps: [{ dormer: true, tiled: true, ring: box(4.9, 0.3, 1.7, 3.3), plane: [0, 0, 67.4] }, { tiled: true, ring: box(2, 5.7, 0.75, 3.1), plane: [0, 0, 67.75] }, { chimney: true, ring: box(1.5, 5.2, 0.35, 0.7), plane: [0, 0, 70.6] }] },
      { ring: [k, r[2], r[3], r[4], m], edges: [1, 2, 3, 4, -1], eaves: 56.9, ridge: 57.8, planes: [plane(k, 60.2, 0, -0.29)] },
    ]);
  }
  return h;
}
