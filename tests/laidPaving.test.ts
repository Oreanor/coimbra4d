import '../scripts/town/turn.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { MeshKit, frameOf, groundFrom } from '../lib/town/build.ts';
import type { Ground, Monument, P, Street, Town } from '../lib/town/city.ts';
import { surfaceOf } from '../lib/town/laid.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { byHouses } from '../lib/town/monuments/navarroToday.ts';
import { pathOf } from '../lib/town/walls.ts';
import { inRing } from '../src/geometry/planar.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

// What is laid ON a street of today, a bay for cars, kerbs, white paint, must not sink into the paving as it is drawn there, on the land as it is (lib/town/laid.ts; era-details-2026.md, tickets 1312 and 1334).
const at = (file: string) => fileURLToPath(new URL(`../${file}`, import.meta.url)), read = (file: string) => JSON.parse(readFileSync(at(`data/${file}.json`), 'utf8'));
const town: Town = JSON.parse(gunzipSync(readFileSync(at('public/today/town.json.gz'))).toString()), rows = (read('streets') as Street[]).filter((w) => w.from <= 2026 && (w.to ?? 9999) > 2026), known = new Map(rows.map((w) => [w.id, w]));
// (the streets by hand as they are now; those of the map as in the town that is built)
const streets = [...town.streets.map((w) => known.get(w.id) ?? w), ...rows.filter((w) => !town.streets.some((o) => o.id === w.id))];
const land = drawnGround(await groundOf(at('public/today/dem/14'), 900)) as Ground, laid = { streets, quarters: town.quarters, ground: land };

/** The level faces of a thing that lie under the paving: how many, and how deep the worst. */
function sunk(id: string, detail: 0 | 1, told: boolean) {
  const row = (read('monuments') as Monument[]).find((m) => m.id === id)!, floor = (row as { floor?: number }).floor ?? land(...row.at), it = { ...row, floor }, top = surfaceOf(laid, it.outline!, detail, 2026), kit = new MeshKit(), out = { all: 0, low: 0, worst: 0, where: '' };
  MONUMENTS[it.kind](kit, it, groundFrom(it.at, it.turn, floor, land), detail, 2026, told ? laid : undefined);
  for (const [name, mesh] of kit.finish()) {
    const p = mesh.applyMatrix4(frameOf(it.at, it.turn ?? 0, floor)).getAttribute('position');
    for (let i = 0; i < p.count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), up = u[2] * v[0] - u[0] * v[2], side = Math.hypot(u[1] * v[2] - u[2] * v[1], u[0] * v[1] - u[1] * v[0]);
      if (up <= 1e-4 || side > up * 0.5) continue;
      const [x, y, z] = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3), street = top(x, z); if (street === null) continue;
      out.all++; if (street - y > 0.005) { out.low++; if (street - y > out.worst) { out.worst = street - y; out.where = `${name} ${x.toFixed(1)}, ${z.toFixed(1)}`; } }
    }
  }
  return out;
}

for (const id of ['avenida-navarro-2025', 'praca-da-republica-2026', 'republica-stop-north', 'republica-stop-theatre']) test(`${id} lies on the paving, not under it`, () => {
  for (const detail of [0, 1] as const) { const n = sunk(id, detail, true); assert.ok(n.all > 20, `${n.all} faces`); assert.ok(n.worst < 0.04 && n.low <= n.all * 0.01, `detail ${detail}: ${n.low} of ${n.all}, ${n.worst.toFixed(3)} m at ${n.where}`); }
});
test('by the land alone the avenue would sink: the check sees it', () => { const n = sunk('avenida-navarro-2025', 0, false); assert.ok(n.low > 50 && n.worst > 0.1, JSON.stringify(n)); });
test('the pavement of the avenue goes on to the houses without a step, and all of it lies in the outline', () => {
  const row = (read('monuments') as Monument[]).find((m) => m.id === 'avenida-navarro-2025')!, floor = land(...row.at), it = { ...row, floor }, top = surfaceOf(laid, it.outline!, 0, 2026), kit = new MeshKit(), walk: number[][] = [], edge = pathOf([...it.outline!, it.outline![0]]);
  MONUMENTS[it.kind](kit, it, groundFrom(it.at, it.turn, floor, land), 0, 2026, laid);
  for (const [name, mesh] of kit.finish()) {
    const p = mesh.applyMatrix4(frameOf(it.at, it.turn ?? 0, floor)).getAttribute('position');
    for (let i = 0; i < p.count; i += 3) { assert.ok(inRing(p.getX(i), p.getZ(i), it.outline!) || edge.nearest([p.getX(i), p.getZ(i)]).away < 0.35, `${name} ${p.getX(i).toFixed(1)}, ${p.getZ(i).toFixed(1)}`); if (name === 'marble') walk.push([0, 1, 2].flatMap((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)])); }
  }
  /** The highest of the street and of what is laid over it. */
  const over = ([x, z]: P) => walk.reduce((h, [ax, ay, az, bx, by, bz, cx, cy, cz]) => { const area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(area) < 1e-6) return h; const v = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / area, w = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / area; return v < -1e-4 || w < -1e-4 || v + w > 1.0001 ? h : Math.max(h, ay + (by - ay) * v + (cy - ay) * w); }, top(x, z) ?? -Infinity);
  let worst = 0, bare = 0, where = '';
  for (let s = 143; s < 460; s += 4.3) for (let u = 1.75, last: number | null = null, low: number | null = null; u < 4.2; u += 0.1) { const p = byHouses(s, u), at = top(...p); if (at === null) { last = low = null; continue; } const h = over(p); if (last !== null && Math.abs(h - last) > worst) { worst = Math.abs(h - last); where = `${s.toFixed(1)}, ${u.toFixed(1)}`; } if (low !== null) bare = Math.max(bare, low - at); last = h; low = at; }
  assert.ok(bare > 0.2, `by itself the street has a step there: ${bare.toFixed(2)}`); assert.ok(worst < 0.07, `a step of ${worst.toFixed(2)} at ${where}`);
});
test('no street, no height', () => { const top = surfaceOf(laid, [[-140, 405], [-130, 405], [-130, 415]], 0, 2026); assert.equal(top(-5000, -5000), null); });
