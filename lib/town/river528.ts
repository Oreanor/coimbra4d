import type { House, P } from './city.ts';
import { onFloor } from './sameFloor.ts';
import { plan } from './surveyKit.ts';

// Avenida Emídio Navarro and Rua da Alegria, the houses behind the first row, 2026: ticket 528.
// Nobody sees them from a street. Their roofs and grounds are off the laser survey of 2024, their windows are a guess.
// See dossiers/today/avenida-emidio-navarro/river-528.md.

const plain = (h: House) => !h.front && !h.lidar && !h.streetWalls && !h.adjoining;
/** Another side of the plan becomes the front, on a floor of its own; what the ground does beside the walls goes along. */
const turned = (h: House, edge: number, floor: number, joined: [boolean, boolean]): House => {
  const r = h.outline!, outline = [...r.slice(edge), ...r.slice(0, edge)] as P[], [a, b] = outline, x = b[0] - a[0], z = b[1] - a[1], w = Math.hypot(x, z);
  const up = (v: number) => Math.round((v + h.floor - floor) * 100) / 100, land = h.land && [...h.land.slice(edge), ...h.land.slice(0, edge)].map((v) => Array.isArray(v) ? v.map(up) : up(v));
  return { ...h, outline, floor, joined, w, d: Math.max(...r.map((p) => Math.abs((p[0] - a[0]) * z - (p[1] - a[1]) * x) / w)), at: [a[0] + x / 2, a[1] + z / 2], turn: (Math.atan2(-z, -x) * 180 / Math.PI + 360) % 360, ...(land && { land }) };
};
/** Two slopes that meet over the length of the plan. */
const gable = (r: P[], [one, y1, k1]: readonly [number, number, number], [two, y2, k2]: readonly [number, number, number]) => ({ slopes: [plan(r, one).pitch(y1, k1), plan(r, two).pitch(y2, k2)], groups: [[0, 1]] });

export const river528House = (h: House): House => {
  if (!h.outline || !plain(h)) return h;
  switch (h.seed) {
    // 2094. Dug into the hill: its back stands in the slope up to the eaves, its front in the yard on the west, at 22.2.
    case 1194232369: {
      if (h.outline.length !== 4 || !onFloor(h, 30.41)) return h;
      const t = turned(h, 2, 22.35, [false, true]);
      return { ...t, floors: 3, lidar: { eaves: 29.6, ridge: 31.7, compound: gable(t.outline!, [0, 30.3, 0.385], [2, 29.55, 0.34]) } };
    }
    // 2785. Forsaken among trees: one storey to the hill, one more under it to the valley.
    case 42747865: {
      if (h.outline.length !== 6 || !onFloor(h, 36.93)) return h;
      return { ...h, floors: 1, lidar: { eaves: 41, ridge: 43, compound: gable(h.outline, [0, 41, 0.39], [4, 41, 0.4]) } };
    }
    // 6658. One storey in a garden.
    case 447773068: {
      if (h.outline.length !== 4 || !onFloor(h, 71.29)) return h;
      return { ...h, floors: 1, lidar: { eaves: 74.9, ridge: 76.1, compound: gable(h.outline, [0, 74.9, 0.37], [2, 74.9, 0.36]) } };
    }
  }
  return h;
};
