// What a new bake of a town lost against the old one: fronts written in code that no longer know their house, records of houses no longer applied, houses and monuments gone.
// A house is known by its floor, and the floor moves with the land and the streets (lib/town/sameFloor.ts): run this after every change of the relief, before the bake is taken.
//   node --no-warnings --experimental-strip-types scripts/town/lostFronts.mjs <old town.json.gz> <new town.json.gz> <year>      (about half a minute)
// A lost front is kept by its floor in HELD (scripts/town/plots.mjs), or by MOVED (lib/town/sameFloor.ts) where the new floor is the right one.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { gunzipSync } from 'node:zlib';

const [oldFile, newFile, asked] = process.argv.slice(2), year = Number(asked);
if (!oldFile || !newFile || !year) throw new Error('lostFronts.mjs <old town.json.gz> <new town.json.gz> <year>');
/** @type {Map<string, [boolean, number]>} what was asked of a floor while one house was built */
let heard = new Map(); globalThis.__floorAsked = (h, known, ok) => { if (known !== undefined && h.seed !== undefined) heard.set(`${h.seed}|${known}`, [ok, h.floor]); return ok; };
registerHooks({ load(url, context, next) {
  const got = next(url, context); if (!/lib\/town\/sameFloor\.ts/.test(url)) return got;
  return { ...got, source: String(got.source).replace('export const onFloor', 'const onFloorItself') + '\nexport const onFloor = (h, known) => globalThis.__floorAsked(h, known, onFloorItself(h, known));\n' };
} });
const { MeshKit } = await import('../../src/world3d/landmarks/meshKit.ts'), { buildHouse } = await import('../../lib/town/houses.ts');
const read = (file) => JSON.parse(gunzipSync(readFileSync(file)).toString()), was = read(oldFile), is = read(newFile), before = new Map(was.houses.map((h) => [h.seed, h])), after = new Map(is.houses.map((h) => [h.seed, h])), at = (h) => h.at.map(Math.round).join(';');
const ask = (h) => { heard = new Map(); buildHouse(new MeshKit(), h, year, 0, () => h.floor - 0.3); return heard; };

const fronts = [], records = [];
for (const h of is.houses) {
  const old = before.get(h.seed); if (!old) continue;
  const keys = ['front', 'streetWalls', 'podium', 'lidar', 'towers'].filter((k) => old[k] !== undefined && h[k] === undefined); if (keys.length) records.push(`${h.seed} (${at(h)}) ${keys.join(', ')}, floor ${old.floor} -> ${h.floor}`);
  if (Math.abs(h.floor - old.floor) < 0.04) continue;
  const then = ask(old); for (const [key, [ok, floor]] of ask(h)) if (!ok && then.get(key)?.[0]) fronts.push(`${key.replace('|', ' written for ')}, now ${floor} (${at(h)})`);
}
const stays = (m) => m.from <= year && year < (m.to ?? Infinity), have = new Set(is.monuments.map((m) => m.id)), missing = JSON.parse(readFileSync(new URL('../../data/monuments.json', import.meta.url), 'utf8')).filter((m) => stays(m) && !have.has(m.id)).map((m) => m.id);
const gone = was.houses.filter((h) => !after.has(h.seed)).map((h) => `${h.seed} (${at(h)})`);
const say = (what, list, most = 40) => { console.log(`${what}: ${list.length}`); for (const line of list.slice(0, most)) console.log('  ' + line); };
say('fronts in code that lost their house', fronts); say('houses that lost a part of their record', records); say('monuments of the data that are not in the town', missing); say('houses gone', gone, 12);
if (fronts.length || missing.length) process.exitCode = 1;
