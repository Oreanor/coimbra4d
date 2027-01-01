// The entrance side and the cloister of São Jerónimo in metres from the record's own point, x to the right from the street, z towards it, heights over
// 105.40 m. Measured on the laser survey of July 2024 and set against A. A. da Costa Simões's plan of both floors (coimbra-456).
type Box = readonly [number, number, number, number];
/** The years of the hospital's works, R. Lobo 1999, pp. 148-151. The storey over the entrance is only dated by the campaign of 1918-32. */
export const OPERATING = 1922, TERRACE = 1924, RAISED = 1928;
/** Front of the entrance and of the cloister; the great stair stands farther out. */
export const FACE = 3.2, STAIR_FACE = 4.3;
export const HALL: Box = [-20.3, -4.2, -5.9, STAIR_FACE];
/** The range with the entrance runs from the street back to the dormitory. */
export const RANGE: Box = [-5.9, -14.6, 5.45, FACE];
export const ANNEX: Box = [-19.2, -10.9, -5.9, -4.2];
export const COURT: Box = [8.1, -12.35, 20.2, -2.35];
/** The walk to its back walls. */
export const WALK: Box = [5.45, -15.25, 22.3, 0.65];
export const DOOR: Box = [-0.95, -1.9, 0.95, FACE + 0.32], LINK: Box = [0.95, -1.9, 5.45, -0.55];
export const DOOR_TOP = 2.84, DECK = 11.15, OLD_EAVES = 13.3, HALL_EAVES = 13.5, EAVES = 17.4, RIDGE = 20;
/** In the dormitory's own frame: from here on its front keeps clear of the cloister. */
export const SETBACK = { from: 25, deep: 2 } as const;
/** Two pairs of arches to a side: the middles along half a side, half an arch, the shafts. */
export function arches(half: number) {
  const corner = 0.35, mid = 0.42, shaft = 0.17, a = (half - corner - mid - 4 * shaft) / 4, us: number[] = [], shafts: number[] = [];
  for (const s of [-1, 1]) for (const k of [0, 1]) us.push(s * (mid + shaft + a + k * 2 * (a + shaft)));
  for (const s of [-1, 1]) for (const k of [0, 1, 2]) shafts.push(s * (mid + shaft / 2 + (k ? shaft / 2 : 0) + k * 2 * (a + shaft) - (k === 2 ? shaft / 2 : 0)));
  return { us: us.sort((p, q) => p - q), a, shafts, mid, corner };
}
/** The arch without a breast wall, one to the street side and one opposite. */
export const gate = (side: number, i: number) => side % 2 === 0 && i === 1;
/** What stands between the walk and the court. */
export function supports(): Box[] {
  const [l, t, r, b] = COURT, out: Box[] = [], D = 0.5, sides = [[(l + r) / 2, t, 1, 0], [r, (t + b) / 2, 0, 1], [(l + r) / 2, b, 1, 0], [l, (t + b) / 2, 0, 1]] as const;
  sides.forEach(([cx, cz, ax], side) => {
    const half = (ax ? r - l : b - t) / 2, { us, a, mid } = arches(half), put = (u0: number, u1: number) => out.push(ax ? [cx + u0, side ? cz : cz - D, cx + u1, side ? cz + D : cz] : [side === 1 ? cx : cx - D, cz + u0, side === 1 ? cx + D : cx, cz + u1]);
    // facing the court the back side counts from the left, the front one from the right
    us.forEach((u, i) => { if (!gate(side, i)) put((side === 2 ? -u : u) - a, (side === 2 ? -u : u) + a); });
    put(-mid, mid);
    for (const s of [-1, 1]) put(Math.min(s * half, s * (half - 0.7)), Math.max(s * half, s * (half - 0.7)));
  });
  for (const [x, z] of [[l - D, t - D], [r, t - D], [l - D, b], [r, b]]) out.push([x, z, x + D, z + D]);
  return out;
}
export const footprint = (year: number): Box[] => [HALL, RANGE, [5.45, -15.6, 23, FACE], ...(year >= OPERATING ? [ANNEX] : [])];
