import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { LEVELS, PLACE, marketCuts, marketFloors } from '../lib/town/monuments/marketYard.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

// The market between 1930 and 2000: the archive's plan with its section (Albuquerque 2020, fig. 53), the photograph from the post office (fig. 52), the town plan of 1932-34 and an air photograph of about 1936 (alta-316). Ticket 1101; dossier: sites/coimbra-timeline/dossiers/market-1101/README.md
const read = (f: string) => JSON.parse(readFileSync(new URL(`../${f}.json`, import.meta.url), 'utf8')), all = read('data/monuments') as Monument[], item = (id: string) => all.find((m) => m.id === id)!;
const M = 0.12966, place = (u: number, v: number): P => [(v - 447) * M, (201 - u) * M];
const made = (id: string, detail: 0 | 1 | 2) => { const kit = new MeshKit(), it = item(id); MONUMENTS[it.kind](kit, it, () => -0.4, detail, it.from); return [...kit.finish()]; };
/** the first thing under the sky at a point of the plan: how high, of what */
const roofs = (id: string) => { const parts = made(id, 0).map(([name, g]) => { const m = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })); m.name = name; m.updateMatrixWorld(); return m; }), ray = new Raycaster(); return (u: number, v: number) => { const [x, z] = place(u, v); ray.set(new Vector3(x, 60, z), new Vector3(0, -1, 0)); const hit = ray.intersectObjects(parts)[0]; return hit ? { y: hit.point.y, of: hit.object.name } : { y: -Infinity, of: '' }; }; };

test('the market has one look at a time, and the concrete halls come after the air photograph', () => {
  const own = all.filter((m) => m.kind === 'market' && m.id !== 'market-fish').sort((a, b) => a.from - b.from);
  assert.deepEqual(own.map((m) => m.id), ['market-old', 'market-rows-1930', 'market-halls-1940', 'market']);
  for (let i = 1; i < own.length; i++) assert.ok(own[i - 1].to! <= own[i].from);
  assert.ok(item('market-rows-1930').from < 1934 && item('market-rows-1930').to! > 1936); assert.ok(item('market-halls-1940').from < 1960);
});
test('the halls are where the plan has them and as high as the section and the photograph give', () => {
  const at = roofs('market-halls-1940');
  for (const [u, v, low, high, of, what] of [[420, 371, 6.3, 6.8, 'tileOld', 'ridge of the western hall'], [420, 350, 5.3, 5.7, 'tileOld', 'its slope over the eaves'], [420, 325, 3.95, 4.25, 'roofFelt', 'its side roof'], [420, 308, 3.8, 4, 'roofFelt', 'the same at its edge'], [272, 371, 4.2, 4.5, 'roofFelt', 'the flat end by the gate'], [826, 371, 6.6, 7.1, 'tileOld', 'ridge of the eastern hall'], [500, 262, 3, 4, 'tileOld', 'stalls along the street'],
    [700, 560, LEVELS.gallery + 4, LEVELS.gallery + 5.1, 'tileOld', 'roof over the gallery'], [700, 615, LEVELS.terrace + 2.7, LEVELS.terrace + 3.8, 'tileOld', 'stalls on the terrace'], [700, 590, LEVELS.terrace - 0.1, LEVELS.terrace + 0.1, 'paving', 'the terrace'], [953, 610, LEVELS.terrace + 2.5, LEVELS.terrace + 4.1, 'tileOld', 'a booth there'],
    [1063, 660, LEVELS.terrace - 0.05, LEVELS.terrace + 0.1, 'paving', 'the landing of the stairs on the terrace'], [600, 740, LEVELS.terrace + 7, LEVELS.terrace + 7.3, 'paving', 'the way over its wall'], [765, 700, LEVELS.terrace + 5, LEVELS.terrace + 5.5, 'paving', 'the same, where it climbs'], [540, 710, LEVELS.terrace + 10, LEVELS.terrace + 11.2, 'tileOld', 'the house on its upper end'],
    [1063, 470, 7.5, 8.2, '', 'the narrow building'], [284, 508, 3.5, 5, 'tileOld', 'the house in the corner'], [700, 480, -0.05, 0.1, 'settsDark', 'the yard'], [830, 480, LEVELS.middle - 0.05, LEVELS.middle + 0.1, 'settsDark', 'the yard, one flight up'], [1000, 480, LEVELS.east - 0.05, LEVELS.east + 0.1, 'settsDark', 'the yard, two flights up']] as const) {
    const r = at(u, v); assert.ok(r.y >= low && r.y <= high, `${what}: ${r.y.toFixed(2)}, should be ${low}-${high}`); if (of) assert.equal(r.of, of, what);
  }
});
test('from the camera of the photograph of the seventies the halls and the gallery stand where they are on it', () => {
  // gaps1-500, 697 x 455: the camera worked out on the plan, in an upper window of the narrow building (dossier, "Виды 1966-1985 годов"); metres east and south of the plan's corner, over the yard
  const [e, s, h, yaw, pitch, f] = [136.01334, 64.59480, 5.94411, 0.10506, -0.12168, 860.45231], [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  const seen = (x: number, y: number, z: number) => { const d = [201 * M - z - e, x + 447 * M - s, y - h], far = -d[0] * cy * cp + d[1] * sy * cp + d[2] * sp; return [348.5 + f * (-d[0] * sy - d[1] * cy) / far, 227.5 - f * (d[0] * cy * sp - d[1] * sy * sp + d[2] * cp) / far]; };
  const all: [string, number, number][] = []; for (const [name, g] of made('market-halls-1940', 0)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [a, b] = seen(p.getX(i), p.getY(i), p.getZ(i)); all.push([name, a, b]); } }
  for (const [of, x, y, within, what] of [['tileOld', 690, 136, 7, 'near end of the eaves of the nave'], ['tileOld', 571, 130, 8, 'far end of them'], ['roofFelt', 585, 161, 5, 'corner of the side roof'], ['roofFelt', 604, 160, 5, 'corner of the eastern hall'], ['tileOld', 266, 53, 9, 'corner of the roof over the gallery'], ['tileOld', 398, 102, 9, 'its far end'], ['stone', 256, 162, 6, 'the parapet of the gallery']] as const)
    { const off = Math.min(...all.filter(([n]) => n === of).map(([, a, b]) => Math.hypot(a - x, b - y))); assert.ok(off < within, `${what}: ${off.toFixed(1)} px off`); }
});
test('where the land is left out there is a floor, a roof or the bank, and the terrace is clear of it', () => {
  for (const [id, year] of [['market-rows-1930', 1934], ['market-halls-1940', 1960]] as const) {
    const it = item(id), at = roofs(id), a = it.turn * Math.PI / 180; assert.deepEqual([it.at, it.turn], [PLACE.at, PLACE.turn]);
    const out = (u: number, v: number) => { const [x, z] = place(u, v); return marketCuts.some((c) => inCut(c, it.at[0] - x * Math.cos(a) + z * Math.sin(a), it.at[1] - x * Math.sin(a) - z * Math.cos(a), 30, year)); };
    let n = 0; for (let u = 205; u < 1100; u += 7.3) for (let v = 252; v < 775; v += 7.1) if (out(u, v)) { n++; assert.notEqual(at(u, v).of, '', `${id}: a hole at ${u.toFixed(0)}, ${v.toFixed(0)}`); }
    assert.ok(n > 4000, `${id}: ${n}`); for (const [u, v] of [[600, 590], [700, 675], [850, 640], [1000, 700], [600, 735], [1085, 600]]) assert.ok(out(u, v), `${id}: land over the floor at ${u}, ${v}`);
  }
});
test('the land is closed along the street and round the eastern corner, and one walks on the steps there', () => {
  const ids = [['market-rows-1930', 1934], ['market-halls-1940', 1960]] as const;
  for (const [id, year] of ids) {
    const it = item(id), a = it.turn * Math.PI / 180, kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 2.9, 0, it.from);
    const ray = new Raycaster(), parts = [...kit.finish()].map(([name, g]) => { const m = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })); m.name = name; m.updateMatrixWorld(); return m; });
    // from the yard towards the street and towards the upper entrance, a step over the floor: an edge of land 2.9 m high is not seen under
    for (const [u, v, dx, dz, y] of [[640, 300, -1, 0, 2.2], [820, 300, -1, 0, 2.2], [1000, 340, -1, 0, 1.5], [1087, 380, 0, -1, 2.82], [1060, 428, 0, -1, 1.6]] as const) { const [x, z] = place(u, v); ray.set(new Vector3(x, y, z), new Vector3(dx, 0, dz)); ray.far = 12; assert.ok(ray.intersectObjects(parts).length, `${id}: the sky under the land from ${u}, ${v}`); }
    const floors = marketFloors(29.4), on = (u: number, v: number) => { const [x, z] = place(u, v), p: P = [it.at[0] - x * Math.cos(a) + z * Math.sin(a), it.at[1] - x * Math.sin(a) - z * Math.cos(a)]; const f = floors.filter(({ ring }) => { let odd = false; ring.forEach((q, i) => { const r = ring[(i + 1) % ring.length]; if ((q[1] > p[1]) !== (r[1] > p[1]) && p[0] < (r[0] - q[0]) * (p[1] - q[1]) / (r[1] - q[1]) + q[0]) odd = !odd; }); return odd; }).at(-1); return f && (f.slope?.(...p) ?? f.height) - 29.4; };
    for (const [u, v, y] of [[400, 380, 0.03], [800, 380, 0.34], [1000, 380, 1.03], [1066.5, 380, 1.89], [1087, 380, 2.75], [1087, 428.5, 3.675], [1087, 480, 4.6]] as const) assert.ok(Math.abs((on(u, v) ?? -9) - y) < 0.03, `${id}: one stands ${on(u, v)?.toFixed(2)} high at ${u}, ${v}, not ${y}`);
    assert.ok(year > it.from);
  }
});
test('before them stand three narrow rows and the old halls, and the slope in the west is free', () => {
  const at = roofs('market-rows-1930');
  for (const u of [330, 580]) { for (const v of [341, 396, 436]) assert.ok(at(u, v).y > 3 && at(u, v).y < 4 && at(u, v).of === 'tileOld', `row at ${u}, ${v}`); assert.ok(at(u, 508).y > 5.5, `old hall at ${u}`); }
  for (const [u, v] of [[457, 400], [580, 368], [850, 400]]) assert.ok(at(u, v).y < 0.6, `open yard at ${u}, ${v}`);
  // no range of shops yet: the bank under the terrace is bare, and west of it are the trees
  for (const [u, v] of [[700, 560], [400, 560], [400, 620], [400, 670]]) assert.equal(at(u, v).of, '', `slope at ${u}, ${v}`);
  assert.ok(Math.abs(at(765, 700).y - LEVELS.terrace - 5.2) < 0.3, 'the way over the terrace'); assert.ok(at(500, 706).y > LEVELS.terrace + 10, 'the low house of the sheet'); assert.equal(at(610, 720).of, 'paving', 'the longer one is not there yet');
  for (const u of [600, 860]) assert.ok(at(u, 616).y > LEVELS.terrace + 3, `roof of the terrace at ${u}`);
  for (const [u, v] of [[165, 428], [158, 484]]) assert.equal(at(u, v).of, '', 'the trees stand before the wall');
});
test('the plan lies right between the two buildings that still stand', () => {
  const it = item('market-halls-1940'), a = it.turn * Math.PI / 180, world = (u: number, v: number): P => { const [x, z] = place(u, v); return [it.at[0] - x * Math.cos(a) + z * Math.sin(a), it.at[1] - x * Math.sin(a) - z * Math.cos(a)]; };
  // corners read off the plan of 1960 and put right by the post office, the Manga and the fish hall
  for (const [u, v, x, z, what] of [[204, 251, -122, -274.5, 'north-western corner'], [203, 385, -118.7, -256.5, 'southern pier of the gate'], [671, 306, -61.4, -280.5, 'north-eastern corner of the hall'], [671, 437, -57.7, -261.2, 'south-eastern corner of the hall'], [953, 610, -18.4, -247.9, 'booth']] as const) { const p = world(u, v); assert.ok(Math.hypot(p[0] - x, p[1] - z) < 2, `${what}: ${p.map((q) => q.toFixed(1))}, on the plan ${x}, ${z}`); }
  const hall = item('market-fish'), h = hall.turn * Math.PI / 180, face = [hall.at[0] - Math.sin(h) * hall.size[1], hall.at[1] + Math.cos(h) * hall.size[1]], p = world(1096, 540); assert.ok((face[0] - p[0]) * Math.sin(h) - (face[1] - p[1]) * Math.cos(h) > -0.6, 'the walk ends at the fish hall');
});
test('both looks keep to their plot, stand on their floor and stay within the budget', () => {
  for (const id of ['market-rows-1930', 'market-halls-1940']) for (const [detail, most] of [[0, 8600], [1, 4200], [2, 1500]] as const) {
    const it = item(id), a = it.turn * Math.PI / 180, own = it.outline!.map(([x, z]) => [-(x - it.at[0]) * Math.cos(a) - (z - it.at[1]) * Math.sin(a), (x - it.at[0]) * Math.sin(a) - (z - it.at[1]) * Math.cos(a)]), lo = [0, 1].map((k) => Math.min(...own.map((q) => q[k]))), hi = [0, 1].map((k) => Math.max(...own.map((q) => q[k]))), box = [Infinity, -Infinity, Infinity, -Infinity, -Infinity]; let n = 0;
    // (the bank behind, of grass, is the hill's: it goes on past the plot to where the land is met)
    for (const [name, g] of made(id, detail)) { const p = g.getAttribute('position'); n += p.count / 3; if (name !== 'lawn') for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); box[0] = Math.min(box[0], p.getX(i)); box[1] = Math.max(box[1], p.getX(i)); box[2] = Math.min(box[2], p.getZ(i)); box[3] = Math.max(box[3], p.getZ(i)); box[4] = Math.max(box[4], p.getY(i)); } }
    assert.ok(n < most, `${id} at detail ${detail}: ${n} triangles`); assert.ok(box[0] > lo[0] - 1 && box[1] < hi[0] + 1 && box[2] > lo[1] - 1 && box[3] < hi[1] + 4.5, `${id}: ${box.map((q) => q.toFixed(1))}`); assert.ok(box[4] < 24);
  }
});
test('the relief has the yard, its steps and the terrace under them', () => {
  const { laid } = read('scripts/old/levels') as { laid: { what: string; years: number[]; source: string; heights: number[][] }[] }, mine = laid.filter((l) => l.source === 'market1930');
  for (const year of [1934, 1960]) {
    const now = mine.filter((l) => l.years[0] <= year && year <= l.years[1]), top = (w: string) => now.filter((l) => l.what.includes(w)).map((l) => l.heights[0][2] - 29.4);
    assert.equal(now.length, 8, String(year)); assert.ok(Math.abs(top('western yard')[0] + 0.25) < 0.01, 'the land keeps under the paving of the yard');
    // the terrace is a slab: the coarse land keeps well under it; the way over its wall lies on the land
    assert.equal(top('under the fruit terrace').length, 1); assert.ok(top('under the fruit terrace')[0] < LEVELS.terrace - 4);
    assert.equal(top('The way that climbs').length, 1); assert.ok(Math.abs(top('The way that climbs')[0] - LEVELS.terrace - 7) < 0.3);
  }
});
test('the square before the gate ends at the wall, and the trees of the sheet stand in the open', () => {
  const streets = read('data/streets') as Street[] | { streets: Street[] }, s = (Array.isArray(streets) ? streets : streets.streets).find((q) => q.id === 'largo-do-mercado-1930')!;
  const inside = ([x, z]: P, ring: readonly P[]) => ring.reduce((is, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax) ? !is : is; }, false);
  for (const p of s.line) assert.ok(!inside(p, item('market-halls-1940').outline!), `${p} is inside the yard`);
  const greens = read('data/greens') as { id: string; from?: number; to?: number; at?: P[] }[], own = greens.filter((q) => /^market-(gate|slope)/.test(q.id)); assert.equal(own.length, 3);
  for (const q of own) for (const p of q.at!) assert.ok(!inside(p, item('market-rows-1930').outline!), `${q.id}: ${p} is inside the market`);
  assert.ok(!inside(greens.find((q) => q.id === 'market-gate-tree')!.at![0], item('market-halls-1940').outline!));
});
test('the roof of the fish hall climbs to a crest and falls from it to the lantern, which was tiled in 1960', () => {
  const it = item('market-fish'), at = (year: number) => { const kit = new MeshKit(); MONUMENTS.market(kit, it, () => -0.4, 0, year); const ms = [...kit.finish()].map(([name, g]) => { const m = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })); m.name = name; m.updateMatrixWorld(); return m; }), ray = new Raycaster();
    return (x: number) => { ray.set(new Vector3(x, 60, -17.3), new Vector3(0, -1, 0)); const hit = ray.intersectObjects(ms)[0]; return [hit.object.name, hit.point.y] as const; }; };
  // heights over the floor of 34 m in the survey of 2024, middle of the hall, side to side
  for (const year of [1934, 1960, 2026]) for (const [x, y] of [[16.5, 7.1], [14.5, 7.7], [10.6, 9.05], [8.5, 8.6], [4.5, 10.2], [0.5, 11.5]]) for (const s of [1, -1]) assert.ok(Math.abs(at(year)(x * s)[1] - y) < 0.35, `${year}, ${x * s}: ${at(year)(x * s)[1].toFixed(2)} for ${y}`);
  assert.deepEqual([1934, 1960, 2026].map((year) => at(year)(1)[0]), ['tileOld', 'tileOld', 'glassClear']);
});
