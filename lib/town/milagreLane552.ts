import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { arc, band } from './evenBand.ts';
import { d, roll, w } from './flores483.ts';
import { bars, planes } from './manuel512.ts';
import { yardOf2, yardOf4 } from './milagreYards.ts';
import { onFloor } from './sameFloor.ts';

// Travessa da Rua do Milagre das Rosas, 2026 (ticket 552): the row of four low houses, the garages and the flats facing them, two sheds against the yards.
// Fronts off the Street View of March 2022 and January 2023, each frame laid on its wall from the corners of the plot; roofs off the laser of 2024.
// See dossiers/today/travessa-da-rua-do-milagre-das-rosas/552.md. Metres along a wall from its left end, heights over the floor of the storey.
type Arg = Parameters<NonNullable<Front['draw']>>[0];
type Wall = ReturnType<Arg['side']>;
type Kit = Arg['kit'];
const none: Hole[][] = [[]];
const gate = (u: number, half: number, top: number, colour: string): Hole => d(u, half, top, { blind: true, colour });

export const spot = (f: Wall, u: number, y: number, out: number) => { const [x, z] = f.point(u, out); return new Vector3(x, y, z); };
/** Which way a wall looks. */
const facing = (f: Wall) => spot(f, 0, 0, 1).sub(spot(f, 0, 0, 0));
/** The back of a rail or a wall standing `out` before the house: `bars` and blocks are drawn for the street only. */
const back = (kit: Kit, f: Wall, out: number, ...b: readonly (readonly [number, number, number, number])[]) => {
  for (const [u, v, y0, y1] of b) kit.quad(spot(f, u, y0, out), spot(f, v, y0, out), spot(f, v, y1, out), spot(f, u, y1, out), facing(f).negate());
};
/** A sloping sheet before a wall by its four corners (along, out, height), seen from above and below. */
export const sheet = (kit: Kit, f: Wall, c: readonly (readonly [number, number, number])[], top: string, under = top) => {
  const p = c.map(([u, out, t]) => { const [x, z] = f.point(u, out); return new Vector3(x, t, z); });
  kit.material = top; kit.quad(p[0], p[1], p[2], p[3], new Vector3(0, 1, 0));
  const q = p.map(v => v.clone().setY(v.y - .03)); kit.material = under; kit.quad(q[0], q[1], q[2], q[3], new Vector3(0, -1, 0));
};
/** The wall of a front yard along the lane, `out` metres before the house, with a gap for the gate. */
const yard = (kit: Kit, f: Wall, out: number, y: number, top: number, gateAt: readonly [number, number], ends: readonly number[]) => {
  kit.material = 'white';
  for (const [a, b] of [[0, gateAt[0]], [gateAt[1], f.l]]) if (b > a + .05) f.slab(a, b, y - .9, top, out - .18, out);
  for (const u of ends) f.slab(Math.max(0, u - .09), Math.min(f.l, u + .09), y - .9, top, 0, out - .18);
  kit.material = 'limeGrey'; f.slab(gateAt[0], gateAt[1], y, top - .1, out - .1, out - .06);
};
/** A garden wall standing free between the houses, through points (x, z, top, foot) of the town, closed on both faces. */
export const garden = (kit: Kit, line: readonly (readonly [number, number, number, number])[], half = .1, colour = 'white') => {
  kit.material = colour;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l * half, (a[0] - b[0]) / l * half];
    const at = (q: typeof a, s: number, t: number) => new Vector3(q[0] + n[0] * s, t, q[1] + n[1] * s), out = new Vector3(n[0], 0, n[1]).normalize();
    for (const s of [1, -1]) kit.quad(at(a, s, a[3]), at(b, s, b[3]), at(b, s, b[2]), at(a, s, a[2]), out.clone().multiplyScalar(s));
    kit.quad(at(a, 1, a[2]), at(b, 1, b[2]), at(b, -1, b[2]), at(a, -1, a[2]), new Vector3(0, 1, 0));
    const along = new Vector3(b[0] - a[0], 0, b[1] - a[1]).normalize();
    kit.quad(at(a, 1, a[3]), at(a, 1, a[2]), at(a, -1, a[2]), at(a, -1, a[3]), along.clone().negate()); kit.quad(at(b, 1, b[3]), at(b, 1, b[2]), at(b, -1, b[2]), at(b, -1, b[3]), along);
  }
};
const rack = (kit: Kit, f: Wall, u: number, half: number, y: number, detail: number) => {
  kit.material = 'ironWhite'; f.slab(u - half, u + half, y, y + .02, 0, .22); bars(kit, f, u - half, u + half, y, y + .2, .22, .12, detail);
};
/** A white door with a half-round light of four panes like a fan, two narrow lights under it and two raised panels (panorama sj9_9QZS_FyyVOtCkdIU_g of March 2022). */
const fanDoor = (kit: Kit, f: Wall, u: number, y: number, detail: number) => {
  if (detail > 1) return;
  // near by the leaf hangs inside the opening, before the boards of the common door; from farther off it lies on the wall
  const LEAF = detail ? .02 : -.05;
  const n = detail ? 4 : 12, foot = y + 1.67, half = (r: number) => arc(u, foot, r, Math.PI, 0, n), flat = half(.22).map(([x]) => [x, foot] as const);
  kit.material = 'white'; f.block(u - .37, u + .37, y + .02, y + 2.13, LEAF - .02, LEAF);
  band(kit, f, half(.22), half(.28), LEAF, LEAF + .02); f.block(u - .28, u + .28, foot - .05, foot, LEAF, LEAF + .02);
  kit.material = 'glass'; band(kit, f, flat, half(.22), LEAF, LEAF + .006, false);
  kit.material = 'white'; band(kit, f, [[u - .06, foot], [u, foot], [u + .06, foot]], [[u - .06, foot + .001], [u, foot + .07], [u + .06, foot + .001]], LEAF, LEAF + .016);
  if (!detail) for (const t of [.25, .5, .75]) { const c = Math.cos(Math.PI * t), s = Math.sin(Math.PI * t), q = .014; band(kit, f, [[u + c * .05 - s * q, foot + s * .05 + c * q], [u + c * .22 - s * q, foot + s * .22 + c * q]], [[u + c * .05 + s * q, foot + s * .05 - c * q], [u + c * .22 + s * q, foot + s * .22 - c * q]], LEAF, LEAF + .014); }
  for (const s of [-1, 1]) {
    const m = u + s * .18; kit.material = 'white'; f.block(m - .11, m + .11, y + .91, y + 1.51, LEAF, LEAF + .012); f.block(m - .11, m + .11, y + .2, y + .76, LEAF, LEAF + .012);
    kit.material = 'glass'; f.block(m - .07, m + .07, y + .95, y + 1.47, LEAF + .012, LEAF + .016);
  }
  if (!detail) { kit.material = 'sheetGrey'; f.block(u - .34, u - .28, y + .88, y + .94, LEAF, LEAF + .07); }
};
/** A small iron lantern on the wall, its foot at `y`. */
const wallLight = (kit: Kit, f: Wall, u: number, y: number, detail: number) => {
  if (detail > 1) return;
  kit.material = 'iron'; f.block(u - .03, u + .03, y, y + .2, 0, .03); f.block(u - .012, u + .012, y + .04, y + .07, .03, .16); f.block(u - .07, u + .07, y + .34, y + .38, .06, .2); f.block(u - .05, u + .05, y + .09, y + .11, .08, .18); f.block(u - .02, u + .02, y + .38, y + .44, .11, .15);
  kit.material = 'glass'; f.block(u - .05, u + .05, y + .11, y + .34, .08, .18);
};
/** Three upright and three level bars crossing before a small window and going on far past it, a scroll in the middle (panorama txEy8nnN1P0ZO1iOrTUqlQ of March 2022). */
const crossBars = (kit: Kit, f: Wall, u: number, y: number, apart: number, detail: number) => {
  if (detail > 1) return;
  kit.material = 'iron'; const t = .011, long = .61;
  for (const i of [-1, 0, 1]) {
    const more = i ? 0 : .07; f.slab(u + i * apart - t, u + i * apart + t, y - long - more, y + long + more, .09, .112); f.slab(u - long, u + long, y + i * .14 - t, y + i * .14 + t, .112, .13);
    if (!detail && i) for (const s of [-1, 1]) f.slab(u + i * apart - t, u + i * apart + t, y + s * .42 - t, y + s * .42 + t, 0, .09);
  }
  if (!detail) for (const s of [-1, 1]) for (const k of [-1, 1]) { const a = arc(u + s * apart / 2, y + k * .07, .045, 0, Math.PI * 2, 10), b = arc(u + s * apart / 2, y + k * .07, .062, 0, Math.PI * 2, 10); band(kit, f, a, b, .095, .11, false); }
};
const gutter = (kit: Kit, f: Wall, y: number, colour: string) => { kit.material = colour; f.slab(-.05, f.l + .05, y, y + .12, .16, .3); };

const EAST = [1.6, 4.3, 5.95, 9.65] as const;
/** A storey of the flats on the yard: the blinds stand as in March 2022. */
const yardRow = (i: number): Hole[] => [roll(EAST[0], .68, .95, 2.2, 1, { rollerFinish: 'limeSand' }), i === 2 ? roll(EAST[1], .48, .95, 2.2, 1, { rollerFinish: 'limeSand' }) : roll(EAST[1], .48, .95, 2.2, .45),
  d(EAST[2], .6, 2.2, { glazed: true, colour: 'white' }), i === 2 ? roll(EAST[3], .72, .95, 2.2, 1, { rollerFinish: 'limeSand' }) : w(EAST[3], .72, .95, 2.2, { frame: 'panelBrown', grid: [3, 1] })];
const squareRow = (i: number): Hole[] => [roll(3.05, .72, .95, 2.2, [.6, 1, .5][i]), i ? d(6.45, .7, 2.25, { glazed: true, colour: 'white' }) : roll(6.45, .72, .75, 2.2, 1), roll(9.75, .7, .95, 2.2, [1, .6, 1][i])];

const fronts = new Map<number, Front>([
  // 3490. The end block of Praceta José de Campos Contente: garages and balconies to the yard, a blank gable with the way in to the lane, tiled balconies to the square.
  [1761781810, { floors: [2.5, 2.95, 3.05, 3.2],
    rows: { 0: [[gate(1.7, .95, 2.1, 'terracottaBrown'), gate(4.35, 1, 2.1, 'terracottaBrown'), gate(6.85, 1.1, 2.1, 'panelBrown'), gate(9.75, 1.25, 2.1, 'sheetGrey')], yardRow(0), yardRow(1), yardRow(2)],
      1: [[{ ...d(3.85, .95, 2.42, { glazed: true, colour: 'panelBrown' }), y0: .5, raisedEntry: true }], [], [], []], 2: [[], squareRow(0), squareRow(1), squareRow(2)] },
    look: { wall: 'limeButter', band: 'limeButter', wide: .04, frame: 'white' },
    draw: ({ kit, side, y, levels, detail }) => {
      const e = side(0), n = side(1), s = side(2), eaves = y + 11.6;
      kit.material = 'limeCream'; e.block(0, e.l, y + 2.36, y + 2.52, 0, .04);
      for (let i = 1; i < 4; i++) {
        const v = levels[i], roof = i === 3 ? eaves : levels[i + 1];
        // the pink box beside the balcony, a strip of lights under its ceiling on two storeys
        kit.material = 'pink'; e.slab(6.72, 8.1, v - .1, roof - (i < 3 ? .75 : .1), 0, 1);
        if (i < 3) { kit.material = 'glass'; e.slab(6.76, 8.06, roof - .75, roof - .1, 0, .95); kit.material = 'white'; for (const t of [.75, .14]) e.slab(6.72, 8.1, roof - t, roof - t + .05, 0, 1); }
        kit.material = 'limeButter'; e.slab(5.1, 6.72, v - .16, v, 0, 1); kit.material = 'iron'; bars(kit, e, 5.14, 6.7, v + .06, v + .95, .97, .13, detail);
        // the lowest and the top balcony are glazed in, the middle one stands open
        if (i !== 2) { const rim = i === 1 ? 'white' : 'dark'; kit.material = 'glass'; e.slab(5.14, 6.72, v + .95, roof - .2, .9, .93); e.slab(5.12, 5.15, v + .95, roof - .2, 0, .9); kit.material = rim; for (const u of [5.1, 5.9, 6.66]) e.slab(u, u + .06, v, roof - .15, .9, .97); for (const t of [v + .95, v + 1.95, roof - .2]) e.slab(5.1, 6.72, t, t + .05, .9, .97); }
        // the square: a balcony between panels of blue tiles, rough bands under the windows at its sides
        kit.material = 'limeAsh'; for (const [a, b] of [[2.1, 3.5], [8.4, 10.6]]) s.block(a, b, v - .3, v + .3, 0, .1);
        kit.material = 'pink'; for (const [u, h] of [[3.05, .72], [9.75, .7]]) { s.block(u - h, u + h, v + .32, v + .93, 0, .03); s.block(u - h, u + h, v + 2.22, Math.min(v + 2.55, eaves - .1), 0, .03); }
        kit.material = i > 1 ? 'azulejo' : 'rubbleGrey'; for (const [a, b] of [[4.7, 5.7], [7.2, 8.2]]) s.block(a, b, v, v + 2.5, 0, .03);
        if (i > 1) { kit.material = 'limeAsh'; s.block(3.4, 8.5, v - .18, v, 0, 1); kit.material = 'iron'; bars(kit, s, 3.45, 8.45, v + .04, v + .95, .96, .13, detail); for (const u of [3.45, 8.42]) { s.slab(u, u + .03, v + .9, v + .95, 0, .96); if (detail < 2) for (const o of [.3, .62]) s.slab(u, u + .03, v, v + .9, o, o + .03); } }
      }
      kit.material = 'limeAsh'; s.block(0, s.l, y - .4, y + 2.9, 0, .05);
      // the gable to the lane: a flight of pink fins over the door, a slab of concrete over the way in
      kit.material = 'limeTerra'; n.block(4.2, 4.95, y + 3, y + 12.6, 0, .02); kit.material = 'pink'; for (let t = 3; t < 12.4; t += .62) n.block(4.15, 5, y + t, y + t + .1, 0, .12);
      kit.material = 'dark'; for (let t = 3.14; t < 10.6; t += .62) n.block(4.28, 4.87, y + t, y + t + .4, .02, .03);
      kit.material = 'concrete'; n.block(2.3, 5.3, y + 2.66, y + 2.8, 0, .95); kit.material = 'white'; for (const u of [3.95, 4.25, 4.55]) n.block(u, u + .09, y + .5, y + 2.42, 0, .05);
      kit.material = 'limeDark'; n.block(0, .9, y - .5, y + 2.1, 0, .06);
      // the thin slab of the eaves, a metre out over the square
      for (const [f, out] of [[e, .45], [s, .95]] as const) { kit.material = 'limeAsh'; f.slab(0, f.l + (f === e ? .3 : 0), eaves - .06, eaves + .1, -.05, out); }
      kit.material = 'ironWhite'; e.slab(8.25, 8.42, y + 5.3, y + 14.3, .1, .27);
    } }],
  // 4352. Garages under a flat roof a metre over the lane: a dark parapet, a white end. Their doors are turned away from the lane and not seen.
  [687148750, { floors: [1.85], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'white', band: 'white', wide: 0 },
    draw: ({ kit, side, y }) => { const lane = side(2), end = side(3); kit.material = 'limeDark'; lane.slab(0, lane.l, y - .5, y + 2.25, -.2, .05); kit.material = 'white'; end.slab(0, end.l, y + 1.8, y + 2.1, -.2, .03); } }],
  // 4958. Nº 8, made over lately: a wide white fascia, brown slabs round the windows, a porch of two thin piers.
  [152093167, { floors: [2.9], rows: { 0: none, 1: [[roll(2.58, .76, .5, 2, .84, { rollerFinish: 'sheetGrey', frame: 'sheetGrey' }), d(4.24, .4, 2.02, { colour: 'sheetGrey' }), roll(5.85, .47, .5, 2, .42, { rollerFinish: 'sheetGrey', frame: 'sheetGrey' })]] },
    look: { wall: 'white', band: 'white', wide: 0 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(1), l = f.l;
      kit.material = 'terracottaBrown'; f.block(1.27, 1.8, y, y + 2.45, 0, .03); f.block(1.8, 6.4, y + 2.15, y + 2.45, 0, .03); f.block(6.34, 6.45, y, y + 2.15, 0, .03);
      kit.material = 'white'; f.block(1.72, 3.36, y + 2.02, y + 2.14, 0, .4); f.block(4.85, 6.5, y + 2.02, y + 2.14, 0, .4);
      for (const [a, b] of [[3.36, 3.6], [4.66, 4.88]]) f.block(a, b, y, y + 2.25, 0, .55); f.block(3.36, 4.88, y + 2.1, y + 2.25, 0, .55);
      kit.material = 'terracottaBrown'; f.block(1.5, 3.34, y, y + .24, 0, .6); f.block(4.9, 6.6, y, y + .24, 0, .6); kit.material = 'stone'; f.block(1.78, 3.36, y + .42, y + .5, 0, .1); f.block(5.34, 6.36, y + .42, y + .5, 0, .1);
      // the fascia before the tiles, carried past the corner on a post
      kit.material = 'white'; f.slab(-.95, l, y + 2.32, y + 3, .5, .62); f.slab(-.95, l, y + 2.32, y + 2.4, 0, .5); f.slab(-.8, -.66, y - .2, y + 2.35, .42, .56);
      sheet(kit, f, [[-.9, 0, y + 3.13], [l, 0, y + 3.13], [l, .52, y + 2.95], [-.9, .52, y + 2.95]], 'tile', 'white');
      // the roof goes on a metre over the passage at its side
      const s = side(0), at = [[0, 97.95], [6.9, 100.16], [12.2, 98.38]] as const;
      for (const [[a, p], [b, q]] of [[at[0], at[1]], [at[1], at[2]]] as const) { kit.material = 'white'; kit.quad(spot(s, a, p - .4, .01), spot(s, b, q - .4, .01), spot(s, b, q, .01), spot(s, a, p, .01), facing(s)); sheet(kit, s, [[a, -.1, p], [b, -.1, q], [b, .9, q], [a, .9, p]], 'tile', 'white'); sheet(kit, s, [[a, .9, p + .04], [b, .9, q + .04], [b, .96, q + .04], [a, .96, p + .04]], 'white'); for (const k of [1, -1]) { kit.material = 'white'; kit.quad(spot(s, a, p - .22, .96), spot(s, b, q - .22, .96), spot(s, b, q + .04, .96), spot(s, a, p + .04, .96), facing(s).multiplyScalar(k)); } }
      // the terrace on the lane behind a white rail, a wall with the gate at its left end
      kit.material = 'paving'; f.slab(0, l, y - 1.2, y - .01, .03, 1.95); kit.material = 'white'; bars(kit, f, .9, l, y + .05, y + .85, 1.92, .14, detail); back(kit, f, 1.87, [.9, l, y + .8, y + .85], [.9, l, y + .05, y + .09], ...(detail ? [] : Array.from({ length: Math.floor((l - .9) / .14) + 1 }, (_, i) => [.888 + i * .14, .912 + i * .14, y + .09, y + .8] as const))); for (const u of [.9, 3.8, l - .12]) f.slab(u, u + .12, y, y + .95, 1.83, 1.95);
      f.slab(-.6, .9, y - .8, y + 1.15, 1.8, 1.98); kit.material = 'limeGrey'; f.slab(-.1, .7, y - .1, y + .9, 1.98, 2);
    } }],
  // 4672. Nº 6: a garage level with the lane, the door up a flight along the wall, lights of the basement under it.
  [1645072306, { floors: [1.6, 3.05], rows: { 0: [[w(5.1, .5, .42, .98, { grid: [2, 1] }), w(7.1, .4, .42, .98), w(9.7, .5, .42, .98, { grid: [2, 1] })],
      [gate(1.7, 1.2, 2.05, 'blue'), w(5.1, .55, 1, 2.1, { grid: [2, 1] }), { ...d(7.2, .4, 2.1, { glazed: true, colour: 'white' }), y0: .45, raisedEntry: true }, w(9.75, .55, 1, 2.1, { grid: [2, 1] })]] },
    look: { wall: 'white', band: 'white', wide: .05 },
    draw: ({ kit, side, levels, detail }) => {
      const f = side(0), y = levels[1];
      kit.material = 'paving'; f.slab(.05, 3.2, y - 1.5, y - .02, .03, 1.7);
      kit.material = 'white'; f.slab(6.3, 8.3, y + .25, y + .45, 0, 1.25);
      for (let i = 0; i < 6; i++) f.slab(6.3 - .3 * (i + 1), 6.3 - .3 * i, y + .05 - .17 * i, y + .28 - .17 * i, .25, 1.25);
      f.slab(8.3, 8.42, y + .25, y + .45, 0, 1.25);
      kit.material = 'limeGrey'; bars(kit, f, 6.3, 8.4, y + .5, y + 1.25, 1.22, .5, detail); sheet(kit, f, [[4.5, 1.2, y + .2], [6.3, 1.2, y + 1.22], [6.3, 1.24, y + 1.22], [4.5, 1.24, y + .2]], 'limeGrey'); f.slab(4.5, 4.54, y - .85, y + .2, 1.2, 1.24);
      sheet(kit, f, [[6.2, 0, y + 2.5], [8.4, 0, y + 2.5], [8.4, .9, y + 2.35], [6.2, .9, y + 2.35]], 'white');
      gutter(kit, f, y + 2.78, 'sheetGrey'); kit.material = 'stoneOld'; for (const u of [5.1, 9.75]) f.block(u - .62, u + .62, y + .92, y + 1, 0, .08);
      kit.material = 'white'; f.slab(3.2, f.l, y - 1.7, y - .45, 2.1, 2.28); f.slab(f.l - .18, f.l, y - 1.7, y - .45, 0, 2.1); f.slab(3.2, 3.36, y - 1.5, y, 0, 2.1);
      kit.material = 'limeGrey'; bars(kit, f, 3.2, 5, y, y + .8, 2.2, .9, 2);
    } }],
  // 5544. Nº 4: pale frames round narrow windows, a grey door.
  [954215795, { floors: [3.1], rows: { 0: [[w(1.4, .4, .95, 1.98, { grid: [1, 1] }), w(3.45, .43, .95, 1.98, { grid: [1, 1] }), d(5.7, .38, 2.1, { colour: 'limeGrey' }), w(7.2, .29, .95, 1.98, { grid: [1, 1] })]] }, look: { wall: 'white', band: 'limeSand', wide: .12 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0); gutter(kit, f, y + 2.96, 'ironGreen'); rack(kit, f, 1.4, .55, y + .6, detail); rack(kit, f, 3.45, .58, y + .6, detail);
      yard(kit, f, 3.4, y - .1, y + .62, [5.5, 6.5], []); yardOf4(kit, detail);
    } }],
  // 5400. Nº 2 on the corner: the door under a small canopy, flower racks, two barred lights in the gable. The back was painted red in 2019.
  [56506615, { floors: [3.1], rows: { 0: [[w(.82, .25, .95, 2, { grid: [1, 1] }), d(2.3, .38, 2.15, { blind: true, colour: 'white' }), w(5.05, .43, .95, 2, { grid: [2, 1] }), w(7.4, .43, .95, 2, { grid: [2, 1] })]], 1: [[w(3.6, .38, 1.65, 2.3), w(6.9, .33, 1.65, 2.25)]], 2: [[w(1.3, .4, 1, 2), w(3.2, .4, 1, 2)]] },
    look: { wall: 'white', band: 'limeSand', wide: .12 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0), back = side(2); gutter(kit, f, y + 2.96, 'ironGreen'); gutter(kit, back, y + 2.96, 'ironGreen');
      rack(kit, f, 5.05, .65, y + .58, detail); rack(kit, f, 7.4, .65, y + .58, detail);
      kit.material = 'stoneOld'; f.block(1.6, 3, y - .9, y, 0, .6); f.block(1.45, 3.15, y - .9, y - .18, .6, .95); f.block(1.3, 3.3, y - .9, y - .36, .95, 1.3);
      fanDoor(kit, f, 2.3, y, detail); wallLight(kit, f, 3.84, y + 1.85, detail);
      // the tile with a saint under the eaves, only as a blue field with a pale middle
      kit.material = 'azulejo'; f.block(3.72, 3.98, y + 2.4, y + 2.76, 0, .02); if (!detail) { kit.material = 'limeCream'; f.block(3.77, 3.93, y + 2.46, y + 2.7, .02, .026); }
      crossBars(kit, side(1), 3.6, y + 1.975, .24, detail); crossBars(kit, side(1), 6.9, y + 1.95, .17, detail);
      sheet(kit, f, [[1.15, 0, y + 2.5], [3.1, 0, y + 2.5], [3.1, .85, y + 2.36], [1.15, .85, y + 2.36]], 'white');
      for (const u of [1.45, 3.05]) sheet(kit, f, [[u - .015, 0, y + 2], [u + .015, 0, y + 2], [u + .015, .7, y + 2.37], [u - .015, .7, y + 2.37]], 'iron');
      yard(kit, f, 3.4, y - .1, y + .62, [1.3, 2.4], [0]); yardOf2(kit, detail);
      // round the corner and down the street to the canopy
      garden(kit, [[-1067.6, 1040.61, 94.72, 92.8], [-1066.5, 1040.25, 94.72, 92.7], [-1065.7, 1039.3, 94.72, 92.6], [-1065.2, 1037.4, 94.7, 92.4], [-1064.75, 1034.9, 94.66, 92.2]]); garden(kit, [[-1064.75, 1034.9, 94.4, 92.2], [-1064.3, 1033, 94.3, 92], [-1063.75, 1030.4, 94.05, 91.7], [-1063.4, 1028, 93.95, 91.5]]);
      kit.material = 'red'; for (const [a, b, t0, t1] of [[0, .78, .3, 2.95], [1.82, 2.68, .3, 2.95], [3.72, back.l, .3, 2.95], [.78, 1.82, .3, .86], [.78, 1.82, 2.14, 2.95], [2.68, 3.72, .3, .86], [2.68, 3.72, 2.14, 2.95]]) back.block(a, b, y + t0, y + t1, 0, .03);
    } }],
  // 8090. A shed along the yard wall, blank white to the car park under a red coping.
  [794575132, { floors: [4.05], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'white', band: 'white', wide: 0 },
    draw: ({ kit, side, y }) => { kit.material = 'brickRed'; for (const k of [0, 1]) { const f = side(k); f.slab(-.05, f.l + .05, y + 4.1, y + 4.28, -.22, .06); }
      // the high wall of the garden along the lane, a dark gate in it
      garden(kit, [[-1086.9, 1045.15, 97.15, 93.4], [-1077.75, 1044.9, 97.15, 93.2]]); garden(kit, [[-1077.75, 1044.9, 97.15, 96.45], [-1076.85, 1044.88, 97.15, 96.45]]); garden(kit, [[-1076.85, 1044.88, 97.15, 93.2], [-1068.4, 1044.65, 96.95, 93.2]]);
      kit.material = 'sheetGrey'; for (const s of [1, -1]) kit.quad(new Vector3(-1077.7, 93.4, 1044.9), new Vector3(-1076.9, 93.4, 1044.88), new Vector3(-1076.9, 96.45, 1044.88), new Vector3(-1077.7, 96.45, 1044.9), new Vector3(0, 0, s)); } }],
  // 7574. The terrace behind nº 25 and 27, closed by a parapet of pierced blocks.
  [1966070155, { floors: [3.4], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'white', band: 'white', wide: 0 },
    draw: ({ kit, side, y, detail }) => {
      kit.material = 'white';
      for (const k of [0, 1, 2]) {
        const f = side(k), b = k === 0 ? 7.5 : f.l, a = k === 0 ? 4 : 0, from = k === 2 ? 4.8 : k === 0 ? 0 : a, to = k === 2 ? f.l : k === 0 ? b : f.l;
        f.slab(from, to, y + 3.4, y + 3.48, -.16, 0); f.slab(from, to, y + 4, y + 4.1, -.18, .02);
        const n = Math.max(1, Math.round((to - from) / (detail ? .8 : .3))); for (let i = 0; i <= n; i++) { const u = from + (to - from) * i / n; f.slab(Math.max(0, u - .05), Math.min(f.l, u + .05), y + 3.48, y + 4, -.13, -.03); }
        if (!detail) f.slab(from, to, y + 3.7, y + 3.78, -.12, -.04);
      }
    } }],
]);

type Roof = { was: number; floor?: number; floors: number; eaves: number; ridge: number; slopes: readonly (readonly [number, number, number])[]; groups: number[][]; finish?: CompoundRoof['finish']; ring?: P[] };
const roofs = new Map<number, Roof>([
  [1761781810, { was: 94.92, floor: 95.2, floors: 4, eaves: 106.9, ridge: 108.95, slopes: [[0, .36, 106.93], [0, -.32, 110.7]], groups: [[0, 1]] }],
  [687148750, { was: 94.55, floors: 1, eaves: 96.4, ridge: 96.4, finish: 'gravel', slopes: [[0, 0, 96.4]], groups: [[0]] }],
  // the laser carries the roof to 1036.9, and the front stands in one line with nº 6
  [152093167, { was: 94.84, floor: 95.25, floors: 1, eaves: 97.95, ridge: 100.15, slopes: [[.32, 0, 97.95], [-.33, 0, 102.4]], groups: [[0, 1]], ring: [[-1103, 1024.1], [-1103, 1036.3], [-1096.2, 1036.3], [-1096.2, 1024.1]] }],
  // these three end 1.5 m short on the map; the laser has their walls and eaves to 1037. The bake drew them out to the lane until it was put in its own place (ticket 1167)
  [1645072306, { was: 94.58, floor: 93.7, floors: 2, eaves: 98.35, ridge: 100.35, slopes: [[0, .55, 98.35], [0, -.56, 102.4]], groups: [[0, 1]], ring: [[-1096.2, 1036.6], [-1084.8, 1036.2], [-1085.3, 1028.2], [-1096.2, 1028.6]] }],
  [954215795, { was: 94.05, floor: 94.1, floors: 1, eaves: 97.2, ridge: 99.55, slopes: [[0, .5, 97.2], [0, -.5, 101.85]], groups: [[0, 1]], ring: [[-1084.8, 1037.3], [-1076.6, 1037.3], [-1076.6, 1028.2], [-1085.3, 1028.2]] }],
  [56506615, { was: 93.97, floor: 94.1, floors: 1, eaves: 97.2, ridge: 99.55, slopes: [[0, .5, 97.2], [0, -.5, 101.85]], groups: [[0, 1]], ring: [[-1076.6, 1037.3], [-1067.5, 1037.3], [-1067.9, 1028.2], [-1076.6, 1028.2]] }],
  // laser and orthophoto find the shed three metres shorter than the outline
  [794575132, { was: 94.28, floors: 1, eaves: 98.3, ridge: 98.5, slopes: [[.1, 0, 98.27]], groups: [[0]], ring: [[-1084.5, 1045.75], [-1086.92, 1045.2], [-1088.4, 1051], [-1085.7, 1051.4]] }],
  [1966070155, { was: 95.84, floors: 1, eaves: 99.25, ridge: 99.25, finish: 'gravel', slopes: [[0, 0, 99.25]], groups: [[0]] }],
]);

export const lane552Seeds = [...fronts.keys()];
/** The land along the walls of `to`, which has the corners of `from` in the same order but may begin with another: each wall takes what was read at its nearest corner. */
const landFor = (from: readonly (readonly [number, number])[], land: NonNullable<House['land']>, to: readonly (readonly [number, number])[]): House['land'] =>
  to.map(([x, z]) => { const away = from.map(([a, b]) => Math.hypot(a - x, b - z)); return land[away.indexOf(Math.min(...away))]; });
export const lane552House = (h: House): House => {
  const r = roofs.get(h.seed);
  if (!r || !h.outline || h.front || !onFloor(h, r.was)) return h;
  const ring = r.ring ?? [...h.outline];
  // (the shed the map puts against the gable of no 2 is a canopy on posts, milagreYards.ts: it hides none of its two windows)
  // (since the lane moved the bake may begin its outline with another wall: front, neighbours and free gable are given for the ring above)
  const own: Partial<House> = h.seed === 56506615 ? { at: [-1072.05, 1037.25], turn: 180, w: 9.1, d: 9.05, joined: [true, false], open: [[1, 0, 9.1]], beside: undefined, ...(h.land && { land: landFor(h.outline, h.land, ring) }) } : {};
  return { ...h, ...own, outline: ring, floors: r.floors, floor: r.floor ?? h.floor, lidar: { eaves: r.eaves, ridge: r.ridge, compound: { slopes: planes(ring, r.slopes), groups: r.groups, finish: r.finish } } };
};
export const lane552 = (h: House, look: Look): Look => {
  const r = roofs.get(h.seed), f = fronts.get(h.seed);
  // The front goes with the walls and the roof: where the floor has left the one written down, all three keep the common rule.
  if (!r || !f || !h.outline || !(onFloor(h, r.was) || r.floor !== undefined && onFloor(h, r.floor))) return look;
  return dress(r.ring ? { ...h, outline: r.ring } : h, look, { ...f, look: { ...f.look, measuredStoreys: true }, follow: true });
};
