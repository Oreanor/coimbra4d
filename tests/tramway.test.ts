import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import type { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { P, Street, Town } from '../lib/town/city.ts';
import { MAIAS_TRACK, tramSections, spread, type Section } from '../lib/town/monuments/tram.ts';
import { clearOf, FRONTS, tramWires } from '../lib/town/monuments/tramWires.ts';
import { eased, pavingOf } from '../lib/town/paving.ts';
import { markSides } from '../lib/town/streetSides.ts';
import { pathOf } from '../lib/town/walls.ts';

// The network of 1934, ticket 455; dossier: sites/coimbra-timeline/dossiers/era-details.md
const all = JSON.parse(readFileSync('data/streets.json', 'utf8')) as Street[];
const drawn = all.filter((s) => s.from <= 1934 && (s.to ?? Infinity) > 1934);
const slice = JSON.parse(gunzipSync(readFileSync('public/y1934/town.json.gz')).toString()) as Town;

// (the bridge of Água de Maias lays its own rails; the slice has it and the road behind it when it is next built)
const beyond = (streets: readonly Street[]) => streets.some((w) => w.id === 'estrada-do-porto');
const laid = (streets: readonly Street[]) => [...streets.flatMap((way) => tramSections(way).map((section, i) => ({ id: way.id, i, section }))),
  ...(beyond(streets) ? [{ id: 'ponte-de-agua-de-maias-1864', i: 0, section: { line: MAIAS_TRACK } as Section }] : [])].map(({ id, i, section }) => {
  const path = pathOf(eased(section.line, 10));
  return { name: `${id} ${i}`, id, path, gap: spread(section, path.length) };
});
type Track = ReturnType<typeof laid>[number];
/** Where the middles of the tracks are at the end of a section, and which way they go. */
const end = ({ path, gap }: Track, s: number) => { const p = path.spot(s), g = gap(s); return (g > 0.05 ? [-g, g] : [0]).map((u) => ({ x: p.x + p.nx * u, z: p.z + p.nz * u, nx: p.nx, nz: p.nz })); };
/** The nearest track of another section there: how far off, and how far askew, in degrees. */
function joined(all: Track[], own: Track, e: ReturnType<typeof end>[number]) {
  let best = { by: '', away: Infinity, askew: 0 };
  for (const o of all) {
    if (o === own) continue;
    const s = o.path.nearest([e.x, e.z] as P).s, p = o.path.spot(s), g = o.gap(s), u = (e.x - p.x) * p.nx + (e.z - p.z) * p.nz, along = Math.hypot(e.x - p.x - p.nx * u, e.z - p.z - p.nz * u);
    const away = Math.max(along, Math.min(Math.abs(u - g), Math.abs(u + g))), askew = Math.acos(Math.min(1, Math.abs(p.nx * e.nx + p.nz * e.nz))) * 180 / Math.PI;
    if (away < best.away - 0.02 || away < best.away + 0.02 && askew < best.askew) best = { by: o.name, away, askew };
  }
  return best;
}
const ends = (streets: readonly Street[]): [string, P][] => [['Estação Nova', [-540, 52]], ['Porta Férrea', [25, 141.65]], ['towards Estação Velha', beyond(streets) ? [-1173.6, -1632] : [-1066.1, -1139.9]], ['Santo António dos Olivais', [1758.2, -926.5]], ['Alegria depot', [45.9, 494.6]], ['shed in the gasworks', [-650, -575]]];
const TERMINI = ends(drawn);

for (const [name, streets] of [['as drawn', drawn], ['as built in the slice', slice.streets]] as const)
  test(`the tracks of 1934 meet without a gap or a kink, streets ${name}`, () => {
    const tracks = laid(streets), bad: string[] = [], reached = new Set<string>();
    for (const t of tracks) for (const s of [0, t.path.length]) for (const e of end(t, s)) {
      const terminus = ends(streets).find(([, p]) => Math.hypot(p[0] - e.x, p[1] - e.z) < 0.2);
      if (terminus) { reached.add(terminus[0]); continue; }
      // (Rua Abílio Roque comes into the slice when it is next built)
      const j = joined(tracks, t, e);
      if (!streets.some((w) => w.id === 'rua-abilio-roque') && t.id === 'rua-dos-apostolos') continue;
      // (so does the walk of Avenida Navarro, which has the tram in it)
      if (!streets.some((w) => w.id === 'alameda-emidio-navarro-1888') && ['rua-da-alegria-1778', 'estrada-da-beira-1855', 'largo-da-portagem-1875'].includes(t.id)) continue;
      if (j.away > 0.12 || j.askew > 14) bad.push(`${t.name} at ${e.x.toFixed(1)}, ${e.z.toFixed(1)}: ${j.away.toFixed(2)} m from ${j.by}, ${j.askew.toFixed(0)}° askew`);
    }
    assert.deepEqual(bad, []);
    assert.equal(reached.size, TERMINI.length);
  });

test('from Estação Nova a car can come to every end of the lines', () => {
  const tracks = laid(drawn), near = (t: Track, [x, z]: P) => { const s = t.path.nearest([x, z]).s, p = t.path.spot(s), u = (x - p.x) * p.nx + (z - p.z) * p.nz; return Math.hypot(x - p.x - p.nx * u, z - p.z - p.nz * u) < 0.12 && Math.min(Math.abs(u - t.gap(s)), Math.abs(u + t.gap(s))) < 0.12; };
  const ends = tracks.map((t) => [0, t.path.length].flatMap((s) => end(t, s).map((e): P => [e.x, e.z])));
  const seen = new Set([tracks.findIndex((t) => near(t, TERMINI[0][1]))]);
  for (const i of seen) tracks.forEach((t, j) => { if (!seen.has(j) && (ends[i].some((p) => near(t, p)) || ends[j].some((p) => near(tracks[i], p)))) seen.add(j); });
  assert.deepEqual(tracks.filter((_, j) => !seen.has(j)).map((t) => t.name), []);
  for (const [name, p] of TERMINI) assert.ok([...seen].some((j) => near(tracks[j], p)), name);
});

test('in Praça da República the tracks keep to the plan of 1934: three sides of the garden, none on the west', () => {
  const square = laid(drawn).filter((t) => t.id === 'praca-da-republica');
  const off = (p: P) => Math.min(...square.map((t) => { const q = t.path.spot(t.path.nearest(p).s); return Math.hypot(q.x - p[0], q.z - p[1]); }));
  for (const p of [[461, -39], [486, -11.5], [509.5, 12], [500, -89], [545, -85.5], [558, -40], [553, -19], [514, -5.5]] as P[]) assert.ok(off(p) < 1.6, `${p}: ${off(p).toFixed(1)} m`);
  assert.ok(off([472, -60]) > 15);
});

test('a car can turn every corner: no curve under 9 m', () => {
  const tight: string[] = [];
  for (const { name, path } of laid(drawn)) for (let s = 3; s < path.length - 3; s++) {
    const a = path.spot(s - 3), b = path.spot(s + 3), turn = Math.acos(Math.min(1, a.nx * b.nx + a.nz * b.nz));
    if (turn > 6 / 9 + 0.05) tight.push(`${name} at ${path.spot(s).x.toFixed(1)}, ${path.spot(s).z.toFixed(1)}: ${(6 / turn).toFixed(1)} m`);
  }
  assert.deepEqual(tight, []);
});

test('each line has its streets, and other years have none of it', () => {
  const ids = new Set(laid(drawn).map((t) => t.id));
  for (const id of ['rua-larga-velha', 'rua-dos-apostolos', 'rua-abilio-roque', 'rua-da-sofia', 'rua-da-figueira-da-foz-1845', 'rua-lourenco-de-almeida-azevedo', 'caminho-dos-olivais-igreja-1900',
    'rua-de-saragoca', 'rua-antonio-jose-de-almeida', 'rua-antonio-jose-de-almeida-2', 'avenida-marnoco-e-sousa', 'avenida-dias-da-silva', 'rua-dos-combatentes', 'estrada-da-beira-1855', 'alameda-emidio-navarro-1888']) assert.ok(ids.has(id), id);
  const metres = laid(drawn).reduce((n, t) => n + t.path.length, 0);
  assert.ok(metres > 13500 && metres < 15500, `${metres.toFixed(0)} m`);
});

test('along Rua Larga the wires hang from the houses: no post at the mouth of Rua do Borralho (alta-337) nor on the corner of the Largo do Castelo (gaps1-543)', () => {
  const way = slice.streets.find((s) => s.id === 'rua-larga-velha')!, feet: number[] = [], path = pathOf(way.line); markSides([way], slice);
  const kit = { material: '', beam() {}, loft(ring: { x: number; y: number; z: number }[]) { if (ring[0].y < -0.3) feet.push(path.nearest([ring[0].x, ring[0].z]).s); } } as unknown as MeshKit;
  for (const section of tramSections(way)) tramWires(kit, section, () => 0, { path, kerb: way.width / 2 - (pavingOf(way, 1934).side ?? 0), half: way.width / 2, built: way.built, fronts: true, clear: clearOf([way]) }, 0);
  assert.ok(feet.length > 0); assert.deepEqual(feet.filter((s) => s > 80), []);
});

test('the posts of the wires stand clear of every track, and one is never far', () => {
  const tracks = laid(drawn), posts: { name: string; x: number; z: number }[] = [];
  for (const way of drawn) for (const section of tramSections(way)) {
    // only the feet are wanted: the first ring of each post, below the ground
    const kit = { material: '', beam() {}, loft(ring: { x: number; y: number; z: number }[]) { if (ring[0].y < -0.3) posts.push({ name: way.id, x: ring.reduce((n, p) => n + p.x, 0) / ring.length, z: ring.reduce((n, p) => n + p.z, 0) / ring.length }); } } as unknown as MeshKit;
    const kerb = way.width / 2 - (pavingOf(way, 1934).side ?? 0);
    tramWires(kit, section, () => 0, way.width ? { path: pathOf(way.line), kerb, half: way.width / 2, fronts: FRONTS.has(way.id), clear: clearOf(drawn) } : section.beside ? { path: pathOf(section.line), kerb: 0, half: 0, clear: clearOf(drawn) } : null, 0);
  }
  assert.ok(posts.length > 500 && posts.length < 1100, `${posts.length} posts`);
  const close = posts.flatMap((p) => tracks.flatMap(({ name, path, gap }) => {
    const { s } = path.nearest([p.x, p.z]), at = path.spot(s), u = (p.x - at.x) * at.nx + (p.z - at.z) * at.nz, along = Math.hypot(p.x - at.x - at.nx * u, p.z - at.z - at.nz * u), away = Math.hypot(along, Math.min(Math.abs(u - gap(s)), Math.abs(u + gap(s))));
    return away < 1.3 ? [`${p.name} post at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}: ${away.toFixed(2)} m from ${name}`] : [];
  }));
  assert.deepEqual(close, []);
});
