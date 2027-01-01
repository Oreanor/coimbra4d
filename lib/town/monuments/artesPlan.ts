// The College of Arts as the hospitals left it, in metres from the middle of its south front, x to the right from the square, z towards it, heights over
// 108.2 m. Measured on the laser survey of July 2024; what stood by 1933 is on the hospitals' general plan of that year (gaps1-324).
type Box = readonly [number, number, number, number];
type P = [number, number];
/** The court to the feet of the columns: its northern range is the deeper one. */
export const YARD: Box = [-21.3, -54.2, 21.3, -16.7];
export const WALK = 4.1, DECK = 6.65, SPRING = 3.5;
/** After the plan of 1933: the pavilion in the court (in it by the air views of the 1940s) and the bay behind the north range. */
export const LATER = 1940;
/** The roof over the northern gallery is still whole on air views of the 1960s and gone on the survey of 2024. */
export const TERRACE = 1988;
export const PAVILION: Box = [-21.3, -38.6, -12.8, -29.3], BAY: Box = [-20.7, -76.4, -2.4, -71.4];
/** The eastern block with its canted end, and the lower part between it and the old college. */
export const BLOCK: P[] = [[46.5, 1.7], [49.3, 6.2], [54.8, 6.2], [57.5, 3], [57.5, -25.5], [46.5, -25.5]];
export const infill = (year: number): Box => [38, year < LATER ? -27 : -33.6, 46.5, -13.2];
export const WING: Box = [46.6, -33.2, 52.3, -21];
/** The range across the lower part, with a roof of its own. */
export const ACROSS: Box = [38, -20.2, 46.5, -13.9];
/** The yard under the east front behind its wall (E4 on the plan of 1933), a terrace on the survey; its northern end is higher there. */
/** A narrow bay on the east front, up to the eaves. */
export const STAIR: Box = [38, -44.2, 40.7, -39.3];
export const YARD_LOW: P[] = [[38, -26], [38, -48.3], [45.4, -48.3], [45.4, -38.6], [49.2, -38.6], [49.2, -26]];
export const YARD_HIGH: P[] = [[38, -60.6], [39.4, -60.6], [45.4, -48.3], [38, -48.3]];
/** Where the columns stand along half a side: the two in the middle are farther apart. */
export function columns(half: number) {
  const mid = 2.1, end = half - 0.22, n = Math.round((end - mid) / 2.75), s = (end - mid) / n, one = Array.from({ length: n + 1 }, (_, i) => mid + i * s);
  return [...one.map((u) => -u).reverse(), ...one];
}
export function supports(year: number): Box[] {
  const [l, t, r, b] = YARD, out: Box[] = [], q = 0.47, X = (l + r) / 2, Z = (t + b) / 2;
  for (const u of columns((r - l) / 2)) for (const z of [t - 0.22, b + 0.22]) out.push([X + u - q, z - q, X + u + q, z + q]);
  for (const u of columns((b - t) / 2)) for (const x of [l - 0.22, r + 0.22]) out.push([x - q, Z + u - q, x + q, Z + u + q]);
  return year >= LATER ? [...out, PAVILION] : out;
}
export const bodies = (year: number): Box[] => [[-38, -72, 38, 0], [38, -13.2, 46.5, 0], infill(year), ...(year >= LATER ? [BAY, WING] : [])];

/** Before the hospitals: where the single columns stand along half a side, off the plan and the court's elevations of 1868. One at each corner and another a metre
 * from it, then one every 2.1 to 2.2 m; on the sides along the square (`wide`) two pairs leave a way of 4 m in the middle. */
export function oldColumns(half: number, wide: boolean) {
  const end = half + 0.25, next = end - 1, from = wide ? 3.05 : 0, n = Math.round((next - from) / 2.15), one: number[] = [];
  if (wide) { one.push(2.05); for (let i = 0; i <= n; i++) one.push(from + (next - from) * i / n); } else { const m = Math.round(next * 2 / 2.15); for (let i = 0; i <= m; i++) { const u = -next + next * 2 * i / m; if (u > 0.01) one.push(u); } }
  one.push(end);
  const out = [...one.map((u) => -u).reverse(), ...one];
  return wide || Math.round(next * 2 / 2.15) % 2 ? out : [...out.slice(0, out.length / 2), 0, ...out.slice(out.length / 2)];
}
