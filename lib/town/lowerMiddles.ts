import type { House, P, RoofPart, RoofPlane } from './city.ts';

// Two houses with a part of the roof well below the rest, 2026 (tickets 100 and 112). Planes fitted to the DGT laser survey of 2024,
// edges from the CMC orthophoto of 2024. Dossiers: beco-da-boa-uniao/roof6187.md and travessa-da-rua-velha/roof2591.md
const from = (o: P, a: P, [e, s, y]: RoofPlane): RoofPlane => [e, s, y + e * (o[0] - a[0]) + s * (o[1] - a[1])];

export function lowerMiddles(h: House): House {
  const r = h.outline, front = h.front, profile = front?.profile;
  if (!r || !profile || profile.parts) return h;
  const a = r[0];
  if (h.seed === 2106338657 && a[0] === -323.6 && r.length === 10) { // 2591: a narrow south wing under its own ridge, two low rooms in the yard
    const on = (k: number): P => [r[2][0] + (r[2][0] - r[1][0]) * k, r[2][1] + (r[2][1] - r[1][1]) * k], step = on(0.69), back = on(1.3);
    const north: RoofPlane = [0.0789, 0.2961, 39.8], south: RoofPlane = [-0.0654, -0.2216, 34.27], low = [back, step, r[4], r[5], r[6]], hall = [step, r[2], r[3], r[4]];
    const parts: RoofPart[] = [
      { ring: [r[0], r[1], r[2], back, r[6], r[7], r[8], r[9]], edges: [0, 1, -1, -1, 6, 7, 8, 9], eaves: 33.7, ridge: 36.7, planes: [north, south], groups: [[0, 1]] },
      { ring: low, edges: [-1, -1, 4, 5, -1], eaves: 33, ridge: 34, planes: [from(back, a, [-0.0437, -0.3062, 29.73])] },
      { ring: hall, edges: [-1, 2, 3, -1], eaves: 26.7, ridge: 26.8, planes: [[0, 0, 26.75]] },
    ];
    return { ...h, front: { ...front, profile: { ...profile, parts } } };
  }
  const measured = profile.measured;
  if (h.seed === 748124351 && a[0] === -378.4 && measured) { // 6187: roofs on the two streets, a terrace with parapets inside, a high strip against 6186
    const [, , c, d] = r, along = (x: number): P => [x, c[1] + (d[1] - c[1]) * (x - c[0]) / (d[0] - c[0])], west = (z: number): P => [a[0] + (d[0] - a[0]) * (z - a[1]) / (d[1] - a[1]), z];
    const ne = along(-377.1), nw = along(-378.4), se: P = [-376.6, 62.3], sw = west(63.2), strip = west(61.3), corner: P = [-378.4, 60.9];
    const wall = (p: P, q: P, top: number) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[1] - p[1]) / l * 0.24, z = (p[0] - q[0]) / l * 0.24; return { ring: [p, q, [q[0] + x, q[1] + z], [p[0] + x, p[1] + z]] as P[], bottom: 32.5, top }; };
    const parts: RoofPart[] = [
      { ring: [r[0], r[1], r[2], ne, se, sw], edges: [0, 1, 2, -1, -1, 3], eaves: 32, ridge: 32.9, planes: [[-0.1215, -0.2538, 32.03], [-0.225, -0.0217, 33.1]], groups: [[0, 1]], caps: measured.roof.caps,
        masonry: [wall(ne, se, 33.5), wall(se, sw, 33.6)] },
      { ring: [nw, d, strip, corner], edges: [2, 3, -1, -1], eaves: 34.8, ridge: 35.2, planes: [[-0.02, -0.12, 35.15]] },
      { ring: [ne, nw, corner, strip, sw, se], edges: [2, -1, -1, 3, -1, -1], eaves: 32.8, ridge: 32.8, planes: [[0, 0, 32.8]], finish: 'gravel' },
    ];
    const { measured: _, ...rest } = profile;
    return { ...h, adjoining: [h.adjoining ?? [], measured.adjoining ?? []].flat(), front: { ...front, profile: { ...rest, eaves: 32, ridge: 32.9, parts } } };
  }
  return h;
}
