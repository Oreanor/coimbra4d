import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { cityIn, type Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';
import { FORMS, isPortela, portela } from '../lib/town/monuments/portela.ts';
import { rails } from '../lib/town/monuments/rails.ts';
import { DECKS, carriedOn, isViaduct, viaduct, viaductSpan } from '../lib/town/monuments/viaduct.ts';

// The ways out to the edge of lib/reach.ts (scripts/town/trace/wing.mjs) and the bridges among them.
const json = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')), all: Street[] = json('../data/streets.json'), made = new Set<string>(json('../scripts/town/trace/wing-made.json')), own = all.filter((s) => made.has(s.id));
const at = (year: number) => cityIn({ streets: all, quarters: [], walls: [], monuments: [] }, year).streets as Street[];
const flat = () => 20;
function drawn(build: (kit: MeshKit) => void) {
  const kit = new MeshKit(); build(kit); let faces = 0, low = Infinity, high = -Infinity;
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], `no colour ${name}`); const p = g.getAttribute('position'); faces += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); low = Math.min(low, p.getY(i)); high = Math.max(high, p.getY(i)); } }
  return { faces, low, high };
}

test('the rows of the wing are whole: one id each, a source, a width, years that go forward', () => {
  assert.equal(new Set(all.map((s) => s.id)).size, all.length); assert.ok(own.length > 1200);
  for (const s of own) { assert.ok(s.source.length > 10 && /^(known|restored|guess)$/.test(s.trust), s.id); assert.ok(s.width >= 1.5 && s.width < 30, `${s.id} ${s.width}`); assert.ok(s.line.length > 1 && s.line.flat().every(Number.isFinite), s.id); assert.ok(s.to === undefined || s.to > s.from, s.id); }
});
test('the great roads of today are there, those with two carriageways twice', () => {
  const now = at(2026), count = (id: string) => now.filter((s) => s.id.replace(/-\d+$/, '') === id).length;
  for (const id of ['avenida-fernando-namora', 'avenida-mendes-silva', 'estrada-da-beira', 'metrobus-portela']) assert.ok(count(id) >= 1, id);
  for (const id of ['avenida-elisio-de-moura', 'avenida-da-boavista', 'via-augusto-vaz-serra-circular-externa', 'via-antonio-moreira-circular-externa']) assert.ok(count(id) >= 2, id);
});
test('a railway from 1906 until after 1934, the Metrobus only since 2025, never both', () => {
  const has = (year: number, what: RegExp) => at(year).some((s) => what.test(s.id));
  assert.ok(!has(1873, /^linha-/) && has(1934, /^linha-/) && !has(2026, /^linha-/)); assert.ok(!has(1934, /^metrobus-/) && has(2026, /^metrobus-/));
});
test('the old roads out of the town: each year has its own, and what no paper shows is called a guess', () => {
  const old = own.filter((s) => s.to !== undefined && s.kind !== 'bridge'); assert.ok(old.length > 20);
  for (const s of old) if (s.from < 1868 && s.from !== 1217) assert.notEqual(s.trust, 'known', `${s.id} is known from ${s.from}?`);
  for (const y of [1500, 1660, 1777, 1873, 1934]) assert.ok(at(y).some((s) => /^estrada-da-beira-portela-/.test(s.id)), `${y}: the road to Portela`);
});
test('viaducts stand on the land and are high enough to go under; every one has its heights', () => {
  const some = own.filter((s) => isViaduct(s.id)); assert.ok(some.length > 15);
  for (const s of some) {
    if (/^(viaduto-ic2|viaduto-casa|passagem)/.test(s.id)) assert.ok(DECKS[s.id], s.id);
    for (const d of [0, 1, 2] as const) { const b = viaductSpan(s, flat, own), g = drawn((kit) => viaduct(kit, b, d)); assert.ok(g.faces > 0, s.id); assert.ok(g.low > 17 && g.high < 110, `${s.id}: ${g.low} to ${g.high}`); }
    const b = viaductSpan(s, flat, own); if (/^viaduto-(ic2|casa|guarda)/.test(s.id)) for (let q = 1; q < b.L; q += 5) assert.ok(Math.abs(b.deck(q) - b.deck(q - 1)) < 0.35, `${s.id}: too steep at ${q}`);
  }
});
test('no great road breaks off: the inner ring road comes round by Coselhas, the outer ones have no hole where they go under a street, the bridge Rainha Santa Isabel has its viaduct', () => {
  const now = at(2026), long = (id: RegExp) => now.filter((s) => id.test(s.id)).reduce((sum, s) => sum + pathOf(s.line).length, 0);
  assert.ok(long(/^avenida-professor-gouveia-monteiro-circular-interna/) > 1900);
  const by = (x: number, z: number, but = /^$/) => Math.min(...now.filter((s) => s.kind !== 'square' && !but.test(s.id)).map((s) => pathOf(s.line).nearest([x, z]).away - s.width / 2));
  for (const [x, z] of [[1927, 2900], [1960, 2890], [615, 2671], [2218, -1614]]) assert.ok(by(x, z) < 0, `a hole at ${x}, ${z}`);
  const bridge = now.find((s) => s.id === 'ponte-rainha-santa-isabel')!, end = bridge.line[0]; assert.equal(end[0], 314);
  for (const dz of [-8, 8]) assert.ok(by(end[0] + 6, end[1] + dz, /^ponte-/) < 0, 'nothing goes on from the bridge');
  assert.ok(Math.abs(carriedOn(end, all, flat)! - 28.5) < 0.1);
});
test('where the IC2 goes on from the weir bridge it does so at one height', () => {
  const bridge = all.find((s) => s.id === 'ponte-acude')!; for (const p of [bridge.line[0], bridge.line.at(-1)!]) { const y = carriedOn(p, all, flat); assert.ok(y !== null && Math.abs(y - 26.4) < 0.6, String(y)); }
});
test('the old bridges of Portela: girders until the arches came, the railway beside them', () => {
  for (const id of Object.keys(FORMS)) { const s = all.find((o) => o.id === id)!; assert.ok(isPortela(id) && s?.kind === 'bridge', id); for (const d of [0, 1, 2] as const) assert.ok(drawn((kit) => portela(kit, viaductSpan(s, flat, all), d)).faces > 40, id); }
  for (const y of [1873, 1934, 2026]) assert.equal(at(y).filter((s) => /^ponte-da-portela/.test(s.id)).length, 1, String(y));
});
test('rails lie on their bed, a broad gauge apart', () => {
  const g = drawn((kit) => rails(kit, pathOf([[0, 0], [60, 5]]), flat, 0)); assert.ok(g.faces > 100 && g.low > 19.9 && g.high < 20.4, `${g.low} ${g.high}`);
});
