// Everything about the houses of 2026 that can be known without looking, worked out once for all of them.
//   npm run houses                what changed since the last time, into output/houses/
//   npm run houses -- --all       every house anew
//   TOWN=folder/town.json.gz      another build of the town (then --to=folder as well)
// It points at houses worth a look. It never proves one right, and it changes no model.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { freemem } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../lib/town/houses.ts';
import { checkOpeningJoins } from '../../sites/coimbra-timeline/review/check-opening-joins.mjs';
import { jobsFor } from '../heavy.mjs';
import { houseSources } from './houseSources.mjs';
import { AUDIT, fileStamp, hashOf, LASER, methodStamp, newerThanTown, ORTHO, OUT, TOWN, townWarning, wholeStamp } from './houseStamp.mjs';
import { inside } from './outlines.mjs';
import { toLngLat } from '../../lib/town/coordinates.ts';
import { namedStreets, streetOf } from './nearStreet.mjs';
import { fillOrtho } from './orthoCache.mjs';
import { outlineSeed } from './plots.mjs';
import { ridgeTurn, roofShape } from './roofShape.mjs';
import { todayOutlines } from './seen.mjs';

const WIDE = 5200, DEEP = 6200, WEST = 2200, NORTH = 3000;
const round = (v, n = 2) => Number.isFinite(v) ? +v.toFixed(n) : null;
const part = (list, t) => { const a = [...list].sort((x, y) => x - y); return a[t === 0.5 ? a.length >> 1 : Math.floor(t * (a.length - 1))]; };
const bounds = ring => [0, 1].flatMap(k => { const v = ring.map(p => p[k]); return [Math.min(...v), Math.max(...v)]; });
const readTown = () => JSON.parse(gunzipSync(readFileSync(TOWN)));

let laser;
const heights = () => laser ??= existsSync(LASER) ? readFileSync(LASER) : null;
const tiles = new Map();
/** Colour of the half metre at a place, summer of 2025; the picture lies 0.02 m east and 0.21 m north of the walls. */
function colour(x, z) {
  const u = Math.floor((x + 0.02 + 1850) * 2), v = Math.floor((z - 0.21 + 1850) * 2), i = Math.floor(u / 1850), j = Math.floor(v / 1850);
  const key = `${i}${j}`;
  if (!tiles.has(key)) tiles.set(key, existsSync(ORTHO + key + '.rgb') ? readFileSync(ORTHO + key + '.rgb') : null);
  const data = tiles.get(key), at = ((v - j * 1850) * 1850 + u - i * 1850) * 3;
  return data && [data[at], data[at + 1], data[at + 2]];
}

/** Metre cells inside the walls, 0.8 m from them, with both heights: as in review/check-roof-lidar.mjs. */
export function roofCells(h, kit) {
  const r = h.outline;
  if (!r) return [];
  const [x0, x1, z0, z1] = bounds(r), cells = [], grid = new Map();
  const clear = (x, z) => r.every(([a, b], i) => { const [u, v] = r[(i + 1) % r.length], dx = u - a, dz = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a - t * dx, z - b - t * dz) >= 0.8; });
  for (let i = Math.floor(x0); i + 0.5 < x1; i++) for (let j = Math.floor(z0); j + 0.5 < z1; j++) {
    const x = i + 0.5, z = j + 0.5;
    if (!inside(r, x, z) || !clear(x, z) || h.courts?.rings.some(c => inside(c, x, z))) continue;
    const I = i + WEST, J = j + NORTH, there = heights() && I >= 0 && J >= 0 && I < WIDE && J < DEEP;
    const c = { i, j, x, z, y: there ? heights().readUInt16LE(2 * (J * WIDE + I)) * 0.01 : 0, m: -Infinity, key: '' };
    cells.push(c); grid.set(i * 65536 + j, c);
  }
  for (const [name, a] of kit.parts) for (let k = 0; k < a.length; k += 18) {
    const x = a[k], y = a[k + 1], z = a[k + 2], u = a[k + 6], v = a[k + 7], w = a[k + 8], p = a[k + 12], s = a[k + 13], t = a[k + 14];
    const det = (u - x) * (t - z) - (w - z) * (p - x);
    if (Math.abs(det) < 1e-8) continue;
    const i1 = Math.floor(Math.max(x, u, p)), j1 = Math.floor(Math.max(z, w, t));
    for (let i = Math.floor(Math.min(x, u, p)) - 1; i <= i1; i++) for (let j = Math.floor(Math.min(z, w, t)) - 1; j <= j1; j++) {
      const c = grid.get(i * 65536 + j);
      if (!c) continue;
      const b = ((c.x - x) * (t - z) - (c.z - z) * (p - x)) / det, d = ((u - x) * (c.z - z) - (w - z) * (c.x - x)) / det;
      if (b < -1e-7 || d < -1e-7 || b + d > 1.0000001) continue;
      const m = y + b * (v - y) + d * (s - y);
      if (m > c.m) { c.m = m; c.key = name; }
    }
  }
  return cells;
}

const RED = /^(tile|tileOld|tilePale)/;
/** The roof against the survey of 2024 and the photograph of 2025. */
export function roofOf(h) {
  const kit = new MeshKit();
  buildHouse(kit, h, 2026, 0);
  const cells = roofCells(h, kit), pair = cells.filter(c => c.y > 0 && c.m > 0);
  const model = roofShape(cells, c => c.m > 0 ? c.m : NaN), out = { cells: cells.length, seen: pair.length, model };
  // Red tiles or not: the share of cells redder than grey, shade left out
  let shot = 0, lit = 0, red = 0, green = 0; const sum = [0, 0, 0];
  for (const c of cells) { const p = colour(c.x, c.z); if (p) shot++; if (!p || p[0] + p[1] + p[2] < 260) continue; lit++; for (const k of [0, 1, 2]) sum[k] += p[k]; if (p[0] > p[2] * 1.06 && p[0] > p[1] * 1.05) red++; else if (p[1] > p[0] * 1.04 && p[1] > p[2] * 1.04) green++; }
  // Under trees or in deep shade the picture says nothing of the roof
  if (lit >= 15 && lit > cells.length * 0.6 && green < lit * 0.4) out.photo = { rgb: sum.map(v => Math.round(v / lit)), red: round(red / lit), modelRed: round(cells.filter(c => RED.test(c.key)).length / cells.length) };
  else out.noPhoto = cells.length < 15 ? 'small' : shot < cells.length * 0.6 ? 'outside' : 'shade';
  if (pair.length < 10) return out;
  const diff = pair.map(c => c.y - c.m), size = diff.map(Math.abs), of = (k, t) => round(part(pair.map(c => c[k]), t));
  return { ...out, laser: roofShape(cells, c => c.y > 0 ? c.y : NaN), delta: round(part(diff, 0.5)), mae: round(part(size, 0.5)), p90: round(part(size, 0.9)),
    laserLow: of('y', 0.1), laserHigh: of('y', 0.95), modelLow: of('m', 0.1), modelHigh: of('m', 0.95) };
}

const ORDINARY = new Set(['house', 'shop', 'palace']);
/** What to look at first: [code, weight, in words]. Every one asks for a decision about the model. */
export function flagsOf(h, roof, openings) {
  const flags = [], say = (code, weight, text) => flags.push({ code, weight, text }), { laser, model, photo } = roof;
  const profile = h.front?.profile, sure = roof.seen >= 24 && roof.seen >= roof.cells * 0.7;
  if (sure && roof.mae > 0.6) say('height', Math.min(9, roof.mae), `крыша расходится с LiDAR на ${roof.mae} м (LiDAR минус модель ${roof.delta} м)`);
  if (sure && h.front && !profile && !h.lidar && Math.abs(roof.delta) > 1) say('229', 0, 'возможна причина из тикета 229: фасад задан, отметок крыши нет');
  if (sure && profile && !profile.fullDepth && !profile.parts && roof.p90 > 3) say('230', 0, 'возможна причина из тикета 230: у профиля нет fullDepth');
  if (sure && laser && model && laser.sure > 0.45 && laser.form !== 'mixed' && model.form !== 'mixed') {
    if (laser.form !== model.form && (laser.form === 'flat') !== (model.form === 'flat')) say('form', 3, `форма крыши: LiDAR ${laser.form}, модель ${model.form}`);
    else if (laser.form !== model.form) say('form', 1, `форма крыши: LiDAR ${laser.form}, модель ${model.form}`);
    else if (laser.form === 'gable' && ridgeTurn(laser.ridge, model.ridge) > 30) say('ridge', 3, `конёк: LiDAR ${laser.ridge}°, модель ${model.ridge}°`);
    if (laser.form !== 'flat' && laser.form === model.form && Math.abs(laser.slope - model.slope) > 12) say('slope', 1, `уклон: LiDAR ${laser.slope}°, модель ${model.slope}°`);
  }
  if (sure && laser?.levels && model && !model.levels) say('levels', 1.5, 'LiDAR видит разные уровни крыши, в модели один');
  if (photo && roof.cells >= 24 && Math.abs(photo.red - photo.modelRed) > 0.7) say('cover', 2, photo.red > photo.modelRed ? 'на ортофото черепица, в модели другое покрытие' : 'на ортофото не черепица, в модели черепица');
  if (sure && ORDINARY.has(h.kind)) { const storey = (roof.laserLow - h.floor) / h.floors; if (storey < 2.3 || storey > 5) say('storeys', 2.5, `на этаж выходит ${storey.toFixed(1)} м при ${h.floors} эт.`); }
  if (openings?.candidates?.length) say('openings', Math.min(4, 1 + openings.candidates.length / 2), `соседний дом может перекрывать проёмы: ${openings.candidates.length}`);
  return flags;
}

/** What the model takes by rule and not from a source. */
function guesses(h) {
  const f = h.front;
  if (!f) return ['весь фасад по правилу эпохи', ...(h.lidar ? [] : ['высота по числу этажей'])];
  return [!f.wall && 'цвет стен', !f.roof && !h.lidar && 'форма крыши', !f.profile && !h.lidar && 'высота карниза и конька', !f.sides && 'боковые и задние стены', !f.ground && 'первый этаж'].filter(Boolean);
}

const near = (a, b, by = 2) => a[0] - by <= b[1] && a[1] + by >= b[0] && a[2] - by <= b[3] && a[3] + by >= b[2];

/** The houses with their numbers, neighbours and stamps: a stamp changes with the house, a neighbour, the code or the survey. */
export function readHouses() {
  const town = readTown(), lots = todayOutlines(), by = new Map(lots.map((o, no) => [outlineSeed(o.m), no])), segs = namedStreets();
  const audit = new Map((existsSync(AUDIT) ? JSON.parse(readFileSync(AUDIT, 'utf8')).houses : []).map(a => [a.no, a]));
  const code = methodStamp();
  const grid = new Map(), cell = 40, rows = town.houses.filter(h => h.outline && by.has(h.seed)).map(h => ({ h, no: by.get(h.seed), box: bounds(h.outline), text: JSON.stringify(h) }));
  const spots = b => { const out = []; for (let i = Math.floor((b[0] - 2) / cell); i <= Math.floor((b[1] + 2) / cell); i++) for (let j = Math.floor((b[2] - 2) / cell); j <= Math.floor((b[3] + 2) / cell); j++) out.push(i + ',' + j); return out; };
  for (const r of rows) for (const s of spots(r.box)) grid.set(s, [...(grid.get(s) ?? []), r]);
  for (const r of rows) {
    r.beside = [...new Set(spots(r.box).flatMap(s => grid.get(s)))].filter(o => o !== r && near(r.box, o.box)).sort((a, b) => a.no - b.no);
    r.audit = audit.get(r.no);
    // How the floors are known: seen from the street, given by the map, or a guess of the rules
    r.floorsBy = lots[r.no].seen ? 'street' : lots[r.no].sure ? 'map' : 'guess';
    // Off the street lists: the nearest street with a name, and how far its edge is
    if (!r.audit) r.near = streetOf(r.h.at, segs);
    r.stamp = hashOf(code, r.text, ...r.beside.map(o => o.text));
  }
  return rows;
}

/** Houses of the street lists with no house in the build: most stand where a monument is built by its own code, the rest are gaps. */
export function absentHouses() {
  const town = readTown(), there = new Set(town.houses.map(h => h.seed)), lots = todayOutlines();
  const stands = town.monuments.filter(m => m.at && (m.from ?? 0) <= 2026 && (m.to ?? 9999) > 2026);
  const audit = existsSync(AUDIT) ? JSON.parse(readFileSync(AUDIT, 'utf8')).houses : [];
  return audit.filter(a => lots[a.no] && !there.has(outlineSeed(lots[a.no].m))).map(a => {
    const [x, z] = lots[a.no].m, near = stands.map(m => [Math.hypot(m.at[0] - x, m.at[1] - z), m.id]).sort((p, q) => p[0] - q[0])[0];
    return { no: a.no, id: 'house-' + outlineSeed(lots[a.no].m), street: a.street, status: a.status, monument: near?.[1] ?? '', metres: near ? Math.round(near[0]) : null };
  });
}

/** The slow part, for some of the houses. */
export function measure(rows) {
  const out = new Map(rows.map(r => [r.no, { roof: roofOf(r.h) }]));
  const all = [...rows].sort((a, b) => Math.floor(a.h.at[0] / 60) - Math.floor(b.h.at[0] / 60) || a.h.at[1] - b.h.at[1]);
  for (let i = 0; i < all.length; i += 40) {
    const some = all.slice(i, i + 40), houses = [...new Set(some.flatMap(r => [r, ...r.beside]))].map(r => r.h);
    for (const [k, { seed, ...found }] of checkOpeningJoins(houses, some.map(r => r.h.seed)).entries()) out.get(some[k].no).openings = found;
  }
  return out;
}

/** What the sources give of this house, before anyone has looked at it: where a thing is missing, why. */
function known(r, roof) {
  return { street: r.audit ? 'list' : 'nearest', floors: r.floorsBy, age: r.h.age?.[2] ?? null, view: r.audit ? !!(r.audit.view || r.audit.photos?.length) : r.floorsBy === 'street' || !!r.h.front,
    lidar: roof.delta !== undefined ? 'yes' : roof.cells < 10 ? 'small' : 'few', ortho: roof.photo ? 'yes' : roof.noPhoto };
}

/** One house as it is handed on. */
export function record(r, slow, sources) {
  const { h, no, audit: a } = r, flags = flagsOf(h, slow.roof, slow.openings), front = h.front, [lng, lat] = a ? [a.lng, a.lat] : toLngLat(...h.at).map(v => round(v, 6)), has = known(r, slow.roof);
  return { no, id: 'house-' + h.seed, stamp: r.stamp, street: a?.street ?? r.near.street, ...(a ? {} : { streetAway: round(r.near.away, 1) }), lat, lng, at: h.at, status: a?.status ?? 'outside', due: a?.due,
    score: round(flags.reduce((n, f) => n + f.weight, 0), 1), flags,
    model: { kind: h.kind, built: h.built, age: h.age, floors: h.floors, floor: h.floor, land: h.land, w: h.w, d: h.d, area: slow.roof.cells, front: front ?? null, lidar: h.lidar ? { eaves: h.lidar.eaves, ridge: h.lidar.ridge, parts: !!h.lidar.parts, compound: !!h.lidar.compound } : null },
    known: has, guessed: guesses(h), roof: slow.roof, openings: slow.openings ?? null, beside: r.beside.map(o => o.no),
    needs: a ? [!a.view && !a.photos?.length && 'вид с улицы', ...new Set([a.history?.at(-1)?.next, a.history?.at(-1)?.next ? null : a.sourceNote])].filter(Boolean) : has.view ? [] : ['вид с улицы'],
    views: a ? { street: a.viewStreet, at: a.view, photos: a.photos, panoramas: a.history?.at(-1)?.panoramas ?? [], floors: a.floors } : null,
    sources: sources(no, h.seed) };
}

const atomic = (path, text) => { writeFileSync(path + '.' + process.pid + '.tmp', text); renameSync(path + '.' + process.pid + '.tmp', path); };

async function main() {
  await fillOrtho();
  const start = performance.now(), whole = wholeStamp(), args = process.argv.slice(2), out = args.find(a => a.startsWith('--to='))?.slice(5) ?? OUT;
  if (process.env.TOWN && out === OUT) throw new Error('Для другой сборки города укажи папку: --to=tmp/…');
  mkdirSync(out, { recursive: true });
  if (!heights()) console.warn('Нет ' + LASER + ': сверка с LiDAR пропущена');
  const rows = readHouses(), file = out + '/measured.json', slow = new Map();
  const before = !args.includes('--all') && existsSync(file) ? new Map(JSON.parse(readFileSync(file, 'utf8'))) : new Map();
  for (const r of rows) { const it = before.get(r.no); if (it?.stamp === r.stamp) slow.set(r.no, it); }
  const todo = rows.filter(r => !slow.has(r.no)).sort((a, b) => a.h.at[0] - b.h.at[0]);
  const jobs = todo.length < 300 ? 1 : Math.min(3, Number(process.env.COIMBRA_JOBS) || jobsFor(freemem()));
  const take = (list) => { for (const [no, it] of list) slow.set(no, it); };
  if (jobs === 1) take(measure(todo));
  else {
    // Strips from west to east of like weight: each neighbour is drawn as well.
    const weight = r => 1 + r.beside.length, total = todo.reduce((n, r) => n + weight(r), 0), strips = Array.from({ length: jobs }, () => []);
    let sum = 0;
    for (const r of todo) { strips[Math.min(jobs - 1, Math.floor(sum / total * jobs))].push(r.no); sum += weight(r); }
    await Promise.all(strips.map(nos => new Promise((done, fail) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: { houseChecks: nos } });
      worker.once('message', list => { take(list); done(); });
      worker.once('error', fail);
      worker.once('exit', code => code && fail(new Error('Поток остановился: ' + code)));
    })));
  }
  for (const r of rows) slow.get(r.no).stamp = r.stamp;
  const sources = houseSources(), all = rows.map(r => record(r, slow.get(r.no), sources)).sort((a, b) => b.score - a.score || a.no - b.no);
  atomic(file, JSON.stringify([...slow]));
  atomic(out + '/2026.jsonl', all.map(r => JSON.stringify(r)).join('\n') + '\n');
  const centre = all.filter(r => r.status !== 'outside'), rest = all.filter(r => r.status === 'outside'), clean = s => String(s ?? '').replace(/\s+/g, ' ');
  const table = (name, head, list) => atomic(out + '/' + name + '.tsv', [head, ...list].map(r => r.map(clean).join('\t')).join('\n') + '\n');
  for (const [tail, list] of [['', centre], ['-outer', rest]]) {
    table('worst' + tail, ['no', 'id', 'street', 'status', 'score', 'what'], list.filter(r => r.flags.length).map(r => [r.no, r.id, r.street, r.status, r.score, r.flags.map(f => f.text).join('; ')]));
    table('needs' + tail, ['no', 'id', 'street', 'status', 'needs'], list.filter(r => r.needs.length).map(r => [r.no, r.id, r.street, r.status, r.needs.join('; ')]));
  }
  const absent = absentHouses();
  atomic(out + '/absent.tsv', 'no\tid\tstreet\tstatus\tnearest monument\tmetres\n' + absent.map(r => [r.no, r.id, r.street, r.status, r.monument, r.metres].map(clean).join('\t')).join('\n') + '\n');
  const count = list => { const n = {}; for (const r of list) for (const f of r.flags) n[f.code] = (n[f.code] ?? 0) + 1; return n; };
  const tally = list => { const n = {}; for (const r of list) for (const [k, v] of Object.entries(r.known)) { const at = n[k] ??= {}; at[v] = (at[v] ?? 0) + 1; } return n; };
  const newer = newerThanTown(), summary = { whole, townOlderThan: newer, houses: all.length, centre: centre.length, absent: absent.length, measured: todo.length, workers: jobs, seconds: round((performance.now() - start) / 1000, 1), flagsCentre: count(centre), flagsAll: count(all), known: tally(all), noViewOuter: rest.filter(r => !r.known.view).length, noView: centre.filter(r => r.needs[0] === 'вид с улицы').length };
  atomic(out + '/summary.json', JSON.stringify(summary, null, 1) + '\n');
  console.log({ ...summary, townOlderThan: newer.length });
  if (newer.length) console.warn(townWarning(newer));
}

if (!isMainThread && workerData?.houseChecks) {
  const mine = new Set(workerData.houseChecks);
  parentPort.postMessage([...measure(readHouses().filter(r => mine.has(r.no)))]);
} else if (isMainThread && process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
