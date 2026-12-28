import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { strict as assert } from 'node:assert';
import { footOf } from './widths.mjs';

export const readTown = id => JSON.parse(gunzipSync(readFileSync('public/' + id + '/town.json.gz')));
export const ring = h => footOf(h).map(p => p.map(n => Math.round(n * 100) / 100));
export const writeTable = (file, head, data) => {
  assert.ok(data.every(row => row.length === head.length));
  writeFileSync('sites/catalog/facts/' + file + '.tsv', '\uFEFF' + [head, ...data].map(row => row.join('\t') + '\n').join(''));
};

// Compact local drawing data for the comparison sheet, usable without a server.
export const planOf = t => ({
  year: t.year,
  streets: t.streets.map(({ id, line, width, kind }) => ({ id, line, width, kind })),
  walls: t.walls.filter(w => w.kind === 'town' || w.kind === 'castle').map(({ line, closed }) => closed ? [...line, line[0]] : line),
  buildings: t.monuments.map(m => ring({ ...m, w: m.size[0], d: m.size[1] })),
  houses: t.houses.map(ring),
});
