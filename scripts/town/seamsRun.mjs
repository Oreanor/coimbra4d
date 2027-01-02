// The work itself of seams.mjs, which waits for a turn first. Start that one.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { ShapeUtils, Vector2 } from 'three';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../../lib/town/monuments/index.ts';
import { groundFrom } from '../../lib/town/build.ts';
import { buildHouse } from '../../lib/town/houses.ts';
import { drawnGround, groundOf } from './ground.mjs';
import { settled } from './bake.mjs';
import { shownIn } from './parts.mjs';
import { view } from './seamsView.mjs';
import { restore } from '#city-restore';

const YEARS = [650, 1185, 1395, 1500, 1570, 1660, 1777, 1873, 1934, 1960, 2026];
const args = process.argv.slice(2), ids = args.filter((a) => !a.startsWith('--')), option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const look = args.includes('--look'), details = (option('detail') ?? '1,2').split(',').map(Number), least = Number(option('least') ?? 0.5);
/** Bearings of the views, and how far down each looks. */
const VIEWS = [[0, 89], ...[20, 110, 200, 290].map((a) => [a, 42]), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => [a, 9])];

const all = JSON.parse(readFileSync(new URL('../../data/monuments.json', import.meta.url), 'utf8')), every = args.includes('--all');
/** A common house is built in metres of the town. Turned by half a circle its own frame runs along them, so it goes the way of a monument. */
const common = (id) => ({ id, kind: 'house', seed: Number(id.slice(6)), from: -Infinity, turn: 180 });
let chosen = ids.map((id) => /^house-\d+$/.test(id) ? common(id) : all.find((m) => m.id === id));
if (!every && (!ids.length || chosen.includes(undefined))) { console.error(ids.length ? `Нет в data/monuments.json, а дом пишется как house-SEED: ${ids.filter((_, i) => !chosen[i]).join(', ')}` : 'Укажи ID памятника: npm run seams -- ID'); process.exit(2); }
let base = chosen[0];
// where the floor is not given it lies on the ground of today, as in the town
const ground = await groundOf('public/today/dem/14', 2600), floors = new Map(), floor = (m) => { if (!floors.has(m.id)) floors.set(m.id, settled(m, ground).floor); return floors.get(m.id); };

/** The land and the common houses of an epoch as baked: what hides the foot and the side of a body. */
const PLACES = { 650: 'y650', 1185: 'kingdom', 1395: 'y1395', 1500: 'y1500', 1570: 'y1570', 1660: 'y1660', 1777: 'y1777', 1873: 'y1873', 1934: 'y1934', 1960: 'y1960', 2026: 'today' }, places = new Map();
/** The houses, the records of the monuments by id and the parts of each, as the app has them after its own repairs (lib/town/unpack.ts): some move or resize a monument, some add to it. */
function asShown(baked, year) {
  const town = { streets: [], walls: [], houses: [], ...baked, year }, { shown, parts, lost } = shownIn(all, town, restore);
  if (lost.length) console.error(`${year}: неизвестно, частью какого здания стоят ${lost.join(', ')}. Укажи id здания в floorFrom`);
  return { houses: town.houses, shown, parts };
}
async function place(year) {
  if (!places.has(year)) places.set(year, (async () => {
    const folder = `public/${PLACES[year]}`, town = option('town') ?? `${folder}/town.json.gz`;
    return { land: existsSync(`${folder}/dem/14`) ? drawnGround(await groundOf(`${folder}/dem/14`, 2600)) : undefined, ...asShown(existsSync(town) ? JSON.parse(gunzipSync(readFileSync(town))) : undefined, year) };
  })());
  return places.get(year);
}
/** The walls and roofs of a house beside, in metres of the town. A block up to its counted storeys is often lower than what is built, and shows holes that are not there. */
const beside = new Map();
function neighbour(h, year, land) {
  const key = `${h.seed} ${year}`; if (beside.has(key)) return beside.get(key);
  const kit = new MeshKit(); buildHouse(kit, h, year, 2, land ?? ground); const made = [...kit.finish().values()].map((g) => g.getAttribute('position')); beside.set(key, made); return made;
}
/** Added after the bodies: cells of the land under them and the houses beside them, as closed blocks in the round of all the town. */
function around({ at, of }, { land, houses }, year) {
  let far = 0; for (let i = 0; i < at.length; i += 3) far = Math.max(far, Math.abs(at[i]), Math.abs(at[i + 2]));
  const [bx, bz] = base.at, low = floor(base), put = (...p) => { at.push(...p); }, face = (a, b, c) => { put(...a, ...b, ...c); of.push('around'); }, up = (a, b, c) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0 ? face(a, b, c) : face(a, c, b);
  if (land) {
    const step = Math.max(2, far / 60), n = Math.ceil((far + 6) / step), p = (i, j) => [i * step, land(bx + i * step, bz + j * step) - low, j * step];
    for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const [a, b, c, d] = [p(i, j), p(i + 1, j), p(i, j + 1), p(i + 1, j + 1)]; up(a, b, c); up(d, c, b); }
    // the cut sides of that piece of land: without them a low look goes in under the hill and meets walls from inside
    const deep = (q) => [q[0], q[1] - 200, q[2]];
    for (let i = -n; i < n; i++) for (const [a, b] of [[p(i, -n), p(i + 1, -n)], [p(i, n), p(i + 1, n)], [p(-n, i), p(-n, i + 1)], [p(n, i), p(n, i + 1)]]) { face(a, b, deep(b)); face(a, deep(b), deep(a)); }
  }
  for (const h of houses) {
    if (chosen.some((m) => m.house === h)) continue;
    if (Math.abs(h.at[0] - bx) > far + 25 || Math.abs(h.at[1] - bz) > far + 25) continue;
    if (!every) { for (const p of neighbour(h, year, land)) for (let i = 0; i < p.count; i++) { put(p.getX(i) - bx, p.getY(i) - low, p.getZ(i) - bz); if (i % 3 === 0) of.push('around'); } continue; }
    const t = h.turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), ring = h.outline ?? [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([u, v]) => { const x = u * h.w / 2, z = v * h.d; return [h.at[0] - c * x + s * z, h.at[1] - s * x - c * z]; });
    const top = (h.lidar?.eaves ?? h.floor + h.floors * 2.8) - low, foot = Math.min(h.foot ?? h.floor, h.floor) - 1 - low, q = ring.map(([x, z]) => [x - bx, z - bz]);
    // both faces of each wall: only what it hides matters
    q.forEach(([x, z], i) => { const [X, Z] = q[(i + 1) % q.length], a = [x, foot, z], b = [X, foot, Z], e = [X, top, Z], g = [x, top, z]; face(a, b, e); face(a, e, g); face(a, e, b); face(a, g, e); });
    for (const [i, j, k] of ShapeUtils.triangulateShape(q.map(([x, z]) => new Vector2(x, z)), [])) up(...[i, j, k].map((o) => [q[o][0], top, q[o][1]]));
  }
}

/** The faces of a body in its own frame, built once, on the land of the epoch as the app builds it (lib/town/squares.ts): its walls go down to the slope. */
const built = new Map();
async function body(m, year, detail) {
  const key = `${m.id} ${year} ${detail}`; let made = built.get(key); if (made) return made;
  const kit = new MeshKit();
  if (m.house) {
    buildHouse(kit, m.house, year, detail, (await place(year)).land ?? ground);
    built.set(key, made = [...kit.finish()].map(([matter, g]) => [matter, g.translate(-m.at[0], -floor(m), -m.at[1]).getAttribute('position')])); return made;
  }
  MONUMENTS[m.kind](kit, { ...m, floor: floor(m) }, groundFrom(m.at, m.turn, floor(m), (await place(year)).land ?? ground), detail, year); built.set(key, made = [...kit.finish()].map(([matter, g]) => [matter, g.getAttribute('position')])); return made;
}
/** Every face in metres of the town, the first of the bodies in the middle. */
const partOf = new Map(); // a part by id: its building
async function faces(year, detail) {
  const at = [], of = [], whose = []; // (whose: the body a face belongs to)
  for (const raw of chosen) {
    if (raw.kind !== 'house') floor(raw); // (off the record as it is baked; a common house may not stand in every epoch)
    const { shown, parts } = await place(year), host = raw.house || raw.kind === 'house' ? raw : shown.get(raw.id) ?? raw;
    // the building with all that the app adds to it (parts.mjs), each on the floor of the building
    for (const m of [host, ...parts.get(host.id) ?? []]) {
      if (m.from > year || (m.to ?? Infinity) <= year || !(m.house || MONUMENTS[m.kind])) continue;
      if (m !== host) { floors.set(m.id, floor(host)); partOf.set(m.id, host.id); }
      const t = m.turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      for (const [matter, p] of await body(m, year, detail)) {
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); at.push(m.at[0] - base.at[0] - c * x + s * z, p.getY(i) + floor(m) - floor(base), m.at[1] - base.at[1] - s * x - c * z); if (i % 3 === 0) { of.push(matter); whose.push(m); } }
      }
    }
  }
  const own = of.length;
  if (own) around({ at, of }, await place(year), year);
  return { at: new Float64Array(at), of, whose, own };
}

async function draw(views, mesh, file) {
  const { default: sharp } = await import('sharp'), W = 620, H = 420, tiles = [];
  for (const { w, h, face, back } of views) {
    const px = Buffer.alloc(w * h * 3);
    for (let k = 0; k < face.length; k++) {
      const to = 3 * ((h - 1 - Math.floor(k / w)) * w + k % w), f = face[k];
      if (f < 0) { px[to] = 190; px[to + 1] = 212; px[to + 2] = 232; continue; }
      if (back[k]) { px[to] = 230; px[to + 1] = 20; px[to + 2] = 20; continue; }
      const o = 9 * f, e = [0, 1, 2].map((i) => mesh.at[o + 3 + i] - mesh.at[o + i]), g = [0, 1, 2].map((i) => mesh.at[o + 6 + i] - mesh.at[o + i]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(...n) || 1, light = 0.55 + 0.3 * n[1] / l + 0.15 * n[0] / l;
      if (f >= mesh.own) { px[to] = 150 * light; px[to + 1] = 172 * light; px[to + 2] = 128 * light; continue; }
      const tile = /tile|slate/.test(mesh.of[f]); px[to] = (tile ? 225 : 215) * light; px[to + 1] = (tile ? 140 : 208) * light; px[to + 2] = (tile ? 105 : 195) * light;
    }
    tiles.push(await sharp(px, { raw: { width: w, height: h, channels: 3 } }).resize(W, H, { fit: 'contain', background: '#bed4e8' }).png().toBuffer());
  }
  mkdirSync('tmp', { recursive: true });
  await sharp({ create: { width: 4 * W, height: Math.ceil(tiles.length / 4) * H, channels: 3, background: '#fff' } }).composite(tiles.map((input, i) => ({ input, left: i % 4 * W, top: Math.floor(i / 4) * H }))).jpeg({ quality: 85 }).toFile(file);
}

/** The body whose face it is, and the place in the frame of that body, as its code has it. */
const tell = ({ area, at, matter, from, of: m }) => {
  const t = m.turn * Math.PI / 180, X = at[0] + base.at[0] - m.at[0], Z = at[2] + base.at[1] - m.at[1], x = -Math.cos(t) * X - Math.sin(t) * Z, z = Math.sin(t) * X - Math.cos(t) * Z;
  return `${area.toFixed(2)} м², ${m.id}: x ${x.toFixed(1)}, y ${(at[1] + floor(base) - floor(m)).toFixed(1)}, z ${z.toFixed(1)}, материал ${matter}, взгляд по азимуту ${from[0]}°, вниз на ${from[1]}°`;
};
async function inspect(year, detail) {
  // a common house has its own record in every epoch: another floor, or none at all
  for (const m of chosen) if (m.kind === 'house') { m.house = (await place(year)).houses.find((h) => h.seed === m.seed); if (m.house) { m.at = m.house.at; floors.set(m.id, m.house.floor); } }
  if (!every) base = chosen.find((m) => m.kind !== 'house' || m.house); if (!base) return undefined;
  const mesh = await faces(year, detail); if (!mesh.of.length) return undefined;
  const views = VIEWS.map((v) => view(mesh, v, { broad: detail === 2, coarse: every, least }));
  return { mesh, views, holes: views.flatMap(({ holes }, i) => holes.map((h) => ({ ...h, from: VIEWS[i] }))).sort((a, b) => b.area - a.area) };
}

if (every) {
  // the latest epoch of each, among its neighbours; a hole is told once, with the body whose face it is
  const rows = [], alive = (m, y) => m.from <= y && y < (m.to ?? Infinity), reach = (m) => Math.hypot((m.size?.[0] ?? 0) / 2, m.size?.[1] ?? 0) /* (`at` is the middle of its front) */, shown = option('year')?.split(',').map(Number);
  const [part, parts] = (option('part') ?? '1/1').split('/').map(Number);
  for (const [i, m] of all.entries()) {
    if (i % parts !== part - 1) continue;
    if (!MONUMENTS[m.kind] || m.turn == null) continue;
    const year = [...(shown ?? YEARS)].reverse().find((y) => alive(m, y)); if (!year) continue;
    base = m; chosen = [m, ...all.filter((o) => o !== m && o.turn != null && MONUMENTS[o.kind] && alive(o, year) && Math.hypot(o.at[0] - m.at[0], o.at[1] - m.at[1]) < reach(o) + reach(m) + 25 && reach(o) < 200)];
    try {
      const { holes } = await inspect(year, 1) ?? { holes: [] }, own = holes.filter((h) => (partOf.get(h.of.id) ?? h.of.id) === m.id);
      if (own.length) rows.push({ id: m.id, year, sum: Math.max(...own.map((h) => h.area)), n: own.length, worst: tell(own[0]), by: chosen.slice(1).map((o) => o.id) });
    } catch (e) { rows.push({ id: m.id, year, sum: Infinity, n: 0, worst: `не построился: ${String(e.message).slice(0, 120)}`, by: [] }); }
    for (const key of built.keys()) if (built.size > 60) built.delete(key);
  }
  for (const { id, year, n, worst, by } of rows.sort((a, b) => b.sum - a.sum)) console.log(`${id}\t${year}\t${n}\t${worst}\t${by.join(' ')}`);
  process.exit(0);
}

let open = 0, checked = 0;
for (const year of option('year') ? option('year').split(',').map(Number) : YEARS) for (const detail of details) {
  const seen = await inspect(year, detail); if (!seen) continue;
  const { mesh, views, holes } = seen;
  checked++; if (holes.length) open++;
  console.log(`${year}, уровень ${detail}: ${holes.length ? `видно насквозь в ${holes.length} местах` : 'просветов нет'}`);
  for (const h of holes.slice(0, +(option('show') ?? 6))) console.log(`  ${tell(h)}`);
  if (look) { const file = `tmp/seams-${base.id}-${year}-${detail}.jpg`; await draw(views, mesh, file); console.log(`  ${file}`); }
}
if (!checked) console.log('В этих эпохах такого памятника или дома нет, или у памятника нет своей модели.');
else console.log(open ? `Итог: просветы в ${open} из ${checked} сборок. Каждое место осмотри: закрой или запиши, почему так и должно быть.` : `Итог: ${checked} сборок без просветов.`);
process.exitCode = open ? 1 : 0;
