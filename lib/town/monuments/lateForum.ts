// Local frame and metres of roman.ts. Study of a single possible state, not the date of the collapse.
// Silva 2015 I pp.100–101, 146–150, 324, II fig.142. Everything above the platform is a guess.
// See sites/catalog/facts/coimbra-650.md and sites/catalog/forum-650/README.md.
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade, turned } from '../../../src/world3d/landmarks/parts.ts';
import { crate, forumLane, porticoLights, springFeed } from './roman.ts';
import { AXIS, BACK_GAP, BAY, COURT_COLUMNS, WEST_PIERS, PORTICO_LEVEL } from './forumPlan.ts';
import type { Builder, MeshKit, Detail } from '../build.ts';
import type { Ground } from '../city.ts';

const up = v3(0, 1, 0), west = v3(0, 0, 1);
const axis = (i: number) => AXIS[i];

// The ground has no cut for the tank. The deposit covers the floor and trails over the paving.
// The dated sherds tell us when this could start, not the height, profile or colour in 650.
function spring(kit: MeshKit, ground: Ground, detail: Detail) {
  const x = -8.3, front = 4.76, floor = -13.4, sill = floor + 2.65 - 0.96;
  const f = facade(kit, x, front, 0, 1);
  const hole = { u: 0, half: 0.96, y0: floor, spring: sill, rise: 0.96 };
  kit.material = 'wallRough';
  f.wall(-1.59, 1.71, -14, -10.16, [hole], detail ? 6 : 16, { depth: 1.92, reveal: 'stoneOld' });
  springFeed(kit, detail, true);
  kit.material = 'wallRough';
  crate(kit, x - 1.59, x + 1.71, -14, -10.16, 1.4, front, 'lrt');
  kit.material = 'stoneDark';
  f.surround(hole, 0.26, 0.033, detail ? 6 : 16);
  if (!detail) {
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 16 + 0.007, b = (i + 1) * Math.PI / 16 - 0.007;
      const at = (r: number, t: number) => v3(x + r * Math.cos(t), sill + r * Math.sin(t), front + 0.05);
      kit.material = ['stoneOld', 'dressed', 'stone', 'wallDressed'][i % 4];
      kit.quad(at(0.962, a), at(1.217, a), at(1.217, b), at(0.962, b), west);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      kit.material = i % 2 ? 'stoneOld' : 'stone';
      f.block(s * 1.09 - 0.127, s * 1.09 + 0.127, floor + 0.338 * i + 0.004, floor + 0.338 * (i + 1) - 0.004, 0.032, 0.047);
    }
    kit.material = 'stoneOld';
    crate(kit, x - 1.1, x + 1.1, -13.1, -12.36, front, 5);
  }
  const height = (u: number, z: number) => {
    const d = u - x + 0.11 * Math.sin(5 * z), t = Math.max(0, z - 4.57);
    return -11.55 - 0.069 * (z - 2) - 0.29 * t - 0.084 * t * t - 0.28 * d * d - 0.72 * Math.max(0, Math.abs(d) - 0.86)
      + 0.031 * Math.sin(u * 11 + z * 2.7) + 0.042 * Math.cos(u * 7 - z * 6);
  };
  const n = [28, 12, 6][detail];
  const pt = (i: number, j: number) => {
    const z = 2.75 + 4.45 * j / n, u = x + (i * 2 / n - 1) * (z < 4.75 ? 1.28 : 1.9);
    return v3(u, height(u, z), z);
  };
  kit.material = 'bedEarth';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
    kit.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), up);
  if (detail) return;
  for (let i = 0; i < 108; i++) {
    const u = x + 1.35 * Math.sin(13.126 * i), z = 4.12 + ((i * 47) % 109) / 37;
    if (z < front && Math.abs(u - x) > 0.91) continue;
    const y = Math.max(height(u, z), ground(u, z)), w = 0.031 + (i % 9) * 0.008;
    kit.material = ['brick', 'rubbleWarm', 'stoneOld', 'rubbleDark', 'stoneDark'][i % 5];
    const apex = v3(u, y + w * (i % 5 ? 0.76 : 0.3), z);
    const p = (a: number) => v3(u + w * Math.sin(a), y - 0.036, z + w * 0.74 * Math.cos(a));
    for (let j = 0; j < 5; j++) kit.tri(p(j * 2 * Math.PI / 5), p((j + 1) * 2 * Math.PI / 5), apex, up);
  }
}

export const lateForum: Builder = (kit, _it, ground, detail) => {
  forumLane(kit, ground, detail);
  spring(kit, ground, detail);
  const wall = (x: number, X: number, z: number, Z: number, h: number, low = -0.02, mat = 'wallRough') => {
    kit.material = mat;
    crate(kit, x, X, low, h, z, Z);
  };
  // Western portico is still lower than the square. No evidence that it was already levelled in the 7th century.
  wall(-31.1, 31.1, -34.5, -4.85, 0, -1.59, 'paving');
  wall(-31.1, -23.5, -4.85, 0, 0, -1.59, 'stoneOld');
  wall(23.2, 31.1, -4.85, 0, 0, -1.59, 'stoneOld');
  porticoLights(kit, detail, 650);
  wall(-23.5, 23.2, -4.85, 0, PORTICO_LEVEL, -1.59, 'gravel');
  // Inferred survival of the central treads at both breaks of level.
  // Limit the exposed steps to the gap in the surviving eastern wall.
  for (let i=0;i<6;i++) wall(-1.48,1.48,-35.7-.41*i,i ? -35.7-.41*(i-1) : -34.5,-.2*i,-1.62,'stoneOld');
  for (let i=0;i<4;i++) wall(-1.5,1.5,-4.85+i*.3,-4.85+(i+1)*.3,PORTICO_LEVEL*i/4,-1.21,'stoneOld');
  wall(-23.5, 23.2, -0.08, 0, 0, PORTICO_LEVEL, 'stoneOld');

  const face = facade(kit, 0, 0, 0, 1);
  const holes = [0, 1, 2].map(i => ({ u: axis(i) + BAY / 2, half: 1.47, y0: 0, spring: 3.63, rise: 1.47 }));
  const n = [12, 6, 4][detail];
  kit.material = 'limeWarm';
  face.wall(axis(0) - 0.66, axis(3) + 0.66, 0, 5.92, holes, n, { depth: 0.85, reveal: 'stoneOld' });
  kit.material = 'wallRough';
  facade(kit, 0, -0.85, 0, -1).wall(-axis(3) - 0.66, -axis(0) + 0.66, 0, 5.92, holes.map(h => ({ ...h, u: -h.u })).reverse(), n);
  // both broken ends of the arches: a wall with openings is drawn without its ends
  crate(kit, axis(0) - 0.66, axis(3) + 0.66, 0, 5.92, -0.85, 0, 'lr');
  kit.material = 'stone';
  if (detail < 2) for (const h of holes) face.surround(h, 0.32, 0.085, n);
  wall(axis(0) - 0.7, axis(3) + 0.7, -0.94, 0.09, 6.14, 5.91, 'stoneOld');
  for (const [i, h] of WEST_PIERS.entries()) {
    const x = axis(i);
    wall(x - 0.61, x + 0.61, -0.85, 0, i < 4 ? 0 : h, PORTICO_LEVEL);
    if (detail === 2) continue;
    wall(x - 0.46, x + 0.46, 0, 0.49, Math.min(1.07, h), 0, 'stoneOld');
    if (h > 1.22) {
      kit.material = 'stone';
      turned(kit, x, 0, [[0.37, 1.07], [0.37, 1.17], [0.29, 1.22], [0.26, h], [0.001, h]], n);
      if (i < 4) wall(x - 0.41, x + 0.41, -0.09, 0.46, 5.87, 5.57, 'stone');
    }
  }
  // Returns on the approximate lines of the old rooms. The breaks are illustrative.
  for (let i = 0; i < 17; i++) {
    const z = -34.5 + 2 * i;
    wall(30.25, 31.1, z, z + 2, 3.25 + 1.9 * Math.cos(i * 0.64));
    if (i > 1 && i < 14 && i !== 8 && i !== 9) {
      wall(-14.97, -14.35, z, z + 2, 1.25 + 0.7 * Math.sin(i));
      if (i < 5 || i > 9) wall(23.2, 23.98, z, z + 2, 2.36 + 0.88 * Math.cos(i));
    }
  }
  for (let i = 0; i < 20; i++) {
    const x = -31.1 + 3.11 * i;
    if (x + 1.555 > BACK_GAP[0] && x + 1.555 < BACK_GAP[1]) continue;
    wall(x, x + 3.11, -34.5, -33.65, 1.7 + 0.36 * Math.abs(i - 9.5) + 0.38 * Math.sin(i * 3.7));
  }
  wall(-31.1, -30.25, -34.5, -5.2, 4.92);
  wall(-31.1, -30.25, -5.2, -0.5, 3.86);
  wall(-31.1, -23.26, -0.86, 0, 4.7);
  wall(23.25, 31.1, -0.86, 0, 3.14);

  // The lean-to is a way to show continued use, with no known tenant or purpose.
  for (let j = 0; j <= 7; j++) {
    const z = -32.7 + j * 3.86;
    wall(-23.84, -23.28, z - 0.24, z + 0.24, 3.4, 0, 'timber');
    if (!detail) wall(-23.94, -23.18, z - 0.34, z + 0.34, 0.32, 0, 'stoneOld');
  }
  wall(-23.85, -23.24, -33.75, -5.21, 3.53, 3.25, 'timber');
  const at = (x: number, z: number, down = 0) => v3(x, 5.07 - (x + 30.8) * 1.6 / 7.86 - down, z);
  const X = -22.94, x = -30.8, z = -33.74, Z = -4.94;
  kit.material = 'tileOld';
  kit.quad(at(x, z), at(x, Z), at(X, Z), at(X, z), up);
  kit.material = 'timber';
  kit.quad(at(x, z, 0.16), at(X, z, 0.16), at(X, Z, 0.16), at(x, Z, 0.16), v3(0, -1, 0));
  // its upper edge stands a hand above the wall it leans on
  kit.quad(at(x, z, 0.17), at(x, Z, 0.17), at(x, Z), at(x, z), v3(-1, 0, 0));
  for (const a of [z, Z]) kit.quad(at(x, a, 0.17), at(x, a), at(X, a), at(X, a, 0.17), v3(0, 0, a === z ? -1 : 1));
  wall(X - 0.12, X, z, Z, 3.47, 3.29, 'timber');
  if (detail === 2) return;
  for (const { x, z, height: h } of COURT_COLUMNS) {
    if (!h) continue;
    kit.material = 'stone';
    turned(kit, x, z, [[0.42, 0], [0.42, 0.15], [0.34, 0.21], [0.29, 0.29], [0.25, h], [0.001, h]], n);
  }
  if (!detail) for (let i = 0; i < 104; i++) {
    const u = -21 + i * 37 % 50, v = -33 + i * 29 % 26;
    if (Math.abs(u) < 12 && v > -25 && v < -10) continue;
    wall(u, u + 0.4 + (i % 4) * 0.19, v, v + 0.48, i % 7 ? 0.025 : 0.35, -0.015, i % 7 ? 'gravel' : 'stoneOld');
  }
};
