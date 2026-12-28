import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Rua do Sargento-Mor 8, the white house on the left of the Casa Medieval, off photograph 01 of 2025 (Threeohsix, Wikimedia Commons, CC BY-SA 4.0;
// sites/coimbra-timeline/library/casa-medieval-commons-2025). Its sizes were worked out from the timber house beside it, which had been measured before:
// the openings are good to about 5 cm, the heights of the upper floors to about 15. On the photograph the front is some 4.3 m wide, on the map the plot
// is 5.5: the openings keep their own size, and the wall between them is as much wider.
//
// Known: the front as it is today. When it was made is not; the bands of stone with their ears and keystones and the flat arches are of the later 18th century or
// soon after by their look, so it is shown from the 1870s on, and before that the house is one of the common rule. The white and the wine red are of today;
// that all its windows once were sashes like those still there at the top, and that the balcony had plain bars before 1900, are guesses.

const AT: P = [-334.15, 132.75], SINCE = 1860, PAINTED = 1990, WROUGHT = 1900;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), STONE = 'limeSand', WINE = 'wine', DEEP = 0.16, OUT = 0.05;
/** The floors' heights, the ground floor first. */
const FLOORS = [3.45, 3.35, 2.6, 2.6];
/** An opening of the upper floors over its own floor, m: half its width, sill, foot and top of its flat arch; its band of stone: half its width, its lower edge under the sill, the ends of its ears, its top. */
type Light = { floor: number; u: number; half: number; y0: number; spring: number; rise: number; stone: number; belly: number; ears: number; top: number };
const LIGHTS: readonly Light[] = [
  ...[-1.69, 1.48].map((u) => ({ floor: 1, u, half: 0.49, y0: 0.88, spring: 2.24, rise: 0.13, stone: 0.7, belly: 0.62, ears: 0.52, top: 2.6 })),
  ...[-1.55, 1.58].map((u) => ({ floor: 2, u, half: 0.48, y0: 0.05, spring: 1.94, rise: 0.12, stone: 0.7, belly: 0.05, ears: 0.05, top: 2.24 })),
  ...[-1.43, 1.57].map((u) => ({ floor: 3, u, half: 0.41, y0: 0.91, spring: 1.9, rise: 0.14, stone: 0.57, belly: 0.77, ears: 0.64, top: 2.34 })),
];
/** The house's door and the shop: middle, half the width, foot and head; their frames are plain, 0.17 m wide. */
const DOOR = { u: -1.68, half: 0.48, y0: 0.02, y1: 2.6 }, SHOP = { u: 1.04, half: 1.01, y0: 0.14, y1: 2.6 }, FRAME = 0.17, RAIL: P = [-2.62, 2.62], CONSOLES = [-2.28, -0.92, 0.63, 2.22];

export const isNumberEight = (h: Pick<House, 'at'>, year: number) => year >= SINCE && Math.hypot(h.at[0] - AT[0], h.at[1] - AT[1]) < 1.6;

/** The look of the house with the front laid over what the rule gave it. */
export function numberEight(look: Look, h: House, year: number): Look {
  if (!isNumberEight(h, year)) return look;
  const now = year >= PAINTED;
  return {
    ...look, wall: now ? 'white' : look.wall, deep: DEEP, floors: FLOORS.slice(), low: undefined, base: undefined, corners: undefined, seam: undefined, belts: undefined, cornice: undefined, parapet: false, jetty: 0, posts: undefined, dormer: true,
    holes: (s, i, l) => {
      if (!s.first) return look.holes(s, i, l);
      if (!i) return [{ ...DOOR, pane: 'door', colour: now ? WINE : 'doorGreen', own: true }, { ...SHOP, pane: 'bare', own: true }];
      return LIGHTS.filter((o) => o.floor === i).map((o): Hole => ({ u: o.u, half: o.half, y0: o.y0, y1: o.spring + o.rise, pane: 'bare', own: true }));
    },
    front: (f, levels, top, detail) => draw(f, levels, top, detail, year),
  };
}

/** A flat arch over an opening: points from its left foot to its right one, over the foot. */
export const arc = (half: number, rise: number, n = 6): P[] => { const r = (half * half + rise * rise) / (2 * rise); return Array.from({ length: n + 1 }, (_, i) => { const u = half * (2 * i / n - 1); return [u, Math.sqrt(r * r - u * u) - r + rise]; }); };

function draw(f: Facade, levels: readonly number[], top: number, detail: Detail, year: number) {
  const { kit, panel, block, at, out } = f, now = year >= PAINTED, rim = now ? WINE : 'white', half = Math.min(2.76, f.at(0, 0, 0).distanceTo(f.at(2.76, 0, 0)));
  // the eaves: two courses of stone
  kit.material = STONE; block(-half, half, top - 0.27, top - 0.14, 0, 0.13); block(-half, half, top - 0.14, top - 0.01, 0, 0.26);
  if (detail > 0) { balcony(f, levels[2] - 0.03, year, detail); return; }

  for (const o of LIGHTS) {
    const y = levels[o.floor], [a, b, L, R] = [o.u - o.half, o.u + o.half, o.u - o.stone, o.u + o.stone], y0 = y + o.y0, spring = y + o.spring, head = y + o.top, bow = arc(o.half, o.rise), door = o.floor === 2;
    // the band of stone: its jambs, what is under the sill with an ear at each end, what is over the arch
    kit.material = STONE;
    for (const [p, q] of [[L, a], [b, R]]) block(p, q, y0, spring, 0, OUT);
    if (!door) { block(L, R, y + o.belly, y0, 0, OUT); for (const [p, q] of [[L, L + 0.15], [R - 0.15, R]]) block(p, q, y + o.ears, y + o.belly, 0, OUT); }
    for (const [p, q] of [[L, a], [b, R]]) panel(p, q, spring, head, OUT);
    for (let i = 0; i + 1 < bow.length; i++) {
      const [p, q] = [bow[i], bow[i + 1]];
      kit.quad(at(o.u + p[0], spring + p[1], OUT), at(o.u + q[0], spring + q[1], OUT), at(o.u + q[0], head, OUT), at(o.u + p[0], head, OUT), out);
      kit.quad(at(o.u + p[0], spring + p[1], OUT), at(o.u + q[0], spring + q[1], OUT), at(o.u + q[0], spring + q[1], -DEEP), at(o.u + p[0], spring + p[1], -DEEP), DOWN);
    }
    // broader at its upper end, with a ledge along the top and a keystone
    for (const [p, q] of [[L - 0.03, L], [R, R + 0.03]]) block(p, q, head - 0.62, head, 0, OUT);
    if (o.floor < 3) block(L - 0.06, R + 0.06, head - 0.06, head, 0, OUT + 0.05);
    const [k0, k1] = [spring + o.rise - 0.01, head - (o.floor < 3 ? 0.06 : 0)], key = [at(o.u - 0.08, k0, OUT + 0.03), at(o.u + 0.08, k0, OUT + 0.03), at(o.u + 0.12, k1, OUT + 0.03), at(o.u - 0.12, k1, OUT + 0.03)] as const;
    kit.quad(...key, out); for (const s of [-1, 1]) kit.quad(at(o.u + s * 0.08, k0, OUT), at(o.u + s * 0.08, k0, OUT + 0.03), at(o.u + s * 0.12, k1, OUT + 0.03), at(o.u + s * 0.12, k1, OUT), at(s, 0, 0).sub(at(0, 0, 0)));

    // the wooden frame in it, and its sill
    const w = o.floor === 3 ? 0.04 : 0.065, d = -0.05, bows = arc(o.half - w, o.rise);
    kit.material = rim; for (const [p, q] of [[a, a + w], [b - w, b]]) block(p, q, y0, spring, -DEEP, d);
    for (let i = 0; i + 1 < bow.length; i++) kit.quad(at(o.u + bows[i][0], spring + bows[i][1] - w, d), at(o.u + bows[i + 1][0], spring + bows[i + 1][1] - w, d), at(o.u + bow[i + 1][0], spring + bow[i + 1][1], d), at(o.u + bow[i][0], spring + bow[i][1], d), out);
    if (!door) block(a - 0.05, b + 0.05, y0 - 0.02, y0 + 0.035, -DEEP, OUT + 0.03);
    // two leaves under a light, or two sashes of small panes
    const [l, r] = [a + w, b - w], g = -DEEP + 0.03, lines = (m: string, us: number[], vs: number[], t: number, v0: number, v1: number) => { kit.material = m; for (const u of us) panel(u - t / 2, u + t / 2, v0, v1, g); for (const v of vs) panel(l, r, v - t / 2, v + t / 2, g + 0.004); };
    if (door || (now && o.floor < 3)) {
      const bar = spring - 0.2; kit.material = rim; block(l, r, bar - 0.035, bar + 0.035, -DEEP, d - 0.01); panel(o.u - 0.022, o.u + 0.022, bar, spring + o.rise - w, g + 0.01);
      lines('white', [l + 0.035, r - 0.035], [y0 + (door ? 0.09 : 0.07), bar - 0.07], 0.07, y0, bar); kit.material = 'white'; panel(o.u - 0.065, o.u + 0.065, y0, bar, g + 0.01);
      if (!door) lines('white', [], [y0 + (bar - y0) * 0.5], 0.035, y0, bar); else { kit.material = 'white'; panel(l, r, y0, y0 + 0.13, g + 0.006); }
    } else {
      const high = spring + o.rise * 0.6, mid = (y0 + spring) / 2 + 0.03, quarter = (r - l) / 4;
      lines('white', [l + 0.025, r - 0.025], [y0 + 0.06, mid], 0.06, y0, spring); lines('white', [1, 2, 3].map((k) => l + quarter * k), [(y0 + mid) / 2, (mid + high) / 2], 0.024, y0, high + 0.03);
    }
  }

  // the ground floor: two plain frames of stone; a door of two panelled leaves; the shop's window and glass door in one frame
  const y = levels[0];
  kit.material = 'limeCream';
  for (const o of [DOOR, SHOP]) { for (const s of [-1, 1]) { const p = o.u + s * o.half, q = p + s * FRAME; block(Math.min(p, q), Math.max(p, q), y, y + o.y1, 0, OUT); } block(o.u - o.half - FRAME, o.u + o.half + FRAME, y + o.y1, y + o.y1 + FRAME, 0, OUT); }
  block(SHOP.u - SHOP.half, SHOP.u + SHOP.half, y - 0.1, y + SHOP.y0, -DEEP, OUT + 0.04);
  const leaf = now ? WINE : 'doorGreen', d = -DEEP + 0.03;
  kit.material = leaf; block(DOOR.u - DOOR.half, DOOR.u + DOOR.half, y + 2.06, y + 2.15, -DEEP, d + 0.03);
  for (const s of [-1, 1]) for (const [v0, v1] of [[0.18, 0.72], [0.82, 1.32], [1.42, 1.96]]) block(DOOR.u + s * 0.25 - 0.15, DOOR.u + s * 0.25 + 0.15, y + v0, y + v1, d, d + 0.022);
  const wood = now ? WINE : 'timber', [l, r, foot, head] = [SHOP.u - SHOP.half, SHOP.u + SHOP.half, y + SHOP.y0, y + SHOP.y1], split = l + 0.98; kit.material = wood;
  for (const [p, q] of [[l, l + 0.08], [split - 0.06, split + 0.06], [r - 0.06, r]]) block(p, q, foot, head, -DEEP, d + 0.03);
  for (const [p, q, v0, v1] of [[l, r, foot, foot + 0.07], [l, r, head - 0.09, head], [l, split, y + 2.13, y + 2.24]]) block(p, q, v0, v1, -DEEP, d + 0.02);
  if (!now) panel(split, r, foot, foot + 0.5, d + 0.02); // (a shop's window stood on a panel of wood: a guess)

  balcony(f, levels[2] - 0.03, year, detail);
}

/** A console from the side: how far out, how high under the balcony's floor. */
const CONSOLE: readonly P[] = [[0.37, -0.27], [0.385, -0.35], [0.35, -0.43], [0.27, -0.5], [0.19, -0.55], [0.155, -0.61], [0.18, -0.65], [0.165, -0.7], [0.1, -0.72], [0, -0.73]];
/** The long balcony of the second floor on four consoles; its rail of crossing arches with a small one under each. */
function balcony(f: Facade, y: number, year: number, detail: Detail) {
  const { kit, block, at, out } = f, [a, b] = RAIL, deep = 0.6;
  kit.material = 'stoneOld'; block(a - 0.04, b + 0.04, y - 0.12, y, 0, deep + 0.05); block(a + 0.02, b - 0.02, y - 0.2, y - 0.12, 0, deep - 0.04);
  if (detail > 0) return;
  // the consoles: a flat head, under it a belly drawn in to a small roll at the wall
  for (const u of CONSOLES) {
    block(u - 0.14, u + 0.14, y - 0.27, y - 0.2, 0, 0.43);
    for (let i = 0; i + 1 < CONSOLE.length; i++) {
      const [p, q] = [CONSOLE[i], CONSOLE[i + 1]], n = at(0, q[0] - p[0], p[1] - q[1]).sub(at(0, 0, 0));
      kit.quad(at(u - 0.1, y + p[1], p[0]), at(u + 0.1, y + p[1], p[0]), at(u + 0.1, y + q[1], q[0]), at(u - 0.1, y + q[1], q[0]), n);
      for (const s of [-1, 1]) kit.quad(at(u + s * 0.1, y + p[1], 0), at(u + s * 0.1, y + p[1], p[0]), at(u + s * 0.1, y + q[1], q[0]), at(u + s * 0.1, y + q[1], 0), at(s, 0, 0).sub(at(0, 0, 0)));
    }
  }
  kit.material = 'iron';
  // thin flat iron, seen from both sides; `face`: its places along the rail and over the floor, `end`: the two short sides
  const back = out.clone().negate(), side = at(1, 0, 0).sub(at(0, 0, 0)), other = side.clone().negate();
  const line = (points: readonly P[], t: number) => { for (let i = 0; i + 1 < points.length; i++) { const [p, q] = [points[i], points[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l * t / 2, z = (q[0] - p[0]) / l * t / 2, r = [at(p[0] - x, y + p[1] - z, deep), at(q[0] - x, y + q[1] - z, deep), at(q[0] + x, y + q[1] + z, deep), at(p[0] + x, y + p[1] + z, deep)] as const; kit.quad(...r, out); kit.quad(...r, back); } };
  const end = (d0: number, d1: number, v0: number, v1: number) => { for (const u of [a, b]) { const r = [at(u, y + v0, d0), at(u, y + v0, d1), at(u, y + v1, d1), at(u, y + v1, d0)] as const; kit.quad(...r, side); kit.quad(...r, other); } };
  block(a - 0.01, b + 0.01, y + 0.8, y + 0.84, deep - 0.03, deep + 0.02); end(0, deep, 0.8, 0.84); end(0, deep, 0.05, 0.075);
  line([[a, 0.06], [b, 0.06]], 0.025);
  if (year < WROUGHT) { const n = 34; for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; line([[u, 0], [u, 0.8]], 0.022); } for (const k of [1, 2, 3]) end(deep * k / 4, deep * k / 4 + 0.022, 0, 0.8); return; }
  line([[a, 0.68], [b, 0.68]], 0.022); line([[a, 0.15], [b, 0.15]], 0.02); end(0, deep, 0.67, 0.69); end(0, deep, 0.14, 0.16); for (const d of [0.02, 0.2, 0.4, deep - 0.02]) end(d - 0.012, d + 0.012, 0, 0.82);
  const n = 14, step = (b - a) / n, round = (u: number, half: number, v: number, high: number, parts: number): P[] => Array.from({ length: parts + 1 }, (_, i) => [u - Math.cos(Math.PI * i / parts) * half, v + Math.sin(Math.PI * i / parts) * high]);
  for (let i = 0; i <= n; i++) {
    const u = a + step * i; line([[u, i % 7 ? 0.15 : 0], [u, i % 7 ? 0.4 : 0.82]], i % 7 ? 0.018 : 0.028);
    if (i < n) line([[u + step * 0.24, 0.15], ...round(u + step / 2, step * 0.26, 0.38, 0.1, 5), [u + step * 0.76, 0.15]], 0.016);
    if (i + 2 <= n) line(round(u + step, step, 0.4, 0.27, 9), 0.016);
    // a curl over every arch, and a small one at the foot
    if (i < n) { for (const s of [-1, 1]) line(Array.from({ length: 7 }, (_, k): P => { const w = 0.5 + k * 0.85, r = 0.052 - k * 0.005; return [u + step / 2 + s * (0.055 - Math.cos(w) * r), 0.735 + Math.sin(w) * r * 0.95]; }), 0.014); line(round(u + step / 2, 0.05, 0.075, 0.06, 4), 0.014); }
  }
}
