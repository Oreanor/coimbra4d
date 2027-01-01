import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Street, Town } from '../lib/town/city.ts';
import { pavingsOf } from '../lib/town/paving.ts';

// What the streets of 1960 were laid with: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1211
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const all = read('streets') as Street[], quarters = read('quarters') as Town['quarters'];
const at = (year: number) => { const streets = all.filter((w) => (w.from ?? -Infinity) <= year && year <= (w.to ?? Infinity)), map = pavingsOf(streets, year, quarters); return { streets, of: (id: string) => { const w = streets.find((s) => s.id === id); assert.ok(w, `${id} in ${year}`); return map.get(w)!; }, map }; };
const then = at(1960), now = at(2026), before = at(1934);

test('in 1960 only Navarro, the new bridge and the avenue beyond it have a painted line', () => {
  assert.deepEqual(then.streets.filter((w) => then.map.get(w)!.lines).map((w) => w.id).sort(), ['avenida-emidio-navarro', 'avenida-emidio-navarro-oeste', 'avenida-joao-das-regras', 'ponte-de-santa-clara']);
  assert.ok(now.streets.filter((w) => now.map.get(w)!.lines).length > 200);
});

test('the tram streets have setts, as on the photographs of 1959–1969', () => {
  for (const id of ['avenida-dias-da-silva', 'rua-de-santa-teresa', 'rua-da-sofia', 'rua-augusto-rocha', 'caminho-dos-olivais', 'rua-brigadeiro-correia-cardoso', 'rua-capitao-luis-gonzaga', 'rua-flavio-rodrigues']) assert.equal(then.of(id).way, 'cobbles', id);
  for (const id of ['avenida-fernao-de-magalhaes', 'avenida-sa-da-bandeira-norte', 'rua-olimpio-nicolau-rui-fernandes', 'avenida-joao-das-regras']) assert.equal(then.of(id).way, 'asphalt', id);
});

test('the new estates have kerbs but no paving, the country roads neither', () => {
  for (const id of ['rua-vasco-da-gama', 'rua-de-mocambique', 'rua-de-angola', 'rua-do-borralho-2']) { const p = then.of(id); assert.equal(p.way, 'gravel', id); assert.equal(p.kerb, 'stone', id); assert.equal(now.of(id).way, 'asphalt', id); }
  for (const id of ['estrada-de-coselhas', 'estrada-das-lagrimas', 'rua-volta-das-calcadas', 'rua-infanta-dona-maria']) { const p = then.of(id); assert.deepEqual([p.way, p.middle, p.kerb, p.side], ['earth', 'gravel', undefined, undefined], id); }
  for (const id of ['estrada-da-beira', 'rua-do-brasil', 'rua-do-padrao', 'estrada-de-penacova']) { const p = then.of(id); assert.deepEqual([p.way, p.middle, p.kerb], ['gravel', 'asphalt', undefined], id); assert.ok(p.worn! > 0.4 && p.worn! < 0.85, id); }
});

test('no street of the old town is left unpaved, and the other years know nothing of the rule', () => {
  for (const id of ['rua-de-sao-joao', 'rua-de-sao-pedro', 'largo-doutor-jose-rodrigues', 'travessa-da-sota', 'rua-antonio-granjo']) assert.equal(then.of(id).way, 'cobbles', id);
  assert.equal(before.of('rua-da-sofia').way, 'cobbles'); assert.equal(now.of('estrada-da-beira').way, 'asphalt');
  assert.ok(!before.streets.some((w) => before.map.get(w)!.middle === 'gravel' && before.map.get(w)!.way === 'earth'));
});

test('the Avenida Fernão de Magalhães has one carriageway, and two today', () => {
  const ids = (streets: Street[]) => streets.filter((w) => w.id.startsWith('avenida-fernao-de-magalhaes')).map((w) => w.id.replace('avenida-fernao-de-magalhaes', ''));
  assert.deepEqual(ids(then.streets), ['', '-1942', '-1942-2']); assert.deepEqual(ids(now.streets), ['', '-2', '-3', '-4', '-5']);
  assert.equal(then.of('avenida-fernao-de-magalhaes-1942').side, 5.5); assert.equal(then.of('avenida-fernao-de-magalhaes-1942-2').middle, 'asphalt');
});
