import type { Builder } from '../build.ts';
import { facade, footOf, rail, v3, type Detail, type Facade } from './modernParts.ts';

// The house that leans on the left tower of the new Santa Justa. Its walls still stand without a roof: the laser survey of 2024 gives their place and
// their top, 11 to 12 m over the court. The front is measured off the postcard of about 1910 (delcampe-391126360), its colour and its white bands are of
// two colour views of 1965-94 (gaps1-664, delcampe-954492665). x along the front from its middle, z outward, heights over the door's sill.
// Dossier: sites/coimbra-timeline/dossiers/santa-justa-house/README.md

const HALF = 3.47, FRONT = 6.5, TOP = 11.05, WALL = 'pink', TRIM = 'limeFaint';
const AXES = [-1.46, 1.89] as const, BALCONY = 6.2, ARCH = { u: .21, half: .92, y0: 0, spring: 2.25, rise: .36 };

type Hole = { u: number; half: number; y0: number; y1: number; back?: string; bars?: readonly [number, number] };
/** A storey of the front with its square openings framed in white. */
function storey(f: Facade, y0: number, y1: number, list: readonly Hole[], detail: Detail) {
  const { kit } = f;
  kit.material = WALL;
  if (detail) f.panel(-HALF, HALF, y0, y1, 0);
  else f.wall(-HALF, HALF, y0, y1, list.map((o) => ({ u: o.u, half: o.half, y0: o.y0, spring: o.y1, rise: 0 })), 1, { depth: .2, reveal: TRIM });
  for (const o of list) {
    const l = o.u - o.half, r = o.u + o.half, d = detail ? .07 : -.18;
    if (detail < 2) {
      kit.material = TRIM;
      for (const [a, b, p, q] of [[l - .18, l, o.y0, o.y1], [r, r + .18, o.y0, o.y1], [l - .18, r + .18, o.y1, o.y1 + .2]]) f.block(a, b, p, q, 0, .05);
    }
    kit.material = o.back ?? 'glass'; f.panel(l, r, o.y0, o.y1, d);
    if (detail || !o.bars) continue;
    kit.material = 'white';
    const [nx, ny] = o.bars;
    for (let i = 0; i <= nx; i++) { const u = l + (r - l) * i / nx, w = i % nx ? .035 : .06; f.panel(Math.max(l, u - w), Math.min(r, u + w), o.y0, o.y1, d + .02); }
    for (let i = 0; i <= ny; i++) { const y = o.y0 + (o.y1 - o.y0) * i / ny; f.panel(l, r, Math.max(o.y0, y - .03), Math.min(o.y1, y + .03), d + .02); }
  }
}

const santaJustaHouse: Builder = (kit, _it, ground, detail) => {
  const f = facade(kit, 0, FRONT, 0, 1), foot = footOf(ground, [-HALF, -FRONT, HALF, FRONT]), n = detail === 0 ? 8 : 4;
  // the street floor: a wide low-arched gate and a narrow door by the church
  kit.material = WALL; f.panel(-HALF, HALF, foot, 0, 0);
  storey(f, 0, 3.05, [{ u: 1.85, half: .4, y0: 0, y1: 2.5, back: 'timberDark' }], 2);
  if (detail < 2) { kit.material = TRIM; f.fill({ ...ARCH, half: ARCH.half + .16, rise: ARCH.rise + .16 }, .04, n); f.panel(1.27, 2.43, 0, 2.68, .04); kit.material = 'timberDark'; f.panel(1.45, 2.25, 0, 2.5, .1); }
  kit.material = 'timber'; f.fill(ARCH, .1, n);
  if (detail === 0) { kit.material = 'timberDark'; for (const u of [-.46, 0, .46]) f.panel(ARCH.u + u - .02, ARCH.u + u + .02, .05, ARCH.spring, .12); }
  storey(f, 3.05, 5.75, AXES.map((u) => ({ u, half: .5, y0: 4.12, y1: 5.3, bars: [2, 3] })), detail);
  storey(f, 5.75, 10, AXES.map((u) => ({ u, half: .52, y0: BALCONY, y1: 8.5, bars: [2, 4] })), detail);
  if (detail < 2) {
    kit.material = TRIM;
    for (const u of AXES) f.block(u - .68, u + .68, 3.38, 4.12, 0, .04); // the white field under each window
    f.block(-HALF, HALF, 3.02, 3.12, 0, .04);
    f.block(-HALF, -HALF + .6, foot, 9.3, 0, .06);
    kit.material = 'stone'; f.block(-3.2, 3.3, BALCONY - .16, BALCONY, 0, .62);
    rail(f, -3.17, 3.27, BALCONY, 1, .56, 'iron', detail, false);
  }
  // the parapet over the cornice hides the foot of the roof
  kit.material = TRIM;
  f.panel(-HALF, HALF, 10, TOP, 0);
  f.block(-HALF, HALF, 9.3, 9.6, 0, .07);
  f.block(-HALF - .1, HALF, 9.98, 10.2, 0, .3);
  f.block(-HALF - .04, HALF, TOP, TOP + .1, -.3, .06);
  kit.quad(f.at(-HALF, 10, -.24), f.at(HALF, 10, -.24), f.at(HALF, TOP, -.24), f.at(-HALF, TOP, -.24), v3(0, 0, -1));
  // the side to the hill and the back are bare
  const left = facade(kit, -HALF, 0, -1, 0), back = facade(kit, 0, -FRONT, 0, -1), eaves = 10.5, ridge = 12.5, z1 = FRONT - .24, z0 = z1 - 3.4;
  kit.material = 'limeCream';
  left.panel(-FRONT, FRONT, foot, eaves, 0);
  left.panel(FRONT - .24, FRONT, eaves, TOP, 0);
  back.panel(-HALF, HALF, foot, eaves, 0);
  kit.tri(back.at(-HALF, eaves, 0), back.at(HALF, eaves, 0), back.at(0, ridge, 0), v3(0, 0, -1));
  const over = .3, low = eaves - over * (ridge - eaves) / HALF, end = -FRONT - .12;
  kit.material = 'tile';
  kit.quad(v3(-HALF - over, low, z1), v3(0, ridge, z0), v3(0, ridge, end), v3(-HALF - over, low, end), v3(0, 1, 0));
  kit.quad(v3(HALF, eaves, z1), v3(HALF, eaves, end), v3(0, ridge, end), v3(0, ridge, z0), v3(0, 1, 0));
  kit.tri(v3(-HALF - over, low, z1), v3(HALF, eaves, z1), v3(0, ridge, z0), v3(0, 1, 0));
  if (detail === 2) return;
  kit.quad(v3(-HALF - over, low, end), v3(-HALF - over, low, z1), v3(-HALF - over, low - .14, z1), v3(-HALF - over, low - .14, end), v3(-1, 0, 0));
  kit.material = 'timber';
  kit.quad(v3(-HALF - over, low - .14, end), v3(-HALF - over, low - .14, z1), v3(-HALF, low - .1, z1), v3(-HALF, low - .1, end), v3(0, -1, 0));
  // a landing before the doors, level with the sill, a step over the church's court
  const step = facade(kit, 0, FRONT + 1.5, 0, 1);
  kit.material = 'stone'; step.block(-1.2, HALF, foot, 0, -1.5, 0); step.block(-1.2, HALF, foot, -.17, 0, .35);
};

export const JUSTA_HOUSE_KINDS: Record<string, Builder> = { santaJustaHouse };
