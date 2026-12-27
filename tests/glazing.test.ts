import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Town } from '../lib/town/city.ts';
import { archAt } from '../lib/town/glazing.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

// The owner saw a glazing bar that stopped short of its arch, with bare glass over it. No upright bar of a window may end like that.

const read = (id: string) => JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;
/** Not wooden bars: the iron lattice of the glasshouses, tracery of stone (any of the stones), and at Santa Ana the white wall itself between two windows in a corner. */
const NOT_BARS = new Set(['ironWhite', 'stone', 'shutter']), APART = new Set(['santa-ana']);

/** Buildings looked at already, in a year when they were the same to the last corner. */
const seen = new Set<string>();
/** Upright bars whose end hangs before bare glass by 4 cm or more: where, and how long the gap is. */
function hanging(kit: MeshKit, id = '') {
  type Bar = { m: string; lo: THREE.Vector3; hi: THREE.Vector3; n: THREE.Vector3 };
  const tris: { m: string; v: THREE.Vector3[] }[] = [], bars = new Map<string, Bar>(), grid = new Map<string, number[]>(), glass = (m: string) => m.startsWith('glass');
  let sum = 0;
  for (const [m, g] of kit.finish()) { const p = g.getAttribute('position'), index = g.getIndex(), n = index ? index.count : p.count; for (let k = 0; k < n; k += 3) tris.push({ m, v: [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(p, index ? index.getX(k + j) : k + j)) }); }
  for (const [i, { m, v }] of tris.entries()) sum += (m.length + i % 7 + 1) * (v[0].x + 2 * v[1].y + 3 * v[2].z);
  const same = `${id} ${tris.length} ${sum.toFixed(3)}`; if (!tris.some((t) => glass(t.m)) || (id && seen.has(same))) return [];
  for (const { m, v } of tris) {
    if (glass(m) || NOT_BARS.has(m) || m.startsWith('stone') || ![0, 1, 2].some((j) => { const [p, q] = [v[j], v[(j + 1) % 3]]; return Math.hypot(p.x - q.x, p.z - q.z) < 0.002 && Math.abs(p.y - q.y) >= 0.25; })) continue; // (upright, not a piece of the frame along an arch)
    const lo = v[0].clone().min(v[1]).min(v[2]), hi = v[0].clone().max(v[1]).max(v[2]), w = Math.hypot(hi.x - lo.x, hi.z - lo.z); if (w > 0.13 || w < 0.01) continue;
    const n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); if (Math.abs(n.y) < 0.05) bars.set([...lo, ...hi].map((q) => q.toFixed(3)).join(), { m, lo, hi, n });
  }
  // only the metres round the bars are looked into
  for (const { lo, hi } of bars.values()) for (let a = Math.floor(lo.x - 1.2); a <= hi.x + 1.2; a++) for (let b = Math.floor(lo.y - 0.7); b <= hi.y + 0.7; b++) for (let c = Math.floor(lo.z - 1.2); c <= hi.z + 1.2; c++) grid.set(`${a},${b},${c}`, []);
  if (bars.size) for (const [i, { v }] of tris.entries()) {
    const [x0, y0, z0, x1, y1, z1] = [Math.min(v[0].x, v[1].x, v[2].x), Math.min(v[0].y, v[1].y, v[2].y), Math.min(v[0].z, v[1].z, v[2].z), Math.max(v[0].x, v[1].x, v[2].x), Math.max(v[0].y, v[1].y, v[2].y), Math.max(v[0].z, v[1].z, v[2].z)];
    if ((x1 - x0) * (y1 - y0) * (z1 - z0) < 4000) for (let a = Math.floor(x0); a <= x1; a++) for (let b = Math.floor(y0); b <= y1; b++) for (let c = Math.floor(z0); c <= z1; c++) grid.get(`${a},${b},${c}`)?.push(i);
  }
  const ray = new THREE.Ray(), hit = new THREE.Vector3();
  /** What lies on a level line through `p`, from before it backwards: how far before, and of what. */
  const through = (p: THREE.Vector3, n: THREE.Vector3) => {
    const near = new Set<number>(), hits: [number, string][] = [];
    for (let s = -0.35; s <= 0.8; s += 0.25) for (const a of [-0.3, 0, 0.3]) for (const c of [-0.3, 0, 0.3]) for (const i of grid.get(`${Math.floor(p.x + n.x * s + a)},${Math.floor(p.y)},${Math.floor(p.z + n.z * s + c)}`) ?? []) near.add(i);
    ray.origin.copy(p).addScaledVector(n, 1); ray.direction.copy(n).negate();
    for (const i of near) { const [a, b, c] = tris[i].v; if (ray.intersectTriangle(a, b, c, false, hit)) { const s = 1 - hit.distanceTo(ray.origin); if (s > -0.4) hits.push([s, tris[i].m]); } }
    return hits.sort((a, b) => b[0] - a[0]);
  };
  const out: string[] = [];
  for (const { m, lo, hi, n: normal } of bars.values()) for (const n of [normal, normal.clone().negate()]) {
    const mid = lo.clone().add(hi).multiplyScalar(0.5), at = through(mid, n);
    if (!at.some(([s, m]) => glass(m) && s < 0.001 && s > -0.12) || at.some(([s]) => s > 0.02)) continue;
    const ends: string[] = [];
    for (const up of [1, -1]) {
      let gap = 0;
      for (let k = 1; k <= 30; k++) { const [first] = through(mid.clone().setY((up > 0 ? hi.y : lo.y) + up * 0.02 * k), n); if (!first || !glass(first[1]) || first[0] > 0.03 || first[0] < -0.14) break; gap = k * 0.02; }
      if (gap >= 0.04) ends.push(`${[mid.x, up > 0 ? hi.y : lo.y, mid.z].map((q) => q.toFixed(1))}: ${gap.toFixed(2)} m of bare glass ${up > 0 ? 'over' : 'under'} the bar`);
    }
    // (a short piece of iron with glass both over and under it is the handle of a glass door)
    if (ends.length < 2 || m !== 'iron' || hi.y - lo.y > 0.7) out.push(...ends);
  }
  if (!out.length) seen.add(same);
  return out;
}

test('a bar under an arch reaches the arch as it is drawn', () => {
  const bow = { u: 2, half: 0.6, spring: 3, rise: 0.6 };
  assert.ok(Math.abs(archAt(bow, 6, 2) - 3.6) < 1e-9); assert.ok(Math.abs(archAt(bow, 6, 1.4) - 3) < 1e-9); assert.ok(Math.abs(archAt(bow, 7, 2) - (3 + 0.6 * Math.sin(3 * Math.PI / 7))) < 1e-9);
  assert.equal(archAt({ ...bow, rise: 0 }, 6, 2), 3);
});

for (const [id, year] of [['y1777', 1777], ['y1873', 1873], ['y1934', 1934], ['today', 2026]] as const) test(`no glazing bar stops short of its window, ${year}`, () => {
  const town = read(id), wrong: string[] = [], step = Math.ceil(town.houses.length / 250);
  for (const it of town.monuments) { const draw = MONUMENTS[it.kind]; if (!draw || APART.has(it.id)) continue; const kit = new MeshKit(); draw(kit, it, () => 0, 0, year); const found = hanging(kit, it.id); if (found.length) wrong.push(`${it.id}: ${found.length}, ${found[0]}`); }
  for (let i = year % step; i < town.houses.length; i += step) { const kit = new MeshKit(); buildHouse(kit, town.houses[i], year, 0); const found = hanging(kit); if (found.length) wrong.push(`house at ${town.houses[i].at}: ${found.length}, ${found[0]}`); }
  assert.deepEqual(wrong, []);
});
