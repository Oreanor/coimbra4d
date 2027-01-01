import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { line, type Wall } from './saragoca510.ts';
import { bow, front, poly, rails } from './bandeira540.ts';
import { plan, rise, turned } from './surveyKit.ts';

// Travessa Dom Afonso Castelo Branco and Travessa do Marco Preto, 2026 (ticket 573).
// Panoramas of September 2026, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/travessa-dom-afonso-castelo-branco/README.md
// Along a wall in metres from its left end; heights are over the sea.

const GABLETS = 567745095, SEVEN = 1132485730, LOWER = 286321562, LOUVRES = 1567529033, ORANGE = 1775849316, PLUM = 2120055841, FLATS = 1697506290;
const DECK = 1465997892, POOL = 1711600533, HUT = 1558910078, LEAN = 509157317;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [GABLETS]: [314.4, -392.4, 4], [SEVEN]: [301.6, -393.8, 4], [LOWER]: [292.5, -394.7, 9], [LOUVRES]: [300.7, -398.3, 4], [ORANGE]: [285.6, -420.2, 5], [PLUM]: [271.5, -401.1, 8], [FLATS]: [263.8, -439.2, 5],
  [DECK]: [315.3, -405.2, 6], [POOL]: [299.3, -374.6, 4], [HUT]: [306.2, -358.7, 4], [LEAN]: [268.8, -360.5, 4],
};
const PLACED: Record<number, P[]> = {
  // Both houses of Marco Preto look west, over their yards: that wall comes first.
  [ORANGE]: [[273.3, -421.1], [272.4, -411.6], [285.6, -410.2], [285.2, -412], [285.6, -420.2]],
  [PLUM]: [[272.4, -411.6], [271.5, -401.1], [282.4, -400.2], [282.9, -403.8], [284.3, -403.8], [284.7, -407.9], [285.6, -407.9], [285.6, -410.2]],
  // The plan counts the south balconies in; the laser has the parapet a metre and more behind them.
  [FLATS]: [[263.8, -439.2], [247.4, -441], [247.3, -433.5], [247.95, -427.9], [262.7, -426.5]],
};
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && starts(h.outline, ...p); };
const done = (h: House) => { const b = PLACED[h.seed]; return b ? starts(h.outline, b[0][0], b[0][1], b.length) : known(h); };
export const castelo573Seeds = Object.keys(PLOTS).map(Number);

export function casteloPlot(h: House): House {
  if (!known(h) || h.lidar?.compound) return h;
  const r = PLACED[h.seed] ?? h.outline!, k = plan(r), c: P = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups: [slopes.map((_, i) => i)], ...more } });
  /** A plane through a height at one point, climbing so much to the east and so much to the south. */
  const at = (x: number, z: number, y: number, east: number, south: number): RoofPlane => [east, south, y + east * (r[0][0] - x) + south * (r[0][1] - z)];
  const own = { ...h, outline: r, front: undefined };
  switch (h.seed) {
    // A gabled body; flat beside it over the drive, flat behind it.
    case GABLETS: return { ...own, floor: 107.4, floors: 3, lidar: { eaves: 116.5, ridge: 119.6, compound: { slopes: [k.pitch(116.75, .55), k.pitch(123.25, -.7), [0, 0, 116.5], k.pitch(116.5 - 3 * 60, 0, 60)], groups: [[0, 1, 3], [2]], caps: [
      { ring: k.box(0, 2.9, 0, 9.5), plane: [0, 0, 116.56], finish: 'white' }, { ring: k.box(0, k.l, 9.55, 11.9), plane: [0, 0, 116.56], finish: 'white' }] } } };
    // One roof over the two halves of nº 7; the upper one has a broad low gable to the yard.
    case SEVEN: return { ...own, floor: 107, floors: 1, lidar: roof(112, 115.6, [k.pitch(112.3, .64), k.pitch(118.95, -.64)], { caps: [{ ring: turnedOnce(k.box(2.5, 7.9, 5.2, 10.5)), plane: [0, 0, 114.72], gable: .95, tiled: true, dormer: true }] }) };
    case LOWER: return { ...own, floor: 105.3, floors: 2, lidar: roof(112, 115.6, [k.pitch(112.25, .65), k.pitch(119.2, -.69)], { caps: [
      { ring: turned([[282.4, -389.8], [281.5, -389.7], [280.6, -387.9], [281.5, -386], [282.4, -385.65]]), plane: [0, 0, 112.3], sunken: true },
      { ring: turned([[283.65, -384.4], [291.2, -383.95], [291.1, -382.8], [283.4, -383.3]]), plane: [0, 0, 109.1], sunken: true }] }) };
    case LOUVRES: return { ...own, floor: 107.25, floors: 2, lidar: roof(114.3, 118, [k.pitch(114.35, .66), k.pitch(121.7, -.64)]) };
    // The eave to the yard kinks out over the last metres.
    case ORANGE: return { ...own, floor: 102.3, floors: 2, lidar: { eaves: 108, ridge: 110.25, compound: { slopes: [at(277.2, -416, 110.25, .44, 0), at(277.2, -416, 110.25, -.43, 0), at(286, -416, 107, -.28, 0)], groups: [[0, 1], [0, 2]] } } };
    case PLUM: return { ...own, floor: 102, floors: 2, lidar: roof(108, 110.15, [at(276.7, -408, 110.15, .4, 0), at(276.7, -408, 110.15, -.42, 0), at(276, -400.7, 108.15, 0, -.45)], { caps: [{ ring: turned([[282.95, -403.8], [284.3, -403.8], [284.7, -407.9], [285.6, -407.9], [285.6, -410.2], [283.4, -410.43]]), plane: [0, 0, 105.9], sunken: true }] }) };
    case FLATS: return { ...own, floor: 105.05, floors: 4, lidar: roof(117.2, 120.4, [[0, 0, 117.2]], { finish: 'gravel', caps: [
      { ring: turned([[247.4, -436.4], [252.3, -436], [252.1, -431], [247.4, -431.4]]), plane: [0, 0, 119.6], finish: 'white' },
      { ring: turned([[252.3, -436], [256.9, -435.6], [256.7, -431], [252.1, -431.3]]), plane: [0, 0, 120.4], finish: 'white' },
      { ring: turned([[247.4, -431.35], [256.2, -430.95], [256, -428.3], [247.85, -428.9]]), plane: [0, 0, 119], finish: 'white' },
      { ring: turned([[255.1, -433], [256.75, -432.9], [256.7, -431.05], [255, -431.15]]), plane: [0, 0, 122.1], finish: 'white' }] }) };
    // A terrace over an open garage, its stair in front.
    case DECK: return { ...own, floor: 107.4, floors: 1, lidar: roof(111.35, 111.35, [[0, 0, 111.35]], { finish: 'gravel' }) };
    // Not a house but the thick wall that holds the pool terrace, a metre over its floor.
    case POOL: return { ...own, floor: 102.3, floors: 1, lidar: roof(105, 105, [[0, 0, 105]], { finish: 'gravel' }) };
    case HUT: { const e: [P, P] = [r[1], r[2]], q: [P, P] = [r[3], r[0]]; return { ...own, lidar: roof(100.2, 102.4, [rise(r[0], e, c, 101.15, .5), rise(r[0], q, c, 100.05, .5)]) }; }
    case LEAN: return { ...own, floor: 88.8, lidar: roof(91, 92, [at(266, -360.5, 91.45, -.17, .05)]) };
  }
  return h;
}

/** The ridge of a gabled cap runs along its first side. */
function turnedOnce(r: P[]): P[] { return [...r.slice(1), r[0]]; }

type Sketch = { floor: number; tops: number[]; holes: Hole[]; more?: Record<number, Hole[]>; look: Partial<Look>; draw: NonNullable<Parameters<typeof front>[0]['draw']>; length: number };
/** Holes at heights over the sea, put into the storeys they belong to. */
const split = (floor: number, tops: readonly number[], holes: readonly Hole[]) => {
  const base = tops.map((_, i) => i ? tops[i - 1] : floor), rows: Hole[][] = tops.map(() => []);
  for (const o of holes) rows[Math.max(0, base.findLastIndex(b => b <= o.y0 + .35))].push(o);
  return { rows, base };
};
const made = ({ floor, tops, holes, more = {}, look, draw, length }: Sketch): Front => front({ length, look, draw,
  floors: tops.map((t, i) => t - (i ? tops[i - 1] : floor)),
  rows: split(floor, tops, holes).rows.map(row => row.map(o => ({ ...o, y0: o.y0 - floor, y1: o.y1 - floor }))),
  more: Object.fromEntries(Object.entries(more).map(([e, list]) => { const { rows, base } = split(floor, tops, list); return [e, rows.map((row, i) => row.map(o => ({ ...o, y0: Math.max(0, o.y0 - base[i]), y1: o.y1 - base[i] })))]; })) });
/** Openings of a storey are listed from left to right: one out of turn is dropped. */
const door = (u: number, half: number, y0: number, y1: number, colour: string, more: Partial<Hole> = {}): Hole => ({ ...d(u, half, y1, { colour, fanlight: true, entryLeaf: 'lowFanlight', ...more }), y0, surveyedEntry: true });
/** A window drawn on masonry that is itself drawn. */
const sashOn = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, frame: string, trim: string, at = 0, wide = .12, lights = 2) => {
  kit.material = trim; f.block(u - half - wide, u + half + wide, y0 - wide, y1 + wide, at, at + .05);
  kit.material = frame; f.block(u - half, u + half, y0, y1, at + .05, at + .07);
  kit.material = 'glass'; for (let i = 0; i < lights; i++) { const a = u - half + 2 * half * i / lights; f.panel(a + .05, a + 2 * half / lights - .05, y0 + .06, y1 - .06, at + .08); }
};
/** A cellar light under a flat arch behind bars. */
const cellar = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, detail: number) => {
  kit.material = 'limeWarm'; f.block(u - half - .14, u + half + .14, y0 - .12, y1, 0, .04); poly(kit, f, bow(u, half + .14, y1, .26, 6), 0, .04);
  kit.material = 'dark'; f.block(u - half, u + half, y0, y1, .04, .05); poly(kit, f, bow(u, half, y1, .14, 6), .04, .05);
  if (detail > 1) return;
  kit.material = 'iron'; for (let i = 0; i <= 6; i++) { const x = u - half + .03 + (2 * half - .06) * i / 6; f.block(x - .012, x + .012, y0, y1 + .08, .05, .08); }
  for (const y of [y0 + .12, (y0 + y1) / 2, y1 - .05]) f.block(u - half, u + half, y - .012, y + .012, .05, .09);
};
const ears = (f: Wall, u: number, half: number, y0: number, y1: number) => {
  f.block(u - half - .22, u + half + .22, y0 - .26, y0 - .06, 0, .13); f.block(u - half - .2, u + half + .2, y1 + .08, y1 + .24, 0, .08);
  for (const s of [-1, 1]) f.block(Math.min(u + s * half, u + s * (half + .2)), Math.max(u + s * half, u + s * (half + .2)), y1 - .25, y1 + .1, 0, .08);
};

/** White house: its three upper windows break the eave under small gables; beside them a stone-faced bay over the open drive. */
function gablets(h: House): Front {
  const us = [5.4, 8.05, 10.8], white = { frame: 'white', grid: [2, 1] as const };
  return made({ length: 12.88, floor: h.floor, tops: [111.1, 113.95, 116.6],
    holes: [w(us[0], .55, 108.95, 110.6, white), door(us[1], .5, 107.6, 110.4, 'timberHoney', { fanlight: false, blind: true }), w(us[2], .5, 108.95, 110.6, white), w(1.6, .42, 111.85, 113.05, white), ...us.map(u => w(u, .5, 111.8, 113.3, white)), w(1.6, .42, 114.65, 115.85, white), ...us.map(u => w(u, .5, 114.65, 116.2, white))],
    look: { wall: 'limeFaint', band: 'limeWarm', wide: .15, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      // The gable over the flat bay, closed down to its deck
      const g = side(3), y = (d: number) => Math.min(116.72 + .55 * d, 123.2 - .7 * d); kit.material = 'limeFaint'; poly(kit, g, [[g.l - 9.6, 116.45], [g.l - .05, 116.45], [g.l - .05, y(.05)], [g.l - 5.2, y(5.2)], [g.l - 9.6, y(9.6)]], -3.12, -2.9);
      kit.material = 'limeFaint'; f.slab(3, f.l, 116.35, 116.86, -.25, .01); // the head of the wall, up to the tiles
      kit.material = 'white'; f.slab(4.3, 5.2, 116.3, 119.7, -10.9, -9.2); kit.material = 'limeGrey'; f.slab(4.22, 5.28, 119.7, 119.85, -10.98, -9.12);
      for (const u of us) { kit.material = 'limeFaint'; poly(kit, f, [[u - .78, 116.5], [u + .78, 116.5], [u + .78, 117.05], [u, 117.6], [u - .78, 117.05]], -1.5, .03); kit.material = 'limeGrey'; for (const s of [-1, 1]) poly(kit, f, [[u, 117.58], [u + s * .86, 116.98], [u + s * .86, 117.08], [u, 117.7]], -1.6, .1); }
      // Slabs of pale stone on the bay, cut round its windows; below it a white-walled drive goes in under the house
      kit.material = 'limeTan';
      for (const [a, b] of [[0, 1.02], [2.18, 2.96]]) f.block(a, b, 110.35, 116.6, 0, .04);
      for (const [a, b] of [[110.35, 111.68], [113.2, 114.48], [116, 116.6]]) f.block(1.02, 2.18, a, b, 0, .04);
      kit.material = 'dark'; f.block(.2, 2.9, 107.55, 110.3, 0, .03); kit.material = 'limeAsh'; f.block(.3, 2.8, 107.6, 110.2, .03, .04); kit.material = 'limeSmoke'; f.block(.3, 2.8, 109.95, 110.2, .04, .05);
      if (detail > 1) return;
      kit.material = 'limeWarm'; for (let y = 110.9; y < 116.5; y += .62) for (const [a, b] of [[0, 1.02], [2.18, 2.96]]) f.block(a, b, y - .01, y + .01, .04, .045);
      kit.material = 'doorGreen'; f.slab(-.02, .08, 107.5, 116.6, .05, .15);
      kit.material = 'limeWarm'; for (const u of [us[0], us[2]]) f.block(u - .7, u + .7, 108.7, 108.8, 0, .1);
    } });
}

/** Upper half of nº 7: green shutters, a panelled door with its number left off, barred cellar lights. */
function seven(h: House): Front {
  const green = { frame: 'white', grid: [2, 2] as const };
  return made({ length: 9.14, floor: h.floor, tops: [112.3],
    holes: [roll(1.76, .47, 109.6, 111.05, 1, { rollerFinish: 'doorGreen', frame: 'doorGreen' }), door(3.7, .45, 107.05, 111.05, 'doorGreen'), roll(5.9, .48, 109.6, 111.05, .62, { rollerFinish: 'doorGreen', ...green })],
    more: { 2: [w(2.2, .48, 109.6, 111, green), w(4.6, .48, 109.6, 111, green), w(7, .48, 109.6, 111, green)] },
    look: { wall: 'limeFaint', band: 'limeWarm', wide: .12, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      cellar(kit, f, 1.76, .5, 107.75, 108.7, detail); cellar(kit, f, 5.9, .45, 107.55, 108.55, detail);
      kit.material = 'limeAsh'; f.slab(8.9, 9, 104.8, 112.2, .02, .12);
      if (detail > 1) return;
      kit.material = 'limeCream'; for (const u of [1.76, 5.9]) ears(f, u, .48, 109.6, 111.05); f.block(3.05, 4.35, 111.15, 111.35, 0, .09);
      kit.material = 'iron'; for (const s of [-1, 1]) for (const i of [-1, 0, 1]) f.block(3.7 + s * .22 + i * .05 - .01, 3.7 + s * .22 + i * .05 + .01, 108.2, 109.6, .0, .03);
    } });
}
/** Lower half: the same front with a full storey where the lane falls away. */
function lower(h: House): Front {
  const us = [1.4, 3.95], white = { frame: 'white', grid: [2, 2] as const };
  return made({ length: 7.82, floor: h.floor, tops: [108.9, 112.25],
    holes: [...us.map(u => w(u, .5, 106.1, 107.8, { frame: 'limeGrey', grid: [2, 2], rise: .14 })), ...us.map(u => roll(u, .5, 109.6, 111.05, .6, { rollerFinish: 'doorGreen', ...white }))],
    look: { wall: 'limeFaint', band: 'limeWarm', wide: .12, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      if (detail > 1) return;
      kit.material = 'iron'; for (const u of us) { for (let i = 0; i <= 6; i++) { const x = u - .47 + .94 * i / 6; f.slab(x - .012, x + .012, 106.1, 107.85, .01, .04); } for (const y of [106.3, 106.95, 107.6]) f.slab(u - .5, u + .5, y - .012, y + .012, .01, .05); }
      kit.material = 'limeCream'; for (const u of us) ears(f, u, .5, 109.6, 111.05);
    } });
}

/** A yard wall from point to point, with the spiked green fence of nº 25 on it where there is one. */
const yardWall = (kit: MeshKit, h: House, path: readonly P[], foot: number, top: number, colour: string, detail: number, fence = false) => {
  const c = h.outline!.reduce<P>((s, p) => [s[0] + p[0] / h.outline!.length, s[1] + p[1] / h.outline!.length], [0, 0]);
  for (let i = 0; i + 1 < path.length; i++) {
    const q = wallOf(kit, [path[i], path[i + 1], c], 0);
    kit.material = colour; q.slab(0, q.l, foot, top, -.12, .12); kit.material = 'limeAsh'; q.slab(-.05, q.l + .05, top, top + .1, -.17, .17);
    if (!fence) continue;
    kit.material = 'ironGreen'; rails(q, 0, q.l, top + .1, top + 1.2, 0, detail, .17); q.slab(-.05, .05, top + .1, top + 1.45, -.05, .05);
    if (!detail) for (let k = 1, n = Math.round(q.l / .34); k < n; k++) { const u = q.l * k / n; poly(kit, q, [[u - .045, top + 1.24], [u, top + 1.18], [u + .045, top + 1.24], [u, top + 1.4]], -.012, .012); }
  }
};

/** A wall between two yards with its openings, alike from both sides: leaf from, to, sill, head of the leaf, head of the opening. */
const gated = (kit: MeshKit, h: House, a: P, b: P, foot: number, top: number, colour: string, leaves: readonly (readonly [number, number, number, number, number])[], leaf = 'white') => {
  const c = h.outline!.reduce<P>((s, p) => [s[0] + p[0] / h.outline!.length, s[1] + p[1] / h.outline!.length], [0, 0]), q = wallOf(kit, [a, b, c], 0);
  let u = 0;
  for (const [from, to, sill, head, lintel] of leaves) {
    kit.material = colour; if (from > u) q.slab(u, from, foot, top, -.12, .12); q.slab(from, to, foot, sill, -.12, .12); if (lintel < top) q.slab(from, to, lintel, top, -.12, .12);
    kit.material = leaf; q.slab(from + .05, to - .05, sill, head, -.03, .03); kit.material = leaf === 'white' ? 'doorGreen' : 'limeGrey'; for (const x of [from, to - .05]) q.slab(x, x + .05, sill, head, -.05, .05);
    u = to;
  }
  kit.material = colour; if (u < q.l) q.slab(u, q.l, foot, top, -.12, .12);
  kit.material = 'limeGrey'; q.slab(-.05, q.l + .05, top, top + .07, -.17, .17);
};

/** House of plain planes: yellow foot, white above, two tall louvred screens and the glazed stair between them. */
function louvres(h: House): Front {
  const dark = { frame: 'iron', pane: 'plain' as const }, L = 10.54;
  return made({ length: L, floor: h.floor, tops: [109.75, 114.3], holes: [door(4.95, .72, 107.3, 109.6, 'iron', { glazed: true, fanlight: false }), w(5.1, .98, 109.95, 114.05, { ...dark, grid: [3, 6] })],
    more: { 1: [w(3.4, .28, 112.2, 112.75, { ...dark, grid: [1, 1] }), w(7.6, .28, 112.2, 112.75, { ...dark, grid: [1, 1] })], 3: [w(5.6, .4, 110.9, 112.5, { ...dark, grid: [2, 1] }), w(10.3, .35, 110.6, 113, { ...dark, grid: [1, 3] })] },
    look: { wall: 'white', band: 'limeGrey', wide: .04, frame: 'iron' },
    draw: ({ kit, f, side, around, detail }) => {
      kit.material = 'yellow'; around(0, L, 0, 2.4, .02); f.block(0, 4.1, h.foot - .3, 107.25, 0, .02); f.block(5.8, L, h.foot - .3, 107.25, 0, .02);
      for (const e of [1, 3]) { kit.material = 'yellow'; const q = side(e); q.block(0, q.l, h.foot - .3, 109.7, 0, .02); }
      for (const [a, b] of [[1.5, 2.9], [7.55, 9.35]]) {
        kit.material = 'limeGrey'; f.block(a - .1, b + .1, 109.6, 112.75, 0, .12); kit.material = 'dark'; f.block(a, b, 109.7, 112.65, .12, .13);
        kit.material = 'limeSmoke'; const n = detail > 1 ? 6 : 15; for (let i = 0; i < n; i++) { const y = 109.72 + 2.93 * i / n; f.slab(a, b, y, y + 2.93 / n * .62, .13, .24); }
      }
      kit.material = 'limeSmoke'; f.slab(4, 6.2, 109.65, 109.8, 0, .5); f.slab(4, 4.1, 109.8, 114.3, 0, .1); f.slab(6.1, 6.2, 109.8, 114.3, 0, .1);
      kit.material = 'limeAsh'; f.slab(4.1, 5.8, 106.95, 107.28, 0, .6);
      const g = side(1); for (const u of [4.2, 7.1]) sashOn(kit, g, u, .28, 115.1, 115.65, 'iron', 'white', 0, .04, 1);
      // Between this house and the steps: a sheet gate to the yard, then a yellow wall that turns in over the lower terrace
      gated(kit, h, [300.65, -398.35], [296.3, -399.3], 105.7, 109.5, 'yellow', [[.05, 4.4, 106, 109.5, 109.5]], 'limeSmoke');
      yardWall(kit, h, [[296.3, -399.3], [292.6, -400.1]], 104, 109.7, 'yellow', detail); yardWall(kit, h, [[292.6, -400.1], [292.6, -411.5]], 104, 107.9, 'limeAsh', detail);
      // The low yellow store against the far gable
      kit.material = 'yellow'; f.slab(L + .02, L + 1.9, 106.9, 110.4, -6.5, -.1); kit.material = 'limeSmoke'; f.slab(L + .45, L + 1.5, 107.3, 109.5, -.1, -.06); f.slab(L - .02, L + 1.95, 110.4, 110.5, -6.5, -.05);
    } });
}

/** What the two houses of Marco Preto share: three bays, a bowed iron balcony in the middle, stone frames. */
function yardFront(h: House, { length, party, us, belt, eave, colour, closed }: { length: number; /** the wall between the two */ party: number; us: readonly number[]; belt: number; eave: number; colour: string; closed: boolean }, yard: (kit: MeshKit, detail: number) => void): Front {
  const white = { frame: 'white', grid: [2, 2] as const };
  const win = (u: number, half: number, y0: number, y1: number, drop: number): Hole => closed ? roll(u, half, y0, y1, drop, { rollerFinish: 'white', ...white }) : w(u, half, y0, y1, white);
  return made({ length, floor: h.floor, tops: [belt, eave],
    holes: [win(us[0], .47, 102.95, 104.55, .45), door(us[1], .5, 102.3, 104.7, 'white', { glazed: true }), win(us[2], .47, 102.95, 104.55, .45), win(us[0], .5, 106, 107.65, 1), closed ? roll(us[1], .48, 105.35, 107.65, 1, { rollerFinish: 'white', ...white }) : w(us[1], .48, 105.35, 107.65, { frame: 'white', grid: [2, 3] }), win(us[2], .5, 106, 107.65, 1)],
    more: { [party]: [] },
    look: { wall: colour, band: 'limeAsh', wide: .17, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      line(kit, f, 'limeAsh', belt - .12, belt + .04, .06); line(kit, f, 'limeFaint', eave - .28, eave - .1, .12);
      kit.material = 'limeAsh'; for (const u of [0, length - .32]) f.block(u, u + .32, h.foot - .3, eave - .28, 0, .05);
      yard(kit, detail);
      kit.material = 'limeAsh'; const c = us[1]; f.slab(c - 1, c + 1, belt + .02, belt + .16, 0, .5);
      // The guard swells outwards at its foot
      kit.material = 'iron'; f.slab(c - .98, c + .98, 106.2, 106.25, .42, .47); for (const s of [-1, 1]) { f.slab(c + s * .97 - .02, c + s * .97 + .02, 106.2, 106.25, 0, .45); }
      const n = detail ? 5 : 15; for (let i = 0; i <= n; i++) { const u = c - .97 + 1.94 * i / n; f.slab(u - .012, u + .012, 105.75, 106.2, .43, .455); f.slab(u - .012, u + .012, 105.3, 105.78, .5, .53); }
      f.slab(c - .98, c + .98, 105.72, 105.76, .43, .54);
      if (detail > 1) return;
      kit.material = 'limeAsh'; for (const u of [us[0], us[2]]) for (const y of [102.68, 105.74]) f.block(u - .74, u + .74, y, y + .1, 0, .12);
      kit.material = 'doorGreen'; f.slab(length - .1, length - .02, h.foot, eave, .04, .14);
    } });
}
const orange = (h: House): Front => yardFront(h, { length: 9.54, party: 1, us: [2.47, 4.75, 7.1], belt: 105.25, eave: 108.45, colour: 'orange', closed: true }, (kit, detail) => yardWall(kit, h, [[272.9, -421.5], [266, -421.5], [264.6, -418.5], [263.6, -416], [263.35, -412.5]], 98.5, 102.1, 'orange', detail, true));
const plum = (h: House): Front => yardFront(h, { length: 10.54, party: 7, us: [2.06, 4.5, 7], belt: 105.25, eave: 108.1, colour: 'limePlum', closed: false }, (kit, detail) => { yardWall(kit, h, [[263.6, -412.3], [264.75, -412], [264.8, -408], [266.4, -406.4], [267.1, -402]], 97.5, 101.3, 'limeGrey', detail); yardWall(kit, h, [[261.3, -411.2], [260.9, -406.5]], 96.5, 101, 'limeOld', detail); yardWall(kit, h, [[260.9, -406.5], [260.8, -401.6]], 95, 100.2, 'limeOld', detail); });

/** Flats of the corner: stone foot, white floors with few openings, balconies thrown out at two corners, a roof terrace. */
function flats(h: House): Front {
  const L = 16.5, axes = [5.43, 10.5, 13.95], levels = [105.05, 108, 110.9, 113.75], steel = { frame: 'iron', grid: [2, 1] as const, balcony: 'iron' as const, flush: true };
  const east = (u: number, half: number): Hole[] => levels.slice(2).map(y => w(u, half, y + 1.35, y + 2.35, { frame: 'limeGrey', grid: [half > .4 ? 2 : 1, 1] }));
  const wide = (u: number, half: number): Hole[] => levels.map(y => w(u, half, y + .08, y + 2.25, { frame: 'limeGrey', pane: 'plain', grid: [4, 1] }));
  const byLevel = (...lists: Hole[][]) => lists[0].flatMap((_, i) => lists.map(l => l[i]));
  return made({ length: L, floor: h.floor, tops: [108, 110.9, 113.75, 117.2],
    holes: [w(5.43, .62, 106.5, 107.4, { frame: 'limeGrey', grid: [2, 1] }), door(9.35, 1.1, 105.1, 107.45, 'limeGrey', { glazed: true, fanlight: false }), ...[[108.55, 110.35], [111.45, 113.25], [114.35, 116.05]].flatMap(([a, b]) => axes.map(u => w(u, .6, a, b, steel)))],
    more: { 3: byLevel(wide(2.6, 1.7), wide(10.6, 2.6)), 4: byLevel(east(3, .6), east(5.2, .24), east(8.15, .55)) },
    look: { wall: 'limeFaint', band: 'limeGrey', wide: .05, frame: 'limeGrey' },
    draw: ({ kit, f, side, around, detail }) => {
      const e = side(4), s = side(3);
      kit.material = 'limeTan'; around(0, L, -.6, 2.95, .04); e.block(0, e.l, h.foot - .5, 108, 0, .04);
      for (const [u, half] of [[3, .6], [5.2, .24], [8.15, .55]]) { sashOn(kit, e, u, half, 106.4, 107.4, 'limeGrey', 'limeTan', .04, .05, half > .4 ? 2 : 1); if (u < 8) sashOn(kit, e, u, half, 103.6, 104.6, 'limeGrey', 'limeTan', .04, .05, half > .4 ? 2 : 1); }
      if (detail < 1) { kit.material = 'limeWarm'; for (let y = 102.6; y < 107.9; y += .46) { e.block(0, e.l, y - .008, y + .008, .04, .045); if (y > 105.2) for (const [a, b] of [[0, 4.6], [6.3, 8], [10.7, L]]) f.block(a, b, y - .008, y + .008, .04, .045); } }
      // Roof edge, seen from the street as a plain line
      for (const i of [0, 1, 2, 3, 4]) { const q = side(i); kit.material = 'limeFaint'; q.slab(0, q.l, 117.2, 117.8, -.22, 0); kit.material = 'limeGrey'; q.slab(0, q.l, 117.8, 117.88, -.26, .05); }
      // Balconies over the lower street: a deep stack on the south-east corner, a shallower one to the west, three on the north-east
      const shelf = (q: Wall, a: number, b: number, y: number, out: number) => { kit.material = 'white'; q.slab(a, b, y - .22, y, .01, out); if (detail > 1) return; kit.material = 'limeSmoke'; for (const r of [.25, .48, .71, .94]) { q.slab(a + .04, b - .04, y + r - .016, y + r + .016, out - .07, out - .04); for (const u of [a + .04, b - .07]) q.slab(u, u + .03, y + r - .016, y + r + .016, .05, out - .05); } const n = Math.round((b - a) / 1.2); for (let i = 0; i <= n; i++) { const u = a + .04 + (b - a - .1) * i / n; q.slab(u, u + .035, y, y + .96, out - .08, out - .04); } };
      for (const y of levels) { shelf(s, 7.4, 14.6, y, 3); shelf(s, .5, 4.9, y, 2.5); }
      kit.material = 'timber'; s.slab(7.3, 14.7, 116.4, 116.5, .01, 3.1); kit.material = 'limeGrey'; s.slab(7.25, 14.75, 116.5, 116.65, .01, 3.15); kit.material = 'limeFaint'; s.slab(.4, 5, 116.7, 116.9, .01, 2.55); s.slab(5.3, 7, 102, 117.2, .01, .5);
      for (const y of levels.slice(1)) shelf(e, 7.5, 11.8, y, 1.3);
      kit.material = 'limeFaint'; e.slab(7.45, 11.85, 116.65, 116.9, .01, 1.35); kit.material = 'limeGrey'; for (const u of [7.5, 8.9, 10.3, 11.72]) e.slab(u, u + .07, 113.75, 116.65, 1.2, 1.27); kit.material = 'glass'; e.panel(7.6, 11.7, 114.75, 116.55, 1.24);
      // Along Marco Preto: sheets beside the garages, then the white parapet of the car park
      yardWall(kit, h, [[262.3, -426.4], [261.9, -421.8]], 100.6, 103.35, 'limeCream', detail); yardWall(kit, h, [[261.9, -421.8], [261.85, -416]], 99.6, 102.85, 'white', detail); yardWall(kit, h, [[261.85, -416], [261.3, -411.2]], 98.6, 102.5, 'white', detail);
      // The lowest rooms give on their balconies too; garages under them
      for (const [u, half, n] of [[2.6, 1.7, 3], [10.6, 2.6, 4]] as const) sashOn(kit, s, u, half, 105.13, 107.3, 'limeGrey', 'white', 0, .05, n);
      kit.material = 'limeSmoke'; for (const [a, b] of [[7.8, 10.4], [10.8, 13.8]]) { s.block(a, b, 101.95, 104.4, 0, .05); if (detail < 1) { kit.material = 'limeDark'; for (let y = 102.15; y < 104.4; y += .2) s.block(a, b, y - .01, y + .01, .05, .06); kit.material = 'limeSmoke'; } }
    } });
}

/** White terrace over an open garage; the stair climbs to it from the gate of nº 8. */
function deck(h: House): Front {
  const L = 8.65;
  return made({ length: L, floor: h.floor, tops: [111.35], holes: [], more: { 1: [], 2: [], 3: [], 4: [], 5: [] }, look: { wall: 'white', band: 'limeGrey', wide: .05, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      kit.material = 'limeSmoke'; f.block(.2, 2.1, 107.1, 109.9, 0, .03); kit.material = 'dark'; f.block(.3, 2, 107.1, 109.8, .03, .04);
      // The court of nº 8 behind a tall white wall with two doors; across the drive a blind one
      gated(kit, h, [318.95, -396.35], [323, -396.5], 107.3, 111.8, 'white', [[.5, 1.4, 108.15, 110.35, 110.95], [2.75, 3.6, 108.15, 110.35, 110.95]]);
      yardWall(kit, h, [[314.15, -397.3], [314.6, -404.6]], 106.3, 111.85, 'white', detail);
      kit.material = 'white'; const n = 16; for (let i = 0; i < n; i++) f.slab(2.4, 3.8, 107.2, 111.35 - (i + 1) * .19, .4 * i, .4 * (i + 1));
      kit.material = 'white'; rails(f, 0, 2.35, 111.35, 112.3, -.08, detail); rails(f, 3.85, L, 111.35, 112.3, -.08, detail); const q = side(5); rails(q, 0, q.l, 111.35, 112.3, -.08, detail);
      if (detail < 2) for (const u of [2.42, 3.78]) for (let i = 0; i < n; i += 2) { const y = 111.35 - (i + 1) * .19; f.slab(u - .015, u + .015, y, y + .9, .4 * i + .1, .4 * i + .13); poly(kit, f, [[u - .02, y + .86], [u + .02, y + .86], [u + .02, y + .9], [u - .02, y + .9]], .4 * i, .4 * i + .8); }
    } });
}
/** Masonry without an opening. */
const blank = (wall: string, top: number) => (h: House): Front => { const [a, b] = h.outline!; return made({ length: Math.hypot(b[0] - a[0], b[1] - a[1]), floor: h.floor, tops: [top], holes: [], more: { 1: [], 2: [], 3: [] }, look: { wall }, draw: () => {} }); };

const make: Record<number, (h: House) => Front> = { [GABLETS]: gablets, [SEVEN]: seven, [LOWER]: lower, [LOUVRES]: louvres, [ORANGE]: orange, [PLUM]: plum, [FLATS]: flats, [DECK]: deck, [POOL]: blank('limeAsh', 105), [LEAN]: blank('limeFaint', 91.3) };
export function castelo573(h: House, look: Look): Look {
  if (!make[h.seed] || !done(h) || h.front) return look;
  const own = { ...dress(h, look, make[h.seed](h)), seam: undefined, parapet: undefined };
  return h.seed === LOUVRES ? { ...own, openEaves: undefined, roof: { ...own.roof, over: .05 } } : own;
}
