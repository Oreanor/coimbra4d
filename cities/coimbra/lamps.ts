import standing from '../../data/street-lamps.json' with { type: 'json' };
import { MeshKit } from '../../lib/town/build.ts';
import type { Ground, House, Town } from '../../lib/town/city.ts';
import { doorways, openings } from '../../lib/town/houses.ts';
import { LAMPS, QUAY_LAMPS } from '../../lib/town/monuments/cityParkPlan.ts';
import { along as bandeiraAt, lampsOf as bandeiraLamps, PARTED } from '../../lib/town/monuments/bandeiraGarden.ts';
import { LAMP as ARCOS_LAMP } from '../../lib/town/monuments/arcosSquare.ts';
import { LAMPS as FREITAS_LAMPS } from '../../lib/town/monuments/freitasKerb1960.ts';
import { ARCOS_HEAD, CELAS_MASTS, QUAY_HEADS } from '../../lib/town/monuments/tram1960.ts';
import { STEP_LAMPS } from '../../lib/town/monuments/coimbraA.ts';
import { onMap } from '../../lib/town/monuments/stationQuay.ts';
import { LIGHTS } from '../../lib/town/monuments/santaClaraHeads.ts';
import { HEAD, ON_PAVEMENT } from '../../lib/town/monuments/tramWires.ts';
import { houseRing } from '../../lib/town/footprint.ts';
import { inRing } from '../../src/geometry/planar.ts';
import type { Solids } from '../../lib/town/solids.ts';
import { chance, gateJambs, pathOf } from '../../lib/town/walls.ts';

// Positions are estimates. See sites/coimbra-timeline/dossiers/night-lamps.md for
// the later survey, the photograph and the limits of both.
import { lamp, dropHeight, fiveHeight, lowHeight, mastHeight, plateHeight, poleHeight, postHeight, tallHeight, threeHeight, tubeHeight, twinHeight, type Face, type Lamp } from '../../lib/town/lampFixtures.ts';

function front(h: House) {
  const [[a, b], [c, d]] = houseRing(h), length = Math.hypot(c - a, d - b) || 1;
  return { x: (a + c) / 2, z: (b + d) / 2, nx: (b - d) / length, nz: (c - a) / length, length };
}

const churches: Record<string, [number, number]> = {
  // metres to the side of the door and back from the front of the porch
  'se-velha': [2.91, 0], 'sao-salvador': [-3.6, -0.9],
  'sao-pedro': [3.05, -0.9], 'sao-cristovao': [4.1, -0.9],
};

/** A courtyard plot can survive a change of period. Its lighting policy follows
 * the snapshot, even when the footprint and random seed remain identical. */
function oilShare(kind: House['kind'], year: number) {
  switch (kind) {
    case 'tower':
    case 'palace':
      return 0.46;
    case 'court':
    case 'domus':
      return year < 1185 ? 0.035 : 0;
    default:
      return 0;
  }
}

function privateLights(town: Town, ground: Ground) {
  const { year } = town, lights: Lamp[] = [], kit = new MeshKit();
  for (const w of town.walls) {
    if (!w.gates.length || w.kind === 'garden') continue;
    for (const g of gateJambs(w, ground, year)) {
      if (!/^(almedina|porta-de-belcouce|porta-do-sol|town-gate|passage-west)$/.test(g.id)) continue;
      lights.push(lamp(g, ground(g.x, g.z) + 2.65, 'watch', g.id));
    }
  }
  for (const m of town.monuments) {
    if (!churches[m.id] || year < 1185) continue;
    const [u, d] = churches[m.id], a = m.turn * Math.PI / 180;
    lights.push(lamp({ x: m.at[0], z: m.at[1], nx: Math.sin(a), nz: -Math.cos(a) }, m.floor + 2.12, 'niche', m.id, u, d));
  }
  for (const h of town.houses) {
    const share = oilShare(h.kind, year);
    if (!share || chance(h.seed, 186) >= share) continue;
    const door = doorways(kit, h, year, ground).find(o => o.front && o.pane !== 'stall');
    if (!door) continue;
    // The doorway marker is half a metre in the street. Mount on the wider jamb.
    const f = front(h), u = (door.x - f.x) * f.nz - (door.z - f.z) * f.nx;
    const at = u + (u > 0 ? -1 : 1) * (h.kind === 'palace' ? 1.48 : 1.04);
    if (Math.abs(at) > f.length / 2 - 0.22) continue;
    lights.push(lamp(f, door.y + 2.15, 'oil', 'house-' + h.seed, at));
  }
  return lights;
}

// A subset of the lit streets in Calmeiro, fig. 69, matched to streets already
// present in 1873. Give the principal runs priority at intersections.
const avenues = new Set(['rua-da-sofia', 'rua-visconde-da-luz', 'rua-ferreira-borges-1392',
  'rua-direita', 'rua-larga-velha', 'rua-olimpio-nicolau-rui-fernandes-1867']);
const squares = new Set(['praca-8-de-maio', 'praca-do-comercio', 'largo-da-portagem-1770',
  'largo-da-feira', 'largo-da-se-velha', 'terreiro-da-erva', 'largo-do-mercado-1867', 'largo-do-mercado-1930']);
const streets = new Set([
  'rua-de-quebra-costas', 'rua-borges-carneiro', 'rua-do-cabido', 'rua-dos-coutinhos', 'rua-de-sobre-ribas',
  'rua-do-loureiro', 'rua-de-sao-salvador', 'rua-da-matematica', 'rua-joao-jacinto', 'couraca-dos-apostolos',
  'rua-do-colegio-novo', 'rua-da-ilha', 'rua-do-norte', 'rua-joaquim-antonio-de-aguiar', 'rua-fernandes-tomas',
  'rua-de-sao-cristovao', 'rua-jose-falcao', 'couraca-de-lisboa', 'rua-de-sao-joao-velha', 'rua-de-sao-pedro-velha',
  'rua-dos-estudos-velha', 'rua-da-trindade', 'rua-de-sao-jeronimo', 'rua-dos-apostolos', 'rua-de-entre-colegios',
  'rua-do-corpo-de-deus', 'rua-do-sargento-mor', 'rua-da-sota', 'rua-das-azeiteiras', 'rua-das-ras',
  'rua-adelino-veiga', 'rua-eduardo-coelho', 'rua-das-padeiras', 'rua-do-corvo', 'rua-da-louca', 'rua-da-moeda',
  'rua-do-paco-do-conde', 'rua-velha', 'rua-da-moeda-oeste', 'rua-direita-de-fora', 'rua-do-carmo', 'rua-nova',
  'rua-joao-cabreira', 'rua-dos-oleiros', 'rua-dos-oleiros-1845', 'rua-da-madalena', 'rua-da-madalena-1845', 'rua-de-montarroio-low', 'rua-da-alegria-1778',
]);

/** The fronts of an epoch and the ways to fix a lamp there: no two of them nearer than 18 m, none inside a building. */
function fixings(town: Town, ground: Ground, solids?: Solids | null) {
  const lights: Lamp[] = [], kit = new MeshKit();
  const free = (p: Face) => lights.every(l => (l.x - p.x) ** 2 + (l.z - p.z) ** 2 > 18 ** 2);
  const post = (x: number, z: number, site: string) => {
    const y = ground(x, z) + postHeight, p = { x, z, nx: 0, nz: 1 };
    if (free(p) && solids?.met(x, z, y - 1) === undefined) lights.push(lamp(p, y, 'post', site));
  };
  const walls = town.houses.filter(h => h.floors > 1 && h.w >= 3).map(h => ({ h, ...front(h) }));
  // Keep the original iteration order when two facades have the same score.
  // Every point within 16 m lies in one of at most four 32 m cells.
  const cells = new Map<string, number[]>();
  const key = (i: number, j: number) => i + '/' + j;
  for (let n = 0; n < walls.length; n++) {
    const f = walls[n], id = key(Math.floor(f.x / 32), Math.floor(f.z / 32));
    let cell = cells.get(id);
    if (!cell) cells.set(id, cell = []);
    cell.push(n);
  }
  function hang(best: typeof walls[number], id: string, mount: 'gas' | 'short' | 'bell' | 'wall' | 'cast') {
    const { h, length } = best, face = openings(kit, h, town.year, ground)[0];
    if (!face) return false; // a house drawn whole by its own module may have no wall of openings
    const high = face.levels[1] ?? 3.25;
    // The bracket runs just below the first floor. Avoid doorways and shop windows.
    const u = [-0.5, 0.5, 0, -0.24, 0.24].map(t => t * (length - 0.8)).find(a =>
      face.floors[0]?.every(o => o.y1 < high - 0.58 || Math.abs(a - o.u) > o.half + 0.14));
    if (u !== undefined) {
      const light = lamp(best, h.floor + high + 0.35, mount, id, u);
      // (on a slope the first floor may begin at the height of a head)
      if (mount === 'bell') light.y = Math.max(light.y, ground(light.x, light.z) + 2.9);
      if (free(light) && solids?.met(light.x, light.z, light.y) === undefined) {
        lights.push(light);
        return true;
      }
    }
    return false;
  }
  /** A house facing this stretch of a street. Prefer alternating sides where possible. */
  function facing(p: { x: number; z: number; nx: number; nz: number }, width: number, i: number) {
    let best: typeof walls[number] | undefined, score = Infinity;
    const nearby: number[] = [];
    for (let x = Math.floor((p.x - 16) / 32); x <= Math.floor((p.x + 16) / 32); x++)
      for (let z = Math.floor((p.z - 16) / 32); z <= Math.floor((p.z + 16) / 32); z++) {
        const cell = cells.get(key(x, z));
        if (cell) nearby.push(...cell);
      }
    for (const n of nearby.sort((a, b) => a - b)) {
      const f = walls[n];
      const dx = p.x - f.x, dz = p.z - f.z;
      if (Math.abs(dx) > 16 || Math.abs(dz) > 16) continue;
      const across = dx * f.nx + dz * f.nz, side = f.nx * p.nx + f.nz * p.nz;
      if (across < 0.9 || across > width / 2 + 3.5 || Math.abs(side) < 0.77) continue;
      const cost = Math.abs(dx * f.nz - dz * f.nx) + Math.abs(across - width / 2) + (side * (i % 2 ? 1 : -1) < 0 ? 2 : 0);
      if (cost < 14 && cost < score && free(f)) { best = f; score = cost; }
    }
    return best;
  }
  return { lights, free, post, walls, hang, facing };
}

function gasLights(town: Town, ground: Ground, solids?: Solids | null) {
  const { lights, post, walls, hang, facing } = fixings(town, ground, solids);
  // The Conway view looks across the Largo da Feira. Two standards flank
  // the cathedral steps, with a projecting lantern on the row to the west.
  const nova = town.monuments.find(m => m.id === 'se-nova');
  if (nova) {
    const a = nova.turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a);
    // Their places: the photograph of the 1870s (alta-218, ticket 445) has the eastern one, and a third before the houses in the east;
    // the western one is behind a tree there, and stands by the Conway view.
    for (const [u, d] of [[-12.6, 7.1], [10.9, 7.1], [24, 42]]) {
      post(nova.at[0] + nx * d + nz * u, nova.at[1] + nz * d - nx * u, 'largo-da-feira');
    }
    // The nearest front of that row, by its place and the way it faces: the houses of the row are redrawn as better plans come in.
    const away = (f: Face) => Math.hypot(f.x - 93.6, f.z - 12.1);
    const west = walls.filter(f => away(f) < 9 && f.nx * 0.87 - f.nz * 0.5 > 0.95).sort((a, b) => away(a) - away(b))[0];
    if (west) hang(west, 'largo-da-feira', 'gas');
  }
  for (const group of [squares, avenues, streets]) for (const street of town.streets) {
    if (!group.has(street.id)) continue;
    const { id, width, line } = street, square = group === squares, wide = group === avenues;
    // (no others stand on the photograph of the Largo da Feira)
    if (nova && id === 'largo-da-feira' && town.year === 1873) continue;
    const path = pathOf(line, square), count = Math.max(1, Math.round(path.length / (wide ? 29 : square ? 42 : 36)));
    if (square) {
      const centre = line.reduce(([x,z], [a,b]) => [x+a/line.length, z+b/line.length], [0,0]);
      for (let i = 0; i < count; i++) {
        const { x, z } = path.spot((i + 0.5) * path.length / count);
        const dx = centre[0] - x, dz = centre[1] - z, d = Math.hypot(dx, dz) || 1;
        post(x + 1.6 * dx / d, z + 1.6 * dz / d, id);
      }
      continue;
    }
    for (let i = 0; i < count; i++) {
      const p = path.spot((i + 0.5) * path.length / count);
      const best = facing(p, width, i);
      if (best && hang(best, id, width >= 5 || wide ? 'gas' : 'short')) continue;
      if (wide && width > 6) {
        const d = (i % 2 ? 1 : -1) * (width / 2 - 0.68);
        post(p.x + d * p.nx, p.z + d * p.nz, id);
      }
    }
  }
  return lights;
}

/** Posts with a globe that photographs of 1930-1943 show: how far along the street, on which side, how far behind the kerb. Along Rua Larga
 * they stand some 38 m apart (alta-97 has the first, the second and the fourth in one row, alta-111 and alta-166 the second, alta-337 the third, at
 * the corner of Rua do Borralho). Behind the arch of the castle: portugal-432, of 1934, and alta-103. Good to 3 m in Rua Larga, to 10 m behind the arch. */
const globes: Record<string, { side: number; at: [number, 1 | -1][] }> = {
  'rua-larga-velha': { side: 1.9, at: [[35, -1], [76, -1], [115, 1], [149, -1]] },
  'rua-de-sao-bento': { side: 1.2, at: [[32, 1], [85, -1]] },
};
/** The globes of the squares and gardens are part of the models there; here is only their light: across, down and how far over the land. */
const glassOf: Record<string, readonly (readonly [number, number, number])[]> = {
  'portagem-mosaic-1913': [[-319.9, 186.3, 3.68], [-337.9, 191.9, 3.71], [-332.3, 209.9, 3.68], [-314.3, 204.3, 3.68]],
  'portagem-garden-1954': [[-315.1, 181.7, 9.98], [-345.5, 200.5, 9.98], [-317.2, 220.6, 9.98]],
  'portagem-islands-1954': [[-332.4, 245, 9.98], [-342.6, 236, 9.98]],
  'navarro-quay-1954': QUAY_HEADS.map(([x, z]) => [x, z, HEAD] as const),
  'praca-do-comercio-islands': [[-318, -8.3, 4.6], [-315.3, 16.3, 4.6]],
  'praca-8-de-maio-parted': [[-294.8, -215.9, 4.52], [-297.8, -201.7, 5.26], [-291.5, -191.5, 3.39], [-281.3, -219.8, 4.88], [-286.4, -248.1, 4.9]],
  'navarro-quay-garden': QUAY_LAMPS.map(([x, z]) => [x, z, 3.13] as const),
  'city-park-1926': LAMPS.map(([x, z]) => [x, z, 3.12] as const),
  'jardim-sa-da-bandeira-lawns': Array.from({ length: 12 }, (_, i) => [235.7 + 17.6 * i, -223.2 + 13.2 * i, 4.17] as const),
};
/** Lamps of 1960 outside the old town, each from a photograph. Praça da República: the white posts with two globes round its garden (alta-68, 1950s; its camera from the colleges on the
 * hill and the kerb of the garden puts the first three to 4 m; a fourth, by the north-east corner, was gone by 1962, when commons-134 shows all that corner with a mast of the trams and no lamp; makers-387 shows one among the trees of the south side; the rest of the ring at the same distance, a guess); the tall posts with
 * one globe on the pavement before the theatre and the students' dining hall (makers-109 and makers-110, by the tram posts to 3 m), on the northern pavement (alta-68) and by the balustrade
 * of the park (portugal-737, to 6 m). */
export const SQUARE_1960 = {
  twin: [[508.6, -73.6], [524.7, -75], [533.4, -67.1], [541, -50], [541, -33], [532, -20], [516, -18.5], [499, -19.5], [487, -28], [484.5, -44], [485, -61], [492.5, -73]],
  tall: [[450.4, -40.8], [419.2, -64.2], [527.5, -90.7], [510.3, -91], [563.2, -71], [572, -82.5]],
} as const satisfies Record<string, readonly (readonly [number, number])[]>;
/** A bell on the wooden pole at the corner by the gate of the Olivais (delcampe-174175552, delcampe-1679495929; its camera from the measured gate, to 1 m): the pole, and where the arm points. */
export const OLIVAIS_POLE = { x: 1807, z: -970.9, nx: -0.24, nz: -0.97 } as const;

/** Streets with bells on wires from wall to wall: world-194 (1933) at the foot of Santa Cruz, portugal-310 (1935) in Rua Ferreira Borges. Between those the same distance is a guess. */
const wired = ['rua-visconde-da-luz', 'rua-ferreira-borges'];

/** The lanterns on the houses of the Largo da Sé Velha that photographs of the 1970s (commons-98, commons-99) and the panorama of June 2026 have in the same places: the house, metres along its front, metres over
 * the sea. That they hung there in 1960 is a guess; the one on nos 4-8 is on the older photograph only, the one by the rain pipe of nos 16-20 on the newer. */
export const VELHA_LANTERNS = [
  { seed: 1091680824, u: 8.5, y: 67.9 }, { seed: 2036896486, u: 9.65, y: 65.4 },
  { seed: 2098528241, u: 15.1, y: 62.9, to: 2000 }, { seed: 1091680824, u: 18.7, y: 67.9, from: 2000 },
] as const satisfies readonly { seed: number; u: number; y: number; from?: number; to?: number }[];
function velhaLanterns(town: Town) {
  return VELHA_LANTERNS.flatMap((l) => {
    const h = town.houses.find(h => h.seed === l.seed), { from = 0, to = 9999 } = l as { from?: number; to?: number };
    if (!h || town.year < from || town.year >= to) return [];
    const f = front(h); return [lamp(f, l.y, 'wall', 'largo-da-se-velha', l.u - f.length / 2)];
  });
}

/** The electric lamps of 1934. Those on photographs come first; bells on bent arms, as on the Loios in gaps1-543, are guessed along the other old streets. */
function electricLights(town: Town, ground: Ground, solids?: Solids | null) {
  const { lights, free, walls, hang, facing } = fixings(town, ground, solids);
  const way = (id: string) => town.streets.find(s => s.id === id);
  if (town.year >= 1960) lights.push(...velhaLanterns(town));
  for (const [id, { side, at }] of Object.entries(globes)) {
    const s = way(id); if (!s) continue;
    const path = pathOf(s.line);
    for (const [along, k] of at) {
      const c = path.spot(along), d = k * (s.width / 2 - side + 0.35), x = c.x + c.nx * d, z = c.z + c.nz * d;
      if (solids?.met(x, z, ground(x, z) + 1) === undefined) lights.push(lamp({ x, z, nx: -k * c.nx, nz: -k * c.nz }, ground(x, z) + postHeight, 'globe', id));
    }
  }
  // the globe on an arm at the shop that closes Rua Larga towards the Largo do Castelo, and the bell across the way (gaps1-543)
  const larga = way('rua-larga-velha');
  if (larga) {
    const path = pathOf(larga.line), at = { x: 185, z: 119.4 };
    // the front of the shop looks east on to the square; the lamp hangs at its left end, by the next house
    const front = town.houses.filter(h => h.floors > 1).flatMap(h => houseRing(h).map((a, i, ring) => {
      const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = ((at.x - a[0]) * (b[0] - a[0]) + (at.z - a[1]) * (b[1] - a[1])) / l;
      const c = Math.max(0.5, Math.min(l - 0.5, k)) / l, out = (b[1] - a[1]) * (a[0] - h.at[0]) - (b[0] - a[0]) * (a[1] - h.at[1]) > 0 ? 1 : -1;
      return { x: a[0] + c * (b[0] - a[0]), z: a[1] + c * (b[1] - a[1]), nx: out * (b[1] - a[1]) / l, nz: out * (a[0] - b[0]) / l, l };
    })).filter(f => f.l > 3 && f.nx > 0.9 && Math.hypot(f.x - at.x, f.z - at.z) < 3).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))[0];
    if (front) lights.push(lamp(front, ground(front.x + front.nx, front.z + front.nz) + 4.1, 'arm', 'largo-do-castelo'));
    const c = path.spot(160); lights.push(lamp({ x: c.x - c.nx * 4.95, z: c.z - c.nz * 4.95, nx: c.nx, nz: c.nz }, ground(c.x, c.z) + 4.3, 'bell', larga.id));
  }
  // (two lamps of Avenida Sá da Bandeira stood aside when the streets went across its garden)
  const parted = (id: string) => id === 'jardim-sa-da-bandeira-lawns' && town.year >= PARTED ? bandeiraLamps(town.year).map((p) => [...bandeiraAt(p), 4.17] as const) : glassOf[id] ?? [];
  for (const m of town.monuments) for (const [x, z, high] of parted(m.id))
    lights.push({ ...lamp({ x, z, nx: 0, nz: 1 }, ground(x, z) + high, 'globe', m.id), bare: true });
  // and the lamps of the bridge of 1954, till steel ones came in their place
  if (town.year >= 1954 && town.year < 2000) for (const [x, z, y] of LIGHTS) lights.push({ ...lamp({ x, z, nx: 0, nz: 1 }, y, 'globe', 'santa-clara-bridge-town'), bare: true });
  // the four globes on each end of the steps of Estação Nova
  const station = town.monuments.find(m => m.id === 'station');
  if (station && town.year < STEP_LAMPS.until) for (const at of STEP_LAMPS.at) { const [x, z] = onMap([at[0], at[1]]); lights.push({ ...lamp({ x, z, nx: 0, nz: 1 }, (station.floor ?? ground(x, z)) + STEP_LAMPS.globes, 'globe', 'largo-das-ameias'), bare: true }); }
  if (town.year === 1960) {
    for (const mount of ['twin', 'tall'] as const) for (const [x, z] of SQUARE_1960[mount]) {
      const a = Math.hypot(x - 513, z + 47) || 1; lights.push(lamp({ x, z, nx: (x - 513) / a, nz: (z + 47) / a }, ground(x, z) + (mount === 'twin' ? twinHeight : tallHeight), mount, 'praca-da-republica'));
    }
    for (const [x, z] of CELAS_MASTS) lights.push(lamp({ x, z, nx: -0.85, nz: -0.53 }, ground(x, z) + 4.4 + ON_PAVEMENT, 'arm', 'largo-da-cruz-de-celas'));
    lights.push({ ...lamp({ x: ARCOS_HEAD[0], z: ARCOS_HEAD[1], nx: 0, nz: 1 }, ground(...ARCOS_HEAD) + HEAD, 'globe', 'rua-alexandre-herculano'), bare: true });
    // the white post with one lantern on the island by the arches: commons-125 (1964), its place by arquin-24624 (1951-53)
    lights.push(lamp({ x: ARCOS_LAMP[0], z: ARCOS_LAMP[1], nx: 0, nz: 1 }, ground(...ARCOS_LAMP) + tallHeight + ON_PAVEMENT, 'tall', 'arcos-do-jardim-1959'));
    for (const { at: [x, z], to: [nx, nz] } of FREITAS_LAMPS) lights.push(lamp({ x, z, nx, nz }, ground(x, z) + tubeHeight + 0.15, 'tube', 'calcada-martim-de-freitas'));
    lights.push(lamp(OLIVAIS_POLE, ground(OLIVAIS_POLE.x, OLIVAIS_POLE.z) + poleHeight, 'pole', 'largo-dos-olivais'));
  }
  // and the pairs of globes on the two tram posts before the Praça da República (portugal-301, TWINS of tramWires.ts)
  if (town.year === 1934) for (const [x, z] of [[159, -259], [196, -252]]) lights.push({ ...lamp({ x, z, nx: 0, nz: 1 }, ground(x, z) + 4.1, 'globe', 'avenida-sa-da-bandeira'), bare: true });
  for (const id of wired) {
    const s = way(id); if (!s) continue;
    const path = pathOf(s.line), count = Math.round(path.length / 38);
    for (let i = 0; i < count; i++) {
      const p = path.spot((i + 0.5) * path.length / count), high = ground(p.x, p.z) + 6.8;
      const ends = [-1, 1].map(k => { for (let d = s.width / 2 - 1; d < s.width / 2 + 4; d += 0.1) if (solids?.met(p.x + k * p.nx * d, p.z + k * p.nz * d, high) !== undefined) return [p.x + k * p.nx * d, p.z + k * p.nz * d]; });
      const [a, b] = ends; if (!a || !b || !free(p)) continue;
      const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, y = ground(x, z) + 6.4;
      lights.push({ ...lamp({ x, z, nx: p.tx, nz: p.tz }, y, 'span', id), wire: [a, b].map(([u, v]): [number, number, number] => [u, y + 0.9, v]) });
    }
  }
  for (const group of [avenues, streets]) for (const s of town.streets) {
    if (!group.has(s.id) && !(group === avenues && s.id === 'rua-olimpio-nicolau-rui-fernandes-1889') || wired.includes(s.id) || globes[s.id]) continue;
    const path = pathOf(s.line), count = Math.max(1, Math.round(path.length / 36));
    for (let i = 0; i < count; i++) { const best = facing(path.spot((i + 0.5) * path.length / count), s.width, i); if (best) hang(best, s.id, 'bell'); }
  }
  // the squares of the old town had theirs on the walls too: no posts stand on world-313 and portugal-509
  for (const id of ['largo-da-se-velha', 'largo-da-feira', 'terreiro-da-erva']) {
    const s = way(id); if (!s) continue;
    const path = pathOf(s.line, true), n = s.line.length, cx = s.line.reduce((a, p) => a + p[0] / n, 0), cz = s.line.reduce((a, p) => a + p[1] / n, 0);
    for (let q = 0; q < path.length; q += 6) {
      const c = path.spot(q), best = walls.filter(f => Math.hypot(f.x - c.x, f.z - c.z) < 6 && f.nx * (cx - f.x) + f.nz * (cz - f.z) > 0 && lights.every(l => l.site !== id || Math.hypot(l.x - f.x, l.z - f.z) > 34) && free(f))[0];
      if (best) hang(best, id, 'bell');
    }
  }
  return lights;
}

/** The streets of today that have the cast brackets: photographs of 2014 and 2025. */
const castToday = new Set(['rua-da-sofia', 'rua-ferreira-borges', 'rua-visconde-da-luz']);
/** Within the old quarters, but of the 20th century: no lanterns on walls there. */
const newWithin = /^(rua-larga|rua-de-sao-joao|rua-de-sao-pedro|rua-dos-estudos|largo-do-marques-de-pombal|largo-doutor-jose-rodrigues|praca-|avenida-|rua-lourenco-|rua-almeida-garrett|rua-tenente-valadim|rua-doutor-manuel-|rua-pedro-olaio|bairro-)/;

/** The street lamps of today. Masts, the white drops of the river park and the three-armed posts of the Portagem stand where the map has them (data/street-lamps.json). The black lanterns on the walls of the old town are on every
 * photograph of its streets of 2025; which house has one is known for few of them, so the places are a guess: one in some 27 m, now on this side and now on that. */
function todayLights(town: Town, ground: Ground, solids?: Solids | null) {
  const { lights, hang, facing } = fixings(town, ground, solids);
  lights.push(...velhaLanterns(town));
  for (const { at: [x, z], turn, mount, site, high } of standing.lamps as { at: number[]; turn: number; mount: 'three' | 'five' | 'tall' | 'mast' | 'wall' | 'drop' | 'plate' | 'low'; site: string; high?: number }[]) {
    const a = turn * Math.PI / 180;
    lights.push(lamp({ x, z, nx: Math.sin(a), nz: -Math.cos(a) }, (high ? ground(x + 0.8 * Math.sin(a), z - 0.8 * Math.cos(a)) + high : ground(x, z) + (mount === 'three' ? threeHeight : mount === 'five' ? fiveHeight : mount === 'tall' ? tallHeight : mount === 'low' ? lowHeight : mount === 'drop' ? dropHeight : mount === 'plate' ? plateHeight : mastHeight)), mount, site));
  }
  // the steel lamps of the bridge are drawn with it, in the places of the old ones
  if (town.streets.some(s => s.id === 'ponte-de-santa-clara')) for (const [x, z, y] of LIGHTS) lights.push({ ...lamp({ x, z, nx: 0, nz: 1 }, y + 0.6, 'mast', 'santa-clara-bridge-town', 0, -1.5), bare: true });
  const old = (town.quarters ?? []).filter(q => q.kind === 'town' && q.id !== 'bairro-de-santa-cruz');
  const within = town.streets.filter(s => (s.kind === 'street' || s.kind === 'lane') && !newWithin.test(s.id)).map(s => ({ s, path: pathOf(s.line) }))
    .filter(({ path }) => { const m = path.spot(path.length / 2); return old.some(q => inRing(m.x, m.z, q.outline)); });
  for (const main of [true, false]) for (const { s, path } of within) {
    if (castToday.has(s.id) !== main) continue;
    const count = Math.max(1, Math.round(path.length / 27));
    for (let i = 0; i < count; i++) { const best = facing(path.spot((i + 0.5) * path.length / count), s.width, i); if (best) hang(best, s.id, main ? 'cast' : 'wall'); }
  }
  return lights;
}

export function coimbraLights(town: Town, ground: Ground, solids?: Solids | null): Lamp[] {
  if (town.year === 2026) return todayLights(town, ground, solids);
  if (town.year === 1873) return gasLights(town, ground, solids);
  // the globes of 1934 still stand on gaps1-588 and alta-68 (1950s); the bells on the old streets in 1960 are a guess, the funnels of the Portagem are known
  if (town.year === 1934 || town.year === 1960) return electricLights(town, ground, solids);
  return town.year >= 650 && town.year <= 1777 ? privateLights(town, ground) : [];
}
