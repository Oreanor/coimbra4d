import type { Builder } from '../build.ts';
import { sheet, type P2 } from './eastParts.ts';
import { facade, footOf, v3, type Box, type Detail, type MeshKit } from './modernParts.ts';

/**
 * Two great halls of our day whose roofs make their shape. Plans and every height: the laser survey of 2024; what the walls are: Street View
 * of 2023 and 2026 (dossiers/today/big-halls.md). Walls seen from no street are plain, that is a guess. No names of the firms on the walls.
 * A roof is given by its profile across the bays, x from left to right in the front's own frame; two heights at one x are an upright face.
 */
type Range = { x0: number; x1: number; back: number };

function heightsBetween(line: readonly P2[], x0: number, x1: number): P2[] {
  const out: P2[] = [], at = (x: number, a: P2, b: P2) => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1]; if (b[0] <= x0 || a[0] >= x1) continue;
    if (b[0] === a[0]) { out.push(b); continue; }
    const p: P2 = a[0] < x0 ? [x0, at(x0, a, b)] : a, q: P2 = b[0] > x1 ? [x1, at(x1, a, b)] : b;
    if (!out.length) out.push(p); out.push(q);
  }
  return out;
}

/** Roofs and plain walls over ranges of x that go back to different depths, from the front line `z`. `upright` clothes a face by the way it looks. */
function shed(kit: MeshKit, line: readonly P2[], z: number, ranges: readonly Range[], foot: number, roof: string, wall: string, upright: (east: boolean) => string, ends = wall) {
  for (const [k, { x0, x1, back }] of ranges.entries()) {
    const l = heightsBetween(line, x0, x1);
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]];
      if (a[0] === b[0]) { const east = b[1] < a[1]; kit.material = upright(east); kit.quad(v3(a[0], Math.min(a[1], b[1]), z), v3(a[0], Math.min(a[1], b[1]), back), v3(a[0], Math.max(a[1], b[1]), back), v3(a[0], Math.max(a[1], b[1]), z), v3(east ? 1 : -1, 0, 0)); continue; }
      kit.material = roof; kit.quad(v3(a[0], a[1], z), v3(b[0], b[1], z), v3(b[0], b[1], back), v3(a[0], a[1], back), v3(0, 1, 0));
      kit.material = wall; kit.quad(v3(a[0], foot, back), v3(b[0], foot, back), v3(b[0], b[1], back), v3(a[0], a[1], back), v3(0, 0, -1));
      kit.material = ends; kit.quad(v3(a[0], foot, z), v3(b[0], foot, z), v3(b[0], b[1], z), v3(a[0], a[1], z), v3(0, 0, 1));
    }
    const side = (x: number, y: number, other: Range | undefined, n: number) => {
      const from = other ? other.back : z; if (from <= back) return;
      kit.material = wall; kit.quad(v3(x, foot, from), v3(x, foot, back), v3(x, y, back), v3(x, y, from), v3(n, 0, 0));
    };
    side(x0, l[0][1], ranges[k - 1], -1); side(x1, l[l.length - 1][1], ranges[k + 1], 1);
  }
}

// The workshop of the town's buses on the Avenida da Guarda Inglesa: a saw of seven teeth with their glass to the north, a taller lean-to and a low
// vault at the south end. Floor 20.7 m. The avenue has a wall of bricks under a leaning white band, with pairs of upright lights and round ones.
const BUS_FLOOR = 20.7;
export const BUS_ROOF: readonly P2[] = ([
  [-50.6, 29.65], [-40.5, 27.1], [-40.5, 29.65], [-30.5, 27.15], [-30.5, 29.7], [-20.5, 27.15], [-20.5, 29.7], [-10.5, 27.2], [-10.5, 29.75], [-0.5, 27.15], [-0.5, 29.75], [10.1, 27],
  [16.9, 29.4], [16.9, 31.1], [18.1, 30.98], [23.6, 28.83], [29.9, 26.75], [29.9, 25.7], [33.1, 27], [35.6, 27.65], [38.1, 28], [40.6, 28.05], [45.1, 27.5], [50.9, 25.5],
] as P2[]).map(([x, y]) => [x, y - BUS_FLOOR]);
const BUS_RANGES: readonly Range[] = [{ x0: -50.6, x1: -28.8, back: -71 }, { x0: -28.8, x1: 32, back: -84.5 }, { x0: 32, x1: 50.9, back: -70.6 }];

export const busWorks: Builder = (kit, _it, ground, detail) => {
  const z = 1.2, front = 2.7, foot = Math.min(-0.4, footOf(ground, [-50.6, -84.5, 50.9, front])), L = -50.6, R = 50.9, S = 29.9, f = facade(kit, 0, front, 0, 1);
  shed(kit, BUS_ROOF, z, BUS_RANGES, foot, 'rust', 'limeSmoke', (east) => east ? 'rust' : 'glass', 'rust');
  // the wall to the avenue, before the saw, its white band leaning back
  const low = 4.6, high = 6.3; kit.material = 'brick'; f.panel(L, S, foot, low, 0); kit.material = 'limeOld'; f.panel(S, R, foot, low, 0);
  kit.quad(v3(L, low, front + 0.25), v3(R, low, front + 0.25), v3(R, high, front - 0.35), v3(L, high, front - 0.35), v3(0, 0.3, 1));
  kit.quad(v3(L, low, front), v3(R, low, front), v3(R, low, front + 0.25), v3(L, low, front + 0.25), v3(0, -1, 0));
  sheet(kit, [[L, z], [R, z], [R, front - 0.35], [L, front - 0.35]], high); kit.quad(v3(L, 4, z), v3(R, 4, z), v3(R, high, z), v3(L, high, z), v3(0, 0, -1)); // its back, where the roof is lower
  for (const [x, n] of [[L, -1], [R, 1]]) {
    kit.material = n < 0 ? 'brick' : 'limeOld'; kit.quad(v3(x, foot, z), v3(x, foot, front), v3(x, low, front), v3(x, low, z), v3(n, 0, 0));
    kit.material = 'limeOld'; kit.quad(v3(x, low, z), v3(x, low, front + 0.25), v3(x, high, front - 0.35), v3(x, high, z), v3(n, 0, 0));
  }
  if (detail === 2) return;
  for (let k = 0; k < 7; k++) {
    const u = -38 + k * 10; if (u > S - 2) break;
    kit.material = 'limeOld'; f.panel(u - 0.85, u + 0.85, 0.25, low, 0.03);
    kit.material = 'glass'; for (const s of [-1, 1]) f.panel(u + s * 0.48 - 0.24, u + s * 0.48 + 0.24, 0.6, low - 0.15, 0.05);
    if (detail === 0) { kit.material = 'iron'; for (const s of [-1, 1]) for (let y = 1.2; y < low - 0.3; y += 0.6) f.panel(u + s * 0.48 - 0.24, u + s * 0.48 + 0.24, y - 0.02, y + 0.02, 0.06); }
  }
  for (let k = 0; k < 8; k++) {
    const u = -43 + k * 10; if (u > S - 1) break;
    const disc = (r: number, d: number, matter: string) => { kit.material = matter; const n = detail ? 8 : 16, p = (i: number) => v3(u + Math.cos(i / n * Math.PI * 2) * r, 3.9 + Math.sin(i / n * Math.PI * 2) * r, front + d); for (let i = 0; i < n; i++) kit.tri(v3(u, 3.9, front + d), p(i), p(i + 1), v3(0, 0, 1)); };
    disc(0.48, 0.03, 'limeOld'); disc(0.36, 0.05, 'glass');
  }
  kit.material = 'limeAsh'; f.panel(-32.7, -30.9, 0, 2.5, 0.04); f.panel(-30.2, -29.3, 0, 2.05, 0.04);
  if (detail) return;
  kit.material = 'iron'; for (const u of [-31.8]) f.panel(u - 0.02, u + 0.02, 0, 2.5, 0.05);
  kit.material = 'concrete'; f.panel(L, R, foot, 0.25, 0.06);
};

// The foundry on the Estrada de Coselhas (founded 1946): five bays of low vaults, a long porch along the road under a band of brown ribbed sheet,
// the newest bay at the east end with a strip of glass under the same band. Floor 20.4 m.
const FOUNDRY_FLOOR = 20.4;
export const FOUNDRY_ROOF: readonly P2[] = ([
  [-60.6, 27.95], [-57.1, 28.85], [-53.6, 29.5], [-49.1, 29.78], [-46.1, 29.58], [-42.6, 29], [-37.6, 27.28], [-33.1, 28.1], [-29.6, 28.3], [-26.6, 28.05], [-22.1, 27.14], [-17.6, 28.25], [-13.6, 28.62], [-9.6, 28.28], [-5.6, 27.25],
  [-2.6, 28.44], [0.9, 29.02], [3.9, 29.28], [10.4, 29.25], [15.4, 28.69], [18.4, 27.98], [22.9, 29.01], [28.9, 29.48], [34.9, 29], [39.6, 27.9], [39.6, 26.65], [49.4, 28.55], [59.9, 26.5],
] as P2[]).map(([x, y]) => [x, y - FOUNDRY_FLOOR]);
const PORCH = -5.6, FAR = -70, EAST = 60.1, WEST = -60.6;

function ribs(kit: MeshKit, detail: Detail, from: number, to: number, y0: number, y1: number, put: (u: number) => ReturnType<typeof facade>) {
  if (detail) return; kit.material = 'plasterDark'; for (let u = from + 1.5; u < to; u += 3) put(u).panel(u - 0.03, u + 0.03, y0, y1, 0.02);
}

export const foundry: Builder = (kit, _it, ground, detail) => {
  const all: Box = [WEST, FAR, EAST, 0.6], foot = Math.min(-0.6, footOf(ground, all)), x0 = -59.8, z = 0.6, low = 2.6, top = 4.75;
  shed(kit, FOUNDRY_ROOF, PORCH, [{ x0: WEST, x1: 59.9, back: FAR }], foot, 'limeSmoke', 'limeAsh', () => 'limeAsh');
  // the band of brown sheet: over the bays that face the road, and round the newest one
  const s = facade(kit, 0, PORCH + 0.2, 0, 1), e = facade(kit, EAST, 0, 1, 0), high = 9.6, eaves = 8.05;
  kit.material = 'panelBrown'; s.panel(0.4, 39.6, 6.9, high, 0); s.panel(39.6, EAST, 5.4, eaves, 0); e.panel(-PORCH - 0.2, -FAR, 5.4, eaves, 0);
  const lid = (a: number, b: number, h: number, back: number) => { sheet(kit, [[a, back], [b, back], [b, PORCH + 0.2], [a, PORCH + 0.2]], h); kit.quad(v3(a, 5.4, back), v3(b, 5.4, back), v3(b, h, back), v3(a, h, back), v3(0, 0, -1)); };
  lid(0.4, 39.6, high, PORCH - 0.15); lid(39.6, EAST, eaves, PORCH - 0.15);
  for (const [x, n, a, b] of [[0.4, -1, 6.9, high], [39.6, 1, eaves, high]]) kit.quad(v3(x, a, PORCH - 0.15), v3(x, a, PORCH + 0.2), v3(x, b, PORCH + 0.2), v3(x, b, PORCH - 0.15), v3(n, 0, 0));
  sheet(kit, [[EAST - 0.35, FAR], [EAST, FAR], [EAST, PORCH - 0.15], [EAST - 0.35, PORCH - 0.15]], eaves);
  kit.quad(v3(EAST - 0.35, 5.4, FAR), v3(EAST - 0.35, 5.4, PORCH), v3(EAST - 0.35, eaves, PORCH), v3(EAST - 0.35, eaves, FAR), v3(-1, 0, 0)); kit.quad(v3(EAST - 0.35, 5.4, FAR), v3(EAST, 5.4, FAR), v3(EAST, eaves, FAR), v3(EAST - 0.35, eaves, FAR), v3(0, 0, -1));
  kit.material = 'limeAsh'; e.panel(-PORCH - 0.2, -FAR, foot, 5.4, -0.02); kit.quad(v3(59.9, foot, FAR), v3(EAST, foot, FAR), v3(EAST, 5.4, FAR), v3(59.9, 5.4, FAR), v3(0, 0, -1));
  sheet(kit, [[59.9, FAR], [EAST, FAR], [EAST, PORCH + 0.2], [59.9, PORCH + 0.2]], 5.4); kit.quad(v3(59.9, foot, PORCH + 0.2), v3(EAST, foot, PORCH + 0.2), v3(EAST, 5.4, PORCH + 0.2), v3(59.9, 5.4, PORCH + 0.2), v3(0, 0, 1));
  kit.material = 'glass'; e.panel(-PORCH + 1, -FAR - 1, 4.1, 5.3, 0.02); if (detail < 2) { kit.material = 'iron'; for (let u = 12; u < 69; u += 6.3) e.panel(u - 0.12, u + 0.12, 4.1, 5.3, 0.04); }
  // the porch along the road: a dark wall with two openings, gates of pale blue iron, the band over it, a flat roof
  const p = facade(kit, 0, z, 0, 1), doors = [[-2.5, 3.5], [30, 36]];
  kit.material = 'plasterDark'; let a = x0; for (const [l, r] of doors) { p.panel(a, l, foot, low, 0); p.panel(l, r, foot, -0.1, 0); a = r; } p.panel(a, EAST, foot, low, 0);
  for (const [l, r] of doors) {
    kit.material = 'dark'; p.panel(l, r, -0.1, low, -0.8); kit.material = 'azulejo'; p.panel(l, r, -0.1, 1.5, -0.25);
    kit.material = 'plasterDark'; for (const [x, n] of [[l, 1], [r, -1]]) kit.quad(v3(x, -0.1, z - 0.8), v3(x, -0.1, z), v3(x, low, z), v3(x, low, z - 0.8), v3(n, 0, 0)); kit.quad(v3(l, low, z - 0.8), v3(r, low, z - 0.8), v3(r, low, z), v3(l, low, z), v3(0, -1, 0)); kit.quad(v3(l, -0.1, z - 0.8), v3(r, -0.1, z - 0.8), v3(r, -0.1, z), v3(l, -0.1, z), v3(0, 1, 0));
  }
  kit.material = 'plasterDark'; for (const [x, n] of [[x0, -1], [EAST, 1]]) kit.quad(v3(x, foot, PORCH), v3(x, foot, z), v3(x, low, z), v3(x, low, PORCH), v3(n, 0, 0));
  kit.material = 'panelBrown'; const o = z + 0.25; facade(kit, 0, o, 0, 1).panel(x0, EAST, low, top, 0); for (const [x, n] of [[x0, -1], [EAST, 1]]) kit.quad(v3(x, low, PORCH), v3(x, low, o), v3(x, top, o), v3(x, top, PORCH), v3(n, 0, 0));
  kit.quad(v3(x0, low, z), v3(EAST, low, z), v3(EAST, low, o), v3(x0, low, o), v3(0, -1, 0)); kit.material = 'limeSmoke'; sheet(kit, [[x0, PORCH], [EAST, PORCH], [EAST, o], [x0, o]], top);
  ribs(kit, detail, x0, EAST, low, top, () => facade(kit, 0, o, 0, 1)); ribs(kit, detail, 0.4, 39.6, 6.9, high, () => s); ribs(kit, detail, 39.6, EAST, 5.4, eaves, () => s); ribs(kit, detail, 6, 70, 5.4, eaves, () => e);
};

export const BIG_HALL_KINDS: Record<string, Builder> = { busWorks, foundry };
