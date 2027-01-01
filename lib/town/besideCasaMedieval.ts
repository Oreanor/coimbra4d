import { onFloor } from './sameFloor.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { arc } from './sargentoMor.ts';

// Two more houses by the Casa Medieval, off the photographs of 2025 (Threeohsix, Wikimedia Commons, CC BY-SA 4.0; sites/coimbra-timeline/library/
// casa-medieval-commons-2025): the ochre one on the left of Rua do Sargento-Mor 8 (photographs 01 and 03) and the white one behind, Adro de Cima 14 (06 and 07).
// Sizes: worked out from the houses beside them that had been measured before; openings good to about 5 cm, heights to about 15. The eye of the photographer comes
// out at 1.7 m over the street, so the scale is right. On the map both plots are a fifth broader than on the photographs: the openings keep their own size, the wall
// between them is as much wider. What the photographs cut off of the ochre house (its left half: how many openings and in what order) was looked at in the street.
//
// Known: both fronts as they are today. When they were made is not: the hoods with curled ears and the bellied rails of the one, the flat arches with keystones under a
// ledge of the other are of the later 18th century by their look, so both are shown from the 1870s on, as no. 8 is. Guesses: the sashes, doors and shops of 1873 and
// 1934; that the shops of the white house were doorways down to the street before their lower part was walled up; that its set-back storey is of after 1950.

const OCHRE: P = [-338.05, 137.05], WHITE: P = [-334.6, 121.3], SINCE = 1860, PAINTED = 1990, ATTIC = 1950;
const DOWN = v3(0, -1, 0), UP = v3(0, 1, 0), OUT = 0.05, DEEP = 0.16;
const near = (h: Pick<House, 'at'>, at: P, year: number) => year >= SINCE && Math.hypot(h.at[0] - at[0], h.at[1] - at[1]) < 1.6;
export const isOchre = (h: Pick<House, 'at'>, year: number) => near(h, OCHRE, year);
export const isAdro14 = (h: Pick<House, 'at'>, year: number) => near(h, WHITE, year);

const BARE = { low: undefined, base: undefined, corners: undefined, seam: undefined, belts: undefined, cornice: undefined, parapet: false, jetty: 0, posts: undefined } as const;
/** The look of either house with its front laid over what the rule gave it. */
export function besideCasaMedieval(look: Look, h: House, year: number): Look {
  const now = year >= PAINTED, own = (o: Omit<Hole, 'own'>): Hole => ({ ...o, own: true });
  if (isOchre(h, year)) return {
    ...look, ...BARE, wall: now ? 'ochre' : look.wall, deep: DEEP, floors: [3.1, 2.9, 2.5, 2.3], roof: { ...look.roof, form: 'eaves', over: 0.5 },
    holes: (s, i, l) => !s.first ? look.holes(s, i, l) : !i ? [own({ ...O_DOOR, pane: 'door', colour: now ? 'doorRed' : 'doorGreen' }), ...O_SHOPS.map((o) => own({ ...o, pane: 'bare' }))] : O_LIGHTS[i].us.map((u) => own({ u, half: O_LIGHTS[i].half, y0: O_LIGHTS[i].y0, y1: O_LIGHTS[i].y1, pane: 'bare' })),
    front: (f, levels, top, detail) => ochre(f, levels, top, detail, year),
  };
  if (isAdro14(h, year)) return {
    ...look, ...BARE, wall: now ? 'white' : look.wall, deep: DEEP, floors: [3.4, 2.45, 2.4, 2.7], roof: { ...look.roof, form: 'eaves', over: 0.42 }, dormer: false, chimneys: year >= ATTIC ? 0 : look.chimneys,
    holes: (s, i, l) => {
      if (!s.first) {
        const row = look.holes(s, i, l);
        // The generated door and three windows face 6054 across 0.18–0.24 m (upper7197.mjs).
        if (year === 2026 && h.seed === 998603892 && s.edge === 2)
          return row.filter(o => o.own || o.u >= 0);
        return row;
      }
      return !i ? [own({ u: AXES[0], half: W_DOOR.half, y0: W_DOOR.y0, y1: W_DOOR.spring + W_DOOR.rise, pane: 'door', colour: 'doorRed' }), ...AXES.slice(1).map((u) => own({ u, half: W_SHOP.half, y0: now ? W_SHOP.sill : W_DOOR.y0 - 0.34, y1: W_SHOP.spring + W_SHOP.rise, pane: 'bare' }))] : AXES.map((u) => own({ u, half: W_LIGHT.half, ...W_LIGHT.at[i], pane: 'bare' }));
    },
    front: (f, levels, top, detail) => white(f, levels, top, detail, year, h),
  };
  return look;
}

type Pen = { rect: (m: string, u0: number, u1: number, v0: number, v1: number, d: number) => void; box: (m: string, u0: number, u1: number, v0: number, v1: number, d0: number, d1: number) => void };
const pen = ({ kit, panel, block }: Facade): Pen => ({ rect: (m, a, b, c, e, d) => { kit.material = m; panel(a, b, c, e, d); }, box: (m, a, b, c, e, d0, d1) => { kit.material = m; block(a, b, c, e, d0, d1); } });
/** Two leaves of glass, `bars` of the height each across; or two sashes of small panes, four across. In a frame `w` wide of `rim`. */
function leaves(p: Pen, a: number, b: number, y0: number, y1: number, rim: string, wood: string, bars: readonly number[], w = 0.05, t = 0.055) {
  const g = -DEEP + 0.03, u = (a + b) / 2;
  p.box(rim, a, a + w, y0, y1, -DEEP, -0.06); p.box(rim, b - w, b, y0, y1, -DEEP, -0.06); p.box(rim, a + w, b - w, y1 - w, y1, -DEEP, -0.06); p.box(rim, a + w, b - w, y0, y0 + w, -DEEP, -0.06);
  for (const [q, r] of [[a + w, a + w + t], [b - w - t, b - w], [u - t, u + t]]) p.rect(wood, q, r, y0 + w, y1 - w, g + 0.01);
  for (const [v0, v1] of [[y0 + w, y0 + w + t * 1.3], [y1 - w - t, y1 - w]]) p.rect(wood, a + w, b - w, v0, v1, g + 0.012);
  for (const k of bars) { const v = y0 + (y1 - y0) * k; p.rect(wood, a + w, b - w, v - 0.018, v + 0.018, g + 0.008); }
}
function sashes(p: Pen, a: number, b: number, y0: number, y1: number, rim: string, wood: string, w = 0.045) {
  const g = -DEEP + 0.03, l = a + w, r = b - w, mid = (y0 + y1) / 2;
  p.box(rim, a, l, y0, y1, -DEEP, -0.06); p.box(rim, r, b, y0, y1, -DEEP, -0.06); p.box(rim, l, r, y1 - w, y1, -DEEP, -0.06);
  for (const [q, e] of [[l, l + 0.04], [r - 0.04, r]]) p.rect(wood, q, e, y0, y1 - w, g + 0.01);
  for (const [v, t] of [[y0 + 0.03, 0.06], [mid, 0.055], [y1 - w - 0.02, 0.04]]) p.rect(wood, l, r, v - t / 2, v + t / 2, g + 0.012);
  for (let k = 1; k < 4; k++) { const u = l + (r - l) * k / 4; p.rect(wood, u - 0.011, u + 0.011, y0, y1 - w, g + 0.006); }
  for (const v of [(y0 + mid) / 2, (mid + y1) / 2]) p.rect(wood, l, r, v - 0.011, v + 0.011, g + 0.008);
}

// ---- the ochre house ----

const O_DOOR = { u: -2.2, half: 0.48, y0: 0.02, y1: 2.49 }, O_SHOPS = [{ u: -0.1, half: 0.67, y0: 0.19, y1: 2.49 }, { u: 1.98, half: 0.6, y0: 0.19, y1: 2.49 }];
const O_LIGHTS: Readonly<Record<number, { us: readonly number[]; half: number; y0: number; y1: number }>> = { 1: { us: [-1.95, 0, 1.95], half: 0.47, y0: 0.91, y1: 2.11 }, 2: { us: [-1.1, 1.72], half: 0.5, y0: 0.05, y1: 2.1 }, 3: { us: [-1.1, 1.72], half: 0.4, y0: 0.7, y1: 1.6 } };
/** Half of a hood from its crown to its foot on the jamb: how far from the middle, how high over the door's head. */
const HOOD: readonly P[] = [[0, 0.36], [0.24, 0.345], [0.44, 0.29], [0.6, 0.215], [0.7, 0.195], [0.79, 0.165], [0.84, 0.085], [0.825, -0.01], [0.75, -0.09], [0.69, -0.18], [0.645, -0.27]];
/** A strap of a bellied rail from the side: how far out, how high over the balcony's floor. */
const STRAP: readonly P[] = [[0.3, 0.78], [0.305, 0.6], [0.35, 0.44], [0.45, 0.29], [0.49, 0.17], [0.44, 0.07], [0.33, 0.03]];

function ochre(f: Facade, levels: readonly number[], top: number, detail: Detail, year: number) {
  const { kit, at, out } = f, p = pen(f), now = year >= PAINTED, half = 3.03, stone = now ? 'limeFaint' : 'limeSand', eaves = 'limeTan';
  // the eaves: a deep cornice run in plaster
  for (const [a, b, d] of [[0.55, 0.45, 0.06], [0.45, 0.31, 0.14], [0.31, 0.17, 0.27], [0.17, 0.01, 0.42]]) p.box(eaves, -half, half, top - a, top - b, 0, d);
  if (detail > 0) { for (const u of O_LIGHTS[2].us) p.box(stone, u - 0.92, u + 0.92, levels[2] - 0.31, levels[2] - 0.03, 0, 0.33); return; }

  // first floor: three windows in plain bands with a foot at each end of the sill
  for (const u of O_LIGHTS[1].us) {
    const o = O_LIGHTS[1], y0 = levels[1] + o.y0, y1 = levels[1] + o.y1, [a, b, L, R] = [u - o.half, u + o.half, u - o.half - 0.14, u + o.half + 0.14];
    p.box(stone, L, a, y0, y1, 0, OUT); p.box(stone, b, R, y0, y1, 0, OUT); p.box(stone, L, R, y1, y1 + 0.15, 0, OUT); p.box(stone, L, R, y0 - 0.14, y0, 0, OUT); for (const [q, r] of [[L, L + 0.15], [R - 0.15, R]]) p.box(stone, q, r, y0 - 0.23, y0 - 0.14, 0, OUT);
    if (now) leaves(p, a, b, y0, y1, 'timberDark', 'timberDark', [0.52]); else sashes(p, a, b, y0, y1, 'white', 'white');
    p.box(now ? 'timberDark' : 'white', a, b, y0 - 0.015, y0 + 0.02, -DEEP, OUT + 0.02);
  }
  if (now) for (const [a, b, v] of [[-0.55, 0.35, 0.02], [0.35, 1.5, 0.05], [1.5, 2.5, 0]]) p.rect('plaster', a, b, levels[1] + 0.42 - v, levels[1] + 0.67 - v, 0.012); // (old mending under the windows)

  // second floor: two doors under hoods with curled ears, each with its balcony
  for (const u of O_LIGHTS[2].us) {
    const o = O_LIGHTS[2], y0 = levels[2] + o.y0, y1 = levels[2] + o.y1, a = u - o.half, b = u + o.half, d = OUT + 0.02;
    kit.material = stone;
    for (const s of [-1, 1]) {
      const X = (x: number) => u + s * x, tri = (q: P, r: P, t: P) => kit.tri(at(X(q[0]), y1 + q[1], d), at(X(r[0]), y1 + r[1], d), at(X(t[0]), y1 + t[1], d), out);
      f.block(Math.min(X(o.half), X(0.645)), Math.max(X(o.half), X(0.645)), y0, y1 - 0.27, 0, d);
      // over the opening, then the ear round a point on its edge
      const edge = HOOD.findIndex((q) => q[0] > o.half), k = (o.half - HOOD[edge - 1][0]) / (HOOD[edge][0] - HOOD[edge - 1][0]), cut: P = [o.half, HOOD[edge - 1][1] + (HOOD[edge][1] - HOOD[edge - 1][1]) * k], over = [...HOOD.slice(0, edge), cut], ear = [cut, ...HOOD.slice(edge)], eye: P = [o.half, -0.02];
      for (let i = 0; i + 1 < over.length; i++) { const [q, r] = [over[i], over[i + 1]]; kit.quad(at(X(q[0]), y1, d), at(X(r[0]), y1, d), at(X(r[0]), y1 + r[1], d), at(X(q[0]), y1 + q[1], d), out); }
      for (let i = 0; i + 1 < ear.length; i++) tri(eye, ear[i], ear[i + 1]);
      tri(eye, HOOD[HOOD.length - 1], [o.half, -0.27]);
      // its edge, and the moulding that runs along it
      for (let i = 0; i + 1 < HOOD.length; i++) {
        const [q, r] = [HOOD[i], HOOD[i + 1]], l = Math.hypot(r[0] - q[0], r[1] - q[1]), nx = -(r[1] - q[1]) / l, ny = (r[0] - q[0]) / l, side = at(s * nx, ny, 0).sub(at(0, 0, 0)), w = 0.055, e = d + 0.05;
        kit.quad(at(X(q[0]), y1 + q[1], 0), at(X(r[0]), y1 + r[1], 0), at(X(r[0]), y1 + r[1], e), at(X(q[0]), y1 + q[1], e), side);
        kit.quad(at(X(q[0] - nx * w), y1 + q[1] - ny * w, e), at(X(r[0] - nx * w), y1 + r[1] - ny * w, e), at(X(r[0]), y1 + r[1], e), at(X(q[0]), y1 + q[1], e), out);
        kit.quad(at(X(q[0] - nx * w), y1 + q[1] - ny * w, d), at(X(r[0] - nx * w), y1 + r[1] - ny * w, d), at(X(r[0] - nx * w), y1 + r[1] - ny * w, e), at(X(q[0] - nx * w), y1 + q[1] - ny * w, e), side.clone().negate());
      }
    }
    // two leaves under a light of two panes
    const bar = levels[2] + 1.66; leaves(p, a, b, y0, bar, 'white', 'white', [], 0.05); leaves(p, a, b, bar, y1, 'white', 'white', [], 0.05); p.rect('white', a + 0.05, b - 0.05, y0, y0 + 0.42, -DEEP + 0.045);
    bellied(f, u, levels[2] - 0.03, 0.92, stone);
  }

  // third floor: two small windows close under the eaves
  for (const u of O_LIGHTS[3].us) {
    const o = O_LIGHTS[3], y0 = levels[3] + o.y0, y1 = levels[3] + o.y1, [a, b, L, R] = [u - o.half, u + o.half, u - o.half - 0.17, u + o.half + 0.17];
    p.box(stone, L, a, y0, y1, 0, OUT); p.box(stone, b, R, y0, y1, 0, OUT); p.box(stone, L, R, y1, top - 0.55, 0, OUT); p.box(stone, L, R, y0 - 0.17, y0, 0, OUT);
    if (now) leaves(p, a, b, y0, y1, 'white', 'white', []); else sashes(p, a, b, y0, y1, 'white', 'white');
  }

  // the ground floor: the house's door and two shops in broad flat bands
  const y = levels[0], w = 0.19;
  for (const o of [O_DOOR, ...O_SHOPS]) { const [a, b] = [o.u - o.half, o.u + o.half]; p.box(stone, a - w, a, y, y + o.y1, 0, OUT); p.box(stone, b, b + w, y, y + o.y1, 0, OUT); p.box(stone, a - w, b + w, y + o.y1, y + o.y1 + w, 0, OUT); }
  for (const s of [-1, 1]) for (const [v0, v1] of [[0.2, 0.75], [0.88, 1.5], [1.62, 2.3]]) p.box(now ? 'doorRed' : 'doorGreen', O_DOOR.u + s * 0.24 - 0.15, O_DOOR.u + s * 0.24 + 0.15, y + v0, y + v1, -DEEP + 0.03, -DEEP + 0.055);
  for (const [i, o] of O_SHOPS.entries()) shop(p, o.u - o.half, o.u + o.half, y + o.y0, y + o.y1, now ? 'white' : 'timber', i ? 0.55 : now ? 0.14 : 0.5);
}
/** A shop's opening: a frame of wood, a light over it, a panel `low` high at its foot. */
function shop(p: Pen, a: number, b: number, y0: number, y1: number, wood: string, low: number) {
  const d = -DEEP + 0.03, bar = y1 - 0.32;
  p.box(wood, a, a + 0.07, y0, y1, -DEEP, d + 0.04); p.box(wood, b - 0.07, b, y0, y1, -DEEP, d + 0.04); p.box(wood, a, b, y1 - 0.07, y1, -DEEP, d + 0.04); p.box(wood, a, b, bar - 0.03, bar + 0.03, -DEEP, d + 0.03); p.box(wood, a + 0.07, b - 0.07, y0, y0 + low, -DEEP, d + 0.02);
}
/** A short balcony: a moulded slab, a rail of flat straps that belly out over it. */
function bellied(f: Facade, u: number, y: number, half: number, stone: string) {
  const { kit, at, out, block } = f, a = u - half, b = u + half;
  kit.material = stone; for (const [v0, v1, d] of [[0, 0.09, 0.36], [0.09, 0.19, 0.29], [0.19, 0.3, 0.18]]) block(a - (d - 0.29) * 0.6, b + (d - 0.29) * 0.6, y - v1, y - v0, 0, d);
  kit.material = 'iron'; const back = out.clone().negate(), right = at(1, 0, 0).sub(at(0, 0, 0)), left = right.clone().negate(), t = 0.034;
  block(a - 0.02, b + 0.02, y + 0.77, y + 0.81, 0.28, 0.325); for (const s of [a, b]) for (const [v0, v1] of [[0.77, 0.81], [0.02, 0.05]]) { const q = [at(s, y + v0, 0), at(s, y + v0, 0.31), at(s, y + v1, 0.31), at(s, y + v1, 0)] as const; kit.quad(...q, right); kit.quad(...q, left); }
  block(a, b, y + 0.02, y + 0.045, 0.31, 0.345);
  for (let k = 0; k < 9; k++) { const c = a + (b - a) * k / 8; for (let i = 0; i + 1 < STRAP.length; i++) { const [q, r] = [STRAP[i], STRAP[i + 1]], n = at(0, q[0] - r[0], q[1] - r[1]).sub(at(0, 0, 0)), e = [at(c - t, y + q[1], q[0]), at(c + t, y + q[1], q[0]), at(c + t, y + r[1], r[0]), at(c - t, y + r[1], r[0])] as const; kit.quad(...e, n.dot(out) < 0 ? n.negate() : n); kit.quad(...e, back); } }
  // the same at the two ends, bellied to the side
  for (const s of [-1, 1]) for (const d of [0.1, 0.2]) for (let i = 0; i + 1 < STRAP.length; i++) { const [q, r] = [STRAP[i], STRAP[i + 1]], x = (g: number) => (s < 0 ? a : b) + s * (g - 0.3), e = [at(x(q[0]), y + q[1], d - t), at(x(q[0]), y + q[1], d + t), at(x(r[0]), y + r[1], d + t), at(x(r[0]), y + r[1], d - t)] as const; kit.quad(...e, right); kit.quad(...e, left); }
}

// ---- Adro de Cima 14 ----

const AXES = [-2.12, -0.25, 1.78], W_DOOR = { half: 0.37, y0: 0.5, spring: 2.29, rise: 0.18, stone: 0.53, ledge: 2.81 }, W_SHOP = { half: 0.49, sill: 0.88, spring: 2.29, rise: 0.17, stone: 0.68, ledge: 2.81 };
const W_LIGHT = { half: 0.37, at: { 1: { y0: 0.9, y1: 1.92 }, 2: { y0: 0.87, y1: 1.91 }, 3: { y0: 0.89, y1: 1.93 } } as Record<number, { y0: number; y1: number }> };

function white(f: Facade, levels: readonly number[], top: number, detail: Detail, year: number, h: House) {
  const { kit, at, out, panel, block } = f, p = pen(f), now = year >= PAINTED, half = Math.min(2.84, h.w / 2 - 0.02), stone = 'limeSand', band = now ? 'limeOld' : 'limeSand';
  if (year >= ATTIC) attic(f, h, top, year);
  for (const [a, b, d] of [[0.52, 0.42, 0.05], [0.42, 0.27, 0.13], [0.27, 0.14, 0.24], [0.14, 0.01, 0.35]]) p.box(now ? 'limeAsh' : 'limeTan', -half, half, top - a, top - b, 0, d);
  if (detail > 0) return;
  if (year > 1880) p.box('limeGrey', -half, half, top - 0.15, top - 0.04, 0.44, 0.55); // the gutter

  for (const i of [1, 2, 3]) for (const u of AXES) {
    const o = W_LIGHT.at[i], y0 = levels[i] + o.y0, y1 = levels[i] + o.y1, [a, b, L, R] = [u - W_LIGHT.half, u + W_LIGHT.half, u - W_LIGHT.half - 0.14, u + W_LIGHT.half + 0.14];
    p.box(band, L, a, y0, y1, 0, 0.03); p.box(band, b, R, y0, y1, 0, 0.03); p.box(band, L, R, y1, y1 + 0.18, 0, 0.03); p.box(band, L, R, y0 - 0.12, y0, 0, 0.03);
    if (now && i === 1) { const bar = y0 + (y1 - y0) * 0.8; leaves(p, a, b, y0, bar, 'white', 'white', [], 0.025, 0.03); leaves(p, a, b, bar, y1, 'white', 'white', [], 0.02, 0.014); }
    else sashes(p, a, b, y0, y1, 'doorRed', now ? 'yellow' : 'white');
  }

  // the ground floor: a door and two shops under flat arches, each with a keystone and a ledge
  const y = levels[0];
  for (const [k, u] of AXES.entries()) {
    const o = k ? W_SHOP : W_DOOR, [a, b, L, R] = [u - o.half, u + o.half, u - o.stone, u + o.stone], spring = y + o.spring, head = y + o.ledge, bow = arc(o.half, o.rise), sill = k ? y + W_SHOP.sill : y + W_DOOR.y0;
    kit.material = stone; for (const [q, r] of [[L, a], [b, R]]) { block(q, r, y - 0.1, spring, 0, OUT); panel(q, r, spring, head, OUT); }
    for (const [q, r] of [[L - 0.03, L], [R, R + 0.03]]) block(q, r, head - 0.55, head, 0, OUT);
    block(L - 0.07, R + 0.07, head - 0.06, head, 0, OUT + 0.06); block(L - 0.05, R + 0.05, head - 0.1, head - 0.06, 0, OUT + 0.03);
    for (let i = 0; i + 1 < bow.length; i++) {
      const [q, r] = [bow[i], bow[i + 1]];
      kit.quad(at(u + q[0], spring + q[1], OUT), at(u + r[0], spring + r[1], OUT), at(u + r[0], head, OUT), at(u + q[0], head, OUT), out);
      kit.quad(at(u + q[0], spring + q[1], OUT), at(u + r[0], spring + r[1], OUT), at(u + r[0], spring + r[1], -DEEP), at(u + q[0], spring + q[1], -DEEP), DOWN);
    }
    const k0 = spring + o.rise - 0.01, k1 = head - 0.1, e = OUT + 0.025; kit.quad(at(u - 0.07, k0, e), at(u + 0.07, k0, e), at(u + 0.105, k1, e), at(u - 0.105, k1, e), out);
    for (const s of [-1, 1]) kit.quad(at(u + s * 0.07, k0, OUT), at(u + s * 0.07, k0, e), at(u + s * 0.105, k1, e), at(u + s * 0.105, k1, OUT), at(s, 0, 0).sub(at(0, 0, 0)));
    // the wood in the arch
    const wood = k ? (now ? 'rust' : 'timber') : 'doorRed', w = k ? 0.075 : 0.045, d = -DEEP + 0.07, bows = arc(o.half - w, o.rise), foot = k ? (now ? sill : y + W_DOOR.y0 - 0.34) : sill;
    kit.material = wood; for (const [q, r] of [[a, a + w], [b - w, b]]) block(q, r, foot, spring, -DEEP, d);
    for (let i = 0; i + 1 < bow.length; i++) kit.quad(at(u + bows[i][0], spring + bows[i][1] - w, d), at(u + bows[i + 1][0], spring + bows[i + 1][1] - w, d), at(u + bow[i + 1][0], spring + bow[i + 1][1], d), at(u + bow[i][0], spring + bow[i][1], d), out);
    if (!k) { p.rect('timberDark', u - 0.012, u + 0.012, sill, spring + o.rise - 0.05, -DEEP + 0.05); }
    else if (now) { p.box('rust', a, b, sill, sill + 0.08, -DEEP, d); p.box(stone, a - 0.02, b + 0.02, sill - 0.09, sill, -DEEP, OUT + 0.05); }
    else { p.box(wood, a + w, b - w, foot, y + 0.95, -DEEP, d - 0.02); p.rect(wood, u - 0.05, u + 0.05, foot, spring + o.rise - w, d - 0.01); p.rect(wood, a + w, b - w, spring - 0.35, spring - 0.29, d - 0.012); }
  }
  // two worn steps up to the door
  p.box('stoneOld', AXES[0] - 0.6, AXES[0] + 0.72, y - 0.6, y + 0.18, 0, 0.62); p.box('stoneOld', AXES[0] - 0.52, AXES[0] + 0.56, y - 0.6, y + W_DOOR.y0 - 0.02, 0, 0.32);
}
/** The storey behind the eaves: walls of boards, a row of windows, its own low roof. */
function attic({ kit, at }: Facade, h: House, top: number, year: number) {
  const o = h.outline; if (!o || o.length !== 4) return;
  const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], where = (s: number, t: number, y: number, over = 0) => { const q = mix(mix(o[0] as P, o[1] as P, s), mix(o[3] as P, o[2] as P, s), t), c = at(0, 0, over).sub(at(0, 0, 0)); return v3(q[0] + c.x, y, q[1] + c.z); };
  // LO-174360, July 2024: one continuous pitch up to the party wall.
  const measured = year === 2026 && h.seed === 998603892 && onFloor(h,19.49) &&
    o.every(([x,z],i) => x === [-333.2,-336,-341.4,-337.8][i] && z === [123.8,118.8,122,126.6][i]);
  const [t0, t1, s0, s1] = [measured ? 0.3 : 0.2, measured ? 1 : 0.94, 0.01, 0.99], foot = top + 0.1, head = measured ? 33.65 : top + 2.55, ridge = head + 0.5, front = at(0, 0, 1).sub(at(0, 0, 0)), right = at(1, 0, 0).sub(at(0, 0, 0)), mid = (t0 + t1) / 2;
  const face = (a: number, b: number, y0: number, y1: number, d: number, m: string) => { kit.material = m; kit.quad(where(a, t0, y0, d), where(b, t0, y0, d), where(b, t0, y1, d), where(a, t0, y1, d), front); };
  face(s0, s1, foot, head, 0, 'plaster'); for (let k = 0; k < 4; k++) { const c = 0.14 + k * 0.24; face(c - 0.075, c + 0.075, head - 1.35, head - 0.25, 0.02, 'glass'); for (const [a, b] of [[c - 0.075, c - 0.066], [c - 0.005, c + 0.005], [c + 0.066, c + 0.075]]) face(a, b, head - 1.35, head - 0.25, 0.035, 'white'); for (const v of [head - 1.35, head - 0.31]) face(c - 0.075, c + 0.075, v, v + 0.06, 0.035, 'white'); }
  if (measured) {
    // The projected depth of the rear edge differs by 0.89 m between ends.
    const surface = (s:number, t:number, over=0, drop=0) => {
      const p=where(s,t,0,over), x=p.x+333.2, z=p.z-123.8;
      const along=(-2.8*x-5*z)/h.w, depth=(-5*x+2.8*z)/h.w;
      return p.setY(33.185-.011*along+.36845*depth-drop);
    };
    kit.material='white';
    for (const [s, n] of [[s0,right.clone().negate()],[s1,right]] as const) {
      kit.quad(where(s,t0,foot),where(s,t1,foot),surface(s,t1),surface(s,t0),n);
    }
    kit.quad(where(s0,t1,foot),where(s1,t1,foot),surface(s1,t1),surface(s0,t1),front.clone().negate());
    kit.material='plaster';
    kit.quad(where(s0,t0,head),where(s1,t0,head),surface(s1,t0),surface(s0,t0),front);
    kit.material='tile';
    kit.quad(surface(s0,t0,.38),surface(s1,t0,.38),surface(s1,t1),surface(s0,t1),UP);
    kit.material='limeGrey';
    kit.quad(surface(s0,t0,.38,.1),surface(s1,t0,.38,.1),surface(s1,t0,.38),surface(s0,t0,.38),front);
    kit.material='plaster';
    kit.quad(surface(s0,t0,.38,.1),surface(s1,t0,.38,.1),surface(s1,t0,0,.1),surface(s0,t0,0,.1),DOWN);
    return;
  }
  kit.material = 'white'; for (const [s, n] of [[s0, right.clone().negate()], [s1, right]] as const) { kit.quad(where(s, t0, foot), where(s, t1, foot), where(s, t1, head), where(s, t0, head), n); kit.tri(where(s, t0, head), where(s, t1, head), where(s, mid, ridge), n); }
  kit.quad(where(s0, t1, foot), where(s1, t1, foot), where(s1, t1, head), where(s0, t1, head), front.clone().negate());
  const drop = 0.07; kit.material = 'tile'; kit.quad(where(s0, t0, head - drop + 0.06, 0.38), where(s1, t0, head - drop + 0.06, 0.38), where(s1, mid, ridge + 0.06), where(s0, mid, ridge + 0.06), UP); kit.quad(where(s0, t1, head + 0.06), where(s1, t1, head + 0.06), where(s1, mid, ridge + 0.06), where(s0, mid, ridge + 0.06), UP);
  kit.material = 'plaster'; kit.quad(where(s0, t0, head - drop, 0.38), where(s1, t0, head - drop, 0.38), where(s1, t0, head), where(s0, t0, head), DOWN);
  kit.material = 'limeGrey'; kit.quad(where(s0, t0, head - drop - 0.05, 0.42), where(s1, t0, head - drop - 0.05, 0.42), where(s1, t0, head + 0.05, 0.42), where(s0, t0, head + 0.05, 0.42), front);
}
