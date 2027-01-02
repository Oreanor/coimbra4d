import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { GARDEN as BEDS } from '../lib/town/monuments/botanicGarden.ts';
import { BENTO_CHAPEL_KINDS } from '../lib/town/monuments/bentoChapel.ts';
import { CORNERS, DECKS, GARDEN_BOX, NORTH_FLIGHTS, NORTH_UP, POOL, across, gardenLevel, on, place, standing } from '../lib/town/monuments/gardenPlan.ts';
import { sown, type Green } from '../lib/town/greens.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';
import { FORUM } from '../lib/coimbra.ts';
import { metresFrom } from '../lib/FreeEye.ts';
const GARDEN: typeof BEDS = { ...BEDS, ...BENTO_CHAPEL_KINDS };

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const ALL = (read('monuments') as Monument[]).filter((m) => m.site === 'botanic-garden'), YEARS = [1660, 1777, 1873, 1934, 2026] as const;
const at = (year: number) => ALL.filter((m) => m.from <= year && year < (m.to ?? Infinity)), ids = (year: number) => at(year).map((m) => m.id);
/** Gathers what is amiss, so that one run names all of it. */
const list = () => { const wrong: string[] = []; return { ok: (good: boolean, say: string) => { if (!good) wrong.push(say); }, end: () => assert.deepEqual(wrong, []) }; };
/** The hill as it falls from the street to the river, coarse: about what lies under the garden. */
const hill = (x: number, z: number) => Math.min(90, 62 + Math.max(0, x - 300) * 0.16 + (z - 340) * 0.01);

/** Every triangle of a part in metres of the town, heights over the sea (what has no floor of its own gets the land's, as scripts/land.mjs gives it). */
function drawn(m: Monument, year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), floor = m.floor ?? hill(m.at[0], m.at[1]);
  const to = (x: number, z: number): [number, number] => [m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz];
  GARDEN[m.kind](kit, { ...m, floor }, (x, z) => hill(...to(x, z)) - floor, detail, year);
  const parts = kit.finish(), all: number[] = [];
  for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, z] = to(p.getX(i), p.getZ(i)); all.push(x, p.getY(i) + floor, z); } }
  return { all, names: [...parts.keys()] };
}

test('the north walk follows each tread across both flights and meets the landings without a jump', () => {
  const [dx, dz] = NORTH_UP;
  for (const { foot, low, high, run, half, steps } of NORTH_FLIGHTS) {
    for (const year of [1873, 1934, 1960, 2026]) for (const u of [0, half - 0.01, 0.01 - half]) {
      const height = (t: number) => gardenLevel(foot[0] + dx * t - dz * u, foot[1] + dz * t + dx * u, year);
      assert.equal(height(-0.01), low);
      assert.equal(height(run + 0.01), high);
      for (let i = 0; i < steps; i++) {
        const t = run * i / steps, before = height(t - 0.001), after = height(t + 0.001);
        assert.ok(before != null && after != null && Math.abs(after - before - (high - low) / steps) < 1e-6);
      }
    }
  }
});

test('every part has its own years, and only what stood in a year is drawn in it', () => {
  const w = list(), has = (year: number, id: string, yes = true) => w.ok(ids(year).includes(id) === yes, `${id} ${yes ? 'is wanting' : 'stands'} in ${year}`);
  for (const y of [1660, 1777]) for (const id of ['botanic-garden', 'botanic-pool', 'botanic-gate', 'botanic-glasshouse', 'botanic-terraces', 'botanic-brotero']) has(y, id, false);
  has(1777, 'botanic-garden-first'); has(1660, 'botanic-garden-first', false); has(1873, 'botanic-strips'); has(1873, 'botanic-rings', false); has(1934, 'botanic-rings'); has(1934, 'botanic-strips', false);
  has(1873, 'botanic-brotero', false); has(1934, 'botanic-brotero'); has(1934, 'botanic-henriques', false); has(2026, 'botanic-henriques'); has(1934, 'botanic-bridge', false); has(2026, 'botanic-bridge');
  for (const y of [1873, 1934, 2026]) for (const id of ['botanic-garden', 'botanic-pool', 'botanic-gate', 'botanic-glasshouse', 'botanic-terraces']) has(y, id);
  for (const m of ALL) { w.ok(!!m.source && m.source.length > 20, `${m.id} names no source`); w.ok(m.kind in GARDEN, `${m.id}: no builder ${m.kind}`); }
  w.end();
});

test('the gate stands on the east by the street and looks to it; the pool is where it was measured', () => {
  const gate = ALL.find((m) => m.id === 'botanic-gate')!, pool = ALL.find((m) => m.id === 'botanic-pool')!;
  assert.ok(Math.hypot(gate.at[0] - 461.1, gate.at[1] - 345) < 1.5, String(gate.at)); assert.ok(Math.abs(gate.turn - 78) < 3);
  const { all } = drawn(pool, 1873, 0); let x0 = Infinity, x1 = -Infinity, up = -Infinity; for (let i = 0; i < all.length; i += 3) { const [u] = across(all[i], all[i + 2]); x0 = Math.min(x0, u); x1 = Math.max(x1, u); up = Math.max(up, all[i + 1]); }
  assert.ok(Math.abs(x1 - x0 - 13.9) < 1.2 && Math.abs(x0 + x1) < 0.4, `${x0} ${x1}`); assert.ok(up < 74.6, `no fountain before 1949, ${up}`);
  const later = drawn(pool, 2026, 0).all; let top = -Infinity; for (let i = 1; i < later.length; i += 3) top = Math.max(top, later[i]); assert.ok(top > 78 && top < 80.5, `the fountain of 1949, ${top}`);
});

test('the levels are those of the survey, and no two floors lie in each other', () => {
  for (const [id, x, z, y] of [['square', 350, 345, 73], ['walk by the east parapet', 409, 372, 76], ['terrace of the glasshouse', 385, 292, 78.3]] as const) assert.ok(Math.abs((gardenLevel(x, z, 2026) ?? 0) - y) < 0.4, `${id}: ${gardenLevel(x, z, 2026)}`);
  assert.equal(gardenLevel(200, 100, 2026), null); assert.equal(gardenLevel(350, 345, 1660), null);
  const [x0, z0, x1, z1] = GARDEN_BOX, w = list();
  for (const year of YEARS) for (let x = x0; x < x1; x += 2.5) for (let z = z0; z < z1; z += 2.5) { const n = DECKS.filter((d) => standing(d, year) && z > d.w[0][0] + 0.2 && z < d.w[d.w.length - 1][0] - 0.2 && x > on(d.w, z) + 0.2 && x < on(d.e, z) - 0.2); w.ok(n.length < 2, `${year}: ${n.map((d) => d.id)} at ${x},${z}`); }
  w.end();
});

test('the whole keeps to its share of triangles, near and far, of known materials', () => {
  // (a third of the nearest kind are the upright bars of the rails on the terraces' edges, which every photograph shows; from afar there are none; a thousand more since 26.12.2026 for the framed windows with bars in the north wall, today; the chapel of São Bento, a building by itself in the wood, has limits of its own: bentoChapel.test.ts; so have the carved figures of Brotero and Henriques: brotero.test.ts, henriques.test.ts)
  const w = list();
  for (const year of YEARS) for (const [detail, most] of [[0, 40500], [1, 8900], [2, 1800]] as const) {
    let n = 0; for (const m of at(year)) { const { all, names } = drawn(m, year, detail); if (!(m.kind in BENTO_CHAPEL_KINDS) && m.id !== 'botanic-brotero' && m.id !== 'botanic-henriques') n += all.length / 9; w.ok(all.every(Number.isFinite), `${m.id}: not a number`); for (const name of names) w.ok(name in PALETTE, `${m.id}: ${name}`); }
    w.ok(n <= most, `${year}, detail ${detail}: ${Math.round(n)} triangles`);
  }
  w.end();
});

test('nothing hangs over its floor and nothing lies lost below the garden', () => {
  // (Henriques stands on the terrace of São Bento, which the coarse hill above leaves out; his foot is held to the laser survey in henriques.test.ts)
  const w = list();
  for (const year of [1777, 1873, 1934, 2026]) for (const m of at(year)) if (m.id !== 'botanic-henriques') {
    const { all } = drawn(m, year, 0); let low = Infinity, x = 0, z = 0; for (let i = 0; i < all.length; i += 3) if (all[i + 1] < low) { low = all[i + 1]; x = all[i]; z = all[i + 2]; }
    const floor = gardenLevel(x, z, year) ?? hill(x, z); w.ok(low < floor + 0.15 || m.id === 'botanic-bridge', `${m.id} hangs ${(low - floor).toFixed(2)} m over its ground`); w.ok(low > 45, `${m.id} goes down to ${low}`);
  }
  w.end();
});

test('known trees of the garden keep off the pool, the stairs of the square and its walls', () => {
  const greens = read('greens') as Green[], w = list();
  const wall = (x: number, z: number) => Math.min(...CORNERS.map((a, i) => { const b = CORNERS[(i + 1) % 4], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }));
  for (const year of [1777, 1873, 1934, 2026]) for (const p of sown(greens, [], year, 800)) {
    if (!/^(botanico|1934-botanic)/.test((p.green as { id?: string }).id ?? '') || !p.green.at) continue;
    if (year >= 1791) { w.ok(Math.hypot(p.x - POOL[0], p.y - POOL[1]) > 7.2, `${year}: ${p.id} in the pool at ${p.x},${p.y}`); w.ok(wall(p.x, p.y) > 0.45, `${year}: ${p.id} of ${(p.green as { id?: string }).id} in a wall of the square at ${p.x},${p.y}`); }
  }
  assert.ok(across(...place(12, -7))[0] - 12 < 1e-9); w.end();
});

test('one can walk in the garden and through its gate, and nobody has built a house in it', () => {
  const solids = new Solids({ houses: [], walls: [], monuments: at(2026).map((m) => ({ ...m, floor: m.floor ?? hill(m.at[0], m.at[1]) })) as never }), w = list(), [east] = metresFrom([FORUM[0] + 1e-3, FORUM[1]], FORUM), [, north] = metresFrom([FORUM[0], FORUM[1] + 1e-3], FORUM);
  const shut = (x: number, z: number, y: number) => solids.blocked([FORUM[0] + x / east * 1e-3, FORUM[1] - z / north * 1e-3], y + 1.7, () => y);
  for (const [what, x, z] of [['the square', 375, 350], ['the lower walk', 409, 372], ['the second terrace', 430, 330], ['the forecourt', 446, 357], ['the gate', 461.3, 345], ['the lime walk', 424, 460], ['the last level in the south', 480, 560]] as const) w.ok(!shut(x, z, gardenLevel(x, z, 2026) ?? 86.5), `${what} is barred`);
  w.ok(shut(346, 299, 78.3), 'the glasshouse is not barred'); w.ok(shut(470.2, 388, 87.1), 'the railing to the street is not barred');
  // (what keeps the ordinary houses out: scripts/town/plots.mjs fills the outline of an entry that is `snug`)
  const south = ALL.find((m) => m.id === 'botanic-south')!; w.ok(!!south.look?.snug && !!south.outline, 'the southern garden has no outline'); const ring = south.outline!; let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > 499) !== (ring[j][1] > 499) && 409 < (ring[j][0] - ring[i][0]) * (499 - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) hit = !hit; w.ok(hit, 'the medicinal school lies outside of it');
  w.end();
});

test('the ways up to the gates are free of trees that stand in rows, and the beds lie where the plans of each time have them', () => {
  assert.ok(Number(ALL.find((m) => m.id === 'botanic-gate')!.look?.way) >= 10, 'no way up to the gate');
  const w = list(), green = (year: number, x: number, z: number) => { const y = gardenLevel(x, z, year)!; let n = 0; for (const id of ['botanic-terraces', 'botanic-south', 'botanic-garden-first']) { const m = at(year).find((e) => e.id === id); if (!m) continue; const kit = new MeshKit(), a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), floor = m.floor!; GARDEN[m.kind](kit, { ...m, floor }, () => -1, 0, year); for (const [name, g] of kit.finish()) if (/lawn|leaf|bedEarth/.test(name)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) { let mx = 0, mz = 0; for (const k of [0, 1, 2]) { const X = p.getX(i + k), Z = p.getZ(i + k); mx += (m.at[0] + X * oz + Z * ox) / 3; mz += (m.at[1] - X * ox + Z * oz) / 3; } if (Math.hypot(mx - x, mz - z) < 9 && Math.abs(p.getY(i) + floor - y) < 1.2) n++; } } } return n; };
  w.ok(green(1777, 350, 345) === 0, 'beds in 1777: Brotero found none in 1791'); w.ok(green(1873, 405, 490) > 8, 'no strips in the medicinal school of 1873'); w.ok(green(2026, 405, 455) < 6, 'strips in the school of today'); w.ok(green(1873, 440, 322) > 8, 'no strips on the terraces of 1873'); w.ok(green(1934, 461, 480) > 8, 'no strips on the second terrace of 1934'); w.ok(green(2026, 412, 335) > 8, 'no strips on the third terrace of today: the air photographs show them');
  w.end();
});

test('nobody sees the back of a face of the gate, the glasshouse or the garden as a whole', () => {
  const w = list();
  // (the garden as a whole: the back of a wall that holds a terrace is hidden by the terrace, which is another part)
  for (const [id, year, looks] of [['botanic-gate', 2026, [[0.98, -0.21], [0.7, 0.7], [0.7, -0.7], [-0.98, 0.21]]], ['botanic-glasshouse', 2026, [[0, 1], [1, 0.2], [-1, 0.2], [0, -1]]], ['botanic-brotero', 2026, [[0, 1], [1, 0], [-1, 0], [0, -1]]], ['', 1873, [[0.97, -0.24], [-0.97, 0.24], [0.24, 0.97], [-0.24, -0.97]]], ['', 2026, [[-0.5, 0.86], [0.7, 0.7]]]] as const) {
    const all = at(year).filter((e) => !id || e.id === id).flatMap((e) => drawn(e, year, 0).all);
    for (const [dx, dz] of looks) { // looking along (−dx, −dz) and a little down: of the first hit on each ray, how many show their back
      const k = Math.hypot(dx, dz), d = [-dx / k * 0.94, -0.34, -dz / k * 0.94], s = [-d[2], 0, d[0]], sl = Math.hypot(s[0], s[2]), S = [s[0] / sl, 0, s[2] / sl], U = [S[1] * d[2] - S[2] * d[1], S[2] * d[0] - S[0] * d[2], S[0] * d[1] - S[1] * d[0]], dot = (a: readonly number[], i: number) => a[0] * all[i] + a[1] * all[i + 1] + a[2] * all[i + 2];
      const step = id ? 0.21 : 0.4, best = new Map<string, [number, number, number]>();
      for (let i = 0; i < all.length; i += 9) {
        const p = [0, 3, 6].map((j) => [dot(S, i + j), dot(U, i + j), dot(d, i + j)]), area = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]); if (Math.abs(area) < 1e-6) continue;
        for (let a = Math.ceil((Math.min(p[0][0], p[1][0], p[2][0]) - 0.0137) / step); a * step + 0.0137 <= Math.max(p[0][0], p[1][0], p[2][0]); a++) for (let b = Math.ceil((Math.min(p[0][1], p[1][1], p[2][1]) - 0.0071) / step); b * step + 0.0071 <= Math.max(p[0][1], p[1][1], p[2][1]); b++) {
          const X = a * step + 0.0137, Y = b * step + 0.0071, e = (q: number[], r: number[]) => (r[0] - q[0]) * (Y - q[1]) - (X - q[0]) * (r[1] - q[1]), [u, v, t] = [e(p[1], p[2]) / area, e(p[2], p[0]) / area, e(p[0], p[1]) / area]; if (u < 0 || v < 0 || t < 0) continue;
          const far = u * p[0][2] + v * p[1][2] + t * p[2][2], key = `${a}/${b}`, old = best.get(key); if (old && Math.abs(far - old[0]) < 1e-3 && old[1] * area <= 0) old[1] = 0; else if (!old || far < old[0]) best.set(key, [far, area, i]);
        }
      }
      const seen = [...best.values()], sign = Math.sign(seen.filter(([, a]) => a > 0).length - seen.length / 2) || 1, back = seen.filter(([, a]) => a * sign < 0);
      const count = new Map<string, number>(); for (const [, , i] of back) { const q = all.slice(i, i + 3).map((v) => v.toFixed(1)).join(); count.set(q, (count.get(q) ?? 0) + 1); } const where = [...count].sort((a, b) => b[1] - a[1]).slice(0, 9).map(([q, n]) => `${q} (${n})`).join('; ');
      w.ok(back.length < seen.length * 0.004 + 5, /* (a few rays run just along an edge that a side shares with an underside) */ `${id || 'the whole'}, ${year}, from ${dx},${dz}: ${back.length} of ${seen.length} show their back, as at ${where}`);
    }
  }
  w.end();
});
