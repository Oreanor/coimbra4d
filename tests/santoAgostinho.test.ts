import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { AGOSTINHO_KINDS } from '../lib/town/monuments/santoAgostinho.ts';

const ALL = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind in AGOSTINHO_KINDS);
const at = (year: number) => ALL.filter((m) => m.from <= year && year < (m.to ?? Infinity)), ids = (year: number) => at(year).map((m) => m.id).sort();
const FIRST = 'capela-de-santo-agostinho-cerca-first', NOW = 'capela-de-santo-agostinho-cerca', WALK = 'cerca-de-santo-agostinho-walk';
/** The slope, coarse: 61 m under the terrace, falling to the market in the north. */
const land = (z: number) => z < -211 ? 61 + (z + 211) * 0.6 : 61;
function drawn(m: Monument, year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), to = (x: number, z: number): [number, number] => [m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz];
  AGOSTINHO_KINDS[m.kind](kit, m, (x, z) => land(to(x, z)[1]) - m.floor!, detail, year);
  const parts = kit.finish(), all: number[] = []; for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, z] = to(p.getX(i), p.getZ(i)); all.push(x, p.getY(i) + m.floor!, z); } }
  return { all, names: [...parts.keys()] };
}

test('the chapel comes in the 18th century, loses its saint, and the walk ends with the slide of 2026', () => {
  for (const y of [1500, 1660]) assert.deepEqual(ids(y), []);
  for (const y of [1777, 1873, 1934]) assert.deepEqual(ids(y), [FIRST, WALK].sort());
  assert.deepEqual(ids(2026), [NOW]);
  const top = (id: string, y: number) => { const { all } = drawn(ALL.find((m) => m.id === id)!, y, 0); return Math.max(...all.filter((_, i) => i % 3 === 1)); };
  assert.ok(top(FIRST, 1873) - top(NOW, 2026) > 1.2, 'no figure on the gable now');
});

test('the stair with balusters is of the 19th century', () => {
  const m = ALL.find((o) => o.id === FIRST)!, south = (y: number) => Math.max(...drawn(m, y, 0).all.filter((_, i) => i % 3 === 2));
  assert.ok(south(1777) < -206.5, `${south(1777)}`); assert.ok(south(1873) > -204.5, `${south(1873)}`);
});

test('it stands on its outline, faces west down the walk, and the walk ends at its door', () => {
  const outline = [[37.1, -207.7], [43.5, -208.6], [42.1, -215.9], [36.2, -215]], { all } = drawn(ALL.find((m) => m.id === FIRST)!, 1777, 0);
  for (const [i, most] of [[0, [35, 44.6]], [2, [-217.3, -206.4]]] as const) { const v = all.filter((_, k) => k % 3 === i); assert.ok(Math.min(...v) > most[0] && Math.max(...v) < most[1], `${Math.min(...v)} ${Math.max(...v)}`); }
  const m = ALL.find((o) => o.id === NOW)!, w = ALL.find((o) => o.id === WALK)!, mid = [(outline[0][0] + outline[3][0]) / 2, (outline[0][1] + outline[3][1]) / 2]; assert.ok(Math.hypot(m.at[0] - mid[0], m.at[1] - mid[1]) < 0.5);
  const a = w.turn * Math.PI / 180, L = w.size[0] / 2, end = [w.at[0] + Math.cos(a) * L + Math.sin(a) * -2.2, w.at[1] + Math.sin(a) * L - Math.cos(a) * -2.2]; assert.ok(Math.hypot(end[0] - m.at[0], end[1] - m.at[1]) < 2.5, `${end}`);
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const year of [1777, 1873, 1934, 2026]) for (const [detail, most] of [[0, 6500], [1, 1500], [2, 300]] as const) {
    let n = 0; for (const m of at(year)) {
      const { all, names } = drawn(m, year, detail); n += all.length / 9; assert.ok(all.length > 0 && all.every(Number.isFinite), `${m.id}, detail ${detail}`); for (const name of names) assert.ok(name in PALETTE, `${m.id}: ${name}`);
      let low = Infinity; for (let i = 0; i < all.length; i += 3) low = Math.min(low, all[i + 1] - land(all[i + 2])); assert.ok(low < -0.3, `${m.id} hangs ${low.toFixed(2)} m, detail ${detail}`);
    }
    assert.ok(n <= most, `${year}, detail ${detail}: ${Math.round(n)} triangles`);
  }
});
