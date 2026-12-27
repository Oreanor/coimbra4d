import type { Landmark, LandmarkSolid } from './registry.ts';

// The Pantheon in Rome, in metres in its own frame: the middle of the round hall at the origin, +z out of the portico to
// the square (north), +x to the west. Place, turn, the columns and the rings of the dome after the map's own parts;
// heights after the published measurements (hall 43.44 m wide and high, order 14.15 m, 45.6 m over all).
//
// The square lies lower than the ground at the back: the whole house stands level (`level` over the anchor's ground),
// half sunk behind, as it really is; the fountain in the square has a level of its own.

export const PANTHEON = {
  level: -1.2, foot: -5,
  /** the hall: inner radius, the drum's outer one, its cornices, its top */
  inner: 21.72, drum: 28.5, bands: [[10.6, 11.6], [20.6, 21.6], [28.9, 30.1]], ledge: 0.65, wall: 30.1,
  floor: 0.4, spring: 22.1,
  /** the dome outside: seven rings stepping in, then a smooth cap up to the round opening */
  rings: [[26.2, 31.1], [24.7, 32.2], [23.3, 33.2], [22, 34.2], [20.6, 35.1], [19.3, 36], [18, 36.8]], eye: 4.5, top: 45.6,
  /** the block between the hall and the portico */
  block: { half: 18, z0: 19.5, z1: 32.8, top: 30.1 },
  door: { half: 2.95, top: 12.2, leaf: 2.22, leafTop: 7.95, z: 27.6 },
  niche: { x: 12.25, r: 3.3, spring: 8.6 },
  portico: {
    front: 48.3, rows: [43.55, 38.95], x: [2.44, 7.31, 12.18, 17.05], back: [7.31, 17.05], r: 0.74,
    half: 18.1, z1: 49.6, y1: 14.55, frieze: 17.3, eaves: 18, rise: 7.3,
  },
  /** the chambers behind, towards the basilica of Neptune */
  rear: { half: 24.4, z0: -33.3, z1: -15.5, top: 13.5 },
  fountain: { x: 2.3, z: 84.4, r: 6.6, basin: 3.7, lift: -0.55, obelisk: 7.4, top: 14.5 },
} as const;

type Ring = [number, number][];
const box = (x0: number, z0: number, x1: number, z1: number): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** A piece of a ring wall between two radii, from angle a0 to a1 (from +x towards +z). */
const arc = (r0: number, r1: number, a0: number, a1: number, n: number): Ring => {
  const p = (r: number, k: number): [number, number] => [Math.cos(a0 + (a1 - a0) * k / n) * r, Math.sin(a0 + (a1 - a0) * k / n) * r];
  return [...Array.from({ length: n + 1 }, (_, k) => p(r1, k)), ...Array.from({ length: n + 1 }, (_, k) => p(r0, n - k))];
};
const disc = (r: number, n: number, x = 0, z = 0): Ring => Array.from({ length: n }, (_, k) => [x + Math.cos((k + 0.5) / n * Math.PI * 2) * r, z + Math.sin((k + 0.5) / n * Math.PI * 2) * r]);

/** The dome's height inside at a distance from the middle. */
export const domeInside = (r: number) => PANTHEON.spring + Math.sqrt(Math.max(0, PANTHEON.inner ** 2 - r * r));

/** The house itself on a level of its own. */
export function pantheonHouse(level: number = PANTHEON.level): LandmarkSolid[] {
  const P = PANTHEON, out: LandmarkSolid[] = [], { block: b, door: d, portico: p, niche: n, rear } = P;
  const add = (ring: Ring, base: number, top: number, hole?: Ring) => out.push({ rings: hole ? [ring, hole] : [ring], base, top, lift: level });
  // the floor and the two steps before the portico
  add([...arc(0.01, 28.7, Math.PI * 0.75, Math.PI * 2.25, 20).slice(0, 21), [18.1, p.z1], [-18.1, p.z1]], P.foot, P.floor);
  add(box(-18.1, p.z1, 18.1, p.z1 + 0.9), P.foot, 0.05);
  // the drum in two halves, open at the door
  const gap = Math.asin(d.half / P.inner), a0 = Math.PI / 2 + gap, a1 = Math.PI * 2.5 - gap;
  for (const [from, to] of [[a0, Math.PI * 1.5], [Math.PI * 1.5, a1]]) add(arc(P.inner, P.drum, from, to, 14), P.floor, P.wall);
  // the block between: either side of the doorway with the niches' hollows, solid over them
  for (const s of [-1, 1]) {
    const x = (v: number) => s * v, q = (a: number, z0: number, c: number, z1: number) => box(Math.min(x(a), x(c)), z0, Math.max(x(a), x(c)), z1);
    add(q(d.half, 20, n.x - n.r, b.z1), P.floor, b.top); add(q(n.x + n.r, b.z0, b.half, b.z1), P.floor, b.top); add(q(n.x - n.r, b.z0, n.x + n.r, b.z1 - n.r), P.floor, b.top);
    add(q(n.x - n.r, b.z1 - n.r, n.x + n.r, b.z1), n.spring + 1.5, b.top);
    // the columns, the beams over them
    for (const c of p.x) add(disc(p.r * 1.08, 8, x(c), p.front), P.floor, p.y1);
    for (const c of p.back) for (const z of p.rows) add(disc(p.r * 1.08, 8, x(c), z), P.floor, p.y1);
  }
  add(box(-d.half, 20, d.half, b.z1), d.top, b.top);
  add(box(-p.half, b.z1, p.half, p.z1), p.y1, p.eaves);
  for (let i = 0; i < 4; i++) add(box(-18.8 * (1 - i / 4), b.z1, 18.8 * (1 - i / 4), p.z1 + 0.7), p.eaves + p.rise * i / 4, p.eaves + p.rise * (i + 1) / 4 + 0.4);
  // the dome in rings, the round opening left free
  const steps: [number, number, number][] = [[28.5, 24.7, 31.1], [24.7, 22, 33.2], [22, 19.3, 35.1], [19.3, 16, 38.1], [16, 12, 41.4], [12, 8, 43.8], [8, P.eye, 45.4]];
  for (const [r1, r0, top] of steps) add(disc(r1, 20), Math.min(top - 1.2, domeInside(Math.min(r1, P.inner))), top, disc(r0, 20));
  // the chambers behind, with the drum's back running into them
  add([[-rear.half, rear.z1], [-rear.half, rear.z0], [rear.half, rear.z0], [rear.half, rear.z1], [17, -22.4], [0, -28], [-17, -22.4]], P.foot, rear.top);
  return out;
}

/** The fountain: its steps, the basin with the pedestal, the obelisk (from 1711 on; before it a cup). */
export function pantheonFountain(obelisk = true): LandmarkSolid[] {
  const { fountain: f } = PANTHEON, out: LandmarkSolid[] = [];
  const at = (ring: Ring, base: number, top: number) => out.push({ rings: [ring], base, top, lift: f.lift });
  at(disc(f.r, 12, f.x, f.z), -2, 0.5); at(disc(f.basin, 12, f.x, f.z), 0.4, 2.1); at(disc(1.5, 8, f.x, f.z), 2, obelisk ? f.obelisk : 4.2); if (obelisk) at(disc(0.7, 4, f.x, f.z), f.obelisk, f.top - 1);
  return out;
}
export const pantheonRomeSolids = (): LandmarkSolid[] => [...pantheonHouse(), ...pantheonFountain()];

export const PANTHEON_ROME_ENTRY: Landmark = {
  id: 'pantheon_rome', name: 'Пантеон', city: 'Rome', country: 'Italy',
  sourceRefs: [
    'Place, turn, the sixteen columns, the drum with three cornices, the dome\'s step rings and opening, the fountain: OSM building parts, water and points (OpenFreeMap tile 14/8759/6088)',
    'Hall 43.44 m wide and high, outer height 45.6 m, portico 34.20 x 15.62 m with an order of 14.15 m, shafts 1.486 m thick, eight grey and eight pink, outer wall 8.40 m over the dome\'s springing, seven rings, bronze door 4.45 x 7.53 m: it.wikipedia.org/wiki/Pantheon_(Roma)',
    'Dome 5 x 28 coffers, opening about 9 m, walls 6 m: en.wikipedia.org/wiki/Pantheon,_Rome; obelisk 6.34 m, 14.52 m with its base: en.wikipedia.org/wiki/Pantheon_obelisk',
    'By eye: the entablature and the gable\'s rise, the relieving arches in the brickwork, the chambers behind, the niches inside, the fountain\'s basin',
  ],
  dimensionsMeters: [58.6, 50.7, 125.5], anchor: [12.476834, 41.898555], heading: 183.57 * Math.PI / 180,
  bounds: [-29.3, -5, -34.4, 29.3, 45.7, 91.1], lods: [320, 1200],
  clear: [[-18.8, 50.5], [18.8, 50.5], [18.8, 23], [27, 14], [30, 0], [27, -14], [25.5, -16], [25.5, -34.5], [-25.5, -34.5], [-25.5, -16], [-27, -14], [-30, 0], [-27, 14], [-18.8, 23]],
  collider: pantheonRomeSolids(), status: 'review_needed', assetRequests: [],
};
