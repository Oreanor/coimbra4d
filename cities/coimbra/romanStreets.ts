import type { House } from '../../lib/town/city.ts';

// The streets of Aeminium a shop looks for custom on. In Conimbriga the shops are on the busy street, and the lanes beside and behind it have next to none
// (Correia 2013, pp. 241-242): an analogy, no shop of Aeminium was dug up. The lines are those of data/streets.json (tests/romanPortico.test.ts compares them).
type Line = { id: string; width: number; line: readonly (readonly [number, number])[] };
export const MAIN: readonly Line[] = [
  { id: 'decumanus-maximus-east', width: 6.5, line: [[-5, 48], [3.5, 51.8], [48.3, 34.5], [123.1, 17.9], [261.8, -13.9]] },
  { id: 'decumanus-maximus-west', width: 6.5, line: [[-12, 25], [-31, 21], [-61, 22.1]] },
  { id: 'decumanus-maximus-west-middle', width: 6.5, line: [[-61, 22.1], [-74.4, 21.4], [-150.5, 20.9], [-186.8, 26.2], [-248.7, 32.8]] },
  { id: 'decumanus-maximus-west-low', width: 6.5, line: [[-248.7, 32.8], [-262, 30], [-290, 24], [-328, 16]] },
  { id: 'cardo-maximus', width: 5, line: [[6, -96.8], [20.2, -55.1], [38, -42], [44.7, -34.1], [63.9, 24.9], [66, 45], [80.8, 126.2], [98.1, 179.6], [121.5, 248.7]] },
  { id: 'via-olisipo-bracara--20', width: 6, line: [[-346, 205], [-342, 173], [-334, 133], [-326, 68], [-328, 16], [-338, -71], [-348, -106], [-388.1, -208.6]] },
  { id: 'via-olisipo-bracara--20-alem', width: 6, line: [[-396.8, -231], [-407, -257], [-442, -293]] },
];

/** The open place before the forum, which the main street crosses: the busiest spot of all. */
export const SQUARE: Line = { id: 'forum-front-square', width: 0, line: [[-31, -10], [-20, -14], [0, 46], [-11, 50]] };

/** The main street a house has its front on, and how far along from the forum that is. */
export function mainStreet(h: Pick<House, 'at' | 'turn'>): { id: string; away: number } | undefined {
  const a = h.turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a), [hx, hz] = h.at; let best: { id: string; gap: number } | undefined;
  for (const { id, width, line } of MAIN) for (let i = 0; i + 1 < line.length; i++) {
    const [x, z] = line[i], dx = line[i + 1][0] - x, dz = line[i + 1][1] - z, t = Math.min(1, Math.max(0, ((hx - x) * dx + (hz - z) * dz) / (dx * dx + dz * dz)));
    const px = x + dx * t - hx, pz = z + dz * t - hz, l = Math.hypot(px, pz), gap = l - width / 2;
    if (gap < 4 && (px * nx + pz * nz) > 0.7 * l && (!best || gap < best.gap)) best = { id, gap };
  }
  for (const [i, [x, z]] of SQUARE.line.entries()) {
    const [bx, bz] = SQUARE.line[(i + 1) % 4], dx = bx - x, dz = bz - z, l = Math.hypot(dx, dz), t = ((hx - x) * dx + (hz - z) * dz) / l, gap = ((hx - x) * dz - (hz - z) * dx) / l;
    // (the ring runs so that the place lies on its left: a house outside it has a gap over nought and looks in)
    if (t > -1 && t < l + 1 && gap > -3 && gap < 4 && (nx * dz - nz * dx) / l < -0.7 && !best) best = { id: SQUARE.id, gap };
  }
  return best && { id: best.id, away: Math.hypot(hx, hz - 20) };
}
