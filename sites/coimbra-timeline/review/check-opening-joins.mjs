// Screen the current 2026 snapshot for neighbours crossing a window or doorway.
// The probes only flag candidates. They cannot establish the historical layout,
// detect every buried opening, or replace a view with both buildings present.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../../../lib/town/build.ts';
import { buildHouse, openings } from '../../../lib/town/houses.ts';

// Probe just outside the reveal, across the opening rather than from a camera.
// A building in the foreground should not count as a wall cutting the window.
function crossing(meshes, start, along, normal, centre, base, o) {
  const at = (u, y) => start.clone().addScaledVector(along, centre + u)
    .addScaledVector(normal, .035).setY(base + y);
  const hit = (p, dir, length) => new Raycaster(p, dir, 0, length)
    .intersectObjects(meshes, false)[0]?.object.userData.seed;
  for (const f of [.06, .5, .94]) {
    const seed = hit(at(-o.half, o.y0 + f * (o.y1 - o.y0)), along, 2 * o.half);
    if (seed != null) return seed;
  }
  for (const f of [-.95, 0, .95]) {
    const seed = hit(at(f * o.half, o.y0), new Vector3(0, 1, 0), o.y1 - o.y0);
    if (seed != null) return seed;
  }
}

// Supply the same houses as the renderer, including any pending local edits.
export function checkOpeningJoins(houses, seeds) {
  const lots = new Map(houses.map(h => [h.seed, h]));
  const cache = new Map(), material = new MeshBasicMaterial({ side: DoubleSide });
  function meshes(h) {
    if (!cache.has(h.seed)) {
      const kit = new MeshKit();
      buildHouse(kit, h, 2026, 0);
      cache.set(h.seed, Array.from(kit.finish().values(), geometry => {
        const mesh = new Mesh(geometry, material);
        mesh.userData.seed = h.seed;
        return mesh;
      }));
    }
    return cache.get(h.seed);
  }
  return [...new Set(seeds)].map(seed => {
    const h = lots.get(seed);
    if (!h) throw new Error('Unknown 2026 house seed: ' + seed);
    const result = { seed, checked: 0, skipped: 0, candidates: [] };
    const ring = h.outline;
    // On compound buildings the index of a wing edge is not a footprint index.
    if (!ring || h.lidar?.parts || h.front?.profile?.parts || h.front?.tiers || h.streetWalls)
      return { ...result, manual: 'Check the individual volumes in the scene' };
    const bounds = [0, 1].map(k => {
      const coords = ring.map(p => p[k]);
      return [Math.min(...coords) - 2, Math.max(...coords) + 2];
    });
    const nearby = houses.filter(t => t !== h && t.outline && bounds.every(([lo, hi], k) =>
      t.outline.some(p => p[k] >= lo) && t.outline.some(p => p[k] <= hi))).flatMap(meshes);
    for (const s of openings(new MeshKit(), h, 2026)) {
      const a = ring[s.k], b = ring[(s.k + 1) % ring.length];
      const start = a && new Vector3(a[0], 0, a[1]);
      const along = a && new Vector3(b[0], 0, b[1]).sub(start);
      const sameEdge = along && Math.abs(along.length() - s.l) < .005;
      const normal = sameEdge && new Vector3(-along.z, 0, along.x).normalize();
      if (sameEdge) along.normalize();
      for (const [i, row] of s.floors.entries()) {
        if (!sameEdge || (i > 0 && h.front?.setback) || (i === 0 && h.front?.colonnade)) {
          result.skipped += row.length;
          continue;
        }
        for (const o of row) {
          result.checked++;
          const neighbour = crossing(nearby, start, along, normal, s.l/2 + o.u, h.floor + s.levels[i], o);
          if (neighbour != null)
            result.candidates.push({ edge: s.k, floor: i + 1, u: +o.u.toFixed(2), neighbour });
        }
      }
    }
    return result;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const seeds = process.argv.slice(2).map(s => Number(s.replace(/^house-/, '')));
  if (!seeds.length || !seeds.every(Number.isSafeInteger)) throw new Error('Supply house-<seed> IDs');
  const file = new URL('../../../public/today/town.json.gz', import.meta.url);
  const { houses } = JSON.parse(gunzipSync(readFileSync(file)));
  for (const row of checkOpeningJoins(houses, seeds)) console.log(JSON.stringify(row));
}
