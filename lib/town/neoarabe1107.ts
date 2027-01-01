import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';
import { archHole, pierced, reveal, voussoirs } from './archOpenings.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';

// The Moorish house of José de Mello Santos, 1913, Rua Oliveira Matos: horseshoe windows in panels of carved stone, tiles of Seville, stepped merlons.
// Off the Street View of March 2022, when the trees are bare, and fig. 23 of R. Anacleto (2016); heights tied to the laser of 2024.
// See dossiers/today/republica/neoarabe-4366.md. The front measures 8.8 m, the plan gives 7.73: widths go by the plan, heights stay.
export const NEOARABE = 1635380339;
const K = 7.73 / 8.8, MID = 4.4, STONE = 'stoneOld', WALL = 'limeOld', FLOOR = 66.68, BELT = 70.78, TOP = 75.42;
/** Centres of the twin lights below and of the single ones above, metres of the real front from its left end. */
const PAIRS = [MID - 2.61, MID + 2.61], HALF = .52, WHITE = { pane: 'casement' as const, colour: 'white', sill: false as const, grid: [2, 1] as [number, number] };

const front: Front = {
  floors: [BELT - FLOOR, TOP - BELT],
  rows: { 0: [
    [...PAIRS.slice(0, 1).flatMap(c => [c - HALF, c + HALF].map(u => w(u * K, .35 * K, 1.32, 2.52, WHITE))), d(MID * K, .42 * K, 2.4, { colour: 'doorGreen' }),
      ...PAIRS.slice(1).flatMap(c => [c - HALF, c + HALF].map(u => w(u * K, .35 * K, 1.32, 2.52, WHITE)))],
    [PAIRS[0], MID, PAIRS[1]].map(u => w(u * K, .37 * K, u === MID ? .32 : 1.05, 2.22, WHITE)),
  ], 1: [[], []], 2: [[], []], 3: [[], []] },
  look: { wall: WALL, band: WALL, wide: .01, frame: 'white' },
  draw: ({ kit, side, detail }) => {
    const wall = side(0), [x, z] = wall.point(wall.l / 2), f = facade(kit, x, z, wall.n[0], wall.n[1]), at = (u: number) => (u - MID) * K, L = wall.l / 2, n = detail ? 8 : 18;
    const box = (a: number, b: number, y0: number, y1: number, by: number, of = STONE) => { kit.material = of; f.block(at(a), at(b), y0, y1, 0, by); };
    /** A horseshoe cut out of a panel of carved stone, with the glass or the grille behind it. */
    const head = (u: number, a: number, b: number, y0: number, y1: number, crown: number, half: number, gap: number, iron = false) => {
      const hole: Plan = archHole('horseshoe', half * K, crown - y0, y0, y0, n, at(u));
      kit.material = STONE; pierced(f, at(a), at(b), y1, y1, hole, .1); reveal(f, hole, .1, .012);
      const r = half * K * 1.13, c = crown - r, disc = (k: number, by: number, of: string) => { kit.material = of; const m = f.at(at(u), c, by), p = (i: number) => f.at(at(u) + r * k * Math.cos(i * 2 * Math.PI / n), c + r * k * Math.sin(i * 2 * Math.PI / n), by); for (let i = 0; i < n; i++) kit.tri(m, p(i), p(i + 1), f.out); };
      box(u - half, u + half, y0 - gap, y0, .012, 'dark'); box(u - half, u + half, y0, c, .012, 'dark');
      disc(1, .014, 'dark');
      if (iron) { if (!detail) { kit.material = 'iron'; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; kit.beam(f.at(at(u), c, .03), f.at(at(u) + r * .9 * Math.cos(t), c + r * .9 * Math.sin(t), .03), .02, .02, f.out); } } }
      else { disc(.86, .018, 'white'); disc(.74, .022, 'glass'); }
      if (detail < 2) { voussoirs(f, hole, .16 * K, .15, [STONE, 'stone']); tip(kit, f, at(u), crown + .17, .13 * K, .14); }
    };
    /** Scrolls of leaves cut into the corners of a panel, `way` to the side. */
    const scroll = (u: number, y: number, r: number, way: number) => { if (detail) return; kit.material = 'stone';
      const p = (i: number) => { const t = i * .62, q = r * (1 - i / 13); return f.at(at(u) + way * q * Math.cos(t) * K, y + q * Math.sin(t), .112); };
      for (let i = 0; i < 10; i++) kit.beam(p(i), p(i + 1), .035, .03, f.out); };
    const shaft = (u: number, y0: number, y1: number, r = .06) => {
      const ring = (y: number, q: number) => Array.from({ length: detail ? 4 : 8 }, (_, i) => f.at(at(u) + q * Math.cos(i * 2 * Math.PI / (detail ? 4 : 8)), y, .085 + q * Math.sin(i * 2 * Math.PI / (detail ? 4 : 8))));
      kit.material = STONE; kit.loft(ring(y0 + .1, r), ring(y1 - .2, r * .9), [false, false]); f.block(at(u) - .08, at(u) + .08, y0, y0 + .1, 0, .16);
      kit.loft(ring(y1 - .2, r * .9), ring(y1 - .06, r * 1.5), [false, false]); f.block(at(u) - .1, at(u) + .1, y1 - .06, y1 + .1, 0, .17); };
    /** Star tiles in green, white and dark, framed in stone. */
    const tiles = (a: number, b: number, y0: number, y1: number, cols: number, rows: number) => {
      box(a - .1, b + .1, y0 - .08, y1 + .08, .02, WALL); box(a, b, y0, y1, .03, detail ? 'mosaicPearl' : 'doorGreen'); if (detail) return;
      const s = (at(b) - at(a)) / cols, t = (y1 - y0) / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const u = at(a) + (i + .5) * s, y = y0 + (j + .5) * t; star(kit, f, u, y, s * .47, t * .47, .034, 'mosaicPearl'); star(kit, f, u, y, s * .3, t * .3, .038, 'azulejoEmerald'); } };

    // Foot of grey stone, the belt between the floors, the frieze of tiles and the cornice.
    for (const [a, b] of [[0, MID - .88], [MID + .88, 8.8]]) box(a, b, 65.9, 67.03, .05);
    box(0, 8.8, 70.62, 70.76, .07); box(0, 8.8, 70.76, 70.87, .15);
    box(0, 8.8, 74.64, 74.98, .03, 'yellow'); if (!detail) for (let i = 0; i < 44; i++) star(kit, f, -L + (i + .5) * 2 * L / 44, 74.81, .07, .12, .034, i % 2 ? 'azulejo' : 'white');
    box(0, 8.8, 74.56, 74.64, .06); box(0, 8.8, 74.98, 75.1, .08); box(0, 8.8, 75.1, 75.22, .18);

    // Ground floor: two pairs of lights and the door.
    for (const c of PAIRS) {
      for (const s of [-1, 1]) { head(c + s * HALF, s < 0 ? c - 1.1 : c, s < 0 ? c : c + 1.1, 69.42, 70.5, 70.07, .33, .22); scroll(c + s * .9, 70.33, .13, s); scroll(c + s * .12, 70.27, .12, s); }
      for (const u of [c - 1, c, c + 1]) shaft(u, 67.99, 69.32);
      box(c - 1.42, c + 1.42, 67.86, 67.99, .24); tiles(c - .97, c + .97, 67.12, 67.7, 9, 3);
      for (const [a, b, y0, y1] of [[c - 1.17, c - 1.1, 67.99, 70.56], [c + 1.1, c + 1.17, 67.99, 70.56], [c - 1.17, c + 1.17, 70.5, 70.57]]) box(a, b, y0, y1, .12);
    }
    head(MID, MID - .88, MID + .88, 69.1, 70.6, 69.9, .4, .02, true);
    for (const s of [-1, 1]) { scroll(MID + s * .66, 70.32, .18, s); scroll(MID + s * .3, 70.4, .12, s); scroll(MID + s * .72, 69.85, .12, s); shaft(MID + s * .64, 66.5, 69.02, .075); box(s < 0 ? MID - .88 : MID + .76, s < 0 ? MID - .76 : MID + .88, 65.9, 69.1, .1); }
    kit.material = STONE; f.block(at(MID - .9), at(MID + .9), 65.9, FLOOR, 0, .35);

    // Upper floor: three lights, the middle one on a balcony of pierced stone.
    for (const c of [PAIRS[0], MID, PAIRS[1]]) { const h = c === MID ? .75 : .69;
      head(c, c - h, c + h, 73.12, 74.46, 73.84, .36, .12); for (const s of [-1, 1]) { shaft(c + s * .54, c === MID ? 71.08 : 71.83, 73.02); scroll(c + s * .5, 74.2, .16, s); scroll(c + s * .18, 74.28, .1, s); }
      if (c !== MID) { box(c - .9, c + .9, 71.7, 71.83, .22); tiles(c - .54, c + .54, 71.02, 71.46, 6, 3); } }
    const a = at(MID - 1.25), b = at(MID + 1.25), out = .75; kit.material = STONE;
    wall.slab(a + L, b + L, 70.9, 71.08, -.02, out); wall.slab(a + L + .1, b + L - .1, 70.76, 70.9, -.02, out - .15);
    for (const [u0, u1, d0, d1] of [[a, b, out - .14, out], [a, a + .14, .02, out - .14], [b - .14, b, .02, out - .14]]) { wall.slab(u0 + L, u1 + L, 71.84, 71.97, d0, d1 + .02); wall.slab(u0 + L, u1 + L, 71.08, 71.18, d0, d1);
      const long = u1 - u0 > .2, span = long ? u1 - u0 : d1 - d0, m = detail ? 3 : Math.round(span / .17);
      for (let i = 0; i <= m; i++) { const t = .07 + (span - .14) * i / m; if (long) wall.slab(u0 + t - .05 + L, u0 + t + .05 + L, 71.18, 71.84, d0 + .03, d1 - .03); else wall.slab(u0 + .03 + L, u1 - .03 + L, 71.18, 71.84, d0 + t - .05, d0 + t + .05); } }

    // Five stepped merlons, the outer ones halved by the corners.
    kit.material = STONE; wall.slab(0, wall.l, 75.2, TOP + .06, -.25, .02);
    for (let i = 0; i < 5; i++) { const c = .05 + i * (8.7 / 4); for (const [h, y0, y1] of [[.62, 0, .3], [.45, .3, .55], [.28, .55, .8], [.14, .8, 1.02]]) wall.slab(Math.max(0, (c - h) * K), Math.min(wall.l, (c + h) * K), TOP + y0, TOP + y1, -.22, 0);
      if (detail < 2) { const m = i === 0 ? .25 : i === 4 ? -.25 : 0; star(kit, f, at(c + m), TOP + .38, .17, .22, .03, 'stone'); } }
  },
};

/** A flat star of eight points on a wall. */
function star(kit: MeshKit, f: Facade, u: number, y: number, a: number, b: number, by: number, of: string) {
  kit.material = of; const m = f.at(u, y, by), p = (i: number): Vector3 => { const t = i * Math.PI / 8, q = i % 2 ? .62 : 1; return f.at(u + a * q * Math.cos(t), y + b * q * Math.sin(t), by); };
  for (let i = 0; i < 16; i++) kit.tri(m, p(i), p(i + 1), f.out);
}
/** The point over the crown of an arch. */
function tip(kit: MeshKit, f: Facade, u: number, y: number, half: number, by: number) {
  kit.material = STONE; kit.tri(f.at(u - half, y, by), f.at(u + half, y, by), f.at(u, y + .16, by), f.out);
}

export const neoarabe1107 = (h: House, look: Look): Look => h.seed !== NEOARABE ? look :
  { ...dress(h, look, front), friezePanels: undefined, tileMedallions: undefined, parapet: undefined, cornice: undefined, chimneys: 0, roof: { ...look.roof, over: .02 } };

/** Two storeys, and a front slope that starts behind the merlons, under their foot. */
export const neoarabe1107House = (h: House): House => {
  if (h.seed !== NEOARABE) return h;
  const slopes: [number, number, number][] = [[-.473, .4008, 74.6], [.6485, -.5495, 83.13], [.5172, .6103, 75.5], [-.6142, -.7248, 80.85], [-.5722, .4849, 76.5], [.5722, -.4849, 82.55], [.03, -.03, 76]];
  return { ...h, floors: 2, floor: FLOOR, eaves: undefined, front: { from: 2026, ground: '---', rows: ['---'], wall: WALL, roof: 'eaves', bare: true, blindSides: true,
    profile: { eaves: TOP, ridge: 78.3, fullDepth: true, measured: { outline: h.outline!, roof: { slopes, groups: [[0, 1, 2], [2, 3, 4, 5], [2, 6]] } } } } as House['front'] };
};
