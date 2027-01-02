import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { thick } from '../../../src/world3d/landmarks/parts.ts';
import { faceOf } from './estrela.ts';
import { PASSAGE, passageAt, passagePaving, SHED } from './longHousePassage.ts';
import { balcony, front, ledge, v3, type Facade, type Row, type Skin } from './modernParts.ts';
import { yellowRoof } from './portagemRoofs.ts';

// The long house on Avenida Emídio Navarro (№625): two floors in three parts between four flat pilasters, each part a wide opening between two narrow ones, and only the middle part with a narrow balcony door over its door.
// Measured off three street views of June 2026 solved together on today's outline: axes good to 0.1 m, heights to 0.15; the top of the cornice by the laser of 2024 (34.35 m all along).
// The upper floor is the same on the negative of about 1960 (portugal-407): axes within 0.5 m, slab of the balcony and heads within 0.5 m; so both years take it from here.
// The right end off the street view UxNEznIbYGkM9cUQ3pCiuA of June 2026: axes good to 0.2 m at the corner, 0.5 m at the far end, heights to 0.2.
// GUESSED: the left end and the back, the three far openings below on the right end, the colour of the dormers. No names, and the shop glass is empty. Dossier: sites/coimbra-timeline/dossiers/today/long-house-1330/README.md. Metres along the front from its left end and over the floor (23.4 m).
export type Axes = readonly (readonly [number, Row])[];
/** The top of the cornice, the foot of the broad band under it, the level where the two floors are parted, the floor of the balconies. */
export const LONG = { top: 10.95, band: 9.4, cut: 4.1, slab: 5.09 } as const;
/** The middles of the four pilasters and of the three balconies, each with half its length. */
export const PILASTERS = [.68, 11.84, 20.4, 31.9] as const, BALCONIES = [[6.38, 1.75], [16.22, 1.2], [26.04, 1.69]] as const;

/** How far the cornice stands out before the front (by the laser its edge is 0.7 to 0.9 m out), how far past the right corner, and how far it goes back along that end. */
export const CORNICE = { out: .82, side: .37, back: .63 } as const;
/** The right end, from the corner: five axes on two floors, two small windows under the ridge on either side of the third, the belt between the floors. */
export const END = { axes: [2.5, 5.4, 8.55, 11.5, 14.2], attic: [7.7, 9.42], belt: [4.77, 5.03], eave: 8.95, parapet: 10.85 } as const;
const endRows = (): Record<'low' | 'high' | 'attic', Row> => { const row: Row = { y: .5, t: 2.85, w: .5, frame: .24, bars: [1, 1], deep: true }; return { low: row, high: { ...row, y: 6.1, t: 8.5, bars: [2, 4] }, attic: { ...row, y: 10.2, t: 12, bars: [2, 3] } }; };

/** The upper floor; `frame`: the stone round its openings, m. */
export const upperAxes = (frame: number): Axes => {
  const slim: Row = { y: 6.1, t: 8.52, w: .58, frame, bars: [2, 4], deep: true }, door: Row = { ...slim, y: LONG.slab, w: .565, bars: [2, 5] }, wide: Row = { ...door, w: 1.23, bars: [4, 5] };
  return [[2.8, slim], [6.32, wide], [9.86, slim], [13.58, slim], [16.22, door], [18.84, slim], [22.55, slim], [26.04, wide], [29.6, slim]];
};

/** How deep the glass lies in the front, and in the right end, where half of it is still seen along the wall. */
const DEEP = .24, FLAT = .09;
/** An opening at `u` from the middle of its wall: the depth of the wall, the stone round it, what shuts it and its bars. The wall itself leaves it out. */
function opening(f: Facade, u: number, { y, t, w, frame = 0, back = 'glass', bars = [1, 1] }: Row, { trim }: Skin, detail: Detail, deep = DEEP) {
  const { kit } = f, D = -deep, a = u - w, b = u + w, side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), up = f.at(0, 1, 0).sub(f.at(0, 0, 0));
  kit.material = trim;
  if (!detail) {
    kit.quad(f.at(a, y, 0), f.at(a, t, 0), f.at(a, t, D), f.at(a, y, D), side); kit.quad(f.at(b, y, 0), f.at(b, t, 0), f.at(b, t, D), f.at(b, y, D), side.clone().negate());
    kit.quad(f.at(a, y, 0), f.at(b, y, 0), f.at(b, y, D), f.at(a, y, D), up); kit.quad(f.at(a, t, 0), f.at(b, t, 0), f.at(b, t, D), f.at(a, t, D), up.clone().negate());
    for (const [p, q, r, v] of [[a - frame, a, y, t], [b, b + frame, y, t], [a - frame, b + frame, t, t + frame], [a - frame, b + frame, y - frame * .8, y]]) f.panel(p, q, r, v, .04);
  } else if (detail === 1) f.panel(a - frame, b + frame, y - frame, t + frame, .05);
  kit.material = back; f.panel(a, b, y, t, detail ? .09 - .02 * (2 - detail) : D);
  if (detail || back !== 'glass') return;
  kit.material = 'white';
  for (let k = 1; k < bars[0]; k++) f.panel(a + 2 * w * k / bars[0] - .03, a + 2 * w * k / bars[0] + .03, y, t, D + .02);
  for (let k = 1; k < bars[1]; k++) f.panel(a, b, y + (t - y) * k / bars[1] - .03, y + (t - y) * k / bars[1] + .03, D + .025);
}
/** A stretch of wall from `u0` to `u1` (metres from its left end), with openings at their own places. By hand, for `front` keeps 0.45 m of wall at each side of an opening and here the stone of two of them is 0.3 m apart. */
export function axesWall(f: Facade, half: number, [u0, u1]: readonly [number, number], y0: number, y1: number, list: Axes, skin: Skin, detail: Detail, deep = DEEP) {
  const wall = (a: number, b: number, c: number, d: number) => { f.kit.material = skin.wall; f.panel(a, b, c, d, 0); };
  if (detail) wall(u0 - half, u1 - half, y0, y1);
  let from = u0 - half;
  for (const [x, row] of list) {
    const a = x - half - row.w, b = x - half + row.w;
    if (!detail) { wall(from, a, y0, y1); wall(a, b, y0, row.y); wall(a, b, row.t, y1); from = b; }
    opening(f, x - half, row, skin, detail, deep);
  }
  if (!detail) wall(from, u1 - half, y0, y1);
}
/** The grey sashes of today: a light over the crossbar, below it the leaves in panes. A shop window of one leaf is one sheet of glass. */
function sashes(f: Facade, half: number, list: Axes, deep = DEEP) {
  const D = .005 - deep, T = .035; f.kit.material = 'lead';
  for (const [x, { y, t, w, bars }] of list) {
    const u = x - half, [across, rows] = bars!, shop = y < 0, head = shop ? 2.39 : t - (t - y) / rows, strip = (a: number, b: number, y0: number, y1: number, d = .03) => f.block(u + a, u + b, y0, y1, D, D + d);
    for (const s of [-1, 1]) strip(s < 0 ? -w : w - .06, s < 0 ? -w + .06 : w, y, t);
    strip(-w, w, t - .06, t); strip(-w, w, y, y + .07);
    if (shop && across === 1) continue;
    strip(-w, w, head - T, head + T, .04);
    for (let i = 1; i < across; i++) strip(-w + 2 * w * i / across - T, -w + 2 * w * i / across + T, y, t, .035);
    if (!shop) for (let j = 1; j < rows - 1; j++) strip(-w, w, y + (t - y) * j / rows - .018, y + (t - y) * j / rows + .018);
  }
}
/** An iron lattice before a window. */
function lattice(f: Facade, u: number, { y, t, w }: Row) {
  const lean = .55, a = u - w, b = u + w, r = .016, D = -.03; f.kit.material = 'iron';
  for (const s of [-1, 1]) for (let c = a - lean * (t - y) + .14; c < b; c += .28) {
    const low = Math.max(y, y + (a - c) / lean), high = Math.min(t, y + (b - c) / lean), x = (h: number) => s > 0 ? c + lean * (h - y) : a + b - c - lean * (h - y);
    if (high - low > .05) f.kit.quad(f.at(x(low) - r, low, D), f.at(x(low) + r, low, D), f.at(x(high) + r, high, D), f.at(x(high) - r, high, D), f.out);
  }
}
/** The right end over the passage, up to its gable; `line`: the edge of the roof along it. Hands back the openings with sashes. */
function gableEnd(f: Facade, half: number, foot: number, line: readonly (readonly [number, number])[], skin: Skin, detail: Detail): Axes {
  const { kit } = f, { low, high, attic } = endRows(), E = END.eave, wide = half * 2, at = (u: number) => u - half, upper: Axes = [...END.axes.map((u) => [u, high] as const)], small: Axes = END.attic.map((u) => [u, attic] as const);
  axesWall(f, half, [0, wide], foot, LONG.cut, END.axes.map((u) => [u, low] as const), skin, detail, FLAT); axesWall(f, half, [0, wide], LONG.cut, E, upper, skin, detail, FLAT);
  const roof = (u: number) => { const i = Math.max(1, line.findIndex(([x]) => x >= u - 1e-6)), [[a, y], [b, z]] = [line[i - 1], line[i]]; return y + (z - y) * (u - a) / (b - a); };
  // the parapet of the front turns the corner and goes back level till it meets the slope
  const meet = line[1][0] * (END.parapet - line[0][1]) / (line[1][1] - line[0][1]);
  const cuts = [...new Set([...line.map(([u]) => u), ...(detail ? [] : small.flatMap(([u, { w }]) => [u - w, u + w]))])].sort((a, b) => a - b);
  kit.material = skin.wall;
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]], up = (y: number) => kit.quad(f.at(at(a), y, 0), f.at(at(b), y, 0), f.at(at(b), roof(b), 0), f.at(at(a), roof(a), 0), f.out);
    if (!detail && small.some(([u, { w }]) => a >= u - w - 1e-6 && b <= u + w + 1e-6)) { f.panel(at(a), at(b), E, attic.y, 0); up(attic.t); } else up(E);
  }
  thick(f, -half, at(meet), line[0][1] - .1, END.parapet, -.28, 0);
  for (const [u, row] of small) opening(f, at(u), row, skin, detail, FLAT);
  // two mouldings go with the edge: level, up to the ridge, down to the back
  const edge = [[CORNICE.back, END.parapet], [meet, END.parapet], ...line.slice(1)], sky = f.at(0, 1, 0).sub(f.at(0, 0, 0));
  if (detail < 2) for (const [drop, h, out] of detail ? [[0, .16, .2]] : [[0, .13, .22], [.34, .1, .1]]) for (let i = 1; i < edge.length; i++) {
    const [[a, y], [b, z]] = [edge[i - 1], edge[i]], p = (u: number, v: number, d: number) => f.at(at(u), v - drop + .03, d); kit.material = skin.trim;
    kit.quad(p(a, y - h, out), p(b, z - h, out), p(b, z, out), p(a, y, out), f.out); kit.quad(p(a, y, 0), p(b, z, 0), p(b, z, out), p(a, y, out), sky); kit.quad(p(a, y - h, 0), p(b, z - h, 0), p(b, z - h, out), p(a, y - h, out), sky.clone().negate());
  }
  if (detail === 2) return [];
  kit.material = skin.trim; f.block(-half, half, foot, .24, 0, .05); f.block(at(.85), half, END.belt[0], END.belt[1], 0, .12);
  if (detail) return [];
  for (const u of END.axes) { kit.material = skin.trim; f.block(at(u) - .8, at(u) + .8, 3.06, 3.15, 0, .13); lattice(f, at(u), low); }
  // the rain pipe from its box
  kit.material = skin.wall; f.block(at(.56), at(.68), foot, 9, .02, .14); f.block(at(.46), at(.78), 9, 9.3, .02, .3);
  return [...upper, ...small];
}
/** The passage beside it: the paving, the wall of the garden at its end, the shed before that (longHousePassage.ts). */
function passage(kit: Parameters<Builder>[0], it: Parameters<Builder>[1], ground: Parameters<Builder>[2], detail: Detail) {
  const floor = it.floor ?? 23.4;
  const spot = (u: number, v: number): P => { const [x, z] = passageAt(u, v); return [x - it.at[0], z - it.at[1]]; }, at = (u: number, v: number, y: number) => { const [x, z] = spot(u, v); return v3(x, y - floor, z); };
  passagePaving(kit, at, (u, v) => ground(...spot(u, v)) + floor, detail);
  const { back, wide, top, thick: deep } = PASSAGE, up = v3(0, 1, 0), out = at(-1, 0, 0).sub(at(0, 0, 0)), side = at(0, 1, 0).sub(at(0, 0, 0)), foot = 21;
  kit.material = 'limeGrey';
  kit.quad(at(back, 0, foot), at(back, wide, foot), at(back, wide, top[1]), at(back, 0, top[0]), out); kit.quad(at(back, 0, top[0]), at(back, wide, top[1]), at(back + deep, wide, top[1]), at(back + deep, 0, top[0]), up);
  kit.quad(at(back + deep, 0, foot), at(back + deep, wide, foot), at(back + deep, wide, top[1]), at(back + deep, 0, top[0]), out.clone().negate());
  for (const [v, y, n] of [[0, top[0], side.clone().negate()], [wide, top[1], side]] as const) kit.quad(at(back, v, foot), at(back + deep, v, foot), at(back + deep, v, y), at(back, v, y), n);
  if (detail === 2) return;
  const { u, v: [a, b], eave, ridge } = SHED, w = faceOf(kit, spot(u, a), spot(u, b)), y = (h: number) => h - floor;
  axesWall(w.f, w.half, [0, b - a], y(foot), y(eave), [[1.22, { y: y(23.75), t: y(24.55), w: .45, frame: .06, bars: [2, 1], deep: true }], [2.98, { y: y(PASSAGE.level), t: y(24.55), w: .47, frame: .06, back: 'timberDark', deep: true }]], { wall: 'limeSand', trim: 'limeSand', roof: 'tile' }, detail);
  kit.material = 'limeSand'; kit.quad(at(u, a, foot), at(back, a, foot), at(back, a, ridge), at(u, a, eave), side.clone().negate());
  kit.material = 'tile'; const e = u - .3, low = eave - .05;
  kit.quad(at(e, a - .12, low), at(e, b, low), at(back, b, ridge), at(back, a - .12, ridge), up); kit.quad(at(e, a - .12, low - .09), at(e, b, low - .09), at(e, b, low), at(e, a - .12, low), out);
  kit.quad(at(e, a - .12, low - .09), at(back, a - .12, ridge - .09), at(back, a - .12, ridge), at(e, a - .12, low), side.clone().negate()); kit.quad(at(e, a - .12, low - .09), at(e, b, low - .09), at(back, b, ridge - .09), at(back, a - .12, ridge - .09), up.clone().negate());
}

/** What sets one year apart from the other: the walls of the three parts, the stone, the width of the frames, the ground floor, the dormers. */
type Dress = { walls: readonly [string, string, string]; trim: string; frame: number; down: Axes; dormers: boolean; /** the right end, where it has paints of its own */ end?: { wall: string; trim: string }; /** the sashes are grey and not the plain white bars */ grey?: boolean };
/** The house of both years; `down` in the order of the three parts. Hands back its front. */
export function longHouse(kit: Parameters<Builder>[0], it: Parameters<Builder>[1], ground: Parameters<Builder>[2], detail: Detail, { walls, trim, frame, down, dormers, end = { wall: walls[2], trim }, grey }: Dress) {
  const ring = it.outline!.map(([x, z]): P => [x - it.at[0], z - it.at[1]]), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, E = END.eave;
  const skin = (wall: string): Skin => ({ wall, trim, roof: 'tile' }), { f, half } = faceOf(kit, ring[0], ring[1]), wide = half * 2, at = (u: number) => u - half;
  const up = upperAxes(frame), ends = [0, PILASTERS[1], PILASTERS[2], wide], dress = (list: Axes): Axes => grey && detail === 0 ? list.map(([u, row]) => [u, { ...row, bars: [1, 1] }]) : list;
  for (const k of [0, 1, 2]) for (const [list, y0, y1] of [[down, foot, LONG.cut], [up, LONG.cut, LONG.top]] as const)
    axesWall(f, half, [ends[k], ends[k + 1]], y0, y1, dress(list.filter(([u]) => u > ends[k] && u < ends[k + 1])), skin(walls[k]), detail);
  // the back and the end against the tourist office, of which only the far pair of openings is free
  for (const i of [2, 3]) {
    const w = faceOf(kit, ring[i], ring[(i + 1) % 4]), n = Math.max(1, Math.round(w.half / 2)), only = i === 3 && n === 2 ? (k: number) => k === 0 : undefined;
    front(w.f, -w.half, w.half, foot, E, [{ ...up[0][1], y: 1.2, t: 3, only }, { ...up[0][1], t: 8.2, only }], skin(walls[i === 3 ? 0 : 2]), detail, { n, land: ground, cellar: false });
    if (detail < 2) { kit.material = trim; w.f.block(-w.half, w.half, foot, .24, 0, .05); ledge(w.f, -w.half, w.half, E - .3, E, .3, detail); }
  }
  const last = faceOf(kit, ring[1], ring[2]);
  yellowRoof(kit, ring, E, detail, { wall: walls[0], dormers, front: false, right: (line) => {
    const list = gableEnd(last.f, last.half, foot, line, { ...skin(end.wall), trim: end.trim }, detail);
    if (grey) sashes(last.f, last.half, list, FLAT);
  } });
  passage(kit, it, ground, detail);
  // the coping stands over the foot of the roof: its back is seen from above. So far out it hides the dormers from the pavement
  kit.material = trim; thick(f, -half, half + CORNICE.side, LONG.top - .27, LONG.top, -.3, CORNICE.out);
  last.f.block(-last.half, CORNICE.back - last.half, LONG.top - .27, LONG.top, 0, CORNICE.side);
  kit.quad(f.at(half, LONG.band, -.3), f.at(-half, LONG.band, -.3), f.at(-half, LONG.top - .25, -.3), f.at(half, LONG.top - .25, -.3), f.out.clone().negate());
  if (detail === 2) { f.panel(-half, half, LONG.band, LONG.top - .25, .1); for (const u of PILASTERS) f.panel(Math.max(-half, at(u - .55)), Math.min(half, at(u + .55)), foot, LONG.band, .1); return { f, half, up }; }
  f.block(-half, half, LONG.band, LONG.top - .25, 0, .07); f.block(-half, half, LONG.band - .07, LONG.band + .05, 0, .12);
  if (detail === 0) { f.block(-half, half + .2, LONG.top - .46, LONG.top - .27, 0, .44); last.f.block(-last.half, CORNICE.back - .12 - last.half, LONG.top - .46, LONG.top - .27, 0, .2); }
  for (const u of PILASTERS) f.block(Math.max(-half, at(u - .55)), Math.min(half, at(u + .55)), foot, LONG.band, 0, .07);
  for (const [u, w] of BALCONIES) { balcony(f, at(u), w, LONG.slab, trim, .62); kit.material = trim; f.block(at(u - w + .12), at(u + w - .12), LONG.slab - .36, LONG.slab - .16, 0, .5); }
  return { f, half, up };
}

export const longHouse2026: Builder = (kit, it, ground, detail) => {
  const FRAME = .25, low: Row = { y: .46, t: 2.84, w: .58, frame: FRAME, bars: [2, 4], deep: true };
  // (the pavement falls half a metre along the front: what opens on it goes down with it)
  const door = (y: number, leaves: number): Row => ({ y, t: 2.84, w: 1.24, frame: FRAME, bars: [leaves, 1], deep: true });
  const down: Axes = [[2.8, low], [6.32, door(-.1, 2)], [9.86, low], [13.58, low], [16.22, door(-.4, 2)], [18.84, low], [22.55, low], [26.04, door(-.55, 1)], [29.6, low]];
  const { f, half, up } = longHouse(kit, it, ground, detail, { walls: ['limeFaint', 'white', 'white'], trim: 'limeTan', frame: FRAME, down, dormers: true, grey: true, end: { wall: 'slabHoney', trim: 'render' } }), at = (u: number) => u - half;
  if (detail === 2) return;
  // the base stops at the three wide openings
  const foot = Math.min(...it.outline!.map(([x, z]) => ground(x - it.at[0], z - it.at[1]))) - 1;
  let from = 0; kit.material = 'limeTan';
  for (const u of [6.32, 16.22, 26.04, Infinity]) { const to = Math.min(half * 2, u - 1.24 - FRAME); f.block(at(from), at(to), foot, .24, 0, .055); from = u + 1.24 + FRAME; }
  if (detail === 1) return;
  // two stone brackets over the middle door, the rain pipes beside the inner pilasters
  for (const u of [13.62, 18.9]) { f.block(at(u - .17), at(u + .17), 4.25, 4.73, 0, .34); f.block(at(u - .13), at(u + .13), 3.97, 4.25, 0, .2); }
  kit.material = 'limeGrey'; for (const u of [11.2, 21.05]) f.block(at(u - .05), at(u + .05), .1, LONG.band - .07, .02, .13);
  sashes(f, half, [...down, ...up]);
};
