// The ground plan of Santa Rita, shared by its model (santaRita.ts) and by the walls a walker meets (solids.ts): metres from the middle of
// the front of its record, z to the street, before the turn of 1.9 degrees by which the house stands off that front.
export type P = [number, number];
export const TURN = 1.9 * Math.PI / 180, REBUILT = 1944;
export const NORTH = -19.7, SOUTH = 29.4, FRONT = 1.5, REAR = -12.2, END = -26.6, SET = -1;
export const YARD = 4.1, TERRACE = 3.8, BACK = -38;
export const chapel: P[] = [[-26.4, -0.5], [NORTH, -0.8], [NORTH, -14.6], [-20.6, -15.4]];
/** The edge of the ground before the south wing: a pointed garden until the works of 1944-49, a curve since. */
export function terraceEdge(year: number, n = 12): P[] {
  if (year < REBUILT) return [[SOUTH, -9.8], [37.5, -12.2], [49.5, -17.3], [37.5, -32.9], [37.5, BACK]];
  return [[SOUTH, -16.3], ...Array.from({ length: n + 1 }, (_, i): P => {
    const t = i / n, q = 1 - t, a = q ** 3, b = 3 * q * q * t, c = 3 * q * t * t, d = t ** 3;
    return [a * 35 + b * 45 + c * 52.5 + d * 57.5, a * -16.7 + b * -17.5 + c * -25 + d * BACK];
  })];
}
/** From the house's own frame into that of its record. */
export const turned = ([x, z]: P): P => [x * Math.cos(TURN) + z * Math.sin(TURN), z * Math.cos(TURN) - x * Math.sin(TURN)];
const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** What stands, in the frame of the record. The yard is reached only through the house. */
export function ritaRings(year: number): P[][] {
  return [
    box(NORTH, REAR, SOUTH, FRONT), year < REBUILT ? chapel : box(END, REAR, NORTH, SET), box(16.9, -34.6, SOUTH, REAR), box(NORTH, -37, -7.7, REAR),
    [[-31.2, -32], [-28.4, -42.1], [-16, -38.7], [NORTH, -21.4], [-31.2, -24.6]] as P[],
  ].map((r) => r.map(turned));
}
/** The top of the terrace, and the wall round its edge. */
export const ritaTerrace = (year: number): P[] => [[SOUTH, BACK] as P, ...terraceEdge(year)].map(turned);
export function ritaWalls(year: number): P[][] {
  const e = terraceEdge(year), w = 0.45;
  return e.slice(1).map((b, i) => {
    const a = e[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * w, nz = -(b[0] - a[0]) / l * w;
    return [a, b, [b[0] + nx, b[1] + nz] as P, [a[0] + nx, a[1] + nz] as P].map(turned);
  });
}
