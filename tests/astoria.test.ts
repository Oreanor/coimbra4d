import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { ASTORIA_KINDS, GENIUS } from '../lib/town/monuments/astoria.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { unpack } from '../lib/town/unpack.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const it = (read('monuments') as Monument[]).find((m) => m.id === 'astoria')!;
/** the avenue level, the ground falling to Rua da Sota */
const land = (_x: number, z: number) => z > -1 ? 0 : (z + 1) * 0.17;
type Tri = [number, number, number][];
function drawn(detail: 0 | 1 | 2, year: number, kind = 'astoria') {
  const kit = new MeshKit(), out: { name: string; tris: Tri[] }[] = []; ASTORIA_KINDS[kind](kit, it, land, detail, year);
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'), tris: Tri[] = []; for (let i = 0; i < p.count; i += 3) tris.push([0, 1, 2].map((j) => [p.getX(i + j), p.getY(i + j), p.getZ(i + j)] as [number, number, number])); out.push({ name, tris }); }
  return out;
}
const pointsOf = (parts: ReturnType<typeof drawn>, name?: string) => parts.filter((p) => !name || p.name === name).flatMap((p) => p.tris.flat());
/** (too many points to spread into Math.max) */
const most = (a: number[]) => a.reduce((x, y) => Math.max(x, y), -Infinity), least = (a: number[]) => a.reduce((x, y) => Math.min(x, y), Infinity);
const near = drawn(0, 1934), now = drawn(0, 2026);

test('it stands on its outline, the tower at the point towards the Portagem', () => {
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), to = (x: number, z: number) => [it.at[0] + x * oz + z * ox, it.at[1] - x * ox + z * oz];
  const [tx, tz] = to(10.5, -3.5); assert.ok(Math.hypot(tx + 392.7, tz - 159.1) < 0.6, `the dome's middle on the air photograph of 2024: ${tx.toFixed(1)}, ${tz.toFixed(1)}`);
  for (const [x, z] of [[-14.4, 0], [-14.4, -13.3]]) { const [px, pz] = to(x, z); assert.ok(it.outline!.some(([u, v]) => Math.hypot(u - px, v - pz) < 0.4)); }
  const walls = pointsOf(near, 'plaster'); assert.ok(least(walls.map((p) => p[0])) > -14.7 && most(walls.map((p) => p[0])) < 14.6);
});

test('its heights are those of the laser survey', () => {
  const top = (hit: (p: number[]) => boolean, name?: string) => most(pointsOf(now, name).filter(hit).map((p) => p[1]));
  assert.ok(Math.abs(top(() => true, 'tile') - 23.4) < 0.3); // ridge
  assert.ok(Math.abs(top((p) => Math.hypot(p[0] - 10.5, p[2] + 3.5) > 4.2 && Math.hypot(p[0] - 10.5, p[2] + 3.5) < 4.5 && p[0] > 12 && Math.abs(p[2] + 3.25) > 1.5, 'stone') - 21) < 0.3); // the drum's cornice, clear of the pedestal that stands on it
  assert.ok(Math.abs(top(() => true) - 29.3) < 0.4); // the tip of the lantern
});

test('the figure of 1934, and no name of the hotel on the rail or on the roof in any year', () => {
  assert.ok(pointsOf(drawn(1, 1934), 'bronze').length > 100); assert.equal(pointsOf(drawn(1, 2026), 'bronze').length, 0);
  for (const year of [1926, 1934, 1960, 1970, 2026]) for (const detail of [0, 1] as const) {
    const white = pointsOf(drawn(detail, year), 'white');
    assert.equal(white.filter((p) => p[1] > 23).length, 0, `roof, ${year}`);
    assert.equal(white.filter((p) => p[1] > 16.2 && p[1] < 17.6 && p[0] > 8.5 && Math.abs(Math.hypot(p[0] - 10.5, p[2] + 3.5) - 4.75) < 0.15).length, 0, `rail, ${year}`);
  }
  assert.ok(pointsOf(now, 'iron').some((p) => p[1] > 24)); // the empty frame stays
});

test('no wall of the tower stands open: seen from the street at every height, something stops the eye', () => {
  // a ray towards the tower's middle, from the river round to Rua da Sota
  const tris = near.flatMap((p) => p.tris), stops = (o: number[], d: number[]) => tris.some(([a, b, c]) => {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], p = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], det = e[0] * p[0] + e[1] * p[1] + e[2] * p[2]; if (det < 1e-9) return false; // (its front only)
    const t = [o[0] - a[0], o[1] - a[1], o[2] - a[2]], u = (t[0] * p[0] + t[1] * p[1] + t[2] * p[2]) / det; if (u < -1e-6 || u > 1 + 1e-6) return false;
    const q = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; return v >= -1e-6 && u + v <= 1 + 1e-6 && (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / det > 0;
  });
  for (let deg = -110; deg <= 130; deg += 6) for (const y of [0.8, 4.4, 6.6, 8.9, 10.9, 12.55, 14.1, 16.1, 18, 20.2, 22]) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); assert.ok(stops([10.5 + c * 30, y, -3.5 + s * 30], [-c, 0, -s]), `${deg}°, ${y} m`); }
});

test('the house of the 1940s beside it is a house of its own; in 1934 a lower one stood there', () => {
  const next = readOutlines()[348]; assert.ok(next.built > 1934 && next.built < 1951 && next.floors === 5 && next.size > 250 && next.size < 400);
  const old = (read('gone-houses') as { id: string; from: number; to: number; floors: number; outline: number[][] }[]).find((g) => g.id === 'hotel-avenida-first')!; assert.ok(old.from < 1934 && old.to > 1934 && old.to <= next.built && old.floors === 3);
  assert.ok(old.outline.every(([x, z]) => next.ring.some(([u, v]) => Math.hypot(u - x, v - z) < 0.2)));
});

test('no roadway of its years runs through it', () => {
  for (const s of read('streets') as Street[]) if ((s.to ?? 9999) > it.from && s.kind !== 'square') for (const [x, z] of it.outline!) for (let i = 1; i < s.line.length; i++) {
    const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((x - p[0]) * d[0] + (z - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
    assert.ok(Math.hypot(x - p[0] - d[0] * t, z - p[1] - d[1] * t) > s.width / 2 - 0.3, `${s.id} at ${x}, ${z}`);
  }
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const year of [1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const parts = detail ? drawn(detail, year) : year === 1934 ? near : now, all = pointsOf(parts), n = all.length / 3;
    for (const p of parts) assert.ok(p.name in PALETTE, p.name); assert.ok(all.flat().every(Number.isFinite));
    assert.ok(n <= [52000, 4500, 720][detail], `${year}, detail ${detail}: ${n}`); assert.ok(least(all.map((p) => p[1])) < land(0, -13) - 0.5);
  }
});

test('the Genius stands on his pedestal until 2002, as high and as wide as on the photographs', async () => {
  const town = (year: string) => unpack(readFileSync(new URL(`../public/${year}/town.json.gz`, import.meta.url)));
  const then = (await town('y1934')).monuments.filter((m) => m.kind === 'astoriaGenius'), host = (await town('y1934')).monuments.find((m) => m.kind === 'astoria')!;
  assert.equal(then.length, 1); assert.deepEqual([then[0].at, then[0].turn, then[0].floor], [host.at, host.turn, host.floor]);
  assert.equal((await town('today')).monuments.filter((m) => m.kind === 'astoriaGenius').length, 0);
  const own = drawn(0, 1934, 'astoriaGenius'), all = pointsOf(own), y = all.map((p) => p[1]), a = GENIUS.bay * Math.PI / 180;
  assert.deepEqual(own.map((p) => p.name), ['bronze']); assert.ok(all.length / 3 < 50000, String(all.length / 3)); assert.equal(pointsOf(drawn(1, 1934, 'astoriaGenius')).length, 0);
  const foot = least(y) - GENIUS.top, fist = most(y) - GENIUS.top; assert.ok(foot < 0 && foot > -0.06, String(foot)); assert.ok(Math.abs(fist - 2.6) < 0.15, String(fist));
  const along = all.map((p) => -(p[0] - 10.5) * Math.sin(a) + (p[2] + 3.5) * Math.cos(a)), wide = most(along) - least(along); assert.ok(Math.abs(wide - 2.05) < 0.15, String(wide));
  // something of stone under his feet, right up to them
  const stone = pointsOf(near, 'stone').filter((p) => Math.hypot(p[0] - 10.5 - Math.cos(a) * GENIUS.out, p[2] + 3.5 - Math.sin(a) * GENIUS.out) < 0.8 && p[1] < 24), top = most(stone.map((p) => p[1]));
  assert.ok(Math.abs(top - GENIUS.top) < 0.01, String(top));
});
