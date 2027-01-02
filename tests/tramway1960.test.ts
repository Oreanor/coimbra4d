import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { P, Street, Town } from '../lib/town/city.ts';
import { spread, trainSections, tramSections } from '../lib/town/monuments/tram.ts';
import { trainsIn, tramsIn } from '../lib/town/monuments/tram1960.ts';
import { clearOf, FRONTS, tramWires } from '../lib/town/monuments/tramWires.ts';
import { eased, pavingOf } from '../lib/town/paving.ts';
import { keyOf, plotsOf, SIDE } from '../lib/town/plots.ts';
import { pathOf } from '../lib/town/walls.ts';

// The network about 1960, ticket 1103; dossier: sites/coimbra-timeline/dossiers/year-1960.md
const all = JSON.parse(readFileSync('data/streets.json', 'utf8')) as Street[];
const at = (year: number) => all.filter((s) => s.from <= year && (s.to ?? Infinity) > year), drawn = at(1960);
const laid = (streets: readonly Street[]) => streets.flatMap((way) => tramsIn(way, 1960).map((section, i) => {
  const path = pathOf(eased(section.line, 10));
  return { name: `${way.id} ${i}`, id: way.id, path, gap: spread(section, path.length) };
}));
type Track = ReturnType<typeof laid>[number];
const tracks = laid(drawn);
/** Where the middles of the tracks are at the end of a section, and which way they go. */
const end = ({ path, gap }: Track, s: number) => { const p = path.spot(s), g = gap(s); return (g > 0.05 ? [-g, g] : [0]).map((u) => ({ x: p.x + p.nx * u, z: p.z + p.nz * u, nx: p.nx, nz: p.nz })); };
/** How far a place is from the nearer track of a section, and how far askew a track through it would be, in degrees. */
const from = (o: Track, e: { x: number; z: number; nx?: number; nz?: number }) => {
  const s = o.path.nearest([e.x, e.z]).s, p = o.path.spot(s), g = o.gap(s), u = (e.x - p.x) * p.nx + (e.z - p.z) * p.nz, along = Math.hypot(e.x - p.x - p.nx * u, e.z - p.z - p.nz * u);
  return { away: Math.max(along, Math.min(Math.abs(u - g), Math.abs(u + g))), askew: Math.acos(Math.min(1, Math.abs(p.nx * (e.nx ?? p.nx) + p.nz * (e.nz ?? p.nz)))) * 180 / Math.PI };
};
const STATION: P = [-518, 54];
const TERMINI: [string, P][] = [['Museu', [33.8, -136.1]], ['Tovim', [2579.4, -624.8]], ['Alegria depot', [45.9, 494.6]], ['shed in the gasworks', [-650, -575]]];

test('the tracks of 1960 meet without a gap or a kink', () => {
  const bad: string[] = [], reached = new Set<string>();
  for (const t of tracks) for (const s of [0, t.path.length]) for (const e of end(t, s)) {
    const terminus = TERMINI.find(([, p]) => Math.hypot(p[0] - e.x, p[1] - e.z) < 0.2);
    if (terminus) { reached.add(terminus[0]); continue; }
    if (!tracks.some((o) => { if (o === t) return false; const j = from(o, e); return j.away <= 0.12 && j.askew <= 14; })) bad.push(`${t.name} at ${e.x.toFixed(1)}, ${e.z.toFixed(1)}`);
  }
  assert.deepEqual(bad, []); assert.equal(reached.size, TERMINI.length);
});

test('from Estação Nova a car can come to every end of the lines', () => {
  const near = (t: Track, [x, z]: P) => from(t, { x, z }).away < 0.12, ends = tracks.map((t) => [0, t.path.length].flatMap((s) => end(t, s).map((e): P => [e.x, e.z])));
  const first = tracks.findIndex((t) => from(t, { x: STATION[0], z: STATION[1] }).away < 4), seen = new Set([first]);
  assert.ok(first >= 0);
  for (const i of seen) tracks.forEach((_, j) => { if (!seen.has(j) && (ends[i].some((p) => near(tracks[j], p)) || ends[j].some((p) => near(tracks[i], p)))) seen.add(j); });
  assert.deepEqual(tracks.filter((_, j) => !seen.has(j)).map((t) => t.name), []);
});

test('a car of 1960 can turn every corner: no curve under 9 m', () => {
  const tight: string[] = [];
  for (const { name, path } of tracks) for (let s = 3; s < path.length - 3; s++) {
    const a = path.spot(s - 3), b = path.spot(s + 3), turn = Math.acos(Math.min(1, a.nx * b.nx + a.nz * b.nz));
    if (turn > 6 / 9 + 0.05) tight.push(`${name} at ${path.spot(s).x.toFixed(1)}, ${path.spot(s).z.toFixed(1)}: ${(6 / turn).toFixed(1)} m`);
  }
  assert.deepEqual(tight, []);
});

test('the lines of early 1961 have their streets, those closed before have none (Kers 2021)', () => {
  const ids = new Set(tracks.map((t) => t.id));
  for (const id of ['rua-de-santa-teresa', 'estrada-de-santana', 'rua-padre-antonio-vieira-1960', 'rua-de-saragoca', 'avenida-dias-da-silva', 'rua-brigadeiro-correia-cardoso-2', 'rua-doutor-manuel-rodrigues', 'avenida-fernao-de-magalhaes']) assert.ok(ids.has(id), id);
  for (const id of ['rua-da-figueira-da-foz', 'rua-dos-combatentes', 'rua-larga', 'rua-de-sao-bento', 'estrada-da-beira']) assert.ok(!ids.has(id), id);
  const metres = tracks.reduce((n, t) => n + t.path.length, 0); assert.ok(metres > 12000 && metres < 13500, `${metres.toFixed(0)} m`);
});

test('along the quay the tram and the railway lie as on the plan of 1960 (coimbra-46), side by side', () => {
  const train = drawn.flatMap((w) => trainsIn(w, 1960)).map((s) => pathOf(s.line)), quay = tracks.filter((t) => ['avenida-emidio-navarro-oeste-1954', 'largo-da-portagem'].includes(t.id));
  for (const p of [[-478, 117], [-449, 140.3], [-421.5, 162], [-388.9, 188.6], [-359.4, 212.3], [-322.3, 240.4], [-335, 187.3]] as P[]) assert.ok(Math.min(...quay.map((t) => from(t, { x: p[0], z: p[1] }).away)) < 0.6, `tram ${p}`);
  for (const p of [[-465.5, 132.2], [-400, 185], [-366.3, 211], [-325.5, 245.4]] as P[]) assert.ok(Math.min(...train.map((t) => t.nearest(p).away)) < 0.6, `railway ${p}`);
  // cars pass each other
  for (const line of train) for (let s = 0; s < line.length; s += 2) { const p = line.spot(s); assert.ok(Math.min(...quay.map((t) => from(t, p).away)) > 2.9, `${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }
});

test('the posts of 1960 stand clear of every track', () => {
  const posts: { name: string; x: number; z: number }[] = [], clear = clearOf(drawn, 1960);
  for (const way of drawn) for (const section of tramsIn(way, 1960)) {
    // only the feet are wanted: the first ring of each post, below the ground
    const kit = { material: '', beam() {}, box() {}, loft(ring: { x: number; y: number; z: number }[]) { if (ring[0].y < -0.3) posts.push({ name: way.id, x: ring.reduce((n, p) => n + p.x, 0) / ring.length, z: ring.reduce((n, p) => n + p.z, 0) / ring.length }); } } as unknown as MeshKit;
    const kerb = way.width / 2 - (pavingOf(way, 1960).side ?? 0);
    tramWires(kit, section, () => 0, way.width ? { path: pathOf(way.line), kerb, half: way.width / 2, fronts: FRONTS.has(way.id), clear, year: 1960 } : section.beside ? { path: pathOf(section.line), kerb: 0, half: 0, clear, year: 1960 } : null, 0);
  }
  assert.ok(posts.length > 350 && posts.length < 1000, `${posts.length} posts`);
  assert.deepEqual(posts.filter((p) => tracks.some((t) => from(t, p).away < 1.3)).map((p) => `${p.name} ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`), []);
});

test('1934 keeps its own tracks, and years with no slice of the tram have none', () => {
  for (const way of at(1934)) { assert.deepEqual(tramsIn(way, 1934), tramSections(way)); assert.deepEqual(trainsIn(way, 1934), trainSections(way)); }
  for (const year of [1873, 2026]) for (const way of at(year)) assert.equal(tramsIn(way, year).length + trainsIn(way, year).length, 0);
});

test('the trolleybus has its two wires all the way round the lower town (Kers 2021)', () => {
  const runs: [P, P][] = [];
  for (const way of drawn) for (const section of tramsIn(way, 1960)) if (section.bus) { const { line = section.line, off } = section.bus, path = pathOf(eased(line, 10)), [a, b] = [0, path.length].map((s, i): P => { const p = path.spot(s); return [p.x - p.nx * off[i], p.z - p.nz * off[i]]; }); runs.push([a, b]); }
  assert.equal(runs.length, 10);
  for (const [, [x, z]] of runs) assert.equal(runs.filter(([[a, b]]) => Math.hypot(a - x, b - z) < 0.4).length, 1, `after ${x.toFixed(1)}, ${z.toFixed(1)}`);
});

test('the squares of the map know of every track and wire a street carries, in both years', () => {
  for (const year of [1934, 1960]) {
    const streets = at(year), plots = plotsOf({ year, walls: [], houses: [], monuments: [], streets } as unknown as Town), side = SIDE[0];
    streets.forEach((way, n) => { for (const section of tramsIn(way, year)) {
      // (the wires and their posts stand up to 9 m aside of a track)
      const path = pathOf(eased(section.line, 10));
      for (let s = 0; s <= path.length; s += 5) for (const u of [-9, 0, 9]) { const p = path.spot(s), i = Math.floor((p.x + p.nx * u) / side), j = Math.floor((p.z + p.nz * u) / side);
        assert.ok(plots.get(keyOf(0, i, j))?.lines.includes(n), `${year} ${way.id}: a track at ${p.x.toFixed(0)}, ${p.z.toFixed(0)} is in no square of the street`); }
    } });
  }
});
