// The land of a snapshot as a function of the place, off its baked relief: (x, z) in metres east and south of the forum -> m over the sea.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FORUM, NEAR_ZOOM, nearTiles } from '../../lib/coimbra.ts';
import { mercatorX01, mercatorY01 } from '../../src/world3d/map/camera.ts';

export const PUBLIC = fileURLToPath(new URL('../../public', import.meta.url));
const N = 2 ** NEAR_ZOOM;
export const TILE = 40_075_016.7 * Math.cos(FORUM[1] * Math.PI / 180) / N;
/** the forum on the tiles' grid */
export const MIDDLE = [mercatorX01(FORUM[0]) * N, mercatorY01(FORUM[1]) * N];
export const toLngLat = ([x, z]) => { const u = (MIDDLE[0] + x / TILE) / N, v = (MIDDLE[1] + z / TILE) / N; return [u * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180 / Math.PI]; };
export const fromLngLat = ([lng, lat]) => [(mercatorX01(lng) * N - MIDDLE[0]) * TILE, (mercatorY01(lat) * N - MIDDLE[1]) * TILE];

/** The land as the app draws it at its middle setting: flat triangles over cells of 14.6 m (GRID in lib/TownMap.ts), their corners on `ground`. */
export function drawnGround(ground, cells = 128) {
  const known = new Map(), corner = (i, j) => { const k = i * 1e6 + j; let h = known.get(k); if (h === undefined) known.set(k, h = ground((i / cells - (MIDDLE[0] % 1)) * TILE, (j / cells - (MIDDLE[1] % 1)) * TILE)); return h; }; // (counted from the corner of the forum's tile)
  return (x, z) => {
    const u = (x / TILE + MIDDLE[0] % 1) * cells, v = (z / TILE + MIDDLE[1] % 1) * cells, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, [p, q, r, s] = [corner(i, j), corner(i + 1, j), corner(i, j + 1), corner(i + 1, j + 1)];
    return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b);
  };
}

/** as far as a house, a street or their pads may lie from the forum, east or south: the wing of lib/reach.ts and some way more, m */
const TOWN = 3240;
/** `folder` holds {x}/{y}.png; `reach`: only the tiles within so many metres of the forum are read. */
export async function groundOf(folder, reach = TOWN) {
  const tiles = new Map(), near = nearTiles().map((t) => t.tile).filter(({ x, y }) => Math.max(Math.abs(x + 0.5 - MIDDLE[0]), Math.abs(y + 0.5 - MIDDLE[1])) * TILE < reach + TILE / 2);
  for (const { x, y } of near) {
    const file = `${folder}/${x}/${y}.png`;
    if (!existsSync(file)) continue;
    const { data, info } = await sharp(readFileSync(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true }), h = new Float32Array(info.width * info.height);
    for (let i = 0; i < h.length; i++) h[i] = data[i * 3] * 256 + data[i * 3 + 1] + data[i * 3 + 2] / 256 - 32768;
    tiles.set(`${x}/${y}`, { h, n: info.width });
  }
  if (!tiles.size) throw new Error(`no relief in ${folder}`);
  const n = tiles.values().next().value.n, X = Math.min(...near.map((t) => t.x)), Y = Math.min(...near.map((t) => t.y)), wide = Math.max(...near.map((t) => t.x)) - X + 1, high = Math.max(...near.map((t) => t.y)) - Y + 1;
  const grid = Array.from({ length: wide * high }, (_, k) => tiles.get(`${X + k % wide}/${Y + Math.floor(k / wide)}`)?.h);
  const at = (i, j) => { const x = Math.floor(i / n) - X, y = Math.floor(j / n) - Y, h = x >= 0 && y >= 0 && x < wide && y < high ? grid[y * wide + x] : undefined; return h ? h[(j - (y + Y) * n) * n + i - (x + X) * n] : NaN; };
  return (x, z) => {
    const u = (MIDDLE[0] + x / TILE) * n - 0.5, v = (MIDDLE[1] + z / TILE) * n - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const h = (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
    return Number.isNaN(h) ? 0 : h;
  };
}
