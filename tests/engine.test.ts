import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LINES, withLine } from '../lib/dryGrass.ts';

// The app works on the game's engine without a line of its own in it, so it leans on names the engine keeps to itself.
// If the engine renames one, this says so before anybody sees a broken picture.

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const map = read('../src/world3d/map/ThreeMap.ts'), tiles = read('../src/world3d/map/WorldTiles.ts'), place = read('../lib/PlaceMap.ts');
/** the names in `export type Inside… = { … }` */
const names = (type: string) => {
  const from = place.indexOf(`export type ${type} = {`), body = place.slice(place.indexOf('{', from) + 1, place.indexOf('\n};', from) > 0 && type === 'Inside' ? place.indexOf('\n};', from) : place.indexOf('};\n', from));
  let depth = 0, flat = '';
  for (const c of body.replaceAll('=>', '')) { if ('{(<['.includes(c)) depth++; else if ('})>]'.includes(c)) depth--; else if (!depth) flat += c; }
  return [...flat.matchAll(/(?:^|[;\n])\s*([a-zA-Z]+)\s*:/g)].map((m) => m[1]);
};
const has = (source: string, name: string) => new RegExp(`^  (?:private |protected |public |readonly |static )*(?:get )?${name}\\??\\s*(?::|=|\\(|!:)`, 'm').test(source);

test('what is borrowed of the map is still there under its name', () => {
  const list = names('Inside');
  assert.ok(list.length >= 12, list.join());
  for (const name of list) assert.ok(has(map, name), `ThreeMap has no ${name}`);
});
test('… and of the tiles', () => {
  const list = names('InsideTiles');
  assert.ok(list.includes('template') && list.includes('vegetation'), list.join());
  for (const name of list) assert.ok(has(tiles, name), `WorldTiles has no ${name}`);
  for (const name of ['setOrigin', 'cullBuildings', 'cullBeyond', 'loadShare', 'update']) assert.ok(has(tiles, name), `WorldTiles has no ${name}`);
});
test('the sky still has clouds to be put aside', () => {
  const sky = read('../src/world3d/map/sky.ts'), clouds = read('../src/world3d/map/clouds.ts');
  for (const name of ['group', 'clouds', 'update']) assert.ok(has(sky, name), `SkyBodies has no ${name}`);
  for (const name of ['mesh', 'shade', 'update', 'forget']) assert.ok(has(clouds, name), `Clouds has no ${name}`);
});
test('the grass shaders still have the places for the summer colours', () => {
  const ground = read('../src/world3d/map/materials.ts'), cover = read('../src/world3d/map/groundCover.ts');
  assert.equal(ground.split(LINES.ground.anchor).length, 2);
  assert.equal(cover.split(LINES.blades.anchor).length, 2);
  for (const word of ['float lawn =', 'vec4 pattern =', 'varying vec3 vWorld']) assert.ok(ground.includes(word), word);
  assert.match(cover, /GroundCover\$\{kind\}/);
  assert.equal(withLine('void main() {}', LINES.ground), null);
});
test('nothing of the app is in the game', () => {
  const look = (dir: URL): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? look(new URL(`${f.name}/`, dir)) : /\.tsx?$/.test(f.name) ? [new URL(f.name, dir).pathname] : []);
  for (const file of look(new URL('../src/', import.meta.url))) assert.doesNotMatch(readFileSync(new URL(`file://${file}`), 'utf8'), /from '[^']*\/coimbra\/(lib|app)/, file);
});
