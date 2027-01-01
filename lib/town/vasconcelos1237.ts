import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress } from './castro479.ts';
import { face, sheet, type Sheet, type Wall } from './carmo505.ts';
import { border, box, free, light } from './junqueiroFronts533.ts';
import { along, blind, slab, spot } from './afonsoFronts584.ts';
import { back, stored } from './castilhoFronts606.ts';
import { pierced } from './nicolauFronts569.ts';
import { wallProfile } from './roofPlanes.ts';

// 2451, the pink flats at the corner of Rua António Vasconcelos and Rua Dom Afonso Castelo Branco, 2026.
// Measured on five frames of Street View, June and September 2026: four cameras, the corners of the plan and the openings solved together, 3.6 px left over.
// Ticket 1237, dossiers/today/rua-antonio-vasconcelos/2451-ugol.md. Metres along a wall from its left end; heights over the sea less the garage floor.

export const CORNER1237 = 1949219083;
const FLOOR = 91.2, PINK = 'limeRosa', PALE = 'limeBlush', WHITE = 'white', STONE = 'stoneBuff', JOINT = 'limeMauve', BLIND = 'ironWhite', SHEET = 'mosaicGrey';
const v = (sea: number) => Math.round((sea - FLOOR) * 100) / 100;
/** Garages, three flats one over another. */
const floors = [3.3, 2.85, 2.8, 2.85];
/** Foot and head of the windows, the same on every wall. */
const LIGHTS = [[v(95.58), v(96.68)], [v(98.43), v(99.46)], [v(101.22), v(102.27)]] as const;
/** The corner lies back behind a balcony: how far, how far the slab stands out, where both begin on the front and end on the side street. */
const BACK = .35, OUT = .58, LEFT = 9.62, RIGHT = 2.4, SLAB = [9.55, 2.7] as const;
const DECKS = [{ foot: v(97.34), lip: v(97.75), head: v(100.12) }, { foot: v(100.12), lip: v(100.53), head: v(102.35) }] as const;
/** The loggias at the left end of the front: post, post, depth, floors. */
const BAY = [.33, 2.85] as const, DEEP = 1.35, LEVELS = [v(94.61), v(97.41), v(100.21), v(102.7)] as const;
const SCREEN = [4.9, 6.2] as const;
const STAIR = 7.72;
/** The slab under the tiles: foot, head, how far out. */
const EAVE = [v(102.95), v(103.12)] as const, EDGE = .56;
/** The garages: from, to, head. */
const GARAGES = [[.615, 2.715, v(93.78)], [3.55, 5.65, v(94.06)], [6.98, 8.84, v(94.05)]] as const;
const DOOR = [8.87, 9.8, v(95.92), v(98.1)] as const;
/** The tiles by the laser of 2024: a hipped roof with a little hip of its own over the loggias. Each slope runs along its wall. */
const ROOF = { slopes: [[.0452, .4822, 109.45], [-.5506, .0705, 111.08], [-.056, -.492, 103.42], [.5123, -.0414, 102.41], [.449, -.028, 103.42], [.12, .433, 106.02]] as [number, number, number][], groups: [[0, 1, 2, 3], [0, 1, 2, 4, 5]] };
/** A piece of wall that is left out: what shows behind it is drawn by hand. */
const open = (a: number, b: number, y1: number): Hole => ({ u: (a + b) / 2, half: (b - a) / 2, y0: 0, y1, pane: 'dark', own: true, through: true });
const wide = (u: number, half: number, k: number, drop: number, n = 2) => blind(u, half, LIGHTS[k][0], LIGHTS[k][1], drop, { grid: [n, 1], rollerFinish: BLIND });
type Box = readonly [number, number, number, number];
/** White iron that is seen from both sides. */
const iron = (w: Wall, a: number, b: number, y0: number, y1: number, at: number, detail: number, step: number) => {
  free(w, 'ironWhite', [a, b, y1 - .035, y1, at - .02, at + .02]); if (detail > 1) return;
  free(w, 'ironWhite', [a, b, y0, y0 + .03, at - .015, at + .015]);
  for (let i = 0, n = Math.max(1, Math.round((b - a) / (detail ? step * 3.5 : step))); i <= n; i++) { const u = a + (b - a) * i / n; w.block(u - .008, u + .008, y0, y1, at - .008, at + .008); }
};

const own = (h: House): Sheet => {
  const l = (k: number) => { const r = h.outline!, p = r[k], q = r[(k + 1) % r.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); };
  const at = (k: number) => floors.slice(0, k).reduce((s, t) => s + t, 0);
  /** One opening to each flat above the garages, to the ceiling or to a lintel. */
  const opened = (rows: Hole[][], a: number, b: number, from: number, last: number) => rows.map((row, i) => i < from ? row
    : [...row, { ...open(a, b, at(i) + (i === 3 ? last - at(3) : floors[i] - .002)) }].sort((p, q) => p.u - q.u));
  const rows = {
    0: opened(opened(stored(floors, 0, [
      ...[[.72, 0], [.9, 1], [.95, 1]].flatMap(([a, b], k) => [wide(5.44, .57, k, a), wide(7.61, .57, k, b)]), wide(11.1, .57, 0, .62)]).map((row, i) => i ? row : [...GARAGES.map(([a, b, top]) => open(a, b, top)), ...row]), BAY[0], BAY[1], 1, LEVELS[3]), LEFT, l(0), 2, DECKS[1].head),
    1: opened([[], [], [], []], 0, l(1), 2, DECKS[1].head),
    2: opened(stored(floors, 0, [wide(1.25, .57, 0, 1), ...[.55, .17, 1].map((drop, k) => wide(5.02, .83, k, drop, 3))]).map((row, i) => i === 1 || i === 2 ? [...row, open(DOOR[0], DOOR[1], i === 1 ? at(2) - .002 : DOOR[3])] : row), 0, RIGHT, 2, DECKS[1].head),
    // over the yard: the kitchens behind metal frames and a small light beside them; the ground floor is hidden by the gate
    3: stored(floors, 0, [1, 2].flatMap((k) => [blind(7.25, 1.1, LIGHTS[k][0] + .02, v([0, 99.85, 102.68][k]), 0, { grid: [4, 3] }), blind(10.6, .42, LIGHTS[k][0] + .1, LIGHTS[k][1], .1, { grid: [1, 1] })])),
    4: stored(floors, 0, [0, 1, 2].flatMap((k) => [wide(4.06, .42, k, [.3, 1, .6][k]), wide(5.46, .42, k, [1, .2, .9][k])])),
    5: [[], [], [], []],
    6: opened([[], [], [], []], SCREEN[0], SCREEN[1], 1, LEVELS[3] + .04),
  };
  return { floors, rows, look: { wall: PINK, band: STONE, wide: .11, frame: WHITE, base: undefined, corners: undefined, belts: undefined }, draw: ({ kit, wall, y, detail }) => {
    const f = wall(0), k = wall(1), s = wall(2), g = wall(6), Y = (q: number) => y + q, low = Y(-2.2), near = detail < 2;
    const frame = (u: number, half: number, [a, b]: readonly [number, number]): Box => [u - half - .11, u + half + .11, Y(a - .11), Y(b + .11)];
    /** Where two walls meet when both are moved out by as much. */
    const meet = (p: Wall, q: Wall, by: number): [number, number] => {
      const [a, b] = [spot(p, 0, by), spot(p, 1, by)], [c, d] = [spot(q, 0, by), spot(q, 1, by)], ux = b[0] - a[0], uz = b[1] - a[1], wx = d[0] - c[0], wz = d[1] - c[1];
      const t = ((c[0] - a[0]) * wz - (c[1] - a[1]) * wx) / (ux * wz - uz * wx); return [a[0] + ux * t, a[1] + uz * t];
    };
    /** Pale plaster in courses, cut round the openings. */
    const pale = (w: Wall, a: number, b: number, top: number, cuts: readonly Box[] = []) => {
      kit.material = PALE; face(w, a, b, low, Y(top), .012, cuts);
      if (detail) return;
      kit.material = JOINT;
      for (let j = v(102.47); j > -1.2; j -= .456) {
        if (j > top - .05) continue;
        let from = a;
        for (const [p, q] of [...cuts.filter((c) => c[2] < Y(j) && c[3] > Y(j)).sort((m, n) => m[0] - n[0]).map((c) => [c[0], c[1]]), [b, b]]) { if (p > from + .03) w.panel(from, p, Y(j - .008), Y(j + .008), .016); from = q; }
      }
    };
    const garages = GARAGES.map(([a, b, top]): Box => [a, b, low, Y(top)]);
    /** The sides and the head of a deep opening. */
    const deep = (w: Wall, a: number, b: number, y1: number, far: number, paint: string) => { kit.material = paint; slab(w, a - .05, a, low, y1, -far, -.002); slab(w, b, b + .05, low, y1, -far, -.002); slab(w, a - .05, b + .05, y1, y1 + .05, -far, -.002); };
    pale(f, 0, 3.42, v(94.5), [garages[0]]); pale(f, 3.42, LEFT - .03, v(94.13), garages.slice(1)); pale(f, LEFT - .03, f.l, DECKS[0].foot, [frame(11.1, .57, LIGHTS[0])]);
    pale(k, 0, k.l, DECKS[0].foot);
    pale(s, 0, STAIR, v(97.3), [frame(1.25, .57, LIGHTS[0]), frame(5.02, .83, LIGHTS[0])]); pale(s, STAIR, s.l, v(103), [[8.77, 9.9, low, Y(v(98.2))]]);
    // ---- the garages: four leaves of sheet in a deep frame
    for (const [a, b, , top] of garages) {
      const B = back(f, a - .03, b + .03, low, top + .03, .2, SHEET, detail); if (near) deep(f, a, b, top, .2, PALE);
      if (near) { kit.material = 'slateDark'; for (let i = 1; i < 4; i++) f.block(a + (b - a) * i / 4 - .008, a + (b - a) * i / 4 + .008, low, top, B, B + .012); for (const t of [.75, 1.5]) f.block(a, b, top - t - .008, top - t + .008, B, B + .01); }
    }
    box(f, 'limeDark', [.615, 2.715, low, Y(.02), 0, .06]);
    if (near) { box(f, 'dark', [10.5, 11.4, Y(v(93.58)), Y(v(94.04)), .012, .02]); box(f, PALE, ...[10.78, 11.1].map((u) => [u - .03, u + .03, Y(v(93.58)), Y(v(94.04)), .02, .05] as const), [10.5, 11.4, Y(v(93.78)), Y(v(93.84)), .02, .05]); }
    // ---- the loggias: white posts, a white room with a French window, pierced blocks to the west
    const holes = LEVELS.slice(0, 3).map((t, i): Box => [BAY[0], BAY[1], Y(t - .2), Y(i < 2 ? LEVELS[i + 1] - .2 : LEVELS[3])]);
    kit.material = WHITE; face(f, 0, 3.36, Y(v(94.5)), Y(v(103)), .012, holes);
    box(g, WHITE, [SCREEN[1], g.l, Y(v(94.5)), Y(v(103)), 0, .012]);
    for (let i = 0; i < 3; i++) {
      const a = LEVELS[i], b = i < 2 ? LEVELS[i + 1] - .17 : LEVELS[3];
      kit.material = i ? WHITE : PALE; slab(f, .06, 3.1, Y(a - .17), Y(a), -.02, .36);
      kit.material = WHITE; slab(f, .05, BAY[1] + .05, Y(a - .17), Y(a), -DEEP - .02, -.02);
      slab(f, BAY[1], BAY[1] + .05, Y(a), Y(b), -DEEP, -.01); slab(f, .06, BAY[0], Y(a), Y(b), -.2, -.01);
      box(f, WHITE, [.05, BAY[1] + .05, Y(a), Y(b), -DEEP - .03, -DEEP]);
      light(f, 1.76, .5, Y(a + .02), Y(a + 2.05), -DEEP, detail, { stone: STONE, wide: .1, drop: [.62, .7, .2][i], blind: BLIND, cross: 1 });
      pierced(g, SCREEN[0], SCREEN[1], Y(a), Y(b + (i < 2 ? 0 : .04)), -.06, detail, 'limeOld', .2, .085);
      const end = Y(a + .9), line = [spot(f, .16, 0), spot(f, .16, .3), spot(f, 3, .3), spot(f, 3, 0)];
      for (let j = 0; j < 3; j++) { const w = along(f, line[j], line[j + 1]); iron(w, 0, w.l, Y(a), end, 0, detail, .2); }
    }
    kit.material = WHITE; slab(f, .05, BAY[1] + .05, Y(LEVELS[3]), Y(LEVELS[3] + .1), -DEEP - .02, -.01);
    // ---- the corner: one balcony round three walls, white walls behind it
    const inner = [spot(f, SLAB[0], -BACK), meet(f, k, -BACK), meet(k, s, -BACK), spot(s, SLAB[1], -BACK)], outer = [spot(f, SLAB[0], OUT), meet(f, k, OUT), meet(k, s, OUT), spot(s, SLAB[1], OUT)];
    const level = (t: number, up: 1 | -1, paint: string) => { kit.material = paint; for (let i = 0; i < 3; i++) { const p = ([x, z]: readonly [number, number]) => new Vector3(x, Y(t), z); kit.quad(p(inner[i]), p(inner[i + 1]), p(outer[i + 1]), p(outer[i]), new Vector3(0, up, 0)); } };
    const turned = (by: number) => [Math.hypot(...[0, 1].map((i) => meet(f, k, by)[i] - spot(f, 0, by)[i])), Math.hypot(...[0, 1].map((i) => meet(f, k, by)[i] - spot(k, k.l / 2, by)[i])), Math.hypot(...[0, 1].map((i) => meet(k, s, by)[i] - spot(s, RIGHT, by)[i]))];
    const [endF, halfK, longS] = turned(-BACK);
    for (const [i, { foot, lip, head }] of DECKS.entries()) {
      const deck = foot + .13;
      level(foot - .006, -1, WHITE); level(deck, 1, 'limeDark');
      const line = [spot(f, SLAB[0], 0), ...outer, spot(s, SLAB[1], 0)];
      for (let j = 0; j + 1 < line.length; j++) { const w = along(f, line[j], line[j + 1]); free(w, PINK, [0, w.l, Y(foot), Y(lip), -.1, 0]); iron(w, .03, w.l - .03, Y(lip), Y(lip + .54), -.05, detail, .15); }
      box(f, WHITE, [LEFT - .02, endF + .01, Y(deck), Y(head + .02), -BACK - .03, -BACK]);
      box(k, WHITE, [k.l / 2 - halfK - .01, k.l / 2 + halfK + .01, Y(deck), Y(head + .02), -BACK - .03, -BACK]);
      box(s, WHITE, [RIGHT - longS - .01, RIGHT + .02, Y(deck), Y(head + .02), -BACK - .03, -BACK]);
      kit.material = PINK; slab(f, LEFT - .05, LEFT, Y(deck - .1), Y(head + .03), -BACK - .02, -.004); slab(s, RIGHT, RIGHT + .05, Y(deck - .1), Y(head + .03), -BACK - .02, -.004);
      // what closes the niche of the upper flat from above
      if (i) { kit.material = WHITE; const p = ([x, z]: readonly [number, number]) => new Vector3(x, Y(head), z), edge = [spot(f, LEFT, 0), spot(f, f.l, 0), spot(k, k.l, 0), spot(s, RIGHT, 0)], deep = [spot(f, LEFT, -BACK), inner[1], inner[2], spot(s, RIGHT, -BACK)];
        for (let j = 0; j < 3; j++) kit.quad(p(deep[j]), p(deep[j + 1]), p(edge[j + 1]), p(edge[j]), new Vector3(0, -1, 0)); }
      const door = (w: Wall, u: number, half: number, drop: number) => light(w, u, half, Y(deck), Y(head - (i ? .1 : .66)), -BACK, detail, { stone: STONE, wide: .11, drop, blind: BLIND, cross: 1 });
      door(f, 11.13, .53, [0, .35][i]); door(k, k.l / 2, .53, [1, .8][i]); door(s, 1.27, .58, [.96, .72][i]);
    }
    // ---- the side street: curled irons before the lower windows, the stair in courses with one narrow light
    if (near) for (const [u, half] of [[1.25, .57], [5.02, .83]]) {
      kit.material = 'ironWhite'; const [a, b] = [u - half - .15, u + half + .15], [p, q] = [Y(LIGHTS[0][0] - .2), Y(LIGHTS[0][1] + .1)], n = detail ? 3 : Math.round((b - a) / .27);
      for (const t of [p + .16, (p + q) / 2, q - .12]) s.block(a, b, t - .008, t + .008, .1, .115);
      for (let i = 0; i <= n; i++) { const c = a + (b - a) * i / n; s.block(c - .008, c + .008, p, q, .1, .115); }
      if (!detail) for (let i = 0; i < n; i++) for (const [t, up] of [[p + .16, 1], [q - .12, -1]]) { const c = a + (b - a) * (i + .5) / n; for (const side of [-1, 1]) kit.quad(s.at(c + side * .06, t, .108), s.at(c + side * .045, t, .108), s.at(c - .003, t + up * .15, .108), s.at(c + .003, t + up * .15, .108), s.out); }
    }
    { const [a, b, p, q] = [8.97, 9.63, v(98.42), v(103)], [c, d, m, n] = [9.2, 9.42, v(99.01), v(102.26)];
      box(s, WHITE, [a, c, Y(p), Y(q), 0, .07], [d, b, Y(p), Y(q), 0, .07], [c, d, Y(p), Y(m), 0, .07], [c, d, Y(n), Y(q), 0, .07]);
      kit.material = 'glass'; s.panel(c, d, Y(m), Y(n), .018);
      if (near) box(s, WHITE, ...[99.47, 99.78, 100.13, 100.52, 100.89, 101.34, 101.77].map((t) => [c, d, Y(v(t) - .012), Y(v(t) + .012), .018, .04] as const)); }
    kit.material = PALE; slab(s, 8.1, 10.58, Y(v(98.28)), Y(v(98.42)), 0, .36);
    border(s, 9.335, .565, Y(v(95.9)), Y(v(98.2)), 'limeOld', .1, .012);
    { const [a, b] = DOOR, y0 = Y(DOOR[2]), y1 = Y(DOOR[3]), B = back(s, a - .03, b + .03, y0 - .5, y1 + .03, .4, SHEET, detail); if (near) deep(s, a, b, y1, .4, PALE);
      if (near) { box(s, 'slateDark', [a, a + .07, y0, y1, B, B + .05], [b - .07, b, y0, y1, B, B + .05], [a, b, y1 - .07, y1, B, B + .05], [a + .16, b - .16, y0 + .1, y0 + .42, B, B + .03]);
        kit.material = 'glass'; s.panel(a + .18, b - .18, y0 + .56, y1 - .2, B + .012);
        if (!detail) { kit.material = 'ironWhite'; for (let i = 1; i < 4; i++) s.block(a + .18 + (b - a - .36) * i / 4 - .007, a + .18 + (b - a - .36) * i / 4 + .007, y0 + .56, y1 - .2, B + .014, B + .026); for (let i = 1; i < 7; i++) s.block(a + .18, b - .18, y0 + .56 + (y1 - y0 - .76) * i / 7 - .006, y0 + .56 + (y1 - y0 - .76) * i / 7 + .006, B + .014, B + .026); } } }
    kit.material = 'limeOld'; slab(s, 8.5, 9.72, Y(v(94.9)), Y(v(95.82)), 0, .48); slab(s, 8.8, 9.87, Y(v(95.79)), Y(v(95.92)), -.4, .01);
    // a strip of asphalt leans on the foot of the wall all the way up the street; round the step it swells, so that the slab stands no more than .3 over it
    if (near) {
      kit.material = 'slabGrey'; const skirt = (line: readonly (readonly [number, number, number])[]) => {
        for (let i = 1; i < line.length; i++) { const [[a, p, m], [b, q, n]] = [line[i - 1], line[i]]; kit.quad(s.at(a, Y(v(m)), .5), s.at(b, Y(v(n)), .5), s.at(b, Y(v(q)), .01), s.at(a, Y(v(p)), .01), new Vector3(s.out.x, .8, s.out.z)); } };
      skirt([[1.2, 93.85, 93.23], [2, 94.2, 93.58], [3.4, 94.62, 94], [5.2, 94.98, 94.36], [6.8, 95.3, 94.68], [8.5, 95.62, 95.5]]);
      skirt([[9.72, 95.88, 95.68], [10.75, 96.1, 95.48]]);
      // from the front of the step down to the street
      const up = new Vector3(s.out.x, .8, s.out.z), P = (u: number, t: number, out: number) => s.at(u, Y(v(t)), out);
      kit.quad(P(8.5, 94.85, 1.45), P(9.72, 95.1, 1.45), P(9.72, 95.68, .48), P(8.5, 95.5, .48), up);
      kit.tri(P(6.8, 94.68, .5), P(8.5, 94.85, 1.45), P(8.5, 95.5, .5), up); kit.tri(P(9.72, 95.1, 1.45), P(10.75, 95.48, .5), P(9.72, 95.68, .5), up);
    }
    if (near) box(s, 'slate', ...[96.64, 96.87, 97.1].map((t) => [10.14, 10.37, Y(v(t)), Y(v(t) + .1), .012, .03] as const));
    // ---- the white slab all round under the tiles
    { const walls = [0, 1, 2, 3, 4, 5, 6].map((e) => wall(e)), round = (by: number, t: number) => walls.map((w, e) => { const [x, z] = meet(walls[(e + 6) % 7], w, by); return new Vector3(x, Y(t), z); });
      const [a, b] = EAVE, [near0, low1, high1, high0] = [round(-.05, a), round(EDGE, a), round(EDGE, b), round(-.05, b)]; kit.material = WHITE;
      for (let e = 0; e < 7; e++) { const n = (e + 1) % 7; kit.quad(near0[e], near0[n], low1[n], low1[e], new Vector3(0, -1, 0)); kit.quad(low1[e], low1[n], high1[n], high1[e], walls[e].out); kit.quad(high1[e], high1[n], high0[n], high0[e], new Vector3(0, 1, 0)); }
      // the last rows of tiles lie on it
      const edge = round(EDGE - .03, b + .02), r = h.outline!, up = new Vector3(0, 1, 0); kit.material = 'tile';
      for (let e = 0; e < 7; e++) {
        const n = (e + 1) % 7, w = walls[e], line = wallProfile(ROOF.slopes, r[0], r[e], r[n], ROOF.groups).map(([t, high]) => ({ t, high: Math.max(high - h.floor + .03, b + .05), low: high - h.floor < b }));
        for (let i = 1; i < line.length; i++) {
          const [p, q] = [line[i - 1], line[i]], on = (o: typeof p, d: number) => { const [x, z] = spot(w, o.t * w.l, d); return new Vector3(x, Y(o.high) + (d ? .02 : 0), z); }, out = (t: number) => edge[e].clone().lerp(edge[n], t);
          kit.quad(out(p.t), out(q.t), on(q, 0), on(p, 0), up);
          if (p.low || q.low) kit.quad(on(p, 0), on(q, 0), on(q, -.5), on(p, -.5), up);
        }
      } }
    // ---- rain pipes where the pale and the pink plaster meet
    box(f, PINK, [3.37, 3.47, Y(v(94.1)), Y(v(103)), 0, .11]); box(s, PINK, [STAIR - .05, STAIR + .05, Y(v(97.3)), Y(v(103)), 0, .1]);
  } };
};

/** Foot and head of every opening, by wall and storey: for the test and for the next hand. */
export const openings1237 = (h: House) => own(h).rows;
/** The same house under its own slopes. */
export const roofed1237 = (h: House): House => { const profile = h.front?.profile; return h.seed === CORNER1237 && h.front?.from === 2026 && profile?.measured ? { ...h, front: { ...h.front, profile: { ...profile, measured: { ...profile.measured, roof: ROOF } } } } : h; };
export const vasconcelos1237 = (h: House, look: Look): Look => h.seed === CORNER1237 && h.front?.from === 2026 && h.outline?.length === 7
  ? { ...dress(h, look, sheet(h, own(h))), measuredStoreys: true, roof: { ...look.roof, over: 0 }, seam: undefined, parapet: undefined } : look;
