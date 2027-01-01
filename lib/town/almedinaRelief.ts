import { arm, kingsArms, madonna, placed, plate, run, townLady, type Coat, type Face, type P2 } from './almedinaCarving.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';

// The relief over the lower arch inside the tower of Almedina, second half of the 15th century: the arms of the kingdom, the Virgin with the cone, the arms of the town;
// under it three older stones, a serpent, one that is worn off and a beast. Laid flat from a photograph of 2014 to the scale of the survey (Almeida 2017, figs. 5, 8, 9, 10):
// 3.66 m wide, 2.05 m high, its foot 7.5 m over the street before the tower. Sizes and doubts: ticket 221, sites/coimbra-timeline/dossiers/today/arco-de-almedina/README.md.

export const RELIEF = { wide: 3.66, high: 2.05, foot: 7.49 } as const;
const FRONT = 0.16, BED = 0.03, TOP = 1.8;
/** The heads of the two wide niches and of the middle one: their outer line from left to right. */
const LEFT: readonly P2[] = [[0.03, 1.2], [0.032, 1.305], [0.12, 1.413], [0.214, 1.496], [0.345, 1.583], [0.5, 1.651], [0.667, 1.706], [0.81, 1.738], [0.93, 1.69], [1.07, 1.62], [1.214, 1.538], [1.345, 1.449], [1.464, 1.348], [1.528, 1.262], [1.53, 1.2]];
const RIGHT: readonly P2[] = [[2.286, 1.17], [2.288, 1.262], [2.345, 1.342], [2.44, 1.462], [2.571, 1.562], [2.738, 1.636], [2.95, 1.69], [3.143, 1.646], [3.286, 1.582], [3.417, 1.498], [3.53, 1.398], [3.605, 1.302], [3.607, 1.17]];
const MIDDLE: readonly P2[] = Array.from({ length: 9 }, (_, i): P2 => { const a = Math.PI - i / 8 * Math.PI; return [1.93 + Math.cos(a) * 0.3, 1.12 + Math.sin(a) * 0.3]; });
const KING: Coat = { half: 0.405, high: 0.905, flat: 0.4, castle: 0.1, quina: 0.142, rows: [0.668, 0.47, 0.256], side: 0.165, lying: true,
  castles: [[0.33, 0.84, 0], [0.165, 0.84, 0], [0, 0.84, 0], [0.332, 0.67, 0], [0.332, 0.48, 0], [0.3, 0.27, 0.42], [0.185, 0.13, 0.7], [0, 0.068, 0]] };

/** What was left of the colours is red, blue, gold, rose and white; how they lay is a guess. Later the stone is bare. */
const PAINT = { field: 'stoneAncaOld', mould: 'limeGarnet', rib: 'gold', back: 'blueSteel', king: { field: 'white', border: 'limeCrimson', castle: 'gold', quina: 'blueSteel', bezant: 'white' },
  virgin: { cloak: 'blueSteel', dress: 'limeRaspberry', skin: 'rose' }, lady: { lady: 'limeRaspberry', cup: 'gold', serpent: 'ironGreen', lion: 'ochre', skin: 'rose' } };

export function almedinaRelief(f0: Face, left: number, foot: number, detail: Detail, year: number) {
  if (detail === 2) return;
  const f = placed(f0, left, foot), { kit } = f, keep = kit.material, near = detail === 0, fresh = year < 1700 ? PAINT : undefined, { wide } = RELIEF;
  const box = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => plate(f, [[a, y0], [b, y0], [b, y1], [a, y1]], [(a + b) / 2, (y0 + y1) / 2], d0, d1);
  // the face of the slab round its three niches, and the backs of these
  const stone = fresh?.field ?? 'stoneOld', tops = [LEFT, MIDDLE, RIGHT]; kit.material = stone;
  const quad = (a: number, b: number, ya: number, yb: number, y: number, d: number) => kit.quad(f.at(a, ya, d), f.at(b, yb, d), f.at(b, y, d), f.at(a, y, d), f.out);
  let from = 0; for (const t of tops) { quad(from, t[0][0], 0.06, 0.06, TOP, FRONT); for (let i = 0; i + 1 < t.length; i++) quad(t[i][0], t[i + 1][0], t[i][1], t[i + 1][1], TOP, FRONT); from = t[t.length - 1][0]; } quad(from, wide, 0.06, 0.06, TOP, FRONT);
  kit.material = fresh?.back ?? 'rubbleGrey'; quad(0, wide, 0, 0, TOP, BED);
  // the mouldings: a roll, a hollow, a second and a third order, each a hand further in
  for (const t of tops) {
    const mid = t === MIDDLE, line: P2[] = [[t[0][0], 0.06], ...t, [t[t.length - 1][0], 0.06]];
    const orders: P2[][] = mid ? [[[0, FRONT], [-0.008, FRONT + 0.016], [-0.03, FRONT + 0.01], [-0.045, FRONT - 0.03], [-0.06, FRONT - 0.04], [-0.06, BED]]]
      : [[[0.02, FRONT], [0.01, FRONT + 0.022], [-0.008, FRONT + 0.022], [-0.022, FRONT - 0.01], [-0.085, FRONT - 0.03]], [[-0.085, FRONT - 0.03], [-0.09, FRONT - 0.012], [-0.112, FRONT - 0.012], [-0.125, FRONT - 0.055]], [[-0.125, FRONT - 0.055], [-0.185, FRONT - 0.075], [-0.2, FRONT - 0.085], [-0.2, BED]]];
    orders.forEach((p, i) => { kit.material = fresh ? (i === 1 ? fresh.rib : fresh.mould) : ['rubbleDark', 'stoneOld', 'carvedAncaDark'][i]; run(f, line, near ? p : [p[0], p[p.length >> 1], p[p.length - 1]]); });
  }
  // the little pointed hood over the Virgin on two brackets
  kit.material = fresh?.mould ?? 'rubbleDark';
  const hood: P2[] = [[1.785, 1.39], [1.79, 1.5], [1.83, 1.6], [1.925, 1.71], [2.02, 1.6], [2.06, 1.5], [2.065, 1.39]];
  run(f, hood, [[0.015, FRONT], [0.005, FRONT + 0.03], [-0.015, FRONT + 0.03], [-0.03, FRONT + 0.005], [-0.065, FRONT + 0.004], [-0.07, FRONT]]);
  kit.material = 'stoneDark'; { const p: P2[] = [[1.855, 1.4], [1.86, 1.5], [1.925, 1.615], [1.99, 1.5], [1.995, 1.4]]; for (let i = 1; i + 1 < p.length; i++) kit.tri(f.at(...p[0], FRONT + 0.004), f.at(...p[i], FRONT + 0.004), f.at(...p[i + 1], FRONT + 0.004), f.out); }
  kit.material = stone; if (near) for (const u of [1.805, 2.045]) arm(f, [[u, 1.33, FRONT, 0.008, 0.01], [u, 1.37, FRONT + 0.02, 0.026, 0.028], [u, 1.4, FRONT + 0.02, 0.032, 0.034], [u, 1.415, FRONT + 0.01, 0.03, 0.03]], 3, 6);
  // the shelf, the fluted band under the niches, the cornice
  run(f, [[0, -0.07], [wide, -0.07]], [[0, 0], [0.02, 0.14], [0.05, 0.21], [0.11, 0.21], [0.13, 0.17], [0.13, 0.02]]);
  for (const [a, b] of [[0.16, 1.4], [2.43, 3.48]]) { box(a, b, 0.06, 0.2, BED, 0.1); if (near) { const n = Math.round((b - a) / 0.052); kit.material = 'stoneDark'; for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; quad(x - 0.005, x + 0.005, 0.075, 0.075, 0.185, 0.101); } kit.material = stone; } }
  run(f, [[0, TOP], [wide, TOP]], near ? [[0, FRONT], [0.01, 0.2], [0.035, 0.205], [0.05, 0.17], [0.1, 0.165], [0.13, 0.19], [0.17, 0.25], [0.2, 0.26], [0.25, 0.26], [0.25, 0]] : [[0, FRONT], [0.03, 0.2], [0.1, 0.165], [0.2, 0.26], [0.25, 0.26], [0.25, 0]]);
  // the arms of the kingdom on the left, those of the town on the right, each on a board
  for (const [a, b, y0, y1] of [[0.385, 1.25, 0.2, 1.135], [2.565, 3.3, 0.2, 1.05]]) { kit.material = stone; box(a, b, y0, y1, BED, 0.055); run(f, [[a, y1], [b, y1]], [[-0.01, 0.055], [-0.005, 0.1], [0.02, 0.1], [0.025, BED]]); }
  kit.material = stone; kingsArms(f, 0.815, 0.22, 0.055, fresh ? { ...KING, tone: fresh.king } : { ...KING, tone: { field: 'rubbleGrey', border: 'rubbleGrey', castle: 'stoneOld', quina: 'carvedAncaDark', bezant: 'stoneOld' } }, near);
  townLady(f, 2.932, 0.245, 0.055, near, fresh?.lady);
  // the Virgin on her block
  kit.material = fresh ? stone : 'carvedAncaDark'; box(1.7, 2.12, 0.05, 0.21, BED, 0.2); box(1.72, 2.1, 0.21, 0.385, BED, 0.18);
  madonna(f, 1.915, 0.385, BED, 0.84, { crowned: true, branch: true, hem: 0.16, slim: 0.94, tone: fresh?.virgin }, near);
  kit.material = keep;
}

/** The three older stones under the relief: low, worn, black with the soot of the lamps. They were under plaster in the 19th century and show again on a photograph of 1964. */
export function olderStones(f0: Face, left: number, foot: number, detail: Detail) {
  if (detail) return;
  const f = placed(f0, left, foot), { kit } = f, keep = kit.material, slab = (a: number, b: number, y0: number, y1: number) => plate(f, [[a + 0.02, y0], [b - 0.01, y0 + 0.01], [b, y1 - 0.02], [a, y1]], [(a + b) / 2, (y0 + y1) / 2], 0, 0.012);
  kit.material = 'stoneDark'; slab(0.24, 1.24, 6.77, 7.29); slab(2.3, 3.16, 6.77, 7.29); kit.material = 'stoneAncaOld'; slab(1.47, 2.2, 6.77, 7.66);
  // the serpent: a wave from its rolled tail to a small pointed head
  kit.material = 'rubbleGrey'; const s = placed(f, 0.24, 6.77, 0.012);
  arm(s, [[0.3, 0.36, 0, 0.012, 0.014], [0.2, 0.37, 0, 0.032, 0.024], [0.1, 0.31, 0, 0.044, 0.028], [0.07, 0.2, 0, 0.05, 0.03], [0.14, 0.12, 0, 0.05, 0.03], [0.26, 0.13, 0, 0.048, 0.03], [0.36, 0.22, 0, 0.046, 0.03], [0.46, 0.25, 0, 0.044, 0.03], [0.55, 0.17, 0, 0.042, 0.03], [0.66, 0.12, 0, 0.04, 0.03], [0.75, 0.18, 0, 0.036, 0.028], [0.82, 0.26, 0, 0.03, 0.026], [0.88, 0.245, 0, 0.034, 0.028], [0.94, 0.2, 0, 0.008, 0.01]], 26, 6);
  // the beast: it goes to the left, its tail laid over its back
  const b = placed(f, 2.3, 6.77, 0.012);
  arm(b, [[0.07, 0.3, 0, 0.014, 0.014], [0.12, 0.33, 0, 0.034, 0.026], [0.18, 0.35, 0, 0.045, 0.03], [0.26, 0.31, 0, 0.064, 0.032], [0.38, 0.285, 0, 0.066, 0.034], [0.5, 0.32, 0, 0.068, 0.036], [0.58, 0.33, 0, 0.062, 0.036], [0.63, 0.3, 0, 0.02, 0.018]], 12, 7);
  for (const p of [[[0.27, 0.27, 0, 0.034, 0.024], [0.285, 0.16, 0, 0.018, 0.018], [0.28, 0.06, 0, 0.015, 0.016], [0.25, 0.045, 0, 0.012, 0.012]], [[0.56, 0.29, 0, 0.044, 0.026], [0.54, 0.19, 0, 0.022, 0.02], [0.53, 0.09, 0, 0.016, 0.016], [0.495, 0.075, 0, 0.012, 0.012]], [[0.6, 0.28, 0.004, 0.036, 0.024], [0.615, 0.18, 0, 0.022, 0.02], [0.605, 0.08, 0, 0.016, 0.016], [0.575, 0.065, 0, 0.012, 0.012]], [[0.62, 0.35, 0, 0.014, 0.014], [0.635, 0.43, 0, 0.014, 0.014], [0.56, 0.47, 0, 0.014, 0.014], [0.42, 0.44, 0, 0.014, 0.014], [0.31, 0.43, 0, 0.016, 0.016], [0.27, 0.46, 0, 0.026, 0.02], [0.24, 0.445, 0, 0.008, 0.01]], [[0.16, 0.37, 0, 0.012, 0.014], [0.18, 0.43, 0, 0.014, 0.012], [0.2, 0.46, 0, 0.004, 0.005]]] as [number, number, number, number, number][][]) arm(b, p, p.length > 5 ? 12 : 4, 5);
  kit.material = keep;
}
