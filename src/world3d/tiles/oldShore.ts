// The sea of another year (Landmark.sea): where a town has since filled in its harbour, an old look brings the water
// back. The streets, squares and lawns of today are cut off at the old shore and the map's sea is drawn up to it, so that the
// ground, its bed, the waves and the boats come of themselves. Houses go by the look's own `clear` rings.

import { VectorTileFeature, type VectorTile } from '@mapbox/vector-tile';
import { fromLandmarkFrame, landmarksOnGround, type Landmark } from '../landmarks/registry.ts';

type Tile = { x: number; y: number; z: number };
type Point = { x: number; y: number };
type Lines = ReturnType<VectorTileFeature['loadGeometry']>;

/** A scrap of a road shorter than this is not left at the shore (m). */
const CRUMB = 4;
/** An area of the map goes whole once this share of it lies in the old sea. */
const DROWNED = 0.35;

const inside = (p: Point, ring: readonly Point[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if (a.y > p.y !== b.y > p.y && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) odd = !odd;
  }
  return odd;
};

/** The pieces of a line on dry land. */
export function ashore(line: readonly Point[], ring: readonly Point[], crumb = 0): Point[][] {
  const out: Point[][] = [];
  let run: Point[] = [], wet = false;
  const end = () => {
    let length = 0;
    for (let i = 1; i < run.length; i++) length += Math.hypot(run[i].x - run[i - 1].x, run[i].y - run[i - 1].y);
    if (run.length > 1 && length > crumb) out.push(run);
    run = [];
  };
  for (let i = 1; i < line.length; i++) {
    const p = line[i - 1], q = line[i], dx = q.x - p.x, dy = q.y - p.y, cuts = [0, 1];
    for (let k = 0; k < ring.length; k++) {
      const a = ring[k], b = ring[(k + 1) % ring.length], ex = b.x - a.x, ey = b.y - a.y, d = dx * ey - dy * ex;
      if (Math.abs(d) < 1e-9) continue;
      const t = ((a.x - p.x) * ey - (a.y - p.y) * ex) / d, s = ((a.x - p.x) * dy - (a.y - p.y) * dx) / d;
      if (t > 0 && t < 1 && s >= 0 && s <= 1) cuts.push(t);
    }
    cuts.sort((a, b) => a - b);
    for (let k = 1; k < cuts.length; k++) {
      const m = (cuts[k - 1] + cuts[k]) / 2, at = (t: number) => t === 0 ? p : t === 1 ? q : { x: p.x + dx * t, y: p.y + dy * t };
      if (inside({ x: p.x + dx * m, y: p.y + dy * m }, ring)) { wet = true; end(); continue; }
      if (!run.length) run.push(at(cuts[k - 1]));
      run.push(at(cuts[k]));
    }
  }
  if (!wet) return [line as Point[]];
  end();
  return out;
}

/** How much of an area lies in the ring, felt out on a grid over its box. */
export function drowned(rings: readonly (readonly Point[])[], ring: readonly Point[]): number {
  const outer = rings[0], N = 24;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, all = 0, wet = 0;
  for (const p of outer) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const p = { x: x0 + (i + 0.5) / N * (x1 - x0), y: y0 + (j + 0.5) / N * (y1 - y0) };
    if (rings.reduce((odd, r) => odd !== inside(p, r), false)) { all++; if (inside(p, ring)) wet++; }
  }
  return all ? wet / all : 0;
}

/** Brings the old sea into a tile (`metres` across), in place. */
export function floodOldShores(vt: VectorTile, tile: Tile, metres: number, landmarks: readonly Landmark[] = landmarksOnGround()) {
  const n = 2 ** tile.z;
  // (as shares of the tile's sides)
  const seas = landmarks.flatMap((l) => (l.sea ?? []).map((ring) => ring.map(([x, z]): Point => {
    const [lng, lat] = fromLandmarkFrame(l, x, z);
    return { x: (lng + 180) / 360 * n - tile.x, y: (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n - tile.y };
  }))).filter((ring) => Math.max(...ring.map((p) => p.x)) > -0.05 && Math.min(...ring.map((p) => p.x)) < 1.05 && Math.max(...ring.map((p) => p.y)) > -0.05 && Math.min(...ring.map((p) => p.y)) < 1.05);
  if (!seas.length) return;
  for (const name of ['transportation', 'landcover', 'landuse', 'park', 'aeroway']) {
    const layer = vt.layers[name];
    if (!layer) continue;
    const rings = seas.map((ring) => ring.map((p) => ({ x: p.x * layer.extent, y: p.y * layer.extent }))), crumb = CRUMB / metres * layer.extent;
    const kept: VectorTileFeature[] = [];
    for (let f = 0; f < layer.length; f++) {
      const feature = layer.feature(f), given = feature.loadGeometry() as Point[][];
      let left = given;
      // (a whole land cover, a town quarter keeps its bed: the water lies over it)
      if (feature.type === 3) { if (name === 'transportation' && rings.some((ring) => drowned(given, ring) > DROWNED)) left = []; }
      else if (feature.type === 2) for (const ring of rings) left = left.flatMap((line) => ashore(line, ring, crumb));
      else left = given.filter((points) => !points.some((p) => rings.some((ring) => inside(p, ring))));
      if (!left.length) continue;
      if (left.length !== given.length || left.some((line, i) => line !== given[i])) feature.loadGeometry = () => left as unknown as Lines;
      kept.push(feature);
    }
    layer.length = kept.length;
    layer.feature = (i) => kept[i];
  }
  const water = vt.layers.water, extent = water?.extent ?? 4096, count = water?.length ?? 0, read = water?.feature.bind(water);
  const pools = seas.map((ring) => {
    let turn = 0;
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; turn += a.x * b.y - b.x * a.y; });
    // (an outline runs clockwise in a tile, y down, and closes on its first point)
    const line = (turn > 0 ? ring : [...ring].reverse()).map((p) => ({ x: p.x * extent, y: p.y * extent })), closed = [[...line, { ...line[0] }]];
    // (a feature like the map's own, all its methods with it: the game asks for it as GeoJSON to sink a car there)
    return Object.assign(Object.create(VectorTileFeature.prototype), { type: 3, extent, properties: { class: 'ocean' }, loadGeometry: () => closed }) as VectorTileFeature;
  });
  const feature = (i: number) => i < count ? read!(i) : pools[i - count];
  if (water) { water.length = count + pools.length; water.feature = feature; }
  else vt.layers.water = { version: 2, name: 'water', extent, length: pools.length, feature } as unknown as VectorTile['layers'][string];
}
