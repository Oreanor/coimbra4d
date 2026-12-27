import { mercatorX, mercatorY, tileCorner, tileSpan, type TileId } from '../mercator.ts';
import type { RoofKind } from '../../game/buildings/BuildingStyles.ts';

// Houses whose real look is known. The map has only an outline for them, often one box for a whole group of blocks and
// with no height: here the box is taken apart into its blocks, each with its own walls and roof. They keep their paint
// in every city style. Everything else (windows, doors, eaves, collisions) follows the rules of all the other houses.

type LngLat = readonly [lng: number, lat: number];
type Pt = [number, number];

export type KnownPart = {
  /** [from, to] along the street front and [from, to] into the plot, in metres from the front's first corner */
  along: readonly [number, number];
  deep: readonly [number, number];
  /** the walls' height up to the eaves (m) */
  height: number;
  roof: RoofKind;
  chimney?: boolean;
  /** the front door's middle, on one of the block's walls: for a wall too short to get one by the common rule (doorSteps) */
  door?: { along: number; deep: number };
  /** the middle of a gable end that runs into a taller block: its roof stops at that block's wall */
  closed?: { along: number; deep: number };
  colors: { wall: string; roof: string; trim: string };
};
/** A block set in its tile: its door in the tile's units with the way out of it, and its closed gable end. */
export type KnownBlock = KnownPart & { entry?: { at: Pt; out: Pt }; end?: Pt };
export type KnownHouse = {
  name: string;
  /** the mapped outline's street front, corner to corner; the house lies on the left of the way from the first to the second or on the right, wherever the outline is */
  front: readonly [LngLat, LngLat];
  /** a point well inside the mapped outline */
  inside: LngLat;
  parts: readonly KnownPart[];
};

// The facade shader takes a wall's material and trim from its colour (seeded in facadeMaterial): these two shades give smooth
// siding and brickwork, both without pale corners and belts. After changing one look at the house again.
const SIDING = '#E5D08F', BRICK = '#CEB47E', DARK = '#54443C', TILES = '#7A5848';

export const KNOWN_HOUSES: readonly KnownHouse[] = [
  {
    // a yellow house under a dark gambrel, its gable to the street, a low porch beside it and a two-storey house behind
    name: 'Aleksandrovka',
    front: [[37.613749, 55.413438], [37.613851, 55.41334]],
    inside: [37.613692, 55.413353],
    parts: [
      { along: [6.9, 12.6], deep: [0, 8.8], height: 3.1, roof: 'gambrel', colors: { wall: SIDING, roof: DARK, trim: DARK } },
      { along: [3.7, 6.9], deep: [3.2, 8.8], height: 2.7, roof: 'flat', door: { along: 3.7, deep: 7.75 }, colors: { wall: SIDING, roof: DARK, trim: DARK } },
      { along: [4.4, 12.6], deep: [8.8, 15.4], height: 4.3, roof: 'gable', chimney: true, closed: { along: 4.4, deep: 12.1 }, colors: { wall: BRICK, roof: TILES, trim: DARK } },
      { along: [0, 4.4], deep: [8.8, 15.4], height: 6.5, roof: 'hip', colors: { wall: BRICK, roof: TILES, trim: DARK } },
    ],
  },
];

/** The known houses standing in a tile, in its own units (`extent` to its side): none for nearly every tile of the world. */
export function knownHousesIn(tile: TileId, extent: number) {
  const [x0, y0] = tileCorner(tile), scale = extent / tileSpan(tile.z);
  const at = ([lng, lat]: LngLat): Pt => [(mercatorX(lng) - x0) * scale, (y0 - mercatorY(lat)) * scale];
  return KNOWN_HOUSES.flatMap((house) => {
    const inside = at(house.inside);
    if (inside[0] < 0 || inside[1] < 0 || inside[0] >= extent || inside[1] >= extent) return [];
    return [{ house, inside, front: house.front.map(at) as [Pt, Pt] }];
  });
}
export type PlacedHouse = ReturnType<typeof knownHousesIn>[number];

const within = (ring: readonly { x: number; y: number }[], [x, y]: Pt) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
};

/** The blocks to build instead of a mapped outline (null for a house not known), `metresPerPixel` of the outline's units. */
export function knownParts(houses: readonly PlacedHouse[], ring: readonly { x: number; y: number }[], metresPerPixel: number) {
  const found = houses.find(({ inside }) => within(ring, inside));
  if (!found) return null;
  const { house, inside, front: [a, b] } = found;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) * metresPerPixel;
  const ux = (b[0] - a[0]) / length, uy = (b[1] - a[1]) / length;
  // into the plot: the side of the front the house itself is on
  const side = (inside[0] - a[0]) * -uy + (inside[1] - a[1]) * ux > 0 ? 1 : -1, vx = -uy * side, vy = ux * side;
  return house.parts.map((part) => {
    const [u0, u1] = part.along, [v0, v1] = part.deep;
    const place = (u: number, v: number): Pt => [a[0] + ux * u + vx * v, a[1] + uy * u + vy * v];
    const corners = [place(u0, v0), place(u1, v0), place(u1, v1), place(u0, v1)].map(([x, y]) => ({ x, y }));
    const { door, closed } = part, block: KnownBlock = { ...part };
    if (closed) block.end = place(closed.along, closed.deep);
    if (door) {
      const [du, dv] = door.along === u0 ? [-1, 0] : door.along === u1 ? [1, 0] : door.deep === v0 ? [0, -1] : [0, 1];
      block.entry = { at: place(door.along, door.deep), out: [(ux * du + vx * dv) * metresPerPixel, (uy * du + vy * dv) * metresPerPixel] };
    }
    return { part: block, ring: side > 0 ? corners : corners.reverse() };
  });
}
