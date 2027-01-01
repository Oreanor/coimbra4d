import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { GroundCut } from './groundCut.ts';
import type { House, P } from './city.ts';

// The front yards of nos 2 and 4, Travessa da Rua do Milagre das Rosas, and the open canopy against the gable of no 2, 2026 (ticket 1167).
// By two frames of the Street View of March 2022, laid on the fronts by their windows, and the laser of 2024: before no 2 a light well 1.5 m wide along the wall,
// its floor a metre under a terrace; before no 4 a sunk yard to the left of the landing of the door. The drawn land runs level there: it is left out in the three hollows.
// GUESSED: the floor of the yard of no 4 past what the laser sees, and the walls round it. Metres from the forum, heights over the sea.
// See dossiers/today/travessa-da-rua-do-milagre-das-rosas/1167.md.
type Kit = MeshKit;
const UP = new Vector3(0, 1, 0), DOWN = new Vector3(0, -1, 0), v = (x: number, y: number, z: number) => new Vector3(x, y, z);
/** The line of the fronts, the inner and the outer face of the wall on the lane. */
const FRONT = 1037.3, IN = 1040.52, OUT = 1040.7;
const WELL = { x0: -1073.1, x1: -1067.5, z1: 1038.8, floor: 92.92 }, TERRACE = { x1: -1066.6, y: 93.9 };
const PATH = { x0: -1075.5, x1: -1073.1, y: 94.02 }, POCKET = { z1: 1038.6, floor: 93.1 };
const YARD = { x0: -1084.72, x1: -1079.45, floor: 92.3 }, LANDING = { x1: -1076.69, y: 94.06 };

const ring = (x0: number, x1: number, z0: number, z1: number): [P, P, P, P] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const milagreCuts: readonly GroundCut[] = [
  { from: 2026, to: 9999, above: WELL.floor - .05, ring: ring(WELL.x0 + .03, WELL.x1 - .02, FRONT - .2, WELL.z1 - .03) },
  { from: 2026, to: 9999, above: POCKET.floor - .05, ring: ring(-1076.57, PATH.x0 - .03, FRONT - .2, POCKET.z1 - .03) },
  { from: 2026, to: 9999, above: YARD.floor - .05, ring: ring(YARD.x0 + .03, YARD.x1 - .03, FRONT - .2, IN + .03) },
];

const box = (kit: Kit, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, top = '') => {
  kit.quad(v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1), v(0, 0, 1)); kit.quad(v(x0, y0, z0), v(x1, y0, z0), v(x1, y1, z0), v(x0, y1, z0), v(0, 0, -1));
  kit.quad(v(x0, y0, z0), v(x0, y0, z1), v(x0, y1, z1), v(x0, y1, z0), v(-1, 0, 0)); kit.quad(v(x1, y0, z0), v(x1, y0, z1), v(x1, y1, z1), v(x1, y1, z0), v(1, 0, 0));
  if (top) kit.material = top; kit.quad(v(x0, y1, z0), v(x1, y1, z0), v(x1, y1, z1), v(x0, y1, z1), UP);
};
const floor = (kit: Kit, x0: number, x1: number, z0: number, z1: number, y: number) => kit.quad(v(x0, y, z0), v(x1, y, z0), v(x1, y, z1), v(x0, y, z1), UP);
/** A window of the cellar in the front: a white frame on the wall, two lights. */
const light = (kit: Kit, x: number, half: number, y0: number, y1: number, detail: number, leaves = 2) => {
  kit.material = 'white'; box(kit, x - half - .07, x + half + .07, FRONT, FRONT + .04, y0 - .07, y1 + .12);
  kit.material = 'glass'; const w = 2 * half / leaves;
  for (let i = 0; i < leaves; i++) { const a = x - half + w * i + .04, b = a + w - .08; kit.quad(v(a, y0 + .04, FRONT + .045), v(b, y0 + .04, FRONT + .045), v(b, y1 - .02, FRONT + .045), v(a, y1 - .02, FRONT + .045), v(0, 0, 1)); }
  if (!detail) { kit.material = 'stoneOld'; box(kit, x - half - .14, x + half + .14, FRONT, FRONT + .09, y0 - .13, y0 - .07); }
};
/** The foot of a front that stands in a hollow, down to its floor. */
const footing = (kit: Kit, x0: number, x1: number, y0: number, y1: number) => { kit.material = 'white'; box(kit, x0, x1, FRONT - .1, FRONT + .012, y0 - .3, y1); };

export const yardOf2 = (kit: Kit, detail: number) => {
  footing(kit, WELL.x0, WELL.x1, WELL.floor, 94.1); footing(kit, -1076.6, PATH.x0, POCKET.floor, 94.1);
  kit.material = 'concrete'; floor(kit, WELL.x0, WELL.x1, FRONT, WELL.z1, WELL.floor); floor(kit, -1076.6, PATH.x0, FRONT, POCKET.z1, POCKET.floor);
  // where the well ends at the side yard the land is higher
  kit.quad(v(WELL.x1, WELL.floor - .1, FRONT - .1), v(WELL.x1, WELL.floor - .1, WELL.z1), v(WELL.x1, 93.62, WELL.z1), v(WELL.x1, 93.5, FRONT - .1), v(-1, 0, 0));
  // the terrace with its edge over the well, the paved path to the door a little higher, the hollow before the small window at its left
  kit.material = 'white'; box(kit, WELL.x0, TERRACE.x1, WELL.z1, IN + .02, WELL.floor - .3, TERRACE.y, 'limeCream');
  kit.material = 'white'; box(kit, PATH.x0, PATH.x1, FRONT, IN + .02, WELL.floor - .3, PATH.y, 'paving');
  kit.material = 'white'; box(kit, -1076.6, PATH.x0, POCKET.z1, IN + .02, WELL.floor - .3, PATH.y, 'paving');
  light(kit, -1071.55, .42, 93.05, 93.78, detail); light(kit, -1069.2, .42, 93.05, 93.78, detail); light(kit, -1075.85, .25, 93.3, 93.72, detail, 1);
};
export const yardOf4 = (kit: Kit, detail: number) => {
  footing(kit, YARD.x0, YARD.x1, YARD.floor, 94.1);
  kit.material = 'concrete'; floor(kit, YARD.x0, YARD.x1, FRONT, IN, YARD.floor);
  kit.material = 'white'; box(kit, YARD.x0 - .1, YARD.x0 + .05, FRONT, OUT, YARD.floor - .3, 94.5); box(kit, YARD.x0, YARD.x1, IN - .005, OUT - .01, YARD.floor - .3, 93.5);
  kit.material = 'white'; box(kit, YARD.x1, LANDING.x1, FRONT, IN + .02, YARD.floor - .3, LANDING.y, 'paving');
  light(kit, -1082.9, .42, 93.1, 93.8, detail); light(kit, -1081, .42, 93.1, 93.8, detail);
  // the rail along the edge of the landing: three bars between two posts
  kit.material = 'ironWhite'; const x = YARD.x1 + .05;
  for (const z of detail < 2 ? [FRONT + .1, (FRONT + IN) / 2, IN - .15] : [FRONT + .1, IN - .15]) box(kit, x - .02, x + .02, z - .02, z + .02, LANDING.y, LANDING.y + .9);
  for (const h of detail < 2 ? [.3, .6, .9] : [.9]) box(kit, x - .018, x + .018, FRONT + .1, IN - .15, LANDING.y + h - .04, LANDING.y + h);
};

// ---- 8427: the canopy over the yard behind the gable ----
/** Its corners by the map, which the laser confirms: north-west at the gable, south-west at the gable, south-east and north-east over the wall on the street. */
const NW: P = [-1067.72, 1028.3], SW: P = [-1067.45, 1032.45], SE: P = [-1064.2, 1032.75], NE: P = [-1063.3, 1028.6];
export const SHED8427 = { seed: 544936570, high: 95.22, low: 95.02, ring: [NW, SW, SE, NE] as P[] } as const;
export const isMilagreCanopy = (h: House, year: number) => year === 2026 && h.seed === SHED8427.seed && h.outline?.length === 4;
/** Over the house at `s` from the gable to the street, `t` from north to south. */
const over = (s: number, t: number): P => { const c = (k: 0 | 1) => (NW[k] * (1 - s) + NE[k] * s) * (1 - t) + (SW[k] * (1 - s) + SE[k] * s) * t; return [c(0), c(1)]; };
const wallTop = (z: number) => 94 + (z - 1030) * .1;
const POSTS: readonly P[] = [[.95, .97], [.95, .03], [.03, .03]];
export const milagreCanopySolids = () => ({ posts: POSTS.map(([s, t]) => { const [x, z] = over(s, t); return ring(x - .08, x + .08, z - .08, z + .08) as P[]; }) });
export const milagreCanopy = (kit: Kit, h: House, detail: number, ground?: (x: number, z: number) => number) => {
  // the yard from the terrace to the gate, cemented, on the land as it is drawn
  const land = (x: number, z: number) => (ground?.(x, z) ?? h.floor) + .06, east = (z: number) => -1063.5 - (z - 1028) * .18;
  kit.material = 'concrete';
  for (let z = 1028.1; z < 1040; z += 1.5) { const q = Math.min(z + 1.5, 1040); for (let i = 0; i < 2; i++) { const x = (k: number, w: number) => -1067.6 + (east(w) + 1067.6) * k / 2; kit.quad(v(x(i, z), land(x(i, z), z), z), v(x(i + 1, z), land(x(i + 1, z), z), z), v(x(i + 1, q), land(x(i + 1, q), q), q), v(x(i, q), land(x(i, q), q), q), UP); } }
  const { high, low } = SHED8427, y = (s: number) => high + (low - high) * s, at = (s: number, t: number, d = 0) => { const [x, z] = over(s, t); return v(x, y(s) + d, z); };
  // sheet folded along the fall, green edges
  const n = detail === 0 ? 34 : 1, fold = (i: number) => n === 1 ? 0 : i % 2 ? .035 : 0;
  for (let i = 0; i < n; i++) for (const [side, drop] of [[UP, 0], [DOWN, -.012]] as const) { kit.material = side === UP ? 'panelBrown' : 'limeAsh'; kit.quad(at(0, i / n, fold(i) + drop), at(1, i / n, fold(i) + drop), at(1, (i + 1) / n, fold(i + 1) + drop), at(0, (i + 1) / n, fold(i + 1) + drop), side); }
  kit.material = 'ironGreen';
  const beam = (a: Vector3, b: Vector3, w: number, h: number) => { const q = b.clone().sub(a).setY(0).normalize(), m = v(-q.z, 0, q.x).multiplyScalar(w / 2);
    for (const s of [1, -1]) { const o = m.clone().multiplyScalar(s); kit.quad(a.clone().add(o).setY(a.y - h), b.clone().add(o).setY(b.y - h), b.clone().add(o), a.clone().add(o), o); }
    kit.quad(a.clone().add(m).setY(a.y - h), b.clone().add(m).setY(b.y - h), b.clone().sub(m).setY(b.y - h), a.clone().sub(m).setY(a.y - h), DOWN); kit.quad(a.clone().add(m), b.clone().add(m), b.clone().sub(m), a.clone().sub(m), UP);
    for (const [p, s] of [[a, -1], [b, 1]] as const) kit.quad(p.clone().add(m).setY(p.y - h), p.clone().sub(m).setY(p.y - h), p.clone().sub(m), p.clone().add(m), q.clone().multiplyScalar(s)); };
  beam(at(1, 0, .02), at(1, 1, .02), .12, .12); beam(at(0, 1, .01), at(1, 1, .01), .05, .1); beam(at(0, 0, .01), at(1, 0, .01), .05, .1);
  for (const [s, t] of POSTS) { const [x, z] = over(s, t); box(kit, x - .035, x + .035, z - .035, z + .035, s > .5 ? wallTop(z) - .1 : 92.4, y(s) - .05); }
  // the pipe from the gutter down the street side of the wall
  { const [x, z] = over(1, .99); box(kit, x + .02, x + .1, z - .04, z + .04, 92.6, y(1) - .08); }
  // the flue of the hearth under it
  const [fx, fz] = over(.55, .42); kit.material = 'concrete'; box(kit, fx - .22, fx + .22, fz - .22, fz + .22, 92.4, high + .1); kit.material = 'white'; box(kit, fx - .3, fx + .3, fz - .3, fz + .3, high + .1, high + .28); box(kit, fx - .36, fx + .36, fz - .36, fz + .36, high + .34, high + .4);
  if (detail < 2) for (const q of [-.24, .24]) box(kit, fx + q - .04, fx + q + .04, fz - .24, fz + .24, high + .28, high + .34);
  // the yard under it is closed to the passage by a gate of bars and a low wall
  kit.material = 'white'; box(kit, -1067.7, -1064.5, 1027.95, 1028.1, 92.2, 93.75);
  kit.material = 'iron'; const g0 = -1064.45, g1 = -1063.5, gz = 1028.02, g = 92.55;
  box(kit, g0, g1, gz - .012, gz + .012, g, g + .55); for (const t of [.55, 1.35]) box(kit, g0, g1, gz - .02, gz + .02, g + t, g + t + .04);
  if (detail < 2) for (let i = 0; i <= 8; i++) { const x = g0 + (g1 - g0) * i / 8; box(kit, x - .01, x + .01, gz - .01, gz + .01, g + .55, g + 1.5); }
};
