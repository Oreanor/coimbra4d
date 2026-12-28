import { MeshKit } from './build.ts';
import type { Ground, House, Town } from './city.ts';
import { doorways, openings } from './houses.ts';
import { houseRing, type Solids } from './solids.ts';
import { chance, gateJambs, pathOf } from './walls.ts';

// Positions are estimates. See sites/coimbra-timeline/dossiers/night-lamps.md for
// the later survey, the photograph and the limits of both.
export const reach = { watch: 0.46, niche: 0.23, oil: 0.44, gas: 1.38, short: 0.78, post: 0 } as const;
export type Mount = keyof typeof reach;
type Face = { x: number; z: number; nx: number; nz: number };
export type Lamp = Face & { y: number; mount: Mount; site: string };
export const postHeight = 3.72;

function lamp(face: Face, y: number, mount: Mount, site: string, along = 0, depth = 0): Lamp {
  const { x, z, nx, nz } = face, d = reach[mount] + depth;
  return { x: x + nx * d + nz * along, y, z: z + nz * d - nx * along, nx, nz, mount, site };
}

function front(h: House) {
  const [[a, b], [c, d]] = houseRing(h), length = Math.hypot(c - a, d - b) || 1;
  return { x: (a + c) / 2, z: (b + d) / 2, nx: (b - d) / length, nz: (c - a) / length, length };
}

const churches: Record<string, [number, number]> = {
  // metres to the side of the door and back from the front of the porch
  'se-velha': [2.91, 0], 'sao-salvador': [-3.6, -0.9],
  'sao-pedro': [3.05, -0.9], 'sao-cristovao': [4.1, -0.9],
};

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
    const share = h.kind === 'tower' || h.kind === 'palace' ? 0.46 : h.kind === 'court' || h.kind === 'domus' ? 0.035 : 0;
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
  'largo-da-feira', 'largo-da-se-velha', 'terreiro-da-erva', 'largo-do-mercado-1867']);
const streets = new Set([
  'rua-de-quebra-costas', 'rua-borges-carneiro', 'rua-do-cabido', 'rua-dos-coutinhos', 'rua-de-sobre-ribas',
  'rua-do-loureiro', 'rua-de-sao-salvador', 'rua-da-matematica', 'rua-joao-jacinto', 'couraca-dos-apostolos',
  'rua-do-colegio-novo', 'rua-da-ilha', 'rua-do-norte', 'rua-joaquim-antonio-de-aguiar', 'rua-fernandes-tomas',
  'rua-de-sao-cristovao', 'rua-jose-falcao', 'couraca-de-lisboa', 'rua-de-sao-joao-velha', 'rua-de-sao-pedro-velha',
  'rua-dos-estudos-velha', 'rua-da-trindade', 'rua-de-sao-jeronimo', 'rua-dos-apostolos', 'rua-de-entre-colegios',
  'rua-do-corpo-de-deus', 'rua-do-sargento-mor', 'rua-da-sota', 'rua-das-azeiteiras', 'rua-das-ras',
  'rua-adelino-veiga', 'rua-eduardo-coelho', 'rua-das-padeiras', 'rua-do-corvo', 'rua-da-louca', 'rua-da-moeda',
  'rua-do-paco-do-conde', 'rua-velha', 'rua-da-moeda-oeste', 'rua-direita-de-fora', 'rua-do-carmo', 'rua-nova',
  'rua-joao-cabreira', 'rua-dos-oleiros', 'rua-da-madalena', 'rua-de-montarroio-low', 'rua-da-alegria-1778',
]);

function gasLights(town: Town, ground: Ground, solids?: Solids | null) {
  const lights: Lamp[] = [], kit = new MeshKit();
  const free = (p: Face) => lights.every(l => (l.x - p.x) ** 2 + (l.z - p.z) ** 2 > 18 ** 2);
  const post = (x: number, z: number, site: string) => {
    const y = ground(x, z) + postHeight, p = { x, z, nx: 0, nz: 1 };
    if (free(p) && solids?.met(x, z, y - 1) === undefined) lights.push(lamp(p, y, 'post', site));
  };
  const walls = town.houses.filter(h => h.floors > 1 && h.w >= 3).map(h => ({ h, ...front(h) }));
  function hang(best: typeof walls[number], id: string, long: boolean) {
    const { h, length } = best, face = openings(kit, h, town.year, ground)[0];
    const high = face.levels[1] ?? 3.25;
    // The bracket runs just below the first floor. Avoid doorways and shop windows.
    const u = [-0.5, 0.5, 0, -0.24, 0.24].map(t => t * (length - 0.8)).find(a =>
      face.floors[0]?.every(o => o.y1 < high - 0.58 || Math.abs(a - o.u) > o.half + 0.14));
    if (u !== undefined) {
      const light = lamp(best, h.floor + high + 0.35, long ? 'gas' : 'short', id, u);
      if (free(light) && solids?.met(light.x, light.z, light.y) === undefined) {
        lights.push(light);
        return true;
      }
    }
    return false;
  }
  // The Conway view looks across the Largo da Feira. Two standards flank
  // the cathedral steps, with a projecting lantern on the row to the west.
  const nova = town.monuments.find(m => m.id === 'se-nova');
  if (nova) {
    const a = nova.turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a);
    for (const u of [-13.7, 13.7]) {
      post(nova.at[0] + nx * 6 + nz * u, nova.at[1] + nz * 6 - nx * u, 'largo-da-feira');
    }
    const west = walls.find(f => Math.hypot(f.x - 93.6, f.z - 12.1) < 1);
    if (west) hang(west, 'largo-da-feira', true);
  }
  for (const group of [squares, avenues, streets]) for (const street of town.streets) {
    if (!group.has(street.id)) continue;
    const { id, width, line } = street, square = group === squares, wide = group === avenues;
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
      // Find a house facing this stretch. Prefer alternating sides where possible.
      let best: typeof walls[number] | undefined, score = Infinity;
      for (const f of walls) {
        const dx = p.x - f.x, dz = p.z - f.z;
        if (Math.abs(dx) > 16 || Math.abs(dz) > 16) continue;
        const across = dx * f.nx + dz * f.nz, side = f.nx * p.nx + f.nz * p.nz;
        if (across < 0.9 || across > width / 2 + 3.5 || Math.abs(side) < 0.77) continue;
        const cost = Math.abs(dx * f.nz - dz * f.nx) + Math.abs(across - width / 2) + (side * (i % 2 ? 1 : -1) < 0 ? 2 : 0);
        if (cost < 14 && cost < score && free(f)) { best = f; score = cost; }
      }
      if (best && hang(best, id, width >= 5 || wide)) continue;
      if (wide && width > 6) {
        const d = (i % 2 ? 1 : -1) * (width / 2 - 0.68);
        post(p.x + d * p.nx, p.z + d * p.nz, id);
      }
    }
  }
  return lights;
}

export function lightsFor(town: Town, ground: Ground, solids?: Solids | null): Lamp[] {
  if (town.year === 1873) return gasLights(town, ground, solids);
  return town.year >= 650 && town.year <= 1777 ? privateLights(town, ground) : [];
}
