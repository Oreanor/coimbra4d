// Offline only. node --experimental-strip-types scripts/town/trace/yard-cover.mjs
// Uses only the OUTSIDE walls of the current town. Single-building courts are
// read by eye separately (data/courts.json). Coordinates are metres, z south.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { houseRing } from '../../../lib/town/solids.ts';
import { inside } from '../outlines.mjs';

const root = new URL('../../../', import.meta.url);
const HALF = 1850, WIDTH = 2 * HALF, TILE = 925;

/** A courtyard may have a passage to the street. Require walls within 22 m
 * in at least six of eight directions, with no straight-through corridor.
 * Ignore the first metre at the eaves. */
export function enclosed(houses, half = HALF) {
  const width = 2 * half, n = width ** 2, roof = new Uint8Array(n), seen = new Uint8Array(n);
  for (const h of houses) {
    const r = houseRing(h), xs = r.map(p => p[0]), zs = r.map(p => p[1]);
    const x1 = Math.min(half, Math.ceil(Math.max(...xs))), z1 = Math.min(half, Math.ceil(Math.max(...zs)));
    for (let z = Math.max(-half, Math.floor(Math.min(...zs))); z < z1; z++)
      for (let x = Math.max(-half, Math.floor(Math.min(...xs))); x < x1; x++)
        if (inside(r, x + 0.5, z + 0.5)) roof[(z + half) * width + x + half] = 1;
  }
  for (let i = 0; i < n; i++) if (roof[i]) {
    const x = i % width;
    for (let j = i - width; j <= i + width; j += width) {
      if (j < 0 || j >= n) continue;
      seen.fill(1, x ? j - 1 : j, x < width - 1 ? j + 2 : j + 1);
    }
  }
  const views = new Uint8Array(n), across = new Uint8Array(n);
  for (const [dx, dz] of [[1,0], [1,1], [0,1], [-1,1]]) {
    across.fill(0);
    const reach = Math.floor(22 / Math.hypot(dx, dz)), step = dx + dz * width;
    for (const sign of [-1, 1]) for (let i = 0; i < n; i++) {
      if (!roof[i]) continue;
      const x = i % width, limit = dx ? Math.min(reach, dx * sign > 0 ? width - 1 - x : x) : reach;
      for (let k = 1, j = i + sign * step; k <= limit && j >= 0 && j < n && !roof[j]; k++, j += sign * step) across[j]++;
    }
    for (let i = 0; i < n; i++) {
      if (!across[i]) seen[i] = 1;
      views[i] += across[i];
    }
  }
  for (let i = 0; i < n; i++) if (views[i] < 6) seen[i] = 1;
  const queue = new Int32Array(n), pockets = [];
  for (let start = 0; start < n; start++) {
    if (seen[start]) continue;
    let tail = 1, outside = false;
    queue[0] = start; seen[start] = 1;
    const visit = i => { if (!seen[i]) { seen[i] = 1; queue[tail++] = i; } };
    for (let k = 0; k < tail; k++) {
      const i = queue[k], x = i % width;
      if (!x || x === width - 1 || i < width || i >= n - width) outside = true;
      if (x) visit(i - 1);
      if (x < width - 1) visit(i + 1);
      if (i >= width) visit(i - width);
      if (i < n - width) visit(i + width);
    }
    if (!outside && tail >= 12 && tail <= 4000) pockets.push(queue.slice(0, tail));
  }
  return pockets;
}

// RGB only. In shadow, on red tiles and on summer-brown grass, abstain.
// Light, neutral ground is evidence against grass, not a paving material.
export function cover(r, g, b) {
  if (g > 40 && g - r >= 6 && g - b >= 8) return 1;
  if (Math.min(r, g, b) >= 95 && Math.max(r, g, b) - Math.min(r, g, b) <= 23 && g - r < 3) return -1;
  return 0;
}

async function observe(year, cells) {
  const result = new Int8Array(WIDTH ** 2);
  for (const [tile, points] of cells) {
    const file = new URL(`sites/coimbra-timeline/library/today26-dgt-ortos/${year}-${tile}.img`, root);
    const { data, info } = await sharp(fileURLToPath(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    if (info.width !== 2 * TILE || info.height !== 2 * TILE || info.channels !== 3) throw new Error(file.href);
    for (const i of points) {
      const p = 6 * (i % WIDTH % TILE + Math.floor(i / WIDTH) % TILE * info.width);
      const mean = c => (data[p+c] + data[p+c+3] + data[p+c+info.width*3] + data[p+c+info.width*3+3]) / 4;
      result[i] = cover(mean(0), mean(1), mean(2));
    }
  }
  return result;
}

/** A classified roof or canopy leaves the ground unknown. A near-infrared
 * reading of low vegetation can support a green reading on a single date.
 * Never override an actual disagreement between the two recent images. */
export function evidence(a, b, older, laser) {
  if (laser === 2 || a * b < 0) return 0;
  const sign = a || b;
  if (!sign || older === -sign || laser === -sign) return 0;
  return a === b || (laser === 1 && sign === 1) ? sign : 0;
}

/** Require a contiguous patch rather than a few stray pixels on a roof edge. */
export function agreed(pockets, a, b, width, older, laser) {
  const kept = new Int8Array(a.length);
  const at = i => evidence(a[i], b[i], older[i], laser?.[i] ?? 0);
  for (const pocket of pockets) for (const i of pocket) {
    const sign = at(i);
    if (!sign) continue;
    let matches = 0;
    for (const j of [i - width, i, i + width]) for (let k = j - 1; k <= j + 1; k++) {
      if (at(k) === sign) matches++;
    }
    if (matches >= 5) kept[i] = sign;
  }
  return kept;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const town = JSON.parse(gunzipSync(readFileSync(new URL('public/today/town.json.gz', root))));
  const pockets = enclosed(town.houses), cells = new Map();
  for (const pocket of pockets) for (const i of pocket) {
    const tile = `${Math.floor(i % WIDTH / TILE)}${Math.floor(i / WIDTH / TILE)}`;
    if (!cells.has(tile)) cells.set(tile, []);
    cells.get(tile).push(i);
  }
  const laser = new Int8Array(readFileSync(new URL('node_modules/.cache/coimbra-lidar/yards.bin', root)));
  if (laser.length !== WIDTH ** 2) throw new Error('Rebuild yard hints with lidar_extract.py');
  const kept = agreed(pockets, await observe(2023, cells), await observe(2025, cells), WIDTH, await observe(2021, cells), laser), runs = [];
  let green = 0, bare = 0;
  for (let i = 0; i < kept.length; i++) {
    if (!kept[i]) continue;
    let end = i + 1;
    while (end % WIDTH && kept[end] === kept[i]) end++;
    runs.push([i % WIDTH - HALF, Math.floor(i / WIDTH) - HALF, kept[i] * (end - i)]);
    if (kept[i] > 0) green += end - i; else bare += end - i;
    i = end - 1;
  }
  const source = 'Fonte: Direção-Geral do Território (DGT), LiDAR 2024, OrtoSat 2023 and orthophotos 2021 and 2025, CC BY 4.0. Green/bare estimates in gaps between OpenStreetMap buildings (ODbL), scripts/town/trace/yard-cover.mjs.';
  console.log({ pockets: pockets.length, observed: pockets.filter(p => p.some(i => kept[i])).length, green, bare, runs: runs.length });
  if (process.argv.includes('--check')) {
    // Independent date. Many cells have no usable reading in 2018.
    const older = await observe(2018, cells);
    for (const sign of [1, -1]) {
      let same = 0, opposite = 0, unknown = 0;
      for (let i = 0; i < kept.length; i++) if (kept[i] === sign) {
        if (older[i] === sign) same++;
        else if (older[i] === -sign) opposite++;
        else unknown++;
      }
      console.log({ sign, same, opposite, unknown });
    }
    console.log('Matches baked coverage:', JSON.stringify(runs) === JSON.stringify(town.yardCover));
  } else {
    writeFileSync(new URL('data/yard-cover.json.gz', root), gzipSync(JSON.stringify({ source, runs }), { level: 9 }));
  }
}
