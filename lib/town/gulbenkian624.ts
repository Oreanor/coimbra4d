import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { roll, w } from './flores483.ts';
import { dormer, poly, rails } from './bandeira540.ts';
import { door, fenced, long, made, wall, type Run } from './melo616.ts';
import { NORTH, NORTH_YARD, SOUTH, SOUTH_YARD, YARD } from './gulbenkianYard.ts';
import { bush, clear, shopAt } from './guarda571.ts';
import { rise, turned } from './surveyKit.ts';

// Avenida Calouste Gulbenkian, 2026 (ticket 624): the nine-storey row on the south side with the low buildings behind it, the four towers over one base on the north side, the corner house of Rua Padre Manuel da Nóbrega.
// Panoramas of June 2026 and March 2022, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/avenida-calouste-gulbenkian/houses-624.md
// Along a wall in metres from its left end; heights are over the sea.

const SHOP = 2141022045, SAND = 1598187788, DARK = 1017331497, BROWN = 396461439, BLUE = 1194768969, RIBBON_W = 906726575, RIBBON_E = 1011314266, LILAC = 484760035, BASE = 1803978225, WEST = 1932426290, HALL = 1206542067, CORNER = 972716354, CANOPY = 1226633370;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [SHOP]: [728.1, -582.4, 5], [SAND]: [752.7, -581.6, 6], [DARK]: [768.6, -573.9, 4], [BROWN]: [806.4, -575.3, 6], [BLUE]: [856.2, -574.4, 4], [RIBBON_W]: [870.3, -570.7, 6], [RIBBON_E]: [870.3, -552.9, 4], [LILAC]: [886.3, -570.7, 6],
  [BASE]: [835.6, -642.8, 4], [WEST]: [809.2, -616.3, 4], [HALL]: [736.1, -607.5, 20], [CORNER]: [721.2, -652.8, 11], [CANOPY]: [799.6, -643.2, 5],
};
/** Low buildings: first corner, corners, floor, top, and what lies on them. */
const SHEDS: Record<number, readonly [number, number, number, number, number, NonNullable<CompoundRoof['finish']>?]> = {
  1587784647: [750.3, -546.6, 4, 111.4, 117.3], 1936535609: [781.8, -546.1, 4, 111.4, 115.9, 'tile'], 1263658051: [853.9, -544.3, 4, 111.9, 115.7], 1397412114: [870.3, -544.3, 4, 111.9, 115.7, 'red'], 1620951151: [885.8, -543.8, 4, 112, 116.6, 'red'],
  1491000914: [817.8, -553.4, 4, 111.6, 114.8], 1777493967: [850.2, -550.7, 6, 111.9, 114.1], 743605818: [773.6, -563, 4, 111.2, 115.4], 858381287: [735.8, -635.9, 5, 111.2, 113.7], 1381063691: [732.1, -636.4, 5, 111.3, 113.8],
};
/** The map draws the eaves of the row or stands a metre or two off it: the laser has the edge of the roof, and the wall is a metre inside. The low base runs on under the western tower, which alone was on the map. */
const PLACED: Record<number, P[]> = {
  [SAND]: [[752.7, -581.2], [734, -581.5], [733.6, -560.4], [750.8, -560.1], [750.8, -575.8], [752.7, -575.8]],
  [DARK]: [[769.2, -575.6], [750.8, -575.8], [750.8, -555.3], [768.7, -555]],
  [BROWN]: [[805, -572.1], [782.3, -572.1], [781.8, -556], [805, -555.7]],
  [BLUE]: [[856.2, -574.6], [805, -575.1], [805, -558], [856.2, -557.6]],
  [RIBBON_W]: [[870.3, -570.9], [856.2, -570.9], [856.2, -554.3], [870.3, -554.2]],
  [RIBBON_E]: [[886.1, -570.9], [870.3, -570.9], [870.3, -554.2], [886.1, -554.1]],
  [LILAC]: [[902, -573.7], [886.1, -573.9], [886.1, -556.6], [901.8, -556.4]],
  [WEST]: [[799.3, -613.4], [835.6, -612.7], [835.6, -642.8], [799.6, -643.2]],
  [BASE]: [[835.6, -612.7], [937.8, -610.9], [938.7, -641], [835.6, -642.8]],
  1587784647: [[750.3, -546.6], [768.1, -546.1], [768.7, -555], [750.8, -555.3]], 1936535609: [[781.8, -546.1], [806, -545.7], [805, -555.7], [781.8, -556]], 1263658051: [[853.9, -544.3], [870.3, -544.3], [870.3, -554.2], [856.2, -554.3]],
  1397412114: [[870.3, -544.3], [885.8, -543.8], [886.1, -554.1], [870.3, -554.2]], 1620951151: [[886.1, -543.8], [901.8, -543.8], [901.8, -556.4], [886.1, -556.6]], 1491000914: [[817.8, -553.4], [848.9, -552.9], [848.9, -557.7], [817.8, -557.9]],
};
/** Towers on the base: west and east wall, south and north wall. */
const TOWERS: Record<number, readonly (readonly [number, number, number, number, 'white' | 'red'])[]> = { [WEST]: [[809.1, 823.2, -616.3, -641.6, 'white']], [BASE]: [[843.9, 859.3, -615.7, -641.9, 'white'], [878.8, 894.2, -615, -641.3, 'red'], [913.8, 929.2, -614, -641.2, 'red']] };
/** Heads of the stairs on the roofs, in the order of the towers. */
const HEADS: Record<number, readonly (readonly [number, number, number, number, number])[]> = { [WEST]: [[813, 820.4, -634.8, -626, 144.75]], [BASE]: [[849, 854, -634.6, -625, 144.9], [884.2, 889.2, -632.6, -624.2, 145], [917.6, 924.6, -634, -629, 145.1]] };

const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
/** The cut of a plot moves by some decimetres when a road beside it changes. */
const near = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && Math.hypot(r[0][0] - x, r[0][1] - z) < 1;
const known = (h: House) => { const p = PLOTS[h.seed] ?? SHEDS[h.seed]; return !!p && near(h.outline, p[0], p[1], p[2]); };
const done = (h: House) => { const b = PLACED[h.seed]; return b ? starts(h.outline, b[0][0], b[0][1], b.length) : known(h); };
export const gulbenkian624Seeds = [...Object.keys(PLOTS), ...Object.keys(SHEDS)].map(Number);

/** Storeys of the row: shops, then eight floors. The walls end under a concrete eave. */
const FIRST = 114.45, RISE = 3.05, EAVE = 140.35, FLOORS = Array.from({ length: 8 }, (_, i) => FIRST + RISE * i), ROW = [...FLOORS, EAVE];
/** Storeys of the towers. */
const LOW = 121.2, STEP = 2.93, TOP = 142.1;

export function gulbenkianPlot(h: House): House {
  if (!known(h) || h.front) return h;
  const r = PLACED[h.seed] ?? h.outline!, o = r[0], flat = (y: number): RoofPlane => [0, 0, y];
  /** Climbs from a line towards a point; `step` is as steep as a wall. */
  const from = (a: P, b: P, inside: P, y: number, by: number) => rise(o, [a, b], inside, y, by), step = (a: P, b: P, inside: P, y: number) => from(a, b, inside, y, 40);
  const roof = (eaves: number, ridge: number, sets: RoofPlane[][], more: Partial<CompoundRoof> = {}): House['lidar'] => { let n = 0; return { eaves, ridge, compound: { slopes: sets.flat(), groups: sets.map(s => s.map(() => n++)), ...more } }; };
  const box = (x0: number, x1: number, z0: number, z1: number): P[] => turned([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  const stack = (x: number, z: number, top = 145, a = .35, b = .35) => ({ ring: box(x - a, x + a, z - b, z + b), plane: flat(top), chimney: true });
  const shed = SHEDS[h.seed];
  if (shed) {
    const up = (v: number) => Math.round((v + h.floor - shed[3]) * 100) / 100, land = h.land?.map(v => Array.isArray(v) ? v.map(up) : up(v)) as House['land'], top = shed[4], c: P = [r[0][0] + 5, r[0][1] - 5];
    // Behind the row the roofs rise a little with the hill; the western one most.
    const by = h.seed === 1587784647 ? .28 : h.seed === 1263658051 || h.seed === 1397412114 ? .1 : 0, back = r[0][1], set = by ? [from([r[0][0], back], [r[0][0] + 10, back], c, top, -by)] : [flat(top)];
    return { ...h, outline: r, floor: shed[3], floors: 1, eaves: undefined, ...(land && { land }), lidar: roof(by ? top - by * 8 : top, top, [set], { finish: shed[5] ?? 'gravel' }) };
  }
  const own = { ...h, outline: r, eaves: undefined, beside: undefined, podium: undefined, towers: undefined, ...(PLACED[h.seed] ? { land: undefined, joined: undefined } : {}) }, street = (x: number, z: number, wide: number, deep: number) => ({ at: [x, z] as P, turn: 0, w: wide, d: deep });
  /** Both slopes of a house of the row, from its street wall and its yard wall. */
  const pair = (north: number, south: number, by = .4): RoofPlane[] => { const c: P = [800, (north + south) / 2]; return [from([800, north], [810, north], c, EAVE, by), from([800, south], [810, south], c, EAVE, by)]; };
  const end = (x: number, to: number, by = .4) => from([x, -580], [x, -550], [x + to, -565], EAVE, by);
  const row = (sets: RoofPlane[][], caps: NonNullable<CompoundRoof['caps']>, more: Partial<House> = {}) => ({ ...own, floor: 111, floors: 9, lidar: roof(EAVE, 144.2, sets, { finish: 'tile', caps }), ...more }) as House;
  const sand = pair(-581.35, -560.25, .375), dark = pair(-575.7, -555.15, .375), brown = pair(-572.1, -555.85), blue = pair(-574.85, -557.8), ribbon = pair(-570.9, -554.25, .37), lilac = pair(-573.8, -556.5, .37);
  switch (h.seed) {
    case SHOP: return { ...own, floor: 111.3, floors: 1, lidar: roof(116.3, 122.65, [[flat(116.3)], [flat(122.65), step([717, -566.6], [729, -566.6], [723, -560], 116.3)]], { finish: 'gravel' }) };
    case SAND: return row([[...sand, end(733.8, 5, .36), end(752.7, -5, .36)], [...dark, sand[0], sand[1]]], [stack(741, -567.9, 145.1, .7, .7), stack(748.9, -565.2), stack(750.2, -571.2, 144.6)]);
    case DARK: return row([[...dark, end(769, -5, .36)], [...sand, dark[0], end(752.7, -5, .36)]], [stack(755.5, -570.2, 144.4), stack(760.6, -565.8, 145.1, .6, .6), stack(763.2, -562.2, 144.5), stack(767.4, -567.4, 142.9, .3, .5), stack(759.7, -556.3, 142.3), stack(751.4, -564, 145)]);
    case BROWN: return row([[...brown, end(782, 5)]], [stack(783.1, -566.3, 142.5), stack(783.3, -563.4, 142.5), stack(794.2, -570, 142.6), stack(802.4, -563.5, 144.4)], { ...street(793.65, -572.1, 22.7, 16.3) });
    case BLUE: return row([[...blue, end(805, 5), end(856.2, -5)], [...brown, blue[1], end(815, -5)], [...ribbon, blue[1], end(845, 5)]], [stack(812.7, -571.9, 142.8), stack(821.2, -571, 143.1), stack(821.7, -565.3, 145, .4, .8), stack(833.4, -565.5, 145, .4, .8), stack(841.2, -564.7, 144.8), stack(853.9, -563.6, 144.6)]);
    case RIBBON_W: return row([ribbon], [stack(863.2, -568.3, 142.7), stack(864.8, -567.2, 143), stack(861.8, -567, 143), stack(867.3, -563, 144.8), stack(858.5, -562.8, 144.8), stack(869.2, -566.7, 143.2)]);
    case RIBBON_E: return row([[...ribbon, end(886.1, -5)], [...lilac, ribbon[0]]], [stack(871, -565.8, 143.5), stack(879, -565.3, 143.6), stack(885.5, -566.3, 143.2)], street(878.2, -570.9, 15.8, 16.8));
    case LILAC: return row([[...lilac, end(886.1, 5)], [...ribbon, lilac[1]]], [stack(893.6, -563, 144.8), stack(900.8, -562.6, 144.7), stack(898.7, -561, 144.2), stack(901.6, -566.9, 144.1)], street(894.05, -573.8, 15.9, 17.3));
    // One base under four towers: two storeys over the avenue, a lower roof behind them.
    case WEST: case BASE: {
      const line: [P, P] = h.seed === WEST ? [[799, -622.9], [836, -622.9]] : [[835, -622.9], [938, -621.2]], tall = TOWERS[h.seed], towers = tall.map(([x0, x1, z0, z1, finish]) => ({ ring: box(x0, x1, z0, z1), plane: flat(TOP), finish })), heads = HEADS[h.seed].map(([x0, x1, z0, z1, y]) => ({ ring: box(x0, x1, z0, z1), plane: flat(y), finish: 'gravel' as const }));
      const middle = (h.seed === WEST ? 799.3 + 835.6 : 835.6 + 937.8) / 2; return { ...own, ...street(middle, -611.9, h.seed === WEST ? 36.3 : 102.2, 30.1), turn: 180, floor: 111.5, floors: 2, lidar: roof(120.5, 145, [[flat(120.5), step(line[0], line[1], [870, -612], 116.7)], [flat(116.7)]], { finish: 'gravel', caps: [...towers, ...heads] }) };
    }
    // A hall under two shallow slopes, flat roofs before it, a low strip at the far end.
    case HALL: return { ...own, floors: 2, lidar: roof(116.9, 118.9, [[flat(116.9), step([740, -656.6], [770, -656.6], [750, -630], 113.8)], [from([749.5, -650], [749.5, -630], [757, -640], 117.35, .19), from([765, -650], [765, -630], [757, -640], 117.3, .21), step([740, -656.6], [770, -656.6], [750, -630], 113.8), step([740, -626.5], [770, -626.5], [750, -640], 116.9), step([746.3, -650], [746.3, -630], [757, -640], 116.9)], [flat(113.8)]], { finish: 'limeSmoke' }) };
    case CORNER: {
      const c: P = [721, -638], e = (i: number, y: number, by: number) => from(r[i], r[(i + 1) % r.length], c, y, by);
      const up = (v: number) => Math.round((v + h.floor - YARD) * 100) / 100, land = h.land?.map(v => Array.isArray(v) ? v.map(up) : up(v)) as House['land'];
      return { ...own, floor: YARD, floors: 5, ...(land && { land }), lidar: roof(126, 128.1, [[e(0, 125.9, .29), e(1, 125.8, .4), e(2, 125.9, .3), from([728.9, -627.7], [729.8, -646.4], c, 126.15, .236), e(10, 126.3, .266)]], { finish: 'slate', caps: [stack(718.4, -638, 129.9), stack(722.8, -636, 129.9, .7, .4)] }) };
    }
    case CANOPY: return { ...own, floors: 1, lidar: roof(110.1, 110.1, [[flat(110.1)]], { finish: 'white' }) };
  }
  return h;
}

type Wall = ReturnType<typeof wallOf>;
/** A pattern that does not repeat from floor to floor: which shutters are down. */
const odd = (i: number, u: number) => (i * 5 + Math.round(u * 3)) % 7;
const two = { frame: 'white', grid: [2, 1] as const };
const glazed = (u: number, half: number, y0: number, y1: number, i: number): Hole => { const n = odd(i, u); return n < 3 ? roll(u, half, y0, y1, [.35, .6, 1][n], { ...two, rollerFinish: 'limeCream' }) : w(u, half, y0, y1, two); };
const sash = (a: number, b: number, y: number, i: number) => glazed((a + b) / 2, (b - a) / 2, y + .95, y + 2.3, i);
const leaf = (a: number, b: number, y: number, i: number) => glazed((a + b) / 2, (b - a) / 2, y + .06, y + 2.3, i);
const floors = (draw: (y: number, i: number) => Hole[]) => FLOORS.flatMap(draw);
const wide = (a: number, b: number, y: number, panes = 5): Hole => w((a + b) / 2, (b - a) / 2, y + .98, y + 2.55, { frame: 'white', grid: [panes, 2] });
const open = (a: number, b: number, y: number): Hole => ({ u: (a + b) / 2, half: (b - a) / 2, y0: y + .06, y1: y + 2.55, pane: 'loggia', own: true, colour: 'white' });
/** Flat colour on a wall, left clear where windows come. */
const paint = (kit: MeshKit, q: Wall, colour: string, a: number, b: number, y0: number, y1: number, by = .03) => { if (b - a > .02 && y1 - y0 > .02) { kit.material = colour; q.block(a, b, y0, y1, 0, by); } };
/** A band at the level of a floor, broken where doors stand. */
const belt = (kit: MeshKit, q: Wall, colour: string, l: number, y0: number, y1: number, doors: readonly (readonly [number, number])[], by = .05) => { let u = 0; for (const [a, b] of [...doors].sort((p, q) => p[0] - q[0])) { paint(kit, q, colour, u, a, y0, y1, by); paint(kit, q, colour, a, b, y0, Math.min(y1, y0 + .2), by); u = b; } paint(kit, q, colour, u, l, y0, y1, by); };
/** Concrete eave round the exposed walls, a metre and more out, thinner at its edge. */
const eave = (kit: MeshKit, q: Wall, a: number, b: number, out = 1.1, colour = 'limeSmoke') => { kit.material = colour; q.slab(a, b, 138.95, 139.95, -.05, .12); q.slab(a, b, 139.15, 139.95, .1, out); };
/** Box balcony of concrete: a panel in front, bars or plaster at its ends. */
type Box = { front: string; side?: string; bars?: string; rail?: string; out?: number };
const box = (kit: MeshKit, q: Wall, a: number, b: number, y: number, detail: number, { front, side, bars = 'oxblood', rail, out = 1.2 }: Box) => {
  kit.material = front; q.slab(a, b, y - .2, y + .02, 0, out); q.slab(a, b, y - .32, y + .82, out - .09, out);
  if (detail < 1) for (const [u0, u1, y0, y1] of [[a + .14, b - .14, y + .62, y + .68], [a + .14, b - .14, y - .16, y - .1], [a + .14, a + .2, y - .1, y + .62], [b - .2, b - .14, y - .1, y + .62]]) q.slab(u0, u1, y0, y1, out, out + .035);
  for (const u of [a + .04, b - .04]) {
    if (side) { kit.material = side; q.slab(u - .04, u + .04, y, y + .82, .02, out - .05); } else { kit.material = bars; q.slab(u - .03, u + .03, y + .7, y + .78, .02, out - .05); if (detail < 2) for (let k = 0; k < 6; k++) q.slab(u - .03, u + .03, y, y + .7, .08 + k * .17, .15 + k * .17); else q.slab(u - .02, u + .02, y + .1, y + .7, .1, out - .1); }
  }
  if (rail && detail < 2) { kit.material = rail; q.slab(a + .05, b - .05, y + .98, y + 1.03, out - .07, out - .03); for (const u of [a + .1, (a + b) / 2, b - .1]) q.slab(u - .02, u + .02, y + .8, y + 1, out - .07, out - .03); }
};
/** Glass over the parapet of a balcony that somebody closed. */
const closed = (kit: MeshKit, q: Wall, a: number, b: number, y0: number, y1: number, out: number, detail: number) => {
  kit.material = 'glass'; q.slab(a + .03, b - .03, y0, y1, out - .07, out - .04); for (const u of [a + .05, b - .05]) q.slab(u - .02, u + .02, y0, y1, .02, out - .06);
  kit.material = 'white'; q.slab(a, b, y1 - .07, y1, out - .1, out); if (detail < 2) { const n = Math.max(2, Math.round((b - a) / .9)); for (let k = 0; k <= n; k++) { const u = a + .03 + (b - a - .06) * k / n; q.slab(u - .025, u + .025, y0, y1, out - .08, out - .02); } }
};
/** Glass and frame laid on a wall that has no opening of its own. */
const lite = (kit: MeshKit, q: Wall, a: number, b: number, y0: number, y1: number, detail: number, { parts = 2, frame = 'white', drop = 0, at = .04 }: { parts?: number; frame?: string; drop?: number; at?: number } = {}) => {
  kit.material = frame; q.block(a - .05, b + .05, y0 - .05, y1 + .05, at, at + .03); kit.material = 'glass'; q.block(a + .03, b - .03, y0 + .03, y1 - .03, at, at + .045);
  if (detail < 2) { kit.material = frame; for (let k = 1; k < parts; k++) { const u = a + (b - a) * k / parts; q.block(u - .025, u + .025, y0, y1, at, at + .07); } }
  if (drop) { kit.material = 'limeCream'; q.block(a + .03, b - .03, y1 - (y1 - y0) * drop, y1, at, at + .06); }
};
/** Shops of the row: glass between dark piers under a blank board. */
const shops = (spans: readonly (readonly [number, number])[], colour: string, recess = .5) => spans.map(([a, b]) => shopAt((a + b) / 2, (b - a) / 2, 111.1, 113.55, recess, colour));
/** Shop floor: colour over its piers and a board without a name. */
const ground = (kit: MeshKit, q: Wall, l: number, holes: readonly Hole[], pier: string, board: string) => {
  let u = 0; for (const o of holes) { paint(kit, q, pier, u, o.u - o.half, 110.5, 113.55, .05); u = o.u + o.half; } paint(kit, q, pier, u, l, 110.5, 113.55, .05); paint(kit, q, board, 0, l, 113.55, FIRST - .1, .08); for (const o of holes) if (o.pane === 'shop') clear(kit, q, o, 111.1);
};

/** Flats of beige panels between bands of raw concrete, box balconies at every other bay. */
const panels = (dark: boolean) => (h: House): Front => {
  const r = h.outline!, L = long(r), tone = dark ? 'plasterDark' : 'limeDark', front: Box = dark ? { front: 'graniteDark' } : { front: 'limeDark' };
  const stands: [number, number][] = dark ? [[.6, 4.4], [6.8, 10.3], [13, 16.1]] : [[1.1, 3.9], [7.8, 10.7], [14.2, 17.2]], views: [number, number][] = dark ? [[4.8, 6.1], [11, 12.3]] : [[5.3, 6.7], [11.8, 13.3]];
  const doors = stands.map(([a, b]) => [a + (b - a) * .28, a + (b - a) * .75] as const), glass = shops(dark ? [[.7, 3.5], [3.9, 6.5], [10, 12.7], [13.1, 16]] : [[.8, 4], [4.3, 7.7], [11.8, 14.9], [15.2, 18]], 'timberDark');
  const entry = dark ? door(8.3, 1, 111.1, 113.4, 'graniteDark', { own: true }) : door(9.7, 1.25, 111.1, 113.5, 'timberDark', { own: true }), low = [...glass.slice(0, 2), entry, ...glass.slice(2)];
  // To the yard: loggias behind bright parapets, most of them glazed since, a narrow window between
  const S = long(r, 2), yard: [number, number][] = dark ? [[.8, 7.1], [9.8, 16.8]] : [[.9, 7.4], [10.6, 15.8]], slot: [number, number] = dark ? [7.9, 9] : [8.5, 9.6], shut = (i: number, k: number) => dark ? k === 0 ? i !== 3 && i !== 4 : i < 7 : (i + k) % 4 !== 0;
  const east = long(r, 3), west = long(r, 1), flank = dark ? east : west, n = (u: number) => dark ? flank - u : u;
  return made({ length: L, floor: h.floor, tops: ROW, holes: [...low, ...floors((y, i) => [...doors.map(([a, b]) => leaf(a, b, y, i)), ...views.map(([a, b]) => sash(a, b, y, i))])],
    more: { [dark ? 3 : 1]: floors((y, i) => { const [a, b] = [n(8.2), n(7.3)].sort((p, q) => p - q); return [sash(a, b, y, i)]; }), 2: floors((y, i) => [...yard.map(([a, b], k) => shut(i, k) ? wide(a, b, y, 6) : open(a, b, y)), sash(slot[0], slot[1], y + (i ? 0 : .5), i)]), [dark ? 1 : 3]: [], 4: [], 5: [] },
    look: { wall: 'limeTan', band: 'limeSmoke', wide: .02, frame: 'white', /* the eave is drawn */ },
    draw: ({ kit, f, side, detail }) => {
      ground(kit, f, L, low, dark ? 'graniteDark' : 'timberDark', dark ? 'graniteDark' : 'limeAsh');
      const walls: [Wall, number, number][] = [[f, 0, dark ? 16.5 : L], [side(2), 0, S], [side(dark ? 3 : 1), 0, flank]]; if (!dark) walls.push([side(5), 0, long(r, 5)]);
      for (const [q, , b] of walls) for (const y of [...FLOORS, 138.75]) belt(kit, q, tone, b, y - .18, y + .22, q === f && y < 138 ? doors : []);
      for (const [i, y] of FLOORS.entries()) {
        for (const [a, b] of stands) box(kit, f, a, b, y, detail, front);
        for (const [a, b] of views) paint(kit, f, tone, a - .05, b + .05, y + .22, y + .92);
        for (const [a, b] of yard) { kit.material = dark ? 'limeCrimson' : 'limeRose'; side(2).block(a - .05, b + .05, y - .1, y + .96, 0, .1); } void i;
      }
      // Posts at the corners, the glazed stack of balconies on the free flank
      kit.material = dark ? 'graniteDark' : 'limeSmoke'; for (const [a, b] of dark ? [[0, .5]] : [[0, .45], [L - .45, L]]) f.block(a, b, 110.5, 139, 0, .22);
      const q = side(dark ? 3 : 1), [a, b] = [n(11.5), n(16.5)].sort((p, s) => p - s); for (const [i, y] of FLOORS.entries()) { box(kit, q, a, b, y, Math.max(1, detail), { front: tone, side: tone, out: 1 }); if (odd(i, 3) < 5) closed(kit, q, a, b, y + .82, y + 2.7, 1, detail); }
      eave(kit, f, -1.1, dark ? 16.5 : L + 1.1, 1.1, dark ? 'graniteDark' : 'limeSmoke'); eave(kit, side(2), dark ? -1 : -1.1, dark ? S + 1.1 : S); eave(kit, q, 0, flank); if (!dark) eave(kit, side(5), 0, long(r, 5));
      // A low wall with shrubs parts the terrace of both houses from the pavement
      const edge = wallOf(kit, dark ? [[768.6, -584.4], [751, -584.9], [760, -575]] : [[750.6, -584.9], [735, -585.3], [742, -575]], 0), gap = edge.l * (dark ? .8 : .5);
      for (const [a, b] of [[0, gap - .9], [gap + .9, edge.l]]) { kit.material = 'graniteDark'; edge.slab(a, b, 110.3, 111.75, -.3, 0); const n = Math.max(1, Math.round((b - a) / 1.9)); for (let k = 0; k < n; k++) bush(kit, edge.point(a + (b - a) * (k + .5) / n, -.85)[0], edge.point(a + (b - a) * (k + .5) / n, -.85)[1], 111.1, .6, 1.05 + .25 * (k % 3), detail > 1 ? 5 : 7); }
      // Flat-topped dormers over the yard
      const back = side(2), wall = dark ? 'limeCrimson' : 'limeBlush'; for (const u of dark ? [7, 9.8] : [9.5, 12.5]) dormer(kit, back, u, 1.3, 140.2, 142.1, -.5, detail, { wall, peak: 0, tile: 'limeGrey', deep: 2.8 });
      if (dark) { kit.material = 'limeGrey'; back.slab(1, 3.2, 141.15, 141.27, -2.9, -1.6); kit.material = 'glass'; back.slab(1.1, 3.1, 141.27, 141.3, -2.8, -1.7); }
    } });
};

/** White strips of windows and brown glazed tiles between concrete posts, two stacks of iron balconies. */
function brown(h: House): Front {
  const r = h.outline!, L = long(r), S = long(r, 2), W = long(r, 1), tile = 'brickGlazed';
  const strips: [number, number][] = [[.05, 1.4], [2.9, 4.5], [9.4, 11.8], [17.1, 17.9], [19.5, 22]], iron: [number, number][] = [[4.6, 6.6], [14.4, 16.9]], glass = shops([[.7, 4.4], [5, 8.6], [14.6, 18], [18.5, 22]], 'limeDark', 1.4), entry = door(11.6, 1.4, 111.1, 113.4, 'limeDark', { own: true }), low = [...glass.slice(0, 2), entry, ...glass.slice(2)];
  const yard: [number, number][] = [[2, 4.5], [10.6, 13], [14.3, 16.7], [21, 23]], lights: [number, number][] = [[5.8, 6.7], [7.7, 8.6], [17.4, 18.2], [19.2, 20]];
  return made({ length: L, floor: h.floor, tops: ROW,
    holes: [...low, ...floors((y, i) => [sash(.35, 1.2, y, i), sash(3.2, 4.2, y, i), leaf(4.9, 6.3, y, i), sash(9.6, 10.4, y, i), sash(10.8, 11.6, y, i + 2), leaf(14.9, 16.4, y, i), sash(19.9, 21.6, y, i)])],
    more: { 1: floors((y, i) => [5.9, 8, 10.1].map(u => sash(u - .28, u + .28, y, i + Math.round(u)))), 2: floors((y, i) => [...yard.map(([a, b]) => i ? leaf(a + .5, b - .5, y, i) : sash(a + .5, b - .5, y + .6, i)), ...lights.map(([a, b]) => sash(a, b, y + (i ? 0 : .6), i + Math.round(a)))]), 3: [] },
    look: { wall: tile, band: tile, wide: .02, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const back = side(2), flank = side(1); ground(kit, f, L, low, 'limeDark', 'limeDark');
      // (white panels round the windows, storey by storey)
      const white = (q: Wall, a: number, b: number, holes: [number, number][], y: number) => { let u = a; for (const [s, e] of holes) { paint(kit, q, 'white', u, s, y, y + RISE); paint(kit, q, 'white', s, e, y, y + .95); paint(kit, q, 'white', s, e, y + 2.3, y + RISE); u = e; } paint(kit, q, 'white', u, b, y, y + RISE); };
      for (const y of FLOORS) {
        white(f, strips[0][0], strips[0][1], [[.35, 1.2]], y); white(f, strips[1][0], strips[1][1], [[3.2, 4.2]], y); white(f, strips[2][0], strips[2][1], [[9.6, 10.4], [10.8, 11.6]], y); white(f, strips[3][0], strips[3][1], [], y); white(f, strips[4][0], strips[4][1], [[19.9, 21.6]], y);
        for (const u of [5.9, 8, 10.1]) white(flank, u - .4, u + .4, [[u - .28, u + .28]], y);
      }
      for (const [q, list] of [[f, iron], [back, yard]] as const) for (const [i, y] of FLOORS.entries()) for (const [a, b] of list) { if (q === back && !i) continue; kit.material = 'limeSmoke'; q.slab(a, b, y - .22, y + .02, 0, 1.05); kit.material = 'iron'; rails(q, a + .03, b - .03, y + .02, y + .98, 1, detail, .16); for (const u of [a + .05, b - .05]) { q.slab(u - .02, u + .02, y + .93, y + .98, 0, 1); if (detail < 2) for (let k = 1; k < 5; k++) q.slab(u - .013, u + .013, y + .02, y + .93, k * .2, k * .2 + .026); } }
      // Posts of concrete from the pavement to the eave
      kit.material = 'limeSmoke'; for (const u of [.02, 4.55, 9.2, 13.9, 18, L - .35]) f.block(u, u + .33, 110.5, 139, 0, .3); for (const u of [.1, 7, 13.4, 18.5]) back.block(u, u + .5, 111, 139, 0, .22); flank.block(0, .4, 110.8, 139, 0, .2); flank.block(W - .4, W, 110.8, 139, 0, .2);
      eave(kit, f, 0, L + 1.1); eave(kit, back, -1.1, S); eave(kit, flank, 0, W);
      dormer(kit, back, 8.4, 3.4, 140.6, 141.9, -1.3, detail, { wall: tile, peak: 0, tile: 'limeGrey', deep: 2.6 });
    } });
}

/** Blue and white tiles in three parts between concrete posts, white balconies with solid sides; the outer parts mirror each other. */
function blue(h: House): Front {
  const r = h.outline!, L = long(r), S = long(r, 2), part = L / 3, tile = 'limeUltra';
  const outer = { view: [.45, 1.45], tile: [[1.55, 2.9], [8.5, 11.2], [15.8, 16.9]], french: [7.2, 8.3], stands: [[2.9, 6.9], [11.2, 15.6]] } as const, inner = { tile: [[4, 6.3], [10.7, 13]], stands: [[.35, 3.9], [6.5, 10.5], [13.1, 16.7]], slot: [[4.9, 5.4], [11.6, 12.1]] } as const;
  /** Along the front: the eastern part is counted back from its post, the western one on from its own. */
  const east = ([a, b]: readonly [number, number]) => [part - b, part - a] as [number, number], mid = ([a, b]: readonly [number, number]) => [part + a, part + b] as [number, number], west = ([a, b]: readonly [number, number]) => [2 * part + a, 2 * part + b] as [number, number];
  const stands = [...outer.stands.map(east), ...inner.stands.map(mid), ...outer.stands.map(west)], tiles = [...outer.tile.map(east), ...inner.tile.map(mid), ...outer.tile.map(west)], french = [east(outer.french), west(outer.french)], views = [east(outer.view), west(outer.view)], slots = inner.slot.map(mid);
  const spans: [number, number][] = [[1, 5], [5.6, 10.4], [11, 16.4], [18, 22.6], [27.6, 32.8], [35, 39], [39.6, 43]], glass = shops(spans, 'timberDark', 1), entry = door(25.1, 1.3, 111.1, 113.4, 'timberDark', { own: true }), way: Hole = { u: 47.6, half: 2.6, y0: 111.1, y1: 113.5, pane: 'dark', own: true }, low = [...glass.slice(0, 4), entry, ...glass.slice(4), way];
  const bays = Array.from({ length: 8 }, (_, k) => [S / 8 * k + .8, S / 8 * (k + 1) - .8] as [number, number]);
  return made({ length: L, floor: h.floor, tops: ROW,
    holes: [...low, ...floors((y, i) => [...stands.map(([a, b]) => leaf(a + .7, b - .9, y, i + Math.round(a))), ...french.map(([a, b]) => leaf(a, b, y, i)), ...views.map(([a, b]) => sash(a, b, y, i)), ...slots.map(([a, b]) => sash(a, b, y, 3))])],
    more: { 1: [], 2: floors((y, i) => bays.map(([a, b], k) => !i || (i * 3 + k) % 4 ? wide(a, b, y, 5) : open(a, b, y))), 3: [] },
    look: { wall: 'limeAsh', band: 'limeAsh', wide: .02, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const back = side(2); ground(kit, f, L, low, 'limeDark', 'limeSmoke');
      const cut = (q: Wall, a: number, b: number, y: number, hole?: [number, number]) => {
        const field = (s: number, e: number, y0: number, y1: number) => { paint(kit, q, tile, s, e, y0, y1); if (detail < 1 && e - s > .3) { kit.material = 'white'; for (let v = y0 + .3; v < y1 - .05; v += .45) q.block(s, e, v, v + .05, .03, .035); for (let u = s + .3; u < e - .05; u += .45) q.block(u, u + .05, y0, y1, .03, .035); } };
        if (!hole) return field(a, b, y + .22, y + RISE - .2); field(a, hole[0], y + .22, y + RISE - .2); field(hole[1], b, y + .22, y + RISE - .2); field(hole[0], hole[1], y + .22, y + .95); field(hole[0], hole[1], y + 2.3, y + RISE - .2);
      };
      for (const y of FLOORS) {
        for (const [a, b] of tiles) cut(f, a, b, y, slots.find(s => s[0] > a && s[1] < b)); for (const [a, b] of stands) box(kit, f, a, b, y, detail, { front: 'white', side: 'white', rail: 'iron', out: 1.15 });
        kit.material = 'iron'; for (const [a, b] of french) rails(f, a, b, y + .1, y + 1, .08, detail, .14);
        for (const [k, [a, b]] of bays.entries()) { kit.material = 'white'; back.block(a - .1, b + .1, y - .12, y + .97, 0, .12); cut(back, k ? bays[k - 1][1] + .1 : .05, a - .1, y); } cut(back, bays[7][1] + .1, S - .05, y);
      }
      kit.material = 'limeSmoke'; for (const u of [0, part - .22, 2 * part - .22, L - .45]) f.block(u, u + .45, 110.5, 139, 0, .32);
      // Where the front stands before its neighbours the blue runs round the corner
      for (const [i, a, b] of [[1, 0, 3], [3, long(r, 3) - 3.7, long(r, 3)]] as const) for (const y of FLOORS) cut(side(i), a + .05, b - .05, y);
      eave(kit, f, -1.1, L + 1.1); eave(kit, back, 0, S); eave(kit, side(1), 0, 2); eave(kit, side(3), long(r, 3) - 2.6, long(r, 3));
      // The yard behind is cut into the slope: its wall of concrete, with a rail on the edge
      const bank = wallOf(kit, [[852, -544.9], [806.5, -544.9], [830, -530]], 0); kit.material = 'concrete'; bank.slab(0, bank.l, 110.8, 116.5, -.35, 0); kit.material = 'iron'; rails(bank, .1, bank.l - .1, 116.5, 117.4, -.15, Math.max(1, detail), 1.5);
      // A white gable over the yard at the western end
      dormer(kit, back, 3.8, 2.2, 140.3, 142.7, -.3, detail, { wall: 'white', peak: .9, deep: 5 });
    } });
}

/** One front on two plots: brick panels and white shutters behind balconies that run from end to end, parted by fins. */
const ribbon = (eastern: boolean) => (h: House): Front => {
  const r = h.outline!, L = long(r), S = long(r, 2), clay = 'terracotta', grey = 'mosaicPearl';
  // (along the whole front from its eastern corner; the seam between the plots comes at 15.8)
  const shift = eastern ? 0 : 15.8, here = (list: readonly (readonly [number, number])[]) => list.map(([a, b]) => [a - shift, b - shift] as [number, number]).filter(([a, b]) => a > .02 && b < L - .02);
  const glass = here([[.9, 2.3], [4.4, 5.7], [8.1, 9.9], [11.4, 13.4], [14.1, 15.3], [16.1, 17], [19.2, 20.9], [21.4, 22.9], [24.4, 26.2], [27.4, 28.6]]), brick = here([[2.5, 4.2], [6.4, 7.8], [10.2, 11.1], [13.5, 14], [17.6, 18.9], [23, 24.1], [26.4, 27.2]]), fins = [6, 17.4, 28.9].map(u => u - shift).filter(u => u > 0 && u < L), boxes = here([[1.3, 2.7], [3.6, 5], [7.6, 9], [13, 14.4], [19, 20.4], [24.6, 26]]);
  const low = eastern ? [...shops([[.8, 4.2], [4.8, 8]], 'timberDark', 1), door(9.4, .9, 111.1, 113.4, 'timberDark', { own: true }), ...shops([[10.8, 15]], 'timberDark', 1)] : [...shops([[.8, 4.6], [5.2, 9]], 'timberDark', 1), door(10.3, .9, 111.1, 113.4, 'timberDark', { own: true }), ...shops([[11.6, 13.7]], 'timberDark', 1)];
  const yard: [number, number][] = [[1, L / 2 - 1], [L / 2 + 1, L - 1]];
  return made({ length: L, floor: h.floor, tops: ROW, holes: [...low, ...floors((y, i) => glass.map(([a, b], k) => b - a > 1.35 && k % 2 === 0 ? leaf(a, b, y, i) : sash(a, b, y, i + k)))],
    more: { 1: [], 2: floors((y, i) => i ? yard.map(([a, b], k) => (i + k) % 3 ? wide(a, b, y, 5) : open(a, b, y)) : []), 3: [] },
    look: { wall: 'limeAsh', band: 'limeAsh', wide: .02, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const back = side(2), a0 = eastern ? .02 : 0, b0 = eastern ? L : L - .02; ground(kit, f, L, low, 'limeDark', grey);
      for (const [i, y] of FLOORS.entries()) {
        for (const [a, b] of brick) paint(kit, f, clay, a, b, y + .02, y + RISE - .2);
        kit.material = grey; f.slab(a0, b0, y - .22, y + .02, 0, 1.3); f.slab(a0, b0, y - .3, y + .42, 1.2, 1.3); for (const [a, b] of boxes) f.slab(a, b, y - .05, y + .5, 1.3, 1.62);
        kit.material = 'iron'; rails(f, a0 + .02, b0 - .02, y + .42, y + .95, 1.25, Math.max(1, detail), .6);
        // Two flats near the western end have closed theirs with glass
        if (!eastern && (i === 4 || i === 5)) closed(kit, f, 2.2, 12.6, y + .42, y + 2.7, 1.3, detail);
        if (i) for (const [a, b] of yard) { kit.material = 'white'; back.block(a - .05, b + .05, y - .12, y + .97, 0, .1); }
      }
      kit.material = 'white'; for (const u of fins) for (const y of FLOORS) f.slab(u - .08, u + .08, y + .02, y + RISE - .22, 0, 1.15);
      kit.material = grey; f.slab(a0, b0, 138.85, 139.95, -.05, 1.3); eave(kit, back, eastern ? 0 : -.6, eastern ? S + .6 : S, .7);
      // Posts before the shops
      kit.material = 'limeDark'; for (const u of eastern ? [.05, 4.5, 8.5, 15.4] : [4.9, 9.3, L - .4]) f.slab(u - .05, u + .3, 110.5, FIRST - .1, .9, 1.25);
      // Dark panels on the slope to the yard, in two rows; a glazed well in the ridge of the other half
      if (eastern) for (const [x0, x1, d] of [[.1, 8.3, 4.2], [2.3, 11.4, 1]] as const) { const y = EAVE + .4 * d; kit.material = 'slateDark'; const n = detail > 1 ? 1 : 2; for (let k = 0; k < n; k++) back.slab(x0, x1, y + .12 + .3 * k, y + .4 + .3 * k, -d - .8 * (k + 1), -d - .8 * k + (k ? 0 : .05)); }
      else { kit.material = 'limeGrey'; back.slab(5.8, 8.4, 143, 144.05, -8.2, -3.9); kit.material = 'glass'; back.slab(5.95, 8.25, 144.05, 144.1, -8, -4.1); }
    } });
};

/** Pale lilac tiles in a chequer of dark concrete bands, dark box balconies. */
function lilac(h: House): Front {
  const r = h.outline!, L = long(r), S = long(r, 2), tone = 'plasterDark', tile = 'limeHotel';
  const stands: [number, number][] = [[1.3, 4.4], [9.9, 12.5]], views: [number, number][] = [[6.3, 7.9], [14.2, 15.5]], glass = shops([[.7, 4.2], [4.8, 7.9], [11, 13], [13.5, 15.6]], 'timberDark', .8), low = [...glass.slice(0, 2), door(9.5, 1, 111.1, 113.4, 'timberDark', { own: true }), ...glass.slice(2)], yard: [number, number][] = [[1, 6.5], [9, 14.6]];
  return made({ length: L, floor: h.floor, tops: ROW, holes: [...low, ...floors((y, i) => [...stands.map(([a, b]) => leaf(a + .7, b - .6, y, i + Math.round(a))), ...views.map(([a, b]) => sash(a, b, y, i))])],
    more: { 1: [], 2: floors((y, i) => i ? [...yard.map(([a, b], k) => (i + k) % 3 ? wide(a, b, y, 5) : open(a, b, y)), sash(7.2, 8.2, y, i)] : []), 3: [] },
    look: { wall: tile, band: tile, wide: .02, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const back = side(2), s = side(1); ground(kit, f, L, low, 'graniteDark', 'graniteDark');
      for (const y of [...FLOORS, 138.75]) { belt(kit, f, tone, L, y - .2, y + .35, y < 138 ? stands.map(([a, b]) => [a + .7, b - .6] as const) : []); paint(kit, s, tone, 0, 3, y - .2, y + .35, .05); }
      for (const y of FLOORS) {
        for (const [a, b] of stands) box(kit, f, a, b, y, detail, { front: 'graniteDark', bars: 'timberDark' }); for (const [a, b] of views) paint(kit, f, tone, a, b, y + .35, y + .9);
        if (detail < 1) { kit.material = 'azulejoLilac'; for (const [a, b] of [[.5, 1.2], [4.5, 6.2], [8, 9.8], [12.6, 14.1]]) for (let v = y + .6; v < y + 2.8; v += .35) f.block(a, b, v, v + .04, 0, .008); }
        if (y > FIRST) for (const [a, b] of yard) { kit.material = 'white'; back.block(a - .05, b + .05, y - .12, y + .97, 0, .1); }
      }
      kit.material = 'graniteDark'; for (const u of [.02, 8.9, L - .4]) f.block(u, u + .38, 110.5, 139, 0, .35);
      kit.material = 'graniteDark'; f.slab(0, L + 1.1, 138.95, 139.95, -.05, .12); f.slab(0, L + 1.1, 139.15, 139.95, .1, 1.1); eave(kit, back, 0, S, .5); eave(kit, s, 0, 2);
      // The large skylight over the stairs
      kit.material = 'limeGrey'; f.slab(7.8, 10.7, 142.4, 143.35, -8, -5.8); kit.material = 'glass'; f.slab(7.95, 10.55, 143.35, 143.4, -7.85, -5.95);
    } });
}

/** A tower of seven storeys: white to the avenue with iron balconies, beige with loggias on the other sides. */
const tower = (kit: MeshKit, [x0, x1, z0, z1]: readonly [number, number, number, number, ...unknown[]], detail: number) => {
  const ring: P[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], [south, east, north, west] = [0, 1, 2, 3].map(i => wallOf(kit, ring, i)), at = Array.from({ length: 7 }, (_, i) => LOW + STEP * i), k = south.l / 16, D = east.l;
  for (const [q, a, b] of [[east, 6, D], [north, 0, north.l], [west, 0, D - 6]] as const) { paint(kit, q, 'limeSand', a, b, 116.7, TOP - .8, .03); for (const y of at) paint(kit, q, 'limeDove', a, b, y - .28, y + .02, .036); }
  const ledge = (q: Wall, a: number, b: number, y: number, n: number) => {
    kit.material = 'limeSand'; q.slab(a, b, y - .2, y + .02, 0, .95); q.slab(a, b, y - .2, y + .95, .86, .95); for (const u of [a + .05, b - .05]) q.slab(u - .05, u + .05, y, y + .95, .03, .87);
    lite(kit, q, a + .6, b - .6, y + .08, y + 2.25, detail, { parts: 3 }); if (n % 5 < 3) closed(kit, q, a, b, y + .95, y + 2.62, .95, detail);
  };
  for (const [i, y] of at.entries()) {
    for (const [a, b] of [[1.3 * k, 4.9 * k], [11 * k, 14.6 * k]]) {
      lite(kit, south, a + .7, b - .7, y + .05, y + 2.2, detail, { drop: [0, .5, 1, 0, .3][(i * 2 + Math.round(a)) % 5] }); kit.material = 'white'; south.slab(a, b, y - .24, y + .02, 0, 1.25);
      kit.material = 'ironGreen'; rails(south, a + .03, b - .03, y + .02, y + .98, 1.2, detail, .16); for (const u of [a + .05, b - .05]) { south.slab(u - .02, u + .02, y + .93, y + .98, 0, 1.2); if (detail < 2) for (let j = 1; j < 6; j++) south.slab(u - .013, u + .013, y + .02, y + .93, j * .2, j * .2 + .026); }
    }
    for (const [a, b] of [[6.1 * k, 7.3 * k], [8.7 * k, 9.9 * k]]) lite(kit, south, a, b, y + .95, y + 2.2, detail, { drop: [0, 0, .4, 1][(i + Math.round(a)) % 4] });
    for (const u of [7.3, 9]) lite(kit, east, u, u + .75, y + 1, y + 2.1, detail, { parts: 1 }); ledge(east, 10.6, 20.6, y, i * 2);
    ledge(west, 1.2, 7.4, y, i); ledge(west, 9, 15, y, i * 2 + 1); lite(kit, west, 16.6, 17.8, y + 1, y + 2.1, detail, { drop: i % 3 ? 0 : .6 });
    ledge(north, 1.4 * k, 5.6 * k, y, i + 1); ledge(north, 10 * k, 14.6 * k, y, i * 3); lite(kit, north, 6.9 * k, 8.1 * k, y + 1, y + 2.1, detail);
  }
  // The roof stands out over the walls behind a broad white edge
  kit.material = 'white'; for (const [i, q] of [south, east, north, west].entries()) { const o = i % 2 ? 0 : .75; q.slab(-o, q.l + o, TOP - .8, TOP + .05, -.05, .75); }
};
/** The base: an arcade of shops and a strip of offices over it, four rows of slots to the car park below. */
const base = (h: House): Front => {
  const r = h.outline!, L = long(r), n = h.seed === WEST ? 7 : 19, bay = L / n, mid = (i: number) => bay * (i + .5), half = bay / 2 - .28, glass = Array.from({ length: n }, (_, i) => shopAt(mid(i), half, 111.7, 115.1, 2.4, 'limeDark'));
  return made({ length: L, floor: h.floor, tops: [115.3, 120.5], holes: [...glass, ...Array.from({ length: n }, (_, i) => w(mid(i), half - .1, 117.45, 119.35, { frame: 'limeGrey', grid: [4, 2] }))], more: { 1: [], 2: [], 3: [] },
    look: { wall: 'limeGrey', band: 'limeGrey', wide: .02, frame: 'limeGrey' },
    draw: ({ kit, f, side, detail }) => {
      for (const o of glass) clear(kit, f, o, 111.7);
      kit.material = 'limeAsh'; for (let i = 0; i <= n; i++) { const u = Math.min(L - .25, Math.max(.25, bay * i)); f.slab(u - .25, u + .25, 110.9, 120.7, .02, .42); } for (const [y0, y1, d] of [[115.15, 116.1, .12], [117.25, 117.4, .2], [119.5, 120.75, .16]]) f.slab(0, L, y0, y1, -.05, d);
      const north = side(2), N = north.l, m = Math.round(N / 5.8);
      for (let i = 0; i < m; i++) {
        const a = N * i / m, b = N * (i + 1) / m; kit.material = 'limeSmoke'; if (detail < 2) north.block(a, a + .12, 102.4, 116.7, 0, .06);
        for (const [y0, y1] of [[115.1, 116], [111.7, 112.6], [108.3, 109.2]]) lite(kit, north, a + .7, b - .7, y0, y1, detail, { parts: 4, frame: 'limeGrey', at: .01 });
        kit.material = i % 3 === 1 ? 'timberDark' : 'limeDark'; north.block(a + 1, b - 1, 102.4, 105.4, .01, .05);
      }
      for (const y of [106.3, 109.9, 113.5]) paint(kit, north, 'limeSmoke', 0, N, y, y + .1, .05);
      if (h.seed === BASE) {
        // The eastern end: a framed blank field on the taller block, barred windows on the lower one
        const q = side(1), e = q.l; paint(kit, q, 'limeSand', .6, 9.6, 116.9, 120.2); kit.material = 'limeAsh'; for (const [a, b, c, d] of [[.3, 9.9, 120.2, 120.5], [.3, .6, 111, 120.2], [9.6, 9.9, 111, 120.2]]) q.block(a, b, c, d, 0, .08);
        for (const [u, y] of [[16, 114], [23.5, 114], [13, 110.5], [16, 110.5], [19.3, 110.5], [24, 110.5], [25.5, 106.8]]) if (u < e - 1) { lite(kit, q, u - .6, u + .6, y, y + 1.4, detail, { at: .01 }); kit.material = 'iron'; if (detail < 1) for (let j = 0; j < 7; j++) q.block(u - .55 + j * .18, u - .53 + j * .18, y, y + 1.4, .08, .1); }
        for (const y of [109.4, 113]) paint(kit, q, 'limeSmoke', 10, e, y, y + .1, .04);
      } else {
        // The western end is blank over the two doors under the canopy
        const q = side(3), e = q.l; for (const [a, b] of [[4, 6.2], [9, 11.4]]) lite(kit, q, a, b, 106.1, 108.9, detail, { parts: 2, frame: 'limeDark', at: .01 }); for (const u of [5, 12]) paint(kit, q, 'limeDark', u, u + 1.4, 113, 113.5, .05); lite(kit, q, e - 7.5, e - 1.5, 117.5, 119.6, detail, { parts: 5, frame: 'limeGrey', at: .01 });
      }
      for (const t of TOWERS[h.seed]) tower(kit, t, detail);
    } });
};

/** Shop of one storey beside the row, a taller room behind it with a strip of windows over the roof. */
function shop(h: House): Front {
  const r = h.outline!, L = long(r), low = [shopAt(2.1, 1.7, 111.4, 114.2, .6, 'timberDark'), door(5.2, .65, 111.4, 114.2, 'timberDark', { own: true }), shopAt(7.4, 1.1, 111.4, 114.2, .3, 'limeDark'), door(9.3, .65, 111.4, 113.9, 'limeDark', { own: true })];
  return made({ length: L, floor: h.floor, tops: [116.3], holes: low, more: { 1: [], 2: [], 3: [], 4: [] }, look: { wall: 'limeGrey', band: 'limeGrey', wide: .02, frame: 'limeDark' },
    draw: ({ kit, f, detail }) => { clear(kit, f, low[0], 111.4); clear(kit, f, low[2], 111.4); kit.material = 'limeDark'; f.slab(0, L, 114.35, 114.55, -.05, .5); kit.material = 'limeAsh'; f.slab(0, L, 116.1, 116.9, -.2, .06); const q = wallOf(kit, [[728.3, -566.6], [717.5, -566.6], [723, -560]], 0); lite(kit, q, .8, q.l - .8, 119.4, 121.3, detail, { parts: 7, frame: 'limeGrey', at: .02 }); kit.material = 'limeDark'; q.slab(0, q.l, 122.4, 122.75, -.1, .25); } });
}

/** Corner house of five storeys: two wings and a hollow front between them. Each wing stands in a sunken yard with the windows of a basement; straw tiles behind long balconies with a pale band, a closed white gallery on top. */
function corner(h: House): Front {
  const r = h.outline!, L = long(r), e = (i: number) => long(r, i), levels = [117.55, 120.5, 123.4], frame = { frame: 'white', grid: [2, 1] as const };
  // The wings mirror each other: windows from the far end, the door of the flats next to the middle.
  const north = [2.1, 5.85, 9.65], south = [e(2) - 1.65, e(2) - 5.25, e(2) - 8.65], mid = [e(1) * .25, e(1) * .74];
  const set = (list: readonly number[], half: number) => list.flatMap((u, k) => [levels[0], levels[1]].map((y, i) => i + k & 1 ? roll(u, half, y + .1, y + 2.2, [.5, .9][k & 1], { ...frame, rollerFinish: 'limeCream' }) : w(u, half, y + .1, y + 2.2, frame)));
  const top = (list: readonly number[]) => list.map(u => w(u, .9, 123.5, 125.3, frame));
  const low = (list: readonly number[]) => list.flatMap((u, k) => [k & 1 ? roll(u, .92, 115.6, 116.75, .5, { ...frame, rollerFinish: 'limeCream' }) : w(u, .92, 115.6, 116.75, frame), list === north ? roll(u, .9, 112.8, 113.75, 1, { ...frame, rollerFinish: 'limeAsh' }) : w(u, .9, 112.8, 113.75, frame)]);
  const small = (l: number) => l < 4 ? [] : [l * .3, l * .7].flatMap(u => [114.6, ...levels].map(y => w(u, .5, y + 1, y + 2.2, frame)));
  const wings = [[NORTH, L, north, NORTH_YARD, 12, 5.7], [SOUTH, e(2), south, SOUTH_YARD, 1.65, 9.3]] as const;
  return made({ length: L, floor: h.floor, tops: [114.6, 117.5, 120.5, 123.4, 126], holes: [...low(north), door(12, .45, 114.62, 116.7, 'white'), ...set(north, .9), ...top(north)],
    more: { 1: [shopAt(2.2, 1.5, 114.65, 117.1, .4, 'white'), shopAt(6.3, 1.4, 114.65, 117.1, .15, 'limeGrey'), ...set(mid, .9), ...top(mid)], 2: [door(1.65, .45, 114.62, 116.7, 'white'), ...low(south), ...set(south, .9), ...top(south)], 3: [w(e(3) * .45, .5, 124.1, 125.2, frame)], ...Object.fromEntries([4, 5, 6, 7, 8, 9, 10].map(i => [i, small(e(i))])) },
    look: { wall: 'white', band: 'white', wide: .03, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const s = side(1), q2 = side(2), run: Run = { kit, detail, back: [721, -638] };
      for (const [q, l, holes] of [[f, L, north], [s, e(1), mid], [q2, e(2), [...south].reverse()]] as const) for (const [i, y] of levels.entries()) {
        kit.material = 'white'; q.slab(.05, l - .05, y - .2, y, 0, 1.1);
        if (i > 1) {
          // The gallery stands on the edge of the slab: a parapet, posts, a beam; some bays have their shutters down
          q.slab(.05, l - .05, y, y + .5, .82, .94); q.slab(.05, l - .05, y + 1.7, 126, .82, .94); q.slab(0, l, 125.9, 126.04, 0, 1.3);
          const at = [0, .085, .245, .37, .52, .645, .81, 1].map(t => .05 + t * (l - .1));
          at.forEach((u, k) => { kit.material = 'white'; q.slab(Math.max(.05, u - .07), Math.min(l - .05, u + .07), y + .5, y + 1.7, .8, .94); if (k && (q === f ? k > 4 : k % 3)) { kit.material = 'limeCream'; q.slab(at[k - 1] + .07, u - .07, y + .5, y + 1.7, .84, .88); } });
          kit.material = 'white'; for (const v of [.05, l - .17]) q.slab(v, v + .12, y, 126, 0, .94); continue;
        }
        // straw tiles behind the balcony, its pale band hung under a low rail
        let u = .05; for (const c of holes) { paint(kit, q, 'azulejoStraw', u, c - .9, y + .02, y + 2.75); paint(kit, q, 'azulejoStraw', c - .9, c + .9, y + 2.2, y + 2.75); u = c + .9; } paint(kit, q, 'azulejoStraw', u, l - .05, y + .02, y + 2.75);
        kit.material = 'limeApricot'; q.slab(.05, l - .05, y + .1, y + .65, 1.02, 1.1); kit.material = 'iron'; rails(q, .07, l - .07, y + .65, y + .98, 1.06, Math.max(1, detail), .6); kit.material = 'white'; for (const v of [.05, l - .17]) q.slab(v, v + .12, y, y + 2.75, 0, 1.1);
      }
      for (const [at, , , yard, way, pillar] of wings) {
        const isNorth = at === NORTH, q = isNorth ? f : q2, { u0, u1, v } = yard, inner = isNorth ? u1 : u0, outer = isNorth ? u0 : u1, far = isNorth ? -.35 : 15.1, [t0, t1] = isNorth ? [114.25, 114.25] : [113.5, 113.75];
        // Floor of the yard, its end towards the next house
        kit.material = 'limeSmoke'; q.slab(u0, Math.min(u1, q.l), YARD - .2, YARD, 0, v); wall(run, at(outer, 0), at(outer, v), [YARD - .2, YARD - .2], [isNorth ? 113.5 : 112.5, isNorth ? 113.5 : 112.5], 'limeGrey', 'limeGrey');
        // Wall along the pavement in two lengths with a pillar between them, a low iron rail on it
        for (const [a, b, t] of [[far, pillar, t0], [pillar, inner, t1]] as const) fenced(run, at(a, v), at(b, v), [YARD - .2, YARD - .2], [t, t], .42, 'limeSmoke', 'limeGrey');
        kit.material = 'limeGrey'; for (const u of [far, pillar, inner]) q.slab(u - .16, u + .16, YARD, Math.max(t0, t1) + .5, v - .16, v + .16);
        if (!isNorth) fenced(run, at(far, v), at(q.l, .1), [111.6, 111.6], [113.1, 112.6], .7, 'limeSmoke', 'limeGrey');
        // Stair to the flats between two sloping parapets; the one on the side of the yard goes down to its floor
        const a = way - .7, b = way + .7, foot = isNorth ? 113.25 : 113; kit.material = 'limeAsh'; for (let k = 0; k < 8; k++) q.slab(a, b, YARD, 114.6 - (114.6 - foot) * k / 8, k ? .1 + .27 * k : 0, .37 + .27 * k);
        for (const u of [a, b]) wall(run, at(u, .02), at(u, 2.5), [YARD - .2, YARD - .2], [115.2, foot + .5], 'limeCream', 'limeCream');
        fenced(run, at(inner, 2.5), at(inner, v), [YARD - .2, YARD - .2], [foot + .3, foot + .3], .42, 'limeSmoke', 'limeGrey');
        // Iron suns over the basement windows of the southern wing
        if (!isNorth) for (const c of south) { kit.material = 'limeCream'; q.slab(c - .98, c + .98, 112.72, 112.8, 0, .08); q.slab(c - .98, c + .98, 113.75, 113.83, 0, .08); for (const u of [c - .98, c + .9]) q.slab(u, u + .08, 112.8, 113.75, 0, .08); if (detail < 2) { kit.material = 'limeGrey'; for (let k = 0; k < 7; k++) { const g = Math.PI * (k + .5) / 7, m = Math.min(.93 / Math.max(.01, Math.sin(g)), .88 / Math.max(.01, Math.abs(Math.cos(g)))), x = Math.cos(g), y = Math.sin(g); poly(kit, q, [[c + .1 * x - .018 * y, 112.81 + .1 * y + .018 * x], [c + .1 * x + .018 * y, 112.81 + .1 * y - .018 * x], [c + m * x + .018 * y, 112.81 + m * y - .018 * x], [c + m * x - .018 * y, 112.81 + m * y + .018 * x]].map(([u, y1]) => [Math.max(c - .9, Math.min(c + .9, u)), Math.max(112.8, Math.min(113.75, y1))] as [number, number]), .02, .05); } } }
      }
      // Terrace before the shop and its stair
      const c = e(1) / 2, half = 1.5; kit.material = 'limeAsh'; s.slab(.35, e(1) - .35, 112, 114.6, 0, 1.5); for (let k = 0; k < 7; k++) s.slab(c - half, c + half, 112, 114.43 - .17 * k, 1.5 + .28 * k, 1.5 + .28 * (k + 1));
      const out = (u: number, v: number): P => { const [x, z] = r[1], [x1, z1] = r[2], dx = (x1 - x) / e(1), dz = (z1 - z) / e(1); return [x + dx * u - dz * v, z + dz * u + dx * v]; };
      for (const u of [c - half - .1, c + half + .1]) wall(run, out(u, 1.5), out(u, 3.5), [112, 112], [115.1, 113.7], 'limeCream', 'limeCream');
      kit.material = 'iron'; rails(s, .4, c - half - .2, 114.6, 115.5, 1.42, detail, .15); rails(s, c + half + .2, e(1) - .4, 114.6, 115.5, 1.42, detail, .15);
      // Concrete wall between the drive and the hall, posts of a wire fence on it, black gate by the pavement
      const line: P[] = [[721.6, -617], [728.1, -621], [734, -625.5], [739, -629]];
      line.slice(1).forEach((b, i) => { const a = line[i], { q } = wall(run, a, b, [110.9, 110.9], [113.25, 113.25], 'limeGrey', 'limeGrey'); kit.material = 'ironGreen'; const n = Math.round(q.l / 2.8); for (let k = 0; k <= n; k++) { const u = Math.min(q.l - .04, Math.max(.04, q.l * k / n)); q.slab(u - .03, u + .03, 113.3, 114.95, -.03, .03); } for (const y of [113.7, 114.3, 114.9]) q.slab(0, q.l, y, y + .02, -.01, .01); });
      kit.material = 'limeGrey'; for (const [x, z] of [[720, -615], [721.6, -617]] as P[]) { const p = wallOf(kit, [[x - .2, z], [x + .2, z], [x, z - 1]], 0); p.slab(0, .4, 111.3, 113.45, -.2, .2); }
      kit.material = 'iron'; const gate = wallOf(kit, [[720, -615], [721.6, -617], [735, -630]], 0); rails(gate, .22, gate.l / 2 - .02, 111.95, 113.15, 0, detail, .12); rails(gate, gate.l / 2 + .02, gate.l - .22, 111.95, 113.15, 0, detail, .12);
    } });
}

/** White hall behind its hedge: plain walls, upright slots, a strip of four lights. */
function hall(h: House): Front {
  const r = h.outline!, L = long(r), slot = { frame: 'limeGrey', grid: [1, 2] as const }, strip = { frame: 'limeGrey', grid: [4, 1] as const }, e = (i: number) => long(r, i), bare = Object.fromEntries(r.map((_, i) => [i, [] as Hole[]]).slice(1));
  return made({ length: L, floor: h.floor, tops: [114, 116.9], holes: [w(4, 1.6, 112.3, 113.6, strip), door(10, 1, 111, 113.6, 'limeDark'), w(15.5, 1.6, 112.3, 113.6, strip)],
    more: { ...bare, 8: [.2, .4, .6, .8].map(t => w(e(8) * t, 1.3, 115, 116.2, strip)), 17: [w(1.7, .35, 111.9, 113.7, slot), w(4.6, .35, 111.9, 113.7, slot)], 18: [w(e(18) / 2, .35, 111.9, 113.7, slot)], 19: [w(e(19) / 2, 1.9, 112.5, 113.7, strip)] },
    look: { wall: 'white', band: 'limeGrey', wide: .04, frame: 'limeGrey' },
    draw: ({ kit, f, side, detail }) => {
      kit.material = 'limeAsh'; for (const q of [f, ...[1, 2, 3, 4, 5, 6, 7, 13, 14, 15, 16, 17, 18, 19].map(i => side(i))]) q.slab(0, q.l, 116.75, 117.25, -.2, .05);
      // Low wall with an iron fence along the pavement, a hedge behind it
      const line: P[] = [[720, -614.7], [727.3, -607.9], [735.6, -605.3], [757.6, -604.3], [766.8, -610.8], [769, -621]], foot = [111.9, 111.5, 111, 110.2, 110.2, 110.1], run: Run = { kit, detail, back: [748, -630] };
      for (let i = 0; i < 5; i++) { const up = i ? .85 : .3; fenced(run, line[i], line[i + 1], [foot[i] - .3, foot[i + 1] - .3], [foot[i] + up, foot[i + 1] + up], .95, 'limeGrey', 'limeGrey', 'ironGreen'); if (!i) continue; const q = wallOf(kit, [line[i], line[i + 1], run.back], 0); kit.material = 'hedge'; const n = Math.max(1, Math.round(q.l / 2.4)); for (let k = 0; k < n; k++) q.slab(q.l * k / n, q.l * (k + 1) / n, 110.2, 112.6 + .35 * Math.sin(k * 2.3 + i), -1.3, -.35); }
    } });
}

/** Canopy before the doors of the shop under the towers: a white edge on thin posts. */
function canopy(h: House): Front {
  const r = h.outline!, gap = (i: number): Hole[] => { const l = long(r, i); return l < 1.6 ? [] : [{ u: l / 2, half: l / 2 - .15, y0: h.floor + .02, y1: 109.3, pane: 'dark', own: true, through: true }]; };
  return made({ length: long(r), floor: h.floor, tops: [110.1], holes: gap(0), more: { 1: [], 2: gap(2), 3: [], 4: [] }, look: { wall: 'white', band: 'white', wide: .02, frame: 'white' }, draw: ({ kit, side }) => { const q = side(2); kit.material = 'limeGrey'; for (let i = 1; i < 5; i++) q.slab(q.l * i / 5 - .07, q.l * i / 5 + .07, h.floor, 109.4, -.2, -.06); } });
}
/** Low building of the yard: plain walls, garage doors or one door on the side that is open. */
const shed = (h: House): Front => {
  const r = h.outline!, L = long(r), top = SHEDS[h.seed][4], row = h.seed === 1491000914 ? Array.from({ length: 10 }, (_, i) => door(L * (i + .5) / 10, 1.2, 111.65, 113.9, 'limeDark', { own: true, blind: true })) : h.seed === 743605818 ? [door(2.05, .6, 111.25, 113.4, 'limeDark', { own: true, blind: true })] : [];
  return made({ length: L, floor: h.floor, tops: [top], holes: row, more: Object.fromEntries(r.map((_, i) => [i, [] as Hole[]]).slice(1)), look: { wall: h.seed === 743605818 ? 'white' : 'limeGrey', band: 'limeGrey', wide: .02 }, draw: () => {} });
};

const make: Record<number, (h: House) => Front> = { [SHOP]: shop, [SAND]: panels(false), [DARK]: panels(true), [BROWN]: brown, [BLUE]: blue, [RIBBON_W]: ribbon(false), [RIBBON_E]: ribbon(true), [LILAC]: lilac, [BASE]: base, [WEST]: base, [HALL]: hall, [CORNER]: corner, [CANOPY]: canopy };
const ROWS = new Set([SAND, DARK, BROWN, BLUE, RIBBON_W, RIBBON_E, LILAC]);
export function gulbenkian624(h: House, look: Look): Look {
  const front = make[h.seed] ?? (SHEDS[h.seed] && shed);
  if (!front || !done(h) || h.front) return look;
  const own = { ...dress(h, look, front(h)), seam: undefined, parapet: undefined };
  return ROWS.has(h.seed) ? { ...own, roof: { ...own.roof, over: 1.1, under: 'limeSmoke' } } : h.seed === CORNER ? { ...own, roof: { ...own.roof, over: .8, under: 'white' } } : own;
}
