import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, P } from '../lib/town/city.ts';
import { inside } from '../scripts/town/outlines.mjs';

// Ticket 1244, in the finished slices: a house without an outline of its own sees its neighbours as often as one that has it. SLICES=folder reads a trial.
const FOLDER = process.env.SLICES ?? 'public';
const planOf = (h: House): P[] => { if (h.outline) return h.outline as P[]; const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v]; return [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)]; };
/** Of the houses with another 0.7 m before the better half of a side wall, how many have it marked. */
function seen(houses: readonly House[], outlined: boolean) {
  const plans = houses.map(planOf); let all = 0, marked = 0;
  houses.forEach((h, i) => {
    if (!!h.outline !== outlined) return;
    const a = h.turn * Math.PI / 180, fx = Math.sin(a), fz = -Math.cos(a), ring = plans[i], near = plans.filter((_, j) => j !== i && Math.hypot(houses[j].at[0] - h.at[0], houses[j].at[1] - h.at[1]) < 60), tally = [[0, 0], [0, 0]];
    ring.forEach((p, k) => {
      const q = ring[(k + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!k || l < 0.5) return;
      let nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l; if (inside(ring, (p[0] + q[0]) / 2 + nx * 0.05, (p[1] + q[1]) / 2 + nz * 0.05)) { nx = -nx; nz = -nz; }
      const out = nx * fx + nz * fz; if (out > 0.75 || out < -0.6) return;
      for (const s of [0.12, 0.3, 0.5, 0.7, 0.88]) { const t = tally[nx * fz - nz * fx > 0 ? 1 : 0]; t[1] += l; if (near.some((r) => inside(r, p[0] + (q[0] - p[0]) * s + nx * 0.7, p[1] + (q[1] - p[1]) * s + nz * 0.7))) t[0] += l; }
    });
    const sides = [0, 1].filter((k) => tally[k][1] && tally[k][0] / tally[k][1] > 0.5); if (!sides.length) return; all++; if (sides.some((k) => h.joined?.[k])) marked++;
  });
  return marked / all;
}
// (slices older than this work have nothing to show: they wait for the common rebuild)
const skip = !(JSON.parse(gunzipSync(readFileSync(`${FOLDER}/y1570/town.json.gz`)).toString()) as { streets: { id: string }[] }).streets.some((s) => s.id === 'rua-da-ilha-1550') && 'waits for the rebuilt slices';
for (const id of ['kingdom', 'y1395', 'y1500', 'y1570', 'y1660', 'y1777', 'y1873']) test(`${id}: plain houses see their neighbours as the traced ones do`, { skip }, () => {
  const { houses } = JSON.parse(gunzipSync(readFileSync(`${FOLDER}/${id}/town.json.gz`)).toString()) as { houses: House[] }, traced = seen(houses, true), plain = seen(houses, false);
  assert.ok(plain > traced - 0.05, `${(plain * 100).toFixed(1)} against ${(traced * 100).toFixed(1)} %`);
});
