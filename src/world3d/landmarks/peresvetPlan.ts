import type { Landmark, LandmarkSolid } from './registry.ts';
import type { Corner } from './trueGround.ts';

// Peresvet and Bayan on Pokrovskaya Hill in Bryansk, and the white tower behind them, both put up for the city's
// thousandth year (1985, sculptor Yu. G. Orekhov). One axis runs down from the alley through the tower's tall arch to the
// rider: +z along it, down the hill to the Desna. Two pieces, each on its own ground, 22 m apart.

const AXIS = -2.7 * Math.PI / 180;

/** The statue: a rock on a granite block, on it the horseman and the seated singer, drawn `size` times life. */
export const PERESVET = {
  size: 1.7,
  step: { hx: 4.6, hz: 4.1, top: 0.35 },
  block: { hx: 2.95, hz: 2.45, top: 2.7 },
  rock: 0.85, top: 10.6,
} as const;

/** The tower: a square with its corners cut back, an arch through every side, three bronze figures half way up, the fourth on top. */
export const STELE = {
  base: [[8.4, 0.18], [7.6, 0.36], [6.8, 0.54]] as readonly (readonly [r: number, top: number])[],
  floor: 0.54,
  reach: 3, half: 2.3, back: 2.78, wall: 0.8,
  top: 18.4, low: 17.7,
  arch: { half: 0.98, spring: 12.5 },
  /** the bar across the southern arch: the partisan stands on it */
  bar: { under: 5.6, top: 6.7 },
  bracket: { y: 6.5, out: 1.5 },
  slot: { half: 0.36, y0: 15.6, y1: 17 },
  cap: 19.1, plinth: 20.4, crown: 25.2,
} as const;

/** The flight down from the tower's square to the rider's: along z, wide steps between two walls. */
export const FLIGHT = { z0: 9.4, z1: 16.6, half: 8.5, steps: 11, wall: 0.7 } as const;

/** The hilltop as it lies: the square by the tower, the slope under the flight, the terrace of the rider (z, metres above the sea).
 *  The height data run one even slope through all of it. */
const HILL: readonly (readonly [z: number, height: number])[] = [[-34, 172], [FLIGHT.z0, 170.6], [FLIGHT.z1, 167.4], [36, 166.6]];
export const HILL_RINGS: Corner[][] = HILL.slice(1).map(([z1, h1], i) => {
  const [z0, h0] = HILL[i], x = 23;
  return [[-x, z0, h0], [x, z0, h0], [x, z1, h1], [-x, z1, h1]];
});
/** The hill over the tower's own ground at a z of its frame. */
export function hillAt(z: number) {
  const at = (q: number) => { let i = 1; while (i < HILL.length - 1 && q > HILL[i][0]) i++; const [[z0, h0], [z1, h1]] = [HILL[i - 1], HILL[i]]; return h0 + (h1 - h0) * Math.max(0, Math.min(1, (q - z0) / (z1 - z0))); };
  return at(z) - at(0);
}

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number, n = 16): [number, number][] => Array.from({ length: n }, (_, k) => [Math.cos(k / n * Math.PI * 2) * r, Math.sin(k / n * Math.PI * 2) * r]);

export function peresvetSolids(): LandmarkSolid[] {
  const { step, block, rock } = PERESVET;
  return [
    { rings: [box(-step.hx, -step.hz, step.hx, step.hz)], base: 0, top: step.top },
    { rings: [box(-block.hx, -block.hz, block.hx, block.hz)], base: 0, top: block.top },
    { rings: [box(-2.5, -2, 2.4, 2.1)], base: block.top, top: block.top + rock },
    { rings: [box(-0.9, -1.9, 0.9, 2.1)], base: block.top + rock + 1.3, top: block.top + rock + 4.4 },
  ];
}

export function steleSolids(): LandmarkSolid[] {
  const S = STELE, out: LandmarkSolid[] = S.base.map(([r, top]) => ({ rings: [round(r)], base: 0, top }));
  // the four corners stand apart: one walks in through any of the arches
  const a = S.arch.half, r = S.reach;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push({ rings: [box(Math.min(sx * a, sx * r), Math.min(sz * a, sz * r), Math.max(sx * a, sx * r), Math.max(sz * a, sz * r))], base: 0, top: S.arch.spring });
  }
  out.push({ rings: [box(-r, -r, r, r)], base: S.arch.spring, top: S.top });
  for (const s of [-1, 1]) out.push({ rings: [box(Math.min(s * r, s * (r + S.bracket.out)), -0.7, Math.max(s * r, s * (r + S.bracket.out)), 0.7)], base: S.bracket.y - 0.5, top: S.bracket.y + 3 });
  out.push({ rings: [box(-a, r - S.wall, a, r)], base: S.bar.under, top: S.bar.top + 3 });
  out.push({ rings: [box(-0.6, -0.6, 0.6, 0.6)], base: S.top, top: S.crown - 0.6 });
  const F = FLIGHT;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const z0 = F.z0 + (F.z1 - F.z0) * i / 3, z1 = F.z0 + (F.z1 - F.z0) * (i + 1) / 3;
    out.push({ rings: [box(s * F.half - F.wall / 2, z0, s * F.half + F.wall / 2, z1)], base: 0, top: 0.9 + hillAt(z0) - hillAt(z1), lift: hillAt(z1) });
  }
  return out;
}

const common = { city: 'Bryansk', country: 'Russia', heading: AXIS, status: 'review_needed' as const, assetRequests: [] };

export const PERESVET_ENTRY: Landmark = {
  ...common,
  id: 'peresvet',
  name: 'Пересвет и Баян',
  sourceRefs: [
    'OpenFreeMap tile 14/9756/5318 (OSM points «Пересвет и рунопевец Баян», «Боевой, трудовой и революционной доблести»): both places, the axis between them (landmarks/peresvetPlan)',
    'Photographs (Wikipedia «Александр Пересвет», fb.ru, mybryansk.ru): the poses, spear, shield, gusli, rock and granite block; no published sizes found, all heights are by eye against one another',
  ],
  dimensionsMeters: [9.2, PERESVET.top, 8.2],
  anchor: [34.373598, 53.244494],
  bounds: [-4.7, -3, -4.2, 4.7, PERESVET.top, 4.2],
  lods: [130, 520],
  clear: box(-6, -6, 6, 6),
  collider: peresvetSolids(),
};

export const PERESVET_STELE_ENTRY: Landmark = {
  ...common,
  id: 'peresvet_stele',
  part: 'peresvet',
  name: 'Пересвет и Баян',
  sourceRefs: [
    'OpenFreeMap tile 14/9756/5318 (OSM point «Боевой, трудовой и революционной доблести»): the place',
    'Photographs (tripadvisor, proza.ru, travelrussia.ru): the cut corners, arches, the bar with the partisan, brackets, the figure with hammer and sickle; heights by eye',
  ],
  dimensionsMeters: [18, STELE.crown, 25.2],
  anchor: [34.373614, 53.244693],
  bounds: [-9, -6, -8.6, 9, STELE.crown, 17],
  lods: [200, 800],
  clear: box(-9, -9, 9, 9),
  collider: steleSolids(),
};
