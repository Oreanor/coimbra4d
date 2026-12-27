import type { PastLook } from './past.ts';
import { OBELISK, PRAGUE_CASTLE_ENTRY, VITUS, vitusRing } from './pragueCastlePlan.ts';
import type { P2 } from './rangePlan.ts';
import type { LandmarkSolid } from './registry.ts';

// Prague Castle in 1850, before the cathedral was finished (1873–1929): the palace as today, but of St
// Vitus only Parler's choir, closed on the west by a plain wall, the low south arm over the Golden Gate and
// the great tower with its helm of 1770; west of them an open yard with the feet of piers never built.
// Heights in the cathedral are over its floor, as in pragueCastlePlan.
const T = VITUS.transept;
export const VITUS_1850 = {
  west: T.z - T.half,
  arm: { x0: 6.6, x1: T.south, z0: T.z - T.half, z1: T.z + T.half, top: 20.4, ridge: 26.5 },
  wenceslas: { x0: 0.6, x1: 8.3, z0: 9.6, z1: 21.6, top: 11.5, ridge: 15 },
  /** St Adalbert's chapel standing alone in the yard, ten-sided with a copper dome */
  adalbert: { x: 0, z: 44, r: 6.2, eaves: 9.5, top: 15.8 },
  stumps: [[-6.6, 16.5, 4.6], [-6.6, 23.4, 3], [-6.6, 30.3, 1.8], [-20.6, 16.5, 3.4], [-20.6, 23.4, 1.6]] as [number, number, number][],
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

function solids(): LandmarkSolid[] {
  const V = VITUS, O = VITUS_1850, G = V.great, A = O.adalbert, up = V.ground;
  // the cathedral's own solids are the ones lifted to its floor; everything else stands as today
  const out = PRAGUE_CASTLE_ENTRY.collider.filter((s) => s.lift !== up && !(s.lift === OBELISK.ground && s.top === OBELISK.top));
  const keep = PRAGUE_CASTLE_ENTRY.collider.filter((s) => {
    if (s.lift !== up) return false;
    const n = s.rings[0].length, x = s.rings[0].reduce((q, p) => q + p[0], 0) / n, z = s.rings[0].reduce((q, p) => q + p[1], 0) / n;
    const great = Math.abs(x - G.x) < 14 && Math.abs(z - G.z) < G.half + 1, terrace = s.base <= V.terrace.foot + 6;
    return terrace || great || z < V.choirEnd - 6 && s.rings[0].every((p) => p[1] < O.west) || Math.abs(x) > 15 && z < O.west - 4 && n === 4;
  });
  out.push(...keep);
  const add = (ring: P2[], base: number, top: number) => out.push({ rings: [ring], base, top, lift: up });
  add([[V.aisle, O.west], [-V.aisle, O.west], [-V.aisle, V.choirEnd], ...vitusRing().reverse(), [V.aisle, V.choirEnd]], 0, V.aisleTop + 1.5);
  const end = (r: number): P2[] => Array.from({ length: 6 }, (_, k) => [-Math.cos(Math.PI * k / 5) * r, V.apse - Math.sin(Math.PI * k / 5) * r]);
  for (const [w, base, top] of [[1, V.aisleTop, V.eaves + 1], [0.5, V.eaves + 1, 47]] as const) add([[V.vessel * w, O.west], [-V.vessel * w, O.west], ...end(V.vessel * w)], base, top);
  for (const q of [O.arm, O.wenceslas]) add(box(q.x0, q.z0, q.x1, q.z1), -3, q.top + 1.5);
  add(Array.from({ length: 10 }, (_, k): P2 => [A.x + Math.cos(k * Math.PI / 5) * A.r, A.z + Math.sin(k * Math.PI / 5) * A.r]), -0.5, A.eaves + 3);
  for (const [x, z, h] of O.stumps) add(box(x - 1, z - 1, x + 1, z + 1), -0.5, h);
  return out;
}

const { sourceRefs: _today, ...FRAME } = PRAGUE_CASTLE_ENTRY;
export const PRAGUE_CASTLE_PAST: PastLook[] = [{
  of: 'prague_castle', year: 1850,
  shows: [{
    ...FRAME,
    id: 'prague_castle@1850',
    sourceRefs: [
      'cs.wikipedia, Katedrála svatého Víta: the choir closed on the west by a provisional wall until the completion of 1873–1929, the south arm with the Golden Gate, the great tower with its helm of 1770, St Adalbert\'s chapel of the 1570s standing apart until 1879',
      'estav.cz, 8028: the torso with its temporary wall and pieces of the piers of the nave that was never built',
      'The choir, the gate, the tower and the palace are today\'s model (landmarks/pragueCastle), without the nave, the west towers, the north arm, the crossing\'s turret and the obelisk of 1928',
      'Guesses: the west wall\'s gable, blocked arch and door, the low arm\'s height and roof, the place and size of St Adalbert\'s chapel, the stumps\' heights',
    ],
    collider: solids(),
  }],
}];
