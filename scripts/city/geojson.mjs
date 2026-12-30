import { mercatorX01, mercatorY01 } from '../../src/world3d/map/camera.ts';
import { areaOf, clip, encode } from './mvt.mjs';

// Coordinates in the source are GeoJSON longitude and latitude. Tiles use the
// same 4096-unit grid and buffered polygon clipping as scripts/land.mjs.
export function vectorSource(collection, zoom) {
  if (collection?.type !== 'FeatureCollection' || !Array.isArray(collection.features))
    throw new Error('Expected GeoJSON FeatureCollection');
  const scale = 4096 * 2 ** zoom;
  const point = ([lng, lat]) => {
    if (!Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lng) > 180 || Math.abs(lat) > 85)
      throw new Error('Invalid GeoJSON longitude or latitude');
    return [mercatorX01(lng) * scale, mercatorY01(lat) * scale];
  };
  const features = collection.features.flatMap(({ type, geometry, properties }) => {
    const { layer, ...props } = properties ?? {};
    if (type !== 'Feature' || !['water', 'landcover', 'landuse', 'waterway', 'transportation'].includes(layer)
        || typeof props.class !== 'string' || Object.values(props).some(x => !['boolean','number','string'].includes(typeof x)))
      throw new Error('Expected map layer, class and scalar GeoJSON properties');
    const polygon = ['Polygon', 'MultiPolygon'].includes(geometry.type);
    if (!polygon && !['LineString', 'MultiLineString'].includes(geometry.type))
      throw new Error('Expected polygon or line geometry');
    const shapes = geometry.type.startsWith('Multi') ? geometry.coordinates : [geometry.coordinates];
    if (!shapes.length) throw new Error('Empty GeoJSON geometry');
    return shapes.map(shape => {
      const paths = (polygon ? shape : [shape]).map(path => {
        const points = path.map(point);
        if (points.length < (polygon ? 4 : 2) || polygon &&
            (points[0][0] !== points.at(-1)[0] || points[0][1] !== points.at(-1)[1] || !areaOf(points)))
          throw new Error('Invalid GeoJSON path or unclosed ring');
        return polygon ? points.slice(0, -1) : points;
      });
      if (!paths.length) throw new Error('Empty GeoJSON polygon');
      return { layer, props: Object.fromEntries(Object.entries(props).map(([k,v]) => [k, String(v)])), polygon, paths };
    });
  });
  return (x, y) => {
    const layers = Object.create(null);
    for (const { layer, props, polygon, paths } of features) {
      const local = paths.map(path => path.map(([u, v]) => [u - x * 4096, v - y * 4096]));
      if (polygon) {
        const [outer, ...holes] = local.map(clip);
        if (!outer || !areaOf(outer)) continue;
        const rings = [outer, ...holes.filter(r => r && areaOf(r)).map(r => r.reverse())];
        (layers[layer] ??= []).push({ props, rings });
      } else {
        const lines = segments(local[0]);
        if (lines.length) (layers[layer] ??= []).push({ props, lines });
      }
    }
    return Object.keys(layers).length ? encode(layers) : Buffer.from([26, 5, 10, 1, 120, 120, 2]);
  };
}

function segments(points) {
  const lines = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    let start = 0, end = 1;
    for (const axis of [0, 1]) {
      const delta = b[axis] - a[axis];
      if (!delta) {
        if (a[axis] < -64 || a[axis] > 4160) end = -1;
        continue;
      }
      const lo = (-64 - a[axis]) / delta, hi = (4160 - a[axis]) / delta;
      start = Math.max(start, Math.min(lo, hi));
      end = Math.min(end, Math.max(lo, hi));
    }
    if (end <= start) continue;
    const at = t => a.map((v, j) => Math.round(v + t * (b[j] - v)));
    const p = at(start), q = at(end), last = lines.at(-1)?.at(-1);
    if (p[0] === q[0] && p[1] === q[1]) continue;
    if (last && last[0] === p[0] && last[1] === p[1]) lines.at(-1).push(q);
    else lines.push([p, q]);
  }
  return lines;
}
