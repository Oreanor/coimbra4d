// The ground a landmark's model lays out itself (Landmark.grounds): its own paths, steps, bridges, beds and trees.
// The map's footpaths, steps and footbridges are cut off at its edge, and nothing is planted there at random.
// Streets stay: they pass by, or beneath.

import type { VectorTile } from '@mapbox/vector-tile';
import { clearedByLandmark, fromLandmarkFrame, landmarksOnGround, landmarkReach, type Landmark } from '../landmarks/registry.ts';
import { offStrips } from './airfield.ts';
import type { Furniture } from './furniture.ts';

type Tile = { x: number; y: number; z: number };
type LngLat = [lng: number, lat: number];
type Strip = { from: LngLat; to: LngLat; half: number; under: boolean };

const EARTH = 111194.9;
/** a scrap of a path shorter than this is not left at the edge (m) */
const CRUMB = 4;

const stripsOf = (landmarks: readonly Landmark[]) => landmarks.flatMap((l) => (l.grounds ?? []).map(({ from, to, half, under = false }): Strip & { landmark: Landmark } =>
  ({ landmark: l, from: fromLandmarkFrame(l, ...from), to: fromLandmarkFrame(l, ...to), half, under })));

/** A place as shares of the tile's sides, from its north-west corner. */
function inTile({ x, y, z }: Tile, [lng, lat]: LngLat): [number, number] {
  const n = 2 ** z;
  return [(lng + 180) / 360 * n - x, (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n - y];
}

/** The strips that touch a tile (`metres` across). */
function stripsIn(tile: Tile, metres: number, landmarks: readonly Landmark[]) {
  const laid = landmarks.filter((l) => l.grounds && inTile(tile, l.anchor).every((v) => Math.abs(v - 0.5) < 0.5 + 1.1 * landmarkReach(l) / metres));
  return laid.length ? stripsOf(laid) : [];
}

/** Takes the map's own footpaths out of these grounds, in place. */
export function clearGrounds(vt: VectorTile, tile: Tile, metres: number, landmarks: readonly Landmark[] = landmarksOnGround()) {
  const roads = vt.layers.transportation, strips = roads ? stripsIn(tile, metres, landmarks) : [];
  if (!strips.length) return;
  const unit = metres / roads.extent;
  const lines = strips.map((s) => ({ ...s, at: [...inTile(tile, s.from), ...inTile(tile, s.to)].map((v) => v * roads.extent) }));
  type Feature = ReturnType<typeof roads.feature>;
  type Lines = ReturnType<Feature['loadGeometry']>;
  const kept: Feature[] = [];
  for (let f = 0; f < roads.length; f++) {
    const feature = roads.feature(f), p = feature.properties, deck = p.brunnel === 'bridge';
    const path = feature.type === 2 && p.class === 'path' && p.brunnel !== 'tunnel', area = feature.type === 3 && (p.class === 'path' || p.class === 'bridge');
    if (path || area) {
      const given = feature.loadGeometry();
      let left = given as { x: number; y: number }[][];
      for (const { at, half, under } of lines) {
        // where streets pass beneath, only what crosses over them goes
        if (under && !deck && p.class !== 'bridge') continue;
        // (an area is taken whole, once most of its corners lie in one of the strips)
        if (area) { if (left.flat().filter((q) => offStrips([q, { x: q.x + 0.01, y: q.y }], at, half / unit, 0).length === 0).length > left.flat().length * 0.6) left = []; }
        else left = left.flatMap((line) => offStrips(line, at, half / unit, CRUMB / unit));
      }
      if (!left.length) continue;
      if (left.length !== given.length || left.some((line, i) => (line as unknown) !== given[i])) feature.loadGeometry = () => left as unknown as Lines;
    }
    kept.push(feature);
  }
  roads.length = kept.length;
  roads.feature = (i) => kept[i];
}

/** The same grounds as areas (GeoJSON): no tree or bush of the map grows there. */
export function groundsAreas(tile: Tile, metres: number, landmarks: readonly Landmark[] = landmarksOnGround()) {
  return stripsIn(tile, metres, landmarks).map(({ from, to, half }) => {
    const k = Math.cos(from[1] * Math.PI / 180), dx = (to[0] - from[0]) * k * EARTH, dy = (to[1] - from[1]) * EARTH, len = Math.hypot(dx, dy);
    const ax = -dy / len * half / (k * EARTH), ay = dx / len * half / EARTH;
    const ring: LngLat[] = [[from[0] + ax, from[1] + ay], [to[0] + ax, to[1] + ay], [to[0] - ax, to[1] - ay], [from[0] - ax, from[1] - ay]];
    return { type: 'Feature' as const, properties: { class: 'grounds' }, geometry: { type: 'Polygon' as const, coordinates: [[...ring, ring[0]]] } };
  });
}

/** What the landmarks stand on, as areas (GeoJSON): no tree of the map grows up through a model. */
export function landmarkFeet(tile: Tile, metres: number, landmarks: readonly Landmark[] = landmarksOnGround()) {
  return landmarks.filter((l) => inTile(tile, l.anchor).every((v) => Math.abs(v - 0.5) < 0.5 + 1.1 * landmarkReach(l) / metres))
    .flatMap((l) => l.collider.filter((s) => s.base <= 1).map((s) => ({ type: 'Feature' as const, properties: { class: 'landmark' },
      geometry: { type: 'Polygon' as const, coordinates: s.rings.map((ring) => [...ring, ring[0]].map(([x, z]) => fromLandmarkFrame(l, x, z))) } })));
}

/** The map's monument at a landmark is the landmark itself: no common statue or fountain is set there as well. */
export function offLandmarks(furniture: Furniture, lngLatAt: (x: number, z: number) => LngLat): Furniture {
  const free = ({ x, z }: { x: number; z: number }) => !clearedByLandmark(...lngLatAt(x, z));
  return { ...furniture, monuments: furniture.monuments.filter(free), fountains: furniture.fountains.filter(free) };
}
