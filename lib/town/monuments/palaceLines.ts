import { MeshKit, v3, type Ground } from './modernParts.ts';

// The sides of the Paço das Escolas are not square to one another. São Pedro, the Porta Férrea, the pavilion at the corner, the great hall
// with its gallery and the west front are drawn straight, off the measured fronts of SIPA (DES.00041345-41363), and then laid on their true lines: the plans DES.00041334 and 41335
// and the laser survey of 2024 (dossiers/palace-lines.md). Lengths along the fronts and all heights stay; only the depth is narrowed.
type Lay = (x: number, z: number) => [number, number];
type Line = readonly (readonly [number, number])[];
/** x of the wall towards the court, and of the wall towards the street as the gate has it, by z in the palace's frame. */
const COURT: Line = [[-87.7, 31], [-77.3, 32.5], [2.6, 34.9]], STREET: Line = [[-87.7, 41.7], [-77.3, 42.8], [2.6, 44.6]];
const PAVILION_COURT: Line = [[-114, 29], [-87.6, 31.4]], PAVILION_STREET: Line = [[-114, 43.6], [-87.6, 46.8]];
const on = (line: Line, z: number) => {
  let i = 1; while (i < line.length - 1 && z > line[i][0]) i++;
  const [[a, p], [b, q]] = [line[i - 1], line[i]];
  return p + (q - p) * (z - a) / (b - a);
};
/** Between the two walls the depth is scaled. What stands out before a wall keeps its own depth. */
const across = (x: number, w0: number, w1: number, to0: number, to1: number) => x <= w0 ? to0 + x - w0 : x >= w1 ? to1 + x - w1 : to0 + (x - w0) * (to1 - to0) / (w1 - w0);
/** São Pedro, from 32.4 to 45.9 as drawn, and the gate, from 32.4 to 45.4. */
export const layWing: Lay = (x, z) => {
  if (x >= 32.4 && x <= 45.4) return [across(x, 32.4, 45.4, on(COURT, z), on(STREET, z)), z];
  // What stands out goes square to its wall, as the carving set on it does.
  const line = x < 32.4 ? COURT : STREET, d = x < 32.4 ? x - 32.4 : x - 45.4, m = on(line, z + 0.05) - on(line, z - 0.05), k = m * 10, n = Math.hypot(1, k);
  return [on(line, z) + d / n, z - d * k / n];
};
/** The pavilion, from 32.4 to 47.4 as drawn; its north end is askew too. */
export const layPavilion: Lay = (x, z) => {
  const to = across(x, 32.4, 47.4, on(PAVILION_COURT, z), on(PAVILION_STREET, z));
  return [to, z + 0.1 * (to - 30) * Math.max(0, (-87.6 - z) / 26.4)];
};
/** How far the great hall's front runs back for each metre to the west; the Via Latina before it is turned by as much. */
export const NORTH = 0.056;
/** The great hall, from z -116.6 to -100.4 as drawn, and the range east of it, from x 7 and z -115.6. Along each front the line is one straight one:
 *  a bend within a wall would put its windows behind it. */
const north = (south: number, back: number, deep: number): Lay => (x, z) => {
  const east = Math.max(0, x - 7) / 29, s = south - 0.3 * east, n = back - 0.3 * east;
  return [x, z + NORTH * x + s + (n - s) * Math.min(1, Math.max(0, (-100.4 - z) / deep))];
};
export const layNorth = north(-0.45, 1.3, 16.2), layNorthEast = north(-0.45, 0, 15.2);
/** The ranges round the small court: the west front from x -71 as drawn, the court front from -31. The court itself stays. */
export const layWest: Lay = (x, z) => [x < -55 ? -55 + (x + 55) * (on([[-121.2, -73.5], [-73.8, -70.8]], z) + 55) / -16 : x > -43.4 ? -43.4 + (x + 43.4) * (on([[-121.2, -30], [-98, -30.1], [-75, -31]], z) + 43.4) / 12.4 : x, z];
/** Draws in the straight frame and lays it on the true lines. */
export function laid(kit: MeshKit, lay: Lay, ground: Ground, draw: (kit: MeshKit, ground: Ground) => void) {
  const own = new MeshKit();
  draw(own, (x, z) => ground(...lay(x, z)));
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), at = (i: number) => { const [x, z] = lay(p.getX(i), p.getZ(i)); return v3(x, p.getY(i), z); };
    kit.material = matter;
    for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
  }
}
/** By how many degrees a front turns from the straight one, about the point (x, z) of it. */
export const lean = (x: number, z: number) => Math.atan(on(x < 39 ? COURT : STREET, z + 0.5) - on(x < 39 ? COURT : STREET, z - 0.5)) * 180 / Math.PI;
/** The passage of the Porta Férrea runs square to its fronts, so its court end lies south of the street end: the plan DES.00041334 shows it, and the laser
 *  of 2024 finds the cornice and the statue of the court portal about z -81.1, the gap in the street eaves behind the other statue at -82.6. */
export const GATE_AXIS = { street: -82.5, court: -81.1 };
/** What is drawn along z -82.5, laid along the passage. */
export const layGate: Lay = (x, z) => [x, z + (GATE_AXIS.court - GATE_AXIS.street) * (45.4 - x) / 13];
/** Footprints in the palace's frame. */
export const eastFootprints = () => {
  const ring = (lay: Lay, [x0, z0, x1, z1]: readonly number[]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => lay(x, z));
  return { wing: ring(layWing, [32.4, -77.4, 45.9, 2.6]), pavilion: ring(layPavilion, [32.4, -114, 47.4, -87.6]), jambs: [
    // the passage crosses the wing a little aslant, the ends of the wing do not
    [[32.4, -80.6 + GATE_AXIS.court - GATE_AXIS.street], [45.4, -80.6], [45.4, -77.3], [32.4, -77.3]].map(([x, z]) => layWing(x, z)),
    [[32.4, -87.7], [45.4, -87.7], [45.4, -84.4], [32.4, -84.4 + GATE_AXIS.court - GATE_AXIS.street]].map(([x, z]) => layWing(x, z)),
    // the openings are narrower than the passage behind them
    ...[32.4, 44.75].flatMap((x) => [[-81.22, -80.6], [-84.4, -83.78]].map(([a, b]) => ring((u, v) => layWing(u, v + (x < 39 ? GATE_AXIS.court - GATE_AXIS.street : 0)), [x, a, x + 0.65, b])))] };
};
