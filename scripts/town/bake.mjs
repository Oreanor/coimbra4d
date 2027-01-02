// Sets the town of a snapshot: picks what stands in its year from data/*.json, sets the houses along its streets on its own relief,
// and writes public/<snapshot>/town.json.gz.   node --experimental-strip-types scripts/town/bake.mjs [id ...] [--relief=folder] [--to=folder]
import { couracaBank } from './couracaBank.mjs';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { cityIn } from '../../lib/town/city.ts';
import { YEARS } from '../../lib/town/years.ts';
import { project } from '../../cities/project.ts';
import { baixa1395, besideSantiago1395, gateWalls1395, marketPlots1395 } from './baixa1395.mjs';
import { PUBLIC, groundOf } from './ground.mjs';
import { joined } from './ends.mjs';
import { setHouses } from './plots.mjs';
import { inside, middle, readBlocks } from './outlines.mjs';
import { evidenceIndex } from './evidence.mjs';
import { seenOutlines } from './seen.mjs';
import { bakeOrder } from './earlyPlots.mjs';
import { detailHouses, detailStreets } from './details1500.mjs';
import { fitMedievalWalls, originalHouse, sampleWalls } from './medievalWalls.mjs';
import { fitted, footOf, throughPortagem } from './widths.mjs';
import { ribelaRoad } from './ribelaRoad.mjs';
import { figueirinhas } from './figueirinhas.mjs';
import { beforePracaWest, calcadaStreets, marketHouses, priorMarketRow } from './calcada.mjs';
import { lowTowardsCastle } from './storeys1395.mjs';
import { withCourts } from './courts.mjs';
import { withLidar } from './lidar.mjs';
import { storeysToday } from './storeysToday.mjs';
import { present } from './present.mjs';
import { besideNeighbours } from './beside.mjs';
import { freeEaves } from './eaves.mjs';
import { onWalls } from './onWall.mjs';
import { cortinhais } from './cortinhais.mjs';
import { withRuins1395 } from './ruins1395.mjs';
import { drawn1960, outlines1960, works1960 } from './plan1960.mjs';
import { hoods1960 } from './carmona1960.mjs';

export const readCity = () => Object.fromEntries(['streets', 'quarters', 'walls', 'monuments', 'sites'].map((name) => {
  const file = new URL(`../../data/${name}.json`, import.meta.url);
  return [name, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []];
}));
const GONE = JSON.parse(readFileSync(new URL('../../data/gone-houses.json', import.meta.url), 'utf8'));
/** Ground that a picture or plan of the time shows without houses. The plots are laid out as before, so that the rest of the town keeps its houses, and those with their middle here are then left unbuilt. They go with the slice (`unlaid`) for the earlier years that are set out from it. */
const OPEN = JSON.parse(readFileSync(new URL('../../data/open-ground.json', import.meta.url), 'utf8'));
let evidence;
/** Where a building's ground floor is: as given, or the ground in the middle of its front. */
export const settled = (m, ground) => ({ ...m, floor: m.floor ?? Math.round(ground(...m.at) * 10) / 10 });

/** Prefer a snapshot built in this run to the one already in the app. */
function readSnapshot(ref, requiredFor) {
  if (!ref) return null;
  const file = [process.env.AFTER, PUBLIC].filter(Boolean).map(folder => `${folder}/${ref.id}/town.json.gz`).find(existsSync);
  if (!file && requiredFor) throw new Error(`Build ${ref.year} before ${requiredFor} with scripts/all.mjs ${ref.year} ${requiredFor}`);
  if (!file) return null;
  const town = JSON.parse(gunzipSync(readFileSync(file)).toString());
  if (town.year !== ref.year) throw new Error(`Expected ${ref.year} in ${file}`);
  return town;
}
// Fix the input of the already published 1185 study independently of later revisions.
// The forward pass in 1500 cannot become evidence for the 1185 plans that produced it.
const reviewed1500 = JSON.parse(readFileSync(new URL('../../data/plots-1500.json', import.meta.url), 'utf8')).houses;
const kingdomReference = JSON.parse(readFileSync(new URL('../../data/kingdom-reference.json', import.meta.url), 'utf8'));
export function referenceTown(year) {
  if (year < 1000) return null;
  if (year === 1000) return readSnapshot(YEARS.find(y => y.year === 650), year);
  if (year === 1185) return kingdomReference;
  // 1934 was worked out and checked from today's town, and stays so with 1960 between them: that year is itself worked out from today's.
  if (year === 1934) return readSnapshot(YEARS.at(-1));
  return readSnapshot(YEARS.find(y => y.year > year), year === 1500 || year === 1395 ? year : undefined);
}
/** About 1570 too the plots are those of the plan of about 1880 and of the houses that still stand, as setHouses has it from 1600 on: streets and blocks keep their lines while houses are replaced one by one. */
const plan = (year) => year >= 1560 && year < 1600 ? [seenOutlines(), readBlocks()] : year === 1960 ? [outlines1960(), undefined] : [undefined, undefined];
/** Houses pulled down since. Of 1960 a plan of the whole town has them all. */
const goneIn = (year) => year === 1960 ? [...GONE, ...drawn1960()] : GONE;
// Independent input to wall and floor corrections, also used to verify reviewed levels.
export function lotsOf(city, year, ground, after = referenceTown(year)) {
  const all = cityIn(city, year), now = { ...all, streets: joined(all.streets, year) }, monuments = now.monuments.map((m) => settled(m, ground));
  const previous = year === 1185 ? readSnapshot(YEARS.find(y => y.year === 1000), year)
    : year === 1500 || year === 1395 ? readSnapshot(YEARS.find(y => y.year === 1185), year) : undefined;
  if (year === 1500) previous.houses = previous.houses.map(h => originalHouse(h, 1185));
  if (year === 1500) after = priorMarketRow(after);
  if (year === 1395) after = beforePracaWest(after);
  if (after?.unlaid) after = { ...after, houses: [...after.houses, ...after.unlaid] };
  const laid = lowTowardsCastle(setHouses({ ...now, monuments, previous, reference1500: kingdomReference, reviewed1500, storeysToday, gone: goneIn(year), before: year >= 1560 && year < 1800 ? cityIn(city, 1500).quarters : undefined }, year, ground, ...plan(year), after), now.streets, year);
  const open = OPEN.filter((g) => year >= g.from && year < g.to), unbuilt = (h) => open.some((g) => inside(g.outline, ...middle(footOf(h)))), unlaid = open.length ? laid.filter(unbuilt) : [], lots = unlaid.length ? laid.filter((h) => !unbuilt(h)) : laid;
  return { now, monuments, lots, unlaid, after };
}
export function townOf(city, year, ground, later = referenceTown(year), fitCompound = true, fitPhoto = true, fine = true, local = true, repeated = true, neighbours = true, shadows = true, silhouettes = true, multi = true) {
  const { now, monuments, lots, unlaid, after } = lotsOf(city, year, ground, later);
  const plots = detailHouses(fitMedievalWalls(year === 1960 ? works1960(lots) : lots, year, ground), year, ground, sampleWalls);
  const houses = year === 1395 ? marketPlots1395(plots, ground) : marketHouses(plots, year, ground);
  const town = { year, streets: ribelaRoad(figueirinhas(calcadaStreets(throughPortagem(detailStreets(fitted(now.streets, houses, year), year, houses), monuments), year), year), now.walls, year), walls: now.walls, monuments, houses, quarters: now.quarters.map(({ id, outline, kind, built }) => ({ id, outline, kind, built })) };
  couracaBank(town);
  if (year === 1395) {
    town.streets = baixa1395(town.streets, houses);
    town.walls = gateWalls1395(town.walls);
    // Fit the conjectural north landing half a metre farther up the bank.
    const bridge = town.streets.find(s => s.id === 'caminho-de-celas-baixo-ponte');
    if (bridge) bridge.line = [[288.5, -228.9], ...bridge.line.slice(1)];
    Object.assign(town, withRuins1395(town));
  }
  const result = present(withLidar(withCourts(town, ground), ground, true, fitCompound, fitPhoto, fine, local, repeated, neighbours, shadows, silhouettes, multi));
  if (year === 2026) result.houses = freeEaves(besideNeighbours(result.houses), result.monuments);
  onWalls(result, ground);
  const lookup = (evidence ??= evidenceIndex([...GONE, ...drawn1960()]))(year);
  if (year === 1960) result.houses = hoods1960(result.houses);
  if (year === 1934 || year === 1960) result.houses = besideNeighbours(result.houses, year);
  if (year === 1395) result.houses = result.houses.map(besideSantiago1395);
  cortinhais(result, ground);
  result.houseEvidence = result.houses.map(h => lookup(h).code);
  if (year > 1500) result.houses = sameNumbers(result.houses, year <= 1934 ? reviewed1500 : [], year === 1934 ? readSnapshot(YEARS.find(y => y.year === 1960))?.houses ?? [] : [], after?.houses ?? []);
  if (unlaid.length) result.unlaid = unlaid;
  return result;
}
/** A plot laid anew exactly where one of 1500 or of the year after stands is the same house, and keeps that one's number: whoever goes through the years sees it stay. */
export function sameNumbers(houses, ...others) {
  const key = (h) => [...h.at, h.turn, h.w, h.d].map((v) => v.toFixed(1)).join() + '|' + footOf(h).map((p) => p.map((v) => Math.round(v * 10)).join()).sort().join(';'), used = new Set(houses.map((h) => h.seed));
  const known = new Map(others.reverse().flat().map((h) => [key(h), h]));
  return houses.map((h) => { const same = known.get(key(h)); if (!same || same.seed === h.seed || used.has(same.seed)) return h; used.add(same.seed); return { ...h, seed: same.seed, kind: same.kind }; });
}
/** Only known legacy snapshots may share Aeminium's relief. */
export function reliefOf(id) {
  if (project || process.env.CITY_BUILD) {
    const root = project?.settings.assetRoot;
    if (!root || !/^\/cities\/[a-z][a-z0-9-]*\/[a-f0-9]{16}$/.test(root) ||
        !project.settings.timeline.some(s => s.id === id) || !/^[a-z][a-z0-9-]*$/.test(id))
      throw new Error('Unknown city relief: ' + id);
    const key = process.env.CITY_BUILD;
    if (key && root !== '/cities/' + key) throw new Error('Wrong city relief');
    const base = key ? '.city-cache/' + key + '/public' : PUBLIC;
    const folder = base + root + '/' + id + '/dem/' + project.settings.geography.nearZoom;
    if (!existsSync(folder)) throw new Error('Missing city relief: ' + folder);
    return folder;
  }
  if (process.env.RELIEF) return process.env.RELIEF;
  const lands = `${process.env.LANDS}/${id}/dem/14`;
  if (process.env.LANDS && existsSync(lands)) return lands;
  const own = `${PUBLIC}/${id}/dem/14`;
  if (existsSync(own)) return own;
  if (!YEARS.some(s => s.id === id)) throw new Error('Unknown legacy relief: ' + id);
  return `${PUBLIC}/aeminium/dem/14`;
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('scripts/town/bake.mjs')) {
  if (project || process.env.CITY_BUILD) throw new Error('Use scripts/city.ts for a portable town');
  const option = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3), asked = process.argv.slice(2).filter((a) => !a.startsWith('--')), city = readCity();
  process.env.AFTER ??= option('to') ?? '';
  for (const { id, year } of bakeOrder(YEARS)) {
    if (asked.length && !asked.includes(id)) continue;
    // The survey fitter uses a baseline with ordinary planes only.
    const town = townOf(city, year, await groundOf(option('relief') ?? reliefOf(id)), undefined,
      !process.argv.includes('--simple-roofs'), !process.argv.includes('--no-ortho'), !process.argv.includes('--no-cmc'),
      !process.argv.includes('--no-local-roofs'), !process.argv.includes('--no-repeated-roofs'),
      !process.argv.includes('--no-neighbour-roofs'), !process.argv.includes('--no-shadow-roofs'),
      !process.argv.includes('--no-silhouette-roofs'), !process.argv.includes('--no-multi-roofs'));
    const folder = `${option('to') ?? PUBLIC}/${id}`, file = gzipSync(JSON.stringify(town), { level: 9 });
    mkdirSync(folder, { recursive: true });
    writeFileSync(`${folder}/town.json.gz`, file);
    console.log(id, `${town.houses.length} houses, ${town.streets.length} streets, ${town.walls.length} walls, ${town.monuments.length} buildings, ${Math.round(file.length / 1024)} KB`);
  }
  if (!option('to')) (await import('../../sites/catalog/status/refresh.mjs')).refreshStatus();
}
