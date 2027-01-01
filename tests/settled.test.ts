import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { readPlants } from '../lib/plantData.ts';
import type { House, Monument, Street, Town } from '../lib/town/city.ts';
import { SPECIES } from '../lib/species.ts';
import { deckOf } from '../lib/town/ways.ts';
import { YEARS } from '../lib/town/years.ts';
import { monumentCourts } from '../scripts/town/courts.mjs';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

// How the town of every year sits on its land, as it was built into public/ (or the folder PUB).
type P = [number, number]; type Ground = (x: number, z: number) => number;
const pub = process.env.PUB ? `${process.env.PUB}/` : fileURLToPath(new URL('../public/', import.meta.url));
const YEARS_THERE = await Promise.all(YEARS.filter(({ id }) => existsSync(`${pub}${id}/town.json.gz`)).map(async ({ id, year }) => {
  const land = await groundOf(`${pub}${id}/dem/14`) as Ground;
  return { id, year, land, drawn: drawnGround(land) as Ground, town: JSON.parse(gunzipSync(readFileSync(`${pub}${id}/town.json.gz`)).toString()) as Town };
}));
const inside = (r: readonly (readonly number[])[], x: number, z: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const planOf = (at: readonly number[], turn: number, w: number, d: number, less = 0): P[] => { const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), p = (u: number, v: number): P => [at[0] + oz * u - ox * v, at[1] - ox * u - oz * v]; return [p(-w / 2 + less, less), p(w / 2 - less, less), p(w / 2 - less, d - less), p(-w / 2 + less, d - less)]; };
const ringOf = (h: House) => (h.outline ?? planOf(h.at, h.turn, h.w, h.d)) as P[];
/** What lies near a place, by squares of 20 m. */
function near<T>(all: T[], ring: (t: T) => P[]) { const m = new Map<string, { t: T; r: P[] }[]>(); for (const t of all) { const r = ring(t), xs = r.map((p) => Math.floor(p[0] / 20)), zs = r.map((p) => Math.floor(p[1] / 20)); for (let i = Math.min(...xs); i <= Math.max(...xs); i++) for (let j = Math.min(...zs); j <= Math.max(...zs); j++) { const k = `${i}/${j}`; (m.get(k) ?? m.set(k, []).get(k)!).push({ t, r }); } } return (x: number, z: number) => m.get(`${Math.floor(x / 20)}/${Math.floor(z / 20)}`) ?? []; }
const OPEN = /garden|sereia|yard|university-ranges|romanForumYard|Fair|cloister|court|stadium|terrace|bounds|madeGround|rubble/i;

for (const { id, year, land, drawn, town } of YEARS_THERE) {
  test(`${year}: nothing grows inside a house or a building`, () => {
    const plants = readPlants(new Uint8Array(gunzipSync(readFileSync(`${pub}${id}/plants.bin.gz`)))), houses = near(town.houses, ringOf), tall = near(town.monuments.filter((m) => !OPEN.test(m.kind + m.id + (m.look?.pad === false ? JSON.stringify(m.look) : ''))) as Monument[], (m) => (m as { outline?: P[] }).outline ?? planOf(m.at, m.turn, m.size[0], m.size[1], 1)), bad: string[] = [];
    const paved = town.monuments.flatMap((m) => Array.isArray(m.paving) ? m.paving.map((ring) => ({ id: m.id, ring })) : []);
    for (let i = 0; i < plants.count; i++) {
      const x = plants.x[i], z = plants.y[i];
      if (Math.abs(x) > 3200 || Math.abs(z) > 3200) continue;
      for (const { t, r } of houses(x, z)) {
        if (inside(r, x, z) && !t.courts?.rings.some(hole => inside(hole, x, z))) bad.push(`a house at ${r[0].map(Math.round)}`);
      }
      // (on paved ground of its own, a quay or a deck, the trees of the photographs stand, but no reed or bush: Monument.paving)
      const low = SPECIES[plants.kind[i] >> 3].height < 3;
      for (const { t, r } of tall(x, z)) if (inside(r, x, z) && (low || !t.paving) && !monumentCourts(t).some((hole: P[]) => inside(hole, x, z))) bad.push(t.id);
      if (low) for (const { id: whose, ring } of paved) if (inside(ring, x, z)) bad.push(`the paving of ${whose}`);
    }
    assert.deepEqual([...new Set(bad)].slice(0, 12), [], `${bad.length} plants`);
  });
  test(`${year}: no house stands in the way up to a bridge, and the small bridges are easy to go over`, () => {
    const bad: string[] = [];
    for (const s of town.streets.filter((s) => s.kind === 'bridge')) {
      const deck = deckOf(s as Street, land, town.streets), [a, b] = [s.line[0], s.line.at(-1)!], length = Math.hypot(a[0] - b[0], a[1] - b[1]);
      for (const h of town.houses) { const r = ringOf(h), [mx, mz] = [r.reduce((t, p) => t + p[0], 0) / r.length, r.reduce((t, p) => t + p[1], 0) / r.length]; if (Math.min(Math.hypot(mx - a[0], mz - a[1]), Math.hypot(mx - b[0], mz - b[1])) > 120) continue; const y = deck(mx, mz); if (y !== null && y > drawn(mx, mz) + 0.8) bad.push(`${s.id}: a house at ${h.at}`); }
      if (length > 60) continue;
      const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length]; let last: number | null = null;
      // (one that turns back over itself, as a footbridge with ramps does, is gone over along its own line: straight across, one would step from ramp to ramp)
      const legs = s.line.slice(1).map((q, i) => Math.hypot(q[0] - s.line[i][0], q[1] - s.line[i][1])), along = legs.reduce((t, l) => t + l, 0), folded = along > length * 1.5, spots: number[][] = [];
      if (folded) for (const [i, l] of legs.entries()) for (let k = 0; k < l; k += 2) spots.push([s.line[i][0] + (s.line[i + 1][0] - s.line[i][0]) * k / l, s.line[i][1] + (s.line[i + 1][1] - s.line[i][1]) * k / l]); else for (let k = -30; k <= length + 30; k += 2) spots.push([a[0] + ux * k, a[1] + uz * k]);
      for (const [x, z] of spots) { const y = deck(x, z); if (y !== null && last !== null && Math.abs(y - last) / 2 > 0.16) { bad.push(`${s.id}: ${Math.round(Math.abs(y - last) * 50)} % steep`); break; } last = y; }
    }
    assert.deepEqual(bad, []);
  });
  test(`${year}: the streets lie level from side to side, the houses stand on the land`, () => {
    let all = 0, tilted = 0, off = 0;
    for (const s of town.streets) if (s.kind !== 'bridge' && s.kind !== 'square') for (let i = 1; i < s.line.length; i++) { const [p, q] = [s.line[i - 1], s.line[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.5) continue; const x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, ux = (q[0] - p[0]) / l * s.width / 2, uz = (q[1] - p[1]) / l * s.width / 2; all += l; if (Math.abs(drawn(x - uz, z + ux) - drawn(x + uz, z - ux)) / s.width > 0.3) tilted += l; }
    for (const h of town.houses) { const a = h.turn * Math.PI / 180, d = h.floor - drawn(h.at[0] + Math.sin(a) * 0.6, h.at[1] - Math.cos(a) * 0.6); if (Math.abs(d) > 1.6) off++; }
    assert.ok(tilted < all * 0.12, `${Math.round(100 * tilted / all)} % of the streets lean by over 30 %`);
    assert.ok(off <= town.houses.length * 0.02, `${off} of ${town.houses.length} houses have their front over 1.6 m off the land`);
  });
}
test('the bridge of 1131 has one height in all its years', () => {
  const tops = YEARS_THERE.flatMap(({ year, land, town }) => town.streets.filter((s) => s.id === 'ponte-afonsina').map((s) => { const [a, b] = [s.line[0], s.line[1]]; return { year, y: deckOf(s as Street, land, town.streets)((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)! }; }));
  assert.ok(tops.length < 2 || Math.max(...tops.map((t) => t.y)) - Math.min(...tops.map((t) => t.y)) < 0.4, JSON.stringify(tops));
});
