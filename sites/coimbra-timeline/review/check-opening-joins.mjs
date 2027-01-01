// Screen the 2026 snapshot, or another with --year=1934 --town=public/y1934/town.json.gz, for neighbours crossing a window or doorway.
// The openings are taken where the walls draw them, so wings, set-back storeys and
// galleries are seen as well. The probes only flag candidates: they cannot establish
// the historical layout or replace a view with both buildings present.
import '../../../scripts/town/turn.mjs';
import { coveredOpenings } from '../../../scripts/town/covered.mjs';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../../../lib/town/build.ts';
import { buildHouse, openingWatch } from '../../../lib/town/houses.ts';

const UP = new Vector3(0, 1, 0);
const first = (meshes, p, dir, length) => new Raycaster(p, dir, 0, length)
  .intersectObjects(meshes, false)[0]?.object.userData.seed;

// Probe just outside the reveal, across the opening rather than from a camera.
// A building in the foreground should not count as a wall cutting the window.
function crossing(meshes, at, along, o) {
  for (const f of [.06, .5, .94]) {
    const seed = first(meshes, at(-o.half, o.y0 + f * (o.y1 - o.y0)), along, 2 * o.half);
    if (seed != null) return seed;
  }
  for (const f of [-.95, 0, .95]) {
    const seed = first(meshes, at(f * o.half, o.y0), UP, o.y1 - o.y0);
    if (seed != null) return seed;
  }
}

// An opening wholly inside a neighbour cannot be seen: the wall is shared there.
function inside(meshes, at, along, normal, o) {
  const p = at(0, (o.y0 + o.y1) / 2), seed = first(meshes, p, UP, 60);
  return seed != null && first(meshes, p, normal, 60) === seed &&
    [along, along.clone().negate()].some(dir => first(meshes, p, dir, 60) === seed);
}

// The side of the plot an opening stands on, and its place from the middle of that side.
function sideOf(ring, p, along) {
  let best = { edge: null, u: null, away: .7 };
  for (const [edge, a] of ring.entries()) {
    const b = ring[(edge + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < .05) continue;
    const x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
    if (Math.abs(x * along.z - z * along.x) > .05) continue;
    const t = (p.x - a[0]) * x + (p.z - a[1]) * z, away = Math.abs((p.x - a[0]) * z - (p.z - a[1]) * x);
    if (t > -.3 && t < l + .3 && away < best.away) best = { edge, u: t - l / 2, away };
  }
  return best;
}

/** Supply the same houses as the renderer, including any pending local edits.
 * @typedef {{ edge: number | null, floor: number, u: number | null, neighbour: number, x: number, z: number, y: number }} Candidate
 * @param {import('../../../lib/town/city.ts').House[]} houses
 * @param {number[]} seeds
 * @returns {{ seed: number, checked: number, skipped: number, hidden: number, candidates: Candidate[], covered?: ReturnType<typeof coveredOpenings>, manual?: string }[]} */
export function checkOpeningJoins(houses, seeds, year = 2026) {
  const lots = new Map(houses.map(h => [h.seed, h]));
  const cache = new Map(), material = new MeshBasicMaterial({ side: DoubleSide });
  function drawn(h) {
    if (!cache.has(h.seed)) {
      const kit = new MeshKit(), rows = [];
      openingWatch.set(kit, (f, y, holes) => rows.push({ f, y, holes }));
      buildHouse(kit, h, year, 0);
      const parts = kit.finish();
      cache.set(h.seed, { rows, faces: kit.parts, glazed: parts.has('glass'), meshes: Array.from(parts.values(), geometry => {
        const mesh = new Mesh(geometry, material);
        mesh.userData.seed = h.seed;
        return mesh;
      }) });
    }
    return cache.get(h.seed);
  }
  return [...new Set(seeds)].map(seed => {
    const h = lots.get(seed);
    if (!h) throw new Error(`Unknown ${year} house seed: ` + seed);
    const result = { seed, checked: 0, skipped: 0, hidden: 0, candidates: [] }, ring = h.outline;
    if (!ring) return { ...result, manual: 'No measured plot: check it in the scene' };
    const { rows, faces, glazed } = drawn(h);
    if (!rows.length) return glazed ? { ...result, manual: 'A model of its own: check it in the scene' } : result;
    result.covered = coveredOpenings(faces, rows);
    const bounds = [0, 1].map(k => {
      const coords = ring.map(p => p[k]);
      return [Math.min(...coords) - 2, Math.max(...coords) + 2];
    });
    const nearby = houses.filter(t => t !== h && t.outline && bounds.every(([lo, hi], k) =>
      t.outline.some(p => p[k] >= lo) && t.outline.some(p => p[k] <= hi))).flatMap(t => drawn(t).meshes);
    const placed = rows.flatMap(({ f, y, holes }) => {
      const along = f.at(1, y, 0).sub(f.at(0, y, 0)).normalize(), normal = f.out.clone().normalize();
      return holes.map(o => ({ o, y, along, normal, foot: f.at(o.u, y, 0), side: sideOf(ring, f.at(o.u, y, 0), along) }));
    });
    const levels = new Map();
    for (const { side, y } of placed) levels.set(side.edge, [...new Set([...levels.get(side.edge) ?? [], +y.toFixed(2)])].sort((a, b) => a - b));
    for (const { o, y, along, normal, foot, side } of placed) {
      result.checked++;
      const at = (u, v) => foot.clone().addScaledVector(along, u).addScaledVector(normal, .035).setY(y + v);
      const neighbour = crossing(nearby, at, along, o);
      if (neighbour != null) result.candidates.push({ edge: side.edge, floor: levels.get(side.edge).indexOf(+y.toFixed(2)) + 1,
        u: side.u == null ? null : +side.u.toFixed(2), neighbour, x: +foot.x.toFixed(2), z: +foot.z.toFixed(2), y: +(y + o.y0).toFixed(2) });
      else if (inside(nearby, at, along, normal, o)) result.hidden++;
    }
    return result;
  });
}

// npm run joins -- 3511 house-289573950 --town=tmp/mine/today/town.json.gz
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { readOutlines } = await import('../../../scripts/town/outlines.mjs');
  const { outlineSeed } = await import('../../../scripts/town/plots.mjs');
  const args = process.argv.slice(2), town = args.find(a => a.startsWith('--town='))?.slice(7);
  const outlines = readOutlines(), numbers = new Map(outlines.map((o, i) => [outlineSeed(o.m), i]));
  const seeds = args.filter(a => !a.startsWith('--')).map(a => a.startsWith('house-') ? Number(a.slice(6)) : outlines[a] ? outlineSeed(outlines[a].m) : NaN);
  if (!seeds.length || !seeds.every(Number.isSafeInteger)) throw new Error('Supply house numbers or house-<seed> IDs');
  const { houses } = JSON.parse(gunzipSync(readFileSync(town ?? new URL('../../../public/today/town.json.gz', import.meta.url))));
  const name = seed => numbers.has(seed) ? '№' + numbers.get(seed) : 'house-' + seed;
  let found = 0;
  for (const r of checkOpeningJoins(houses, seeds, Number(args.find(a => a.startsWith('--year='))?.slice(7) ?? 2026))) {
    found += r.candidates.length;
    console.log(r.manual ? `${name(r.seed)}: своя модель, окна у соседей смотри в сцене`
      : `${name(r.seed)}: проёмов ${r.checked}, целиком внутри соседа ${r.hidden}, задевает сосед ${r.candidates.length}, закрывает своя накладка ${r.covered?.length ?? 0}`);
    for (const c of r.covered ?? []) console.log(`  x ${c.x}, z ${c.z}, низ ${c.y} м, ${c.pane}: закрыто ${Math.round(c.share * 100)} %, материал ${c.by.join(', ')}`);
    for (const c of r.candidates) console.log(`  x ${c.x}, z ${c.z}, низ ${c.y} м, стена ${c.edge ?? '—'}, ряд ${c.floor}, сосед ${name(c.neighbour)}`);
  }
  if (found) process.exitCode = 1;
}
