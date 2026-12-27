import type { PastLook } from './past.ts';
import type { P2 } from './rangePlan.ts';
import type { LandmarkSolid } from './registry.ts';
import { ST_PAULS_CATHEDRAL_ENTRY } from './stPaulsCathedralPlan.ts';

// Old St Paul's, London, in 1560, the year before lightning burnt its spire; in the frame of Wren's
// church (stPaulsCathedralPlan), its crossing under today's dome: a Norman nave of twelve bays, a long
// Gothic choir with a straight east end and its rose, wide transepts, a square tower with a tall leaded spire.
export const OLD_PAULS = {
  west: 93.6, east: -85, crossing: 8.4, vessel: 6.4, aisle: 15.8,
  nave: { aisleTop: 16, lean: 20.5, eaves: 29, ridge: 41, bays: 12 },
  choir: { aisleTop: 15, lean: 20, eaves: 32, ridge: 44, bays: 12 },
  transept: { end: 44.1, aisle: 14.4, bays: 5 },
  tower: { half: 7.6, foot: 26, top: 60.6, spire: 62.2, r: 7.3, ball: 131.5, tip: 140 },
  /** the piers in the corners of the cross that carry the tower's flying buttresses */
  pier: { x: 14.6, z: 13.4, half: 1.3, top: 37 },
  /** the two west towers beside the front */
  bell: { x: 20.2, z: 87.2, half: 4.4, top: 31, tip: 38 },
  /** the cloister in the corner of nave and south transept, the eight-sided chapter house in its middle */
  cloister: { x0: 16.2, z0: 14.8, x1: 44, z1: 42.6, wide: 4.6, eaves: 9.4, top: 12 }, chapter: { x: 30.1, z: 28.7, r: 6, eaves: 15.5, tip: 25 },
  /** St Gregory's, the parish church against the south-west tower */
  gregory: { x0: 16.2, z0: 57, x1: 24.6, z1: 82.6, eaves: 9, ridge: 14.5 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const pair = (s: number, a: number, b: number, z0: number, z1: number) => box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1);
const round = (x: number, z: number, r: number, n = 8): P2[] => Array.from({ length: n }, (_, k) => [x + Math.cos((k + 0.5) / n * Math.PI * 2) * r, z + Math.sin((k + 0.5) / n * Math.PI * 2) * r]);

function solids(): LandmarkSolid[] {
  const S = OLD_PAULS, foot = -3, out: LandmarkSolid[] = [], add = (ring: P2[], base: number, top: number) => out.push({ rings: [ring], base, top });
  const N = S.nave, C = S.choir, T = S.transept, W = S.tower, c = S.crossing, k = S.cloister, w = k.wide;
  add(box(-S.aisle, c, S.aisle, S.west), foot, N.aisleTop + 1); add(box(-S.aisle, S.east, S.aisle, -c), foot, C.aisleTop + 1); add(box(-T.end, -T.aisle, T.end, T.aisle), foot, N.aisleTop + 1);
  for (const [m, a, b] of [[1, 0, 0], [0.5, 0, 6]] as const) { const v = S.vessel * m; add(box(-v, 0, v, S.west), a + 14, N.eaves + b); add(box(-v, S.east, v, 0), a + 14, C.eaves + b); add(box(-T.end, -v, T.end, v), a + 14, N.eaves + b); }
  add(box(-W.half, -W.half, W.half, W.half), 14, W.top + 1.2); add(round(0, 0, 5.4), W.top + 1, 85); add(round(0, 0, 3), 85, 112); add(round(0, 0, 1.2, 6), 112, 131);
  for (const s of [-1, 1]) {
    add(pair(s, S.bell.x - S.bell.half, S.bell.x + S.bell.half, S.bell.z - S.bell.half, S.bell.z + S.bell.half), foot, S.bell.top + 1);
    for (const z of [-1, 1]) add(box(s * S.pier.x - S.pier.half, z * S.pier.z - S.pier.half, s * S.pier.x + S.pier.half, z * S.pier.z + S.pier.half), 14, S.pier.top);
    for (let i = 1; i < C.bays; i++) { const z = -c + (S.east + c) * i / C.bays; add(pair(s, S.aisle - 3, S.aisle + 1.8, z - 0.8, z + 0.8), foot, 22); }
  }
  add(box(k.x0 - 0.4, k.z0, k.x1, k.z0 + w), foot, k.eaves + 1); add(box(k.x0 - 0.4, k.z1 - w, k.x1, k.z1), foot, k.eaves + 1); add(box(k.x0 - 0.4, k.z0, k.x0 + w, k.z1), foot, k.eaves + 1); add(box(k.x1 - w, k.z0, k.x1, k.z1), foot, k.eaves + 1);
  add(round(S.chapter.x, S.chapter.z, S.chapter.r + 0.5), foot, S.chapter.eaves + 1);
  add(box(S.gregory.x0 - 0.4, S.gregory.z0, S.gregory.x1, S.gregory.z1), foot, S.gregory.eaves + 2);
  return out;
}

export const ST_PAULS_CATHEDRAL_PAST: PastLook[] = [{
  of: 'st_pauls_cathedral', year: 1560,
  shows: [{
    ...ST_PAULS_CATHEDRAL_ENTRY,
    id: 'st_pauls_cathedral@1560',
    sourceRefs: [
      'W. Benham, Old St. Paul\'s Cathedral (Project Gutenberg 16531): 586 ft long without the later porch, 104 ft broad, vaults 93 ft in the nave and 101 ft in the choir, nave of twelve bays, the rose over the lancets of the east end, an octagonal chapter house (1332, 32 ft 6 in inside) in a two-storeyed cloister, two west towers, flying buttresses to the tower, the spire of timber and lead with a gilt ball',
      'Wikipedia, Old St Paul\'s Cathedral: F. Penrose\'s digs of 1878 (586 ft, about 290 ft across the transepts); R. Hooke\'s plumb line of 1664 (the tower 204 ft); Wren\'s 460 ft to the top of the spire, taken here against the 489 ft and more of the chroniclers',
      'Guesses: roofs\' ridges, the windows\' tracery, the west towers\' tops, the west front, St Gregory\'s. The old church lay a few degrees askew to Wren\'s; here it stands on his line with the crossing under his dome',
    ],
    dimensionsMeters: [89, OLD_PAULS.tower.tip, 181],
    bounds: [-47, -3.5, -88, 47, OLD_PAULS.tower.tip + 0.5, 96],
    lods: [620, 1900],
    clear: box(-46, -88, 46, 96),
    collider: solids(),
  }],
}];
