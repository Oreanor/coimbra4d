import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House, Monument, P } from '../lib/town/city.ts';
import { poolOf } from '../lib/town/monuments/medievalClara.ts';
import { groundOf } from '../scripts/town/ground.mjs';

// The water round Santa Clara-a-Velha and the houses of the street above it. TOWNS=<folder>: years built aside, in place of public/.
const ROOT = process.env.TOWNS ?? new URL('../public', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const inside = (r: readonly P[], x: number, z: number) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };
for (const id of ['y1777', 'y1873', 'y1934']) test(`no house of ${id.slice(1)} stands in the pool of Santa Clara`, { skip: !existsSync(`${ROOT}/${id}/town.json.gz`) }, async () => {
  const town = JSON.parse(gunzipSync(readFileSync(`${ROOT}/${id}/town.json.gz`)).toString()) as { houses: House[]; monuments: Monument[] }, ground = await groundOf(`${ROOT}/${id}/dem/14`) as (x: number, z: number) => number, church = town.monuments.find((m) => m.id === 'santa-clara-velha')!;
  const a = church.turn * Math.PI / 180, out = (x: number, z: number): P => [church.at[0] - Math.cos(a) * x + Math.sin(a) * z, church.at[1] - Math.sin(a) * x - Math.cos(a) * z], pool = poolOf(church, (x, z) => ground(...out(x, z)));
  assert.ok(pool, 'there is a pool'); const ring = pool.ring.map(([x, z]) => out(x, z)), area = Math.abs(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  assert.ok(area > 700, `the pool is ${area.toFixed(0)} m2`);
  for (const h of town.houses) {
    const b = h.turn * Math.PI / 180, ox = Math.sin(b), oz = -Math.cos(b), plan = h.outline ?? ([[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]] as P[]).map(([u, v]): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v]);
    for (const p of plan) assert.ok(!inside(ring, p[0], p[1]), `a corner of the house at ${h.at}`); for (const p of ring) assert.ok(!inside(plan, p[0], p[1]), `the pool's edge in the house at ${h.at}`);
  }
});
