import type { Builder } from '../build.ts';
import { churchFrame } from './cruzForecourt.ts';
import { boxFaces, facade, UP, v3 } from './cruzKit.ts';
import { flat, hole, pierced, props, under, type Box } from './medievalParts.ts';

/**
 * The walled close of Santa Cruz north-east of its first church: "a wall round the convent, with towers", built by D. Telo before 1136. Its plan is
 * J. de Alarcão's (2022, Coimbra em 1537, pp. 65-67, fig. 22): four sides with buttresses 5.3 m apart and towers 4 m square at three corners, the
 * church at the fourth; two gates on the south, two doors on the west. He is not sure whether the towers were square or round, nor whether arches
 * joined the buttresses: none are drawn. The heights are a guess, so all of it is plain.
 */
const TOP = 6, TOWER = 9.5, THICK = 1.9, DEEP = 1.1;
const TOWERS: Box[] = [[-46.7, -36.8, -42.6, -32.7], [-46.9, -76, -42.8, -71.9], [-7.7, -76.7, -3.5, -72.6]];
/** each side: the way it looks, where its outer face lies, from where to where along it, its openings: middle, width, crown */
const SIDES: { n: readonly [number, number]; at: number; from: number; to: number; gates: readonly (readonly [number, number, number])[] }[] = [
  { n: [-1, 0], at: -44.5, from: -72, to: -36.7, gates: [] },
  { n: [0, -1], at: -74, from: -43, to: -7.6, gates: [] },
  { n: [1, 0], at: -5.4, from: -72.7, to: -46.6, gates: [[-55.1, 2.7, 3.1], [-70.6, 1.7, 2.8]] },
  { n: [0, 1], at: -35.2, from: -42.7, to: -11.9, gates: [[-35.2, 1.6, 2.6], [-13.9, 1.5, 2.6]] },
];
export const santaCruzWalls: Builder = (own, it, ground, detail) => {
  const { kit, land } = churchFrame(own, it, ground), wall = 'rough';
  for (const { n: [nx, nz], at, from, to, gates } of SIDES) {
    const mid = (from + to) / 2, half = (to - from) / 2, f = nx ? facade(kit, at, mid, nx, 0) : facade(kit, mid, at, 0, nz), g = nx ? facade(kit, at - nx * THICK, mid, -nx, 0) : facade(kit, mid, at - nz * THICK, 0, -nz), k = nx ? -nx : nz;
    const box: Box = nx ? [Math.min(at, at - nx * THICK), from, Math.max(at, at - nx * THICK), to] : [from, Math.min(at, at - nz * THICK), to, Math.max(at, at - nz * THICK)], foot = under(land, box);
    const doors = gates.map(([a, w, h]) => { const p = nx ? land(at + nx, a) : land(a, at + nz), y = Math.max(foot + 0.2, p); return hole((a - mid) * k, w, y, y + h); }).sort((a, b) => a.u - b.u);
    kit.material = wall; pierced(f, -half, half, foot, TOP, [doors], detail, { back: 'door', reveal: 'stoneOld', trim: 'stoneOld', w: 0.3, depth: 0.7 }); kit.material = wall; pierced(g, -half, half, foot, TOP, [], detail);
    kit.material = 'stoneOld'; flat(kit, box, TOP);
    const count = Math.round(half * 2 / 5.3), us = Array.from({ length: count + 1 }, (_, i) => -half + 0.5 + i * (half * 2 - 1) / count).filter((u) => doors.every((d) => Math.abs(u - d.u) > d.half + 0.8));
    kit.material = wall; props(f, us, 1, DEEP, foot, TOP - 0.5, detail);
    for (const [u, s] of [[-half, -1], [half, 1]]) kit.quad(f.at(u, foot, 0), f.at(u, foot, -THICK), f.at(u, TOP, -THICK), f.at(u, TOP, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  for (const b of TOWERS) { const foot = under(land, b); kit.material = wall; for (const { f, half } of boxFaces(kit, ...b)) { f.panel(-half, half, foot, TOWER, 0); if (detail < 2) { kit.material = 'stoneOld'; f.block(-half - 0.1, half + 0.1, TOWER - 0.25, TOWER, 0, 0.1); kit.material = wall; } } kit.material = 'stoneOld'; kit.quad(v3(b[0], TOWER, b[1]), v3(b[2], TOWER, b[1]), v3(b[2], TOWER, b[3]), v3(b[0], TOWER, b[3]), UP); }
};
