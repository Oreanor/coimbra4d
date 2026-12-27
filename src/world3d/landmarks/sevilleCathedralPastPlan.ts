import type { PastLook } from './past.ts';
import type { P2 } from './rangePlan.ts';
import type { LandmarkSolid } from './registry.ts';
import { SEVILLE, SEVILLE_CATHEDRAL_ENTRY } from './sevilleCathedralPlan.ts';

// The great mosque of Seville in 1198, when the golden balls were raised on its minaret; in the frame of
// today's cathedral (sevilleCathedralPlan), whose court, gate and tower are the mosque's own. Seventeen
// naves run from the court (−x, north) to the qibla wall (+x, south); z is across them. All levels are over
// the anchor's ground: the ground is about −3.8 in the court and −1…1 under the hall.
const PITCH = 6.5, MID = SEVILLE.gate.z;
export const MOSQUE = {
  mid: MID, pitch: PITCH, middle: 3.95,
  /** the outer walls: corners; the court between its galleries; where the hall's naves end, the qibla's cross nave behind them */
  x0: -95, x1: 38.2, z0: MID - 56.6, z1: MID + 56.6, court: { x0: -84, x1: -40.6, z0: MID - 40.68, z1: MID + 40.68 }, qibla: 29.2, hall: -39.4,
  /** tops of walls, eaves and ridges round the court and over the hall, the middle nave's ridge */
  low: { wall: 6.2, eaves: 5.4, ridge: 7.9, ground: -3.8 }, high: { wall: 8.6, eaves: 8, ridge: 10.8, ground: -0.6 }, midRidge: 12.6,
  foot: -8, thick: 1.6, buttress: 1.1,
  /** the domes before the mihrab: their places across the cross nave, half side, top */
  domes: [MID - 26, MID, MID + 26], dome: { half: 3.2, foot: 11.4, eaves: 13.4, top: 18.2 }, mihrab: { half: 3.4, out: 3 },
  /** ways open to drive through: the gate of today on the north, the side door by the minaret [along, half, how high over the ground its arch springs] */
  gate: { half: 2.1, spring: 5.2, wide: 5, top: 8.6 }, side: { x: -49.65, half: 1.9, spring: 3.4 },
  /** the minaret over its shaft: the second shaft's half side and top, the dome, the four gilt balls [radius, middle], the tip */
  second: { half: 3.42, top: 64.9 }, cap: 69, balls: [[1.55, 71.4], [1.2, 74.6], [0.9, 77.2], [0.62, 79.2]], tip: 82,
  fountain: { x: -62.3, z: MID },
} as const;
/** The naves' middles across the hall, from the east to the west. */
export const NAVES = Array.from({ length: 17 }, (_, i) => MID + (i === 8 ? 0 : (i - 8) * PITCH + Math.sign(i - 8) * (MOSQUE.middle - PITCH / 2)));

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

function solids(): LandmarkSolid[] {
  const M = MOSQUE, C = M.court, G = SEVILLE.giralda, out: LandmarkSolid[] = [], add = (ring: P2[], base: number, top: number) => out.push({ rings: [ring], base, top });
  const g = M.gate, d = M.side, low = M.low.wall + 1, t = 2;
  // the hall, the galleries round the court with the two ways left open
  add(box(C.x1 - 0.4, M.z0, M.x1, M.z1), M.foot, M.high.ridge - 1);
  for (const [a, b] of [[M.z0, M.mid - g.half], [M.mid + g.half, M.z1]]) add(box(M.x0, a, C.x0, b), M.foot, low);
  add(box(M.x0, M.mid - g.half, C.x0, M.mid + g.half), M.low.ground + g.spring + 1.6, M.low.ground + 13.6);
  add(box(C.x0, C.z1, C.x1, M.z1), M.foot, low);
  add(box(C.x0, M.z0, d.x - d.half, C.z0), M.foot, low); add(box(d.x + d.half, M.z0, C.x1, C.z0), M.foot, low); add(box(d.x - d.half, M.z0, d.x + d.half, C.z0), M.low.ground + d.spring + 2.4, low);
  // buttresses
  for (const z of NAVES.slice(1).map((z, i) => (z + NAVES[i]) / 2)) { add(box(M.x1 - 0.2, z - 0.8, M.x1 + M.buttress, z + 0.8), M.foot, M.high.wall); if (Math.abs(z - M.mid) > 6) add(box(M.x0 - M.buttress, z - 0.8, M.x0 + 0.2, z + 0.8), M.foot, M.low.wall); }
  add(box(M.x1 - 0.2, M.mid - M.mihrab.half, M.x1 + M.mihrab.out, M.mid + M.mihrab.half), M.foot, 7);
  for (const z of M.domes) add(box(29.6, z - 3.2, 36, z + 3.2), 7, 15.5);
  add(box(G.x - G.half, G.z - G.half, G.x + G.half, G.z + G.half), G.foot, G.shaft + 1); add(box(G.x - M.second.half, G.z - M.second.half, G.x + M.second.half, G.z + M.second.half), G.shaft, 67); add(box(G.x - t / 2, G.z - t / 2, G.x + t / 2, G.z + t / 2), 67, 79);
  add(Array.from({ length: 8 }, (_, k): P2 => [M.fountain.x + Math.cos(k * Math.PI / 4) * 3.2, M.fountain.z + Math.sin(k * Math.PI / 4) * 3.2]), M.low.ground - 2, M.low.ground + 0.8);
  return out;
}

export const SEVILLE_CATHEDRAL_PAST: PastLook[] = [{
  of: 'seville_cathedral', year: 1198,
  shows: [{
    ...SEVILLE_CATHEDRAL_ENTRY,
    id: 'seville_cathedral@1198',
    name: 'Большая мечеть Севильи',
    sourceRefs: [
      'A. Jiménez Martín, Notas sobre la mezquita mayor de la Sevilla almohade (Artigrama 22, 2007): seventeen naves of 5.46 m (the middle one 7.01 m) and 67.88 m long on arcades of twelve arches, probably a cross nave of 6.46 m before the qibla, the court 43.32 by 81.36 m with a single gallery on the north and double ones on the sides, a plain battlemented wall with buttresses in the rhythm of the naves, three doors on each side, the minaret 13.61 m square, finished with a dome and four gilt balls in 1198',
      'Today\'s court, Gate of Forgiveness and Giralda stand where they stood; the minaret\'s shaft 50.51 m, the second shaft 14.39 m on a side of 6.83 m (es.wikipedia, Giralda)',
      'Guesses: heights of walls and roofs, the gabled tiled roofs after the mosques of Marrakesh and Tinmel, the three domes of the cross nave, the plaster\'s colour, the dome and the pole of the balls up to 82 m; the court is left bare',
    ],
    dimensionsMeters: [138, MOSQUE.tip, 129],
    bounds: [-97, -9, -61, 43, MOSQUE.tip + 0.6, 70],
    collider: solids(),
  }],
}];
