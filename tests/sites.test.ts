import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { City, Town, Site } from '../lib/town/city.ts';
import { YEARS } from '../lib/town/years.ts';
import { jewryWalls1395 } from '../scripts/town/baixa1395.mjs';

const data = (name: string) => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url), 'utf8'));
const sites: Site[] = data('sites');
const known = new Set(sites.map(s => s.id));
function parts(city: Pick<City, 'monuments' | 'walls' | 'streets'>) {
  return [...city.monuments, ...city.walls, ...city.streets.filter(s => s.site)];
}
/**
 * Beds, hedges, troughs, garden walls and wells that no source names: no place of the register is theirs, and a tap on them opens no card. The accepted tickets that brought them in:
 * 439 (1185), 442 (1570), 443 and 1333 (1660), 565 (a fence of today), 1142 (ruins of 1395), and the yards of the houses laid by scripts/town/cortinhais.mjs. What belongs to a house of the register names it all the same.
 */
const NAMELESS = { kinds: new Set(['garden1185', 'garden1570', 'garden1660', 'coutadaFence', 'yardWell']), walls: new Set(['garden']) };
type Part = ReturnType<typeof parts>[number];
const placed = (v: Part) => v.site ? known.has(v.site) : 'kind' in v && (NAMELESS.kinds.has(v.kind) || 'line' in v && NAMELESS.walls.has(v.kind));

test('every volume has exactly one place in the register, and every place is used', () => {
  // The walls of the New Jewry are laid by the builder of 1395, not recorded in walls.json.
  const volumes = parts({ monuments: data('monuments'), walls: [...data('walls'), ...jewryWalls1395], streets: data('streets') });
  assert.equal(known.size, sites.length, 'duplicate site id');
  for (const v of volumes) assert.ok(placed(v), v.id + ' → ' + v.site);
  const used = new Set(volumes.map(v => v.site));
  for (const s of sites) assert.ok(used.has(s.id), 'unused place ' + s.id);
});

for (const { id, year } of YEARS) {
  const file = new URL('../public/' + id + '/town.json.gz', import.meta.url);
  test('the published town of ' + year + ' has valid place links', { skip: !existsSync(file) }, () => {
    const town: Town = JSON.parse(gunzipSync(readFileSync(file)).toString());
    assert.equal(town.year, year);
    for (const v of parts(town)) assert.ok(placed(v), v.id + ' → ' + v.site);
  });
}
