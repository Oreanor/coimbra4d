import { mercatorX, mercatorY, type TileId } from '../mercator.ts';

// Towns built of one local stone, new houses as well as old: their walls take its shades and their roofs are flat,
// instead of the painted houses under tiles that stand everywhere else. Inside an old town's walls the ground between
// the houses is paving, not lawn: OSM draws the houses and lanes of such a town and leaves the rest blank.

type LngLat = readonly [lng: number, lat: number];
export type StoneTown = {
  name: string;
  /** where its houses are of this stone */
  ring: readonly LngLat[];
  walls: readonly string[];
  roofs: readonly string[];
  /** the old town, paved from wall to wall */
  paved?: readonly LngLat[];
};

export const STONE_TOWNS: readonly StoneTown[] = [
  {
    // every front in the city has been faced with the pale local limestone since the building rules of 1918
    name: 'Jerusalem',
    ring: [[35.165, 31.735], [35.205, 31.722], [35.25, 31.728], [35.262, 31.775], [35.258, 31.82], [35.235, 31.848], [35.2, 31.84], [35.165, 31.8]],
    walls: ['#ead9b6', '#e3cda4', '#efe2c6', '#dcc49c', '#e8d0b0', '#f1e6d0', '#d9bf98', '#e6d6bb'],
    roofs: ['#d9ccb1', '#cfc3ab', '#e2d8c3', '#c9bda6', '#d6c4a6'],
    // the outer face of the walls of 1535–1542, less the Mount: its court keeps its lawns and trees
    paved: [[35.22758, 31.77666], [35.22750, 31.77660], [35.22775, 31.77651], [35.22766, 31.77639], [35.22783, 31.77629], [35.22762, 31.77562], [35.22786, 31.77554],
      [35.22776, 31.77454], [35.22766, 31.77453], [35.22782, 31.77350], [35.22774, 31.77349], [35.22774, 31.77291], [35.22950, 31.77290], [35.22974, 31.77282],
      [35.23077, 31.77294], [35.23150, 31.77315], [35.23148, 31.77323], [35.23234, 31.77336], [35.23253, 31.77401], [35.23324, 31.77428], [35.23356, 31.77475],
      [35.23577, 31.77504], [35.23567, 31.77558], [35.23584, 31.77568], [35.23580, 31.77584], [35.23470, 31.77568], [35.23441, 31.77703], [35.23403, 31.77858],
      [35.23370, 31.78005], [35.23517, 31.78021], [35.23701, 31.78042], [35.23696, 31.78097], [35.23694, 31.78236], [35.23669, 31.78364], [35.23678, 31.78365],
      [35.23676, 31.78375], [35.23502, 31.78339], [35.23497, 31.78324], [35.23292, 31.78285], [35.23293, 31.78276], [35.23249, 31.78268], [35.23247, 31.78253],
      [35.23218, 31.78249], [35.23159, 31.78259], [35.23085, 31.78216], [35.23090, 31.78210], [35.23077, 31.78194], [35.23023, 31.78165], [35.22990, 31.78129],
      [35.22981, 31.78136], [35.22950, 31.78118], [35.22950, 31.78098], [35.22775, 31.77966], [35.22746, 31.77996], [35.22688, 31.77960], [35.22586, 31.77922],
      [35.22614, 31.77891], [35.22569, 31.77841], [35.22584, 31.77831], [35.22588, 31.77807]],
  },
];

const inside = (ring: readonly LngLat[], lng: number, lat: number) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > lat) !== (b[1] > lat) && lng < (b[0] - a[0]) * (lat - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
};
const latAt = (y: number) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;

/** The towns that reach into a tile: none for nearly every tile of the world. */
export function stoneTownsIn({ z, x, y }: TileId): readonly StoneTown[] {
  const n = 2 ** z, west = x / n * 360 - 180, east = (x + 1) / n * 360 - 180, north = latAt(y / n), south = latAt((y + 1) / n);
  return STONE_TOWNS.filter(({ ring }) => Math.min(...ring.map((p) => p[0])) < east && Math.max(...ring.map((p) => p[0])) > west
    && Math.min(...ring.map((p) => p[1])) < north && Math.max(...ring.map((p) => p[1])) > south);
}
/** The town whose stone a house here is built of. */
export const stoneTownAt = (towns: readonly StoneTown[], lng: number, lat: number) => towns.find(({ ring }) => inside(ring, lng, lat)) ?? null;
/** Whether a place is inside the town's old walls: its houses there keep their stone in every style of the city. */
export const withinWalls = ({ paved }: StoneTown, lng: number, lat: number) => !!paved && inside(paved, lng, lat);
/** The old towns paved from wall to wall that reach into a square of the map (its north-west corner and side in Mercator metres), in its own metres from there. */
export function pavedTowns([x0, y0]: readonly [number, number], span: number): [number, number][][] {
  return STONE_TOWNS.flatMap(({ paved }) => {
    if (!paved) return [];
    let ring = paved.map(([lng, lat]): [number, number] => [mercatorX(lng) - x0, y0 - mercatorY(lat)]);
    // a little over the square, so that no edge of the cut shows as the town's own
    const over = span / 64;
    for (const [a, b, c] of [[1, 0, over], [-1, 0, span + over], [0, 1, over], [0, -1, span + over]]) ring = half(ring, a, b, c);
    return ring.length < 3 ? [] : [ring];
  });
}
/** The part of a ring where a·x + b·z + c ≥ 0. */
function half(ring: [number, number][], a: number, b: number, c: number) {
  return ring.flatMap((p, i): [number, number][] => {
    const q = ring[(i + 1) % ring.length], d = a * p[0] + b * p[1] + c, e = a * q[0] + b * q[1] + c, t = d / (d - e);
    const cut: [number, number][] = d >= 0 !== e >= 0 ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]] : [];
    return d >= 0 ? [p, ...cut] : cut;
  });
}
