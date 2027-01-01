import { Vector3 } from 'three';
import type { CompoundRoof, House, HouseFront, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { line, type Wall } from './saragoca510.ts';
import { arched, balusters, front, G21, G23, hood, poly, rails } from './bandeira540.ts';
import { plan, rise, turned } from './surveyKit.ts';

// Rua Almeida Garrett, 2026 (ticket 590): the south side, from the corner of Praça da República up to Rua Venâncio Rodrigues.
// Panoramas of June 2026, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-almeida-garrett/README.md
// Along a wall in metres from its left end; heights here are over the sea, since the street climbs twenty metres.

const CORNER = 102695379, VILLA = 1061440310, CREAM = 1747802719, SLATE = 1664577345, BOW = 1859134870, GARAGE = 1861384424, GATE = 287899750;
const YARD = 1829440732, MODERN = 1791078587, FLATS = 453939729, PINK = 755288947, TAVERN = 97174281;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [CORNER]: [645.5, 98.3, 5], [VILLA]: [625.8, 85.1, 4], [CREAM]: [624, 76.4, 4], [SLATE]: [609.9, 68.6, 4], [BOW]: [600.8, 58.6, 4], [GARAGE]: [596.9, 47.9, 4], [GATE]: [593.9, 44.5, 4],
  [YARD]: [566.7, 52.7, 9], [MODERN]: [587.6, 38.4, 8], [FLATS]: [579.3, 34.4, 6], [PINK]: [573.2, 23.3, 4], [TAVERN]: [564.7, 15.4, 11],
};
/** What stands under the roof where the plot holds more than that: the villa between its loggias, the white block behind its low shopfront. */
const VILLA_BODY: P[] = [[623.3, 85.1], [618.5, 85.1], [618.5, 91.5], [623.3, 91.7]];
const MODERN_PLOT: P[] = [[587.6, 38.4], [583.9, 35.2], [570.7, 49], [576.6, 55], [578.9, 53.1], [579.8, 54.1], [587.1, 46.3], [583.4, 42.7]];
const modern = () => { const { at } = plan(MODERN_PLOT); return ([[-4.7, 6.42], [5.16, 6.42], [5.76, 19], [-2.49, 19.65], [-3, 16.76], [-4.3, 16.9]] as const).map(([s, t]) => at(s, t).map(v => +v.toFixed(2)) as unknown as P); };
/** The garage opens in the garden wall: the plot runs on two metres into the street. Its flat top is the garden of the salmon house. */
const GARAGE_PLOT: P[] = [[595.28, 49.53], [592.08, 46.33], [590.3, 48.1], [593.5, 51.3]];
/** The laser has the pink house two metres behind its plot line, and as long. */
const PINK_BODY: P[] = [[571.78, 24.71], [563.58, 16.41], [550.98, 28.51], [559.18, 36.81]];
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && starts(h.outline, ...p); };
const done = (h: House) => h.seed === VILLA ? starts(h.outline, 623.3, 85.1, 4) : h.seed === PINK ? starts(h.outline, 571.78, 24.71, 4) : h.seed === GARAGE ? starts(h.outline, 595.28, 49.53, 4) : h.seed === MODERN ? starts(h.outline, ...modern()[0] as [number, number], 6) : known(h);
export const garrett590Seeds = Object.keys(PLOTS).map(Number);

type Cap = NonNullable<CompoundRoof['caps']>[number];
export function garrettPlot(h: House): House {
  if (!known(h) || h.lidar?.compound) return h;
  const r = h.outline!, k = plan(r), c: P = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], groups: number[][], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups, ...more } });
  /** The same slope up from every wall. */
  const hipped = (eaves: number, ridge: number, by: number, of = r, more?: Partial<CompoundRoof>) => roof(eaves, ridge, of.map((p, i) => rise(of[0], [p, of[(i + 1) % of.length]], c, eaves, by)), [of.map((_, i) => i)], more);
  const flat = (y: number, finish = 'gravel', caps?: Cap[]) => roof(y, y, [[0, 0, y]], [[0]], { finish, ...(caps ? { caps } : {}) } as Partial<CompoundRoof>);
  const stack = (x: number, z: number, a: number, y: number): Cap => ({ ring: turned([[x - a, z - a], [x + a, z - a], [x + a, z + a], [x - a, z + a]]), plane: [0, 0, y], chimney: true });
  const blank = (wall: string): HouseFront => ({ from: 2026, bare: true, wall, band: wall, plinth: wall, ground: '-', rows: [], roof: 'flat', sides: Object.fromEntries(r.map((_, i) => [i, { ground: '-', rows: ['-'] }])) });
  const own = { ...h, front: undefined };
  switch (h.seed) {
    case CORNER: return { ...own, floors: 3, lidar: roof(99, 102.5, [rise(r[0], [r[0], r[1]], c, 99.2, .46), rise(r[0], [r[1], r[2]], c, 98.9, .62), rise(r[0], [r[3], r[4]], c, 99.7, .5), rise(r[0], [r[4], r[0]], c, 99.2, .46)], [[0, 1, 2, 3]]) };
    // Two ridges with a valley between them; lower roofs over the loggias on either side (drawn with them).
    case VILLA: return { ...own, outline: VILLA_BODY, floor: 85.7, floors: 2, lidar: roof(94.1, 94.75, [rise([623.3, 85.1], [[623.3, 85.1], [618.5, 85.1]], [621, 88], 94.15, .45), rise([623.3, 85.1], [[623.3, 91.7], [623.3, 85.1]], [621, 88], 94.25, .5), [.75, 0, 93.4 + .75 * 2.7], rise([623.3, 85.1], [[618.5, 85.1], [618.5, 91.5]], [621, 88], 94.45, .5), [-.75, 0, 93.4 - .75 * 2.7]], [[0, 1, 2], [0, 3, 4]]) };
    case CREAM: return { ...own, floors: 3, lidar: hipped(89.95, 92.3, .41) };
    case SLATE: return h.front?.gardenWall ? { ...h, front: { ...h.front, gardenWall: { ...h.front.gardenWall, gates: [[7.5, 9.5], [9.9, 11.8]], gateTop: 80.6 } } } : h;
    case BOW: return { ...own, floors: 3, lidar: roof(87.2, 91.4, [0, 1, 2].map(i => rise(r[0], [r[i], r[i + 1]], c, 87.2, .55)), [[0, 1, 2]]) };
    case GARAGE: return { ...own, outline: GARAGE_PLOT, floors: 1, lidar: flat(78.75) };
    case GATE: return { ...own, floors: 1, front: { ...blank('limeOld'), ground: 'P', sides: undefined }, lidar: flat(79.35, 'white') };
    // No house: the paved yard behind the white block, level with its second floor.
    case YARD: return { ...own, floor: 75.5, floors: 1, front: blank('limeOld'), lidar: flat(78.5) };
    case MODERN: return { ...own, outline: modern(), floors: 4, lidar: flat(87.4, 'slate', [{ ring: k.box(-2.9, 1.9, 15.4, 18.4), plane: [0, 0, 89.05] }, { ring: k.box(-.3, 1.3, 12.3, 15.4), plane: [0, 0, 89.05] }]) };
    // Tiles lie across the block; the slab over the front is drawn with it.
    case FLATS: return { ...own, floors: 3, lidar: roof(83.9, 87, [k.pitch(83.5, .32), k.pitch(91.3, -.42)], [[0, 1]]) };
    case PINK: return { ...own, outline: PINK_BODY, floors: 3, lidar: roof(78.9, 82.2, [0, 1, 3].map(i => rise(PINK_BODY[0], [PINK_BODY[i], PINK_BODY[(i + 1) % 4]], [561.4, 26.6], 78.9, .57)), [[0, 1, 2]]) };
    // Three decks, each with its rail.
    case TAVERN: return { ...own, floor: 67.7, floors: 1, lidar: flat(70.85, 'gravel', [{ ring: k.box(.1, 9.9, 4.2, 14.8), plane: [0, 0, 74] }, { ring: turned([[553.3, 24.9], [542.8, 25.3], [542.4, 34], [547.4, 34], [551.5, 37.2], [553.8, 34.9], [555.3, 32.9], [551, 28.5]]), plane: [0, 0, 77.25] }]) };
  }
  return h;
}

/** Holes at heights over the sea, put into the storeys they belong to. */
const split = (floor: number, tops: readonly number[], holes: readonly Hole[]) => {
  const base = tops.map((_, i) => i ? tops[i - 1] : floor), rows: Hole[][] = tops.map(() => []);
  for (const o of holes) rows[Math.max(0, base.findLastIndex(b => b <= o.y0 + .35))].push(o);
  return { rows, base };
};
type Sketch = { floor: number; tops: number[]; holes: Hole[]; more?: Record<number, Hole[]>; look: Partial<Look>; draw: NonNullable<Parameters<typeof front>[0]['draw']>; length: number };
const made = ({ floor, tops, holes, more = {}, look, draw, length }: Sketch): Front => front({ length, look, draw,
  floors: tops.map((t, i) => t - (i ? tops[i - 1] : floor)),
  rows: split(floor, tops, holes).rows.map(row => row.map(o => ({ ...o, y0: o.y0 - floor, y1: o.y1 - floor }))),
  more: Object.fromEntries(Object.entries(more).map(([e, list]) => { const { rows, base } = split(floor, tops, list); return [e, rows.map((row, i) => row.map(o => ({ ...o, y0: Math.max(0, o.y0 - base[i]), y1: o.y1 - base[i] })))]; })) });
/** A door of the street: its foot goes down to the pavement. */
const door = (u: number, half: number, y0: number, y1: number, more: Partial<Hole> = {}): Hole => ({ ...d(u, half, y1, more), y0, surveyedEntry: true });
/** A door drawn on the wall itself: the rule for slopes would turn it into a window. */
const leafOn = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, colour: string, trim: string, glass?: readonly [number, number]) => {
  kit.material = trim; f.block(u - half - .14, u + half + .14, y0, y1 + .14, 0, .05);
  kit.material = colour; f.block(u - half, u + half, y0, y1, .05, .08);
  if (glass) { kit.material = 'glass'; f.panel(u - half + .1, u + half - .1, glass[0], glass[1], .09); } else { kit.material = trim; f.block(u - .015, u + .015, y0, y1, .08, .095); }
};
const mass = (kit: MeshKit, ring: P[], y0: number, y1: number) => { const at = (y: number) => ring.map(([x, z]) => new Vector3(x, y, z)); kit.loft(at(y0), at(y1), [true, true]); };
const pairOf = (u: number, v: number, half: number, y0: number, y1: number): Hole[] => [w(u, half, y0, y1, G23), w(v, half, y0, y1, G23)];

/** Fence lines measured from the first point to the next; alike from both sides. */
const wallsAlong = (kit: MeshKit, path: readonly P[]) => path.slice(1).map((b, i) => wallOf(kit, [path[i], b, [(path[i][0] + b[0]) / 2 + (b[1] - path[i][1]), (path[i][1] + b[1]) / 2 - (b[0] - path[i][0])]], 0));
const pier = (kit: MeshKit, x: number, z: number, half: number, y0: number, y1: number) => { const sq = (k: number): P[] => turned([[x - k, z - k], [x + k, z - k], [x + k, z + k], [x - k, z + k]]); kit.material = 'stoneOld'; mass(kit, sq(half), y0, y1 - .12); mass(kit, sq(half + .07), y1 - .12, y1); };

/** Cream house on the corner: two storeys over a basement that opens on the street below; a balustrade hides the tiles. */
function corner(h: House): Front {
  const red = { frame: 'wine' };
  const sash = (u: number, half: number, y0: number, y1: number) => w(u, half, y0, y1, { ...red, rise: .16, grid: [2, 3] });
  return made({ length: 13.58, floor: h.floor, tops: [90.1, 93.9, 99],
    holes: [w(7.35, .5, 88.1, 89.5, { ...red, rise: .1 }),
      { ...sash(4.12, .5, 90.25, 92.9), balcony: 'iron', flush: true }, { ...sash(7.35, .5, 90.25, 92.9), balcony: 'iron', flush: true }, sash(4.12, .47, 94.7, 96.6), sash(7.35, .47, 94.7, 96.6)],
    more: {
      4: [sash(2.15, .6, 91.4, 92.9), door(5.5, .62, 90.1, 93, { colour: 'timberDark', rise: .1 }), sash(7.65, .55, 91.3, 93), sash(9.75, .55, 90.9, 93),
        sash(2.15, .5, 94, 96.8), sash(5.45, .5, 94, 97), sash(7.65, .5, 94, 97), sash(9.75, .5, 94, 97)],
      3: [sash(2.2, .55, 91.3, 93), sash(5.4, .55, 91.3, 93), sash(2.2, .5, 94.7, 96.7), sash(5.4, .5, 94.7, 96.7)],
    },
    look: { wall: 'teotonioCream', band: 'limeOld', wide: .2, frame: 'wine' },
    draw: ({ kit, side, detail }) => {
      for (const e of [0, 3, 4]) {
        const f = side(e), l = f.l;
        kit.material = 'stoneOld'; f.block(0, l, h.foot, e ? 89.9 : 87.6, 0, .07);
        line(kit, f, 'limeOld', 90, 90.2, .1); line(kit, f, 'limeOld', 93.72, 93.9, .09);
        kit.material = 'limeOld'; for (const u of e === 4 ? [0, 3.65, l - .5] : [0, l - .5]) f.block(u, u + .5, 90.2, 97.9, 0, .07);
        f.block(0, l, 97.9, 98.1, 0, .12); f.block(0, l, 98.55, 98.75, 0, .25); f.block(0, l, 98.75, 99, 0, .42);
        // Parapet: walled over the ends, open over the middle of the front
        if (e === 4) { kit.material = 'teotonioCream'; f.slab(0, 3.9, 99, 99.75, -.25, .05); f.slab(6.3, 8.9, 99, 100.1, -.25, .08); kit.material = 'limeOld'; f.slab(0, 3.9, 99.75, 99.88, -.3, .1); balusters(f, 3.9, 6.3, 99, -.1, detail, 1.05, .26); balusters(f, 8.9, l, 99, -.1, detail, 1.05, .26); }
        else { kit.material = 'teotonioCream'; f.slab(0, l, 99, 99.8, -.25, .05); kit.material = 'limeOld'; f.slab(0, l, 99.8, 99.93, -.3, .1); }
      }
      // Two cellar lights in the base towards Rua Venâncio Rodrigues
      const v = side(3); for (const u of [2.5, 5.3]) { kit.material = 'limeTan'; v.block(u - .52, u + .52, 88.3, 88.95, .07, .09); kit.material = 'dark'; v.block(u - .43, u + .43, 88.38, 88.86, .09, .1); }
      // The terrace before the front: a low wall with railings between stone piers, its gate on the east side
      const edge: P[] = [[636.95, 106.95], [646.9, 106.95], [646.9, 103.4], [646.9, 100], [645.7, 98.5]], fence = wallsAlong(kit, edge);
      kit.material = 'slabPale'; mass(kit, turned([[636.9, 106.05], [645.5, 98.5], [646.8, 100], [646.8, 106.9], [636.95, 106.9]]), 87.5, 89.05);
      fence.forEach((q, i) => { if (i === 1) { kit.material = 'iron'; rails(q, .2, 1.1, 89.2, 90.5, 0, detail); return; } kit.material = 'stoneOld'; q.slab(0, q.l, 87.5, 89.15, -.14, .14); kit.material = 'iron'; rails(q, .2, q.l - .2, 89.15, 90.3, 0, detail); });
      for (const [x, z] of edge) pier(kit, x, z, .24, 87.5, 90.85);
      leafOn(kit, side(0), 4.12, .55, h.foot, 89.45, 'white', 'limeOld', [88.1, 89.3]);
      if (detail > 1) return;
      const f = side(4);
      for (const u of [5.45, 7.65, 9.75]) { kit.material = 'limeOld'; f.slab(u - .98, u + .98, 93.78, 93.95, 0, .75); for (const s of [-.6, .6]) f.slab(u + s - .1, u + s + .1, 93.45, 93.78, 0, .5); kit.material = 'iron'; rails(f, u - .95, u + .95, 93.95, 94.9, .7, detail); for (const s of [-.95, .95]) f.slab(u + s - .02, u + s + .02, 94.84, 94.9, 0, .7); }
      kit.material = 'limeOld';
      for (const u of [2.15, 5.45, 7.65, 9.75]) f.block(u - .75, u + .75, 97.25, 97.4, 0, .18);
      const g = side(0); for (const u of [4.12, 7.35]) { g.block(u - .8, u + .8, 96.95, 97.1, 0, .18); g.block(u - .78, u + .78, 93.2, 93.34, 0, .16); }
    } });
}

/** Orange villa above its garden: white posts carry two loggias, one at each side of the gabled front. */
function villa(h: House): Front {
  const tall = (u: number, y0: number, y1: number) => w(u, .42, y0, y1, { rise: .22, frame: 'white', grid: [2, 3] });
  const leaf = (u: number, y1: number) => door(u, .44, 85.75, y1, { rise: .22, colour: 'white', fanlight: true });
  return made({ length: 4.8, floor: h.floor, tops: [89.35, 94.1],
    holes: [leaf(1, 88.3), leaf(3.1, 88.3), tall(1, 90.6, 92.5), tall(3.1, 90.6, 92.5)],
    more: { 3: [leaf(2.1, 88.3), tall(3.9, 86.6, 88.3), leaf(5.7, 88.3), leafUp(2.1), tall(3.9, 90.3, 92.2), leafUp(5.7)], 1: [leafUp(2), leaf(2, 88.3)] },
    look: { wall: 'limePeach', band: 'limeOld', wide: .16, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const n = side(0), e = side(3);
      kit.material = 'stoneOld'; for (let i = 0; i < 4; i++) { const f = side(i); f.block(0, f.l, h.foot - .3, 85.72, 0, .05); }
      // The garden lies level behind its wall, two metres over the street.
      kit.material = 'slabPale'; mass(kit, turned([[619.8, 84.9], [623.4, 78.1], [633.35, 87.15], [634.6, 88.6], [629, 94.6], [625.8, 94.6], [625.8, 84.9]]), 81.5, 85.4);
      // Grey retaining wall with a railing between stone piers; uphill of it the gate and a small door next to the corner house
      const [g] = wallsAlong(kit, [[633.6, 87.2], [623.1, 77.63]]);
      kit.material = 'limeAsh'; g.slab(.25, g.l, 81.3, 85.4, -.16, .16); kit.material = 'stoneOld'; g.slab(.25, g.l, 85.4, 85.52, -.22, .22);
      kit.material = 'iron'; rails(g, .8, 11.4, 85.52, 86.75, 0, detail); rails(g, 12, g.l - .4, 85.52, 86.75, 0, detail);
      const on = (u: number, half: number, y0: number, y1: number) => { const [x, z] = g.point(u, 0); pier(kit, x, z, half, y0, y1); };
      for (const u of [.62, 11.7, g.l - .2]) on(u, .25, 85.4, 86.8);
      for (const u of [.1, -1.75]) on(u, .25, 84, 88.8);
      kit.material = 'iron'; rails(g, -1.5, -.15, 84.9, 87.9, 0, detail);
      kit.material = 'iron'; g.slab(-2.7, -2, 87.5, 88.3, -.2, .1); kit.material = 'timberHoney'; g.slab(-2.65, -2, 84.6, 87.5, -.06, .04);
      const [back] = wallsAlong(kit, [[635.2, 89], [629, 95.3]]); kit.material = 'limeAsh'; back.slab(.3, back.l, 84.5, 87.1, -.12, .12);
      // East loggia: depth 2.5 m, from the front edge back to the neighbour; west loggia, narrower.
      const deck = (f: Wall, u0: number, u1: number, deep: number, y: number) => { kit.material = 'white'; f.slab(u0, u1, y - .28, y, 0, deep); };
      deck(e, .9, 6.6, 2.5, 89.5);
      const post = (f: Wall, u: number, at: number) => { kit.material = 'white'; f.slab(u - .12, u + .12, 85.3, 92.9, at - .12, at + .12); f.slab(u - .2, u + .2, 85.3, 86.2, at - .2, at + .2); };
      for (const u of [1, 3.55, 6.48]) post(e, u, 2.38);
      kit.material = 'iron'; rails(e, .9, 6.6, 89.5, 90.5, 2.42, detail);
      const f = side(1); deck(f, 0, 4.6, 2.1, 89.5); for (const u of [.12, 4.4]) post(f, u, 1.98); kit.material = 'iron'; rails(f, 0, 4.6, 89.5, 90.5, 2.02, detail);
      // End rails and the two lean-to roofs, drawn on the line of the front
      rails(n, -2.5, 0, 89.5, 90.5, -.05, detail); rails(n, 4.8, 6.9, 89.5, 90.5, -.05, detail);
      kit.material = 'tile'; poly(kit, n, [[-2.85, 93], [0, 94.15], [0, 94.3], [-2.85, 93.15]], -5.9, .35); poly(kit, n, [[4.8, 94.15], [7.25, 93.1], [7.25, 93.25], [4.8, 94.3]], -4.9, .35);
      kit.material = 'timberDark'; poly(kit, n, [[-2.75, 92.9], [0, 94.02], [0, 94.14], [-2.75, 93]], -5.8, .28); poly(kit, n, [[4.8, 94.02], [7.15, 93], [7.15, 93.1], [4.8, 94.14]], -4.8, .28);
      kit.material = 'timberDark'; n.slab(-2.6, 7, 92.75, 92.9, -.14, .1); e.slab(.8, 6.6, 92.75, 92.9, 2.3, 2.5);
      if (detail > 1) return;
      kit.material = 'limeOld'; for (const u of [1, 3.1]) { hood(kit, n, u, .55, 92.5, .22, .16, .1, 4); n.block(u - .6, u + .6, 90.42, 90.6, 0, .14); }
    } });
}
const leafUp = (u: number): Hole => w(u, .44, 89.5, 92.1, { rise: .22, frame: 'white', grid: [2, 3] });

/** Cream house at the pavement: windows in pairs, the steps behind an arch. */
function cream(h: House): Front {
  const green = { frame: 'white' }, set = (list: Hole[]) => list.map(o => ({ ...o, ...green }));
  return made({ length: 11.6, floor: h.floor, tops: [83.5, 86.7, 89.95],
    holes: [door(9.7, .95, 80.75, 83.2, { colour: 'white', blind: true }),
      ...set([...pairOf(4.5, 5.6, .36, 84.4, 85.5), ...pairOf(8.05, 9.25, .36, 84.4, 85.5), ...pairOf(1.87, 2.76, .3, 87.5, 88.6), ...pairOf(4.52, 5.64, .36, 87.5, 88.6), ...pairOf(8.05, 9.25, .36, 87.5, 88.6)])],
    more: { 1: set([...pairOf(3.1, 4.5, .55, 84.5, 85.5), ...pairOf(3.1, 4.5, .55, 87.5, 88.6), w(8.6, .35, 88, 88.6, G21), w(10.2, .35, 88, 88.6, G21)]), 3: set([w(3.95, .4, 86.1, 87.2, G23), w(5.9, .36, 86.1, 87.2, G23)]) },
    look: { wall: 'limeBlush', band: 'limeOld', wide: .1, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      kit.material = 'white'; for (const [a, b] of [[0, 1.24], [3.42, 8.75], [10.65, 11.6]]) f.block(a, b, h.foot - .3, 83.5, 0, .05);
      const s = side(1); s.block(0, s.l, h.foot - .3, 83.5, 0, .05);
      for (const e of [0, 1, 3]) { const q = side(e); kit.material = 'limeOld'; q.block(0, q.l, 89.45, 89.9, 0, .22); }
      if (detail > 1) return;
      kit.material = 'limeWarm'; for (const u of [1.15, 3.5]) f.block(u - .2, u + .2, 83.85, 84.05, 0, .12);
      // The steps behind the arch lie in the dark; its iron gate stands half-way up
      const arch = (k: number, y = 84): [number, number][] => [[2.33 - k, h.foot - .2], [2.33 + k, h.foot - .2], ...Array.from({ length: 9 }, (_, i): [number, number] => [2.33 + k * Math.cos(Math.PI * i / 8), y + k * 1.15 * Math.sin(Math.PI * i / 8)])];
      kit.material = 'limeWarm'; poly(kit, f, arch(1.2), 0, .05); kit.material = 'dark'; poly(kit, f, arch(1.03), 0, .07); kit.material = 'green'; rails(f, 1.32, 3.34, 82.2, 83.5, .1, detail);
      kit.material = 'limeOld';
      // Flower boxes of masonry under the upper pairs
      kit.material = 'limeOld'; for (const u of [5.08, 8.65]) { f.slab(u - 1.15, u + 1.15, 87.1, 87.4, 0, .4); }
      for (const u of [5.05, 8.65]) f.block(u - 1.05, u + 1.05, 84.22, 84.36, 0, .1); f.block(1.4, 3.25, 87.3, 87.42, 0, .1);
    } });
}

/** Salmon house over its garden: seven arched lights, a round balcony on four columns. */
function bow(h: House): Front {
  const lower = [2.87, 4.4, 6.07, 7.7, 9.28, 11.06, 12.6], pale = { frame: 'limeTan' };
  return made({ length: 14.21, floor: h.floor, tops: [80.3, 83.4, 87.2],
    holes: [...lower.map(u => arched(u, .55, 80.9, 82.1, .26, { ...pale, grid: [2, 3] })), arched(3.56, .95, 84.3, 85.45, .2, { ...pale, grid: [4, 2] }), w(7.4, 1, 83.5, 85.6, { ...pale, grid: [4, 3] }), arched(11.82, .88, 84.3, 85.45, .2, { ...pale, grid: [4, 2] })],
    look: { wall: 'limePeach', band: 'limeFaint', wide: .16, frame: 'limeTan' },
    draw: ({ kit, f, detail }) => {
      const c = 7.37, half = 2.75, arc = (k: number, deep: number, n = detail > 1 ? 4 : 10): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return f.point(c - half * k * Math.cos(a), deep * Math.sin(a)); });
      kit.material = 'limePeach'; mass(kit, turned(arc(1, 1.75)), 83.1, 83.45);
      // The parapet runs round as a wall of short straight pieces
      const ring = (k0: number, k1: number, y0: number, y1: number) => { const o = arc(k0, 1.75 * k0), i = arc(k1, 1.75 * k1); for (let j = 0; j + 1 < o.length; j++) mass(kit, turned([o[j], o[j + 1], i[j + 1], i[j]]), y0, y1); };
      ring(1, .94, 83.45, 84.05); kit.material = 'limeFaint'; ring(1.02, .92, 84.05, 84.13); ring(.99, .96, 84.33, 84.4);
      kit.material = 'limeFaint'; for (const [u, at] of [[4.95, .45], [6, 1.35], [8.75, 1.35], [9.8, .45]]) { f.slab(u - .13, u + .13, 78.7, 83.1, at - .13, at + .13); }
      // The garden lies level behind a white wall with a railing that goes on over the garage
      kit.material = 'slabPale'; mass(kit, turned([f.point(.05, .02), f.point(10.25, .02), f.point(10.25, 2.5), f.point(.05, 2.5)]), 75.3, 78.75);
      kit.material = 'limeFaint'; f.slab(0, 10.32, 75.3, 79.1, 2.4, 2.6); f.slab(0, .2, 76.5, 79.1, 0, 2.4); kit.material = 'limeOld'; f.slab(-.04, 10.3, 79.1, 79.18, 2.35, 2.65);
      kit.material = 'limeTan'; rails(f, .05, 10.3, 79.18, 80.6, 2.5, detail);
      kit.material = 'limePeach'; f.block(0, 14.21, 86.35, 86.6, 0, .07); kit.material = 'limeFaint'; f.block(0, 14.21, 86.95, 87.2, 0, .25);
      if (detail > 1) return;
      for (const u of [3.56, 11.82]) f.slab(u - 1.25, u + 1.25, 84, 84.2, 0, .35);
      for (const [u, v] of [[2.2, 5.05], [10.4, 13.25]]) f.slab(u, v, 80.55, 80.75, 0, .35);
    } });
}

/** Glass doors in the garden wall. */
function garage(h: House): Front {
  const l = 4.53;
  return made({ length: l, floor: h.floor, tops: [79.1], holes: [],
    look: { wall: 'limeOld', band: 'limeWarm', wide: .04, frame: 'limeGrey' },
    draw: ({ kit, f, detail }) => { kit.material = 'limeWarm'; f.block(.3, .58, h.foot, 78.5, 0, .06); f.block(3.52, 3.8, h.foot, 78.5, 0, .06); kit.material = 'limeOld'; f.block(0, l, 78.55, 78.75, 0, .12); kit.material = 'limeFaint'; f.slab(0, l, 78.7, 79.1, -.2, 0); kit.material = 'limeOld'; f.slab(0, l, 79.1, 79.18, -.25, .05); kit.material = 'limeTan'; rails(f, 0, l, 79.18, 80.6, -.1, detail);
      kit.material = 'stoneOld'; f.slab(l, l + .5, h.foot - .3, 80.4, -.5, .08); f.slab(l - .06, l + .56, 80.4, 80.52, -.56, .14);
      kit.material = 'limeGrey'; f.block(.58, 3.52, h.foot, 78.5, 0, .03); kit.material = 'glass'; for (const u of [.95, 1.68, 2.42, 3.15]) f.panel(u - .29, u + .29, 76.5, 78.35, .04); } });
}

/** White block of flats: ribbon lights, a red panel and a dark roof on thin air over the top terrace; the shop stands before it. */
function block(h: House): Front {
  const black = { frame: 'iron', pane: 'plain' as const };
  return made({ length: 9.86, floor: h.floor, tops: [78.6, 81.3, 84.5, 87.35],
    holes: [w(3, 2.18, 79.6, 80.5, { ...black, grid: [3, 1] }), w(8.8, 1.32, 78.8, 81.1, { ...black, grid: [2, 3] }), w(3, 2.18, 82.45, 83.35, { ...black, grid: [3, 1] }), w(8.5, 1.3, 81.7, 84, { ...black, grid: [2, 3] })].map(o => ({ ...o, u: Math.min(o.u, 9.86 - o.half - .1) })),
    look: { wall: 'white', band: 'iron', wide: .05, frame: 'iron' },
    draw: ({ kit, f, detail }) => {
      const l = 9.86;
      // The set-back storey under the roof shows as dark glass with one red panel.
      kit.material = 'glass'; f.panel(.15, l - .5, 84.95, 87.1, .03); kit.material = 'red'; f.block(2.1, 5.4, 84.7, 87.1, 0, .07);
      kit.material = 'iron'; for (const u of [.9, 7, 8.4]) f.block(u - .04, u + .04, 84.6, 87.1, .02, .09);
      kit.material = 'white'; f.slab(0, l - .5, 84.3, 84.5, 0, .7); f.slab(l - .5, l, 75, 87.3, 0, 1);
      kit.material = 'timberDark'; f.slab(-.35, 2, 87.2, 87.4, -.2, .8); f.slab(5.6, l - .1, 87.2, 87.4, -.2, .8); f.slab(2, 5.6, 87.2, 87.4, -.2, .2); f.slab(2, 5.6, 87.2, 87.4, .68, .8);
      if (detail < 2) for (let u = 2.2; u < 5.6; u += .42) f.slab(u - .06, u + .06, 87.22, 87.4, .2, .7);
      kit.material = 'iron'; rails(f, 0, l - .5, 84.5, 85.4, .65, detail);
      // The shop on the street: a blind stone panel over a low strip of glass, an open porch beside it
      const s = plan(MODERN_PLOT), at = (u: number, y: number): P => s.at(u, y), box = (u0: number, u1: number, d0: number, d1: number, y0: number, y1: number) => mass(kit, turned([at(u0, d0), at(u1, d0), at(u1, d1), at(u0, d1)]), y0, y1);
      kit.material = 'limeOld'; box(-4.6, 4.89, 0, 6.42, 78.05, 78.5);
      box(-.25, 4.89, .05, 6.4, 76, 78.05); kit.material = 'glass'; box(.1, 2.5, .03, .3, 75.55, 76); kit.material = 'limeOld'; box(2.5, 4.89, .05, .3, 75.55, 76); box(-.25, .1, .05, .3, 75.55, 76);
      kit.material = 'limeSmoke'; box(-.3, 4.89, 0, 6.4, 73, 75.55); box(-4.6, -3.1, 0, 3.4, 73, 78.05);
      kit.material = 'stoneDark'; box(-3.1, -.3, 2.2, 6.42, 73, 74.95);
      kit.material = 'glass'; box(-3.1, -.35, 5.6, 5.75, 74.95, 77.05); kit.material = 'white'; box(-3.1, -.35, 5.62, 5.8, 77.05, 78.05);
      if (detail < 2) { kit.material = 'iron'; for (const u of [-3.05, -2.35, -1.65, -.95, -.4]) box(u - .03, u + .03, 5.56, 5.62, 74.95, 77.05); }
    } });
}

/** Three floors of flats behind balconies with concrete ends; an open frame marks the entrance. */
function flats(h: House): Front {
  const shut = (u: number, half: number, y0: number, y1: number, rollerDrop = .97): Hole => w(u, half, y0, y1, { pane: 'plain', frame: 'limeOld', rollerDrop, rollerFinish: 'limeOld' });
  return made({ length: 7.36, floor: h.floor, tops: [77.35, 80.3, 83.9],
    holes: [shut(2.9, .72, 75.1, 76.8, 0), shut(4.98, 1.02, 75.1, 76.8, .8), shut(2.55, 1, 77.4, 79.45), shut(4.9, .97, 77.4, 79.45), shut(2.55, 1, 80.35, 82.1), shut(4.9, .97, 80.35, 82.15)],
    more: { 4: [shut(1.2, .75, 75.2, 77, .6), door(3, .45, 74, 77, { glazed: true, colour: 'limeGrey' }), shut(2, .85, 78, 79.5, .1), shut(2, .85, 81, 82.5, .55)] },
    look: { wall: 'limeIce', band: 'limeIce', wide: .04, frame: 'limeOld' },
    draw: ({ kit, f, side, detail }) => {
      const l = 7.36;
      // A grey wall a step before the front holds the ground floor; it runs on past the corner as a terrace over a garage, up to the pink house
      kit.material = 'limeSmoke'; f.slab(1.68, 4.9, 71, 74.85, 1.35, 1.5); f.slab(4.9, 9.5, 70.4, 74.9, 0, 1.5); f.slab(l + .02, 9.5, 70.4, 74.9, -5.6, 0);
      kit.material = 'limeGrey'; f.slab(1, 4.9, 71.5, 73.9, 0, 1.35); f.slab(6.9, 9, 70.9, 73.95, 1.5, 1.54); if (detail < 2) { kit.material = 'limeSmoke'; for (let y = 71.5; y < 73.9; y += .4) f.slab(6.9, 9, y - .012, y + .012, 1.54, 1.555); }
      kit.material = 'iron'; rails(f, 4.95, 9.45, 74.9, 75.75, 1.42, detail, .5); rails(f, 9.55, 11.7, 71.1, 73.5, 1.4, detail);
      kit.material = 'white'; f.slab(-.15, l + .7, 83.85, 84.2, -.4, 1.1);
      for (const y of [77.3, 80.25]) { kit.material = 'limeIce'; f.slab(-.1, l + .55, y - .2, y, 0, 1.15); f.slab(-.1, l + .55, y - .2, y + .35, 1.05, 1.15); f.slab(-.1, 1, y, y + 1, 1, 1.15); f.slab(-.1, 0, y, y + 1, 0, 1.15); kit.material = 'iron'; rails(f, 1, l + .5, y + .35, y + 1.05, 1.1, detail, .5); }
      kit.material = 'iron'; rails(f, 0, l + .5, 84.2, 84.95, .9, detail, .5); if (detail < 2) { rails(f, 2, 3.7, 75.15, 75.8, .1, detail); rails(f, 3.85, 6.05, 75.15, 75.8, .1, detail); const g = side(4); for (const y of [78, 81]) rails(g, 1.1, 2.9, y, y + .6, .08, detail); }
      // Concrete frame of the entrance, with beams for a roof
      kit.material = 'limeSmoke'; f.slab(1, 1.68, 71.4, 77.9, 1.1, 1.5); f.slab(-4, -3.4, 72, 77.9, 1.1, 1.5); f.slab(-4, 1.68, 77.45, 77.9, 1.1, 1.5);
      if (detail < 2) for (let u = -3.2; u < 1; u += .42) f.slab(u - .05, u + .05, 77.5, 77.75, u > -.15 ? .02 : -2.6, 1.1);
      kit.material = 'limeGrey'; f.slab(-3.4, 0, 72.4, 74, -2.6, 1.3); f.slab(0, 1, 72.4, 74, .02, 1.3); kit.material = 'iron'; rails(f, -3.4, 1, 74, 75, 1.3, detail, .5);
    } });
}

/** Pink house on a grey base: tall lights in pairs under one bowed moulding, a low storey over the cornice, the door in a wing of its own. */
function pink(h: House): Front {
  const red = { frame: 'wine' }, us = [5.18, 6.37, 8.41, 9.68];
  return made({ length: 11.67, floor: h.floor, tops: [73.7, 77.25, 78.7],
    holes: [...us.map(u => w(u, .48, 71.75, 72.2, { ...red, grille: 'bars' })), arched(2.95, .8, 75.1, 75.75, .3, { frame: 'limeOld', grid: [4, 3] }),
      ...us.map(u => w(u, .47, 73.95, 75.55, { ...red, grid: [2, 1] })), ...us.map(u => w(u, .46, 77.55, 77.95, { ...red, grid: [1, 1] }))],
    look: { wall: 'pink', band: 'limeFaint', wide: .05, frame: 'wine' },
    draw: ({ kit, f, side, detail }) => {
      kit.material = 'limeAsh'; for (const [a, b] of [[0, 2], [3.5, 11.67]]) f.block(a, b, h.foot - .3, 71.65, 0, .06); f.block(3.5, 11.67, 72.3, 73.48, 0, .06); f.block(3.5, 4.62, 71.65, 72.3, 0, .06); f.block(6.92, 7.86, 71.65, 72.3, 0, .06); f.block(10.22, 11.67, 71.65, 72.3, 0, .06); f.block(0, 2, 71.65, 73.7, 0, .06);
      kit.material = 'limeFaint'; for (const e of [0, 1, 3]) { const q = side(e); q.block(0, q.l, 77, 77.14, 0, .12); q.block(0, q.l, 77.14, 77.35, 0, .3); q.block(0, q.l, 78.45, 78.7, 0, .28); }
      f.block(4, 11.67, 73.68, 73.8, 0, .1);
      leafOn(kit, f, 2.75, .66, h.foot, 73.5, 'wine', 'limeFaint');
      // The wing of the door, a hand before the wall
      kit.material = 'pink'; for (const u of [1.35, 4.05]) f.block(u, u + .25, 73.7, 77, 0, .12); kit.material = 'limeAsh'; for (const u of [1.35, 3.5]) f.block(u, u + .6, h.foot - .3, 74, 0, .18);
      if (detail > 1) return;
      kit.material = 'limeFaint'; for (const [a, b] of [[5.18, 6.37], [8.41, 9.68]]) { const c = (a + b) / 2; hood(kit, f, c, 1.25, 75.75, .18, .16, .12, 6); f.block(c - 1.25, c + 1.25, 73.82, 73.94, 0, .16); }
      hood(kit, f, 2.95, .95, 75.75, .32, .18, .14, 6); hood(kit, f, 2.75, .9, 73.75, .3, .5, .14, 6); line(kit, f, 'limeFaint', 75.6, 75.72, .07);
      // Tiles with garlands under the windows, left as plain panels
      kit.material = 'azulejoWhite'; for (const c of [5.78, 9.05]) f.block(c - .95, c + .95, 73.35, 73.64, .06, .09);
    } });
}

/** Three terraces up the slope before the corner of the square, the lowest over a doorway in the street. */
function tavern(h: House): Front {
  const l = 13.16;
  return made({ length: l, floor: h.floor, tops: [70.85],
    holes: [door(8, 1.45, 67.85, 70, { colour: 'timber', blind: true, leaves: 4 } as Partial<Hole>), door(11, .46, 67.35, 69.95, { colour: 'red', blind: true })],
    look: { wall: 'pink', band: 'limeWarm', wide: .1, frame: 'timber' },
    draw: ({ kit, f, side, detail }) => {
      kit.material = 'limeAsh'; for (const [a, b] of [[0, 6.45], [9.55, 10.44], [11.56, l]]) f.block(a, b, h.foot - .3, 69.65, 0, .05); f.block(0, l, 70.75, 70.95, -.05, .14);
      kit.material = 'iron'; rails(f, 0, 8.6, 70.95, 71.75, 0, detail); rails(f, .3, 9.7, 74, 74.9, -4.3, detail); rails(side(2), .1, side(2).l - .1, 77.25, 78.15, -.1, detail);
      kit.material = 'pink'; f.slab(8.6, 8.85, 70.85, 73.9, -4.2, -.05); kit.material = 'glass'; f.slab(1.2, 7.8, 71, 73.1, -4.18, -4.1); kit.material = 'timberDark'; if (detail < 2) for (let u = 1.2; u < 8; u += 1.1) f.slab(u - .05, u + .05, 70.9, 73.1, -4.1, -4.04); f.slab(1, 8, 73.1, 73.3, -4.15, -4);
    } });
}

const make: Record<number, (h: House) => Front> = { [CORNER]: corner, [VILLA]: villa, [CREAM]: cream, [BOW]: bow, [GARAGE]: garage, [MODERN]: block, [FLATS]: flats, [PINK]: pink, [TAVERN]: tavern };
export function garrett590(h: House, look: Look): Look {
  if (!make[h.seed] || !done(h) || !h.lidar?.compound) return look;
  return { ...dress(h, look, make[h.seed](h)), seam: undefined, parapet: undefined };
}
