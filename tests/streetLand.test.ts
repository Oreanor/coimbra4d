import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { Street } from '../lib/town/city.ts';
import { inReach } from '../lib/reach.ts';
import { measuredCourse } from '../lib/town/gardenWalk.ts';
import { surveyedGrade } from '../lib/town/streetGrade.ts';
import { YEARS } from '../lib/town/years.ts';
import { layStreets } from '../scripts/streetLand.mjs';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

// The streets on the land as it is drawn, whose triangles are wider than a lane (scripts/streetLand.mjs).
// TOWNS=<folder>: years built aside, in place of public/.

/** A line every 2 m or less, with how far along each place is. */
function along(line: readonly (readonly [number, number])[]) {
  const out: { x: number; z: number; s: number }[] = [];
  line.forEach((q, i) => { if (!i) { out.push({ x: q[0], z: q[1], s: 0 }); return; } const p = line[i - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 2)), from = out.at(-1)!.s; for (let k = 1; k <= n; k++) out.push({ x: p[0] + (q[0] - p[0]) * k / n, z: p[1] + (q[1] - p[1]) * k / n, s: from + l * k / n }); });
  return out;
}
/** How many metres of it climb by more than `most` on ten metres, and the steepest of them. */
function steep(line: ReturnType<typeof along>, h: (x: number, z: number) => number, most: number) {
  let far = 0, worst = 0, at = ''; const y = line.map((p) => h(p.x, p.z));
  for (let i = 0, j = 0; i < line.length; i++) { while (j < line.length - 1 && line[j].s - line[i].s < 10) j++; const l = line[j].s - line[i].s; if (l < 8) break; const v = Math.abs(y[j] - y[i]) / l; if (v > most) far += 2; if (v > worst) { worst = v; at = `${line[i].x.toFixed(0)},${line[i].z.toFixed(0)}`; } }
  return { far, worst, at };
}
/** How far it goes up against its own fall (or down against its climb), m. */
function against(line: ReturnType<typeof along>, h: (x: number, z: number) => number) { let up = 0, down = 0; for (let i = 5; i < line.length; i += 5) { const d = h(line[i].x, line[i].z) - h(line[i - 5].x, line[i - 5].z); if (d > 0) up += d; else down -= d; } return Math.min(up, down); }

test('a street across a steep hill falls evenly on the drawn land, and a hill without a street stays as it is', () => {
  const W = 256, fall = 7.3, dem = new Float32Array(W * W), free = new Float32Array(W * W).fill(1), hill = (x: number, z: number) => 60 + z * 0.4 + Math.sin(x / 13) * 1.5 + Math.sin(z / 9 + x / 17) * 1.2;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) dem[j * W + i] = hill((i + 0.5 - W / 2) * fall, (j + 0.5 - W / 2) * fall);
  const was = dem.slice(), ways = [{ kind: 'lane', width: 4, line: [[-220, -60], [-60, -44], [40, 4], [200, 20]] }, { kind: 'lane', width: 3, line: [[40, 4], [90, -70], [210, -90]] }] as const, at = (x: number, z: number) => [x / fall + W / 2, z / fall + W / 2];
  const { mids, off } = layStreets(dem, { dw: W, px: W, at, metre: fall, ways, free }) as { mids: { x: number; y: number; h: number }[][]; off: { grid: number; mean: number; few: number }[] };
  for (const o of off) assert.ok(o.mean < (o.grid < 128 ? 0.3 : 0.15) && o.few < (o.grid < 128 ? 1 : 0.6), `grid ${o.grid}: off the street by ${o.mean} m, 2 % by over ${o.few}`);
  for (const line of mids) for (let i = 3; i < line.length; i++) { const l = Math.hypot(line[i].x - line[i - 3].x, line[i].y - line[i - 3].y); if (l > 8) assert.ok(Math.abs(line[i].h - line[i - 3].h) / l < 0.36, `${line[i].x}, ${line[i].y}`); }
  let moved = 0; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5 - W / 2) * fall, z = (j + 0.5 - W / 2) * fall; if (z > 90 || z < -170) moved = Math.max(moved, Math.abs(dem[j * W + i] - was[j * W + i])); }
  assert.equal(moved, 0);
});

/** What is walked on: the drawn land, but the Calçada Martim de Freitas of 2026 has its own surface by the laser of 2024, and the land is pressed down under it (scripts/land.mjs, ticket 1326). */
function paved(way: Street, year: number, drawn: (x: number, z: number) => number) {
  if (year !== 2026 || way.id !== 'calcada-martim-de-freitas') return drawn;
  const path = measuredCourse(way);
  return (x: number, z: number) => { const y = surveyedGrade(path.nearest([x, z]).s); assert.ok(drawn(x, z) < y + 0.05, `the land stands ${(drawn(x, z) - y).toFixed(2)} m over the roadway at ${x.toFixed(0)}, ${z.toFixed(0)}`); return y; };
}

const ROOT = process.env.TOWNS ?? new URL('../public', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
for (const { id, year } of YEARS) {
  const has = existsSync(`${ROOT}/${id}/town.json.gz`) && existsSync(`${ROOT}/${id}/dem/14`);
  test(`the streets of ${year} can be walked up, and do not go up and down where the land does not`, { skip: !has }, async () => {
    const streets = (JSON.parse(gunzipSync(readFileSync(`${ROOT}/${id}/town.json.gz`)).toString()) as { streets: Street[] }).streets.filter((s) => s.kind !== 'square' && s.kind !== 'bridge'), ground = await groundOf(`${ROOT}/${id}/dem/14`), drawn = drawnGround(ground) as (x: number, z: number) => number;
    let far = 0; const worst: string[] = [], waves: string[] = [];
    for (const s of streets) {
      const line = along(s.line).filter((p) => inReach(p.x, p.z)); if (line.length < 2) continue; const road = paved(s, year, drawn), more = against(line, road) - against(line, ground); if (more > 2) waves.push(`${s.id}: ${more.toFixed(1)} m`);
      if (s.kind === 'steps') continue; const it = steep(line, road, 0.35); far += it.far; if (it.worst > 0.48) worst.push(`${s.id}: ${(it.worst * 100).toFixed(0)} % at ${it.at}`);
    }
    assert.deepEqual(waves, [], 'climbs against its fall');
    // (what is left: lanes that run one below the other nearer than a triangle is wide, as at the bend of the Couraça da Estrela; before 1500 the guessed way down from the gate there)
    assert.ok(far <= (year < 1500 ? 70 : 40), `${far} m of street over 35 %`); if (year >= 1500) assert.deepEqual(worst, []);
  });
}
