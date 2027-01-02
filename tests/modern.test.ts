import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { MODERN } from '../lib/town/monuments/modern.ts';
import { CLARA, CLARA_PART, jesuitPlaces } from '../lib/town/monuments/modernChurches.ts';
import { forumPlaces } from '../lib/town/monuments/modernPalace.ts';
import { facade, front, PLAIN, placeOf, window } from '../lib/town/monuments/modernParts.ts';
import { palacePlaces } from '../lib/town/monuments/modernUniversity.ts';
import { PALETTE } from '../lib/town/palette.ts';

type Land = (x: number, z: number) => number;
type Size = readonly [number, number, number];
type Look = Monument['look'];
type Detail = 0 | 1 | 2;
/** Gathers what is amiss, so that one run names all of it. */
const list = () => { const wrong: string[] = []; return { ok: (good: boolean, say: string) => { if (!good) wrong.push(say); }, end: () => assert.deepEqual(wrong, []) }; };
const flat: Land = () => 0, slope: Land = (x, z) => 0.05 * x + 0.03 * z, MOST = [15000, 3000, 300] as const;

/** Every triangle of a building, nine numbers each, and the names of what it is made of. */
function drawn(kind: string, size: Size, detail: Detail, land: Land = flat, look: Look = {}, year = 1934, id = 'it') {
  const kit = new MeshKit();
  MODERN[kind](kit, { id, kind, at: [31, 17], turn: 0, size: [...size], from: 1500, trust: 'guess', source: 'guess: a test', look } as Monument, land, detail, year);
  const parts = kit.finish(), all: number[] = [];
  for (const geometry of parts.values()) { const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return { all, names: [...parts.keys()], n: all.length / 9 };
}
const bounds = (all: number[], axis: number) => { let a = Infinity, b = -Infinity; for (let i = axis; i < all.length; i += 3) { a = Math.min(a, all[i]); b = Math.max(b, all[i]); } return [a, b]; };

const P = palacePlaces(), F = forumPlaces(), J = jesuitPlaces();
/** One of each, about as large as they were. */
const ONE: Record<string, readonly [Size, Look?, number?]> = {
  university: [P.university.size], universityTower: [P.universityTower.size, { state: '1733' }], joanina: [P.joanina.size], viaLatina: [P.viaLatina.size], portaFerrea: [P.portaFerrea.size], saoMiguel: [P.saoMiguel.size],
  minervaStair: [P.minervaStair.size], observatory: [P.observatory.size], bishopsPalace: [F.bishopsPalace.size], loggia: [F.loggia.size], museum: [F.museum.size, {}, 2026], seNova: [J.seNova.size],
  college: [[60, 50, 13]], collegeChurch: [[17, 40, 21]], santaClaraNova: [CLARA_PART.size], saoFrancisco: [[116, 58.6, 25]], santaAna: [[95.5, 103, 17]], celas: [[70, 51, 15]], terrace: [[12, 15, 0.05]], vitoriaChapel: [[8.9, 14, 9]], doorway: [[2.6, 0.5, 4.2]], laboratory: [J.laboratory.size], hospital: [[60, 20, 14]], cityHall: [[48.2, 33.7, 21.5]],
  station: [[44, 118, 14]], bank: [[26, 22, 18]], market: [[43, 60, 6.4]], prison: [[90, 149, 40.7]], faculty: [[70, 40, 22]], school: [[50, 24, 12]], lawCourts: [[64.7, 48.7, 21.6]], marianos: [[110.7, 72, 18]], factory: [[50, 30, 9]], statue: [[4, 4, 7]], bandstand: [[8.8, 8.8, 11]],
  seminary: [[57.7, 63.3, 16.2]], seminaryChurch: [[20.2, 28.2, 23.5]], carmoChapel: [[6.2, 7.9, 7]], saoJose: [[43.6, 60.2, 42.4]], saoJoseFirst: [[8.8, 25, 16.2]],
  stadium: [[180, 110, 8]], office: [[40, 18, 24]],
};
/** How far things may run out of an entry's outline: steps before a door, eaves, a terrace. */
const OUT: Record<string, number> = { /* its terrace on the lane */ museum: 14.5, /* its raised yard and the end of its long range */ marianos: 6, /* the railing round its plot */ lawCourts: 12.5, /* the steps before its door with the globes of their two lamps, 9.19 m out (ticket 1214); its platform roofs are in its outline */ station: 9.2, /* the round yards at the end of the long wing */ prison: 20, joanina: 4.5, viaLatina: 9, /* its steps, 12.3 m out on the photograph alta-218 and more down a slope */ seNova: 13, celas: 9, market: 4, /* its many-sided roof over the wings */ seminaryChurch: 4, laboratory: 5, cityHall: 6, saoFrancisco: 7, santaClaraNova: 10, santaAna: 6, faculty: 8, observatory: 4 };
/** What leans on an older house with one side and has no wall of its own there: the gallery before the great hall. */
const LEANS: Record<string, string> = { viaLatina: 'z-' };

test('every kind of this family has its builder', () => { assert.deepEqual(Object.keys(MODERN).sort(), Object.keys(ONE).sort()); });

test('each keeps to its share of triangles, near and far', () => {
  const { ok, end } = list();
  for (const [kind, [size, look, year]] of Object.entries(ONE)) for (const detail of [0, 1, 2] as const) { const { n } = drawn(kind, size, detail, flat, look, year); ok(n > 4 && n <= MOST[detail], `${kind} detail ${detail}: ${n}`); }
  end();
});

test('each is of known materials, has its feet in the ground and keeps to its outline and height', () => {
  const { ok, end } = list();
  for (const [kind, [size, look, year]] of Object.entries(ONE)) for (const detail of [0, 1, 2] as const) {
    const { all, names } = drawn(kind, size, detail, slope, look, year), [w, d, h] = size, out = OUT[kind] ?? 3.5, [x0, x1] = bounds(all, 0), [y0, y1] = bounds(all, 1), [z0, z1] = bounds(all, 2), say = `${kind} detail ${detail}`;
    ok(names.every((name) => PALETTE[name]), `${say}: ${names}`);
    ok(all.every(Number.isFinite), say);
    ok(y0 < -0.3, `${say} hangs: ${y0}`);
    ok(x0 > -w / 2 - out && x1 < w / 2 + out && z0 > -d - out && z1 < out, `${say} runs out of its outline ${w} × ${d}: ${[x0, x1, z0, z1].map((v) => v.toFixed(1))}`);
    ok(x1 - x0 > w * 0.74 && z1 - z0 > d * 0.68, `${say} does not fill its outline ${w} × ${d}: ${(x1 - x0).toFixed(1)} × ${(z1 - z0).toFixed(1)}`);
    // (a chimney stands over its factory, a stair is no higher than its statue)
    ok(y1 < h * (kind === 'factory' ? 2.4 : 1.25) + 3 && y1 > h * 0.6, `${say}: ${y1.toFixed(1)} high for ${h}`);
  }
  end();
});

test('the general kinds take any size and any of their looks', () => {
  const { ok, end } = list();
  const LOOKS: Record<string, [Look[], Size[]]> = {
    college: [[{}, { dress: 'plain', floors: 2 }, { dress: 'baroque', floors: 3, courts: '2x1' }, { dress: 'renaissance', cloister: 'plain', door: false, crest: true }], [[20, 20, 9], [30, 60, 12], [111, 17, 16], [78, 62, 14], [24, 54, 11]]],
    collegeChurch: [[{}, { dress: 'plain' }, { dress: 'baroque', tower: 'both', dome: true }, { dress: 'renaissance', porch: true, tower: 'left' }], [[9, 20, 12], [17, 36, 19], [22, 47.5, 24]]],
    faculty: [[{}], [[30, 20, 14], [70, 40, 22], [140, 25, 24]]], office: [[{}], [[14, 12, 10], [40, 18, 30], [90, 60, 14]]],
    school: [[{}, { dress: 'old', floors: 3 }], [[16, 10, 8], [60, 20, 12], [80, 50, 11]]], hospital: [[{}, { dress: 'old', floors: 3 }, { dress: 'modern', floors: 10 }], [[25, 20, 13], [120, 30, 16], [151, 17, 38]]], factory: [[{}], [[20, 14, 7], [80, 40, 9]]], santaAna: [[{ state: 'barracks' }], [[103, 90, 13]]], seNova: [[{ state: 'nave' }], [[30, 61, 27]]], market: [[{ state: 'new' }], [[112, 22, 12.6]]], /* (its own yards run past the end of the long wing) */ prison: [[{ part: 'office' }], [[40, 18.3, 13]]], doorway: [[{ great: true }], [[5, 0.6, 8.4]]],
  };
  for (const [kind, [looks, sizes]] of Object.entries(LOOKS)) for (const look of looks) for (const size of sizes) for (const detail of [0, 1, 2] as const) {
    const { all, names, n } = drawn(kind, size, detail, slope, look, 1934), say = `${kind} ${JSON.stringify(look)} ${size} detail ${detail}`, [x0, x1] = bounds(all, 0), [z0, z1] = bounds(all, 2), [y0, y1] = bounds(all, 1);
    ok(n > 8 && n <= MOST[detail], `${say}: ${n}`); ok(all.every(Number.isFinite), say); ok(names.every((name) => PALETTE[name]), `${say}: ${names}`);
    ok(x0 > -size[0] / 2 - 4 && x1 < size[0] / 2 + 4 && z0 > -size[1] - 4 && z1 < Math.max(8, OUT[kind] ?? 0), `${say} runs out of its outline: ${[x0, x1, z0, z1].map((v) => v.toFixed(1))}`);
    ok(x1 - x0 > size[0] * 0.9 && z1 - z0 > size[1] * 0.9 && y0 < -0.3 && y1 > size[2] * 0.6 && y1 < size[2] * (kind === 'factory' ? 2.4 : 1.4) + 3, `${say}: ${(x1 - x0).toFixed(1)} × ${(z1 - z0).toFixed(1)} × ${y0.toFixed(1)}…${y1.toFixed(1)}`);
  }
  end();
});

test('nobody sees the back of a face: every look from outside meets the outer side of something', () => {
  const { ok, end } = list();
  for (const [kind, [size, look, year]] of Object.entries(ONE)) for (const detail of [1, 2] as const) {
    const { all } = drawn(kind, size, detail, flat, look, year), [x0, x1] = bounds(all, 0), [z0, z1] = bounds(all, 2), top = bounds(all, 1)[1]; let bad = 0, met = 0, where = '';
    // u, v across the look, w along it; from the front, the back, both sides and from above
    for (const [u, v, w, s] of [[0, 1, 2, 1], [0, 1, 2, -1], [2, 1, 0, 1], [2, 1, 0, -1], [0, 2, 1, 1]] as const) {
      if (LEANS[kind] === `${'xyz'[w]}${s > 0 ? '+' : '-'}`) continue;
      const [a0, a1] = u ? [z0, z1] : [x0, x1], [b0, b1] = v === 1 ? [0.2, top] : [z0, z1], U = 31, V = 13, near = new Float64Array(U * V).fill(-Infinity), right = new Uint8Array(U * V);
      const at = (i: number, j: number) => [a0 + (a1 - a0) * (i + 0.5137) / U, b0 + (b1 - b0) * (j + 0.4871) / V], sign = ((u + 1) % 3 === v ? 1 : -1) * s;
      for (let k = 0; k < all.length; k += 9) {
        const ax = all[k + u], ay = all[k + v], bx = all[k + 3 + u], by = all[k + 3 + v], cx = all[k + 6 + u], cy = all[k + 6 + v], area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (Math.abs(area) < 1e-7) continue;
        const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - a0) / (a1 - a0) * U - 1)), i1 = Math.min(U - 1, Math.ceil((Math.max(ax, bx, cx) - a0) / (a1 - a0) * U)), j0 = Math.max(0, Math.floor((Math.min(ay, by, cy) - b0) / (b1 - b0) * V - 1)), j1 = Math.min(V - 1, Math.ceil((Math.max(ay, by, cy) - b0) / (b1 - b0) * V));
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
          const [p, q] = at(i, j), m = ((bx - p) * (cy - q) - (by - q) * (cx - p)) / area, l = ((cx - p) * (ay - q) - (cy - q) * (ax - p)) / area, r = 1 - m - l; if (m < 0 || l < 0 || r < 0) continue;
          const d = (m * all[k + w] + l * all[k + 3 + w] + r * all[k + 6 + w]) * s, o = j * U + i, good = area * sign > 0;
          // two faces in one place: the one turned to us is the one that is seen
          if (d > near[o] + 1e-4 || (good && d > near[o] - 1e-4)) { near[o] = Math.max(d, near[o]); right[o] = good ? 1 : 0; }
        }
      }
      for (let o = 0; o < U * V; o++) if (near[o] > -Infinity) { met++; if (!right[o]) { bad++; where ||= `${'xyz'[w]}${s > 0 ? '+' : '-'} ${at(o % U, Math.floor(o / U)).map((t) => t.toFixed(1))}`; } }
    }
    ok(bad <= met * 0.004, `${kind} detail ${detail}: ${bad} of ${met} looks go through a wall, first ${where}`);
  }
  end();
});

test('where a wall has a row of its own under the floor, no cellar windows are drawn over it', () => {
  const glass = (rows: Parameters<typeof front>[5]) => { const kit = new MeshKit(); front(facade(kit, 0, 0, 0, 1), -2, 2, -9, 4, rows, PLAIN, 0, { n: 1, land: () => -8 }); const p = kit.finish().get('glass')!.getAttribute('position'), y = new Set<string>(); for (let i = 0; i < p.count; i += 6) { let a = Infinity, b = -Infinity; for (let k = 0; k < 6; k++) { a = Math.min(a, p.getY(i + k)); b = Math.max(b, p.getY(i + k)); } y.add(`${a.toFixed(1)}…${b.toFixed(1)}`); } return [...y].sort(); };
  assert.deepEqual(glass([]), ['-3.0…-1.7', '-6.4…-5.1']); assert.deepEqual(glass([window(-3.4, 2.1, 0.7)]), ['-3.4…-1.3', '-6.4…-5.1']);
});

test('the same building twice is the same building', () => {
  for (const [kind, [size, look, year]] of Object.entries(ONE)) assert.deepEqual(drawn(kind, size, 0, slope, look, year).all, drawn(kind, size, 0, slope, look, year).all, kind);
});

test('the volumes of a measured complex stand in the town where its plan has them', () => {
  const file = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], where: Record<string, { at: readonly number[]; turn: number; floor: number }> = {
    university: P.university, viaLatina: P.viaLatina, portaFerrea: P.portaFerrea, saoMiguel: P.saoMiguel, joanina: P.joanina, universityTower: P.universityTower, minervaStair: P.minervaStair, observatory: P.observatory,
    bishopsPalace: F.bishopsPalace, loggia: F.loggia, museum: F.museum, seNova: J.seNova, laboratory: J.laboratory, santaClaraNova: placeOf(CLARA, CLARA_PART),
  };
  for (const it of file) {
    const w = where[it.kind]; if (!w) continue;
    assert.ok(Math.hypot(it.at[0] - w.at[0], it.at[1] - w.at[1]) < 0.35 && Math.abs(it.turn - w.turn) < 0.35, `${it.id} stands at ${it.at} turned ${it.turn}, its plan has ${w.at} and ${w.turn}`);
    // (the palace stands round a court that falls away, so its volumes have each a floor of their own; but the plan's, or their joints gape)
    assert.equal(it.floor, w.floor, `${it.id}: its floor`);
  }
});
