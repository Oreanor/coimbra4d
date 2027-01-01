import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { BUSHES, GRASS, ISLAND, MARKER, ROOF, SHELTER_POSTS, STRIP } from '../lib/town/monuments/ameiasIsland.ts';
import { BED, CELAS_KERBS } from '../lib/town/monuments/celasBed.ts';
import { CROSS_TOP } from '../lib/town/monuments/celasCross.ts';
import { BRIDGE, BRIDGE_LAMPS, REFUGE } from '../lib/town/monuments/portagemGarden.ts';
import { BOLLARD, BOLLARDS, DISC } from '../lib/town/monuments/portagemPosts.ts';
import { LAMP_ARM, TRAIN, trainsIn, tramsIn } from '../lib/town/monuments/tram1960.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';

// The island of the tram stop before the station and the open square of Cruz de Celas in 1960: sites/coimbra-timeline/dossiers/year-1960/stops.md
type Lives = { from?: number; to?: number };
const read = <T>(name: string): (T & Lives)[] => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')), in1960 = (m: Lives) => (m.from ?? 0) <= 1960 && (m.to ?? 9999) > 1960;
const streets = read<Street>('streets').filter(in1960), monuments = read<Monument>('monuments'), item = (id: string) => monuments.find((m) => m.id === id)!;
const inside = (ring: readonly P[], [x, z]: P) => ring.reduce((odd, [a, b], i) => { const [c, d] = ring[(i + 1) % ring.length]; return b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a ? !odd : odd; }, false);
const away = (line: readonly P[], p: P) => pathOf([...line] as P[]).nearest(p).away;
const tracks = (id: string) => tramsIn(streets.find((s) => s.id === id)!, 1960).map((s) => s.line as P[]);
const draw = (id: string, detail: Detail) => { const it = item(id), kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, 1960); return kit.finish(); };

test('the island lies between the tram and the railway and clear of both', () => {
  const tram = [...tracks('largo-das-ameias'), ...tracks('avenida-emidio-navarro-oeste-1954')], train = trainsIn(streets.find((s) => s.id === 'avenida-emidio-navarro-oeste-1954')!, 1960).map((s) => s.line as P[]);
  for (const p of ISLAND) { assert.ok(Math.min(...tram.map((l) => away(l, p))) > 2.2, `tram ${p}`); assert.ok(Math.min(...train.map((l) => away(l, p))) > 2.6, `railway ${p}`); }
  const square = streets.find((s) => s.id === 'avenida-emidio-navarro-oeste-1954')!.line as P[];
  for (const p of ISLAND.slice(0, 3)) assert.ok(inside(square, p), `asphalt round ${p}`);
});

test('posts, bushes and the marker stand on the island, the bushes on its grass', () => {
  for (const p of [...SHELTER_POSTS, MARKER, ...BUSHES.map((b) => b.at)]) assert.ok(inside(ISLAND, p), `${p}`);
  for (const { at } of BUSHES) assert.ok(inside(GRASS, at), `bush ${at}`);
  const trees = read<{ id: string; at: P[] }>('greens').find((g) => g.id === 'ameias-island-trees-1954')!; for (const p of trees.at) assert.ok(inside(GRASS, p), `tree ${p}`);
});

test('the roof of the stop is 10.5 m long and as high as on the card', () => {
  const long = ROOF.step * (ROOF.posts - 1) + ROOF.ends[0] + ROOF.ends[1]; assert.ok(Math.abs(long - 10.5) < 0.1);
  const p = draw('ameias-island-1954', 0).get('lead')!.getAttribute('position'); let low = 9, high = 0; for (let i = 0; i < p.count; i++) { low = Math.min(low, p.getY(i)); high = Math.max(high, p.getY(i)); }
  assert.ok(low > 2.1 && high < 2.9 && high - low > 0.2, `${low} ${high}`);
});

test('both are drawn at every distance in known colours and have no text', () => {
  for (const id of ['ameias-island-1954', 'celas-bed-1956', 'portagem-posts-1954']) for (const detail of [0, 1, 2] as Detail[]) { const parts = draw(id, detail); assert.ok(parts.size || id === 'portagem-posts-1954' && detail === 2, id); for (const key of parts.keys()) assert.ok(key in PALETTE, `${id} ${key}`); }
});

test('the bed of the cross lies between the two tracks, no kerb of the square comes near a car', () => {
  const lines = [...tracks('largo-da-cruz-de-celas'), ...tracks('rua-augusto-rocha')], cross = item('cruz-de-celas-1956');
  const a = cross.turn! * Math.PI / 180; assert.ok(Math.hypot(cross.at[0] - Math.sin(a) * 1.32 - BED.at[0], cross.at[1] + Math.cos(a) * 1.32 - BED.at[1]) < 0.1, 'the cross stands in the middle of its bed'); assert.ok(Math.min(...lines.map((l) => away(l, BED.at))) > BED.ring + 1.3);
  // on the card each track runs 2.6 m from its kerb
  assert.ok(Math.abs(away(CELAS_KERBS[0].kerb, [1066, -496]) - 2.55) < 0.4);
  for (const { kerb } of CELAS_KERBS) for (const p of kerb) assert.ok(Math.min(...lines.map((l) => away(l, p))) > 1.5, `${p}`);
  const square = streets.find((s) => s.id === 'largo-da-cruz-de-celas-aberto')!; assert.ok(inside(square.line as P[], BED.at)); assert.ok(!streets.some((s) => s.id === 'largo-da-cruz-de-celas-hoje'));
});

test('the cross has one place in every year', () => {
  const all = monuments.filter((m) => m.kind === 'celasCross' && m.site === 'cruz-de-celas');
  for (const year of [1700, 1934, 1955, 1956, 1960, 1974, 1975, 2026]) assert.equal(all.filter((m) => (m.from ?? 0) <= year && (m.to ?? 9999) > year).length, 1, `${year}`);
});

test('the bollards of the Portagem stand on the refuge and the bridge island, the sign on the island, turned to those who come off the bridge', () => {
  for (const p of BOLLARDS.slice(0, 2)) assert.ok(inside(REFUGE, p), `refuge ${p}`);
  for (const p of [BOLLARDS[2], DISC.at, ...BRIDGE_LAMPS]) assert.ok(inside(BRIDGE, p), `island ${p}`);
  // a mast of the trolleybus behind each of the two on the refuge
  const masts = tramsIn(streets.find((s) => s.id === 'largo-da-portagem')!, 1960).flatMap((s) => s.posts ?? []) as P[];
  for (const p of BOLLARDS.slice(0, 2)) assert.ok(masts.some((m) => inside(REFUGE, m) && Math.hypot(m[0] - p[0], m[1] - p[1]) < 1.5), `mast by ${p}`);
  assert.ok(Math.abs(Math.hypot(...DISC.to) - 1) < 0.01 && DISC.to[0] < 0 && DISC.to[1] > 0);
  const p = draw('portagem-posts-1954', 0).get('glass')!.getAttribute('position'); let high = 0; for (let i = 0; i < p.count; i++) high = Math.max(high, p.getY(i)); assert.ok(high < BOLLARD + 0.3, `${high}`);
});

test('the cross is 4 m high, its shaft nearly twice as tall as its arms are wide, in every year', () => {
  for (const { id } of monuments.filter((m) => m.kind === 'celasCross')) {
    const parts = draw(id, 0); let top = 0; const wide = [9, -9];
    for (const part of parts.values()) { const p = part.getAttribute('position'); for (let i = 0; i < p.count; i++) { top = Math.max(top, p.getY(i)); if (p.getY(i) > 2.5) { wide[0] = Math.min(wide[0], p.getX(i)); wide[1] = Math.max(wide[1], p.getX(i)); } } }
    const span = wide[1] - wide[0]; assert.ok(Math.abs(top - CROSS_TOP) < 0.01 && Math.abs(top - 4) < 0.1, `${id} ${top}`); assert.ok(Math.abs(2.5 / span - 1.93) < 0.06, `${id} ${2.5 / span}`);
  }
});

test('the bollards have six sides with a dark pane in each and a dark cap', () => {
  const parts = draw('portagem-posts-1954', 0); assert.equal(parts.get('glass')!.getAttribute('position').count / 3, 3 * 6 * 2); assert.ok(parts.has('settsDark') && !parts.has('cobalt'));
});

test('the pale strip begins at the rail on the river side and keeps clear of the island', () => {
  const way = pathOf([...TRAIN] as P[]), [a, b] = [way.nearest(STRIP.from).s, way.nearest(STRIP.to).s]; assert.ok(b - a > 50 && b - a < 65, `${b - a}`);
  for (const s of [a, (a + b) / 2, b]) { const p = way.spot(s), at: P = [p.x + p.nx * (STRIP.in + STRIP.wide), p.z + p.nz * (STRIP.in + STRIP.wide)]; for (const q of ISLAND) assert.ok(Math.hypot(q[0] - at[0], q[1] - at[1]) > STRIP.in + STRIP.wide + 2, `${q}`); }
});

test('the arms of the white masts are short: 1.55 m', () => {
  const section = tramsIn(streets.find((s) => s.id === 'avenida-emidio-navarro-oeste-1954')!, 1960).find((s) => s.heads?.length)!;
  const long = section.posts!.flatMap((p) => section.heads!.map((h) => Math.hypot(h[0] - p[0], h[1] - p[1])).filter((l) => l < 4)); assert.ok(long.length > 6); for (const l of long) assert.ok(Math.abs(l - LAMP_ARM) < 0.02, `${l}`);
});
