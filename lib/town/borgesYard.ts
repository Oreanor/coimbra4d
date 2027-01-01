import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { AdjoiningRoof, Ground, House } from './city.ts';
import type { Detail } from './build.ts';

// The low buildings in the yard between 2780, 5106, 1373, 1906625611 and 6968, Rua Ferreira Borges, 2026 (ticket 1094). No map has them.
// Orthophotos of 2021 and 2024, heights of the DGT laser of July 2024, moved by its common shift of 0.59, -0.51 m. They have been there since 2021 at the
// latest; what stood there before is not known. Nobody has photographed their walls: they are left blind. Dossier today/ferreira-borges.
type Q = readonly [number, number];
type Plane = readonly [number, number, number];
type Body = { ring: readonly Q[]; roof: Plane; tiles: string; wall: string };
const level = (y: number): Plane => [0, 0, y];
/** North of 6968: a flat grey roof, then red sheets that climb to the east. South of it: a terrace, a shed under tiles, a strip along the high wall with its own ridge. */
const BODIES: readonly Body[] = [
  { ring: [[-283.1, 124.7], [-278.7, 125.84], [-279.6, 131.1], [-279.9, 132.48], [-283.97, 131.42]], roof: level(38.1), tiles: 'limeAsh', wall: 'limeSmoke' },
  { ring: [[-278.7, 125.84], [-275.8, 126.6], [-269.9, 126.6], [-270.6, 131.9], [-271.7, 131.98], [-279.6, 131.1]], roof: [.24, 0, 104.09], tiles: 'red', wall: 'limeSmoke' },
  { ring: [[-280.45, 135.7], [-274.9, 136.33], [-274.9, 139.3], [-281.12, 139.3]], roof: level(34.7), tiles: 'concrete', wall: 'limeSmoke' },
  { ring: [[-281.12, 139.3], [-276.2, 139.3], [-276.2, 142.8], [-277.6, 142.98], [-281.73, 142.33]], roof: [0, .22, 6.75], tiles: 'tile', wall: 'limeSmoke' },
  { ring: [[-274.9, 136.35], [-271.45, 136.7], [-271.87, 139.3], [-274.9, 139.3]], roof: [0, .45, -22.55], tiles: 'tile', wall: 'limeSmoke' },
  { ring: [[-276.2, 139.3], [-271.87, 139.3], [-272.1, 140.7], [-272.5, 142.9], [-276.2, 142.9]], roof: [0, -.2, 67.99], tiles: 'tile', wall: 'limeSmoke' },
  { ring: [[-277.5, 142.98], [-276.2, 142.9], [-272.5, 142.9], [-272.7, 144.2], [-277.3, 144.2]], roof: [0, -.2, 67.99], tiles: 'tile', wall: 'limeSmoke' },
];
/** 1 m: the highest a body of the yard comes up each wall that looks on it: seed, first corner, [edge, from, to, top]. */
const WALLS: Record<number, readonly [Q, readonly (readonly [number, number, number, number])[]]> = {
  331883425: [[-294, 128.8], [[2, 0, 3.25, 38.1], [2, 3.25, 6.9, 34.75], [3, 0, 4.25, 38.1]]],
  253051843: [[-293.1, 122], [[2, 0, 6.96, 38.1]]],
  1692016111: [[-291.3, 107.9], [[1, 10.35, 17.9, 38.1]]],
  220323618: [[-271.7, 132], [[0, 0, 4.1, 38.9], [0, 4.1, 7.95, 37.9], [2, 0, 5.45, 34.75], [2, 5.45, 7.75, 39.05]]],
  1906625611: [[-295.4, 140.2], [[5, 0, 4.2, 38.1]]],
};
export const yardBeside = (h: House): AdjoiningRoof[] => {
  const w = WALLS[h.seed], p = h.outline?.[0];
  return w && p && p[0] === w[0][0] && p[1] === w[0][1] ? w[1].map(([edge, start, end, top]) => ({ edge, start, end, top })) : [];
};

const UP = v3(0, 1, 0);
/** Drawn with 2780, whose wall bounds both halves of the yard. */
export function borgesYard(kit: MeshKit, h: House, year: number, ground: Ground | undefined, detail: Detail) {
  if (year !== 2026 || h.seed !== 331883425 || !yardBeside(h).length) return;
  const saved = kit.material;
  for (const { ring, roof: [a, b, c], tiles, wall } of BODIES) {
    const top = ([x, z]: Q) => a * x + b * z + c, low = Math.min(...ring.map(([x, z]) => ground ? ground(x, z) : 32)) - .5;
    kit.material = wall;
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; kit.quad(v3(p[0], low, p[1]), v3(q[0], low, q[1]), v3(q[0], top(q), q[1]), v3(p[0], top(p), p[1]), v3(q[1] - p[1], 0, p[0] - q[0])); });
    kit.material = tiles;
    const m: Q = [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; kit.tri(v3(p[0], top(p), p[1]), v3(q[0], top(q), q[1]), v3(m[0], top(m), m[1]), UP); });
  }
  // the white wall between the grey roof and the red one
  const slab = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => kit.box((x0 + x1) / 2, (z0 + z1) / 2, y0, y1, (x1 - x0) / 2, (z1 - z0) / 2);
  kit.material = 'white'; slab(-279.35, -279.05, 126, 131, 37, 39.3);
  if (detail < 2) {
    // the pale light in the red sheets; the low cover on the terrace against 2780
    const y = (x: number) => .24 * x + 104.09 + .1;
    kit.material = 'limeFaint'; kit.quad(v3(-277.5, y(-277.5), 126.5), v3(-274.6, y(-274.6), 126.9), v3(-274.6, y(-274.6), 129.7), v3(-277.5, y(-277.5), 129.6), UP);
    if (detail === 0) {
      kit.material = 'ironWhite';
      for (let i = 0; i <= 3; i++) { const x = -277.5 + 2.9 * i / 3; kit.box(x, 128.15, y(x) - .1, y(x) + .05, .03, 1.55); }
    }
    kit.material = 'slate'; slab(-280.6, -277.6, 137, 139.1, 34.65, 35.1);
  }
  kit.material = saved;
}
