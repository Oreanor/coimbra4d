import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { gateBox, gateTreads } from '../lib/town/monuments/alcacovaWalk.ts';
import { greatFoot, RETURN_LIMIT, RETURN_RUN } from '../lib/town/monuments/seVelhaWalk.ts';
import { MEDIEVAL } from '../lib/town/monuments/medieval.ts';
import { VOLUMES, placed, complexPoint, type VolumeName } from '../lib/town/monuments/medievalVolumes.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { groundOf, drawnGround } from '../scripts/town/ground.mjs';
import { cruzLevel } from '../lib/town/monuments/cruzLevels.ts';
import { COURT, mangaPlace, poolArms } from '../lib/town/monuments/mangaFrame.ts';
import { YEARS } from '../lib/town/years.ts';
import { bounds, holes } from './solid.ts';

type Size = [number, number, number];
test('Santa Cruz: walk the cloisters and check the eight Manga channels against the published relief', async () => {
  const matrix = frameOf([-277.1, -201.8], 261.25, 0);
  const at = (x: number, z: number) => new Vector3(x, 0, z).applyMatrix4(matrix);
  for (const { id, year } of YEARS) {
    const level = (x: number, z: number) => { const p = at(x, z); return cruzLevel(p.x, p.z, year); };
    assert.equal(level(-24, -54), year < 1160 ? null : year < 1517 ? 20.23 : 20.22);
    assert.equal(cruzLevel(...mangaPlace(0, 0), year), year < 1533 ? null : 25.17);
    if (year >= 1535) assert.equal(level(-30, -84), year < 1935 ? 24.075 : 24.1);
    assert.equal(level(0, 18), null);
    if (year < 1533) continue;
    const ground = await groundOf('public/' + id + '/dem/14', 400);
    for (const grid of [96, 128, 192]) {
      const land = drawnGround(ground, grid);
      for (const s of [-1, 1]) for (const t of [-1, 1]) for (const across of [true, false]) {
        const arms = poolArms(year), end = across ? arms.south : t > 0 ? arms.west : arms.east;
        for (let d = 3.1; d <= end - 0.35; d += 0.25) for (const w of [1.46, 2.75, 4.04]) {
          const [x, z] = mangaPlace(s * (across ? d : w), t * (across ? w : d));
          // since 1957 the whole court is left out of the hillside: mangaCuts
          if (year < COURT.from) assert.ok(land(x, z) < 24.2, `terrain in water, ${year} grid ${grid} at ${x},${z}: ${land(x, z)}`);
        }
      }
    }
  }
});
type Look = Monument['look'];
/** Every state a volume is seen in: its name in the table of volumes (or a size of its own), its kind, look, and a year. */
const STATES: [VolumeName | Size, string, Look, number][] = [
  ['alcacova', 'alcacova', {}, 1000], ['alcacovaTowers', 'alcacova', { state: 'towers' }, 1660], ['royalPalace', 'royalPalace', { state: 'emiral' }, 1000], ['royalPalace', 'royalPalace', { state: 'first' }, 1185], ['royalPalace', 'royalPalace', { state: 'royal' }, 1500], ['royalPalaceNew', 'royalPalace', { state: 'manueline' }, 1660],
  ['seVelha', 'seVelha', {}, 1185], ['seVelha', 'seVelha', {}, 1777], ['seVelha', 'seVelha', {}, 2026], ['portaEspeciosa', 'portaEspeciosa', {}, 1660], ['seVelhaCloister', 'seVelhaCloister', {}, 1500], ['seVelhaCloister', 'seVelhaCloister', {}, 2026],
  ['seVelhaPress', 'seVelhaCloister', { state: 'press' }, 1777], ['seVelhaPress', 'seVelhaCloister', { state: 'upper' }, 1660], ['seVelhaSacristy', 'seVelhaSacristy', {}, 1660], ['seVelhaSacristyEnd', 'seVelhaSacristy', { state: 'end' }, 2026], ['seVelhaTerrace', 'seVelhaTerrace', {}, 1660], ['seVelhaTerrace', 'seVelhaTerrace', {}, 1500], ['seVelhaTerrace', 'seVelhaTerrace', {}, 1873], ['seVelhaTerrace', 'seVelhaTerrace', {}, 1777], ['seVelhaWaxHouse', 'seVelhaWaxHouse', {}, 1873], ['seVelha', 'seVelha', {}, 1500], ['seVelha', 'seVelha', {}, 1660], ['seVelhaSpire', 'seVelhaSpire', {}, 1500], ['seVelhaSpire', 'seVelhaSpire', {}, 1660], ['seVelha', 'seVelha', {}, 1873], [[12, 12, 36.3], 'seVelhaTower', {}, 1660], [[12, 12, 21.2], 'seVelhaTower', {}, 1873],
  ['santaCruz', 'santaCruz', { state: 'romanesque' }, 1185], ['santaCruz', 'santaCruz', {}, 1660], ['santaCruzCloister', 'santaCruzCloister', { state: 'romanesque' }, 1185], ['santaCruzCloister', 'santaCruzCloister', {}, 1660], ['santaCruzRelics', 'santaCruzRelics', {}, 1777],
  ['santaCruzArch', 'santaCruzArch', {}, 1873], ['santaCruzRanges', 'santaCruzRanges', {}, 1660], ['santaCruzTowerFirst', 'santaCruzTower', { body: 'first' }, 1185], ['santaCruzTower', 'santaCruzTower', { body: 'castle' }, 1500],
  ['santaCruzTower', 'santaCruzTower', { body: 'castle' }, 1777], ['santaCruzTowerWest', 'santaCruzTower', { body: 'west' }, 1660], ['santaCruzBellsFirst', 'santaCruzTower', { bells: '1530' }, 1660], ['santaCruzBells', 'santaCruzTower', { bells: '1758' }, 1934],
  ['mangaGarden', 'mangaGarden', {}, 1660], ['mangaRanges', 'mangaRanges', {}, 1660], ['mangaNorth', 'mangaRanges', { wing: 'north' }, 1660],
  ['santaClaraVelha', 'santaClaraVelha', {}, 1500], ['santaClaraVelhaCloister', 'santaClaraVelhaCloister', {}, 1500], ['santaClaraVelhaCloister', 'santaClaraVelhaCloister', {}, 1660], ['santaClaraVelhaSmall', 'santaClaraVelhaSmall', {}, 1500], ['santaClaraVelhaDig', 'santaClaraVelhaCloister', { state: 'ruin' }, 2026],
  [[8.9, 14, 8], 'corpoDeDeus', undefined, 1500], [[13.2, 4.8, 1], 'corpoApron', undefined, 1500],
  [[9, 18, 8], 'parishChurch', { dress: 'romanesque', tower: 'none', apses: 1 }, 1000], [[15, 29, 13], 'parishChurch', { dress: 'romanesque', tower: 'left', apses: 3 }, 1185], [[14, 38, 11.5], 'parishChurch', { dress: 'romanesque', tower: 'left', apses: 1, aisles: true }, 1500],
  [[13.5, 23.5, 15], 'parishChurch', { dress: 'gothic', tower: 'none', apses: 1 }, 1660], [[24.1, 32.5, 16], 'parishChurch', { dress: 'baroque', tower: 'twin', apses: 1 }, 1777],
  [[60, 55, 13], 'monastery', { dress: 'gothic' }, 1500], [[44, 46, 12], 'monastery', { dress: 'baroque', church: 'right' }, 1777], [[40, 34, 10], 'monastery', { church: 'back' }, 1500], [[40, 34, 10], 'monastery', { church: 'front' }, 1500],
  [[8.5, 6.5, 14], 'towerHouse', { roof: true }, 1660], [[8.5, 6.5, 14], 'towerHouse', { roof: true, door: 'manueline' }, 1660], [[29, 28, 15.7], 'subRipasLower', {}, 1660], [[20.6, 21.6, 13.5], 'subRipasUpper', {}, 1777],
  [[6.4, 6.4, 20], 'bellTower', {}, 1185], [[28, 42, 15], 'mosque', {}, 1000], [[24, 18, 7], 'baths', {}, 1000], [[10, 13, 8.5], 'synagogue', {}, 1185], [[7, 7, 9], 'windmill', {}, 1777], [[12, 8, 6], 'watermill', {}, 1660],
];
const slope = (x: number, z: number) => 0.05 * x - 0.04 * z, flat = () => 0;
const entry = (volume: VolumeName | Size, kind: string, look: Look, change: Partial<Monument> = {}): Monument => ({ id: 'it', kind, site: 'it', from: 0, trust: 'guess', source: 'guess: a test', ...(typeof volume === 'string' ? placed(volume) : { at: [0, 0], turn: 0, size: volume }), look, ...change });
/** Every triangle of a building, nine numbers each, and the names of what it is made of. */
function drawn(it: Monument, detail: 0 | 1 | 2, year: number, land: (x: number, z: number) => number = slope) {
  const kit = new MeshKit(); MEDIEVAL[it.kind](kit, it, land, detail, year);
  const parts = kit.finish(), all: number[] = [];
  for (const geometry of parts.values()) { const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return { all, parts, names: [...parts.keys()] };
}
const named = ([volume, kind, look, year]: (typeof STATES)[number], detail: number) => `${typeof volume === 'string' ? volume : kind} ${JSON.stringify(look)} ${year}, detail ${detail}`;
/** Runs a check over every state at every detail and names all that fail at once. */
const each = (check: (state: (typeof STATES)[number], detail: 0 | 1 | 2, amiss: (what: string) => void) => void) => { const list: string[] = []; for (const state of STATES) for (const detail of [0, 1, 2] as const) check(state, detail, (what) => list.push(`${named(state, detail)}: ${what}`)); assert.deepEqual(list, []); };

test('every kind asked of the Middle Ages is here and every one is tried', () => {
  const kinds = ['alcacova', 'royalPalace', 'mosque', 'seVelha', 'seVelhaCloister', 'portaEspeciosa', 'parishChurch', 'monastery', 'santaCruz', 'santaCruzCloister', 'santaCruzTower', 'mangaGarden', 'santaClaraVelha', 'santaClaraVelhaCloister', 'towerHouse', 'baths', 'synagogue', 'windmill', 'watermill'];
  assert.deepEqual(kinds.filter((kind) => !MEDIEVAL[kind]), []);
  const tried = new Set(STATES.map((s) => s[1])); assert.deepEqual(Object.keys(MEDIEVAL).filter((kind) => !tried.has(kind)), []);
  const volumes = new Set(STATES.map((s) => s[0])); assert.deepEqual(Object.keys(VOLUMES).filter((name) => !volumes.has(name as VolumeName)), []);
});

/** What the most careful models may take: the old cathedral is looked at from two metres. */
const SHARE: Record<string, number[]> = { seVelha: [50000, 8000, 1500], seVelhaCloister: [19000, 3000, 300], /* by its measured brief, part by part */ santaCruz: [45000, 8000, 1500], santaCruzCloister: [15000, 4000, 300] };
test('whole numbers, known materials, feet in the ground, no more triangles than its share', () => {
  each(([volume, kind, look, year], detail, amiss) => {
    const { all, names } = drawn(entry(volume, kind, look), detail, year), n = all.length / 9, strange = names.filter((m) => !PALETTE[m]);
    if (!all.every(Number.isFinite)) amiss('not a number'); if (strange.length) amiss(`no such colour: ${strange}`);
    if (volume === 'santaClaraVelhaDig' && detail === 2) return; // foundations are not seen from far off
    if (!(n > 8 && n <= (SHARE[kind] ?? [15000, 3000, 300])[detail])) amiss(`${n} triangles`);
    if (volume !== 'seVelhaPress' && volume !== 'seVelhaSpire' && !(bounds(all, 1)[0] < -0.3)) amiss(`hangs at ${bounds(all, 1)[0]}`); // the press is a storey on the cloister, the needle stands on the crossing
  });
});

// The palace gate and the cathedral terrace bring their own approach
// outside the walls. Verify those points against the walking surfaces.
function onApproach(it: Monument, year: number, material: string, x: number, y: number, z: number) {
  const { kind } = it;
  if (kind === 'alcacova' && year === 1000 && material === 'stoneOld') {
    const point = complexPoint(kind, it, x, y, z);
    return gateTreads.some(
      (step) =>
        (Math.abs(point.y - step.y) < 0.001 || Math.abs(point.y + 3.6) < 0.001) &&
        gateBox(-step.w, step.w, 0, step.d).some(([a, b]) => Math.hypot(point.x - a, point.z - b) < 0.001),
    );
  }
  if (kind === 'seVelhaTerrace' && year >= 1600 && year < 1800 && material === 'paving') {
    const { x: a, y: height, z: b } = complexPoint(kind, it, x, y, z);
    return (
      [0, 2, 7.5].some(
        (d) =>
          Math.min(Math.abs(a + 5.2 + d), Math.abs(a - 6.1 - d)) < 0.001 &&
          Math.min(Math.abs(b - 9.8 + d), Math.abs(b - 13.43 - d)) < 0.001,
      ) && Math.abs(height - greatFoot(a, b, -1.1)) < 0.001
    );
  }
  return false;
}

test('a volume keeps to its outline and its height', () => {
  // what may stand out of it, metres: [left, right, back, front], where that is more than eaves, props and steps
  const more: Record<string, number[]> = { /* its steps in the street */ portaEspeciosa: [2.8, 2.8, 2.9, 3.4], seVelha: [2.8, 2.8, 2.9, 6], seVelhaCloister: [5, 1, 1, 5.5], seVelhaTerrace: [2.8, 2.8, 2.9, 3.8], /* the sacristy on the right, the chapter house behind until 1731, the first church's chapels */ santaCruz: [3.2, 11.2, 9, 1.5], windmill: [4, 4, 4, 4], watermill: [2, 2, 5.5, 1], towerHouse: [1, 1, 1, 8.5], /* the stair of the south range down to the valley floor */ santaCruzTower: [2.8, 2.8, 2.9, 3.5], /* the eight pools round it */ mangaGarden: [7.4, 7.4, 7.4, 7.4] };
  each(([volume, kind, look, year], detail, amiss) => {
    const it = entry(volume, kind, look), { all, parts } = drawn(it, detail, year, flat); if (!all.length) return;
    const [w, d, h] = it.size, [l, r, b, f] = more[kind] ?? [2.8, 2.8, 2.9, 2.6], [x0, x1] = bounds(all, 0), [z0, z1] = bounds(all, 2), top = bounds(all, 1)[1];
    const inBounds = (x:number,z:number) => x > -w/2-l && x < w/2+r && z > -d-b && z < f;
    const outside = !inBounds(x0,z0) || !inBounds(x1,z1);
    if (outside && [...parts].some(([name,geometry])=>{
      const p=geometry.getAttribute('position');
      for(let i=0;i<p.count;i++) {
        const x=p.getX(i),z=p.getZ(i);
        if (!inBounds(x,z) && !onApproach(it,year,name,x,p.getY(i),z)) return true;
      }
      return false;
    })) amiss(`x ${x0.toFixed(1)} … ${x1.toFixed(1)}, z ${z0.toFixed(1)} … ${z1.toFixed(1)} of ${w} × ${d}`);
    // (the bells of the cloister's gable hang above it since 1900; earlier states of a volume may be lower than the last; the church had a needle for its dome, a volume of its own)
    if (typeof volume === 'string' && !(top < h + (volume === 'seVelhaCloister' ? 7.3 : 2.1) && (top > h - 5.5 || look?.state || volume === 'seVelhaTerrace' || (volume === 'seVelha' && year < 1711 && top > (year < 1230 ? 16 : 22))))) amiss(`${top.toFixed(1)} high of ${h}`);
  });
});

test('closed from every side: nobody looks into a volume from outside, whatever stands beside it in its year', () => {
  const sides = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0.001], [1, 0.7, 1], [-1, 0.7, 1], [1, 0.7, -1], [-1, 0.7, -1]] as const;
  each(([volume, kind, look, year], detail, amiss) => {
    const { all } = drawn(entry(volume, kind, look), detail, year, flat); if (!all.length) return;
    for (const dir of sides) {
      if (kind === 'portaEspeciosa' && dir[2] < 0) continue; // it never leaves the church's wall
      const share = holes(all, dir); if (share > (kind === 'portaEspeciosa' ? 0.03 : [0.01, 0.01, 0.03][detail])) amiss(`${(share * 100).toFixed(1)}% of it is seen from inside, looked at from ${dir}`);
    }
  });
});

/** The corners of what is drawn, in the town's metres. */
function inTown(it: Monument, year: number, detail: 0 | 1 | 2 = 1) {
  const floor = it.floor ?? 20, land = () => 20 - floor;
  const { all } = drawn({ ...it, floor }, detail, year, land), frame = frameOf(it.at, it.turn, floor), out: number[] = [], p = new Vector3();
  for (let i = 0; i < all.length; i += 3) { p.set(all[i], all[i + 1], all[i + 2]).applyMatrix4(frame); out.push(p.x, p.y, p.z); }
  return [0, 1, 2].map((axis) => bounds(out, axis));
}
test('numbers rounded or a little off in the data move nothing in the town', () => {
  for (const [volume, kind, look, year] of [['seVelha', 'seVelha', {}, 2026], ['portaEspeciosa', 'portaEspeciosa', {}, 1660], ['santaCruzCloister', 'santaCruzCloister', {}, 1660], ['mangaGarden', 'mangaGarden', {}, 1660]] as const) {
    const right = entry(volume, kind, look), off = { ...right, at: [right.at[0] + 3.1, right.at[1] - 2.4] as [number, number], turn: right.turn + 1.3, floor: (right.floor ?? 20) + 0.7 };
    const a = inTown({ ...right, floor: right.floor ?? 20 }, year), b = inTown(off, year);
    for (const axis of [0, 1, 2]) for (const end of [0, 1]) if (axis !== 1 || end) assert.ok(Math.abs(a[axis][end] - b[axis][end]) < 0.06, `${volume}: axis ${axis} from ${a[axis][end]} to ${b[axis][end]}`);
  }
});

test('volumes of one complex run into each other, never short of one another', () => {
  const near = (small: VolumeName, large: VolumeName) => { const s = VOLUMES[small], l = VOLUMES[large]; return { s: [s.front[0] - s.size[0] / 2, s.front[1] - s.size[1], s.front[0] + s.size[0] / 2, s.front[1]], l: [l.front[0] - l.size[0] / 2, l.front[1] - l.size[1], l.front[0] + l.size[0] / 2, l.front[1]] }; };
  for (const [small, large] of [['royalPalace', 'alcacova'], ['seVelhaSacristy', 'seVelha'], ['seVelhaTerrace', 'seVelha'], ['santaCruzRelics', 'santaCruz'], ['santaCruzCloister', 'santaCruz'], ['santaCruzRanges', 'santaCruzCloister'], ['mangaRanges', 'santaCruzCloister'], ['santaClaraVelhaCloister', 'santaClaraVelha'], ['santaClaraVelhaSmall', 'santaClaraVelhaCloister']] as const) {
    const { s, l } = near(small, large), over = Math.min(Math.min(s[2], l[2]) - Math.max(s[0], l[0]), Math.min(s[3], l[3]) - Math.max(s[1], l[1]));
    assert.ok(over >= 0.2, `${small} stands ${(-over).toFixed(1)} m away from ${large}`);
  }
});

test('Santa Clara sinks into the silt while its own floor stays where it was laid', () => {
  const it = entry('santaClaraVelha', 'santaClaraVelha', {}), top = (ground: number) => { const floor = ground, { all } = drawn({ ...it, floor }, 0, 1873, flat); return bounds(all, 1)[1] + floor; };
  assert.ok(Math.abs(top(13) - top(19.1)) < 0.02, 'its ridge is no higher over the sea when the land has risen');
});

test('the entries of the town stand where the measured complexes have them', () => {
  const file = new URL('../data/monuments.json', import.meta.url); if (!existsSync(file)) return;
  const read = JSON.parse(readFileSync(file, 'utf8')) as Monument[] | { monuments: Monument[] }, all = Array.isArray(read) ? read : read.monuments, off: string[] = [];
  for (const it of all) {
    const name = STATES.find(([volume, kind, look]) => typeof volume === 'string' && kind === it.kind && (['state', 'wing', 'body', 'bells'] as const).every((k) => (look?.[k] ?? '') === (it.look?.[k] ?? '')))?.[0] ?? (it.kind in VOLUMES ? it.kind : undefined);
    if (typeof name !== 'string') continue;
    const p = placed(name as VolumeName), far = Math.hypot(it.at[0] - p.at[0], it.at[1] - p.at[1]), turned = Math.abs(((it.turn - p.turn) % 360 + 540) % 360 - 180);
    if (far > 10 || turned > 5) off.push(`${it.id}: ${far.toFixed(1)} m and ${turned.toFixed(1)}° from ${name}`);
    if (p.floor !== undefined && it.floor !== p.floor) off.push(`${it.id}: its floor at ${it.floor}, ${name}'s at ${p.floor}`);
  }
  assert.deepEqual(off, []);
});

test("the steps of the old cathedral's west door run straight out from it, in every time", () => {
  const land = (x: number, z: number) => -2.2 + 0.12 * x - 0.13 * z;
  const treads = (kind: string, year: number) => {
    // the tops of the steps out before the west wall: how wide and how far out
    const kit = new MeshKit(),
      it = {
        id: kind,
        kind,
        at: [0, 0],
        turn: 0,
        size: placed(kind as VolumeName).size,
        from: 1000,
        trust: 'known',
        source: 'a test',
      } as unknown as Monument;
    MEDIEVAL[kind](kit, it, land, 0, year);
    const list: { half: number; out: number; y: number; central: boolean }[] = [],
      all = kit.finish(),
      g = all.get(year >= 1933 ? 'stoneSeStep' : 'stoneOld');
    if (!g) return list;
    const p = g.getAttribute('position');
    for (let i = 0; i + 2 < p.count; i += 3) {
      const ys = [0, 1, 2].map((k) => p.getY(i + k)),
        zs = [0, 1, 2].map((k) => p.getZ(i + k)),
        xs = [0, 1, 2].map((k) => p.getX(i + k));
      if (
        Math.max(...ys) - Math.min(...ys) < 1e-6 &&
        ys[0] < 0.01 &&
        Math.min(...zs) > -0.1 &&
        Math.max(...zs) > 0.1
      )
        list.push({
          half: Math.max(...xs.map(Math.abs)),
          out: Math.max(...zs),
          y: ys[0],
          central: Math.min(...xs) < 0 && Math.max(...xs) > 0,
        });
    }
    return list;
  };
  for (const [year, half, from, to] of [
    [1185, 3.4, 10, 25],
    [1660, 4.75, 7, 7],
    [1873, 4.75, 7, 7],
    [1934, 2.35, 14, 15],
    [2026, 2.35, 14, 15],
  ] as const) {
    const faces = treads('seVelha', year);
    const all = faces.filter((s) => s.central),
      tops = new Set(all.map((s) => s.y.toFixed(2)));
    for (const s of faces)
      if (!s.central) {
        // The side returns wrap around the riser on the crossfall.
        assert.ok(s.half <= half + (RETURN_LIMIT + 1) * RETURN_RUN + 0.01);
      }
    assert.ok(
      all.every((s) => s.half <= half + 0.01),
      `${year}: as wide as ${Math.max(...all.map((s) => s.half))}`,
    );
    assert.ok(tops.size >= from && tops.size <= to, `${year}: ${tops.size} steps`);
    const down = [...all].sort((a, b) => a.out - b.out);
    for (let i = 1; i < down.length; i++)
      assert.ok(down[i].y <= down[i - 1].y + 1e-6, `${year}: a step goes up again`);
  }
});

test('Santa Cruz by its measured brief: heights, and what stands before its door in which year', () => {
  const top = (volume: VolumeName, look: Look, year: number) => bounds(drawn(entry(volume, volume, look), 0, year, flat).all, 1)[1];
  assert.ok(Math.abs(top('santaCruz', undefined, 2026) - 27.84) < 0.15, `the great cross ends at ${top('santaCruz', undefined, 2026)}`);
  assert.ok(Math.abs(top('santaCruzRelics', undefined, 2026) - 27.04) < 0.3, `the hall of the relics at ${top('santaCruzRelics', undefined, 2026)}`);
  const rows = readCity().monuments, there = (id: string) => [1185, 1500, 1660, 1777, 1873, 1934, 2026].filter((y) => stands(rows.find((m: { id: string }) => m.id === id)!, y));
  assert.deepEqual(there('santa-cruz-arch'), [1873, 1934, 2026]); assert.deepEqual(there('santa-cruz-pit'), [1873, 1934]); assert.deepEqual(there('santa-cruz-hollow'), [2026]);
  assert.deepEqual(there('santa-cruz-walls'), [1185, 1500]); assert.deepEqual(there('santa-cruz-first'), [1185, 1500]);
  // the little bronze cross stands on the gate's crown in every photograph, of 1869, 2015, 2017, 2018 and 2026; the monastery's front lost its porch and columns before the photograph of 1869; its tall block had its eaves near the church's fourth string course
  assert.ok(Math.abs(top('santaCruzArch', undefined, 1873) - 9.415) < 0.05 && Math.abs(top('santaCruzArch', undefined, 2026) - 9.415) < 0.05);
  const shafts = (year: number) => drawn(entry('santaCruzRanges', 'santaCruzRanges', undefined), 0, year, flat).all.length; assert.ok(shafts(1873) < shafts(1777)); assert.ok(top('santaCruzRanges', undefined, 1873) > 19.5);
});

test('Santa Cruz: the cut corner faces the church and Manga, and the later wings rise above the garden', () => {
  const court = entry('santaCruzCloister', 'santaCruzCloister', undefined);
  // The rim centre in volume coordinates, from the church-level plan.
  for (const year of [1660, 1777, 1873, 1934, 2026]) {
    const { all } = drawn(court, 0, year, flat);
    // placed() rounds the map position and bearing. Allow 5 cm in plan.
    const rim = new Set<string>();
    for (let i = 0; i < all.length; i += 3) {
      const x = all[i] - 8.19, z = all[i + 2] + 28.475;
      if (Math.abs(all[i + 1] - 0.78) < 0.001 && Math.abs(Math.hypot(x, z) - 0.67) < 0.05) rim.add(`${x},${z}`);
    }
    assert.equal(rim.size, 16, `missing south-east basin in ${year}`);
    assert.ok(all.length / 9 <= 15000);
  }
  for (const [v, look] of [['mangaNorth', { wing: 'north' }], ['mangaRanges', undefined]] as const) {
    const it = entry(v, 'mangaRanges', look);
    const height = (y: number) => bounds(drawn(it, 0, y, flat).all, 1)[1];
    assert.ok(height(1873) > height(1777) + 2);
  }
});
