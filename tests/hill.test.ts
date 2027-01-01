import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { ARCH_KINDS } from '../lib/town/monuments/arcoBispo.ts';
import { artesCollege } from '../lib/town/monuments/colegioArtes.ts';
import { HILL_KINDS, HILL_PARTS, hillPlaces } from '../lib/town/monuments/forumHill.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { JERONIMO_KINDS } from '../lib/town/monuments/saoJeronimo.ts';
import { frameOf } from '../lib/town/build.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';
import { bounds, holes } from './solid.ts';

// The upper town as it changed: the bishops' first house, São João and its building site, the covered bridge, São Jerónimo, the College of Arts, the faculties of
// the 1950s. Every entry of the town that uses these builders is drawn as it stands there, in each of the years shown.
const TOWN: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const KINDS = { ...HILL_KINDS, ...JERONIMO_KINDS, ...ARCH_KINDS, artesCollege }, FACULTIES = ['medicine', 'letters', 'general-library'];
const OURS = TOWN.filter((m) => m.kind in KINDS || FACULTIES.includes(m.id)), MOST = [15000, 3000, 300] as const;
/** Where carved figures belong to the building: the four statues before the Faculty of Letters, near at hand 48,000 triangles each. */
const CARVED: Record<string, readonly [number, number, number]> = { letters: [205000, 11000, 2600], 'general-library': [230000, 15500, 2000], medicine: [165000, 7800, 1150] };
// (and in 1960, a year that is being made ready)
const SHOWN = [...new Set([...YEARS.map((y) => y.year), 1960])];
const shown = (m: Monument) => SHOWN.filter((y) => m.from <= y && y < (m.to ?? Infinity));
const byId = (id: string) => { const m = TOWN.find((t) => t.id === id); assert.ok(m, `${id} is not in the town`); return m; };

function drawn(m: Monument, detail: 0 | 1 | 2, year: number, land: (x: number, z: number) => number = () => 0) {
  const kit = new MeshKit(); MONUMENTS[m.kind](kit, m, land, detail, year);
  const parts = kit.finish(), all: number[] = []; for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return { all, names: [...parts.keys()], n: all.length / 9 };
}
/** Each of them in each of its years and at each detail; what is amiss is gathered. */
function each(look: (m: Monument, year: number, detail: 0 | 1 | 2, amiss: (what: string) => void) => void) {
  const wrong: string[] = []; for (const m of OURS) for (const year of shown(m)) for (const detail of [0, 1, 2] as const) look(m, year, detail, (what) => wrong.push(`${m.id} ${year}, detail ${detail}: ${what}`));
  assert.deepEqual(wrong, []);
}

test('every builder of the hill has a place in the town, and every entry a year that shows it', () => {
  for (const kind of Object.keys(KINDS)) assert.ok(OURS.some((m) => m.kind === kind), `${kind} is built nowhere`);
  // (the building site is there for 1185 alone, the old wards for 1873)
  for (const m of OURS) assert.ok(shown(m).length, `${m.id} stands in no year shown`);
});

test('known materials, feet in the ground, no more triangles than its share, within its outline', () => {
  const slope = (x: number, z: number) => 0.05 * x + 0.03 * z, OUT: Record<string, number> = { jeronimoChurch: 6, /* its five towers down the slope */ bishopsCorner: 20, /* its arm along the church */ jeronimoDormitory: 5, /* the great stair stands out before the entrance */ jeronimoHouse: 5, /* the block east of it */ artesCollege: 20, faculty: 8, letters: 11, /* its platform and the flight of steps before it */ bishopsHouse: 11, bishopsYard: 6 };
  each((m, year, detail, amiss) => {
    const { all, names, n } = drawn(m, detail, year, slope), [w, d, h] = m.size, out = OUT[m.id] ?? OUT[m.kind] ?? 4, [x0, x1] = bounds(all, 0), [y0, y1] = bounds(all, 1), [z0, z1] = bounds(all, 2);
    if (!(n >= 9 && n <= (CARVED[m.id] ?? MOST)[detail])) amiss(`${n} triangles`);
    if (!all.every(Number.isFinite)) amiss('a number is none'); for (const name of names) if (!PALETTE[name]) amiss(`made of ${name}`);
    if (y0 > -0.3) amiss(`hangs at ${y0.toFixed(1)}`); if (y1 > h + 2.6 || y1 < h * 0.6) amiss(`${y1.toFixed(1)} high of ${h}`);
    const left = m.id === 'artes' && year === 1660 ? 14.56 : m.kind === 'artesCollege' ? 4 : out; // elevated link over the lane to Jesus
    if (x0 < -w / 2 - left || x1 > w / 2 + out || z0 < -d - Math.min(out, 11) || z1 > Math.min(out, 11)) amiss(`x ${x0.toFixed(1)} … ${x1.toFixed(1)}, z ${z0.toFixed(1)} … ${z1.toFixed(1)} of ${w} × ${d}`);
  });
});

test('closed from every side', () => {
  const sides = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0.001], [1, 0.7, 1], [-1, 0.7, 1], [1, 0.7, -1], [-1, 0.7, -1]] as const;
  each((m, year, detail, amiss) => { const { all } = drawn(m, detail, year); for (const dir of sides) { const share = holes(all, dir); if (share > [0.01, 0.01, 0.03][detail]) amiss(`${(share * 100).toFixed(1)}% of it is seen from inside, looked at from ${dir}`); } });
});

test('what stands on the forum stands where its plan has it', () => {
  const places = hillPlaces(); let n = 0;
  for (const m of OURS) {
    const p = places[m.kind]; if (!p) continue; n++;
    assert.ok(Math.hypot(m.at[0] - p.at[0], m.at[1] - p.at[1]) < 0.15 && Math.abs(m.turn - p.turn) < 0.15, `${m.id} stands at ${m.at} turned ${m.turn}, its plan has ${p.at} and ${p.turn}`); assert.equal(m.floor, p.floor, `${m.id}: its floor`);
  }
  assert.ok(n >= Object.keys(HILL_PARTS).length);
});

test('one goes under the bishop’s bridge, and its ends stand in the walls beside it', () => {
  const arch = byId('arco-do-bispo'), palace = byId('bishops-palace-street'), college = byId('se-nova-sacristy'), { all } = drawn(arch, 0, 1934), [w, d] = arch.size;
  // nothing in the way of a tram: 5 m wide, 4 m high in the middle
  for (let i = 0; i < all.length; i += 9) { const x = (all[i] + all[i + 3] + all[i + 6]) / 3, y = (all[i + 1] + all[i + 4] + all[i + 7]) / 3; assert.ok(!(Math.abs(x) < 2.5 && y > 0.1 && y < 4), `something at ${x.toFixed(1)}, ${y.toFixed(1)}`); }
  const within = (m: Monument, x: number, z: number) => { const p = frameOf([...m.at], m.turn, 0).invert().elements, u = p[0] * x + p[8] * z + p[12], v = p[2] * x + p[10] * z + p[14]; if (m.outline) return m.outline.filter(([ax, az], i, ring) => { const [bx, bz] = ring[(i + 1) % ring.length]; return az > z !== bz > z && x < ax + (bx - ax) * (z - az) / (bz - az); }).length % 2 === 1; return Math.abs(u) < m.size[0] / 2 && v < 0 && v > -m.size[1]; };
  const out = frameOf([...arch.at], arch.turn, 0).elements; for (const z of [0, -d]) for (const [x, m] of [[-w / 2, palace], [w / 2, college]] as const) assert.ok(within(m, out[0] * x + out[8] * z + out[12], out[2] * x + out[10] * z + out[14]), `an end of the bridge is not in ${m.id}`);
});

test('the palace’s northern block ends where its high end by the street begins', () => {
  const corner = byId('bishops-palace-street'), back = (m: Monument) => { const p = frameOf([...m.at], m.turn, 0).elements; return [p[12] - p[8] * m.size[1], p[14] - p[10] * m.size[1]]; }, [cx, cz] = back(corner), blocks = OURS.filter((m) => m.kind === 'bishopsNorth');
  for (const year of shown(corner)) assert.equal(blocks.filter((m) => m.from <= year && year < (m.to ?? Infinity)).length, 1, `one block in ${year}`);
  for (const m of blocks) { const [x, z] = back(m); assert.ok(Math.hypot(x - cx, z - cz) < 0.4, `${m.id} ends at ${x.toFixed(1)}, ${z.toFixed(1)}, the high end begins at ${cx.toFixed(1)}, ${cz.toFixed(1)}`); }
});

test('the front of São João is of dressed stone, not whitewashed', () => {
  assert.equal(byId('sao-joao').look?.face, 'stoneOld');
});
