import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { line, type Wall } from './saragoca510.ts';
import { arched, bow, front, hood, poly, rails } from './bandeira540.ts';
import { plan, rise, turned } from './surveyKit.ts';

// Rua de Tomar, 2026 (ticket 585): the west side, from the aqueduct end up to the park.
// Panoramas of June 2026, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-de-tomar/README.md
// Along a wall in metres from its left end; heights are over the sea.

const WHITE = 2088908766, PALE = 806070561, FRIEZE = 441619621, BRICK = 1071857698, YELLOW = 1500837936, SHUTTERS = 511543478, PLAIN = 1598511533, BALCONY = 405669377;
const GLASS = 1828397597, ANNEX = 1276435713, TERRACE = 218618964, SHED = 1814290062;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [WHITE]: [610.8, 143.9, 4], [PALE]: [598.9, 161.2, 4], [FRIEZE]: [581.2, 179.9, 4], [BRICK]: [565.2, 196.3, 4], [YELLOW]: [553.8, 212.7, 4], [SHUTTERS]: [547, 216.4, 4], [PLAIN]: [543.6, 224, 4], [BALCONY]: [537.9, 229.3, 4],
  [GLASS]: [572.9, 148.5, 6], [ANNEX]: [588.9, 142.1, 6], [TERRACE]: [557.9, 173.5, 6], [SHED]: [798.2, 83.2, 4],
};
/** The plan brings three houses of the row two metres into the pavement; photographs and laser have the row in one line. */
const ROW: Record<number, P[]> = {
  [YELLOW]: [[552, 210.9], [557.6, 205.6], [549.7, 198.2], [544.2, 203.6]],
  [PLAIN]: [[542.05, 222.45], [547, 216.4], [539.2, 209.1], [533.7, 214.6]],
  [BALCONY]: [[536.6, 228], [542.05, 222.45], [533.7, 214.6], [528.3, 220.1]],
};
/** Behind the thirteenth metre the house with the frieze is a terrace. */
const FRIEZE_BODY: P[] = [[581.2, 179.9], [588.9, 171.7], [579.57, 162.65], [571.67, 171.07]];
const body = (seed: number) => ROW[seed] ?? (seed === FRIEZE ? FRIEZE_BODY : undefined);
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && starts(h.outline, ...p); };
const done = (h: House) => { const b = body(h.seed); return b ? starts(h.outline, b[0][0], b[0][1], 4) && h.outline![1][0] === b[1][0] && h.outline![2][0] === b[2][0] : known(h); };
export const tomar585Seeds = Object.keys(PLOTS).map(Number);

export function tomarPlot(h: House): House {
  if (!known(h) || h.lidar?.compound) return h;
  const r = body(h.seed) ?? h.outline!, k = plan(r), c: P = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups: [slopes.map((_, i) => i)], ...more } });
  /** Two slopes, one up from the street and one up from the yard. */
  const pair = (street: number, yard: number, by: number, ridge: number, caps?: CompoundRoof['caps']) => roof(Math.min(street, yard), ridge, [rise(r[0], [r[0], r[1]], c, street, by), rise(r[0], [r[2], r[3]], c, yard, by)], caps ? { caps } : {});
  const own = { ...h, outline: r, front: undefined };
  switch (h.seed) {
    case WHITE: return { ...own, floors: 2, lidar: roof(97.5, 100.8, [k.pitch(97.9, 3), k.pitch(99.6, .3), rise(r[0], [r[2], r[3]], c, 98, .7)], { caps: [{ ring: k.box(1.7, 3.95, .3, 3.2), plane: [0, 0, 100.25] }, { ring: k.box(7.7, 9.95, .3, 3.2), plane: [0, 0, 100.25] }, { ring: k.box(4.3, 7.6, 5, 8.5), plane: [0, 0, 100.45] }] }) };
    case PALE: return { ...own, floors: 2, lidar: pair(98.65, 98.5, .57, 102) };
    case FRIEZE: return { ...own, floors: 1, lidar: roof(94, 96.6, [k.pitch(94.35, 0, .52), k.pitch(93.9 + .6 * k.l, 0, -.6), [0, 0, 96.6]]) };
    case BRICK: return { ...own, floors: 1, lidar: pair(92.5, 92.5, .58, 95.6) };
    case YELLOW: return { ...own, lidar: pair(93.35, 93.5, .48, 96.1, [{ ring: k.box(1.6, 4.9, .9, 5.9), plane: k.pitch(94.85, .18) }, { ring: k.box(1.6, 4.9, 6.1, 11), plane: k.pitch(96.95, -.18) }]) };
    case SHUTTERS: return { ...own, lidar: pair(93.5, 93.4, .52, 96.2) };
    case PLAIN: return { ...own, lidar: pair(93.35, 93.5, .48, 96.1, [{ ring: k.box(1.5, 5, 1.3, 5.2), plane: k.pitch(95.5, .17) }]) };
    case BALCONY: return { ...own, lidar: pair(93.35, 93.4, .48, 96, [{ ring: k.box(1.2, 4.9, 7.6, 10.8), plane: [0, 0, 95.5] }]) };
    // Modern houses of the yards: flat decks at the levels of the laser.
    case GLASS: return { ...own, floors: 2, lidar: roof(92.55, 93.7, [[0, 0, 92.55]], { finish: 'gravel', caps: [{ ring: turned([[578.5, 142.7], [584.3, 136.9], [588.1, 140.3], [582.7, 146]]), plane: [0, 0, 93.7] }, { ring: turned([[573.4, 148.5], [577.6, 144.1], [581.2, 147.3], [577.1, 151.8]]), plane: [0, 0, 93.1], finish: 'slate' }, { ring: turned([[582.8, 146.2], [588, 140.8], [589, 141.7], [584.2, 147.2]]), plane: [0, 0, 91.2], sunken: true }] }) };
    case ANNEX: return { ...own, floors: 2, lidar: roof(92.9, 92.9, [[0, 0, 92.9]], { finish: 'gravel', caps: [{ ring: turned([[593.9, 136.35], [597.3, 139.25], [595.4, 141.4], [592, 138.3]]), plane: [0, 0, 89.65], sunken: true }] }) };
    case TERRACE: return { ...own, floors: 2, lidar: roof(91, 91, [[0, 0, 91]], { finish: 'gravel', caps: [{ ring: turned([[554.9, 177.3], [546.1, 186.3], [551.1, 190.8], [560.1, 181.2]]), plane: [0, 0, 89.9], sunken: true }] }) };
    // A low shed in the trees of the park.
    case SHED: return { ...own, floor: 95.5, floors: 1, lidar: pair(98.1, 98.05, .33, 99.1) };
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
/** A street door, an opening of the wall like the windows. Openings of a storey are listed from left to right: one out of turn is dropped. */
const door = (u: number, half: number, y0: number, y1: number, colour: string, more: Partial<Hole> = {}): Hole => ({ ...d(u, half, y1, { colour, fanlight: true, entryLeaf: 'lowFanlight', ...more }), y0, surveyedEntry: true });
/** The painted foot of a wall stops at its doors. */
const footing = (kit: MeshKit, f: Wall, colour: string, y0: number, y1: number, by: number, u?: number, half = 0) => {
  kit.material = colour; if (u === undefined) { f.block(0, f.l, y0, y1, 0, by); return; } f.block(0, u - half, y0, y1, 0, by); f.block(u + half, f.l, y0, y1, 0, by);
};
/** A door drawn on the wall itself, at the head of its own stair. */
const leafOn = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, colour: string, trim: string, { glass, wide = .2 }: { glass?: readonly [number, number]; wide?: number } = {}) => {
  kit.material = trim; f.block(u - half - wide, u + half + wide, y0, y1 + wide, 0, .05); f.slab(u - half - wide, u + half + wide, y0 - .6, y0, 0, .16);
  kit.material = colour; f.block(u - half, u + half, y0, y1, .05, .08);
  kit.material = trim; f.block(u - .012, u + .012, y0, glass ? glass[0] : y1, .08, .095);
  if (glass) { kit.material = 'glass'; f.panel(u - half + .08, u + half - .08, glass[0] + .05, glass[1], .09); kit.material = 'iron'; for (const s of [-.5, 0, .5]) f.block(u + s * half - .012, u + s * half + .012, glass[0] + .05, glass[1], .09, .1); }
};
/** A window drawn on masonry that is itself drawn: gables over the front. */
const sashOn = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, frame: string, trim: string, at = 0, wide = .16) => {
  kit.material = trim; f.block(u - half - wide, u + half + wide, y0 - wide, y1 + wide, at, at + .05);
  kit.material = frame; f.block(u - half, u + half, y0, y1, at + .05, at + .07);
  kit.material = 'glass'; const top = y1 - (y1 - y0) * .28;
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [u - half + .06, u - .04] : [u + .04, u + half - .06]; f.panel(a, b, y0 + .06, top - .04, at + .08); f.panel(a, b, top + .03, y1 - .06, at + .08); }
};
const grid = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, trim: string) => {
  kit.material = trim; f.block(u - half - .12, u + half + .12, y0 - .1, y1 + .1, 0, .05);
  kit.material = 'dark'; f.block(u - half, u + half, y0, y1, .05, .06); kit.material = 'iron'; for (let i = 1; i < 6; i++) { const x = u - half + 2 * half * i / 6; f.block(x - .014, x + .014, y0, y1, .06, .08); }
};
const mass = (kit: MeshKit, ring: P[], y0: number, y1: number) => { const at = (y: number) => turned(ring).map(([x, z]) => new Vector3(x, y, z)); kit.loft(at(y0), at(y1), [true, true]); };
/** Garden wall of the street: what stands between two houses, along the line of the front. */
const pier = (kit: MeshKit, f: Wall, u: number, y0: number, y1: number, out: number, colour: string, half = .24) => {
  kit.material = colour; f.slab(u - half, u + half, y0, y1, out - half, out + half); f.slab(u - half - .07, u + half + .07, y1, y1 + .12, out - half - .07, out + half + .07); f.slab(u - half * .5, u + half * .5, y1 + .12, y1 + .38, out - half * .5, out + half * .5);
};
/** Lines and corner strips shared by the four houses of the row. */
const rowLines = (kit: MeshKit, f: Wall, foot: number, plinth: number, stone: string, strips: string, u: number, half: number) => {
  footing(kit, f, stone, foot, plinth, .05, u, half + .2);
  line(kit, f, strips, 92.45, 92.6, .07); line(kit, f, strips, 93, 93.15, .14); line(kit, f, strips, 93.15, 93.3, .24);
  kit.material = strips; for (const u of [0, f.l - .3]) f.block(u, u + .3, plinth, 92.45, 0, .05);
};

/** White villa: wavy cornice with two glass boxes over it, windows in pairs, a white garden fence. */
function white(h: House): Front {
  // Two lights with a white post between them
  const tall = (u: number): Hole => w(u, .93, 93.75, 96.15, { frame: 'white', grid: [4, 3], balcony: 'iron', flush: true });
  const low = (u: number): Hole => w(u, .93, 90.75, 92, { frame: 'white', grid: [4, 2] });
  return made({ length: 11.96, floor: h.floor, tops: [93.1, 97.5],
    holes: [low(2.67), door(5.75, .6, 89, 92, 'limeGrey'), low(8.8), tall(2.67), arched(5.72, .62, 93.55, 96, .58, { frame: 'white', grid: [2, 3], balcony: 'iron', flush: true }), tall(8.8)],
    more: { 3: [w(2.75, .32, 94.1, 96, { frame: 'limeGrey', grid: [1, 1] }), w(6.35, .36, 93.9, 95.9, { frame: 'limeGrey', grid: [1, 2] }), w(6.4, .38, 90.4, 91.7, { frame: 'limeGrey', grid: [1, 1] })] },
    look: { wall: 'limeIce', band: 'limeOld', wide: .15, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const l = f.l, c = 5.75, arc = bow(c, 1.95, 97.25, .62, detail > 1 ? 4 : 10);

      kit.material = 'timberDark'; f.slab(.35, l - .35, 97.4, 99.75, -.8, -.03);
      if (detail < 2) for (let u = .6; u < l - .4; u += .5) f.slab(u - .02, u + .02, 97.5, 99.75, -.03, .01);
      for (const u of [2.82, 8.82]) { kit.material = 'timberDark'; f.slab(u - 1.16, u + 1.16, 97.45, 100.35, -2.9, .02); kit.material = 'glass'; f.panel(u - 1.07, u + 1.07, 97.6, 100.25, .04); }
      kit.material = 'white'; poly(kit, f, [...arc], -.4, .04);
      for (const [y, t, by] of [[96.65, .14, .1], [97.1, .16, .24], [97.26, .22, .38]] as const) {
        kit.material = 'white'; f.block(0, c - 1.9, y, y + t, 0, by); f.block(c + 1.9, l, y, y + t, 0, by); hood(kit, f, c, 1.9, y, .6, t, by, detail > 1 ? 4 : 10);
      }
      const s = side(3); kit.material = 'white'; s.block(s.l - .6, s.l, 97.1, 97.48, 0, .3);
      kit.material = 'timberDark'; s.slab(2.1, 3.1, 96.9, 99.4, -.1, .25); kit.material = 'glass'; s.panel(2.2, 3, 97, 99.3, .26);
      // The fence: a low wall, white sheets with spikes, the gate before the door, a blind wall on the corner
      const out = 2.7, foot = 88; kit.material = 'white';
      for (const [a, b] of [[-3.5, 4.35], [6.8, 16]]) { f.slab(a, b, foot, 89.65, out - .12, out + .12); f.slab(a, b, 89.7, 90.75, out - .02, out + .02); kit.material = 'white'; if (detail < 2) rails(f, a, b, 89.65, 90.95, out + .05, detail); }
      f.slab(-6.2, -3.5, 88.9, 90.7, out - .03, out + .03); f.slab(16, 20, foot, 90.9, out - .12, out + .12);
      for (const u of [-6.3, -3.5, 4.6, 6.55]) pier(kit, f, u, foot, 91.1, out, 'limeFaint');
      kit.material = 'white'; f.slab(4.85, 6.3, 89.05, 89.9, out - .02, out + .02); rails(f, 4.85, 6.3, 89.05, 91.1, out, detail);
      if (detail > 1) return;
      kit.material = 'limeOld'; for (const u of [2.67, 8.8]) { f.block(u - .1, u + .1, 93.75, 96.15, 0, .05); f.block(u - .1, u + .1, 90.75, 92, 0, .05); }
      hood(kit, f, 5.72, .62, 96, .58, .2, .09); f.block(5.55, 5.9, 96.75, 97.05, 0, .16);
      for (const u of [2.67, 8.8]) { f.block(u - 1.1, u + 1.1, 93.45, 93.62, 0, .14); f.block(u - 1.08, u + 1.08, 96.3, 96.45, 0, .1); }
      f.slab(4.75, 6.7, 93.25, 93.45, 0, .4); kit.material = 'iron'; rails(f, 4.8, 6.65, 93.45, 94.4, .36, detail);
    } });
}

/** Three-storey house with its gable to the garden: round-headed lights below, straight ones above, the door up a stair at the side. */
function pale(h: House): Front {
  const us = [3.3, 5.85, 8.68, 11.13], round = (u: number): Hole => arched(u, .46, 90.45, 91.75, .44, { frame: 'white', grid: [2, 2] }), tall = (u: number): Hole => w(u, .47, 94.05, 95.85, { frame: 'white', grid: [2, 2] });
  return made({ length: 14.23, floor: h.floor, tops: [93.3, 98.5], holes: [...us.map(round), ...us.map(tall)],
    more: { 3: [round(2.9), round(8.65), tall(2.8), tall(8.7), w(5.7, .44, 93.5, 96.1, { frame: 'white', grid: [2, 3], balcony: 'iron', flush: true })], 1: [w(5.9, .5, 95.35, 95.85, { frame: 'limeGrey', grid: [1, 1] })] },
    look: { wall: 'limeIce', band: 'limeWarm', wide: .18, frame: 'white' },
    draw: ({ kit, side, f, detail }) => {
      const s = side(3), n = side(1);
      for (const q of [f, s]) {
        kit.material = 'white'; q.block(0, q.l, h.foot - .5, 89.55, 0, .12);
        line(kit, q, 'white', 89.5, 89.62, .17); line(kit, q, 'white', 88.75, 88.85, .15); line(kit, q, 'white', 93.02, 93.17, .12); line(kit, q, 'white', 93.72, 93.84, .07); if (q === f) line(kit, q, 'white', 96.9, 97.05, .1);
        kit.material = 'white'; for (const u of [0, q.l - .75]) { q.block(u, u + .75, 93.1, 97, 0, .06); for (let y = 89.65, i = 0; y < 93; y += .42, i++) if (detail < 2) q.block(u, u + .75, y, y + .37, 0, .09); }
      }
      for (const [y, by] of [[97.55, .12], [97.85, .26], [98.15, .42]]) line(kit, f, 'white', y, y + .2, by);
      leafOn(kit, s, 5.75, .55, 89.55, 92.1, 'white', 'limeWarm', { glass: [91.95, 92.05] });
      sashOn(kit, s, 5.9, .42, 97.2, 99.3, 'white', 'limeWarm'); sashOn(kit, n, 5.9, .45, 99.05, 99.5, 'limeGrey', 'white', 0, .05);
      kit.material = 'white'; for (const q of [s, n]) for (const e of [-1, 1]) for (const [dy, t, by] of [[0, .22, .3], [-.75, .12, .08]] as const) { const m = q.l / 2, y = (u: number) => 98.5 + .57 * u + dy; poly(kit, q, [[m + e * m, y(0) - t], [m, y(m) - t], [m, y(m)], [m + e * m, y(0)]], 0, by); }
      // The stair to the door climbs along the wall from the street
      kit.material = 'stoneOld'; s.slab(4.7, 6.9, 87.8, 89.5, 0, 1.5); for (let i = 0; i < 7; i++) s.slab(6.9 + i * .32, 7.22 + i * .32, 87.8, 89.5 - (i + 1) * .17, 0, 1.3); kit.material = 'iron'; rails(s, 4.7, 6.9, 89.5, 90.4, 1.45, detail);
      // Street side of the garden: a dark gate next door, then piers, railings and the gate of the house
      kit.material = 'slate'; f.slab(-14.4, -9.45, 87.1, 89.85, -.05, .02); kit.material = 'limeOld'; f.slab(-9.4, -9, 87.2, 90.5, -.5, .1);
      for (const [a, b] of [[-8.3, -6.3], [-3.5, -.9]]) { kit.material = 'white'; f.slab(a, b, 87.3, 89.4, -.35, -.05); kit.material = 'white'; rails(f, a, b, 89.4, 90.55, -.2, detail); }
      for (const u of [-8.6, -6.25, -3.6, -.7]) pier(kit, f, u, 87.3, 90.95, -.2, 'limeWarm', .27);
      kit.material = 'white'; rails(f, -5.95, -3.9, 88.2, 90.5, -.2, detail);
      if (detail > 1) return;
      kit.material = 'limeWarm';
      for (const [q, list] of [[f, us], [s, [2.9, 8.65]]] as const) for (const u of list) { hood(kit, q, u, .46, 91.75, .44, .22, .09); q.block(u - .72, u + .72, 90.22, 90.42, 0, .2); for (const v of [-.5, .5]) q.block(u + v - .09, u + v + .09, 90, 90.22, 0, .14); }
      for (const [q, list] of [[f, us], [s, [2.8, 8.7]]] as const) for (const u of list) { q.block(u - .74, u + .74, 93.86, 94.02, 0, .17); q.block(u - .6, u + .6, 93.15, 93.84, 0, .06); hood(kit, q, u, .6, 95.95, .12, .1, .09, 4); kit.material = 'white'; q.block(u - .32, u + .32, 93.42, 93.52, .06, .1); kit.material = 'limeWarm'; }
      hood(kit, s, 5.75, .5, 92.12, .5, .2, .09);
    } });
}

/** One storey and an attic under a clipped gable; a red and white frieze runs round the house. */
function frieze(h: House): Front {
  const iron = { frame: 'iron', grid: [2, 2] as const }, L = 11.25;
  const length = Math.hypot(FRIEZE_BODY[1][0] - FRIEZE_BODY[0][0], FRIEZE_BODY[1][1] - FRIEZE_BODY[0][1]);
  return made({ length, floor: h.floor, tops: [94], holes: [w(2.36, .5, 89.4, 91.3, iron), door(L / 2, .56, 87.65, 91.2, 'iron'), w(8.45, .5, 89.4, 91.3, iron)],
    more: { 3: [w(2.35, .4, 89.6, 91.5, iron), w(5.95, .36, 89.6, 91.5, iron), w(9.6, .5, 89.6, 91.6, iron)], 1: [w(8.9, .4, 88.9, 90.6, iron)] },
    look: { wall: 'limeOld', band: 'limeTan', wide: .24, frame: 'iron' },
    draw: ({ kit, f, side, detail }) => {
      const c = L / 2;
      // The roof looks over the wall on timber brackets
      const edge: [number, number][] = [[-.95, 93.86], [4.33, 96.62], [6.92, 96.62], [12.2, 93.5]], over = (up: number, dn: number, d0: number, d1: number) => { for (let i = 0; i < 3; i++) { const [a, b] = [edge[i], edge[i + 1]]; poly(kit, f, [[a[0], a[1] - dn], [b[0], b[1] - dn], [b[0], b[1] + up], [a[0], a[1] + up]], d0, d1); } };
      kit.material = 'timber'; over(-.05, .16, -.3, .95); kit.material = 'slate'; over(.1, .05, -.35, 1);
      kit.material = 'limeOld'; poly(kit, f, [[0, 93.9], [length, 93.9], [7, 96.5], [4.3, 96.5]], -.3, .02);
      sashOn(kit, f, c - .7, .42, 93.05, 94.5, 'iron', 'limeTan', .02); sashOn(kit, f, c + .7, .42, 93.05, 94.5, 'iron', 'limeTan', .02);

      for (const e of [0, 1, 3]) {
        const q = side(e);
        footing(kit, q, 'limeTan', h.foot - .5, 88.65, .07, e ? undefined : c, .8);
        line(kit, q, 'limeFaint', 92.12, 92.22, .07); line(kit, q, 'rust', 92.22, 92.58, .05); line(kit, q, 'limeFaint', 92.58, 92.86, .12);
        // The scroll of the frieze, kept to a wave of small leaves
        if (detail < 1) { kit.material = 'limeFaint'; for (let u = .25, i = 0; u < q.l - .2; u += .3, i++) { const y = i % 2 ? 92.34 : 92.46; poly(kit, q, [[u - .16, y], [u, y - .07], [u + .16, y], [u, y + .07]], .05, .065); } }
        kit.material = 'limeOld'; for (const u of [0, q.l - .6]) q.block(u, u + .6, 88.65, 92.12, 0, .05);
      }
      // A small gable over each side wall
      for (const [e, u, y0, y1] of [[1, 6.2, 91.75, 93.7], [3, 6, 93.1, 94.9]] as const) {
        const q = side(e), low = e === 1 ? 91.5 : 92.9;
        kit.material = 'limeOld'; q.slab(u - 1.2, u + 1.2, low, 95, -2.4, .15);
        kit.material = 'slate'; for (const s of [-1, 1]) poly(kit, q, [[u, 95.6], [u + s * 1.75, 94.75], [u + s * 1.75, 94.9], [u, 95.75]], -2.6, .8);
        kit.material = 'limeOld'; poly(kit, q, [[u - 1.2, 95], [u + 1.2, 95], [u, 95.55]], -2.4, .15);
        sashOn(kit, q, u, .42, y0, y1, 'iron', 'limeTan', .15, .1);
      }
      kit.material = 'limeAsh'; mass(kit, [[571.67, 171.07], [579.57, 162.65], [575.7, 158.9], [567.5, 167.2]], h.foot - .5, 88.65);
      for (const u of [2.36, 8.45]) grid(kit, f, u, .42, 87.9, 88.28, 'limeTan');
      if (detail > 1) return;
      kit.material = 'timber'; for (const u of [.15, 2, 4.2, 7.1, 9.2, 11]) { const y = u < 4.3 ? 94.3 + .52 * u : u > 7 ? 93.9 + .6 * (L - u) : 96.45; f.slab(u - .07, u + .07, y - .95, y - .1, 0, .12); poly(kit, f, [[u - .06, y - .3], [u + .06, y - .3], [u + .06, y - .17], [u - .06, y - .17]], .1, .85); }
      kit.material = 'limeTan'; for (const u of [2.36, 8.45]) { f.block(u - .78, u + .78, 89.12, 89.34, 0, .16); f.block(u - .66, u + .66, 91.5, 91.72, 0, .1); } f.block(c - 1.35, c + 1.35, 92.86, 92.98, .02, .16); f.block(c - .72, c + .72, 91.35, 91.72, 0, .1);
    } });
}

/** White house with brick heads and brick courses on its corners; tiles set as lozenges; a gable over the middle. */
function brick(h: House): Front {
  const white = { frame: 'white', grid: [2, 2] as const }, mid = 7;
  return made({ length: 13.86, floor: h.floor, tops: [92.5], holes: [arched(2.3, .4, 88.3, 90.1, .14, white), arched(5.4, .5, 88.3, 90.1, .16, white), arched(8.5, .5, 88.3, 90.1, .16, white), door(11.65, .6, 86.77, 90.2, 'doorGreen', { rise: .08 })],
    look: { wall: 'white', band: 'limeOld', wide: .16, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const l = f.l;
      for (const e of [0, 1, 3]) footing(kit, side(e), 'limeTan', h.foot - .5, 87.4, .07, e ? undefined : 11.65, .76);
      kit.material = 'white'; f.slab(mid - 3.55, mid + 3.55, 91.9, 93.25, -4.2, .05); poly(kit, f, [[mid - 3.55, 93.2], [mid + 3.55, 93.2], [mid, 95.05]], -4.2, .05);
      for (const s of [-1, 1]) { kit.material = 'timber'; poly(kit, f, [[mid, 95.12], [mid + s * 4.5, 92.77], [mid + s * 4.5, 92.87], [mid, 95.22]], -.3, .95); kit.material = 'tile'; poly(kit, f, [[mid, 95.2], [mid + s * 4.55, 92.85], [mid + s * 4.55, 93], [mid, 95.35]], -4.6, 1); }
      const eave = (q: Wall, a: number, b: number) => { kit.material = 'tile'; q.slab(a, b, 92.26, 92.5, -.05, .5); kit.material = 'timber'; q.slab(a, b, 92.16, 92.26, 0, .45); if (detail < 1) for (let u = a + .4; u < b - .2; u += .95) q.slab(u - .05, u + .05, 92.04, 92.16, 0, .4); };
      eave(f, -.3, mid - 3.6); eave(f, mid + 3.6, l + .3); eave(side(2), -.3, l + .3);
      kit.material = 'doorGreen'; f.slab(mid + 3.6, l + .35, 92.3, 92.42, .5, .6); f.slab(-.35, mid - 3.6, 92.3, 92.42, .5, .6);
      sashOn(kit, f, 6.05, .45, 92.3, 93.75, 'white', 'limeFaint', .05); sashOn(kit, f, 7.95, .45, 92.3, 93.75, 'white', 'limeFaint', .05);

      for (const e of [0, 1, 3]) { const q = side(e); line(kit, q, 'limeFaint', 91.1, 91.2, .07); line(kit, q, 'limeFaint', 91.7, 91.92, .13); }
      for (const [u, half] of [[2.3, .34], [5.4, .42], [8.5, .42]]) grid(kit, f, u, half, 86.8, 87.1, 'limeTan');
      const green = (a: number, b: number) => { kit.material = 'doorGreen'; f.slab(a, b, 86, 88.75, -.05, .02); };
      // Towards the row: railings between stone piers, then a green gate; a green gate and a dark fence on the other side
      kit.material = 'limeOld'; f.slab(-8.3, -1.3, 85.3, 86.95, -.3, -.05); kit.material = 'iron'; rails(f, -11.8, -8.4, 86.1, 88.5, -.15, detail); rails(f, -8.2, -1.4, 86.95, 88.35, -.15, detail);
      for (const u of [-8.3, -6, -3.8, -1.3]) pier(kit, f, u, 85.3, 88.5, -.15, 'stoneOld'); green(-1, -.05);
      green(13.95, 17.2); pier(kit, f, 17.5, 86.3, 88.9, -.1, 'limeTan'); kit.material = 'limeTan'; f.slab(17.7, 22.85, 86.2, 87.9, -.25, .05); kit.material = 'iron'; f.slab(17.7, 22.85, 87.9, 89.3, -.25, -.2); rails(f, 17.7, 22.85, 87.9, 89.1, -.05, detail);
      if (detail > 1) return;
      // Brick: flat arches over every light, short courses on the corners and beside the gable
      kit.material = 'terracotta'; for (const [u, half, y] of [[2.3, .42, 90.24], [5.4, .54, 90.26], [8.5, .54, 90.26], [11.65, .66, 90.4]]) hood(kit, f, u, half, y, .14, .26, .1, 6);
      for (const u of [6.05, 7.95]) { f.block(u - .5, u + .5, 93.8, 94.02, .05, .13); }
      for (let y = 87.75, i = 0; y < 91; y += .55, i++) for (const u of [.05, mid - 3.5, mid + 2.95, l - .6]) f.block(u, u + .55 - (i % 2) * .12, y, y + .12, 0, .08);
      for (const y of [92.3, 92.8]) for (const u of [mid - 3.5, mid + 3]) f.block(u, u + .5, y, y + .11, .05, .1);
      for (let u = .55, i = 0; u < l - .3; u += .56, i++) { kit.material = i % 2 ? 'terracotta' : 'slate'; poly(kit, f, [[u - .15, 91.45], [u, 91.3], [u + .15, 91.45], [u, 91.6]], 0, .03); kit.material = 'limeFaint'; poly(kit, f, [[u - .06, 91.45], [u, 91.39], [u + .06, 91.45], [u, 91.51]], .03, .04); }
      kit.material = 'timber'; f.slab(mid - 2, mid + 2, 94.1, 94.24, .75, .88); for (const s of [-1, 1]) { const u = mid + s * 3.3; f.slab(u - .07, u + .07, 92.35, 93.25, .05, .16); f.slab(u - .06, u + .06, 93.05, 93.2, .1, .9); } f.slab(mid - .07, mid + .07, 94, 95.1, .75, .88);
      kit.material = 'limeOld'; for (const [u, half] of [[2.3, .4], [5.4, .5], [8.5, .5]]) f.block(u - half - .24, u + half + .24, 88.08, 88.28, 0, .15);
    } });
}

/** Yellow house closing the row, its blind gable to the garden. */
function yellow(h: House): Front {
  const green = { frame: 'doorGreen', grid: [2, 2] as const };
  return made({ length: 7.71, floor: h.floor, tops: [88.95, 93.3], holes: [w(1, .48, 86.85, 88.35, green), door(3.5, .56, 85.9, 88.35, 'doorGreen'), w(5.98, .48, 86.85, 88.35, green), ...[1, 3.5, 5.98].map(u => w(u, .48, 89.95, 91.45, green))], more: { 1: [] },
    look: { wall: 'yellow', band: 'limeWarm', wide: .2, frame: 'doorGreen' },
    draw: ({ kit, f, side, detail }) => {
      rowLines(kit, f, h.foot - .5, 86.35, 'white', 'limeFaint', 3.5, .56); line(kit, f, 'limeFaint', 88.88, 89.02, .06);
      kit.material = 'white'; const g = side(1); g.slab(.02, g.l - .1, h.foot - .5, 93.3, -.04, .03);

      kit.material = 'glass'; f.panel(1.8, 4.7, 94.25, 94.75, -.88); kit.material = 'limeWarm'; f.slab(1.45, 5.05, 94.85, 95, -1.3, -.55);
      if (detail < 2) { kit.material = 'limeWarm'; for (const u of [1, 3.5, 5.98]) f.block(u - .72, u + .72, 89.68, 89.88, 0, .12); for (const u of [1, 5.98]) f.block(u - .72, u + .72, 86.55, 86.78, 0, .1); }
    } });
}

/** Greige house: green shutters above, one pair of them closed in June 2026. */
function shutters(h: House): Front {
  const us = [1.35, 3.7, 5.95], white = { frame: 'white', grid: [2, 3] as const };
  return made({ length: 7.44, floor: h.floor, tops: [88.6, 93.45], holes: [w(us[0], .48, 86.4, 88, white), door(us[1], .57, 85.25, 88, 'wine'), w(us[2], .48, 86.4, 88, white), ...us.map(u => w(u, .47, 89.7, 91.3, white))],
    look: { wall: 'limeSand', band: 'limeWarm', wide: .2, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      rowLines(kit, f, h.foot - .5, 85.95, 'limeWarm', 'limeFaint', us[1], .57);
      kit.material = 'doorGreen'; f.block(us[0] - .47, us[0] + .47, 89.7, 91.3, .05, .1);
      for (const u of us.slice(1)) for (const s of [-1, 1]) f.block(Math.min(u + s * .5, u + s * .97), Math.max(u + s * .5, u + s * .97), 89.7, 91.32, .05, .1);
      for (const u of [us[0], us[2]]) grid(kit, f, u, .42, 85.4, 85.55, 'limeWarm');
      if (detail < 2) { kit.material = 'limeWarm'; for (const u of us) f.block(u - .72, u + .72, 89.45, 89.64, 0, .12); for (const u of [us[0], us[2]]) f.block(u - .72, u + .72, 86.12, 86.34, 0, .1); }
    } });
}

/** White house of the row, a dormer with tiled cheeks over its left half. */
function bare(h: House): Front {
  const us = [1.2, 4.1, 6.6], white = { frame: 'white', grid: [2, 3] as const };
  return made({ length: 7.82, floor: h.floor, tops: [88.8, 93.3], holes: [w(us[0], .48, 86.85, 88.3, white), door(us[1], .58, 85.35, 88.3, 'timber'), w(us[2], .48, 86.85, 88.3, white), ...us.map(u => w(u, .46, 89.85, 91.3, white))],
    look: { wall: 'limeFaint', band: 'limeWarm', wide: .2, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      rowLines(kit, f, h.foot - .5, 86.4, 'limeOld', 'white', us[1], .58);
      for (const u of [us[0], us[2]]) grid(kit, f, u, .42, 85.55, 85.85, 'limeWarm');
      kit.material = 'glass'; f.panel(1.75, 4.75, 94.45, 95.25, -1.28); kit.material = 'limeWarm'; f.slab(1.35, 5.15, 95.45, 95.6, -1.7, -.95);
      if (detail < 2) { kit.material = 'limeWarm'; for (const u of us) f.block(u - .7, u + .7, 89.6, 89.78, 0, .12); for (const u of [us[0], us[2]]) f.block(u - .7, u + .7, 86.58, 86.78, 0, .1); }
    } });
}

/** First house of the row: a balcony of iron rings over the door. */
function balcony(h: House): Front {
  const us = [1.4, 3.97, 6.56], white = { frame: 'white', grid: [2, 2] as const };
  return made({ length: 7.78, floor: h.floor, tops: [88.95, 93.3], holes: [w(us[0], .5, 86.75, 88.3, white), door(us[1], .57, 84.8, 88.3, 'wine'), w(us[2], .5, 86.75, 88.3, white), w(us[0], .48, 89.9, 91.35, white), w(us[1], .46, 89.25, 91.35, { frame: 'white', grid: [2, 3] }), w(us[2], .48, 89.9, 91.35, white)],
    look: { wall: 'limeButter', band: 'limeWarm', wide: .2, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      rowLines(kit, f, h.foot - .5, 86.2, 'limeWarm', 'limeFaint', us[1], .57); line(kit, f, 'limeFaint', 88.88, 89.02, .06);

      for (const u of [us[0], us[2]]) grid(kit, f, u, .4, 85.2, 85.62, 'limeWarm');
      kit.material = 'limeWarm'; f.slab(2.85, 5.1, 89.03, 89.22, 0, .62); f.slab(3, 4.95, 88.9, 89.03, 0, .45);
      kit.material = 'iron'; rails(f, 2.92, 5.03, 89.22, 90.15, .56, detail, .3); for (const u of [2.92, 5.03]) { f.slab(u - .02, u + .02, 90.1, 90.15, 0, .56); f.slab(u - .02, u + .02, 89.3, 89.34, 0, .56); }
      if (detail > 1) return;
      // Rings in two rows between the uprights
      if (!detail) for (let u = 3.07; u < 5; u += .3) for (const y of [89.5, 89.87]) hoop(kit, f, u, y, .13, .55);
      kit.material = 'limeWarm'; for (const u of [us[0], us[2]]) { f.block(u - .74, u + .74, 89.65, 89.83, 0, .12); f.block(u - .74, u + .74, 86.48, 86.7, 0, .1); }
    } });
}
const hoop = (kit: MeshKit, f: Wall, u: number, y: number, r: number, at: number) => { for (let i = 0; i < 8; i++) { const p = (j: number, k: number): [number, number] => [u + k * Math.cos(Math.PI * j / 4), y + k * Math.sin(Math.PI * j / 4)]; poly(kit, f, [p(i, r - .02), p(i + 1, r - .02), p(i + 1, r), p(i, r)], at, at + .02); } };

/** Glass house of the yard: what shows between its neighbours are two dark glazed floors under a white edge. */
function glasshouse(h: House): Front {
  const dark = { frame: 'iron', pane: 'plain' as const };
  return made({ length: 12.89, floor: h.floor, tops: [88.6, 92.55], holes: [w(3.5, 1.4, 89.5, 91.3, { ...dark, grid: [3, 1] }), w(9, 1.4, 89.5, 91.3, { ...dark, grid: [3, 1] })],
    more: { 1: [w(2.3, 1.8, 84.8, 87.9, { ...dark, grid: [3, 1] }), w(6.4, 1.7, 84.8, 87.9, { ...dark, grid: [3, 1] }), w(2.3, 1.8, 89, 91.9, { ...dark, grid: [3, 1] }), w(6.4, 1.7, 89, 91.9, { ...dark, grid: [3, 1] })] },
    look: { wall: 'white', band: 'iron', wide: .04, frame: 'iron' },
    draw: ({ kit, side }) => { const f = side(1); kit.material = 'white'; f.slab(-.1, f.l + .1, 92.2, 92.6, 0, .5); f.slab(-.1, f.l + .1, 88.3, 88.6, 0, .5); } });
}
function annex(h: House): Front {
  const dark = { frame: 'iron', pane: 'plain' as const };
  return made({ length: 8.7, floor: h.floor, tops: [89.2, 92.9], holes: [w(2.4, 1.5, 86.4, 88.6, { ...dark, grid: [3, 1] }), w(6.3, 1.5, 86.4, 88.6, { ...dark, grid: [3, 1] }), w(2.4, 1.5, 89.9, 92, { ...dark, grid: [3, 1] }), w(6.3, 1.5, 89.9, 92, { ...dark, grid: [3, 1] })],
    look: { wall: 'white', band: 'iron', wide: .04, frame: 'iron' }, draw: () => {} });
}
/** Flat house behind the brick one; its stair and upper rooms stand in a taller slab along one side. */
function terrace(h: House): Front {
  const dark = { frame: 'iron', pane: 'plain' as const };
  return made({ length: 17.75, floor: h.floor, tops: [86.9, 91], holes: [4, 9, 14].map(u => w(u, 1.2, 87.7, 89.3, { ...dark, grid: [2, 1] })),
    look: { wall: 'white', band: 'iron', wide: .04, frame: 'iron' },
    draw: ({ kit }) => { kit.material = 'white'; mass(kit, [[558.1, 174.1], [567.4, 183.3], [564.5, 186.4], [555.2, 177.4]], h.foot - .3, 94.5); } });
}

const make: Record<number, (h: House) => Front> = { [WHITE]: white, [PALE]: pale, [FRIEZE]: frieze, [BRICK]: brick, [YELLOW]: yellow, [SHUTTERS]: shutters, [PLAIN]: bare, [BALCONY]: balcony, [GLASS]: glasshouse, [ANNEX]: annex, [TERRACE]: terrace };
export function tomar585(h: House, look: Look): Look {
  if (!make[h.seed] || !done(h) || h.front) return look;
  // The eave of the brick house stops at its gable, so it is drawn with the front.
  const own = { ...dress(h, look, make[h.seed](h)), seam: undefined, parapet: undefined };
  return h.seed === BRICK ? { ...own, openEaves: undefined, roof: { ...own.roof, over: 0 } } : own;
}
