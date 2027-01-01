import type { Builder } from '../build.ts';
import { facade, footOf, rail, v3, type Detail, type Facade } from './modernParts.ts';

// What is left of the house by Santa Justa (santaJustaHouse.ts): four walls without a roof or floors, the front whole, the sky in its upper windows.
// Front: commons, igreja-de-santa-justa, 2010, 2016 and 2025 (2025-02, -03, -05). Tops of the walls: DGT LO-174361 of 2024, metres over the sill of the
// doors. Same axes as the old house: x along the front from its middle, z outward. Dossier: sites/coimbra-timeline/dossiers/santa-justa-house/README.md

const HALF = 3.47, FRONT = 6.5, THICK = .5, TOP = 11.15, WALL = 'red', TRIM = 'limeFaint', BARE = 'limeCream';
type Open = { u: number; half: number; y0: number; spring: number; rise: number };
const AXES = [-1.46, 1.89] as const, FLOOR = 6.2;
const LOWER: Open[] = AXES.map((u) => ({ u, half: .5, y0: 4.12, spring: 5.3, rise: 0 })), UPPER: Open[] = AXES.map((u) => ({ u, half: .52, y0: FLOOR, spring: 8.5, rise: 0 }));
/** The wall to the hill, from the front to the back: it still has the slope of the gable that stood on it. */
const HILL: readonly (readonly [number, number])[] = [[FRONT - THICK, 11.5], [4, 12.1], [2, 12.7], [.5, 13.5], [-1.5, 13.5], [-3.5, 12.9], [-5, 12.4], [-6.5, 11.4]];

/** A free wall: both faces and its top; `line`: how high it is along it. */
function wall(out: Facade, back: Facade, line: readonly (readonly [number, number])[], foot: number, matter: string) {
  const { kit } = out; kit.material = matter;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, p] = line[i], [b, q] = line[i + 1];
    kit.quad(out.at(a, foot, 0), out.at(b, foot, 0), out.at(b, q, 0), out.at(a, p, 0), out.out);
    kit.quad(back.at(-a, foot, 0), back.at(-b, foot, 0), back.at(-b, q, 0), back.at(-a, p, 0), back.out);
    kit.quad(out.at(a, p, 0), out.at(b, q, 0), back.at(-b, q, 0), back.at(-a, p, 0), v3(0, 1, 0));
  }
}

function front(f: Facade, inner: Facade, foot: number, detail: Detail) {
  const { kit } = f, open = [...LOWER, ...UPPER], turned = (o: Open) => ({ ...o, u: -o.u });
  kit.material = WALL;
  if (detail === 2) { f.panel(-HALF, HALF, foot, 9.3, 0); kit.material = 'dark'; for (const o of open) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, .05); kit.material = BARE; inner.panel(-HALF, HALF, foot, 10, 0); }
  else {
    f.panel(-HALF, HALF, foot, 3.05, 0);
    f.wall(-HALF, HALF, 3.05, 5.75, LOWER, 1, { depth: THICK, reveal: BARE }); kit.material = WALL;
    f.wall(-HALF, HALF, 5.75, 9.3, UPPER, 1, { depth: THICK, reveal: BARE });
    kit.material = BARE; inner.panel(-HALF, HALF, foot, 3.05, 0); inner.wall(-HALF, HALF, 3.05, 5.75, LOWER.map(turned), 1, { depth: 0 });
    kit.material = BARE; inner.wall(-HALF, HALF, 5.75, 9.3, UPPER.map(turned), 1, { depth: 0 }); kit.material = BARE; inner.panel(-HALF, HALF, 9.3, 10, 0);
  }
  // the entablature, the cornice, the parapet: red between white ends, open to the back
  kit.material = TRIM; f.panel(-HALF, HALF, 9.3, 10, 0); f.panel(-HALF, -HALF + .55, 10, TOP, .02);
  kit.material = WALL; f.panel(-HALF, HALF, 10, TOP, 0); kit.material = BARE; inner.panel(-HALF, HALF, 10, TOP, 0);
  const end = facade(kit, -HALF, FRONT - THICK / 2, -1, 0); kit.material = BARE; end.panel(-THICK / 2, THICK / 2, foot, TOP, 0);
  kit.material = 'stoneOld'; f.block(-HALF - .28, HALF, 9.98, 10.2, 0, .32); f.block(-HALF - .06, HALF, TOP, TOP + .1, -THICK, .08);
  if (detail === 2) return;
  kit.material = TRIM; f.block(-HALF, HALF, 9.3, 9.42, 0, .07); f.block(-HALF, -HALF + .55, foot, 9.3, 0, .05);
  for (const o of open) { const l = o.u - o.half, r = o.u + o.half; for (const [a, b, p, q] of [[l - .18, l, o.y0, o.spring], [r, r + .18, o.y0, o.spring], [l - .18, r + .18, o.spring, o.spring + .2]]) f.block(a, b, p, q, 0, .05); }
  for (const u of AXES) f.block(u - .68, u + .68, 3.3, 4.12, 0, .04);
  // roller blinds three quarters down over the first floor; both leaves of the balcony doors stand open inwards under a fixed light
  for (const o of LOWER) { const l = o.u - o.half, r = o.u + o.half, y = o.y0 + (o.u < 0 ? .06 : .38); for (const g of [f, inner]) { const s = g === f ? 1 : -1; kit.material = 'white'; g.panel(Math.min(l * s, r * s), Math.max(l * s, r * s), y, o.spring, g === f ? -.2 : .2 - THICK); } }
  if (detail === 0) for (const o of UPPER) {
    const l = o.u - o.half, r = o.u + o.half, y = 7.95; kit.material = 'white';
    for (const [a, b, p, q] of [[l, r, y, y + .06], [l, l + .05, o.y0, o.spring], [r - .05, r, o.y0, o.spring], [o.u - .02, o.u + .02, y, o.spring]]) f.block(a, b, p, q, -.2, -.14);
    for (const s of [-1, 1]) { const x = s < 0 ? l + .06 : r - .06, side = facade(kit, x, FRONT - .44, -s, 0), away = facade(kit, x, FRONT - .44, s, 0); for (const g of [side, away]) { kit.material = 'white'; g.panel(-.24, .24, o.y0, y, .02); kit.material = 'glass'; g.panel(-.17, .17, o.y0 + .7, y - .1, .03); } }
  }
  // the ground floor: the low-arched gate, the door by the church, its small vent
  const n = detail === 0 ? 8 : 4, gate = { u: .21, half: .92, y0: 0, spring: 2.25, rise: .36 };
  kit.material = TRIM; f.fill({ ...gate, half: gate.half + .16, rise: gate.rise + .16 }, .04, n); f.panel(1.27, 2.43, 0, 2.68, .04);
  kit.material = 'timberDark'; f.fill(gate, .08, n); f.panel(1.45, 2.25, 0, 2.5, .08);
  if (detail === 0) { kit.material = TRIM; f.block(2.0, 2.5, 2.82, 3.02, 0, .04); kit.material = 'dark'; f.panel(2.08, 2.42, 2.86, 2.98, .06); }
  kit.material = 'stone'; f.block(-HALF + .1, HALF, FLOOR - .16, FLOOR, 0, .62);
  rail(f, -HALF + .13, HALF - .05, FLOOR, 1, .56, 'iron', detail, false);
}

const santaJustaWalls: Builder = (kit, _it, ground, detail) => {
  const foot = Math.min(footOf(ground, [-HALF, -FRONT, HALF, FRONT]), 0) - .3, I = -HALF + THICK;
  front(facade(kit, 0, FRONT, 0, 1), facade(kit, 0, FRONT - THICK, 0, -1), foot, detail);
  // (a face to the left runs the way z does)
  const hill = facade(kit, -HALF, 0, -1, 0), dir = Math.sign(hill.at(1, 0, 0).z - hill.at(0, 0, 0).z), line = HILL.map(([z, y]) => [z * dir, y] as const), list = detail === 2 ? [line[0], line[3], line[4], line[7]] : line;
  wall(hill, facade(kit, I, 0, 1, 0), dir > 0 ? [...list].reverse() : list, foot, BARE);
  const end = facade(kit, -HALF + THICK / 2, FRONT - THICK, 0, 1); kit.material = BARE; end.panel(-THICK / 2, THICK / 2, TOP - .3, HILL[0][1], 0);
  wall(facade(kit, 0, -FRONT, 0, -1), facade(kit, 0, -FRONT + THICK, 0, 1), [[-HALF, 11.2], [HALF - THICK, 11.3], [HALF, 11.4]], foot, BARE);
  // a small room behind, open to the sky too
  const x0 = -4.4, x1 = -1, z0 = -10.2, t = .4, low = 7.6, m = (z0 - FRONT) / 2, h = (-FRONT - z0) / 2;
  wall(facade(kit, x0, m, -1, 0), facade(kit, x0 + t, m, 1, 0), [[-h, low], [h, low]], foot, BARE);
  wall(facade(kit, x1, m, 1, 0), facade(kit, x1 - t, m, -1, 0), [[-h, low], [h, low]], foot, BARE);
  wall(facade(kit, (x0 + x1) / 2, z0, 0, -1), facade(kit, (x0 + x1) / 2, z0 + t, 0, 1), [[-(x1 - x0) / 2, low], [(x1 - x0) / 2, low]], foot, BARE);
  wall(facade(kit, (x0 - HALF) / 2, -FRONT, 0, 1), facade(kit, (x0 - HALF) / 2, -FRONT - t, 0, -1), [[(x0 + HALF) / 2, low], [-(x0 + HALF) / 2, low]], foot, BARE);
  if (detail === 2) return;
  const step = facade(kit, 0, FRONT + 1.5, 0, 1); kit.material = 'stone'; step.block(-1.2, HALF, foot, 0, -1.5, 0); step.block(-1.2, HALF, foot, -.17, 0, .35);
};
export const JUSTA_WALL_KINDS: Record<string, Builder> = { santaJustaWalls };
