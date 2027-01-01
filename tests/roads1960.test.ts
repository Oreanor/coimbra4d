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

test('in 1960 only Navarro and the new bridge have a painted line of their own; that of the avenue beyond it is in regrasAvenue.ts', () => {
  assert.deepEqual(then.streets.filter((w) => then.map.get(w)!.lines).map((w) => w.id).sort(), ['avenida-emidio-navarro', 'avenida-emidio-navarro-oeste', 'ponte-de-santa-clara']);
  assert.ok(now.streets.filter((w) => now.map.get(w)!.lines).length > 200);
});

test('the tram streets have setts, as on the photographs of 1959–1969', () => {
  for (const id of ['avenida-dias-da-silva', 'rua-de-santa-teresa', 'rua-da-sofia', 'rua-augusto-rocha', 'caminho-dos-olivais-1960', 'rua-da-moeda-oeste-1960', 'rua-brigadeiro-correia-cardoso', 'rua-capitao-luis-gonzaga', 'rua-capitao-luis-gonzaga-1960']) assert.equal(then.of(id).way, 'cobbles', id);
  for (const id of ['avenida-fernao-de-magalhaes', 'avenida-sa-da-bandeira-norte', 'rua-olimpio-nicolau-rui-fernandes', 'avenida-joao-das-regras-1960', 'rua-joao-das-regras-1960']) assert.equal(then.of(id).way, 'asphalt', id);
});

test('the main street has one strip of asphalt between broad pavements with dark rhombs, and setts in 1934', () => {
  for (const id of ['rua-ferreira-borges', 'rua-visconde-da-luz']) {
    const p = then.of(id), w = then.streets.find((s) => s.id === id)!, q = p.pattern!(0)!;
    assert.deepEqual([p.way, p.walk, p.kerb], ['asphalt', 'marble', 'stone'], id);
    assert.ok(Math.abs(w.width - 2 * p.side! - 3.4) < 0.01, `${id}: the roadway is ${w.width - 2 * p.side!} m`);
    assert.equal(q.across, 0, `${id}: no rhombs in the roadway`); const rhomb = (p.side! - 0.2) / q.beside; assert.ok(rhomb > 0.7 && rhomb < 1, `${id}: a rhomb of ${rhomb} m`);
    assert.equal(before.of(id).way, 'cobbles', id); assert.equal(before.of(id).pattern, undefined, id);
  }
});

test('the new estates have kerbs but no paving, the country roads neither', () => {
  for (const id of ['rua-vasco-da-gama', 'rua-de-mocambique', 'rua-de-angola', 'rua-do-borralho-2']) { const p = then.of(id); assert.equal(p.way, 'gravel', id); assert.equal(p.kerb, 'stone', id); assert.equal(now.of(id).way, 'asphalt', id); }
  for (const id of ['estrada-de-coselhas-1960', 'estrada-das-lagrimas', 'rua-volta-das-calcadas-1960', 'rua-infanta-dona-maria-1960', 'rua-cidade-de-poitiers-1960', 'estrada-do-tovim-1960']) { const p = then.of(id); assert.deepEqual([p.way, p.middle, p.kerb, p.side], ['earth', 'gravel', undefined, undefined], id); }
  for (const id of ['estrada-da-beira', 'rua-do-brasil', 'estrada-do-porto-1960', 'estrada-da-beira-portela-1960', 'estrada-de-penacova']) { const p = then.of(id); assert.deepEqual([p.way, p.middle, p.kerb], ['gravel', 'asphalt', undefined], id); assert.ok(p.worn! > 0.4 && p.worn! < 0.85, id); }
});

test('no street of the old town is left unpaved, and the other years know nothing of the rule', () => {
  for (const id of ['travessa-da-sota', 'rua-antonio-granjo']) assert.equal(then.of(id).way, 'cobbles', id);
  // portugal-866: asphalt up from the arches; portugal-395: setts at the top
  const freitas = then.of('calcada-martim-de-freitas'); assert.deepEqual([freitas.way, freitas.first?.way, freitas.kerb], ['asphalt', 'cobbles', 'stone']);
  for (const id of ['rua-de-sao-joao', 'rua-de-sao-pedro', 'rua-dos-estudos', 'largo-doutor-jose-rodrigues']) assert.deepEqual([then.of(id).way, then.of(id).walk, then.of(id).lines], ['asphalt', 'marble', false], id);
  assert.equal(before.of('rua-da-sofia').way, 'cobbles'); assert.equal(now.of('estrada-da-beira').way, 'asphalt');
  assert.ok(!before.streets.some((w) => before.map.get(w)!.middle === 'gravel' && before.map.get(w)!.way === 'earth'));
});

test('the Avenida Fernão de Magalhães has one carriageway, and two today', () => {
  const ids = (streets: Street[]) => streets.filter((w) => w.id.startsWith('avenida-fernao-de-magalhaes')).map((w) => w.id.replace('avenida-fernao-de-magalhaes', ''));
  assert.deepEqual(ids(then.streets), ['', '-1942', '-1942-2']); assert.deepEqual(ids(now.streets), ['', '-2', '-3', '-4', '-5']);
  assert.equal(then.of('avenida-fernao-de-magalhaes-1942').side, 5.5); assert.equal(then.of('avenida-fernao-de-magalhaes-1942-2').middle, 'asphalt');
});
