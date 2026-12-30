// Looks at the town without a browser (scripts/town/raster.mjs): a PNG of a snapshot, or of one building alone.
//   node --experimental-strip-types scripts/town/look.mjs --out=a.png --year=1185 --eye=x,z,h --aim=x,z,h [--fov=40] [--size=960x640] [--relief=folder] [--bare]
//     x east and z south of the forum, h over the ground there, all m
//   … --out=a.png --one=<monument's id in data/monuments.json> | --kind=<kind> [--as=w,d,h] [--look={"state":"new"}] [--year=1185] [--detail=0] [--around=1.6] [--slope=0.1]
//     four sides of it on one sheet: from the front left, the front right, behind, and above
import sharp from 'sharp';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { frameOf, groundFrom } from '../../lib/town/build.ts';
import { buildHouse } from '../../lib/town/houses.ts';
import { MONUMENTS } from '../../lib/town/monuments/index.ts';
import { PALETTE } from '../../lib/town/palette.ts';
import { buildWall } from '../../lib/town/walls.ts';
import { markSides } from '../../lib/town/streetSides.ts';
import { buildWay } from '../../lib/town/ways.ts';
import { YEARS } from '../../lib/town/years.ts';
import { groundOf } from './ground.mjs';
import { readCity, reliefOf, townOf } from './bake.mjs';
import { camera, rgb } from './raster.mjs';

const option = (name, or) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? or, numbers = (text) => text.split(',').map(Number);
const out = option('out', 'look.png'), year = Number(option('year', 100)), [width, height] = option('size', '960x640').split('x').map(Number);

/** What a kit holds, as lists of triangles by colour; names that are not in the palette come out magenta and are told. */
const strange = new Set();
function lists(kit, matrix) {
  return [...kit.finish()].map(([key, geometry]) => {
    if (matrix) geometry.applyMatrix4(matrix);
    const p = geometry.getAttribute('position'), list = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { list[i * 3] = p.getX(i); list[i * 3 + 1] = p.getY(i); list[i * 3 + 2] = p.getZ(i); }
    if (!PALETTE[key]) strange.add(key);
    return [list, rgb(PALETTE[key] ?? '#ff00ff')];
  });
}
const one = option('one'), kind = option('kind');
if (one || kind) {
  const m = one ? readCity().monuments.find((it) => it.id === one) : { id: 'look', kind, at: [0, 0], turn: 180, size: numbers(option('as', '20,30,14')), from: -1000, trust: 'guess', source: '', look: JSON.parse(option('look', '{}')) };
  if (!m) throw new Error(`no ${one} in data/monuments.json`);
  const slope = Number(option('slope', 0.08)), kit = new MeshKit(), detail = Number(option('detail', 0)), [w, d, h] = m.size, builder = MONUMENTS[m.kind];
  if (!builder) throw new Error(`no builder of the kind ${m.kind}`);
  const land = (x, z) => -slope * x * 0.6 + slope * 0.3 * z, t = performance.now();
  builder(kit, m, land, detail, Number(option('year', Math.max(100, m.from))));
  const parts = lists(kit), R = Math.max(w, d, h) * Number(option('around', 1.6)), flat = [], box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const [list] of parts) for (let i = 0; i < list.length; i++) { const c = i % 3; box[c] = Math.min(box[c], list[i]); box[c + 3] = Math.max(box[c + 3], list[i]); }
  console.log(m.kind, `${parts.reduce((n, [list]) => n + list.length / 9, 0)} triangles, ${Math.round(performance.now() - t)} ms; from`, box.slice(0, 3).map((v) => v.toFixed(1)).join(' '), 'to', box.slice(3).map((v) => v.toFixed(1)).join(' '), 'asked', m.size.join(' × '));
  for (let i = -12; i < 12; i++) for (let j = -12; j < 12; j++) { const s = R / 4, [x0, z0, x1, z1] = [i * s, j * s - d / 2, (i + 1) * s, (j + 1) * s - d / 2], p = (x, z) => [x, land(x, z) - 0.02, z]; flat.push(...p(x0, z0), ...p(x0, z1), ...p(x1, z1), ...p(x0, z0), ...p(x1, z1), ...p(x1, z0)); }
  const views = [[-0.75, 0.42, 1], [0.8, 0.3, 0.9], [0.7, 0.5, -1], [-0.25, 1.35, 0.5]], sheet = [];
  for (const [x, y, z] of views) { const c = camera({ eye: [x * R, y * R + h * 0.2, z * R - d / 2], aim: [0, h * 0.42, -d / 2], fov: 42, width, height, haze: 1e6 }); c.see(flat, [150, 160, 112]); for (const [list, colour] of parts) c.see(list, colour); sheet.push(await sharp(Buffer.from(c.pixels.buffer), { raw: { width, height, channels: 3 } }).png().toBuffer()); }
  await sharp({ create: { width: width * 2 + 6, height: height * 2 + 6, channels: 3, background: '#fff' } }).composite(sheet.map((input, i) => ({ input, left: (i % 2) * (width + 6), top: Math.floor(i / 2) * (height + 6) }))).toFile(out);
} else {
  const id = [...YEARS].reverse().find((y) => y.year <= year)?.id ?? YEARS[0].id, ground = await groundOf(option('relief', reliefOf(id))), city = readCity(), town = townOf(process.argv.includes('--bare') ? { streets: [], quarters: [], walls: [], monuments: [] } : city, year, ground); markSides(town.streets, town);
  const [ex, ez, eh] = numbers(option('eye', '-700,700,260')), [ax, az, ah] = numbers(option('aim', '-60,40,10')), eye = [ex, ground(ex, ez) + eh, ez], aim = [ax, ground(ax, az) + ah, az], c = camera({ eye, aim, fov: Number(option('fov', 40)), width, height });
  const level = (x, z) => { const away = Math.hypot(x - eye[0], z - eye[2]); return away < 250 ? 0 : away < 900 ? 1 : 2; };
  // the land: finer by the eye
  const [mx, mz] = [(ex * 2 + ax) / 3, (ez * 2 + az) / 3].map((v) => Math.round(v / 32) * 32), land = [], water = [], shore = 0.35, river = Math.min(...[-420, -520, -620].map((x) => ground(x, 0)));
  for (const [step, from, to] of [[2, 0, 96], [8, 96, 640], [32, 640, 1760]]) for (let x = -to; x < to; x += step) for (let z = -to; z < to; z += step) {
    if (Math.max(Math.abs(x + step / 2), Math.abs(z + step / 2)) < from) continue;
    const p = (a, b) => [a + mx, ground(a + mx, b + mz) - 0.05, b + mz], list = Math.max(ground(x + mx, z + mz), ground(x + mx + step, z + mz + step)) < river + shore ? water : land; list.push(...p(x, z), ...p(x, z + step), ...p(x + step, z + step), ...p(x, z), ...p(x + step, z + step), ...p(x + step, z));
  }
  c.see(land, [158, 164, 118]); c.see(water, [104, 138, 150]);
  const kit = new MeshKit();
  for (const s of town.streets) buildWay(kit, s, ground, level(...s.line[Math.floor(s.line.length / 2)]), year, town.streets);
  for (const w of town.walls) buildWall(kit, w, ground, level(...w.line[0]), year);
  for (const h of town.houses) buildHouse(kit, h, year, level(...h.at), ground);
  for (const [list, colour] of lists(kit)) c.see(list, colour);
  for (const m of town.monuments) {
    if (!MONUMENTS[m.kind]) { console.log('no builder of the kind', m.kind, `(${m.id})`); continue; }
    const own = new MeshKit(); try { MONUMENTS[m.kind](own, m, groundFrom(m.at, m.turn, m.floor, ground), level(...m.at), year); } catch (error) { console.log('left out:', m.id, String(error)); continue; } // (as the app does: squares.ts)
    for (const [list, colour] of lists(own, frameOf(m.at, m.turn, m.floor))) c.see(list, colour);
  }
  await c.save(out);
  console.log(`${town.houses.length} houses, ${town.streets.length} streets, ${town.monuments.length} buildings; ${c.triangles} triangles seen`);
}
if (strange.size) console.log('NOT IN THE PALETTE:', [...strange].join(', '));
