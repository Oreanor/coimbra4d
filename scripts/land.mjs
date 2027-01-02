// The bare land of the Coimbra timeline (cities/coimbra/settings.ts), first of all for Aeminium: relief, river, plants.
// Writes public/<snapshot>/14/x/y.pbf (the near tiles and one round them, which the near ones look at),
// their relief beside them (…/dem/14/x/y.png), and public/far.bin.gz (the land from there to the horizon).
//
// The relief is today's without what has come since (scripts/oldLand.mjs says what, and from which books): the river some
// fifteen metres lower and in its old arms, the plain and the low town down by as much, the hill as it lay without the town.
// What grows where is A GUESS by rule, nothing of it is recorded: woods on
// the steep and the distant, olives and ploughed fields nearer the town, marsh and alders down by the river, bare
// grass on the hill where the town will stand.
//
// With the land comes the town that stands on it (scripts/town/bake.mjs, data/*.json): the ground is levelled for the large buildings, and nothing
// grows where people live. One snapshot at a time:
// Run: node --experimental-strip-types coimbra/scripts/land.mjs [folder for the downloads] --snapshot=<id of lib/town/years.ts> [--near: not the far land] [--to=folder: to look at first]     (needs network once)
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { areaOf, clip, encode } from './city/mvt.mjs';
import { project } from '../cities/project.ts';
if (project || process.env.CITY_BUILD) throw new Error('Use scripts/city.ts for portable terrain');
import sharp from 'sharp';
import { CITY_ORIGIN, NEAR_ZOOM, RINGS } from '../cities/active.ts';
import { FAR_PLANES, FAR_STEP, HOME, nearTiles, ringSide } from '../lib/cityGrid.ts';
import { TILES_PER_AXIS as N, TILE_METRES as TILE } from '../lib/town/coordinates.ts';
import { ROUND, SOWN, isSown, offReach } from '../lib/reach.ts';
import { cityIn } from '../lib/town/city.ts';
import { YEARS } from '../lib/town/years.ts';
import { readCity, settled, townOf } from './town/bake.mjs';
import { courtCrowns, monumentCourts } from './town/courts.mjs';
import { canopyHeights } from './town/lidar.mjs';
import { informaticsGround } from './town/informatics.mjs';
import { SPECIES } from '../lib/species.ts';
import { box, bySquares, inside2, offLine, piecesBy, planOf } from './town/landIndex.mjs';
import { fileCoordinate, plantClearance, roadRadius } from './town/plantClearance.mjs';
import { groundsOf, sown } from '../lib/town/greens.ts';
import { treesIn } from './town/cortinhais.mjs';
import { PHOTO_FROM, photographed } from '../lib/town/crowns.ts';
import { oldLand } from './oldLand.mjs';
import { bentoGround } from './town/bentoGround.mjs';
import { FEIRA_BOX, FEIRA_YEARS, feiraGround } from './town/feiraGround.mjs';
import { LOIOS_BOX, loiosGround } from './town/loiosGround.mjs';
import { MAIAS_BOX, MAIAS_UNTIL, maiasBrook, maiasGround, WEST as MAIAS_WEST, EAST as MAIAS_EAST } from './town/maiasGround.mjs';
import { cercaGround } from './town/cercaGround.mjs';
import { MONTARROIO_BOX, montarroioGround } from './town/montarroioGround.mjs';
import { SOFIA_BOX, SOFIA_FROM, sofiaGround } from './town/sofiaGround.mjs';
import { MANGA_BOX, MANGA_FROM, mangaGround } from './town/mangaGround.mjs';
import { JUNQUEIRO_BOX, junqueiroGround } from './town/junqueiroGround.mjs';
import { ALMEIDA_BOX, almeidaGround } from './town/almeidaGround.mjs';
import { FREITAS_BOX, freitasGround } from './town/freitasGround.mjs';
import { ARCOS_BOX, arcosGround } from './town/arcosGround.mjs';
import { arcosLevel, EDGES } from '../lib/town/arcosPaving.ts';
import { FIGUEIRA_BOX, figueiraGround } from './town/figueiraGround.mjs';
import { JESUS_BOX, jesusGround } from './town/jesusGround.mjs';
import { DEUS_BOX, deusGround } from './town/deusGround.mjs';
import { MONTEIRO_BOX, monteiroGround } from './town/monteiroGround.mjs';
import { SEREIA_BOX, sereiaGround } from './town/sereiaGround.mjs';
import { NOGUEIRA_BOX, nogueiraGround } from './town/nogueiraGround.mjs';
import { QUAY_BOX, quayGround } from './town/quayGround.mjs';
import { RESERVOIR_BOX, reservoirGround } from './town/reservoirGround.mjs';
import { ANTERO_BOX, anteroGround } from './town/anteroGround.mjs';
import { BANDEIRA_BOX, bandeiraGround } from './town/bandeiraGround.mjs';
import { MOURA_BOX, mouraGround } from './town/mouraGround.mjs';
import { MADALENA_BOX, madalenaGround } from './town/madalenaGround.mjs';
import { MAIN_LINE_BOX, mainLineGround } from './town/mainLineGround.mjs';
import { MONUMENTAL_BOX, monumentalGround } from './town/monumentalGround.mjs';
import { PORTAGEM_BOX, portagemGround } from './town/portagemGround.mjs';
import { SE_NOVA_BOX, seNovaGround } from './town/seNovaGround.mjs';
import { RIBAS_BOX, RIBAS_FROM, ribasGround } from './town/ribasGround.mjs';
import { CASTILHO_BOX, castilhoGround } from './town/castilhoGround.mjs';
import { HOTEL_BOX, hotelGround } from './town/hotelGround.mjs';
import { COELHO_BOX, coelhoGround } from './town/coelhoGround.mjs';
import { forumLand } from '../lib/town/monuments/roman.ts';
import { courtFall, courtPlantLevel } from '../lib/town/monuments/modernUniversity.ts';
import { antoYardLevel } from '../lib/town/monuments/antoYard.ts';
import { NOVA_STEPS } from '../lib/town/monuments/modernChurches.ts';
import { GARDEN_BOX, gardenLevel } from '../lib/town/monuments/gardenPlan.ts';
import { CASTANHEIRO_BOX, castanheiroFloor } from '../lib/town/monuments/castanheiro.ts';
import { layStreets } from './streetLand.mjs';
import { gardenWalkLevel, measuredCourse } from '../lib/town/gardenWalk.ts';
import { surveyedGrade } from '../lib/town/streetGrade.ts';
import { pressUnder } from './underDecks.mjs';
import { forumLane } from '../lib/town/monuments/forumLane.ts';
import { cruzSubsoil } from '../lib/town/monuments/cruzLevels.ts';
import { showLand } from '../lib/town/monuments/romanShows.ts';
import { pavedOf } from '../lib/town/yards.ts';

const said = process.argv.slice(2), cache = said.find((a) => !a.startsWith('--')) ?? fileURLToPath(new URL('../node_modules/.cache/coimbra-land', import.meta.url));
const out = said.find((a) => a.startsWith('--to='))?.slice(5) ?? fileURLToPath(new URL('../public', import.meta.url)),
  snapshot = YEARS.find((y) => y.id === (said.find((a) => a.startsWith('--snapshot='))?.slice(11) ?? YEARS[0].id)), { year } = snapshot, old = oldLand(CITY_ORIGIN, year);
mkdirSync(cache, { recursive: true });

// ---- downloads ---------------------------------------------------------------
async function bytes(url, name) {
  const file = `${cache}/${name}`;
  if (existsSync(file)) return readFileSync(file);
  for (let go = 0; ; go++) try {
    const answer = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!answer.ok && answer.status !== 404) throw new Error(`${answer.status} ${url}`);
    const data = answer.ok ? Buffer.from(await answer.arrayBuffer()) : Buffer.alloc(0);
    writeFileSync(file, data);
    return data;
  } catch (error) { if (go > 2) throw error; }
}
// A local rebuild of LiDAR heights and trees can use the existing vector
// tiles without opening a network connection for the tile URL template.
let template;
const vector = async (z, x, y) => {
  const name = `v-${z}-${x}-${y}.pbf`, file = `${cache}/${name}`;
  let b;
  if (existsSync(file)) b = readFileSync(file);
  else {
    template ??= fetch('https://tiles.openfreemap.org/planet').then(r => r.json()).then(t => t.tiles[0]);
    b = await bytes((await template).replace('{z}', z).replace('{x}', x).replace('{y}', y), name);
  }
  return b.length ? new VectorTile(new PbfReader(new Uint8Array(b))) : null;
};

// ---- places ------------------------------------------------------------------
// Everything below is in near tiles from the north-west corner of the world: u east, v south.
const lat = CITY_ORIGIN[1] * Math.PI / 180;
const originTile = [(CITY_ORIGIN[0] + 180) / 360 * N, (1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2 * N];

/** Heights of one zoom over the squares asked for: `ready` them first, then ask at any point. */
function relief(z) {
  const tiles = new Map(), k = 2 ** (z - NEAR_ZOOM);
  const ready = async (u0, v0, u1, v1) => {
    const jobs = [];
    for (let y = Math.floor(v0 * k - 0.01); y <= v1 * k + 0.01; y++) for (let x = Math.floor(u0 * k - 0.01); x <= u1 * k + 0.01; x++) {
      if (tiles.has(`${x}/${y}`)) continue;
      tiles.set(`${x}/${y}`, null);
      jobs.push(bytes(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, `h-${z}-${x}-${y}.png`)
        .then((b) => b.length ? sharp(b).removeAlpha().raw().toBuffer() : null).then((b) => tiles.set(`${x}/${y}`, b)));
    }
    await Promise.all(jobs);
  };
  const pixel = (x, y) => {
    const t = tiles.get(`${x >> 8}/${y >> 8}`);
    if (!t) return 0;
    const i = ((y & 255) * 256 + (x & 255)) * 3;
    return Math.max(0, t[i] * 256 + t[i + 1] + t[i + 2] / 256 - 32768); // (the sea's bed is not wanted)
  };
  const at = (u, v) => {
    const x = u * k * 256 - 0.5, y = v * k * 256 - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
    return (pixel(i, j) * (1 - a) + pixel(i + 1, j) * a) * (1 - b) + (pixel(i, j + 1) * (1 - a) + pixel(i + 1, j + 1) * a) * b;
  };
  /** the mean over a square `w` wide, leaning to its crests: a coarse grid of plain means planes the ridges off */
  const over = (u, v, w) => {
    const n = Math.max(1, Math.min(5, Math.round(w * k * 256 / 2))); let sum = 0, top = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h = at(u + ((i + 0.5) / n - 0.5) * w, v + ((j + 0.5) / n - 0.5) * w); sum += h; top = Math.max(top, h); }
    return n > 1 ? sum / (n * n) * 0.7 + top * 0.3 : sum;
  };
  return { ready, at, over };
}

// ---- what grows where ----------------------------------------------------------
const hash = (i, j, k = 0) => { let n = Math.imul(i, 0x85ebca6b) ^ Math.imul(j, 0xc2b2ae35) ^ Math.imul(k, 0x27d4eb2f); n = Math.imul(n ^ (n >>> 15), 0x27d4eb2d); n = Math.imul(n ^ (n >>> 13), 0x165667b1); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function noise(x, y, cell, k) {
  const u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v), a = smooth(0, 1, u - i), b = smooth(0, 1, v - j);
  return (hash(i, j, k) * (1 - a) + hash(i + 1, j, k) * a) * (1 - b) + (hash(i, j + 1, k) * (1 - a) + hash(i + 1, j + 1, k) * a) * b;
}
/** Metres east and south of the city origin. */
const metres = (u, v) => [(u - originTile[0]) * TILE, (v - originTile[1]) * TILE];
/** how far out the planted areas (data/greens.json) are asked for, m: over all the near tiles, for past the last tree a wood still has its colour there */
const GREENS = 5400;
/** How much of the wood has been cleared for fields and firewood by this year: A GUESS; today it has come back. */
const tame = [[100, 0], [1000, 0.02], [1185, 0.05], [1500, 0.11], [1777, 0.19], [1873, 0.23], [1934, 0.17], [2026, 0.08]].reduce((t, [y, k], i, all) => { const [a, q] = all[Math.max(0, i - 1)]; return year < a ? t : year >= y ? k : q + (k - q) * (year - a) / (y - a); }, 0);
/** `slope` 0.2 is 20 %. Over 0 it is wood; the plain is flat land hardly over the river's own. */
const plainAt = (h, slope, plain) => (1 - smooth(4, 22, h - plain)) * (1 - smooth(0.03, 0.08, slope));
/** How far out a place is for whoever walks about the town, m: as from the forum, but the wing is as near as the edge of the round town, and what lies past the wing goes on from there. (By squares of 12 m: it is asked millions of times.) */
const awayAt = (() => {
  const cell = 12, n = Math.ceil(2 * GREENS / cell), all = new Uint16Array(n * n); // (0: not asked for yet)
  const of = (x, y) => Math.min(Math.hypot(x, y), ROUND + offReach(x, y));
  return (x, y) => { const i = Math.floor((x + GREENS) / cell), j = Math.floor((y + GREENS) / cell); if (i < 0 || j < 0 || i >= n || j >= n) return of(x, y); return all[j * n + i] ||= Math.max(1, Math.round(of((i + 0.5) * cell - GREENS, (j + 0.5) * cell - GREENS))); };
})();
/** Between the town and Portela the army's map of 1951, 1:25 000, has no wood, only fields, orchards and olives (sites/coimbra-timeline/images/portugal): how long before that it was so is A GUESS. */
const BARE = year < 1955 ? 0.2 * smooth(1750, 1934, year) : 0;
function woodAt(x, y, h, slope, plain) {
  const away = Math.hypot(x, y);
  return noise(x, y, 760, 1) * 0.55 + noise(x, y, 210, 2) * 0.3 + noise(x, y, 60, 3) * 0.15
    + smooth(0.08, 0.34, slope) * 0.34 + smooth(900, 5200, away) * 0.14 - (1 - smooth(560, 1250, away)) * 0.5
    - plainAt(h, slope, plain) * 0.55 - 0.63 - tame - (BARE && Math.hypot(x, y) < 3600 && awayAt(x, y) <= ROUND && Math.hypot(x, y) > ROUND ? BARE : 0);
}
/** Marsh in the hollows of the plain; drained bit by bit after the river had its new bed (1791-95): how fast is A GUESS. Today's is the map's. */
const drained = year >= 1955 ? 9 : 0.2 * smooth(1790, 1870, year), marshAt = (x, y, h, slope, plain) => plainAt(h, slope, plain) * (0.45 + noise(x, y, 420, 5) * 0.75) - 0.78 - drained;
// What people planted, by its years (data/greens.json), and today's woods, which the map tells: inside these areas the rules below sow nothing.
const greens = JSON.parse(readFileSync(new URL('../data/greens.json', import.meta.url), 'utf8')), greenAt = groundsOf(greens, year, GREENS), mapped = year >= 1955;
/** Fields lie about this far apart, m; a field is what is nearer to its middle than to any other's. */
const FIELD = 135;
const fieldMiddle = (i, j) => [(i + 0.12 + hash(i, j, 11) * 0.76) * FIELD, (j + 0.12 + hash(i, j, 12) * 0.76) * FIELD];
/** ploughed, olives, or grass and corn */
function fieldUse(i, j, x, y) {
  if (Math.hypot(x, y) < 430 || lived(x, y, 70) || greenAt(x, y)) return 'grass'; // the hill of the town
  const r = hash(i, j, 13);
  if (mapped) return r < 0.07 ? 'earth' : r < 0.14 ? 'olives' : 'grass'; // (3 % of the land is ploughed on today's map)
  return r < 0.3 ? 'earth' : r < 0.42 ? 'olives' : 'grass';
}

// ---- the near land -------------------------------------------------------------
const near = nearTiles().map((t) => t.tile), wanted = new Map();
for (const t of near) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) wanted.set(`${t.x + dx}/${t.y + dy}`, [t.x + dx, t.y + dy]);
const X0 = Math.min(...[...wanted.values()].map((t) => t[0])), Y0 = Math.min(...[...wanted.values()].map((t) => t[1]));
const W = Math.max(...[...wanted.values()].map((t) => t[0])) - X0 + 1, H = Math.max(...[...wanted.values()].map((t) => t[1])) - Y0 + 1;
/** samples a tile, and how many of them a tile's shapes run on past its edge */
const S = 192, PAD = 3, cols = W * S + 2 * PAD + 1, rows = H * S + 2 * PAD + 1, step = TILE / S;

const today = new Map(await Promise.all([...wanted.values()].map(async ([x, y]) => [`${x}/${y}`, await vector(NEAR_ZOOM, x, y)])));

const inRings = (x, y, rings) => { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i].y > y) !== (r[j].y > y) && x < (r[j].x - r[i].x) * (y - r[i].y) / (r[j].y - r[i].y) + r[i].x) c = !c; return c; };
const each = (layer) => layer ? Array.from({ length: layer.length }, (_, i) => layer.feature(i)) : [];
/**
 * Today's water without today's works: a sheet of water stays if a river or a stream runs through it, which leaves out the
 * pools, the reservoirs and the park ponds; of the lines the rivers and streams stay, and those put in a pipe
 * since run in the open again, but the ditches of the plain are of our time, and so is the river's straight bed below the weir.
 * What the weir and the bridges cut out of the river's sheet is mended below.
 */
const DUG = /Vala|Canal|Leito Perif|Adutor|Descarreg|Rio Velho/;
function oldWater(vt) {
  const lines = each(vt?.layers.waterway).filter((f) => /^(river|stream)$/.test(f.properties.class) && !DUG.test(f.properties.name ?? '') && !(year >= 1955 && f.properties.brunnel === 'tunnel')).map((f) => ({ cls: f.properties.class, main: f.properties.name === 'Rio Mondego', lines: f.loadGeometry() }));
  const sheets = [];
  for (const f of each(vt?.layers.water)) {
    if (/swimming_pool|dock/.test(f.properties.class)) continue;
    const parts = f.loadGeometry(), points = lines.filter((l) => l.cls === 'river').flatMap((l) => l.lines.flat());
    if (points.some((p) => inRings(p.x, p.y, parts))) sheets.push(parts);
  }
  return { sheets, lines };
}
const waters = new Map([...today].map(([key, vt]) => [key, oldWater(vt)]));

// ---- the river without its weir and bridges ------------------------------------
/** Distances over a grid to its nearest 0, m: two sweeps. */
function spread(grid, wide, pace) {
  const high = grid.length / wide, slant = pace * 1.414;
  for (let j = 0, m = 0; j < high; j++) for (let i = 0; i < wide; i++, m++) {
    let least = grid[m], d;
    if (least === 0) continue;
    if (i > 0 && (d = grid[m - 1] + pace) < least) least = d;
    if (j > 0) {
      if ((d = grid[m - wide] + pace) < least) least = d;
      if (i > 0 && (d = grid[m - wide - 1] + slant) < least) least = d;
      if (i + 1 < wide && (d = grid[m - wide + 1] + slant) < least) least = d;
    }
    grid[m] = least;
  }
  for (let j = high - 1, m = grid.length - 1; j >= 0; j--) for (let i = wide - 1; i >= 0; i--, m--) {
    let least = grid[m], d;
    if (least === 0) continue;
    if (i + 1 < wide && (d = grid[m + 1] + pace) < least) least = d;
    if (j + 1 < high) {
      if ((d = grid[m + wide] + pace) < least) least = d;
      if (i + 1 < wide && (d = grid[m + wide + 1] + slant) < least) least = d;
      if (i > 0 && (d = grid[m + wide - 1] + slant) < least) least = d;
    }
    grid[m] = least;
  }
  return grid;
}
/** How far everything in a mask is from its nearest `of` (1 or 0), m. */
function offFrom(mask, of) {
  const far = new Float32Array(mask.length);
  for (let m = 0; m < far.length; m++) far[m] = (mask[m] !== 0) === (of !== 0) ? 0 : FAR;
  return spread(far, fcols, fstep);
}
const PX = 256, FAR = 1e6, FS = 512, FPAD = 8, fcols = W * FS + 2 * FPAD + 1, frows = H * FS + 2 * FPAD + 1, fstep = TILE / FS;
const sheet = new Uint8Array(fcols * frows);
for (const [key, { sheets }] of waters) {
  const [tx, ty] = key.split('/').map(Number), i0 = FPAD + (tx - X0) * FS, j0 = FPAD + (ty - Y0) * FS, k = 4096 / FS;
  for (const rings of sheets) {
    const ys = rings.flat().map((p) => p.y / k);
    // a row at a time, between its crossings; the tiles run on past their edges, so do the rows
    for (let j = Math.max(-FPAD, Math.floor(Math.min(...ys))); j <= Math.min(FS + FPAD, Math.max(...ys)); j++) {
      const y = j * k + 0.01, hits = [];
      for (const g of rings) for (let a = 0, b = g.length - 1; a < g.length; b = a++) if ((g[a].y > y) !== (g[b].y > y)) hits.push((g[b].x + (g[a].x - g[b].x) * (y - g[b].y) / (g[a].y - g[b].y)) / k);
      hits.sort((a, b) => a - b);
      for (let n = 0; n + 1 < hits.length; n += 2) for (let i = Math.max(-FPAD, Math.ceil(hits[n])); i <= Math.min(FS + FPAD, hits[n + 1]); i++) sheet[(j0 + j) * fcols + i0 + i] = 1;
    }
  }
}
/** Grow the ones (or, `of` 0, the noughts) by `by` metres. */
function grow(mask, of, by) {
  const far = offFrom(mask, of), grown = new Uint8Array(mask.length);
  for (let m = 0; m < far.length; m++) grown[m] = far[m] <= by ? of : mask[m];
  return grown;
}
// ---- its old bed ----------------------------------------------------------------
// By the town it is as wide as Alarcão draws it, and the bridge is not there yet. Below today's weir it runs in arms (his map of
// the estuary, Portvgalia 42, 2021, fig. 1, some 150 m true; the northern one is still called Rio Velho): how wide each was is A GUESS.
// (the straight bed was dug at the end of the 18th century)
const DUG_BED = 1795, straight = year < DUG_BED ? (x, y) => -0.7 * x - 0.7 * y > 1330 && x < -900 : () => false;
for (let j = 0; j < frows; j++) for (let i = 0; i < fcols; i++) {
  const [x, y] = metres(X0 + (i - FPAD) / FS, Y0 + (j - FPAD) / FS), m = j * fcols + i;
  if (straight(x, y)) sheet[m] = 0;
}
/** A line through all its points, bent softly, a point every `pace` m. */
function bent(points, pace) {
  const way = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / pace));
    for (let k = 0; k < n; k++) { const t = k / n; way.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
  }
  way.push(points.at(-1));
  return way;
}
const arms = (year < DUG_BED ? old.arms : []).map(({ width, points }) => ({ width, way: bent(points, 6) }));
/** how wide an arm is at a place, m: it swells and narrows */
const wideAt = (width, x, y) => width * (0.72 + 0.56 * noise(x, y, 330, 31));
for (const { width, way } of arms) for (const [x, y] of way) {
  const half = wideAt(width, x, y) / 2 / fstep, ci = (originTile[0] + x / TILE - X0) * FS + FPAD, cj = (originTile[1] + y / TILE - Y0) * FS + FPAD;
  for (let j = Math.max(0, Math.ceil(cj - half)); j <= Math.min(frows - 1, cj + half); j++) for (let i = Math.max(0, Math.ceil(ci - half)); i <= Math.min(fcols - 1, ci + half); i++) if ((i - ci) ** 2 + (j - cj) ** 2 <= half * half) sheet[j * fcols + i] = 1;
}
// first every gap narrower than twice this is filled, so the weir's teeth and the bridges' heads go, then every spit
const MEND = 24, wide = grow(sheet, 1, MEND), closed = grow(wide, 0, MEND), mended = grow(grow(wide, 0, MEND * 2), 1, MEND);
// (above the town, by the bridge of Portela, it is no wider than such a spit, 40 m: along its own line it stays there, or it would end and begin again)
for (const [key, { lines }] of waters) for (const line of lines.filter((l) => l.main).flatMap((l) => l.lines)) for (let n = 1; n < line.length; n++) {
  const [tx, ty] = key.split('/').map(Number), [p, q] = [line[n - 1], line[n]], long = Math.hypot(q.x - p.x, q.y - p.y) * TILE / 4096;
  for (let t = 0; t <= 1; t += Math.min(1, 6 / long)) {
    const u = tx + (p.x + (q.x - p.x) * t) / 4096, v = ty + (p.y + (q.y - p.y) * t) / 4096, [x, y] = metres(u, v), ci = (u - X0) * FS + FPAD, cj = (v - Y0) * FS + FPAD, r = 45 / fstep;
    if (x < 1000 || y < 1800) continue;
    for (let j = Math.max(0, Math.ceil(cj - r)); j <= Math.min(frows - 1, cj + r); j++) for (let i = Math.max(0, Math.ceil(ci - r)); i <= Math.min(fcols - 1, ci + r); i++) if ((i - ci) ** 2 + (j - cj) ** 2 <= r * r && closed[j * fcols + i]) mended[j * fcols + i] = 1;
  }
}
/** over 0 in the water, m from the bank */
const signed = (mask) => { const off = offFrom(mask, 1), into = offFrom(mask, 0); for (let m = 0; m < off.length; m++) into[m] -= off[m]; return into; };
// Without its walls the river lay wider: by the town as Alarcão has it, 230 m, and from there up and down more and more as it is today.
// The banks came out into it little by little, and the quays of the 19th century made them what they are.
const wild = 1 - smooth(1250, 1850, year), whole = new Uint8Array(mended.length), asToday = signed(mended), drawn = new Uint8Array(mended.length);
const eachHill = (f) => { for (let j = 0; j < frows; j++) for (let i = 0; i < fcols; i++) { const it = old.onHill(...metres(X0 + (i - FPAD) / FS, Y0 + (j - FPAD) / FS)); if (it) f(j * fcols + i, it); } };
eachHill((m, it) => { drawn[m] = it.river ? 1 : 0; });
const asDrawn = signed(drawn);
for (let j = 0; j < frows; j++) for (let i = 0; i < fcols; i++) { const m = j * fcols + i, d = asToday[m]; whole[m] = d > 0 ? 1 : d > -45 ? (() => { const [x, y] = metres(X0 + (i - FPAD) / FS, Y0 + (j - FPAD) / FS); return d + 34 * wild * (1 - smooth(500, 2600, Math.hypot(x + 450, y))) > 0 ? 1 : 0; })() : 0; }
const wider = signed(whole);
eachHill((m, it) => { const k = smooth(10, 120, it.edge) * wild; wider[m] = wider[m] * (1 - k) + asDrawn[m] * k; });
// (and where its banks are measured on an old plan, it reaches them: old.json, `banks`)
for (const ring of old.water) {
  const rings = [ring.map(([x, y]) => ({ x, y }))], wet = new Uint8Array(whole.length);
  for (let j = 0; j < frows; j++) for (let i = 0; i < fcols; i++) { const [x, y] = metres(X0 + (i - FPAD) / FS, Y0 + (j - FPAD) / FS); if (Math.abs(x) < 1100 && Math.abs(y) < 1100 && inRings(x, y, rings)) wet[j * fcols + i] = 1; }
  const reach = signed(wet); for (let m = 0; m < reach.length; m++) wider[m] = Math.max(wider[m], reach[m]);
}
// (rounded: no bank keeps a corner of a dozen metres)
{ const round = soften(wider.map((d) => Math.max(-60, Math.min(60, d))), 5, fcols); for (let m = 0; m < whole.length; m++) whole[m] = round[m] > 0 ? 1 : 0; }
const outside = offFrom(whole, 1), inside = offFrom(whole, 0);
/** over 0 in the water; a few samples' mean, so the bank runs smooth */
const stream = new Float32Array(whole.length);
for (let j = 0; j < frows; j++) for (let i = 0; i < fcols; i++) {
  let sum = 0, n = 0;
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < fcols && y < frows) { const m = y * fcols + x; sum += Math.min(60, inside[m]) - Math.min(60, outside[m]); n++; } }
  stream[j * fcols + i] = sum / n;
}
// how far every sample of the plants' grid is from the river, m
const river = new Float32Array(cols * rows).fill(FAR);
for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
  const x = Math.round((i - PAD) * FS / S) + FPAD, y = Math.round((j - PAD) * FS / S) + FPAD;
  if (x >= 0 && y >= 0 && x < fcols && y < frows) river[j * cols + i] = outside[y * fcols + x];
}
spread(river, cols, step);

// ---- the near relief -----------------------------------------------------------
// The data is a grid of 30 m laid askew over ours: slopes come out in steps, and a river bank as a comb. It is
// smoothed, and by the river the land is led down to the water, here in a long meadow, there over a low scarp.
const dw = W * PX, dh = H * PX, fall = TILE / PX, ground = relief(NEAR_ZOOM), ravine = new Map();
// The town's brook ran open to the river until Frei Brás de Braga covered it before Santa Cruz, about 1530 (Alarcão 2021, p. 165; that all of its
// lower course went under the lanes then is A GUESS); its valley above was filled for the avenue Sá da Bandeira from 1889.
const brook = bent(old.runa, 3).filter(([x]) => year < 1530 || year < 1867 && x > -215);
/**
 * Today's data without houses and trees. The data is the ground with what stands on it, all blurred by some 45 m: where houses cover all of
 * the ground it reads 10 m too high, in a wood 9 m. Their share goes off, and the blur is undone once. Measured against Alarcão's old contours
 * of the hill: 6.0 m too high before, 1.4 m after, though as uneven as it was (the detail is not in the data). Banks of roads and railways do not show in it at all.
 */
function bareGround(grid) {
  const over = new Float32Array(grid.length);
  const cover = (f, most) => {
    const cell = f.extent / PX, rings = f.loadGeometry().map((r) => r.map((p) => [p.x / cell, p.y / cell])), all = rings.flat();
    for (let j = Math.max(0, Math.floor(Math.min(...all.map((p) => p[1])))); j <= Math.min(PX - 1, Math.max(...all.map((p) => p[1]))); j++) {
      const hits = [];
      for (const r of rings) for (let i = 0, k = r.length - 1; i < r.length; k = i++) if ((r[i][1] > j + 0.5) !== (r[k][1] > j + 0.5)) hits.push(r[k][0] + (r[i][0] - r[k][0]) * (j + 0.5 - r[k][1]) / (r[i][1] - r[k][1]));
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2) for (let c = Math.max(0, Math.round(hits[i])); c < Math.min(PX, Math.round(hits[i + 1])); c++) most(j, c);
    }
  };
  for (const [x, y] of wanted.values()) {
    const vt = today.get(`${x}/${y}`), at = (j, i) => ((y - Y0) * PX + j) * dw + (x - X0) * PX + i;
    for (const f of each(vt?.layers.landcover)) if (f.type === 3 && f.properties.class === 'wood') cover(f, (j, i) => { over[at(j, i)] = 9; });
    for (const f of each(vt?.layers.building)) if (f.type === 3) cover(f, (j, i) => { over[at(j, i)] = 10; });
  }
  const off = soften(over, 7), bare = grid.map((h, m) => h - off[m]), dull = soften(bare, 7);
  return bare.map((h, m) => 2 * h - dull[m]);
}
/** What is left when everything narrower than 260 m that stands up is taken off: the lowest within 130 m, then the highest of those. */
function plainOnly(grid) {
  const n = Math.round(130 / fall);
  for (const sign of [1, -1]) for (const down of [false, true]) {
    const next = new Float32Array(grid.length), len = down ? dh : dw, lines = down ? dw : dh, go = down ? dw : 1, line = down ? 1 : dw, queue = new Int32Array(len);
    for (let l = 0; l < lines; l++) for (let k = 0, a = 0, b = 0; k < len + n; k++) {
      const at = (i) => grid[l * line + i * go] * sign;
      if (k < len) { while (b > a && at(queue[b - 1]) >= at(k)) b--; queue[b++] = k; }
      if (k >= n) { while (queue[a] < k - 2 * n) a++; next[l * line + (k - n) * go] = at(queue[a]) * sign; }
    }
    grid = next;
  }
  return soften(grid, 9);
}
await ground.ready(X0, Y0, X0 + W - 0.01, Y0 + H - 0.01);
/** A running mean `n` samples to each side, along the rows and then down them, twice over: near enough a bell. */
function soften(grid, n, dw = W * PX) {
  const dh = grid.length / dw;
  for (const down of [false, true, false, true]) {
    const next = new Float32Array(grid.length), len = down ? dh : dw, lines = down ? dw : dh, go = down ? dw : 1, line = down ? 1 : dw;
    for (let l = 0; l < lines; l++) {
      let sum = 0, all = 0;
      for (let k = 0; k <= Math.min(n, len - 1); k++) { sum += grid[l * line + k * go]; all++; }
      for (let k = 0; k < len; k++) {
        next[l * line + k * go] = sum / all;
        if (k + n + 1 < len) { sum += grid[l * line + (k + n + 1) * go]; all++; }
        if (k - n >= 0) { sum -= grid[l * line + (k - n) * go]; all--; }
      }
    }
    grid = next;
  }
  return grid;
}
const found = new Float32Array(dw * dh), offShore = new Float32Array(dw * dh);
for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) {
  const m = j * dw + i, n = (Math.round((j + 0.5) * FS / PX) + FPAD) * fcols + Math.round((i + 0.5) * FS / PX) + FPAD;
  found[m] = ground.at(X0 + (i + 0.5) / PX, Y0 + (j + 0.5) / PX);
  offShore[m] = whole[n] ? -inside[n] : outside[n];
}
const smoothHeights = soften(bareGround(found), 2), plains = plainOnly(smoothHeights), dem = new Float32Array(dw * dh), levels = [];
/** a grid of the relief's points, at any place between them */
const atPixel = (grid, u, v) => { const x = (u - X0) * PX - 0.5, y = (v - Y0) * PX - 0.5, i = Math.max(0, Math.min(dw - 2, Math.floor(x))), j = Math.max(0, Math.min(dh - 2, Math.floor(y))), a = x - i, b = y - j, m = j * dw + i; return (grid[m] * (1 - a) + grid[m + 1] * a) * (1 - b) + (grid[m + dw] * (1 - a) + grid[m + dw + 1] * a) * b; };
/** Today's land without its works (on the plain the dykes, the railway and the avenues go; on the slopes the land's own ridges stay) and without what the river has laid down since. */
const unworked = (h, broad, at) => h + (broad - h) * (1 - smooth(4, 13, broad - at.today)), bareAt = (x, y, h, broad, at) => old.unfilled(x, y, unworked(h, broad, at), at);
old.carry((x, y) => { const u = originTile[0] + x / TILE, v = originTile[1] + y / TILE; return unworked(atPixel(smoothHeights, u, v), atPixel(plains, u, v), old.valley(x, y)); });
/** what the known levels of the year have to add to it */
const missing = old.beyond((x, y) => { const u = originTile[0] + x / TILE, v = originTile[1] + y / TILE; return bareAt(x, y, atPixel(smoothHeights, u, v), atPixel(plains, u, v), old.valley(x, y)); });
for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) {
  const m = j * dw + i, d = offShore[m], x = (X0 + (i + 0.5) / PX - originTile[0]) * TILE, y = (Y0 + (j + 0.5) / PX - originTile[1]) * TILE;
  const at = old.valley(x, y), town = old.onHill(x, y), level = at.water, damp = at.damp ?? level, spare = Math.min(1, (at.plain - damp) / 5);
  let h = bareAt(x, y, smoothHeights[m], plains[m], at);
  h = Math.max(h + missing(x, y), Math.min(h, at.plain));
  // the lowest of it is wet, not under water: hollows and swells of a few feet, as a river leaves them
  const low = damp + 0.35 + (0.35 + noise(x, y, 310, 32) * 1.5 + noise(x, y, 95, 33) * 0.6) * spare;
  if (h < low + 20) h = low + 1.3 * Math.log1p(Math.exp((h - low) / 1.3));
  if (town) h += (old.risen(town.h, at) - h) * town.counts;
  // a pit that pumps keep dry may lie under the plain, and under the river
  const pit = old.pit(x, y); if (pit) h += (pit.h - h) * pit.counts;
  h = old.laid(x, y, h);
  if (d <= 110) {
    if (d < -18) levels.push(level);
    // a strand of sand, and behind it the bank: steep and close by the water here, a long meadow going up there
    const steep = smooth(0.42, 0.66, noise(x, y, 240, 21)), top = Math.max(0.5, at.plain - level - 0.8);
    const bank = level + 0.12 + (d <= 0 ? 0 : 0.36 * smooth(0, 14, d) + Math.max(0, d - 6) * 0.012 + top * (steep * smooth(9, 30 + 12 * noise(x, y, 90, 22), d) + (1 - steep) * smooth(12, 105, d)));
    // (where a quay or the way up to the bridge is known to have stood, the ground is up at once)
    h = bank + (Math.max(bank, h) - bank) * Math.max(smooth(12, 100, d), old.firm(x, y) * smooth(12, 34, d), old.banked(x, y) * smooth(1, 9, d), old.quay(x, y));
  }
  dem[m] = h;
}
// the brook in its little ravine
for (const [x, y] of brook) {
  const ci = (originTile[0] + x / TILE - X0) * PX - 0.5, cj = (originTile[1] + y / TILE - Y0) * PX - 0.5;
  for (let j = Math.floor(cj) - 3; j <= cj + 3; j++) for (let i = Math.floor(ci) - 3; i <= ci + 3; i++) {
    const m = j * dw + i, d = Math.hypot(i - ci, j - cj) * fall;
    if (m >= 0 && m < dem.length && offShore[m] > 4) ravine.set(m, Math.max(ravine.get(m) ?? 0, 1.6 * Math.exp(-((d / 9) ** 2)) * smooth(4, 30, offShore[m])));
  }
}
for (const [m, deep] of ravine) dem[m] -= deep;
levels.sort((a, b) => a - b);

// ---- the town on it --------------------------------------------------------------
const city = readCity(), onLand = (x, y) => atPixel(dem, originTile[0] + x / TILE, originTile[1] + y / TILE);
// first the floors, off the land as it is; then the land under each large building is cut down to its floor (lower ground is left: it stands on its walls)
// (look.pad in metres: only so much of its depth is levelled, where the back of a building stands on higher ground)
const buildings = cityIn(city, year).monuments.map((m) => settled(m, onLand)).map((m) => typeof m.look?.pad === 'number' ? { ...m, size: [m.size[0], m.look.pad, m.size[2]] } : m);
/** Every point of the land in and round a building: which, how far out from its walls, where in its own frame. */
function about(m, each) {
  const [w, d] = m.size, a = m.turn * Math.PI / 180, ox = Math.sin(a), oy = -Math.cos(a), R = Math.hypot(w, d) + 20;
  const [ci, cj] = [(originTile[0] + m.at[0] / TILE - X0) * PX, (originTile[1] + m.at[1] / TILE - Y0) * PX], n = Math.ceil(R / fall);
  for (let j = Math.max(0, Math.floor(cj - n)); j <= Math.min(dh - 1, cj + n); j++) for (let i = Math.max(0, Math.floor(ci - n)); i <= Math.min(dw - 1, ci + n); i++) {
    const x = (i + 0.5 - ci) * fall, y = (j + 0.5 - cj) * fall, out = x * ox + y * oy, along = Math.abs(x * oy - y * ox), off = Math.hypot(Math.max(0, along - w / 2), Math.max(0, out, -d - out));
    each(j * dw + i, off, x * oy - y * ox, out);
  }
}
// (a door is where the ground was: what is dug for a building low on the slope comes back sooner before the front of a neighbour, or that one would hang over it)
const nearest = new Float32Array(dem.length).fill(Infinity), next = new Float32Array(dem.length).fill(Infinity), whose = new Array(dem.length);
for (const m of buildings) if (!m.floorFrom) about(m, (k, off, x, z) => { const far = Math.hypot(Math.max(0, Math.abs(x) - Math.min(m.size[0] / 2, 6)), z); if (far < nearest[k]) { next[k] = nearest[k]; nearest[k] = far; whose[k] = m; } else next[k] = Math.min(next[k], far); });
// (a street or a square was there first: a church low on the slope has its back against the street above it, no pit in that street; and a neighbour keeps the ground it stands on, with a strip along its walls)
const street = new Float32Array(dem.length), under = new Float32Array(dem.length).fill(-Infinity);
for (const way of cityIn(city, year).streets) if (way.kind !== 'bridge') {
  const square = way.kind === 'square', [half, soft] = square ? [1, 6] : [way.width / 2 + 3, way.width / 2 + 8], pixel = (v, c, o) => (originTile[c] + v / TILE - o) * PX, ends = way.line.map(([x, y]) => [pixel(x, 0, X0), pixel(y, 1, Y0)]), more = soft / fall + 1;
  for (const [n, [a, b]] of ends.entries()) {
    const [c, d] = ends[(n + 1) % ends.length]; if (square ? n : n === ends.length - 1) continue;
    const [i0, i1, j0, j1] = square ? [Math.min(...ends.map((e) => e[0])), Math.max(...ends.map((e) => e[0])), Math.min(...ends.map((e) => e[1])), Math.max(...ends.map((e) => e[1]))] : [Math.min(a, c), Math.max(a, c), Math.min(b, d), Math.max(b, d)];
    for (let j = Math.max(0, Math.floor(j0 - more)); j <= Math.min(dh - 1, j1 + more); j++) for (let i = Math.max(0, Math.floor(i0 - more)); i <= Math.min(dw - 1, i1 + more); i++) {
      const x = ((i + 0.5) / PX + X0 - originTile[0]) * TILE, y = ((j + 0.5) / PX + Y0 - originTile[1]) * TILE, k = j * dw + i;
      const off = !square ? offLine(x, y, way.line[n], way.line[n + 1]) : inside2(x, y, way.line) ? 0 : Math.min(...way.line.map((p, q) => offLine(x, y, p, way.line[(q + 1) % way.line.length])));
      street[k] = Math.max(street[k], 1 - smooth(half, soft, off));
    }
  }
}
for (const m of buildings) about(m, (k, off) => { if (off < 5) under[k] = Math.max(under[k], m.floor - 0.25); });
// (only before a door that lies lower than its street the ground is taken away)
const sunken = new Set(buildings.filter((m) => m.look?.door !== false && onLand(...m.at) > m.floor + (m.kind === 'seNova' ? NOVA_STEPS : 0) + 0.3));
for (const m of buildings) if (m.look?.pad !== false && (m.size[1] >= 12 || sunken.has(m))) {
  // (the height of the street, and of a neighbour, runs on a little way under a church, where nobody sees it; a house may have a court there)
  const [w, d] = m.size, solid = /church$|^santaCruz$|^seVelha$|^seNova$/i.test(m.kind);
  about(m, (k, off, x, z) => {
    // (the court of the palace falls away inside its ranges)
    const deep = off ? 0 : Math.min(w / 2 - Math.abs(x), -z, d + z), own = m.floor - 0.25 + (m.kind === 'university' ? courtFall(x, z) : 0), most = off || solid && deep < 4 ? Math.max(own, under[k]) : own, other = whose[k] === m ? next[k] : nearest[k];
    const door = sunken.has(m) ? 1 - smooth(3, 8, Math.hypot(Math.max(0, Math.abs(x) - Math.min(w / 2, 1.5)), z)) : 0;
    if (dem[k] <= most) return;
    // (the hill beside a house was measured with the house standing: it is cut close by the walls only, and comes up them no higher than half way, then on as steep as a slope can be)
    const kept = Math.max(d < 12 ? 1 : smooth(1.5, 6, off), off && smooth(0.2, 0.8, off / (off + other))), hill = off ? Math.min(dem[k] - most, Math.max(0, m.size[2] * 0.42 + off * 1.1)) * kept : (dem[k] - most) * kept;
    dem[k] = most + (1 - door) * Math.max(hill, (dem[k] - most) * street[k] * (1 - (solid ? smooth(2, 6, deep) : smooth(0, 1.5, deep))));
  });
}
// the slope the forum was built into, as the drawings of the digs have it: here the land is also raised, on the south, which the cut above never does
for (const m of buildings) if (m.id === 'forum' || m.id === 'forum-late') {
  const a = m.turn * Math.PI / 180, ox = Math.sin(a), oy = -Math.cos(a), [ci, cj] = [(originTile[0] + m.at[0] / TILE - X0) * PX, (originTile[1] + m.at[1] / TILE - Y0) * PX], n = Math.ceil(100 / fall);
  for (let j = Math.max(0, Math.floor(cj - n)); j <= Math.min(dh - 1, cj + n); j++) for (let i = Math.max(0, Math.floor(ci - n)); i <= Math.min(dw - 1, ci + n); i++) {
    const x = (i + 0.5 - ci) * fall, y = (j + 0.5 - cj) * fall, k = j * dw + i, [h, hold] = forumLand(x * oy - y * ox, x * ox + y * oy);
    dem[k] += (m.floor + h - dem[k]) * hold;
  }
}
// the theatre and the amphitheatre of Aeminium: the hill is taken away under their seats and never raised (showLand), outside their walls it stays as it was
for (const m of buildings) if (m.kind === 'romanTheatre' || m.kind === 'romanAmphitheatre') about(m, (k, off, x, z) => { if (!off) dem[k] = Math.min(dem[k], m.floor + showLand(m.kind, x, z)); });
// The streets: level from side to side and of an even slope, on the drawn land too (streetLand.mjs). Not in a building, nor close by its walls: there the ground goes by its floor.
{
  const ways = cityIn(city, year).streets.filter((way) => way.kind !== 'square' && way.line.length > 1 && (way.kind !== 'bridge' || Math.hypot(way.line[0][0] - way.line.at(-1)[0], way.line[0][1] - way.line.at(-1)[1]) < 60)), free = new Float32Array(dem.length).fill(1);
  for (const m of buildings) if (m.look?.pad !== false || m.id === 'forum') about(m, (k, off, x, z) => { const [w, d] = m.size, before = Math.hypot(Math.max(0, Math.abs(x) - Math.min(w / 2, 6)), Math.max(0, z - 2, -1 - z)); free[k] = Math.min(free[k], smooth(0, 3.5, before), Math.max(0.35, smooth(0.5, 3.5, off))); });
  // (and the ground a building has paved itself, look.paved, keeps the levels it is drawn to: it is not raised to the street beside it)
  for (const m of buildings) { const ring = pavedOf(m), more = 4 + fall; if (ring.length < 3) continue;
    const [i0, i1] = [Math.min, Math.max].map((most, s) => Math.round((originTile[0] + (most(...ring.map((p) => p[0])) + (s ? more : -more)) / TILE - X0) * PX)), [j0, j1] = [Math.min, Math.max].map((most, s) => Math.round((originTile[1] + (most(...ring.map((p) => p[1])) + (s ? more : -more)) / TILE - Y0) * PX));
    for (let j = Math.max(0, j0); j <= Math.min(dh - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(dw - 1, i1); i++) { const x = ((i + 0.5) / PX + X0 - originTile[0]) * TILE, y = ((j + 0.5) / PX + Y0 - originTile[1]) * TILE, off = inside2(x, y, ring) ? 0 : Math.min(...ring.map((p, q) => offLine(x, y, p, ring[(q + 1) % ring.length]))); free[j * dw + i] = Math.min(free[j * dw + i], smooth(0, 4, off)); }
  }
  for (let k = 0; k < free.length; k++) free[k] *= smooth(6, 26, offShore[k]);
  // (nor the bed of a brook under a small bridge)
  for (const { line } of ways.filter((way) => way.kind === 'bridge')) {
    const p = line[0], q = line.at(-1), half = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, [ci, cj] = [(originTile[0] + (p[0] + q[0]) / 2 / TILE - X0) * PX, (originTile[1] + (p[1] + q[1]) / 2 / TILE - Y0) * PX], n = Math.ceil(half / fall);
    for (let j = Math.max(0, Math.floor(cj - n)); j <= Math.min(dh - 1, cj + n); j++) for (let i = Math.max(0, Math.floor(ci - n)); i <= Math.min(dw - 1, ci + n); i++) free[j * dw + i] *= smooth(half * 0.5, half * 0.95, Math.hypot(i + 0.5 - ci, j + 0.5 - cj) * fall);
  }
  const { off } = layStreets(dem, { dw, px: PX, at: (x, y) => [(originTile[0] + x / TILE - X0) * PX, (originTile[1] + y / TILE - Y0) * PX], metre: fall, ways, free });
  console.log(`streets: the drawn land off their middles by ${off.map((o) => `${o.mean.toFixed(2)} m, 2 % by over ${o.few.toFixed(1)}, at most ${o.most.toFixed(1)} (${o.grid})`).join('; ')}`);
  for (const [[x0, x1], [y0, y1]] of old.again.boxes) {
    const [u, v] = [(originTile[0] - X0) * PX, (originTile[1] - Y0) * PX];
    for (let j = Math.floor(v + y0 / fall); j <= v + y1 / fall; j++) for (let i = Math.floor(u + x0 / fall); i <= u + x1 / fall; i++) {
      const x = (i + 0.5 - u) * fall, y = (j + 0.5 - v) * fall, k = j * dw + i;
      let away = Infinity; for (const { line } of ways) for (let n = 1; n < line.length; n++) away = Math.min(away, offLine(x, y, line[n - 1], line[n]));
      dem[k] = old.again.at(x, y, dem[k], away);
    }
  }
}
// the terraces of the Botanical Garden bring their own ground: the land lies under them, and what grows there stands on them
const floorAt = (x, y) => gardenLevel(x, y, year);
if (year >= 1774) {
  const [x0, y0, x1, y1] = GARDEN_BOX, by = piecesBy(cityIn(city, year).streets.filter((way) => way.kind !== 'square'), (way) => way.width / 2);
  const { up, moved } = pressUnder(dem, { dw, px: PX, at: (x, y) => [(originTile[0] + x / TILE - X0) * PX, (originTile[1] + y / TILE - Y0) * PX], box: [x0 - 16, y0 - 16, x1 + 16, y1 + 16], floor: floorAt, street: (x, y) => by(x, y).some(([p, q, far]) => offLine(x, y, p, q) < far) });
  console.log(`land under the garden: at most ${up.toFixed(2)} m through a terrace, a street beside it moved by ${moved.toFixed(2)} m at most`);
}
if (year >= 1507) {
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX;
  for (let j = Math.floor(v - 293 / fall); j <= v - 155 / fall; j++) {
    for (let i = Math.floor(u - 318 / fall); i <= u - 124 / fall; i++) {
      const k = j * dw + i;
      dem[k] = cruzSubsoil((i + 0.5 - u) * fall, (j + 0.5 - v) * fall, year, dem[k]);
    }
  }
}
// Keep the lane below the last arch of the aqueduct clear of terrace fill.
if (year >= 1570 && year < 1945) {
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX;
  for (let j = Math.floor(v + 146 / fall); j <= v + 180 / fall; j++) {
    for (let i = Math.floor(u + 271 / fall); i <= u + 303 / fall; i++) {
      const k = j * dw + i;
      dem[k] = bentoGround((i + .5 - u) * fall, (j + .5 - v) * fall, year, dem[k]);
    }
  }
}
// The meadow under the bridge of Água de Maias, without the made ground of the avenue and its roundabout.
if (year < MAIAS_UNTIL) {
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX, [west, north, east, south] = MAIAS_BOX, field = ([x, z]) => dem[Math.floor(v + z / fall) * dw + Math.floor(u + x / fall)], a = field(MAIAS_WEST), b = field(MAIAS_EAST);
  for (let j = Math.floor(v + north / fall); j <= v + south / fall; j++) for (let i = Math.floor(u + west / fall); i <= u + east / fall; i++) { const k = j * dw + i; dem[k] = maiasGround((i + .5 - u) * fall, (j + .5 - v) * fall, dem[k], year, a, b); }
}
// Largo da Feira before the works of the university town, off photographs of the 1940s.
if (year >= FEIRA_YEARS[0] && year < FEIRA_YEARS[1]) {
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX;
  for (const [[west, north, east, south], lie] of [[FEIRA_BOX, feiraGround], [LOIOS_BOX, loiosGround]]) for (let j = Math.floor(v + north / fall); j <= v + south / fall; j++) {
    for (let i = Math.floor(u + west / fall); i <= u + east / fall; i++) {
      const k = j * dw + i;
      dem[k] = lie((i + .5 - u) * fall, (j + .5 - v) * fall, dem[k]);
    }
  }
}
if (year === 2026) {
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX;
  for (let j = Math.floor(v - 434 / fall); j <= v - 359 / fall; j++) {
    for (let i = Math.floor(u - 356 / fall); i <= u - 285 / fall; i++) {
      const k = j * dw + i;
      dem[k] = cercaGround((i + .5 - u) * fall, (j + .5 - v) * fall, dem[k]);
    }
  }
  for (const [[west, north, east, south], level] of [[MONTARROIO_BOX, montarroioGround], [QUAY_BOX, quayGround], [JUNQUEIRO_BOX, junqueiroGround], [ALMEIDA_BOX, almeidaGround], [MOURA_BOX, mouraGround], [ANTERO_BOX, anteroGround], [BANDEIRA_BOX, bandeiraGround], [FREITAS_BOX, freitasGround], [ARCOS_BOX, arcosGround], [FIGUEIRA_BOX, figueiraGround], [JESUS_BOX, jesusGround], [DEUS_BOX, deusGround], [MONTEIRO_BOX, monteiroGround]]) {
    for (let j = Math.floor(v + north / fall); j <= v + south / fall; j++) {
      for (let i = Math.floor(u + west / fall); i <= u + east / fall; i++) {
        const k = j * dw + i;
        dem[k] = level((i + .5 - u) * fall, (j + .5 - v) * fall, dem[k]);
      }
    }
  }
}
if (year >= 1889) {
  // the way below the wall of the reservoir in the wood of the Botanical Garden
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX, [west, north, east, south] = RESERVOIR_BOX;
  for (let j = Math.floor(v + north / fall); j <= v + south / fall; j++) for (let i = Math.floor(u + west / fall); i <= u + east / fall; i++) { const k = j * dw + i; dem[k] = reservoirGround((i + .5 - u) * fall, (j + .5 - v) * fall, dem[k]); }
}
if (year >= 1736) {
  // the ball court and the cascade of the Sereia garden, then the stair above it
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX;
  for (const [[west, north, east, south], level] of [[SEREIA_BOX, sereiaGround], [NOGUEIRA_BOX, nogueiraGround]]) for (let j = Math.floor(v + north / fall); j <= v + south / fall; j++) for (let i = Math.floor(u + west / fall); i <= u + east / fall; i++) { const k = j * dw + i; dem[k] = level((i + .5 - u) * fall, (j + .5 - v) * fall, dem[k], year); }
}
if (year >= 1701) {
  // the court and the stair of the Fonte do Castanheiro are cut into the slope
  const by = piecesBy(cityIn(city, year).streets.filter((way) => way.kind !== 'square'), (way) => way.width / 2), was = dem.slice();
  pressUnder(dem, { dw, px: PX, step: 1, box: CASTANHEIRO_BOX, at: (x, y) => [(originTile[0] + x / TILE - X0) * PX, (originTile[1] + y / TILE - Y0) * PX],
    floor: (x, y) => castanheiroFloor(x, y, atPixel(was, originTile[0] + x / TILE, originTile[1] + y / TILE)), street: (x, y) => by(x, y).some(([p, q, far]) => offLine(x, y, p, q) < far) });
}
{ // the line from Lisbon to Porto, Rua da Sofia by the laser of 2024, the pavement under the Fonte da Madalena, Largo da Portagem, the garden of the Manga, the stairs of 1950 and 1956, the lane of Sub-Ripas, Rua Castilho by the laser of 2024: each from its own year on
  const u = (originTile[0] - X0) * PX, v = (originTile[1] - Y0) * PX;
  for (const [from, [west, north, east, south], level] of [[1864, MAIN_LINE_BOX, mainLineGround], [SOFIA_FROM, SOFIA_BOX, sofiaGround], [1934, MADALENA_BOX, madalenaGround], [1934, PORTAGEM_BOX, portagemGround], [1934, HOTEL_BOX, hotelGround], [MANGA_FROM, MANGA_BOX, mangaGround], [1950, MONUMENTAL_BOX, monumentalGround], [1956, SE_NOVA_BOX, seNovaGround], [RIBAS_FROM, RIBAS_BOX, ribasGround], [2026, CASTILHO_BOX, castilhoGround], [2026, COELHO_BOX, coelhoGround]])
    if (year >= from) for (let j = Math.floor(v + north / fall); j <= v + south / fall; j++) for (let i = Math.floor(u + west / fall); i <= u + east / fall; i++) { const k = j * dw + i; dem[k] = level((i + .5 - u) * fall, (j + .5 - v) * fall, dem[k], year); }
}
// These measured surfaces, like the garden terraces, cut through the coarse
// terrain mesh. Keep surrounding streets fixed as far as the grid permits.
if (year === 2026) {
  const streets = cityIn(city, year).streets, freitas = streets.find(s => s.id === 'calcada-martim-de-freitas');
  const path = measuredCourse(freitas), pitch = buildings.find(m => m.kind === 'sereiaPitch');
  const by = piecesBy(streets.filter(s => s.kind !== 'square' && s !== freitas), s => s.width / 2);
  const press = (box, floor, grids) => pressUnder(dem, { dw, px: PX, box, floor, step: 1, ...grids && { grids },
    at: (x, y) => [(originTile[0] + x / TILE - X0) * PX, (originTile[1] + y / TILE - Y0) * PX],
    street: (x, y) => by(x, y).some(([p, q, far]) => offLine(x, y, p, q) < far) });
  // The lane under the deck of Forum Coimbra lies four to six metres below the hill beside it.
  press([-1545, -220, -1455, -140], forumLane);
  press([246, 110, 482, 278], (x, z) => path.nearest([x, z]).away <= 6.2 ? surveyedGrade(path.nearest([x, z]).s) : null);
  // The pavement by the Botanical Garden and the ground between the piers; the points of the relief themselves too, for pavements and crossings are laid on those.
  press([246, 110, 482, 300], (x, z) => {
    const { s } = path.nearest([x, z]), m = path.spot(s), u = (x - m.x) * m.nx + (z - m.z) * m.nz;
    if (s > 226 || Math.abs((x - m.x) * m.tx + (z - m.z) * m.tz) > 0.6) return null;
    const walk = gardenWalkLevel(s, u);
    return walk !== null ? walk - 0.13 : Math.abs(u) <= 6.2 ? surveyedGrade(s) : null;
  }, [0, 96, 128, 192]);
  // The cobbles of the square before the arches, and the pavements along its edges, lie at the survey's own heights.
  const arcos = streets.find((s) => s.id === 'arcos-do-jardim');
  press([438, 206, 540, 294], (x, z) => { const h = arcosLevel(x, z); return h !== null && [arcos.line, ...EDGES].some((ring) => inside2(x, z, ring)) ? h + 0.1 : null; }, [0, 96, 128, 192]);
  press([672, -188, 831, -53], (x, z) => inside2(x, z, pitch.outline) ? pitch.floor : null);
  // The four south wings of Engenharia Informática meet on a lower terrace
  // (DGT 68.1 m). The coarse hill used to come up through the whole link.
  const u = (originTile[0]-X0)*PX, v = (originTile[1]-Y0)*PX;
  for (let j=Math.floor(v+2480/fall); j<=v+2541/fall; j++) {
    for (let i=Math.floor(u+780/fall); i<=u+914/fall; i++) {
      const k = j*dw+i;
      dem[k] = informaticsGround((i+.5-u)*fall,(j+.5-v)*fall,dem[k]);
    }
  }
}
// The town stands on the finished grid of 1/16 m, the one that is written to disk and that town/bake.mjs reads. On the unrounded
// heights the floors came out 1 to 3 cm off from one build to the other, and what is written of a house by its floor was lost.
// (1185 joins two published snapshots: the floodplain threshold near Santa Justa moved between the two builds)
const rounded = dem.map(h => Math.round(h * 16) / 16), onTiles = (x, y) => atPixel(rounded, originTile[0] + x / TILE, originTile[1] + y / TILE);
const town = townOf(year === 1185 ? city : { ...city, monuments: buildings }, year, onTiles);
{
  const file = gzipSync(JSON.stringify(town), { level: 9 });
  mkdirSync(`${out}/${snapshot.id}`, { recursive: true });
  writeFileSync(`${out}/${snapshot.id}/town.json.gz`, file);
  console.log(`town of ${year}: ${town.houses.length} houses, ${town.streets.length} streets, ${town.walls.length} walls, ${town.monuments.length} buildings, ${(file.length / 1024).toFixed(0)} KB`);
}
// where nothing grows: a cell every 3 m, 1 under a house, a street, a wall or a building (2.2 m round it, from a cell's middle to its corner); and how far a place is from where people live, m
const CELL = 3, HALF = 3240, WIDE = 2 * HALF / CELL, taken = new Uint8Array(WIDE * WIDE), inTown = new Float32Array((2 * HALF / 12) ** 2).fill(FAR);
const mark = (outline, more) => {
  const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]), cell = (v) => Math.floor((v + HALF) / CELL);
  for (let j = Math.max(0, cell(Math.min(...ys) - more)); j <= Math.min(WIDE - 1, cell(Math.max(...ys) + more)); j++) for (let i = Math.max(0, cell(Math.min(...xs) - more)); i <= Math.min(WIDE - 1, cell(Math.max(...xs) + more)); i++) {
    const x = (i + 0.5) * CELL - HALF, y = (j + 0.5) * CELL - HALF;
    if (inside2(x, y, outline) || outline.some((p, k) => offLine(x, y, p, outline[(k + 1) % outline.length]) < more)) taken[j * WIDE + i] = 1;
  }
};
// Reserve the whole plot against procedural planting. Measured stems inside
// courtyards are checked against the actual inner walls below.
for (const h of town.houses) mark(h.outline ?? box(h), 2.2);
// (look.clear: the land is not cut for it, but nothing grows within so many metres)
for (const m of town.monuments) { const near = m.look?.clear ?? (m.look?.pad !== false ? 3 : /^garden|^sereia|yard/i.test(m.kind + m.id) ? 0 : 1); if (near) mark(planOf(m), near); }
// (look.way: so many metres straight out of a gate are the way up to it: nothing grows there, nor stands a tree of a row there; look.wide: how broad, if not as the gate)
const waysIn = town.monuments.filter((m) => m.look?.way).map((m) => { const a = m.turn * Math.PI / 180, l = m.look.way; return box({ at: [m.at[0] + Math.sin(a) * l, m.at[1] - Math.cos(a) * l], turn: m.turn, w: m.look.wide ?? m.size[0], d: l }); });
for (const way of waysIn) mark(way, 1);
const strip = (line, half) => line.slice(1).forEach((q, i) => { const p = line[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l * 0.1, ny = (q[0] - p[0]) / l * 0.1; mark([[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny]], half); });
for (const way of town.streets) if (way.kind === 'square') mark(way.line, 1); else strip(way.line, way.width / 2 + 2.2);
for (const w of town.walls) strip(w.line, w.thick / 2 + 3);
const quarters = cityIn(city, year).quarters.filter((q) => q.kind !== 'farms');
{
  const n = 2 * HALF / 12;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) * 12 - HALF, y = (j + 0.5) * 12 - HALF; if (quarters.some((q) => inside2(x, y, q.outline))) inTown[j * n + i] = 0; }
  // (today people live round every house, whether its quarter is drawn or not)
  if (mapped) for (const { at: [x, y] } of town.houses) for (let j = Math.floor((y + HALF - 20) / 12); j <= (y + HALF + 20) / 12; j++) for (let i = Math.floor((x + HALF - 20) / 12); i <= (x + HALF + 20) / 12; i++) if (i >= 0 && j >= 0 && i < n && j < n) inTown[j * n + i] = 0;
  spread(inTown, n, 12);
}
/** Whether a house, a street, a wall … is there. */
const isTaken = (x, y) => { const i = Math.floor((x + HALF) / CELL), j = Math.floor((y + HALF) / CELL); return i >= 0 && j >= 0 && i < WIDE && j < WIDE && taken[j * WIDE + i] === 1; };
/** Whether people live within `reach` m of a place. */
function lived(x, y, reach) { const n = 2 * HALF / 12, i = Math.floor((x + HALF) / 12), j = Math.floor((y + HALF) / 12); return i >= 0 && j >= 0 && i < n && j < n && inTown[j * n + i] <= reach; }
const demFolder = `${out}/${snapshot.id}/dem/${NEAR_ZOOM}`; let demBytes = 0;
rmSync(demFolder, { recursive: true, force: true });
await Promise.all([...wanted.values()].map(async ([x, y]) => {
  const rgb = Buffer.alloc(PX * PX * 3);
  for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) {
    // (in 1/16 m: finer is only noise to the packing)
    const h = Math.round((dem[((y - Y0) * PX + j) * dw + (x - X0) * PX + i] + 32768) * 16) / 16, k = (j * PX + i) * 3;
    rgb[k] = h >> 8; rgb[k + 1] = h & 255; rgb[k + 2] = (h % 1) * 256;
  }
  const png = await sharp(rgb, { raw: { width: PX, height: PX, channels: 3 } }).png({ compressionLevel: 9 }).toBuffer();
  mkdirSync(`${demFolder}/${x}`, { recursive: true });
  writeFileSync(`${demFolder}/${x}/${y}.png`, png);
  demBytes += png.length;
}));
console.log(`relief: ${wanted.size} tiles, ${(demBytes / 1024).toFixed(0)} KB; the river from ${levels[0]?.toFixed(1)} to ${levels.at(-1)?.toFixed(1)} m, usually ${levels[levels.length >> 1]?.toFixed(1)} m`);

const wood = new Float32Array(cols * rows), marsh = new Float32Array(cols * rows), sand = new Float32Array(cols * rows);
for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
  const u = X0 + (i - PAD) / S, v = Y0 + (j - PAD) / S, [x, y] = metres(u, v), m = j * cols + i, d = river[m], e = 45 / TILE;
  const h = atPixel(dem, u, v), slope = Math.hypot(atPixel(dem, u + e, v) - atPixel(dem, u - e, v), atPixel(dem, u, v + e) - atPixel(dem, u, v - e)) / 90, { plain } = old.valley(x, y);
  // willows and ash along the bank, open where the town will come down to the river
  const landing = 1 - smooth(260, 520, Math.hypot(x + 420, y - 60));
  const bank = Math.min(d - 7, 22 + 26 * noise(x, y, 130, 7) - d) / 40 + (noise(x, y, 90, 8) - 0.36) * 0.25 - landing;
  const home = lived(x, y, 25) ? 0.6 : 0;
  const green = greenAt(x, y);
  wood[m] = d < 3 ? -1 : green ? (green.kind === 'wood' ? 0.2 : -1) : home ? -1 : Math.max(mapped ? -1 : woodAt(x, y, h, slope, plain), d < 60 ? bank : -1);
  marsh[m] = d < 3 ? -1 : green ? (green.kind === 'marsh' ? 0.2 : -1) : marshAt(x, y, h, slope, plain) - landing - home;
  sand[m] = d > 26 ? -1 : (noise(x, y, 170, 9) - 0.56) - Math.max(0, d - 10) / 40;
}

/** the grids: samples a tile, how many past its edge, a row's length, and how fine an outline is drawn, in the tile's units */
const PLANTS = { side: S, pad: PAD, wide: cols, fine: 5 }, STREAM = { side: FS, pad: FPAD, wide: fcols, fine: 2.5 };
/** The outlines of where a grid is over 0, in the tile's own units (4096 a side), as polygons with their holes. */
function outlines(grid, tx, ty, { side: S, pad: PAD, wide: cols, fine } = PLANTS) {
  const n = S + 2 * PAD + 1, i0 = (tx - X0) * S, j0 = (ty - Y0) * S;
  // (a rim of nothing round the window, so every outline closes)
  const at = (i, j) => i < 0 || j < 0 || i >= n || j >= n ? -1 : grid[(j0 + j) * cols + i0 + i] || -1e-6;
  const next = new Map(), key = (i, j, side) => (j + 1) * 4096 * 2 + (i + 1) * 2 + side; // side 0: the edge going east, 1: south
  const place = new Map();
  const cross = (i, j, side) => {
    const k = key(i, j, side);
    if (!place.has(k)) {
      const a = at(i, j), b = side ? at(i, j + 1) : at(i + 1, j), t = Math.min(0.98, Math.max(0.02, a / (a - b)));
      place.set(k, [Math.round((i - PAD + (side ? 0 : t)) * 4096 / S), Math.round((j - PAD + (side ? t : 0)) * 4096 / S)]);
    }
    return k;
  };
  for (let j = -1; j < n; j++) for (let i = -1; i < n; i++) {
    const c = (at(i, j) > 0 ? 1 : 0) | (at(i + 1, j) > 0 ? 2 : 0) | (at(i + 1, j + 1) > 0 ? 4 : 0) | (at(i, j + 1) > 0 ? 8 : 0);
    if (!c || c === 15) continue;
    const top = () => cross(i, j, 0), right = () => cross(i + 1, j, 1), low = () => cross(i, j + 1, 0), left = () => cross(i, j, 1);
    // the land stays on the right of the way along
    const go = { 1: [[top, left]], 2: [[right, top]], 3: [[right, left]], 4: [[low, right]], 5: [[top, left], [low, right]], 6: [[low, top]], 7: [[low, left]],
      8: [[left, low]], 9: [[top, low]], 10: [[right, top], [left, low]], 11: [[right, low]], 12: [[left, right]], 13: [[top, right]], 14: [[left, top]] }[c];
    for (const [from, to] of go) next.set(from(), to());
  }
  const rings = [];
  while (next.size) {
    const start = next.keys().next().value, ring = [];
    for (let k = start; next.has(k);) { ring.push(place.get(k)); const to = next.get(k); next.delete(k); k = to; }
    const thin = simplify(ring, fine);
    if (thin.length > 2) rings.push(thin);
  }
  return withHoles(rings, 700);
}

/** Douglas and Peucker's thinning of a closed line. */
function simplify(ring, most) {
  if (ring.length < 5) return ring;
  let far = 0; ring.forEach((p, i) => { if (Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]) > Math.hypot(ring[far][0] - ring[0][0], ring[far][1] - ring[0][1])) far = i; });
  const keep = new Set([0, far]), closed = [...ring, ring[0]];
  const cut = (a, b) => {
    const [ax, ay] = closed[a], dx = closed[b][0] - ax, dy = closed[b][1] - ay, len = Math.hypot(dx, dy) || 1; let best = most, at = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((closed[i][0] - ax) * dy - (closed[i][1] - ay) * dx) / len; if (d > best) { best = d; at = i; } }
    if (at > 0) { keep.add(at); cut(a, at); cut(at, b); }
  };
  cut(0, far); cut(far, ring.length);
  return [...keep].sort((a, b) => a - b).map((i) => ring[i]);
}
/** Rings sorted into polygons: the outer ones wind the way the vector tiles have it. Specks under `least` m² go. */
function withHoles(rings, least) {
  const unit = (TILE / 4096) ** 2, sized = rings.map((ring) => ({ ring, area: areaOf(ring) })).filter((r) => Math.abs(r.area) * unit > least);
  const polygons = sized.filter((r) => r.area > 0).sort((a, b) => a.area - b.area).map((r) => ({ ...r, holes: [] }));
  const points = (ring) => ring.map(([x, y]) => ({ x, y }));
  for (const hole of sized.filter((r) => r.area < 0)) {
    const [x, y] = hole.ring[0];
    polygons.find((p) => p.area > -hole.area && inRings(x + 0.01, y + 0.01, [points(p.ring)]))?.holes.push(hole.ring);
  }
  return polygons.map((p) => [p.ring, ...p.holes]);
}
/** What of a convex shape lies in the tile and a little round it. */

function fieldsOf(tx, ty) {
  const [x0, y0] = metres(tx, ty), found = { earth: [], olives: [] };
  for (let j = Math.floor(y0 / FIELD) - 1; j <= (y0 + TILE) / FIELD + 1; j++) for (let i = Math.floor(x0 / FIELD) - 1; i <= (x0 + TILE) / FIELD + 1; i++) {
    const [x, y] = fieldMiddle(i, j), use = fieldUse(i, j, x, y);
    if (use === 'grass') continue;
    const u = originTile[0] + x / TILE, v = originTile[1] + y / TILE, c = Math.round(PAD + (u - X0) * S), r = Math.round(PAD + (v - Y0) * S), m = r * cols + c;
    if (c < 0 || r < 0 || c >= cols || r >= rows || marsh[m] > -0.05 || river[m] < 60) continue;
    let shape = [[-FIELD * 2, -FIELD * 2], [FIELD * 2, -FIELD * 2], [FIELD * 2, FIELD * 2], [-FIELD * 2, FIELD * 2]];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
      if (!a && !b) continue;
      const [ox, oy] = fieldMiddle(i + a, j + b), dx = ox - x, dy = oy - y, half = (dx * dx + dy * dy) / 2 - Math.hypot(dx, dy) * 2.2, cut = []; // (a balk between them)
      shape.forEach((p, n) => {
        const q = shape[(n + 1) % shape.length], s = half - p[0] * dx - p[1] * dy, t = half - q[0] * dx - q[1] * dy;
        if (s >= 0) cut.push(p);
        if (s * t < 0) cut.push([p[0] + (q[0] - p[0]) * s / (s - t), p[1] + (q[1] - p[1]) * s / (s - t)]);
      });
      shape = cut;
    }
    const piece = shape.length > 2 && clip(shape.map(([a, b]) => [(x + a - x0) / TILE * 4096, (y + b - y0) / TILE * 4096]));
    if (piece) found[use].push([piece]);
  }
  return found;
}



const folder = `${out}/${snapshot.id}/${NEAR_ZOOM}`; let written = 0; const share = { wood: 0, marsh: 0, earth: 0, olives: 0 };
rmSync(folder, { recursive: true, force: true });
const pairs = (part) => part.map((p) => [p.x, p.y]);
/** What is left of a line without the points that `keep` refuses. */
function apart(line, keep) {
  const parts = [[]];
  for (const p of line) if (keep(p)) parts.at(-1).push(p); else if (parts.at(-1).length) parts.push([]);
  return parts.filter((it) => it.length > 1);
}
/** The pieces of a way that a tile has, in its own units. */
function piecesIn(way, tx, ty) {
  const pieces = []; let piece = null;
  way.forEach(([x, y], i) => {
    const p = [Math.round((originTile[0] + x / TILE - tx) * 4096), Math.round((originTile[1] + y / TILE - ty) * 4096)], here = p.every((q) => q > -200 && q < 4296);
    if (here) { piece ??= []; if (!piece.length || i === way.length - 1 || Math.hypot(p[0] - piece.at(-1)[0], p[1] - piece.at(-1)[1]) > 14) piece.push(p); } else if (piece) { pieces.push(piece); piece = null; }
  });
  if (piece) pieces.push(piece);
  return pieces.filter((it) => it.length > 1);
}
// Today's streams, but the town's own brook is the book's, and a line that is cut here and there leaves scraps: those go. Where one begins, or breaks off, `heads` has the place.
const brooks = [...wanted.values()].flatMap(([tx, ty]) => waters.get(`${tx}/${ty}`).lines.flatMap((l) => l.lines.map(pairs).flatMap((line) => apart(line, ([a, b]) => { const [mx, my] = metres(tx + a / 4096, ty + b / 4096); return (!straight(mx, my) || l.cls === 'stream' && maiasBrook(mx, my)) && !(l.cls === 'stream' && old.onHill(mx, my)); }))
  .map((line) => { const m = line.map(([a, b]) => metres(tx + a / 4096, ty + b / 4096)); return { tile: `${tx}/${ty}`, cls: l.cls, line, m, of: null, long: m.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - m[i][0], q[1] - m[i][1]), 0), x0: Math.min(...m.map((q) => q[0])), x1: Math.max(...m.map((q) => q[0])), y0: Math.min(...m.map((q) => q[1])), y1: Math.max(...m.map((q) => q[1])) }; }))), heads = [];
{
  const touches = ([x, y], b, reach) => x > b.x0 - reach && x < b.x1 + reach && y > b.y0 - reach && y < b.y1 + reach && b.m.slice(1).some((q, i) => offLine(x, y, b.m[i], q) < reach), root = (b) => { while (b.of) b = b.of; return b; }, ends = (b) => [b.m[0], b.m.at(-1)], wet = ([x, y]) => atPixel(offShore, originTile[0] + x / TILE, originTile[1] + y / TILE) < 15;
  for (const a of brooks) for (const b of brooks) if (a !== b && ends(a).some((e) => touches(e, b, 14))) { const [p, q] = [root(a), root(b)]; if (p !== q) p.of = q; }
  const all = new Map(); for (const b of brooks) all.set(root(b), (all.get(root(b)) ?? 0) + b.long);
  for (const b of brooks) b.gone = b.cls === 'stream' && all.get(root(b)) < 160;
  for (const b of brooks) if (b.cls === 'stream' && !b.gone) for (const e of ends(b)) if (isSown(...e) && !wet(e) && !brooks.some((o) => o !== b && !o.gone && touches(e, o, 14))) heads.push(e);
  if (brook.length > 1) heads.push(brook[0]);
  console.log(`streams: ${brooks.length} pieces, ${brooks.filter((it) => it.gone).length} scraps left out, ${heads.length} springs`, heads.slice(0, 6).map((h) => h.map(Math.round).join()).join(' '));
}
for (const [x, y] of wanted.values()) {
  const fields = fieldsOf(x, y), woods = outlines(wood, x, y), marshes = outlines(marsh, x, y), sands = outlines(sand, x, y);
  const shapes = (list, props) => list.map((rings) => ({ props, rings }));
  if (near.some((t) => t.x === x && t.y === y)) for (const [k, list] of Object.entries({ wood: woods, marsh: marshes, ...fields })) for (const rings of list) share[k] += rings.reduce((s, r) => s + areaOf(r), 0) / 4096 ** 2 / near.length;
  const tile = encode({
    water: shapes(outlines(stream, x, y, STREAM), { class: 'river' }),
    waterway: [...['river', 'stream'].map((cls) => ({ props: { class: cls }, lines: brooks.filter((b) => b.tile === `${x}/${y}` && b.cls === cls && !b.gone).map((b) => b.line) })),
      { props: { class: 'stream' }, lines: brook.length ? piecesIn(brook, x, y) : [] }, ...arms.map(({ way }) => ({ props: { class: 'river' }, lines: piecesIn(way, x, y) }))].filter((f) => f.lines.length),
    landuse: shapes(fields.earth, { class: 'greenfield' }),
    // (the engine goes by the subclass when it plants its own trees and grass, and knows none called so: the plants here are the app's)
    landcover: [...shapes(marshes, { class: 'wetland', subclass: 'painted' }), ...shapes(sands, { class: 'sand', subclass: 'sand' }),
      ...shapes(fields.olives, { class: 'grass', subclass: 'painted' }), ...shapes(woods, { class: 'wood', subclass: 'painted' })],
  });
  mkdirSync(`${folder}/${x}`, { recursive: true });
  writeFileSync(`${folder}/${x}/${y}.pbf`, tile);
  written += tile.length;
}
console.log(`near: ${near.length} tiles and ${wanted.size - near.length} round them, ${(written / 1024).toFixed(0)} KB;`, Object.entries(share).map(([k, v]) => `${k} ${(v * 100).toFixed(0)}%`).join(', '));

// ---- the plants ------------------------------------------------------------------
// Every one of them has its place here, so that everybody sees the same wood. Trees stand in a jittered grid, a share of
// it by what the ground is; which kinds is known (lib/species.ts), how many of each about here is a guess after the charcoal.
const at = (grid, u, v) => { const x = (u - X0) * S + PAD, y = (v - Y0) * S + PAD, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, m = j * cols + i; return (grid[m] * (1 - a) + grid[m + 1] * a) * (1 - b) + (grid[m + cols] * (1 - a) + grid[m + cols + 1] * a) * b; };
/** Whose field a place is in, how far it is from the balk, and which way its rows run. */
function fieldAt(x, y) {
  const i0 = Math.floor(x / FIELD), j0 = Math.floor(y / FIELD); let one = Infinity, two = Infinity, whose = null;
  for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) {
    const [mx, my] = fieldMiddle(i, j), d = Math.hypot(x - mx, y - my);
    if (d < one) { two = one; one = d; whose = [i, j, mx, my]; } else if (d < two) two = d;
  }
  const [i, j, mx, my] = whose;
  return { use: fieldUse(i, j, mx, my), i, j, mx, my, rim: (two - one) / 2, way: hash(i, j, 14) * Math.PI };
}
/** (past the near tiles the land is drawn by the far one's coarse grid: a tree would hang over it or stick in it) */
const nearKeys = new Set(near.map((t) => `${t.x}/${t.y}`)), onNear = (u, v) => nearKeys.has(`${Math.floor(u)}/${Math.floor(v)}`);
const plants = [], PLANT_CELL = 160, kindOf = Object.fromEntries(SPECIES.map((s, i) => [s.id, i]));
// (Monument.paving: no reed or bush of a rule grows through a quay or a deck; the trees of the photographs are let through below)
const paving = town.monuments.flatMap((m) => m.paving === true ? [planOf(m)] : m.paving ?? []), onPaving = (x, y) => paving.some((r) => inside2(x, y, r));
function plant(id, x, y, size, k, turn, there = isTaken(x, y) || onPaving(x, y), lidar = false) {
  const u = originTile[0] + x / TILE, v = originTile[1] + y / TILE, shapes = SPECIES[kindOf[id]].shapes;
  if (there || !isSown(x, y) || !onNear(u, v)) return;
  plants.push({ x, y, h: courtPlantLevel(x, y, year) ?? antoYardLevel(x, y, year) ?? floorAt(x, y) ?? atPixel(dem, u, v), kind: kindOf[id], shape: Math.floor(hash(Math.round(x * 10), Math.round(y * 10), k + 1) * shapes), lidar, size: lidar ? size : size * (0.78 + 0.44 * hash(Math.round(x * 10), Math.round(y * 10), k + 2)),
    turn: turn ?? hash(Math.round(x * 10), Math.round(y * 10), k + 3), tone: hash(Math.round(x * 10), Math.round(y * 10), k + 4) });
}
const choose = (r, mix) => { let sum = 0; for (const [, n] of mix) sum += n; r *= sum; for (const [id, n] of mix) if ((r -= n) < 0) return id; return mix[0][0]; };
const WOODS = [['oak', 44], ['evergreenOak', 27], ['strawberryTree', 19], ['ash', 3], ['chestnut', 3], ['pine', 4]], DRY = [['evergreenOak', 46], ['strawberryTree', 26], ['oak', 18], ['pine', 10]];
const BANK = [['willow', 46], ['ash', 38], ['poplar', 16]], SCRUB = [['strawberryTree', 26], ['heath', 24], ['broom', 22], ['cistus', 14], ['phillyrea', 14]];
/** `out`: no farther out than so (awayAt) */
const SIDES = [0, 1].map((k) => [Math.min(...SOWN.map((o) => o[k] - o[2])), Math.max(...SOWN.map((o) => o[k] + o[2]))]);
const reachOf = (step, each, out = Infinity) => { const [[x0, x1], [y0, y1]] = SIDES; for (let j = Math.floor(y0 / step); j <= y1 / step; j++) for (let i = Math.floor(x0 / step); i <= x1 / step; i++) { const x = (i + 0.08 + hash(i, j, 41) * 0.84) * step, y = (j + 0.08 + hash(i, j, 42) * 0.84) * step; if (isSown(x, y) && (out === Infinity || awayAt(x, y) <= out)) each(x, y, hash(i, j, 43), hash(i, j, 44)); } };
/** Woods stand thinner where nobody ever comes near, and their trees are the broader for it: from there on the crowns close over the ground anyway. */
const THINNER = 0.6, BROADER = 0.3, far = (away) => smooth(1850, 2500, away);
const placeOf = (x, y) => { const u = originTile[0] + x / TILE, v = originTile[1] + y / TILE; return { u, v, shore: atPixel(offShore, u, v), wood: at(wood, u, v), marsh: at(marsh, u, v), away: awayAt(x, y) }; };
/** 0..1: which side the slope faces, the south and the west being the dry ones */
const dryAt = (u, v) => { const e = 40 / TILE, gx = atPixel(dem, u + e, v) - atPixel(dem, u - e, v), gy = atPixel(dem, u, v + e) - atPixel(dem, u, v - e); return smooth(-0.1, 0.25, (-gy * 0.8 - gx * 0.45) / 80); };
/** how steep the ground is, metres a metre */
const steepAt = (u, v) => { const e = 12 / TILE; return Math.hypot(atPixel(dem, u + e, v) - atPixel(dem, u - e, v), atPixel(dem, u, v + e) - atPixel(dem, u, v - e)) / 24; };
reachOf(8.6, (x, y, r, which) => {
  const p = placeOf(x, y);
  if (p.shore < 2.5 || greenAt(x, y)) return;
  if (p.wood > 0) {
    const bank = p.shore < 58 && p.away > 250;
    if (r > (bank ? 0.72 : 0.86) * (1 - THINNER * far(p.away)) || p.shore < 5 && r > 0.3) return;
    plant(bank ? choose(which, BANK) : choose(which, dryAt(p.u, p.v) > hash(Math.round(x), Math.round(y), 45) ? DRY : WOODS), x, y, 1 + BROADER * far(p.away), 50);
  } else if (p.shore > 12 && lived(x, y, 0)) {
    // the yards and gardens of the town; a slope too steep to build on is let go to trees nowadays
    if (r < (mapped ? 0.17 + 0.3 * smooth(0.2, 0.42, steepAt(p.u, p.v)) : 0.1)) plant(choose(which, year < 1500 ? [['olive', 5], ['cherry', 5], ['evergreenOak', 1], ['ash', 1]] : [['olive', 4], ['cherry', 5], ['orange', 4], ['ash', 1]]), x, y, 0.72, 53);
  } else if (p.shore > 22 && p.marsh < 0) {
    const f = fieldAt(x, y), hill = p.away < 430;
    // single old trees left in the fields and along their balks
    if (!hill && r < (f.rim < 5 ? 0.055 : 0.003) && f.use !== 'olives') plant(choose(which, [['oak', 50], ['evergreenOak', 34], ['cherry', 10], ['ash', 6]]), x, y, 1.08, 51);
    else if (hill && r < 0.012 && noise(x, y, 70, 23) > 0.5) plant(choose(which, [['evergreenOak', 5], ['olive', 3], ['strawberryTree', 4]]), x, y, 0.9, 52);
  }
});
/** undergrowth and reeds end so far out (awayAt), 250 m past the edge of the town: from there a bush is a few pixels */
const UNDER = ROUND + 250;
// the shrubs: under the trees, thickest at a wood's edge, and in tangles on the open slopes
reachOf(4.3, (x, y, r, which) => {
  const p = placeOf(x, y);
  const green = greenAt(x, y);
  if (p.shore < 9 || (green ? green.kind !== 'wood' && green.kind !== 'scrub' : lived(x, y, 0))) return;
  const thin = 1 - 0.32 * smooth(1200, ROUND, p.away) - 0.6 * smooth(ROUND, UNDER, p.away), edge = 1 - smooth(0.0, 0.075, Math.abs(p.wood)), tangle = smooth(0.6, 0.74, noise(x, y, 46, 24)) * smooth(0.45, 0.6, noise(x, y, 230, 25)), f = p.wood > 0 || p.marsh > 0 ? null : fieldAt(x, y);
  if (f && (f.use === 'earth' || f.use === 'olives') && f.rim > 3) return;
  const share = green ? (green.kind === 'scrub' ? 0.2 : 0.15) : p.wood > 0 ? 0.13 + edge * 0.34 : p.marsh > 0 ? 0 : edge * 0.36 + tangle * (p.away < 430 ? 0.3 : 0.42) + (f.rim < 2.6 && p.away > 430 ? 0.3 : 0);
  if (r > share * thin) return;
  const local = noise(x, y, 38, 26); // the same kind keeps together
  plant(local > 0.66 ? choose(which, [['broom', 5], ['cistus', 1]]) : local < 0.34 ? choose(which, [['heath', 5], ['cistus', 2]]) : choose(which, SCRUB), x, y, 0.95, 60);
}, UNDER);
// reeds: in the marsh, and in beds along the water's edge
reachOf(2.1, (x, y, r) => {
  const p = placeOf(x, y);
  if (p.shore < -1.2 || greenAt(x, y)?.kind === 'marsh') return;
  // (a bed ends where it ends: no single ones out in the meadow. Far off there are fewer beds, not thinner ones)
  const far = 0.16 * smooth(1000, 2300, p.away), bed = p.shore < 6.5 ? smooth(0.55, 0.58, noise(x, y, 62, 27) - far) * (p.away < 520 && x < -200 ? 0.45 : 1) : 0, wet = p.marsh > 0.02 ? smooth(0.5, 0.52, noise(x, y, 44, 28) - far) * 0.8 : 0;
  if (r < Math.max(bed * 0.72, wet)) plant('reed', x, y, 0.95, 70);
}, UNDER);
// a stream comes out of a thicket: sallows and ash over its spring, reeds in the wet
for (const [hx, hy] of heads) if (!lived(hx, hy, 0)) for (let i = 0; i < 26; i++) {
  const a = i * 2.39996 + hash(Math.round(hx), Math.round(hy), 61) * 6.283, d = i < 14 ? 0.8 + 3.2 * Math.sqrt((i + 0.5) / 14) : 3 + 7 * Math.sqrt((i - 13.5) / 12), x = hx + Math.cos(a) * d, y = hy + Math.sin(a) * d;
  plant(i < 14 ? 'reed' : ['willow', 'strawberryTree', 'ash', 'phillyrea'][i % 4], x, y, i < 14 ? 0.9 : i % 4 === 3 ? 1 : 0.55, 76);
}
// olives, eight metres apart, in rows
const groves = new Set();
reachOf(40, (x, y) => { const f = fieldAt(x, y); if (f.use === 'olives') groves.add(`${f.i}/${f.j}`); });
for (const id of groves) {
  const [i, j] = id.split('/').map(Number), [mx, my] = fieldMiddle(i, j), way = hash(i, j, 14) * Math.PI, c = Math.cos(way), q = Math.sin(way);
  for (let b = -16; b <= 16; b++) for (let a = -16; a <= 16; a++) {
    const px = a * 8 + (hash(a + i * 64, b + j * 64, 46) - 0.5) * 1.3, py = b * 8 + (hash(a + i * 64, b + j * 64, 47) - 0.5) * 1.3, x = mx + px * c - py * q, y = my + px * q + py * c, f = fieldAt(x, y);
    if (f.i !== i || f.j !== j || f.rim < 4 || hash(a + i * 64, b + j * 64, 48) > 0.93) continue;
    const p = placeOf(x, y);
    if (p.shore > 25 && p.wood < 0 && p.marsh < 0 && !greenAt(x, y)) plant('olive', x, y, 1, 80);
  }
}
// what was planted: anywhere but in a house, a street, a wall or the river; what stands in a row may stand on a pavement, by the kerb
{
  // (a square in the midst of a great building, as the university's court, is open)
  const squares = town.streets.filter((way) => way.kind === 'square'), solid = [
    ...town.houses.map((h) => [h.outline ?? box(h), false, 1.2, h.courts?.rings]),
    ...waysIn.map((r) => [r, false, 1.2]),
    ...town.monuments.filter((m) => !m.look?.open).map((m) => [planOf(m), true, Math.max(1.2, m.look?.clear ?? 0), monumentCourts(m)])
  ].map(([r, great, off, courts]) => ({ r, great, off, courts, x0: Math.min(...r.map((p) => p[0])) - off, x1: Math.max(...r.map((p) => p[0])) + off, y0: Math.min(...r.map((p) => p[1])) - off, y1: Math.max(...r.map((p) => p[1])) + off }));
  const near = (line, x, y) => { let d = Infinity; for (let i = 1; i < line.length; i++) d = Math.min(d, offLine(x, y, line[i - 1], line[i])); return d; };
  const paved = (way) => roadRadius(way, year, true);
  // (an aqueduct is a row of piers, broader than its wall, with ledges: no stem within 3 m of its middle)
  const roads = piecesBy(town.streets.filter((way) => way.kind !== 'square'), paved), barriers = piecesBy(town.walls, (w) => Math.max(w.thick / 2 + 0.5, w.kind === 'aqueduct' ? 3 : 0)), blocks = bySquares(solid, (o) => [o.x0, o.y0, o.x1, o.y1]), isBy = ([p, q, far], x, y) => offLine(x, y, p, q) < far;
  const inWay = (x, y) => roads(x, y).some((o) => isBy(o, x, y)) || barriers(x, y).some((o) => isBy(o, x, y))
    || blocks(x, y).some(({ r, great, off, courts, x0, x1, y0, y1 }) => x > x0 && x < x1 && y > y0 && y < y1
      && (inside2(x, y, r) || near([...r, r[0]], x, y) < off)
      && !courts?.some(c => inside2(x, y, c) && near([...c, c[0]], x, y) >= off)
      && !(great && squares.some((way) => inside2(x, y, way.line))));
  // today's trees are those of the air photographs, one by one; what a rule had put in their reach goes
  // (the wing has its own list, by the squares that were photographed: data-in/crowns-wing.py)
  const crownsOf = (name) => JSON.parse(gunzipSync(readFileSync(new URL(`../data/${name}.json.gz`, import.meta.url)))), high = Object.fromEntries(SPECIES.map((s) => [s.id, s.height]));
  let photo = null;
  if (year >= PHOTO_FROM) {
    const heights = canopyHeights(year);
    const near = crownsOf('crowns'), wing = crownsOf('crowns-wing'), all = photographed({ reach: near.reach, heights, at: near.at.concat(wing.at) }, greens, town.streets, year, GREENS);
    const courts = photographed({ reach: near.reach, heights, at: courtCrowns(town) }, greens, [], year, GREENS);
    // As with an avenue tree, use exact clearances instead of the coarse grid.
    for (const tree of courts.trees) all.trees.push({ ...tree, row: true });
    photo = { trees: all.trees, rules: (id, size, x, y) => all.rules(id, size, x, y) && !(high[id] * size >= 3 && wing.squares.some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d) && !wing.masked.some((ring) => inside2(x, y, ring))) };
  }
  if (photo) { const kept = plants.filter((p) => photo.rules(SPECIES[p.kind].id, p.size, p.x, p.y)); console.log(`photographed: ${plants.length - kept.length} trees by rule give way`); plants.length = 0; for (const p of kept) plants.push(p); }
  const before = plants.length; let no = 0;
  for (const p of sown(greens, town.streets, year, GREENS).filter((p) => !photo || p.green.onSquare || photo.rules(p.id, p.size, p.x, p.y)).concat(photo?.trees ?? [], treesIn(town))) if (isSown(p.x, p.y) && onNear(originTile[0] + p.x / TILE, originTile[1] + p.y / TILE)) { if (atPixel(offShore, originTile[0] + p.x / TILE, originTile[1] + p.y / TILE) < 2.5 || (p.row ? inWay(p.x, p.y) : isTaken(p.x, p.y))) no++; else { const off = p.green && /^(wood|scrub)$/.test(p.green.kind) ? far(awayAt(p.x, p.y)) : 0; if (hash(Math.round(p.x * 10), Math.round(p.y * 10), 96) >= THINNER * off) plant(p.id, p.x, p.y, p.size * (1 + BROADER * off), 90, p.turn, false, p.lidar); } }
  console.log(`planted: ${plants.length - before} of ${greens.length} entries, ${no} had no room`);
  // (what a rule or a photograph has put by the edge of a way was asked by squares of a metre: none stands on the roadway itself)
  const clear = plants.filter((p) => !roads(p.x, p.y).some(([a, b, far]) => offLine(p.x, p.y, a, b) < far - 0.3)); console.log(`on a roadway by a hand's breadth: ${plants.length - clear.length} go`); plants.length = 0; for (const p of clear) plants.push(p);
}
// by squares, and in them by kind and shape: the eye's side draws them in runs (lib/plantData.ts). The square is that of the place as it is written, to a seventh of a metre (sixteen bits
// reach 4.6 km so; the head of the file says how many parts a metre has): one that is rounded over the edge would cut two squares in pieces
const PER = 7, part = (v) => Math.round(v * PER) / PER, square = (p) => (Math.floor((part(p.y) + 4096) / PLANT_CELL) * 64 + Math.floor((part(p.x) + 4096) / PLANT_CELL)) * 256 + p.kind * 8 + p.shape;
if (year === 2026) console.log('trees fitted to LiDAR:', plants.filter(p => p.lidar).length);
// Check the decoded positions once, compacting in place without reordering runs.
const obstacle = plantClearance(town, year);
let keptCount = 0;
for (const plant of plants) {
  if (!obstacle(fileCoordinate(plant.x, PER), fileCoordinate(plant.y, PER), SPECIES[plant.kind].height)) plants[keptCount++] = plant;
}
console.log('stems in walls, buildings or roads:', plants.length - keptCount);
plants.length = keptCount;
plants.sort((a, b) => square(a) - square(b));
{
  const n = plants.length, planes = [new Uint32Array([PER << 24 | n]), Int16Array.from(plants, (p) => Math.round(p.x * PER)), Int16Array.from(plants, (p) => Math.round(p.y * PER)), Uint16Array.from(plants, (p) => Math.round((p.h + 50) * 50)),
    Uint8Array.from(plants, (p) => p.kind * 8 + p.shape), Uint8Array.from(plants, (p) => Math.round(Math.min(2, p.size) * 127)), Uint8Array.from(plants, (p) => p.turn * 255), Uint8Array.from(plants, (p) => p.tone * 255)];
  const file = gzipSync(Buffer.concat(planes.map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength))), { level: 9 });
  writeFileSync(`${out}/${snapshot.id}/plants.bin.gz`, file);
  console.log(`plants: ${n}, ${(file.length / 1024).toFixed(0)} KB;`, SPECIES.map((s, i) => `${s.id} ${plants.filter((p) => p.kind === i).length}`).join(', '));
}

if (process.argv.includes('--near')) process.exit(); // (the far land takes longest and changes least)

// ---- the far land ----------------------------------------------------------------
// Rivers and the sea, out there, from the maps of a smaller scale: one bitmap a tile, a sample every 1/256.
async function farWater(z, u0, v0, u1, v1) {
  const k = 2 ** (z - NEAR_ZOOM), maps = new Map(), jobs = [];
  for (let y = Math.floor(v0 * k); y <= v1 * k; y++) for (let x = Math.floor(u0 * k); x <= u1 * k; x++) jobs.push(vector(z, x, y).then((vt) => {
    const map = new Uint8Array(65536);
    for (const f of each(vt?.layers.water)) {
      if (f.type !== 3 || /swimming_pool|dock/.test(f.properties.class)) continue;
      const cell = f.extent / 256, edges = f.loadGeometry();
      // a row at a time: between its crossings, two by two
      const ys = edges.flat().map((p) => p.y / cell);
      for (let j = Math.max(0, Math.floor(Math.min(...ys))); j <= Math.min(255, Math.max(...ys)); j++) {
        const at = (j + 0.5) * cell, hits = [];
        for (const r of edges) for (let i = 1; i < r.length; i++) if ((r[i].y > at) !== (r[i - 1].y > at)) hits.push((r[i - 1].x + (r[i].x - r[i - 1].x) * (at - r[i - 1].y) / (r[i].y - r[i - 1].y)) / cell);
        hits.sort((a, b) => a - b);
        for (let i = 0; i + 1 < hits.length; i += 2) for (let c = Math.max(0, Math.round(hits[i])); c < Math.min(256, Math.max(Math.round(hits[i]) + 1, Math.round(hits[i + 1]))); c++) map[j * 256 + c] = 1;
      }
    }
    maps.set(`${x}/${y}`, map);
  }));
  await Promise.all(jobs);
  return (u, v, w) => {
    const n = Math.max(1, Math.min(6, Math.round(w * k * 256))); let sum = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = Math.floor((u + ((i + 0.5) / n - 0.5) * w) * k * 256), y = Math.floor((v + ((j + 0.5) / n - 0.5) * w) * k * 256);
      sum += maps.get(`${x >> 8}/${y >> 8}`)?.[(y & 255) * 256 + (x & 255)] ?? 0;
    }
    return sum / (n * n);
  };
}
/** Whether a point lies on the edge between the near tiles and what is not near. */
const rimmed = (u, v) => { let on = 0; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (onNear(u + a * 1e-6, v + b * 1e-6)) on++; return on > 0 && on < 4; };
const planes = [];
for (const [r, ring] of RINGS.entries()) {
  const side = ringSide(ring), u0 = HOME.x - ring.half, v0 = HOME.y - ring.half, u1 = HOME.x + ring.half + 1, v1 = HOME.y + ring.half + 1, w = 1 / ring.cells;
  const ground = relief([12, 11, 10][r]), [wet] = await Promise.all([farWater([12, 10, 8][r], u0, v0, u1, v1), ground.ready(u0 - w, v0 - w, u1 + w, v1 + w)]);
  const inner = RINGS[r - 1], height = new Int16Array(side * side), kinds = new Uint8Array(3 * side * side);
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) {
    const u = u0 + i * w, v = v0 + j * w, m = j * side + i;
    // under the finer ring (but for its rim, and a point on either side) nothing is kept
    if (inner && Math.max(Math.abs(u - HOME.x - 0.5), Math.abs(v - HOME.y - 0.5)) < inner.half + 0.5 - 1.01 * w) continue;
    const [x, y] = metres(u, v), e = 60 / TILE, at = old.valley(x, y), sea = year < 1400 && old.tide(x, y) > 0 && ground.at(u, v) < 14, h = sea ? 0 : old.unfilled(x, y, ground.over(u, v, w), at);
    const slope = Math.hypot(ground.at(u + e, v) - ground.at(u - e, v), ground.at(u, v + e) - ground.at(u, v - e)) / 120;
    // (the straight bed of our time gives way to the arms)
    let water = sea ? 1 : straight(x, y) && at.away < 5000 ? 0 : wet(u, v, w), trees = 0;
    if (!sea && straight(x, y)) for (const { width, way } of arms) for (let k = 0; k < way.length; k += 4) { const d = Math.hypot(way[k][0] - x, way[k][1] - y); if (d < w * TILE) water = Math.max(water, Math.min(1, Math.max(0, (wideAt(width, x, y) / 2 - d) / (w * TILE) + 0.5))); }
    for (let a = 0; a < 9; a++) trees += woodAt(x + (a % 3 - 1) * w * TILE / 3, y + (Math.floor(a / 3) - 1) * w * TILE / 3, h, slope, at.plain) > 0 ? 1 / 9 : 0;
    // (the woods stand as high as they grow; along the near tiles' rim it lies as high as they do: over the steep hills in the east the two were up to 16 m apart)
    height[m] = Math.round((r === 0 && rimmed(u, v) ? atPixel(dem, u, v) : h + (1 - water) * trees * 7) / FAR_STEP);
    kinds.set([trees * 255, (1 - trees) * 0.3 * (1 - Math.max(0, marshAt(x, y, h, slope, at.plain)) * 3) * 255, water * 255].map((q) => Math.max(0, Math.min(255, Math.round(q)))), 3 * m);
  }
  // heights as the change from the point before, low and high halves apart: a third of the size once packed
  const low = new Uint8Array(side * side), top = new Uint8Array(side * side); let last = 0;
  height.forEach((h, i) => { const d = (h - last) & 0xffff; last = h; low[i] = d & 255; top[i] = d >> 8; });
  planes.push(low, top, ...[0, 1, 2].map((p) => kinds.filter((_, i) => i % 3 === p)));
  console.log(`far ring ${r}: ${side}² points ${(w * TILE).toFixed(0)} m apart, to ${((ring.half + 0.5) * TILE / 1000).toFixed(0)} km, heights to ${Math.max(...height.filter((_, i) => i % 7 === 0)) * FAR_STEP | 0} m`);
}
if (planes.length !== RINGS.length * FAR_PLANES) throw new Error('the reader expects other planes');
mkdirSync(`${out}/${snapshot.id}`, { recursive: true });
const packed = gzipSync(Buffer.concat(planes), { level: 9 });
writeFileSync(`${out}/${snapshot.id}/far.bin.gz`, packed);
console.log(`far: ${(packed.length / 1024).toFixed(0)} KB`);
