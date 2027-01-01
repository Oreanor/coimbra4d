import type { Builder } from '../build.ts';
import { boxFaces } from './medievalKit.ts';
import { flight, hole, leanTo, pierced, tiled, under, type Box, type Hole } from './medievalParts.ts';

/**
 * The Hospital dos Mirleus: sites/coimbra-timeline/dossiers/hospital-dos-mirleus/README.md. Only its place is told (across the lane from São Pedro); this is a guess of the
 * plainest kind: one long ward under a tiled roof, small windows high in the wall, one door to the lane, a low kitchen behind.
 */
export const mirleusHospice: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, ward: Box = [-w / 2, -d, w / 2, 0], kitchen: Box = [-w / 2 + 1, -d - 2.4, -w / 2 + 6.5, -d], eaves = h - 1.9;
  const door = hole(0, 1.5, 0, 2.45, 0.75), lights = [-6.2, -3.5, 3.5, 6.2].map((u) => hole(u, 0.55, 2, 2.8, 0)), back = hole(-w / 2 + 2, 0.95, 0, 2, 0);
  const rows: Record<number, Hole[][]> = { 0: [[door], ...detail === 0 ? [] : [lights]], 2: [[-1, 2.5, 6].map((u) => hole(-u, 0.55, 2, 2.8, 0))] };
  for (const [i, { f, half }] of boxFaces(kit, ...ward).entries()) {
    kit.material = 'plaster';
    // the door is higher than the sills beside it: the near drawing cuts the front in three
    if (i === 0 && detail === 0) for (const [a, b, list] of [[-half, -2, lights.slice(0, 2)], [-2, 2, [door]], [2, half, lights.slice(2)]] as const) pierced(f, a, b, under(ground, ward), eaves, [list], detail, { back: 'door', trim: 'stoneOld', w: 0.16, depth: 0.3 });
    else pierced(f, -half, half, under(ground, ward), eaves, rows[i] ?? [], detail, { back: 'dark', trim: 'stoneOld', w: 0.16, depth: 0.3 });
    if (i === 0) flight(f, 0, 0.85, 0, ground, detail);
    if (i === 0 && detail === 1) { kit.material = 'door'; f.fill(door, 0.07, 4); }
  }
  tiled(kit, ward, eaves, h, 'x', detail, { wall: 'plaster', tile: 'tileOld', over: 0.35 });
  for (const [i, { f, half }] of boxFaces(kit, ...kitchen).entries()) if (i) { kit.material = 'plaster'; pierced(f, -half, half, under(ground, kitchen), 2.2, i === 1 ? [[{ ...back, u: 0 }]] : [], detail, { back: 'door', trim: 'stoneOld', w: 0.14, depth: 0.25 }); if (i === 1) flight(f, 0, 0.6, 0, ground, detail); }
  leanTo(kit, kitchen, 'b', 2.2, 3.1, detail, { wall: 'plaster', tile: 'tileOld' });
};
export const MIRLEUS_KINDS: Record<string, Builder> = { mirleusHospice };
