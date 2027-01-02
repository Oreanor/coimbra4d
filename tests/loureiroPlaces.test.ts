import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { LOUREIRO as PLACES } from '../lib/town/monuments/loureiroPlaces.ts';
import { arcoPequeno } from '../lib/town/monuments/arcoPequeno.ts';
import { MANUELINE_GATE } from '../lib/town/monuments/mondego.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { bounds } from './solid.ts';

// Small places after J. Pinto Loureiro, Toponímia de Coimbra: arches with and without houses on them, the gaol and the gate at the bridge, wayside chapels.
// The small arch of Almedina has a builder of its own and the share of a carved monument, as in medieval.test.ts.
const LOUREIRO: typeof PLACES = { ...PLACES, arcoPequeno };
const read = <T>(name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')) as T[], town = read<Monument>('monuments'), streets = read<Street>('streets');
const all = town.filter((m) => m.kind in LOUREIRO), slope = (x: number, z: number) => 0.05 * x - 0.04 * z, YEARS = [100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026];
const seen = (id: string) => { const m = town.find((it) => it.id === id)!; assert.ok(m, id); return YEARS.filter((y) => (m.from ?? -Infinity) <= y && y < (m.to ?? Infinity)); };

test('every kind is asked for by the town', () => { assert.deepEqual(Object.keys(LOUREIRO).filter((kind) => !all.some((m) => m.kind === kind)), []); });

test('known materials, whole numbers, feet in the ground, within the size asked, few triangles from afar', () => {
  for (const it of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), points: number[] = [], at = `${it.id}, detail ${detail}`; LOUREIRO[it.kind](kit, it, slope, detail, it.from ?? 100);
    for (const [name, geometry] of kit.finish()) { assert.ok(PALETTE[name], `${at}: no colour ${name}`); const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) points.push(p.getX(i), p.getY(i), p.getZ(i)); }
    assert.ok(points.length && points.every(Number.isFinite), at);
    const [low, high] = bounds(points, 1), [w, d, h] = it.size;
    assert.ok(low < -0.3, `${at} hangs at ${low}`); assert.ok(high < h + 1.6 && high > h * 0.8, `${at} is ${high} high, asked ${h}`);
    assert.ok(bounds(points, 0).every((x) => Math.abs(x) < w / 2 + 1.5), `${at} is too wide`); assert.ok(bounds(points, 2)[0] > -d - 1.5 && bounds(points, 2)[1] < 3.5, `${at} is too deep`);
    assert.ok(points.length / 9 <= (it.kind === 'arcoPequeno' ? [15000, 3000, 300] : [6000, 3000, 300])[detail], `${at}: ${points.length / 9} triangles`);
  }
});

test('one can walk through every arch: nothing of it stands in the way under its crown', () => {
  const arches = all.filter((m) => ['houseArch', 'arcoPequeno', 'bareArch', 'bridgeGate'].includes(m.kind)); assert.ok(arches.length >= 9);
  for (const it of arches) {
    const half = Number(it.look!.way) / 2, crown = Number(it.look!.high), rise = Number(it.look!.rise ?? half), head = crown - rise; // (up to here the opening is as broad as its foot)
    assert.ok(half * 2 >= 1.8 && head > 1.3 && crown > 3, `${it.id}: too small to walk through`); assert.ok(half * 2 < it.size[0] - 0.5, `${it.id}: no piers`);
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(); LOUREIRO[it.kind](kit, it, () => 0, detail, it.from ?? 100);
      for (const [name, g] of kit.finish()) { const q = g.getAttribute('position'), p = Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i), q.getZ(i)]).flat(); for (let i = 0; i < p.length; i += 9) {
        // no triangle has a side that crosses the free room (0.15 m within the opening, under the springing)
        for (let k = 0; k < 3; k++) for (let t = 0; t <= 1; t += 0.05) { const a = i + k * 3, b = i + ((k + 1) % 3) * 3, at = [0, 1, 2].map((c) => p[a + c] + (p[b + c] - p[a + c]) * t); assert.ok(!(Math.abs(at[0]) < half - 0.15 && at[1] > 0.05 && at[1] < head - 0.05 && at[2] < 0.6 && at[2] > -it.size[1] - 0.6), `${it.id}, detail ${detail}: ${name} in the way at ${at.map((v) => v.toFixed(2))}`); }
      } }
    }
  }
});

test('the side exit of the bridge tower stands on the roadway of the bridge', () => { assert.equal(town.find((m) => m.id === 'bridge-gate')!.floor, MANUELINE_GATE.deck); });

test('the street of every arch goes through its opening, in every year it stands', () => {
  const STREET: Record<string, RegExp> = { 'arco-pequeno-1227': /^arco-de-almedina/, 'arco-pequeno-houses': /^arco-de-almedina/, 'arco-pequeno-merlons': /^arco-de-almedina/, 'arco-pequeno': /^arco-de-almedina/, 'dona-filipa-arch': /^rua-dos-coutinhos/, 'deao-velho-arch': /^rua-dos-coutinhos/, 'ivo-arch': /^rua-do-arco-do-ivo/, 'cruzes-arch': /^beco-das-cruzes/, 'bridge-gate': /^ponte-manuelina/ };
  for (const [id, name] of Object.entries(STREET)) {
    const m = town.find((it) => it.id === id)!, a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), years = seen(id); assert.ok(years.length, `${id} is seen in no year`);
    for (const year of years) {
      const way = streets.filter((s) => name.test(s.id) && (s.from ?? -Infinity) <= year && year < (s.to ?? Infinity)); assert.equal(way.length, 1, `${id}, ${year}: ${way.map((s) => s.id)}`);
      let line = way[0].line;
      if (id === 'bridge-gate') {
        // The second arch straddles the lateral exit onto the Rossio, after the turn inside the tower.
        const [p, q] = line, l = Math.hypot(p[0] - q[0], p[1] - q[1]);
        const x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l;
        line = [0, 13].map(d => [p[0] - 9.49 * x + d * z, p[1] - 9.49 * z - d * x] as [number, number]);
      }
      const own = line.map(([x, z]) => [(x - m.at[0]) * oz - (z - m.at[1]) * ox, (x - m.at[0]) * ox + (z - m.at[1]) * oz]);
      for (const v of [0, -m.size[1]]) {
        const u = own.slice(1).flatMap((q, i) => { const p = own[i]; return (p[1] - v) * (q[1] - v) <= 0 && p[1] !== q[1] ? [p[0] + (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1])] : []; });
        assert.ok(u.some((x) => Math.abs(x) < Number(m.look!.way) / 2 - 0.5), `${id}, ${year}: its street meets a pier (${u.map((x) => x.toFixed(2))})`);
      }
    }
  }
});

test('the years are those of the book', () => {
  assert.deepEqual(seen('arco-pequeno-1227'), [1500]); assert.deepEqual(seen('arco-pequeno-houses'), [1660, 1777, 1873]); assert.deepEqual(seen('arco-pequeno-merlons'), [1934]); assert.deepEqual(seen('arco-pequeno'), [2026]);
  assert.deepEqual(seen('dona-filipa-arch'), [1660, 1777, 1873]); assert.deepEqual(seen('deao-velho-arch'), [1777, 1873]); assert.deepEqual(seen('ivo-arch'), [1660, 1777, 1873, 1934]); assert.deepEqual(seen('cruzes-arch'), [1777]);
  assert.deepEqual(seen('portagem-gaol'), [1660, 1777]); assert.deepEqual(seen('portagem-gaol-plot'), [1873]); assert.deepEqual(seen('pillory'), [1660, 1777]); assert.deepEqual(seen('portagem-chapel'), [1777]); assert.deepEqual(seen('bridge-gate'), [1777]);
  assert.deepEqual(seen('santo-cristo-chapel'), [1660, 1777]); assert.deepEqual(seen('sao-martinho-chapel'), [1660, 1777]); assert.deepEqual(seen('sao-martinho-chapel-ruin'), [1873]); assert.deepEqual(seen('antoninho-estrela-chapel'), [1873]); assert.deepEqual(seen('portagem-toll-shed'), [1660, 1777]); assert.deepEqual(seen('rossio-inn'), [1777]);
});

test('the Arco Pequeno keeps its place and its opening through all its years, and every entry names volume and page', () => {
  const states = all.filter((m) => m.id.startsWith('arco-pequeno')); assert.equal(states.length, 4);
  for (const m of states) { assert.deepEqual(m.at, states[0].at); assert.equal(m.turn, states[0].turn); assert.equal(m.look!.way, states[0].look!.way); assert.equal(m.look!.high, states[0].look!.high); }
  // (the ruin of the first Sant’Ana and the old hermitage of the Esperança only borrow the look of a wayside chapel)
  for (const m of all) { if (m.id !== 'santa-ana-velha-ruin' && m.id !== 'capela-da-esperanca-first' && m.id !== 'ermida-de-santa-comba-first') assert.match(m.source, /Loureiro.*\b(I|II), 19\d\d, pp?\. \d/, m.id); if (m.sign) assert.ok(PLACES_TEXT[m.id], `${m.id} has a sign and no words`); }
});
