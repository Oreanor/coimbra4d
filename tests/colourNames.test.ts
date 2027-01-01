import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { PALETTE } from '../lib/town/palette.ts';
import { ROOM, twins } from '../scripts/town/colour.mjs';

// A colour that the palette does not know is drawn bright pink, and nothing else says so: the garden of nº 1242 in Rua Filipe Simões came to review like that ('grass' for 'lawn', ticket 605).
// Words that stand after the same keys and are no colours: parts of lanterns with a light of their own, kinds of roof and of wall ends.
const OTHER = new Set(['low l', 'material milk', 'material flame', 'material default', 'wall W', 'trim trim', 'base high', 'cap dome', 'door dsgp']);
// (and the sides of the world that a railing stands on: 's', 'sw')
const SIDE = /^(?:[nsew]|[ns][ew])$/;
const KEYS = 'material|wall|low|band|frame|iron|slab|trim|plinth|rollerFinish|rail|finish|base|stone|colour|shutter|door|cap';
const files = (folder: string): string[] => readdirSync(folder, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(`${folder}/${e.name}`) : e.name.endsWith('.ts') ? [`${folder}/${e.name}`] : []);

test('every colour named in the code of the town is in the palette', () => {
  const unknown: string[] = [];
  for (const file of files('lib/town')) for (const [, key, name] of readFileSync(file, 'utf8').matchAll(new RegExp(`\\b(${KEYS})\\s*[:=]\\s*'([A-Za-z]\\w*)'`, 'g')))
    if (!(name in PALETTE) && !SIDE.test(name) && !OTHER.has(`${key} ${name}`)) unknown.push(`${file}: ${key} '${name}'`);
  assert.deepEqual([...new Set(unknown)], [], 'these are drawn bright pink: take a name from lib/town/palette.ts');
});
test('no colour is given twice: the second silently takes the place of the first, and the site does not build', () => {
  const source = readFileSync('lib/town/palette.ts', 'utf8').replace(/\/\/.*/g, ''), seen = new Set<string>(), twice = [];
  for (const [, name] of source.matchAll(/(?<![\w.])([a-zA-Z]\w*):\s*'#/g)) { if (seen.has(name)) twice.push(name); seen.add(name); }
  assert.ok(seen.size > 200); assert.deepEqual(twice, []);
});
// On 1 January 2027 the palette ran over three times in a day: new fronts brought colours of their own that stood in it already, and every build stopped.
test('the palette has room, and no two of its colours look the same', () => {
  assert.ok(Object.keys(PALETTE).length <= ROOM, `${Object.keys(PALETTE).length} colours, there is room for ${ROOM}: npm run colour -- "#hex" finds the nearest`);
  assert.deepEqual(twins(), [], 'drawn alike and of one shade: keep one name of each pair');
});
