import { HOLY_SEPULCHRE_ENTRY, SEPULCHRE } from './holySepulchrePlan.ts';
import type { PastLook } from './past.ts';
import type { P2 } from './rangePlan.ts';
import type { LandmarkSolid } from './registry.ts';

// The church of the Holy Sepulchre as finished in the fourth century, about 350, and standing until 614 (it is shown in
// the town of 570), in the frame of today's model:
// from the market street in the east a flight of steps, a gate with columns, a forecourt, the basilica of five
// aisles, a court with porticoes on three sides and the rock in its corner, the round church in the west.
export const CONSTANTINE = {
  /** the round church: middle as today, outer wall, its straight front (x); wall, low roof, drum, dome */
  round: { x: SEPULCHRE.round.x, z: SEPULCHRE.round.z, r: 17.8, front: 2, wall: 11, slope: 14.6, inner: 11.4, drum: 19.6, dome: 26.6 },
  /** the middle line of everything east of it; half the width */
  z: 0.6, half: 20.3,
  /** the court with porticoes: from the round church's front to the basilica; how deep, eaves, the roof at the back wall */
  court: { x0: 2, x1: 28, depth: 5.2, eaves: 6, back: 8.2 }, rock: { x: 19, z: 12.8, h: 4.7 },
  /** the basilica: west and east ends, half the nave, the aisles' outer walls and roof by the nave, the nave's walls and ridge, the apse */
  hall: { x0: 28, x1: 84, nave: 7, low: 11.4, high: 16.4, eaves: 22, ridge: 26.2, apse: 5.4 },
  /** the forecourt; the gate wall and the row of columns before it, the steps down to the street */
  fore: { x1: 106, depth: 5, eaves: 5.6, back: 7.6 }, gate: { x: 106, top: 9.4, columns: 111, steps: 117.2, low: -3.9 },
  floor: 0, foot: -5,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** The round church's outline: straight in the east, round in the west. */
export const roundPlan = (grow = 0, n = 18): P2[] => { const R = CONSTANTINE.round, r = R.r + grow; return [[R.front + grow, R.z - r], ...Array.from({ length: n + 1 }, (_, k): P2 => { const a = -Math.PI / 2 - k / n * Math.PI; return [R.x + Math.cos(a) * r, R.z + Math.sin(a) * r]; }), [R.front + grow, R.z + r]]; };

function solids(): LandmarkSolid[] {
  const C = CONSTANTINE, R = C.round, H = C.hall, K = C.court, G = C.gate, out: LandmarkSolid[] = [], add = (ring: P2[], base: number, top: number) => out.push({ rings: [ring], base, top });
  const ring = (r: number): P2[] => Array.from({ length: 12 }, (_, k) => [R.x + Math.cos(k * Math.PI / 6) * r, R.z + Math.sin(k * Math.PI / 6) * r]), z0 = C.z - C.half, z1 = C.z + C.half;
  add(roundPlan(0, 10), 0, 12.4); add(ring(R.inner + 0.3), 11, 22.6); add(ring(7), 22.6, 25.6);
  for (const [a, b, d] of [[K.x0, K.x1, K.depth], [H.x1, C.fore.x1, C.fore.depth]]) { add(box(a, z0, b, z0 + d), -1, 7); add(box(a, z1 - d, b, z1), -1, 7); }
  add(box(K.x1 - K.depth, z0 + K.depth, K.x1, z1 - K.depth), 0, 7); add(box(C.fore.x1 - C.fore.depth, z0 + C.fore.depth, C.fore.x1, z1 - C.fore.depth), -1, 7);
  add(box(H.x1, z0, G.columns + 0.8, z1), C.foot, 0.04); add(ring4(C.rock.x, C.rock.z, 2.6), 0, C.rock.h - 0.6);
  add(box(H.x0, z0, H.x1, z1), C.foot, 13.4); add(box(H.x0, C.z - H.nave, H.x1, C.z + H.nave), 0, 24);
  add(box(G.x - 0.8, z0, G.x + 0.8, z1), C.foot, G.top);
  for (let i = 0; i < 4; i++) { const x = G.columns + 0.8 + (G.steps - G.columns - 0.8) * i / 4; add(box(x, C.z - 13, x + (G.steps - G.columns - 0.8) / 4, C.z + 13), C.foot - 1, G.low * (i + 0.6) / 4); }
  add(box(G.x, C.z - 12, G.columns + 0.6, C.z + 12), 7, 9.4);
  return out;
}
function ring4(x: number, z: number, r: number): P2[] { return Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * Math.PI / 3) * r, z + Math.sin(k * Math.PI / 3) * r]); }

const { sourceRefs: _today, ...FRAME } = HOLY_SEPULCHRE_ENTRY, C = CONSTANTINE;
export const HOLY_SEPULCHRE_PAST: PastLook[] = [{
  of: 'holy_sepulchre', year: 570, about: true, hides: ['dome_of_the_rock', 'al_aqsa_mosque'],
  shows: [{
    ...FRAME,
    id: 'holy_sepulchre@570',
    sourceRefs: [
      'Corpus of Christian Holy Places (dig.corps-cmhl.huji.ac.il/node/13203), after the excavations: the basilica 40 by 58 m (V. Corbo) or 40 by 49 m (Ch. Coüasnon), its nave to a ceiling at 22 m, 14–16 columns a row, three doors in the east wall, the outer aisles opening on the court with porticoes, the apse in the west with twelve columns. Corbo\'s length is followed (56 m here)',
      'Wikipedia, Church of the Holy Sepulchre: begun about 326, consecrated in 335; the basilica in the east, the court with porticoes, the round church in the west, the rock in a corner of the court',
      'Biblical Archaeology Society library: the round church was built after Constantine\'s death and before the first description of 347, hence finished about 350, not in 335',
      'The round church stands on today\'s round one, the gate on the market street that follows the ancient colonnaded street: both keep the whole length',
      'Guesses: the form of every roof, the drum and the low dome of the round church, heights of aisles and porticoes, windows, the forecourt\'s length and porticoes, the gate\'s columns and steps, the rock\'s shape. Lead on the great roof is from Eusebius as remembered, not checked',
    ],
    dimensionsMeters: [149, 33, 43],
    bounds: [-30.6, C.foot - 1.2, -20.4, C.gate.steps + 0.4, 28.6, 21.6],
    lods: [320, 1000],
    clear: [[-31, -23], [30, -23], [117.5, -23], [117.5, 24], [30, 24], [-31, 22.5]],
    clearRings: [HOLY_SEPULCHRE_ENTRY.clear, ...HOLY_SEPULCHRE_ENTRY.clearRings ?? [], box(35, 24.5, 41, 29), box(19, -32, 24, -27)],
    collider: solids(),
  }],
}];
