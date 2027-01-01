import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Street, Town } from '../lib/town/city.ts';
import { pavingsOf } from '../lib/town/paving.ts';
import { pathOf } from '../lib/town/walls.ts';
import { buildWay } from '../lib/town/ways.ts';

// What the old streets are laid with today: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1298
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const all = read('streets') as Street[], quarters = read('quarters') as Town['quarters'];
const at = (year: number) => { const streets = all.filter((w) => (w.from ?? -Infinity) <= year && year <= (w.to ?? Infinity)), map = pavingsOf(streets, year, quarters); return { streets, map, way: (id: string) => { const w = streets.find((s) => s.id === id); assert.ok(w, id); return w; } }; };
const now = at(2026), strip = (id: string) => { const w = now.way(id), p = now.map.get(w)!; return { ...p, wide: p.middle === 'slabGrey' ? w.width * p.worn! : 0 }; };
const LOW = ['rua-adelino-veiga', 'rua-da-louca', 'rua-da-moeda', 'rua-das-azeiteiras', 'rua-das-padeiras', 'rua-do-corvo', 'rua-eduardo-coelho', 'rua-do-poco', 'rua-do-almoxarife', 'rua-da-gala', 'rua-dos-esteireiros', 'travessa-dos-gatos', 'rua-do-paco-do-conde', 'rua-direita'];
const HIGH = ['rua-borges-carneiro', 'rua-dos-coutinhos', 'rua-de-sobre-ribas', 'rua-do-cabido', 'rua-joaquim-antonio-de-aguiar', 'rua-guilherme-moreira', 'rua-do-corpo-de-deus', 'rua-do-colegio-novo', 'rua-da-ilha', 'couraca-dos-apostolos', 'rua-fernandes-tomas', 'rua-da-estrela', 'rua-das-esteirinhas'];

test('a strip of slabs between pale setts below the wall, between dark cobbles above it, never the whole street', () => {
  for (const [ids, way] of [[LOW, 'setts'], [HIGH, 'cobbles']] as const) for (const id of ids) {
    const p = strip(id); assert.equal(p.way, way, id); assert.ok(p.wide > 0.45 && p.wide < 1.8, `${id}: ${p.wide.toFixed(2)} m`); assert.ok(p.worn! < 0.6, `${id}: ${p.worn}`);
  }
  assert.deepEqual(now.streets.filter((w) => now.map.get(w)!.middle === 'slabGrey').map((w) => w.id).sort(), [...LOW, ...HIGH].sort());
});

test('two streets by Praça da República keep their stone, without a line, between pavements', () => {
  for (const [id, way] of [['rua-alexandre-herculano', 'settsDark'], ['rua-venancio-rodrigues', 'cobbles']]) { const p = now.map.get(now.way(id))!; assert.equal(p.way, way, id); assert.ok(!p.lines && p.side! > 2 && p.walk === 'marble' && p.kerb === 'stone', id); }
});
test('Rua do Arco da Traição is asphalt between pavements today, rolled earth before; the walk along the park is pale earth', () => {
  const p = now.map.get(now.way('rua-do-arco-da-traicao-2000'))!; assert.equal(p.way, 'asphalt'); assert.ok(p.side && p.kerb === 'stone');
  const old = at(1960); assert.equal(old.map.get(old.way('rua-do-arco-da-traicao'))!.way, 'gravel'); assert.equal(now.map.get(now.way('passeio-parque-navarro'))!.way, 'gravel');
});
test('streets seen without a strip have none', () => {
  for (const id of ['rua-do-loureiro', 'rua-da-matematica', 'rua-das-flores', 'rua-de-sao-salvador', 'couraca-da-estrela', 'couraca-de-lisboa', 'rua-do-norte']) assert.deepEqual([strip(id).way, strip(id).middle], ['cobbles', undefined], id);
});

test('no earlier year knows the slabs or the lattice', () => {
  for (const year of [1873, 1934, 1960]) { const then = at(year); for (const [w, p] of then.map) { assert.notEqual(p.middle, 'slabGrey', `${year} ${w.id}`); if (w.id === 'rua-da-sofia') assert.equal(p.pattern, undefined, String(year)); } }
});

test('the slabs lie along the middle of Rua da Louça', () => {
  const way = now.way('rua-da-louca'), kit = new MeshKit(), path = pathOf(way.line); buildWay(kit, way, () => 20, 0, 2026, [way], quarters);
  const p = kit.finish().get('slabGrey')!.getAttribute('position'); let side = 0;
  for (let i = 0; i < p.count; i++) side = Math.max(side, path.nearest([p.getX(i), p.getZ(i)]).away);
  assert.ok(side > 0.25 && side < 0.45, `${side.toFixed(2)} m from the middle`);
});

test('the dark lattice of Rua da Sofia lies on the pavements and leaves the asphalt free', () => {
  const way = now.way('rua-da-sofia'), kit = new MeshKit(), path = pathOf(way.line); buildWay(kit, way, () => 20, 0, 2026, [way], quarters);
  const all = kit.finish(), p = all.get('settsDark')!.getAttribute('position'), side = now.map.get(way)!.side!; let near = 99, far = 0;
  for (let i = 0; i < p.count; i++) { const { away } = path.nearest([p.getX(i), p.getZ(i)]); near = Math.min(near, away); far = Math.max(far, away); }
  // (0.2 m: at a bend a point is nearer to the line, or farther from it, than it was laid)
  assert.ok(near > way.width / 2 - side - 0.2 && far < way.width / 2 + 0.2, `${near.toFixed(2)} to ${far.toFixed(2)} m`);
  // also where the street meets others and is laid as one with them (junctions.ts): there the lattice lay under the pavement
  const whole = new MeshKit(); buildWay(whole, way, () => 20, 0, 2026, now.streets, quarters); const q = whole.finish().get('settsDark')!.getAttribute('position'), low = Array.from({ length: q.count }, (_, i) => q.getY(i)).filter((y) => y < 20.2).length;
  assert.ok(q.count > 40000, String(q.count)); assert.equal(low, 0);
  assert.ok(all.has('asphalt') && all.has('setts')); assert.ok(p.count < 60000, String(p.count));
});
