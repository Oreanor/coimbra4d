import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { thick } from '../../../src/world3d/landmarks/parts.ts';
import { faceOf } from './estrela.ts';
import { balcony, front, ledge, type Facade, type Row, type Skin } from './modernParts.ts';
import { yellowRoof } from './portagemRoofs.ts';

// The long house on Avenida Emídio Navarro (№625): two floors in three parts between four flat pilasters, each part a wide opening between two narrow ones, and only the middle part with a narrow balcony door over its door.
// Measured off three street views of June 2026 solved together on today's outline: axes good to 0.1 m, heights to 0.15; the top of the cornice by the laser of 2024 (34.35 m all along).
// The upper floor is the same on the negative of about 1960 (portugal-407): axes within 0.5 m, slab of the balcony and heads within 0.5 m; so both years take it from here.
// GUESSED: the two ends and the back, and the colour of the dormers. No names, and the shop glass is empty. Dossier: sites/coimbra-timeline/dossiers/today/long-house-1330/README.md. Metres along the front from its left end and over the floor (23.4 m).
export type Axes = readonly (readonly [number, Row])[];
/** The top of the cornice, the foot of the broad band under it, the level where the two floors are parted, the floor of the balconies. */
export const LONG = { top: 10.95, band: 9.4, cut: 4.1, slab: 5.09 } as const;
/** The middles of the four pilasters and of the three balconies, each with half its length. */
export const PILASTERS = [.68, 11.84, 20.4, 31.9] as const, BALCONIES = [[6.38, 1.75], [16.22, 1.2], [26.04, 1.69]] as const;

/** The upper floor; `frame`: the stone round its openings, m. */
export const upperAxes = (frame: number): Axes => {
  const slim: Row = { y: 6.1, t: 8.52, w: .58, frame, bars: [2, 4], deep: true }, door: Row = { ...slim, y: LONG.slab, w: .565, bars: [2, 5] }, wide: Row = { ...door, w: 1.23, bars: [4, 5] };
  return [[2.8, slim], [6.32, wide], [9.86, slim], [13.58, slim], [16.22, door], [18.84, slim], [22.55, slim], [26.04, wide], [29.6, slim]];
};

/** A stretch of wall from `u0` to `u1` (metres from its left end), with openings at their own places. By hand, for `front` keeps 0.45 m of wall at each side of an opening and here the stone of two of them is 0.3 m apart. */
export function axesWall(f: Facade, half: number, [u0, u1]: readonly [number, number], y0: number, y1: number, list: Axes, skin: Skin, detail: Detail) {
  const { kit } = f, D = -.24, side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), up = f.at(0, 1, 0).sub(f.at(0, 0, 0));
  const wall = (a: number, b: number, c: number, d: number) => { kit.material = skin.wall; f.panel(a, b, c, d, 0); };
  if (detail) wall(u0 - half, u1 - half, y0, y1);
  let from = u0 - half;
  for (const [x, { y, t, w, frame = 0, back = 'glass', bars = [1, 1] }] of list) {
    const u = x - half, a = u - w, b = u + w, lit = detail ? .09 - .02 * (2 - detail) : D;
    if (!detail) {
      wall(from, a, y0, y1); wall(a, b, y0, y); wall(a, b, t, y1); from = b;
      kit.material = skin.trim;
      kit.quad(f.at(a, y, 0), f.at(a, t, 0), f.at(a, t, D), f.at(a, y, D), side); kit.quad(f.at(b, y, 0), f.at(b, t, 0), f.at(b, t, D), f.at(b, y, D), side.clone().negate());
      kit.quad(f.at(a, y, 0), f.at(b, y, 0), f.at(b, y, D), f.at(a, y, D), up); kit.quad(f.at(a, t, 0), f.at(b, t, 0), f.at(b, t, D), f.at(a, t, D), up.clone().negate());
      for (const [p, q, r, v] of [[a - frame, a, y, t], [b, b + frame, y, t], [a - frame, b + frame, t, t + frame], [a - frame, b + frame, y - frame * .8, y]]) f.panel(p, q, r, v, .04);
    } else if (detail === 1) { kit.material = skin.trim; f.panel(a - frame, b + frame, y - frame, t + frame, .05); }
    kit.material = back; f.panel(a, b, y, t, lit);
    if (detail || back !== 'glass') continue;
    kit.material = 'white';
    for (let k = 1; k < bars[0]; k++) f.panel(a + 2 * w * k / bars[0] - .03, a + 2 * w * k / bars[0] + .03, y, t, D + .02);
    for (let k = 1; k < bars[1]; k++) f.panel(a, b, y + (t - y) * k / bars[1] - .03, y + (t - y) * k / bars[1] + .03, D + .025);
  }
  if (!detail) wall(from, u1 - half, y0, y1);
}

/** What sets one year apart from the other: the walls of the three parts, the stone, the width of the frames, the ground floor, the dormers. */
type Dress = { walls: readonly [string, string, string]; trim: string; frame: number; down: Axes; dormers: boolean; /** its glazing is drawn elsewhere */ bare?: boolean };
/** The house of both years; `down` in the order of the three parts. Hands back its front. */
export function longHouse(kit: Parameters<Builder>[0], it: Parameters<Builder>[1], ground: Parameters<Builder>[2], detail: Detail, { walls, trim, frame, down, dormers, bare }: Dress) {
  const ring = it.outline!.map(([x, z]): P => [x - it.at[0], z - it.at[1]]), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, E = 8.95;
  const skin = (wall: string): Skin => ({ wall, trim, roof: 'tile' }), { f, half } = faceOf(kit, ring[0], ring[1]), wide = half * 2, at = (u: number) => u - half;
  const up = upperAxes(frame), ends = [0, PILASTERS[1], PILASTERS[2], wide], dress = (list: Axes): Axes => bare && detail === 0 ? list.map(([u, row]) => [u, { ...row, bars: [1, 1] }]) : list;
  for (const k of [0, 1, 2]) for (const [list, y0, y1] of [[down, foot, LONG.cut], [up, LONG.cut, LONG.top]] as const)
    axesWall(f, half, [ends[k], ends[k + 1]], y0, y1, dress(list.filter(([u]) => u > ends[k] && u < ends[k + 1])), skin(walls[k]), detail);
  // the two ends and the back: of the end against the tourist office only the far pair is free
  for (const i of [1, 2, 3]) {
    const w = faceOf(kit, ring[i], ring[(i + 1) % 4]), n = Math.max(1, Math.round(w.half / 2)), only = i === 3 && n === 2 ? (k: number) => k === 0 : undefined;
    front(w.f, -w.half, w.half, foot, E, [{ ...up[0][1], y: 1.2, t: 3, only }, { ...up[0][1], t: 8.2, only }], skin(walls[i === 3 ? 0 : 2]), detail, { n, land: ground, cellar: false });
    if (detail < 2) { kit.material = trim; w.f.block(-w.half, w.half, foot, .24, 0, .05); ledge(w.f, -w.half, w.half, E - .3, E, .3, detail); }
  }
  yellowRoof(kit, ring, E, detail, { wall: walls[0], dormers, front: false });
  // the coping stands over the foot of the roof: its back is seen from above
  kit.material = trim; thick(f, -half, half, LONG.top - .25, LONG.top, -.3, detail === 2 ? .1 : .45);
  kit.quad(f.at(half, LONG.band, -.3), f.at(-half, LONG.band, -.3), f.at(-half, LONG.top - .25, -.3), f.at(half, LONG.top - .25, -.3), f.out.clone().negate());
  if (detail === 2) { f.panel(-half, half, LONG.band, LONG.top - .25, .1); for (const u of PILASTERS) f.panel(Math.max(-half, at(u - .55)), Math.min(half, at(u + .55)), foot, LONG.band, .1); return { f, half, up }; }
  f.block(-half, half, LONG.band, LONG.top - .25, 0, .07); f.block(-half, half, LONG.band - .07, LONG.band + .05, 0, .12);
  if (detail === 0) f.block(-half, half, LONG.top - .4, LONG.top - .25, 0, .25);
  for (const u of PILASTERS) f.block(Math.max(-half, at(u - .55)), Math.min(half, at(u + .55)), foot, LONG.band, 0, .07);
  for (const [u, w] of BALCONIES) { balcony(f, at(u), w, LONG.slab, trim, .62); kit.material = trim; f.block(at(u - w + .12), at(u + w - .12), LONG.slab - .36, LONG.slab - .16, 0, .5); }
  return { f, half, up };
}

export const longHouse2026: Builder = (kit, it, ground, detail) => {
  const FRAME = .25, low: Row = { y: .46, t: 2.84, w: .58, frame: FRAME, bars: [2, 4], deep: true };
  // (the pavement falls half a metre along the front: what opens on it goes down with it)
  const door = (y: number, leaves: number): Row => ({ y, t: 2.84, w: 1.24, frame: FRAME, bars: [leaves, 1], deep: true });
  const down: Axes = [[2.8, low], [6.32, door(-.1, 2)], [9.86, low], [13.58, low], [16.22, door(-.4, 2)], [18.84, low], [22.55, low], [26.04, door(-.55, 1)], [29.6, low]];
  // near by the glazing is drawn below, in the grey of its frames
  const { f, half, up } = longHouse(kit, it, ground, detail, { walls: ['limeFaint', 'white', 'white'], trim: 'limeTan', frame: FRAME, down, dormers: true, bare: true }), at = (u: number) => u - half;
  if (detail === 2) return;
  // the base stops at the three wide openings
  const foot = Math.min(...it.outline!.map(([x, z]) => ground(x - it.at[0], z - it.at[1]))) - 1;
  let from = 0; kit.material = 'limeTan';
  for (const u of [6.32, 16.22, 26.04, Infinity]) { const to = Math.min(half * 2, u - 1.24 - FRAME); f.block(at(from), at(to), foot, .24, 0, .055); from = u + 1.24 + FRAME; }
  if (detail === 1) return;
  // two stone brackets over the middle door, the rain pipes beside the inner pilasters
  for (const u of [13.62, 18.9]) { f.block(at(u - .17), at(u + .17), 4.25, 4.73, 0, .34); f.block(at(u - .13), at(u + .13), 3.97, 4.25, 0, .2); }
  kit.material = 'limeGrey'; for (const u of [11.2, 21.05]) f.block(at(u - .05), at(u + .05), .1, LONG.band - .07, .02, .13);
  kit.material = 'lead';
  const D = -.235, T = .035, strip = (u: number, a: number, b: number, y0: number, y1: number, d = .03) => f.block(at(u + a), at(u + b), y0, y1, D, D + d);
  for (const [u, { y, t, w, bars }] of [...down, ...up]) {
    const [across, rows] = bars!, shop = y < 0, head = shop ? 2.39 : t - (t - y) / rows;
    for (const s of [-1, 1]) strip(u, s < 0 ? -w : w - .06, s < 0 ? -w + .06 : w, y, t);
    strip(u, -w, w, t - .06, t); strip(u, -w, w, y, y + .07);
    if (shop && across === 1) continue; // one sheet of glass
    strip(u, -w, w, head - T, head + T, .04);
    for (let i = 1; i < across; i++) strip(u, -w + 2 * w * i / across - T, -w + 2 * w * i / across + T, y, t, .035);
    if (!shop) for (let j = 1; j < rows - 1; j++) strip(u, -w, w, y + (t - y) * j / rows - .018, y + (t - y) * j / rows + .018);
  }
};
