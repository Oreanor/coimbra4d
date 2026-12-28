import type { Box } from './medievalParts.ts';
import { west } from './cruzAccess.ts';

export const SITE = { at: [-277.1, -201.8] as const, turn: 261.25, sill: 19.34 };
export const ORIGIN = { x: 0.49, y: 0.04, z: 0.125 };

/**
 * The walled close of Santa Cruz north-east of its first church: "a wall round the convent, with towers", built by D. Telo before 1136. Its plan is
 * J. de Alarcão's (2022, Coimbra em 1537, pp. 65-67, fig. 22): four sides with buttresses 5.3 m apart and towers 4 m square at three corners, the
 * church at the fourth; two gates on the south, two doors on the west. He is not sure whether the towers were square or round, nor whether arches
 * joined the buttresses: none are drawn. The heights are a guess, so all of it is plain.
 */
export const TOP = 6, TOWER = 9.5, THICK = 1.9, DEEP = 1.1;
export const TOWERS: Box[] = [[-46.7, -36.8, -42.6, -32.7], [-46.9, -76, -42.8, -71.9], [-7.7, -76.7, -3.5, -72.6]];
/** each side: the way it looks, where its outer face lies, from where to where along it, its openings: middle, width, crown */
export const SIDES: { n: readonly [number, number]; at: number; from: number; to: number; gates: readonly (readonly [number, number, number])[] }[] = [
  { n: [-1, 0], at: -44.5, from: -72, to: -36.7, gates: [] },
  { n: [0, -1], at: -74, from: -43, to: -7.6, gates: [] },
  { n: [1, 0], at: -5.4, from: -72.7, to: -46.6, gates: [[-55.1, 2.7, 3.1], [-70.6, 1.7, 2.8]] },
  { n: [0, 1], at: -35.2, from: -42.7, to: -11.9, gates: [[-35.2, 1.6, 2.6], [-13.9, 1.5, 2.6]] },
];

/** Work in the church's frame, not the broad reservation in monuments.json. */
export function closePoint(x: number, z: number): [number, number] {
  const turn = SITE.turn * Math.PI / 180, c = -Math.cos(turn), s = Math.sin(turn);
  return [SITE.at[0] + (x + ORIGIN.x) * c + (z + ORIGIN.z) * s,
    SITE.at[1] - (x + ORIGIN.x) * s + (z + ORIGIN.z) * c];
}
export const closeRing = ([x,z,X,Z]: Box) => [closePoint(x,z), closePoint(X,z), closePoint(X,Z), closePoint(x,Z)];

export const sides = SIDES.map(({ n: [nx,nz], at, from, to, gates }) => {
  const mid = (from + to) / 2, half = (to - from) / 2, k = nx ? -nx : nz;
  const strip = (a: number, b: number, d0: number, d1: number): Box => {
    const sign = nx || nz, lo = at + Math.min(sign * d0, sign * d1), hi = at + Math.max(sign * d0, sign * d1);
    return nx ? [lo,a,hi,b] : [a,lo,b,hi];
  };
  const count = Math.round(half * 2 / 5.3);
  const us = Array.from({ length: count + 1 }, (_, i) => -half + .5 + i * (half * 2 - 1) / count)
    .filter(u => gates.every(([a,w]) => Math.abs(u - (a - mid) * k) > w / 2 + .8));
  const box = strip(from, to, -THICK, 0);
  // Only the south door of the west face leads into the older walk. The
  // cart gate, Espada-Cinta and the door towards the dormitory stay shut.
  const bodies = nz === 1 ? [strip(from, west[0] - ORIGIN.x, -THICK, 0), strip(west[2] - ORIGIN.x, to, -THICK, 0)] : [box];
  const piers = us.map(u => strip(mid + u*k - .5, mid + u*k + .5, 0, DEEP));
  return { nx,nz,at,mid,half,k,gates,us,box,bodies,piers };
});

export const closeSolids = [
  ...sides.flatMap(s => [...s.bodies, ...s.piers].map(b => ({ ring: closeRing(b), high: SITE.sill + TOP }))),
  ...TOWERS.map(b => ({ ring: closeRing(b), high: SITE.sill + TOWER })),
];
